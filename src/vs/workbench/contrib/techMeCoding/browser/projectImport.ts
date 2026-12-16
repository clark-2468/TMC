/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { collectEntries } from './projectArchive.js';
import { ProjectError, maxBytes, maxEntries } from './projectStore.js';

/** Read only the explicitly selected files. Stage the whole selection before publishing it. */
export async function readSelection(files: FileList, dropped?: DataTransferItemList) {
	const entries: { path: string; bytes: Uint8Array }[] = [];
	let size = 0;
	const check = (path: string) => {
		if (entries.length >= maxEntries || path.length > 513 || path.split('/').length > 33 || size > maxBytes) {
			throw new ProjectError('limit');
		}
	};
	const add = async (path: string, file: File) => {
		size += file.size;
		check(path);
		entries.push({ path, bytes: new Uint8Array(await file.arrayBuffer()) });
	};
	const visit = async (entry: FileSystemEntry, prefix: string): Promise<void> => {
		const path = prefix + entry.name;
		check(path);
		if (entry.isFile) {
			await add(path, await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject)));
		} else if (entry.isDirectory) {
			entries.push({ path: path + '/', bytes: new Uint8Array() });
			const reader = (entry as FileSystemDirectoryEntry).createReader();
			while (true) {
				const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
				if (!batch.length) {
					break;
				}
				for (const child of batch) {
					await visit(child, path + '/');
				}
			}
		} else {
			throw new ProjectError('invalid');
		}
	};
	// Capture every handle synchronously while the drop event is still active.
	if (files.length > maxEntries || (dropped && dropped.length > maxEntries)) {
		throw new ProjectError('limit');
	}
	const roots = dropped && Array.from(dropped).filter(item => item.kind === 'file').map(item => item.webkitGetAsEntry?.());
	if (roots?.some(Boolean)) {
		for (const root of roots) {
			if (!root) {
				throw new ProjectError('invalid');
			}
			await visit(root, '');
		}
	} else {
		for (const file of Array.from(files)) {
			await add(file.webkitRelativePath || file.name, file);
		}
	}
	if (!entries.length) {
		throw new ProjectError('invalid');
	}
	return collectEntries(entries);
}
