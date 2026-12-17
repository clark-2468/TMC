/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { decodeLessonProgress } from './lessonProject.js';
import { Lesson, parseLesson } from './lesson.js';
import { ProjectContents, ProjectError, checkTree, digest, maxBytes, maxEntries } from './projectStore.js';

const encode = new TextEncoder();
const decode = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const marker = 'TMC/1';
export const maxArchive = 26 * 1024 * 1024;

function requireValid(condition: boolean): asserts condition {
	if (!condition) {
		throw new ProjectError('invalid');
	}
}

export function crc32(bytes: Uint8Array): number {
	let value = -1;
	for (const byte of bytes) {
		value ^= byte;
		for (let bit = 0; bit < 8; bit++) {
			value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
		}
	}
	return ~value >>> 0;
}

interface ZipEntry {
	path: string;
	size: number;
	bytes: Uint8Array<ArrayBuffer>;
}

/** Write a stored ZIP. Private lesson progress is included only on explicit request. */
export async function exportProject(project: ProjectContents, includeLesson: boolean): Promise<Uint8Array<ArrayBuffer>> {
	const entries: ZipEntry[] = [];
	const hashes: [string, string][] = [];
	const add = (path: string, bytes: Uint8Array<ArrayBuffer>) => entries.push({ path, bytes, size: bytes.length });
	for (const path of project.directories) {
		add('files/' + path + '/', new Uint8Array());
	}
	for (const [path, bytes] of project.files) {
		add('files/' + path, new Uint8Array(bytes));
	}
	if (includeLesson && project.lesson !== undefined) {
		add('lesson.json', encode.encode(project.lesson));
	}
	for (const entry of entries) {
		hashes.push([entry.path, await digest(entry.bytes)]);
	}
	add('manifest.json', encode.encode(JSON.stringify({ format: 1, name: project.name, hashes })));
	const comment = encode.encode(marker);
	const names = entries.map(entry => encode.encode(entry.path));
	const length = entries.reduce((total, entry, index) => total + 76 + 2 * names[index].length + entry.size, 22 + comment.length);
	requireValid(length <= maxArchive);
	const output = new Uint8Array(length);
	const view = new DataView(output.buffer);
	let offset = 0;
	let central = entries.reduce((total, entry, index) => total + 30 + names[index].length + entry.size, 0);
	const start = central;
	for (const [index, entry] of entries.entries()) {
		const name = names[index];
		const crc = crc32(entry.bytes);
		view.setUint32(offset, 0x04034b50, true);
		view.setUint32(central, 0x02014b50, true);
		view.setUint16(central + 4, 20, true);
		for (const h of [offset + 4, central + 6]) {
			view.setUint16(h, 20, true);
			view.setUint16(h + 2, 0x800, true);
			view.setUint16(h + 8, 33, true); // 1 January 1980
			view.setUint32(h + 10, crc, true);
			view.setUint32(h + 14, entry.size, true);
			view.setUint32(h + 18, entry.size, true);
			view.setUint16(h + 22, name.length, true);
		}
		view.setUint32(central + 38, entry.path.endsWith('/') ? 16 : 0, true);
		view.setUint32(central + 42, offset, true);
		output.set(name, central + 46);
		output.set(name, offset + 30);
		output.set(entry.bytes, offset + 30 + name.length);
		offset += 30 + name.length + entry.size;
		central += 46 + name.length;
	}
	view.setUint32(central, 0x06054b50, true);
	view.setUint16(central + 8, entries.length, true);
	view.setUint16(central + 10, entries.length, true);
	view.setUint32(central + 12, central - start, true);
	view.setUint32(central + 16, start, true);
	view.setUint16(central + 20, comment.length, true);
	output.set(comment, central + 22);
	return output;
}

