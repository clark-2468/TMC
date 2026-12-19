/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import type { RuntimeProject } from './pythonProtocol.js';

export interface TraceSource {
	readonly name: string;
	readonly text: string;
}

export type TraceFrame = readonly [invocation: number, source: number, line: number, name: string, module?: number];
export type TraceBinding = readonly [scope: 'local' | 'global', name: string, preview: string, complete: boolean, alias: number | null];
export type TraceKind = 'call' | 'line' | 'return' | 'exception' | 'yield' | 'unwind' | 'gap';
export type TraceEvent = readonly [
	kind: TraceKind, stack: readonly TraceFrame[], bindings: readonly TraceBinding[],
	localsOmitted: boolean, globalsOmitted: boolean, stackOmitted: boolean, detail: string | null,
];
export type TraceEnd = 'complete' | 'limit' | 'interrupted';
export interface TraceBatch {
	readonly events: readonly TraceEvent[];
	readonly output: number;
}

export function traceSourceFits(text: string): boolean {
	if (text.length > 40000) {
		return false;
	}
	let characters = 0;
	for (const _ of text) {
		if (++characters > 20000) {
			return false;
		}
	}
	return true;
}

// Both ends derive the same source IDs from the selected file list. Dataset bytes
// are part of project execution only. They do not become trace sources.
export function projectTraceSources(project: RuntimeProject): TraceSource[] {
	const sources: TraceSource[] = [];
	const decoder = new TextDecoder('utf-8', { fatal: true });
	let bytes = 0;
	let units = 0;
	let characters = 0;
	for (const [name, data] of project.files) {
		if (!name.endsWith('.py')) {
			continue;
		}
		bytes += data.byteLength;
		// Allow a UTF-8 BOM per file in addition to encoded source characters.
		if (bytes > 80000 + 3 * 1024) {
			throw new Error('Source exceeds recording limit');
		}
		const text = decoder.decode(data);
		units += text.length;
		for (const _ of text) {
			characters++;
		}
		if (units > 40000 || characters > 20000) {
			throw new Error('Source exceeds recording limit');
		}
		sources.push({ name, text });
	}
	return sources;
}

// Serialised into the isolation harness. Keep validation self-contained and use
// only the host's immutable source line counts and observed output position.
export function createTraceReceiver(
	lineCounts: readonly number[],
	onBatch: (batch: TraceBatch) => void,
	onEnd: (end: TraceEnd) => void,
) {
	const sources = lineCounts.slice();
	let count = 0;
	let bytes = 0;
	let ended = false;
	let identities = new Map<number, string>();
	const integer = (value: unknown, low: number, high: number): value is number =>
		typeof value === 'number' && Number.isSafeInteger(value) && value >= low && value <= high;
	const string = (value: unknown, max: number): value is string =>
		typeof value === 'string' && value.length <= max * 2 && Array.from(value).length <= max;

	return {
		get ended() { return ended; },
		receive(type: unknown, text: string, output: number) {
			if (ended) {
				throw new Error('Recording has already ended');
			}
			if (type === 'trace-end' && (text === 'complete' || text === 'limit' || text === 'interrupted')) {
				ended = true;
				onEnd(text);
				return;
			}
			const size = new TextEncoder().encode(text).byteLength;
			if (type !== 'trace' || size > 16384 || bytes + size > 524288) {
				throw new Error('Invalid trace batch');
			}
			const message: unknown = JSON.parse(text);
			if (!Array.isArray(message) || message.length !== 2 || message[0] !== count ||
				!Array.isArray(message[1]) || message[1].length < 1 || message[1].length > 16 || count + message[1].length > 200) {
				throw new Error('Invalid trace sequence or count');
			}
			const candidateIdentities = new Map(identities);
			for (const event of message[1] as unknown[]) {
				if (!Array.isArray(event) || event.length !== 7) {
					throw new Error('Invalid trace event');
				}
				const [kind, stack, bindings, localsOmitted, globalsOmitted, stackOmitted, detail] = event;
				if (!['call', 'line', 'return', 'exception', 'yield', 'unwind', 'gap'].includes(kind) ||
					!Array.isArray(stack) || stack.length < 1 || stack.length > 8 ||
					!Array.isArray(bindings) || bindings.length > 12 ||
					typeof localsOmitted !== 'boolean' || typeof globalsOmitted !== 'boolean' || typeof stackOmitted !== 'boolean' ||
					(kind === 'gap' && (bindings.length !== 0 || !localsOmitted || !globalsOmitted || !stackOmitted)) ||
					(['return', 'exception', 'yield'].includes(kind) ? !string(detail, 100) : detail !== null)) {
					throw new Error('Invalid observation');
				}
				const frames = new Set<number>();
				for (const frame of stack) {
					if (!Array.isArray(frame) || (frame.length !== 4 && frame.length !== 5) || !integer(frame[0], 1, 200) ||
						frames.has(frame[0]) || !integer(frame[1], 0, sources.length - 1) ||
						!integer(frame[2], 1, sources[frame[1]]) || !string(frame[3], 80) ||
						(frame.length === 5 && !integer(frame[4], 1, 1025))) {
						throw new Error('Invalid trace frame');
					}
					frames.add(frame[0]);
					const identity = JSON.stringify([frame[1], frame[3], frame[4]]);
					const known = candidateIdentities.get(frame[0]);
					if (known !== undefined && known !== identity) {
						throw new Error('Trace invocation changed identity');
					}
					candidateIdentities.set(frame[0], identity);
				}
				const names = new Set<string>();
				for (const binding of bindings) {
					if (!Array.isArray(binding) || binding.length !== 5 || !['local', 'global'].includes(binding[0]) ||
						!string(binding[1], 80) || !binding[1] || !string(binding[2], 100) ||
						typeof binding[3] !== 'boolean' || (binding[4] !== null && !integer(binding[4], 1, 12))) {
						throw new Error('Invalid trace binding');
					}
					const name = binding[0] + ':' + binding[1];
					if (names.has(name)) {
						throw new Error('Duplicate trace binding');
					}
					names.add(name);
				}
			}
			count += message[1].length;
			bytes += size;
			identities = candidateIdentities;
			onBatch({ events: message[1], output });
		}
	};
}
