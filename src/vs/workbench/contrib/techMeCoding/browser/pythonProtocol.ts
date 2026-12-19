/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export const manifest = {
	'pyodide.mjs': '1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70',
	'pyodide.asm.mjs': '22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972',
	'pyodide.asm.wasm': 'e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329',
	'pyodide-lock.json': '5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010',
	'python_stdlib.zip': '2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28'
};

// Keep the workbench side independent of the worker's Python and JavaScript objects.
export function createPythonReceiver(id: string, trace?: { readonly ended: boolean; receive(type: unknown, text: string, output: number): void }) {
	let next = 0;
	let messages = 0;
	let bytes = 0;
	let output = 0;
	let state: 'loading' | 'running' | 'waiting' | 'closed' = 'loading';

	return (data: unknown, ports: readonly MessagePort[] = [], recording = trace) => {
		if (!data || typeof data !== 'object' || Object.getPrototypeOf(data) !== Object.prototype || ports.length) {
			throw new Error('Invalid envelope');
		}
		const message = data as Record<string, unknown>;
		const { version, run, sequence, type, text } = message;
		if (Object.keys(message).length !== 5 || run !== id || sequence !== next || typeof text !== 'string') {
			throw new Error('Invalid message');
		}
		if (version === 3 && recording && state === 'running' && text.length <= 16384) {
			recording.receive(type, text, output);
			next++;
			return { type, text: '' };
		}
		if (version !== 1 || messages >= 1024 || text.length > 4096) {
			throw new Error('Invalid message');
		}
		const size = new TextEncoder().encode(text).length;
		if (size > 4096 || bytes + size > 65536) {
			throw new Error('Output limit');
		}
		if (state === 'loading' && type === 'ready' && !text) {
			state = 'running';
		} else if (state === 'running' && type === 'input' && !text) {
			state = 'waiting';
		} else if (state === 'waiting' && type === 'resumed' && !text) {
			state = 'running';
		} else if (state === 'running' && (type === 'done' || type === 'error' || type === 'limit') && !text) {
			if (type === 'done' && recording && !recording.ended) {
				throw new Error('Missing trace completion');
			}
			state = 'closed';
		} else if (state !== 'running' || (type !== 'stdout' && type !== 'stderr')) {
			throw new Error('Unexpected event');
		}
		next++;
		messages++;
		bytes += size;
		output += text.length;
		return { type, text };
	};
}

export interface RuntimeTree {
	readonly directories: string[];
	readonly files: [string, Uint8Array][];
}

export interface RuntimeResult {
	readonly tree: RuntimeTree;
	readonly figures: Uint8Array<ArrayBuffer>[];
}

export interface RuntimeProject extends RuntimeTree {
	readonly version: 2;
	readonly revision: string;
	readonly entry: string;
}
