/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createPythonReceiver } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { createTraceReceiver, type TraceBatch, type TraceEnd } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonTraceProtocol.ts';

export interface IResult {
	status: string;
	stdout: string;
	stderr: string;
	events: string[];
	startup: number;
	elapsed: number;
	ticks: number;
	termination: number;
	trace: TraceBatch[];
	traceEnd?: TraceEnd;
	firstEvent?: number;
	firstOutput?: number;
	traceWireBytes: number;
	largestBatch: number;
}

// Executed in the synthetic application page. One sandbox and port per run.
export async function exercise(options: {
	runtime: string; fixture: string; manifest: Record<string, string>; stop?: boolean; timeout?: number; lines?: number;
}): Promise<IResult> {
	const start = performance.now();
	const run = crypto.randomUUID();
	const trace: TraceBatch[] = [];
	let traceEnd: TraceEnd | undefined;
	let firstEvent: number | undefined;
	const validate = createPythonReceiver(run, options.lines ? createTraceReceiver([options.lines], batch => {
		firstEvent ??= Math.round(performance.now() - start);
		trace.push(batch);
	}, end => { traceEnd = end; }) : undefined);
	const frame = document.createElement('iframe');
	frame.sandbox.add('allow-scripts');
	frame.allow = 'cross-origin-isolated';
	frame.referrerPolicy = 'no-referrer';
	frame.src = options.runtime + '/';
	const assets: Record<string, ArrayBuffer> = {};
	const checks = await Promise.all(Object.entries(options.manifest).map(async ([name, expected]) => {
		const response = await fetch('/' + name, { credentials: 'omit', redirect: 'error' });
		const bytes = await response.arrayBuffer();
		const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
		if (!response.ok || Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !== expected) {
			return false;
		}
		assets[name] = bytes;
		return true;
	}));
	if (checks.includes(false)) {
		throw new Error('Integrity failure');
	}
	const { port1: port, port2 } = new MessageChannel();
	return new Promise((resolve) => {
		const result: IResult = { status: '', stdout: '', stderr: '', events: [], startup: 0, elapsed: 0, ticks: 0, termination: -1, trace, traceWireBytes: 0, largestBatch: 0 };
		let connected = false;
		let deadline = window.setTimeout(() => finish('load timeout'), 60000);
		const heartbeat = window.setInterval(() => result.ticks++, 10);
		let stopTime = 0;
		function finish(status: string) {
			if (stopTime) {
				return;
			}
			stopTime = performance.now();
			result.status = status;
			clearTimeout(deadline);
			clearInterval(heartbeat);
			port.close();
			frame.contentWindow?.postMessage('terminate', '*');
			deadline = window.setTimeout(dispose, 2000);
		}
		function dispose() {
			window.removeEventListener('message', handshake);
			clearTimeout(deadline);
			clearInterval(heartbeat);
			port.close();
			frame.remove();
			result.elapsed = Math.round(performance.now() - start);
			result.traceEnd = traceEnd;
			result.firstEvent = firstEvent;
			resolve(result);
		}
		function handshake(event: MessageEvent) {
			if (event.source !== frame.contentWindow) {
				return;
			}
			if (stopTime && event.origin === 'null' && event.data === 'terminated' && !event.ports.length) {
				result.termination = Math.round(performance.now() - stopTime);
				dispose();
				return;
			}
			if (connected || event.origin !== 'null' || event.data !== 'ready' || event.ports.length) {
				finish('bad handshake');
				return;
			}
			connected = true;
			frame.contentWindow!.postMessage('start', '*', [port2]);
			port.postMessage({ run, fixture: options.fixture, assets, app: location.origin, runtime: options.runtime, trace: options.lines !== undefined }, Object.values(assets));
		}
		window.addEventListener('message', handshake);
		port.onmessageerror = () => finish('decode failure');
		port.onmessage = event => {
			try {
				const { type, text } = validate(event.data, event.ports);
				if (type === 'trace') {
					const batch = trace[trace.length - 1];
					result.traceWireBytes += new TextEncoder().encode(event.data.text).byteLength;
					result.largestBatch = Math.max(result.largestBatch, batch.events.length);
				}
				result.events.push(String(type));
				if (type === 'ready') {
					result.startup = Math.round(performance.now() - start);
					result.ticks = 0;
					clearTimeout(deadline);
					deadline = window.setTimeout(() => finish('timeout'), options.timeout ?? 5000);
				} else if (type === 'stdout' || type === 'stderr') {
					result.firstOutput ??= Math.round(performance.now() - start);
					result[type] += text;
					if (options.stop && text.includes('started')) {
						clearTimeout(deadline);
						deadline = window.setTimeout(() => finish('stopped'), 150);
					}
				} else if (type === 'input') {
					if (options.stop) {
						finish('stopped');
					} else {
						port.postMessage({ run, line: 'café 🐍' });
					}
				} else if (type === 'done' || type === 'error' || type === 'limit') {
					finish(type);
				}
			} catch (error) {
				finish(error instanceof Error ? error.message : 'invalid');
			}
		};
		document.body.append(frame);
	});
}