async function inflate(bytes: Uint8Array<ArrayBuffer>, size: number, signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> {
	// Bound input per pull even if a dishonest size header hides a highly compressible stream.
	let offset = 0;
	const stream = new ReadableStream<Uint8Array<ArrayBuffer>>({
		pull(controller) {
			if (offset >= bytes.length) {
				controller.close();
			} else {
				controller.enqueue(bytes.subarray(offset, offset + 4096));
				offset += 4096;
			}
		}
	});
	const reader = stream.pipeThrough(new DecompressionStream('deflate-raw'), { signal }).getReader();
	const output = new Uint8Array(size);
	let used = 0;
	try {
		while (true) {
			signal.throwIfAborted();
			const { value, done } = await reader.read();
			if (done) {
				break;
			}
			requireValid(used + value.length <= size);
			output.set(value, used);
			used += value.length;
		}
		requireValid(used === size);
		return output;
	} finally {
		await reader.cancel().catch(() => undefined);
	}
}

/** Accept only a bounded, single-disk ZIP32 subset. Never extract to the host filesystem. */
export async function restoreProject(input: Uint8Array<ArrayBuffer>, name: string, signal = AbortSignal.timeout(15000)): Promise<ProjectContents> {
	requireValid(input.length >= 22 && input.length <= maxArchive);
	const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
	const u16 = (offset: number) => view.getUint16(offset, true);
	const u32 = (offset: number) => view.getUint32(offset, true);
	let end = input.length - 22;
	while (end >= Math.max(0, input.length - 65557) && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== input.length)) {
		end--;
	}
	requireValid(end >= Math.max(0, input.length - 65557) && u32(end + 4) === 0);
	const backup = decode.decode(input.subarray(end + 22)) === marker;
	const count = u16(end + 10);
	const start = u32(end + 16);
	requireValid(count === u16(end + 8) && count <= maxEntries + 2 && start + u32(end + 12) === end);
	const entries: ZipEntry[] = [];
	const seen = new Set<string>();
	let total = 0;
	let position = start;
	let nextLocal = 0;
	for (let i = 0; i < count; i++) {
		signal.throwIfAborted();
		requireValid(position + 46 <= end && u32(position) === 0x02014b50);
		const flags = u16(position + 8);
		const method = u16(position + 10);
		const compressed = u32(position + 20);
		const size = u32(position + 24);
		const length = u16(position + 28);
		const offset = u32(position + 42);
		const mode = u32(position + 38);
		const kind = (mode >>> 16) & 0xf000;
		requireValid((flags & ~0x806) === 0 && (method === 0 || method === 8) && u16(position + 34) === 0);
		requireValid(length > 0 && length <= 2048 && position + 46 + length <= end);
		const path = decode.decode(input.subarray(position + 46, position + 46 + length));
		requireValid(!seen.has(path) && (!(mode & 0x400) && (!kind || kind === (path.endsWith('/') ? 0x4000 : 0x8000))));
		seen.add(path);
		total += size;
		requireValid(size <= maxBytes && total <= (backup ? 21 : 16) * 1024 * 1024 && size <= Math.max(1024, compressed * 200));
		requireValid(offset === nextLocal && offset + 30 <= start && u32(offset) === 0x04034b50);
		requireValid(u16(offset + 6) === flags && u16(offset + 8) === method && u16(offset + 26) === length);
		requireValid(u32(offset + 14) === u32(position + 16) && u32(offset + 18) === compressed && u32(offset + 22) === size);
		const data = offset + 30 + length + u16(offset + 28);
		nextLocal = data + compressed;
		requireValid(nextLocal <= start && decode.decode(input.subarray(offset + 30, offset + 30 + length)) === path);
		const payload = input.subarray(data, nextLocal);
		const bytes = method === 0 ? payload : await inflate(payload, size, signal);
		requireValid(bytes.length === size && crc32(bytes) === u32(position + 16));
		entries.push({ path, size, bytes });
		position += 46 + length + u16(position + 30) + u16(position + 32);
	}
	requireValid(position === end && nextLocal === start);
	let lesson: string | undefined;
	let privateEntry: ZipEntry | undefined;
	if (backup) {
		const manifest = entries.pop();
		requireValid(manifest?.path === 'manifest.json' && manifest.size <= 1024 * 1024);
		const parsed = JSON.parse(decode.decode(manifest.bytes));
		requireValid(parsed?.format === 1 && typeof parsed.name === 'string' && Array.isArray(parsed.hashes) && parsed.hashes.length === entries.length);
		name = parsed.name;
		for (const [index, entry] of entries.entries()) {
			signal.throwIfAborted();
			const pair = parsed.hashes[index];
			requireValid(Array.isArray(pair) && pair[0] === entry.path && pair[1] === await digest(entry.bytes));
			if (entry.path === 'lesson.json') {
				requireValid(entry.size <= 4 * 1024 * 1024);
				privateEntry = entry;
				lesson = decode.decode(entry.bytes);
				decodeLessonProgress(lesson);
			} else {
				requireValid(entry.path.startsWith('files/') && entry.path.length > 6);
				entry.path = entry.path.slice(6);
			}
		}
	}
	signal.throwIfAborted();
	const contents = collectEntries(entries.filter(entry => entry !== privateEntry));
	return { ...contents, name, lesson };
}

// Project files may be unfinished. Only interpret them as a lesson on an explicit request.
export function readProjectLesson(bytes: Uint8Array): Lesson {
	requireValid(bytes.length <= 1024 * 1024);
	const result = parseLesson(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
	requireValid(result.valid);
	return result.lesson;
}

export function collectEntries(entries: readonly { path: string; bytes: Uint8Array }[]): Pick<ProjectContents, 'directories' | 'files'> {
	const directories = new Set<string>();
	const files = new Map<string, Uint8Array>();
	const explicit = new Set<string>();
	for (const { path, bytes } of entries) {
		requireValid(path.length <= 513 && !explicit.has(path));
		explicit.add(path);
		const parts = path.split('/');
		requireValid(parts.length <= 33);
		for (let i = 1; i < parts.length; i++) {
			directories.add(parts.slice(0, i).join('/'));
		}
		requireValid(directories.size + files.size <= maxEntries);
		if (path.endsWith('/')) {
			requireValid(bytes.length === 0);
		} else {
			files.set(path, bytes);
		}
	}
	checkTree([...directories], Array.from(files, ([path, bytes]) => ({ path, size: bytes.length })));
	return { directories: [...directories], files };
}
