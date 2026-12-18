/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import type { TraceBatch, TraceBinding, TraceEvent } from './pythonTraceProtocol.js';

export interface TraceOutput {
	readonly stream: 'stdout' | 'stderr';
	readonly text: string;
}

interface Observation {
	readonly event: TraceEvent;
	readonly output: number;
}

export class TraceTimeline {
	private readonly frames: Observation[] = [];
	private readonly chunks: TraceOutput[] = [];
	index = 0;
	following = true;

	get length(): number { return this.frames.length; }
	get current(): Observation | undefined { return this.frames[this.index]; }

	add(batch: TraceBatch): void {
		for (const event of batch.events) {
			this.frames.push({ event, output: batch.output });
		}
		if (this.following) {
			this.index = Math.max(0, this.length - 1);
		}
	}

	output(stream: TraceOutput['stream'], text: string): void {
		this.chunks.push({ stream, text });
	}

	outputAt(end: number): TraceOutput[] {
		const result: TraceOutput[] = [];
		for (const chunk of this.chunks) {
			if (end <= 0) {
				break;
			}
			result.push({ stream: chunk.stream, text: chunk.text.slice(0, end) });
			end -= chunk.text.length;
		}
		return result;
	}

	seek(index: number): void {
		this.following = false;
		this.index = Math.max(0, Math.min(index, this.length - 1));
	}

	follow(): void {
		this.following = true;
		this.index = Math.max(0, this.length - 1);
	}

	bindings(scope: TraceBinding[0]) {
		const event = this.current?.event;
		if (!event) {
			return [];
		}
		const [invocation, source, , , module] = event[1][0];
		const omission = scope === 'local' ? 3 : 4;
		let prior: TraceEvent | undefined;
		for (let i = this.index - 1; i >= 0; i--) {
			const candidate = this.frames[i].event;
			if (candidate[0] !== 'gap' && (scope === 'local' ? candidate[1][0][0] === invocation :
				candidate[1][0][1] === source && candidate[1][0][4] === module)) {
				prior = candidate;
				break;
			}
		}
		const values = event[2].filter(binding => binding[0] === scope);
		const previous = new Map(prior?.[2].filter(binding => binding[0] === scope).map(binding => [binding[1], binding]));
		const rows: { binding: TraceBinding; change: 'new' | 'changed' | 'removed' | 'unknown' | undefined }[] = [];
		for (const binding of values) {
			const old = previous.get(binding[1]);
			previous.delete(binding[1]);
			const change = !prior ? undefined : !old ? (prior[omission] ? 'unknown' : 'new') :
				binding[2] !== old[2] ? 'changed' : !binding[3] || !old[3] ? 'unknown' : undefined;
			rows.push({ binding, change });
		}
		if (!event[omission]) {
			for (const binding of previous.values()) {
				rows.push({ binding, change: 'removed' });
			}
		}
		return rows;
	}
}
