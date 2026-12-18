/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { mainWindow } from '../../../../base/browser/window.js';
import { RunOnceScheduler } from '../../../../base/common/async.js';
import { Disposable, MutableDisposable, type IDisposable } from '../../../../base/common/lifecycle.js';
import { localize } from '../../../../nls.js';
import type { PythonRecording } from './pythonExecution.js';
import type { PythonFinishReason } from './pythonSandbox.js';
import type { TraceBatch, TraceEnd, TraceSource } from './pythonTraceProtocol.js';
import { TraceTimeline } from './pythonTraceTimeline.js';
import './media/pythonRecording.css';

export class PythonRecordingView extends Disposable implements PythonRecording {
	private timeline = new TraceTimeline();
	private readonly handle = this._register(new MutableDisposable<IDisposable>());
	private readonly root: HTMLElement;
	private readonly status: HTMLElement;
	private readonly position: HTMLInputElement;
	private readonly previous: HTMLButtonElement;
	private readonly next: HTMLButtonElement;
	private readonly follow: HTMLButtonElement;
	private readonly play: HTMLButtonElement;
	private readonly speed: HTMLSelectElement;
	private readonly details: HTMLElement;
	private readonly source: HTMLElement;
	private readonly captured: HTMLElement;
	private readonly state: HTMLElement;
	private readonly stdout: HTMLElement;
	private readonly stderr: HTMLElement;
	private readonly repaint: RunOnceScheduler;
	private readonly playback: RunOnceScheduler;
	private readonly reducedMotion = mainWindow.matchMedia('(prefers-reduced-motion: reduce)');
	private sources: readonly TraceSource[] = [];
	private lines: readonly string[][] = [];
	private outcome?: PythonFinishReason;
	private endReason?: TraceEnd;
	private stale = false;
	private playing = false;
	private displayedSource = -1;

	constructor(parent: HTMLElement, readonly figures?: (figures: readonly Uint8Array<ArrayBuffer>[]) => void) {
		super();
		this.root = dom.append(parent, dom.$('section.tmc-recording', { 'aria-label': localize('recordedRun', "Recorded Python run") }));
		dom.append(this.root, dom.$('h3', undefined, localize('recordedRun', "Recorded Python run")));
		this.status = dom.append(this.root, dom.$('p', { role: 'status' }));
		const controls = dom.append(this.root, dom.$('.tmc-recording-controls'));
		const button = (text: string, action: () => void) => {
			const element = dom.append(controls, dom.$<HTMLButtonElement>('button', { type: 'button' }, text));
			this._register(dom.addDisposableListener(element, 'click', action));
			return element;
		};
		this.previous = button(localize('tracePrevious', "Previous event"), () => this.seek(this.timeline.index - 1));
		this.next = button(localize('traceNext', "Next event"), () => this.seek(this.timeline.index + 1));
		this.follow = button(localize('traceFollow', "Pause live follow"), () => {
			this.pause();
			if (this.timeline.following) {
				this.timeline.seek(this.timeline.index);
			} else {
				this.timeline.follow();
			}
			this.render();
		});
		this.play = button(localize('tracePlay', "Play recording"), () => {
			if (this.playing) {
				this.pause();
			} else {
				this.timeline.seek(this.timeline.index >= this.timeline.length - 1 ? 0 : this.timeline.index);
				this.playing = true;
				this.scheduleStep();
			}
			this.render();
		});
		this.speed = dom.append(controls, dom.$<HTMLSelectElement>('select', { 'aria-label': localize('traceSpeed', "Recording playback speed") }));
		for (const speed of [0.5, 1, 2]) {
			dom.append(this.speed, dom.$('option', { value: String(speed) }, localize('traceSpeedNumber', "{0}× speed", speed)));
		}
		this.speed.value = '1';
		this._register(dom.addDisposableListener(this.speed, 'change', () => {
			if (this.playing) {
				this.scheduleStep();
			}
		}));
		this.position = dom.append(controls, dom.$<HTMLInputElement>('input', { type: 'range', min: '1', step: '1', 'aria-label': localize('traceSeek', "Recording event") }));
		this._register(dom.addDisposableListener(this.position, 'input', () => this.seek(this.position.valueAsNumber - 1)));
		dom.append(this.root, dom.$('p', undefined, localize('tracePlaybackHelp', "Playback moves through recorded events. Pausing playback or live follow does not pause Python.")));
		this.details = dom.append(this.root, dom.$('p'));
		this.source = dom.append(this.root, dom.$('div'));
		const fullSource = dom.append(this.root, dom.$('details'));
		dom.append(fullSource, dom.$('summary', undefined, localize('traceFullSource', "Full captured source")));
		this.captured = dom.append(fullSource, dom.$('pre'));
		this.state = dom.append(this.root, dom.$('div'));
		dom.append(this.root, dom.$('h4', undefined, localize('traceOutput', "Standard output")));
		this.stdout = dom.append(this.root, dom.$('pre.tmc-recording-stdout'));
		dom.append(this.root, dom.$('h4', undefined, localize('traceErrors', "Standard error")));
		this.stderr = dom.append(this.root, dom.$('pre.tmc-recording-stderr'));
		this.repaint = this._register(new RunOnceScheduler(() => this.render(), 32));
		this.playback = this._register(new RunOnceScheduler(() => {
			this.timeline.seek(this.timeline.index + 1);
			if (this.timeline.index >= this.timeline.length - 1) {
				this.pause();
			} else {
				this.scheduleStep();
			}
			this.render();
		}, 500));
		this._register(dom.addDisposableListener(this.reducedMotion, 'change', () => {
			if (this.reducedMotion.matches) {
				this.pause();
			}
			this.render();
		}));
		this.root.hidden = true;
	}

