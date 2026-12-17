/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { generateUuid, isUUID } from '../../../../base/common/uuid.js';

export interface ProjectContents {
	readonly name: string;
	readonly directories: readonly string[];
	readonly files: ReadonlyMap<string, Uint8Array>;
	/** Private workbench state. Never mount this as a project file. */
	readonly lesson?: string;
}

export interface ProjectSnapshot extends ProjectContents {
	readonly id: string;
	readonly revision: string;
	readonly recovered: boolean;
}

export function sameFiles(a: ProjectSnapshot, b: ProjectSnapshot): boolean {
	if (a.directories.length !== b.directories.length || a.files.size !== b.files.size || a.directories.some((path, i) => b.directories[i] !== path)) {
		return false;
	}
	for (const [key, bytes] of a.files) {
		const other = b.files.get(key);
		if (!other || other.length !== bytes.length || bytes.some((value, i) => value !== other[i])) {
			return false;
		}
	}
	return true;
}

interface FileEntry {
	readonly path: string;
	readonly hash: string;
	readonly size: number;
}

interface Manifest {
	readonly format: 1;
	readonly id: string;
	readonly nonce: string;
	readonly name: string;
	readonly directories: readonly string[];
	readonly files: readonly FileEntry[];
	readonly lesson?: string;
}

interface Revision {
	readonly manifest: Manifest;
	readonly digest: string;
}

interface Head {
	readonly id: string;
	readonly revision: string;
	readonly current: Revision;
	readonly previous?: Revision;
}

export class ProjectError extends Error {
	constructor(readonly code: 'conflict' | 'invalid' | 'limit' | 'corrupt' | 'unavailable' | 'missing') {
		super(code);
	}
}

export const maxEntries = 1024;
export const maxBytes = 16 * 1024 * 1024;
const maxLessonBytes = 4 * 1024 * 1024;
const encoder = new TextEncoder();

function checkName(name: string): void {
	if (typeof name !== 'string' || !name.trim() || name.length > 120 || /[\p{Cc}]/u.test(name)) {
		throw new ProjectError('invalid');
	}
}

