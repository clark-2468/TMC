/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { ProjectError, ProjectSnapshot, checkTree, maxBytes, maxEntries } from './projectStore.js';

export interface RuntimeTree {
	readonly directories: string[];
	readonly files: [string, Uint8Array][];
}

export interface RuntimeProject extends RuntimeTree {
	readonly version: 2;
	readonly revision: string;
	readonly entry: string;
}

export interface ProjectChanges {
	readonly added: string[];
	readonly removed: string[];
	readonly modified: string[];
	readonly files: ReadonlyMap<string, Uint8Array>;
	readonly directories: readonly string[];
}

/** The host retains the project ID, unselected bytes and all private state. */
export function selectProject(base: ProjectSnapshot, entry: string, selected: readonly string[]): RuntimeProject {
	const paths = new Set([...selected, entry]);
	const directories = new Set<string>();
	const files: RuntimeTree['files'] = [];
	if (base.recovered || !base.files.has(entry) || !entry.endsWith('.py')) {
		throw new ProjectError('invalid');
	}
	for (const path of paths) {
		const bytes = base.files.get(path);
		if (bytes) {
			files.push([path, bytes.slice()]);
		} else if (base.directories.includes(path)) {
			directories.add(path);
		} else {
			throw new ProjectError('invalid');
		}
		let index = path.lastIndexOf('/');
		while (index > 0) {
			directories.add(path.slice(0, index));
			index = path.lastIndexOf('/', index - 1);
		}
	}
	return { version: 2, revision: base.revision, entry, directories: [...directories].sort(), files };
}

/** Validate the complete hostile tree before calculating a delta. Reject views into larger or shared buffers. */
export function validateTree(value: unknown): RuntimeTree {
	const tree = value as RuntimeTree;
	if (!tree || Object.getPrototypeOf(tree) !== Object.prototype || Object.keys(tree).length !== 2 ||
		!Array.isArray(tree.directories) || !Array.isArray(tree.files) || tree.directories.length + tree.files.length > maxEntries) {
		throw new ProjectError('invalid');
	}
	let total = 0;
	for (const pair of tree.files) {
		if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || !(pair[1] instanceof Uint8Array)) {
			throw new ProjectError('invalid');
		}
		const bytes = pair[1];
		total += bytes.byteLength;
		if (total > maxBytes || !(bytes.buffer instanceof ArrayBuffer) || Reflect.get(bytes.buffer, 'resizable') || bytes.buffer.byteLength !== bytes.byteLength) {
			throw new ProjectError('limit');
		}
	}
	checkTree(tree.directories, tree.files.map(([path, bytes]) => ({ path, size: bytes.length })));
	return tree;
}

export function receiveProject(data: unknown, request: RuntimeProject, ports: readonly MessagePort[], receive: (message: unknown, ports: readonly MessagePort[]) => unknown): RuntimeTree {
	const message = data as Record<string, unknown>;
	if (!message || Object.getPrototypeOf(message) !== Object.prototype || Object.keys(message).length !== 6 ||
		message.version !== 2 || message.type !== 'result' || message.revision !== request.revision) {
		throw new Error('Invalid project result');
	}
	// Consume the same run ID, state transition and sequence budget as a terminal v1 event.
	receive({ version: 1, run: message.run, sequence: message.sequence, type: 'done', text: '' }, ports);
	return validateTree(message.tree);
}

export function projectChanges(base: ProjectSnapshot, sent: RuntimeProject, result: RuntimeTree): ProjectChanges {
	if (sent.revision !== base.revision) {
		throw new ProjectError('conflict');
	}
	const { files: returned, directories } = validateTree(result);
	const files = new Map(base.files);
	const folders = new Set(base.directories);
	const original = new Map(sent.files);
	const received = new Map(returned);
	const added: string[] = [];
	const removed: string[] = [];
	const modified: string[] = [];
	for (const path of sent.directories) {
		if (!directories.includes(path)) {
			folders.delete(path);
			removed.push(path + '/');
		}
	}
	for (const path of directories) {
		if (!sent.directories.includes(path)) {
			if (folders.has(path)) {
				throw new ProjectError('conflict');
			}
			folders.add(path);
			added.push(path + '/');
		}
	}
	for (const [path] of original) {
		if (!received.has(path)) {
			files.delete(path);
			removed.push(path);
		}
	}
	for (const [path, bytes] of received) {
		const previous = original.get(path);
		if (!previous && files.has(path)) {
			throw new ProjectError('conflict');
		}
		if (!previous || previous.length !== bytes.length || previous.some((value, i) => bytes[i] !== value)) {
			(previous ? modified : added).push(path);
			files.set(path, bytes.slice());
		}
	}
	checkTree([...folders], Array.from(files, ([path, bytes]) => ({ path, size: bytes.length })));
	return { added, modified, removed, files, directories: [...folders] };
}