	attach(handle: IDisposable): void {
		this.handle.value = handle;
	}

	begin(sources: readonly TraceSource[]): void {
		this.pause();
		this.timeline = new TraceTimeline();
		this.sources = sources.slice();
		this.lines = sources.map(source => source.text.split(/\r\n|\r|\n/));
		this.endReason = undefined;
		this.outcome = undefined;
		this.stale = false;
		this.displayedSource = -1;
		this.captured.textContent = '';
		this.root.hidden = false;
		this.render();
	}

	batch(batch: TraceBatch): void {
		this.timeline.add(batch);
		this.scheduleRender();
	}

	output(stream: 'stdout' | 'stderr', text: string): void {
		this.timeline.output(stream, text);
		this.scheduleRender();
	}

	end(end: TraceEnd): void {
		this.endReason = end;
		this.scheduleRender();
	}

	private scheduleRender(): void {
		if (!this.repaint.isScheduled()) {
			this.repaint.schedule();
		}
	}

	finish(reason: PythonFinishReason): void {
		this.outcome = reason;
		this.render();
	}

	markStale(): void {
		if (!this.root.hidden && !this.stale) {
			this.stale = true;
			this.render();
		}
	}

	reset(): void {
		this.handle.clear();
		this.pause();
		this.repaint.cancel();
		this.sources = [];
		this.lines = [];
		this.timeline = new TraceTimeline();
		dom.clearNode(this.source);
		dom.clearNode(this.state);
		this.details.textContent = this.stdout.textContent = this.stderr.textContent = this.captured.textContent = '';
		this.root.hidden = true;
	}

	private seek(index: number): void {
		this.pause();
		this.timeline.seek(index);
		this.render();
	}

	private pause(): void {
		this.playing = false;
		this.playback.cancel();
	}

	private scheduleStep(): void {
		this.playback.schedule(500 / Number(this.speed.value));
	}

	private description(): string {
		if (this.endReason === 'limit') {
			return localize('traceBound', "Incomplete recording. The trace limit was reached.");
		}
		if (this.outcome === 'done' && this.endReason === 'complete') {
			return localize('traceComplete', "Recording finished.");
		}
		if (this.outcome === 'error') {
			return localize('traceError', "Python ended with an error. Review the captured events and standard error.");
		}
		if (this.endReason === 'interrupted' || this.outcome) {
			return localize('traceIncomplete', "Incomplete recording. Python stopped or tracing was interrupted.");
		}
		return localize('traceRunning', "Recording Python execution…");
	}

