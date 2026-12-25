/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { isChrome } from '../../../../base/browser/browser.js';
import { mainWindow } from '../../../../base/browser/window.js';
import { CancellationTokenSource } from '../../../../base/common/cancellation.js';
import { Emitter, Event } from '../../../../base/common/event.js';
import { Disposable, DisposableStore, IDisposable, toDisposable } from '../../../../base/common/lifecycle.js';
import { isIOS, isWeb } from '../../../../base/common/platform.js';
import { basename } from '../../../../base/common/resources.js';
import { URI } from '../../../../base/common/uri.js';
import { ITextModel } from '../../../../editor/common/model.js';
import { IModelService } from '../../../../editor/common/services/model.js';
import { ITextModelService } from '../../../../editor/common/services/resolverService.js';
import { localize } from '../../../../nls.js';
import { InstantiationType, registerSingleton } from '../../../../platform/instantiation/common/extensions.js';
import { createDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { IEditorService, SIDE_GROUP } from '../../../services/editor/common/editorService.js';
import { IBrowserWorkbenchEnvironmentService } from '../../../services/environment/browser/environmentService.js';
import { IStatusbarEntryAccessor, IStatusbarService, StatusbarAlignment } from '../../../services/statusbar/browser/statusbar.js';
import { approvedRunner, createPythonSession, IPythonSnapshot, loadPythonAssets, type PythonFinishReason } from './pythonSandbox.js';
import type { RuntimeProject, RuntimeResult } from './projectRun.js';
import { resolveWheels } from './pythonPackages.js';
import { manifest } from './pythonProtocol.js';
import { projectTraceSources, traceSourceFits, type TraceBatch, type TraceEnd, type TraceSource } from './pythonTraceProtocol.js';

export const IPythonExecutionService = createDecorator<IPythonExecutionService>('tmcPythonExecution');

export interface PythonRecording {
	begin(sources: readonly TraceSource[]): void;
	batch(batch: TraceBatch): void;
	output(stream: 'stdout' | 'stderr', text: string): void;
	end(end: TraceEnd): void;
	figures?(figures: readonly Uint8Array<ArrayBuffer>[]): void;
	finish(reason: PythonFinishReason): void;
}

export interface IPythonExecutionService {
	readonly _serviceBrand: undefined;
	readonly enabled: boolean;
	readonly compatibilityMessage: string | undefined;
	readonly busy: boolean;
	readonly status: string;
	readonly onDidChange: Event<void>;
	readonly onDidReset: Event<void>;
	prepare(): void;
	run(model: ITextModel): void;
	record(model: ITextModel, recording: PythonRecording): IDisposable | undefined;
	recordProject(project: RuntimeProject, libraries: readonly string[], recording: PythonRecording): IDisposable | undefined;
	runProject(project: RuntimeProject, libraries: readonly string[]): Promise<RuntimeResult | undefined>;
	stop(): void;
	reset(): void;
}

class BrowserPythonExecution extends Disposable implements IPythonExecutionService {
	declare readonly _serviceBrand: undefined;
	private readonly changes = this._register(new Emitter<void>());
	readonly onDidChange = this.changes.event;
	private readonly resets = this._register(new Emitter<void>());
	readonly onDidReset = this.resets.event;
	private readonly runner: string | undefined;
	readonly compatibilityMessage: string | undefined;
	private readonly current = this._register(new DisposableStore());
	private assets: Record<string, ArrayBuffer> | undefined;
	private session: ReturnType<typeof createPythonSession> | undefined;
	private snapshot: IPythonSnapshot | undefined;
	private entry: IStatusbarEntryAccessor | undefined;
	private completeProject?: (result?: RuntimeResult) => void;
	private recording?: { readonly observer: PythonRecording };
	private output = '';
	private readonly resource = URI.from({ scheme: 'tmc-python-output', path: '/' + localize('output', "Python output") });
	status = '';
	busy = false;

	constructor(
		@IBrowserWorkbenchEnvironmentService environment: IBrowserWorkbenchEnvironmentService,
		@IModelService private readonly models: IModelService,
		@ITextModelService resolver: ITextModelService,
		@IEditorService private readonly editors: IEditorService,
		@IQuickInputService private readonly prompts: IQuickInputService,
		@IStatusbarService private readonly bar: IStatusbarService,
	) {
		super();
		if (isWeb && (!isChrome || isIOS)) {
			this.compatibilityMessage = localize('browserUnsupported', "Python execution is unavailable in this browser. Use a verified desktop version of Google Chrome or Microsoft Edge. You can still work on your projects and export a ZIP backup.");
		}
		this.runner = isWeb && !this.compatibilityMessage ? approvedRunner(environment.options?.tmcPython) : undefined;
		if (this.runner) {
			this._register(resolver.registerTextModelContentProvider(this.resource.scheme, {
				provideTextContent: async resource => resource.toString() === this.resource.toString()
					? this.models.getModel(resource) ?? this.models.createModel(this.output, null, resource)
					: null
			}));
		}
	}

	get enabled(): boolean {
		return !!this.runner;
	}

	private update(text: string): void {
		this.status = text;
		const name = localize('runtime', "Browser Python");
		const props = { name, text, ariaLabel: text };
		if (this.entry) {
			this.entry.update(props);
		} else {
			this.entry = this._register(this.bar.addEntry(props, 'tmc.python', StatusbarAlignment.RIGHT, 30));
		}
		this.changes.fire();
	}

	prepare(): void {
		if (this.runner && !this.busy && !this.session) {
			void this.start(this.runner);
		}
	}

	private async start(runner: string, libraries: readonly string[] = []): Promise<void> {
		this.busy = true;
		const source = new CancellationTokenSource();
		const token = source.token;
		this.current.add(toDisposable(() => source.dispose(true)));
		const timer = mainWindow.setTimeout(() => this.finish('failed'), 60000);
		this.current.add(toDisposable(() => mainWindow.clearTimeout(timer)));
		try {
			this.update(localize('preparing', "Preparing Python…"));
			if (!this.assets) {
				const assets = await loadPythonAssets(token, count => {
					if (!token.isCancellationRequested) {
						this.update(localize('loading', "Loading Python ({0}/{1})", count, Object.keys(manifest).length));
					}
				});
				if (token.isCancellationRequested) {
					return;
				}
				this.assets = assets;
			}
			let prepared = this.assets;
			if (libraries.length) {
				const total = resolveWheels(libraries).length;
				this.update(localize('packageStart', "Checking Python packages…"));
				const selected = await loadPythonAssets(token, count => {
					if (!token.isCancellationRequested) {
						this.update(localize('packageLoad', "Loading packages ({0}/{1})", count, total));
					}
				}, libraries);
				if (token.isCancellationRequested) {
					return;
				}
				prepared = { ...prepared, ...selected };
			}
			this.update(localize('checking', "Checking Python sandbox…"));
			this.session = this.current.add(createPythonSession(runner, prepared, {
				ready: () => {
					mainWindow.clearTimeout(timer);
					if (this.snapshot) {
						this.execute(this.snapshot);
					} else {
						this.busy = false;
						this.update(localize('ready', "Python ready"));
					}
				},
				output: (stream, text) => {
					if (this.recording) {
						this.recording.observer.output(stream, text);
						return;
					}
					this.output += text;
					const model = this.models.getModel(this.resource);
					if (model) {
						model.applyEdits([{ range: model.getFullModelRange().collapseToEnd(), text }]);
					}
				},
				input: async () => {
					this.update(localize('waiting', "Python waiting for input"));
					const line = await this.prompts.input({
						prompt: localize('input', "Enter a line for Python. Press Escape to stop."),
						ignoreFocusLost: true,
						validateInput: async value => value.length > 1024 ? localize('longInput', "Use at most 1,024 characters.") : undefined
					}, token);
					if (!token.isCancellationRequested) {
						this.update(localize('running', "Python running"));
					}
					return line;
				},
				finish: (reason, result) => this.finish(reason, result),
				traceBatch: batch => this.recording?.observer.batch(batch),
				traceEnd: end => this.recording?.observer.end(end),
				traceFigures: figures => this.recording?.observer.figures?.(figures)
			}));
		} catch {
			if (!token.isCancellationRequested) {
				this.finish('failed');
			}
		}
	}

	run(model: ITextModel): void {
		if (!this.enabled || this.busy || model.getLanguageId() !== 'python' || model.uri.scheme === this.resource.scheme) {
			return;
		}
		if (model.getValueLength() > 65536) {
			this.update(localize('tooLarge', "Python source exceeds 65,536 characters"));
			return;
		}
		const name = this.scriptName(model);
		this.snapshot = { source: model.getValue(), name };
		if (this.session) {
			this.execute(this.snapshot);
		} else {
			this.prepare();
		}
	}

	private scriptName(model: ITextModel): string {
		const name = basename(model.uri);
		return /^[a-zA-Z0-9_-]{1,96}\.py$/.test(name) ? name : 'main.py';
	}

	record(model: ITextModel, recording: PythonRecording): IDisposable | undefined {
		if (!this.enabled || this.busy || model.getLanguageId() !== 'python' || model.uri.scheme === this.resource.scheme) {
			return undefined;
		}
		const source = model.getValueLength() <= 40000 ? model.getValue() : undefined;
		if (source === undefined || !traceSourceFits(source)) {
			this.update(localize('traceTooLarge', "Recording supports at most 20,000 Python characters and 40,000 UTF-16 units."));
			return undefined;
		}
		const name = this.scriptName(model);
		return this.startRecording({ version: 3, name, source }, [{ name, text: source }], [], recording);
	}

	recordProject(project: RuntimeProject, libraries: readonly string[], recording: PythonRecording): IDisposable | undefined {
		if (!this.runner || this.busy) {
			return undefined;
		}
		let sources: readonly TraceSource[];
		try {
			sources = projectTraceSources(project);
		} catch {
			this.update(localize('traceProjectInvalid', "Recording needs UTF-8 Python files totalling at most 20,000 characters and 40,000 UTF-16 units."));
			return undefined;
		}
		return this.startRecording({ version: 3, project }, sources, libraries, recording);
	}

	private startRecording(snapshot: IPythonSnapshot, sources: readonly TraceSource[], libraries: readonly string[], recording: PythonRecording): IDisposable {
		const active = { observer: recording };
		this.recording = active;
		recording.begin(sources);
		if (libraries.length && this.runner) {
			this.current.clear();
			this.session = undefined;
			this.snapshot = snapshot;
			void this.start(this.runner, libraries);
		} else if (this.session) {
			this.execute(snapshot);
		} else {
			this.snapshot = snapshot;
			this.prepare();
		}
		return toDisposable(() => {
			if (this.recording === active) {
				this.stop();
			}
		});
	}

	runProject(project: RuntimeProject, libraries: readonly string[]): Promise<RuntimeResult | undefined> {
		if (!this.enabled || this.busy) {
			return Promise.resolve(undefined);
		}
		return new Promise(resolve => {
			this.completeProject = resolve;
			if (libraries.length && this.runner) {
				this.current.clear();
				this.session = undefined;
				this.snapshot = project;
				void this.start(this.runner, libraries);
			} else if (this.session) {
				this.execute(project);
			} else {
				this.snapshot = project;
				this.prepare();
			}
		});
	}

	private execute(snapshot: IPythonSnapshot): void {
		this.busy = true;
		this.snapshot = undefined;
		if (!this.recording) {
			this.clearOutput();
			void this.editors.openEditor({ resource: this.resource, options: { preserveFocus: true, pinned: true } }, SIDE_GROUP);
		}
		this.update(localize('running', "Python running"));
		this.session?.run(snapshot);
	}

	private clearOutput(): void {
		this.output = '';
		this.models.getModel(this.resource)?.setValue('');
	}

	private finish(reason: PythonFinishReason, result?: RuntimeResult): void {
		const recording = this.recording;
		this.recording = undefined;
		this.completeProject?.(reason === 'done' ? result : undefined);
		this.completeProject = undefined;
		this.current.clear();
		this.session = undefined;
		this.snapshot = undefined;
		this.busy = false;
		const labels = {
			cancelled: localize('cancelled', "Python stopped"),
			timeout: localize('timeout', "Python stopped after 60 seconds"),
			done: localize('done', "Python finished"),
			error: localize('error', "Python error. See Python output."),
			limit: localize('limit', "Python stopped at the output limit"),
			failed: localize('failed', "Python unavailable. Reset to retry.")
		};
		this.update(labels[reason]);
		recording?.observer.finish(reason);
	}

	stop(): void {
		if (this.enabled) {
			this.finish('cancelled');
		}
	}

	reset(): void {
		if (this.enabled) {
			this.stop();
			this.resets.fire();
			this.assets = undefined;
			this.clearOutput();
			this.prepare();
		}
	}
}

registerSingleton(IPythonExecutionService, BrowserPythonExecution, InstantiationType.Delayed);
