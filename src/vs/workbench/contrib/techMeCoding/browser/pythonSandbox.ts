/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { mainWindow } from '../../../../base/browser/window.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { DisposableStore, toDisposable } from '../../../../base/common/lifecycle.js';
import { generateUuid } from '../../../../base/common/uuid.js';
import { resolveWheels, wheels } from './pythonPackages.js';
import { RuntimeProject, RuntimeResult, receiveProject, validateFigures } from './projectRun.js';
import { createPythonReceiver, manifest } from './pythonProtocol.js';
import { createTraceReceiver, projectTraceSources, type TraceBatch, type TraceEnd } from './pythonTraceProtocol.js';

export type IPythonSnapshot = RuntimeProject | { readonly version: 3; readonly project: RuntimeProject } | {
	readonly version?: 3;
	readonly project?: undefined;
	readonly source: string;
	readonly name: string;
};

export type PythonFinishReason = 'done' | 'error' | 'limit' | 'timeout' | 'failed' | 'cancelled';

export interface IPythonCallbacks {
	ready(): void;
	output(stream: 'stdout' | 'stderr', text: string): void;
	input(): Promise<string | undefined>;
	finish(reason: PythonFinishReason, result?: RuntimeResult): void;
	traceBatch(batch: TraceBatch): void;
	traceEnd(end: TraceEnd): void;
	traceFigures(figures: readonly Uint8Array<ArrayBuffer>[]): void;
}

export function approvedRunner(config: { appOrigin: string; runnerOrigin: string } | undefined): string | undefined {
	if (!config || !mainWindow.isSecureContext || !mainWindow.crossOriginIsolated || !mainWindow.trustedTypes || !Object.hasOwn(WebAssembly, 'Suspending')) {
		return undefined;
	}
	try {
		const app = mainWindow.location;
		const runner = new URL(config.runnerOrigin);
		const localTest = app.hostname === '127.0.0.1' && runner.hostname === 'localhost' && runner.protocol === 'http:';
		if (app.origin === config.appOrigin && runner.origin === config.runnerOrigin && app.hostname !== runner.hostname &&
			(localTest || (app.protocol === 'https:' && runner.protocol === 'https:'))) {
			return runner.origin;
		}
	} catch {
		// An invalid host opt-in must leave execution disabled.
	}
	return undefined;
}

export async function loadPythonAssets(token: CancellationToken, progress: (count: number) => void, libraries?: readonly string[]) {
	const expected = new Map<string, { hash: string; size?: number }>();
	if (libraries) {
		for (const key of resolveWheels(libraries)) {
			const { file, hash, size } = wheels[key];
			expected.set(file, { hash, size });
		}
	} else {
		for (const [name, hash] of Object.entries(manifest)) {
			expected.set(name, { hash });
		}
	}
	const controller = new AbortController();
	const listener = token.onCancellationRequested(() => controller.abort());
	const assets: Record<string, ArrayBuffer> = Object.create(null);
	let count = 0;
	try {
		await Promise.all([...expected].map(async ([name, { hash, size }]) => {
			const response = await mainWindow.fetch('/tmc-python/314.0.8/' + name, { credentials: 'omit', redirect: 'error', signal: controller.signal });
			if (!response.ok) {
				throw new Error('Asset unavailable');
			}
			let bytes: ArrayBuffer;
			if (size !== undefined) {
				const reader = response.body?.getReader();
				if (!reader) {
					throw new Error('Missing wheel');
				}
				const output = new Uint8Array(size);
				let offset = 0;
				while (true) {
					const { done, value } = await reader.read();
					if (done) {
						break;
					}
					output.set(value, offset);
					offset += value.length;
				}
				if (offset !== size) {
					throw new Error('Truncated wheel');
				}
				bytes = output.buffer;
			} else {
				bytes = await response.arrayBuffer();
			}
			const digest = new Uint8Array(await mainWindow.crypto.subtle.digest('SHA-256', bytes));
			if (Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !== hash) {
				throw new Error('Invalid runtime digest');
			}
			assets[name] = bytes;
			progress(++count);
		}));
		return assets;
	} finally {
		controller.abort();
		listener.dispose();
	}
}