	private render(): void {
		if (this.root.hidden) {
			return;
		}
		const { index, length, following, current } = this.timeline;
		const status = this.description() + (this.stale ? ' ' + localize('traceStale', "The source has changed. This recording shows the original snapshot.") : '');
		if (this.status.textContent !== status) {
			this.status.textContent = status;
		}
		this.position.disabled = length === 0;
		this.position.max = String(Math.max(1, length));
		this.position.value = String(index + 1);
		this.position.setAttribute('aria-valuetext', localize('tracePosition', "Event {0} of {1}", length ? index + 1 : 0, length));
		this.previous.disabled = index === 0;
		this.next.disabled = index >= length - 1;
		this.follow.disabled = !!this.outcome;
		this.follow.textContent = following ? localize('traceFollowPause', "Pause live follow") : localize('traceFollowResume', "Follow live");
		this.play.disabled = !this.outcome || length < 2 || this.reducedMotion.matches;
		this.play.textContent = this.playing ? localize('tracePlayPause', "Pause playback") : localize('tracePlay', "Play recording");
		dom.clearNode(this.source);
		dom.clearNode(this.state);
		if (current) {
			const [kind, stack, bindings, localsOmitted, globalsOmitted, stackOmitted, detail] = current.event;
			const [, source, line] = stack[0];
			if (source !== this.displayedSource) {
				this.displayedSource = source;
				this.captured.textContent = this.sources[source].text;
			}
			const labels = {
				call: localize('traceCall', "Entered this call"),
				line: localize('traceBefore', "Before executing this line"),
				return: localize('traceReturn', "Returned"),
				yield: localize('traceYield', "Yielded"),
				exception: localize('traceException', "Raised an exception"),
				unwind: localize('traceUnwind', "Left this frame without a recorded return"),
				gap: localize('traceGap', "Execution entered code outside the captured sources"),
			};
			this.details.textContent = localize('tracePositionLabel', "Event {0} of {1} · {2} · {3}, line {4}", index + 1, length, labels[kind], this.sources[source].name, line);
			if (detail !== null) {
				dom.append(this.state, dom.$('p', undefined, detail));
			}
			const first = Math.max(1, line - 3);
			const lines = dom.append(this.source, dom.$('ol.tmc-recording-source', { start: String(first), 'aria-label': localize('traceCaptured', "Captured source lines") }));
			for (let row = first; row <= Math.min(line + 3, this.lines[source].length); row++) {
				const item = dom.append(lines, dom.$('li', row === line ? { 'aria-current': 'step' } : undefined));
				dom.append(item, dom.$('code', undefined, this.lines[source][row - 1]));
			}
			dom.append(this.state, dom.$('h4', undefined, localize('traceStack', "Call stack")));
			const calls = dom.append(this.state, dom.$('ol'));
			for (const [invocation, file, at, name] of stack) {
				dom.append(calls, dom.$('li', undefined, localize('traceFrame', "{0} · call {1} · {2}, line {3}", name, invocation, this.sources[file].name, at)));
			}
			if (stackOmitted) {
				dom.append(this.state, dom.$('p', undefined, localize('traceStackGap', "Other call frames are outside the captured stack.")));
			}
			const aliases = new Map<number, number>();
			for (const binding of bindings) {
				const alias = binding[4];
				if (alias !== null) {
					aliases.set(alias, (aliases.get(alias) ?? 0) + 1);
				}
			}
			for (const scope of ['local', 'global'] as const) {
				dom.append(this.state, dom.$('h4', undefined, scope === 'local' ? localize('traceLocals', "Local variables") : localize('traceGlobals', "Global variables")));
				const variables = dom.append(this.state, dom.$('ul'));
				for (const { binding, change } of this.timeline.bindings(scope)) {
					const [, name, value, complete, alias] = binding;
					const row = dom.append(variables, dom.$('li'));
					const labels = {
						new: localize('traceNew', " · New"),
						changed: localize('traceChanged', " · Observed value changed"),
						removed: localize('traceRemoved', " · Removed"),
						unknown: localize('traceUnknown', " · Change unknown"),
					};
					dom.append(row, dom.$('code', undefined, name + ' = ' + value));
					dom.append(row, dom.$('span', undefined, (change ? labels[change] : '') +
						(!complete ? localize('tracePreview', " · Limited preview") : '') +
						(alias !== null && (aliases.get(alias) ?? 0) > 1 && change !== 'removed' ? localize('traceAlias', " · Shared object {0}", alias) : '')));
				}
				if (scope === 'local' ? localsOmitted : globalsOmitted) {
					dom.append(this.state, dom.$('p', undefined, localize('traceMissingBindings', "Some bindings were omitted.")));
				}
			}
		}
		const through = following || !current ? Infinity : current.output;
		const chunks = this.timeline.outputAt(through);
		this.stdout.textContent = chunks.filter(chunk => chunk.stream === 'stdout').map(chunk => chunk.text).join('');
		this.stderr.textContent = chunks.filter(chunk => chunk.stream === 'stderr').map(chunk => chunk.text).join('');
	}

	override dispose(): void {
		this.reset();
		this.root.remove();
		super.dispose();
	}
}