export function checkTree(directories: readonly string[], files: readonly Pick<FileEntry, 'path' | 'size'>[]): void {
	if (!Array.isArray(directories) || !Array.isArray(files) || directories.length + files.length > maxEntries) {
		throw new ProjectError('limit');
	}
	const parents = new Set(directories);
	const paths = new Set<string>();
	let total = 0;
	for (const file of files) {
		if (!Number.isSafeInteger(file.size) || file.size < 0) {
			throw new ProjectError('invalid');
		}
		total += file.size;
		if (total > maxBytes) {
			throw new ProjectError('limit');
		}
	}
	for (const path of [...directories, ...files.map(file => file.path)]) {
		if (typeof path !== 'string' || path.length > 512 || /[\p{Cs}\p{Bidi_Control}]/u.test(path) || path.normalize('NFC') !== path) {
			throw new ProjectError('invalid');
		}
		const parts = path.split('/');
		const parent = parts.slice(0, -1).join('/');
		const key = path.toUpperCase();
		if (parts.length > 32 || paths.has(key) || (parent && !parents.has(parent))) {
			throw new ProjectError('invalid');
		}
		for (const part of parts) {
			if (!part || part.length > 255 || /[\\:*?"<>|\p{Cc}]|[. ]$/u.test(part) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)) {
				throw new ProjectError('invalid');
			}
		}
		paths.add(key);
	}
}

export async function digest(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
	const hash = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function prepare(id: string, contents: ProjectContents) {
	const { name, lesson } = contents;
	checkName(name);
	if (contents.directories.length + contents.files.size > maxEntries || (lesson !== undefined && lesson.length > maxLessonBytes)) {
		throw new ProjectError('limit');
	}
	const directories = [...contents.directories];
	const blobs = new Map<string, Uint8Array<ArrayBuffer>>();
	let size = 0;
	// Freeze the entire input before the first asynchronous hash.
	const copies = Array.from(contents.files, ([path, bytes]) => {
		size += bytes.byteLength;
		if (!(bytes instanceof Uint8Array) || size > maxBytes) {
			throw new ProjectError('limit');
		}
		return { path, bytes: new Uint8Array(bytes) };
	});
	const store = async (bytes: Uint8Array<ArrayBuffer>) => {
		const hash = await digest(bytes);
		blobs.set(hash, bytes);
		return hash;
	};
	const files = await Promise.all(copies.map(async ({ path, bytes }) => ({ path, hash: await store(bytes), size: bytes.length })));
	checkTree(directories, files);
	const state = lesson === undefined ? undefined : encoder.encode(lesson);
	if (state && state.length > maxLessonBytes) {
		throw new ProjectError('limit');
	}
	const manifest: Manifest = { format: 1, id, nonce: generateUuid(), name, directories, files, lesson: state && await store(state) };
	const current: Revision = { manifest, digest: await digest(encoder.encode(JSON.stringify(manifest))) };
	return { current, blobs };
}

async function verify(id: string, entry: Revision, blobs: Map<string, Uint8Array<ArrayBuffer>>): Promise<ProjectContents> {
	const m = entry.manifest;
	if (m.format !== 1 || m.id !== id || !isUUID(m.nonce) || await digest(encoder.encode(JSON.stringify(m))) !== entry.digest) {
		throw new ProjectError('corrupt');
	}
	checkName(m.name);
	checkTree(m.directories, m.files);
	const read = async (hash: string, limit: number) => {
		const bytes = blobs.get(hash);
		if (!(bytes instanceof Uint8Array) || bytes.length > limit || await digest(bytes) !== hash) {
			throw new ProjectError('corrupt');
		}
		return bytes;
	};
	const files = new Map<string, Uint8Array>();
	for (const file of m.files) {
		if (!/^[a-f0-9]{64}$/.test(file.hash)) {
			throw new ProjectError('corrupt');
		}
		const bytes = await read(file.hash, file.size);
		if (bytes.length !== file.size) {
			throw new ProjectError('corrupt');
		}
		files.set(file.path, bytes.slice());
	}
	const lesson = m.lesson === undefined ? undefined : new TextDecoder('utf-8', { fatal: true }).decode(await read(m.lesson, maxLessonBytes));
	return { name: m.name, directories: m.directories, files, lesson };
}

function projectRange(id: string): IDBKeyRange {
	if (typeof id !== 'string' || !isUUID(id)) {
		throw new ProjectError('invalid');
	}
	return IDBKeyRange.bound([id], [id, []]);
}

/** One connection per operation. Never delete or recreate a database on an open failure. */
export class ProjectStore {
	constructor(private readonly database = 'tmc.projects', private readonly factory: () => IDBFactory = () => indexedDB) { }

	private connect(): Promise<IDBDatabase> {
		return new Promise((resolve, reject) => {
			const request = this.factory().open(this.database, 1);
			let blocked = false;
			request.onblocked = () => {
				blocked = true;
				reject(new ProjectError('unavailable'));
			};
			request.onerror = () => reject(request.error);
			request.onupgradeneeded = () => {
				if (blocked) {
					request.transaction?.abort();
					return;
				}
				request.result.createObjectStore('heads');
				request.result.createObjectStore('blobs');
			};
			request.onsuccess = () => {
				if (blocked) {
					request.result.close();
					return;
				}
				resolve(request.result);
			};
		});
	}

	private async transaction<T>(mode: IDBTransactionMode, start: (heads: IDBObjectStore, blobs: IDBObjectStore, fail: (error: Error) => void) => () => T): Promise<T> {
		const db = await this.connect();
		try {
			return await new Promise<T>((resolve, reject) => {
				const tx = db.transaction(['heads', 'blobs'], mode);
				let failure: Error | undefined;
				const fail = (error: Error) => {
					failure = error;
					tx.abort();
				};
				tx.onabort = () => reject(failure ?? tx.error ?? new ProjectError('unavailable'));
				const result = start(tx.objectStore('heads'), tx.objectStore('blobs'), fail);
				tx.oncomplete = () => resolve(result());
			});
		} finally {
			db.close();
		}
	}

	async list(): Promise<{ id: string; name: string }[]> {
		const heads = await this.transaction<Head[]>('readonly', store => {
			const request = store.getAll();
			return () => request.result;
		});
		return heads.filter(head => typeof head?.id === 'string' && isUUID(head.id)).map(head => {
			const name = head.current?.manifest?.name ?? head.previous?.manifest?.name;
			return { id: head.id, name: typeof name === 'string' ? name.slice(0, 120) : head.id };
		});
	}

	async open(id: string): Promise<ProjectSnapshot> {
		const range = projectRange(id);
		const { head, keys, values } = await this.transaction('readonly', (heads, blobs) => {
			const read = heads.get(id);
			const keys = blobs.getAllKeys(range);
			const values = blobs.getAll(range);
			return () => ({ head: read.result as Head | undefined, keys: keys.result, values: values.result as Uint8Array<ArrayBuffer>[] });
		});
		if (!head) {
			throw new ProjectError('missing');
		}
		if (head.id !== id || typeof head.revision !== 'string') {
			throw new ProjectError('corrupt');
		}
		const blobs = new Map(keys.map((key, index) => [(key as string[])[1], values[index]]));
		for (const entry of [head.current, head.previous]) {
			if (!entry || (entry === head.current && entry.digest !== head.revision)) {
				continue;
			}
			try {
				const data = await verify(id, entry, blobs);
				return { ...data, id, revision: head.revision, recovered: entry !== head.current };
			} catch {
				// A bad revision must never partially populate the workbench.
			}
		}
		throw new ProjectError('corrupt');
	}

	async create(contents: ProjectContents): Promise<ProjectSnapshot> {
		const id = generateUuid();
		await this.publish(id, undefined, contents);
		return this.open(id);
	}

	async save(base: ProjectSnapshot, contents: ProjectContents, signal?: AbortSignal, guard?: () => boolean): Promise<string> {
		if (base.recovered) {
			throw new ProjectError('corrupt');
		}
		return this.publish(base.id, base, contents, signal, guard);
	}

	private async publish(id: string, base: ProjectSnapshot | undefined, contents: ProjectContents, signal?: AbortSignal, guard?: () => boolean): Promise<string> {
		const range = projectRange(id);
		const { current, blobs } = await prepare(id, contents);
		signal?.throwIfAborted();
		return this.transaction('readwrite', (heads, data, fail) => {
			const read = heads.get(id);
			read.onsuccess = () => {
				const head = read.result as Head | undefined;
				if (signal?.aborted) {
					fail(new DOMException('Cancelled', 'AbortError'));
					return;
				}
				if (head?.revision !== base?.revision || !!head !== !!base) {
					fail(new ProjectError('conflict'));
					return;
				}
				const previous = head?.current;
				const keep = new Set(blobs.keys());
				if (previous) {
					for (const file of previous.manifest.files) {
						keep.add(file.hash);
					}
					if (previous.manifest.lesson) {
						keep.add(previous.manifest.lesson);
					}
				}
				const keys = data.getAllKeys(range);
				keys.onsuccess = () => {
					if (signal?.aborted) {
						fail(new DOMException('Cancelled', 'AbortError'));
						return;
					}
					if (guard && !guard()) {
						fail(new ProjectError('conflict'));
						return;
					}
					for (const key of keys.result) {
						if (!keep.has((key as string[])[1])) {
							data.delete(key);
						}
					}
					for (const [hash, bytes] of blobs) {
						data.put(bytes, [id, hash]);
					}
					heads.put({ id, revision: current.digest, current, previous } satisfies Head, id);
				};
			};
			return () => current.digest;
		});
	}

	async delete(base: ProjectSnapshot): Promise<void> {
		const range = projectRange(base.id);
		return this.transaction('readwrite', (heads, data, fail) => {
			const read = heads.get(base.id);
			read.onsuccess = () => {
				if (read.result?.revision !== base.revision) {
					fail(new ProjectError('conflict'));
					return;
				}
				heads.delete(base.id);
				data.delete(range);
			};
			return () => undefined;
		});
	}
}