/** A fresh opaque frame owns one worker and one run. The workbench owns all deadlines. */
export function createPythonSession(runner: string, assets: Record<string, ArrayBuffer>, callbacks: IPythonCallbacks) {
	const store = new DisposableStore();
	const frame = mainWindow.document.createElement('iframe');
	frame.hidden = true;
	frame.sandbox.add('allow-scripts');
	frame.referrerPolicy = 'no-referrer';
	frame.allow = 'cross-origin-isolated';
	frame.src = runner + '/';
	const { port1: port, port2 } = new MessageChannel();
	const run = generateUuid();
	const validate = createPythonReceiver(run);
	let connected = false;
	let prepared = false;
	let running = false;
	let project: RuntimeProject | undefined;
	let recordProject = false;
	let recording: ReturnType<typeof createTraceReceiver> | undefined;
	let deadline: number | undefined;
	const fail = () => callbacks.finish('failed');
	function handshake(event: MessageEvent) {
		if (event.source !== frame.contentWindow) {
			return;
		}
		if (connected || event.origin !== 'null' || event.data !== 'ready' || event.ports.length) {
			fail();
			return;
		}
		connected = true;
		// An opaque origin requires wildcard delivery. Only the pinned window receives the capability.
		frame.contentWindow?.postMessage('start', '*', [port2]);
		port.postMessage({ run, fixture: 'prepare', assets });
	}
	store.add(toDisposable(() => {
		mainWindow.clearTimeout(deadline);
		mainWindow.removeEventListener('message', handshake);
		port.close();
		port2.close();
		frame.contentWindow?.postMessage('terminate', '*');
		frame.remove();
	}));
	mainWindow.addEventListener('message', handshake);
	port.onmessageerror = fail;
	port.onmessage = event => {
		if (store.isDisposed) {
			return;
		}
		try {
			const data = event.data;
			if (project && data?.version === 2) {
				callbacks.finish('done', receiveProject(data, project, event.ports, validate));
				return;
			}
			if (recordProject && data?.version === 3 && data.type === 'figures') {
				if (!recording?.ended || Object.getPrototypeOf(data) !== Object.prototype || Object.keys(data).length !== 5 ||
					!Object.hasOwn(data, 'figures')) {
					throw new Error('Invalid recording result');
				}
				validate({ version: 1, run: data.run, sequence: data.sequence, type: 'done', text: '' }, event.ports, recording);
				callbacks.traceFigures(validateFigures(data.figures));
				callbacks.finish('done');
				return;
			}
			const { type, text } = validate(data, event.ports, recording);
			if (type === 'ready') {
				prepared = true;
				callbacks.ready();
			} else if (!running) {
				fail();
			} else if (type === 'stdout' || type === 'stderr') {
				callbacks.output(type, text);
			} else if (type === 'input') {
				void callbacks.input().then(line => {
					if (store.isDisposed) {
						return;
					}
					if (line === undefined) {
						callbacks.finish('cancelled');
					} else {
						port.postMessage({ run, line });
					}
				}, () => { if (!store.isDisposed) { fail(); } });
			} else if (type === 'done' || type === 'error' || type === 'limit') {
				callbacks.finish(type === 'done' && (project || recordProject) ? 'failed' : type);
			}
		} catch {
			fail();
		}
	};
	mainWindow.document.body.append(frame);
	return {
		dispose: () => store.dispose(),
		run(snapshot: IPythonSnapshot) {
			if (!prepared || running || store.isDisposed) {
				return;
			}
			running = true;
			project = snapshot.version === 2 ? snapshot : undefined;
			if (snapshot.version === 3) {
				recordProject = !!snapshot.project;
				const texts = snapshot.project ? projectTraceSources(snapshot.project).map(source => source.text) : [snapshot.source];
				recording = createTraceReceiver(texts.map(text => text.split(/\r\n|\r|\n/).length), callbacks.traceBatch, callbacks.traceEnd);
			}
			deadline = mainWindow.setTimeout(() => callbacks.finish('timeout'), 60000);
			port.postMessage({ run, ...snapshot });
		}
	};
}
