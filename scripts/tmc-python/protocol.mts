/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

// Keep the workbench side independent of the worker's Python and JavaScript objects.
export function receiver(id: string) {
	let next = 0;
	let bytes = 0;
	let state: 'loading' | 'running' | 'waiting' | 'closed' = 'loading';

	return (data: unknown, ports: readonly MessagePort[] = []) => {
		if (!data || typeof data !== 'object' || Object.getPrototypeOf(data) !== Object.prototype || ports.length) {
			throw new Error('Invalid envelope');
		}
		const message = data as Record<string, unknown>;
		const { version, run, sequence, type, text } = message;
		if (Object.keys(message).length !== 5 || version !== 1 || run !== id || sequence !== next || next >= 1024 || typeof text !== 'string' || text.length > 4096) {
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
			state = 'closed';
		} else if (state !== 'running' || (type !== 'stdout' && type !== 'stderr')) {
			throw new Error('Unexpected event');
		}
		next++;
		bytes += size;
		return { type, text };
	};
}
