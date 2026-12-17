/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { decodeBase64 } from '../../../../../base/common/buffer.js';
import { generateUuid } from '../../../../../base/common/uuid.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { FileChangeType, FileType } from '../../../../../platform/files/common/files.js';
import { collectEntries, exportProject, readProjectLesson, restoreProject } from '../../browser/projectArchive.js';
import { ProjectFiles, projectURI } from '../../browser/projectFiles.js';
import { libraries, resolveWheels, wheels } from '../../browser/pythonPackages.js';
import { checkFigure, projectChanges, receiveProject, selectProject, validateTree } from '../../browser/projectRun.js';
import { createPythonReceiver } from '../../browser/pythonProtocol.js';
import { ProjectContents, ProjectError, ProjectStore } from '../../browser/projectStore.js';

const binary = new Uint8Array([0, 1, 255, 0]);
const sample: ProjectContents = {
	name: 'Sample',
	directories: ['src', 'src/empty'],
	files: new Map([['src/bytes.bin', binary], ['lesson.json', new Uint8Array([123, 125])]])
};

suite('TMC project files', () => {
	const disposables = ensureNoDisposablesAreLeakedInTestSuite();
	let database: string;
	let store: ProjectStore;
	let provider: ProjectFiles;
	let id: string;
	let locked: boolean;

	setup(async function () {
		if (typeof indexedDB === 'undefined') {
			this.skip();
		}
		database = 'test.tmc.' + generateUuid();
		store = new ProjectStore(database);
		id = (await store.create(sample)).id;
		locked = false;
		provider = disposables.add(new ProjectFiles(store, () => locked));
		await provider.mount(id);
	});

	teardown(async () => {
		if (database) {
			await new Promise<void>((resolve, reject) => {
				const request = indexedDB.deleteDatabase(database);
				request.onerror = () => reject(request.error);
				request.onblocked = () => reject(new Error('Database connection leaked'));
				request.onsuccess = () => resolve();
			});
		}
	});

	const write = { create: true, overwrite: false, unlock: false, atomic: false } as const;
	const remove = { recursive: true, useTrash: false, atomic: false } as const;

	test('real revisions, nested directories, edits, subtree moves and recursive deletion', async () => {
		const events: FileChangeType[] = [];
		disposables.add(provider.onDidChangeFile(changes => events.push(...changes.map(change => change.type))));
		await provider.mkdir(projectURI(id, 'src/lib'));
		const data = binary.slice();
		const file = projectURI(id, 'src/lib/test');
		await provider.writeFile(file, data, write);
		data.fill(42);
		const read = await provider.readFile(file);
		read.fill(99);
		assert.deepStrictEqual(await provider.readFile(file), binary);
		await assert.rejects(provider.writeFile(file, data, write));
		await provider.writeFile(file, data, { ...write, overwrite: true });
		assert.deepStrictEqual(events, [FileChangeType.ADDED, FileChangeType.ADDED, FileChangeType.UPDATED]);
		await provider.rename(projectURI(id, 'src'), projectURI(id, 'dst'));
		assert.deepStrictEqual(await provider.readdir(projectURI(id, 'dst/lib')), [['test', FileType.File]]);
		assert.deepStrictEqual((await store.open(id)).files.get('dst/lib/test'), data);
		await assert.rejects(provider.delete(projectURI(id, 'dst'), { ...remove, recursive: false }));
		await provider.delete(projectURI(id, 'dst'), remove);
		assert.deepStrictEqual(await provider.readdir(projectURI(id)), [['lesson.json', FileType.File]]);
	});

	test('denies other projects, ambiguous URIs and operations on open editors', async () => {
		const other = (await store.create(sample)).id;
		const file = projectURI(id, 'lesson.json');
		for (const invalid of [projectURI(other), file.with({ authority: 'other' }), file.with({ query: 'a' }), projectURI(id, '../lesson.json')]) {
			await assert.rejects(provider.stat(invalid));
			await assert.rejects(provider.rename(file, invalid));
		}
		locked = true;
		await assert.rejects(provider.mount(other));
		await assert.rejects(provider.delete(file, remove));
		await assert.rejects(provider.rename(file, projectURI(id, 'test')));
		await assert.rejects(provider.delete(projectURI(id), remove));
		assert.strictEqual(provider.project?.id, id);
	});

	test('duplicate uploads and concurrent changes commit no partial data or events', async () => {
		let changes = 0;
		disposables.add(provider.onDidChangeFile(() => changes++));
		const base = await store.open(id);
		await assert.rejects(provider.importFiles(id, { directories: [], files: new Map([['first', binary], ['lesson.json', binary]]) }));
		assert.deepStrictEqual(await store.open(id), base);
		await store.save(base, { ...base, files: new Map([['new', binary]]) });
		await assert.rejects(provider.writeFile(projectURI(id, 'x'), binary, write), { code: 'conflict' });
		assert.deepStrictEqual([...(await store.open(id)).files.keys()], ['new']);
		assert.strictEqual(changes, 0);
	});

	test('only selected project data crosses the boundary, with no private state or project ID', async () => {
		await provider.importFiles(id, collectEntries([{ path: 'lib/main.py', bytes: binary }]));
		const base = provider.project!;
		const sent = selectProject(base, 'lib/main.py', ['src/empty']);
		assert.deepStrictEqual(Object.keys(sent).sort(), ['directories', 'entry', 'files', 'revision', 'version']);
		assert.deepStrictEqual(sent.directories, ['lib', 'src', 'src/empty']);
		assert.deepStrictEqual(sent.files.map(([path]) => path), ['lib/main.py']);
		assert.throws(() => projectChanges(base, sent, { directories: [], files: [['lesson.json', binary]] }), ProjectError);
		const result = { directories: sent.directories, files: sent.files.slice() };
		result.files.push(['out', binary]);
		const changes = projectChanges(base, sent, result);
		assert.deepStrictEqual(changes.added, ['out']);
		locked = true;
		await assert.rejects(provider.applyRun(base, changes, () => true), { code: 'conflict' });
		locked = false;
		let clean = true;
		await assert.rejects(provider.applyRun(base, changes, () => {
			const before = clean;
			clean = false;
			return before;
		}), { code: 'conflict' });
		assert.strictEqual((await store.open(id)).revision, base.revision);
		await provider.applyRun(base, changes, () => true);
		assert.deepStrictEqual(await provider.readFile(projectURI(id, 'out')), binary);
		assert.deepStrictEqual(await provider.readFile(projectURI(id, 'src/bytes.bin')), binary);
		await assert.rejects(provider.applyRun(base, changes, () => true), { code: 'conflict' });
	});

	test('hostile project trees and forged or out-of-order results fail closed', async () => {
		await provider.writeFile(projectURI(id, 'main.py'), binary, write);
		const sent = selectProject(provider.project!, 'main.py', []);
		const tree = { directories: [], files: sent.files };
		for (const files of [[['../x', binary]], [['x', binary], ['X', binary]], [['x', binary.subarray(1)]], [['x', 'text']], [['x', new Uint8Array(16777217)]]]) {
			assert.throws(() => validateTree({ ...tree, files }));
		}
		const message = { version: 2, run: 'id', sequence: 1, type: 'result', revision: sent.revision, tree, figures: [] };
		const receive = createPythonReceiver('id');
		assert.throws(() => receiveProject(message, sent, [], receive));
		receive({ version: 1, run: 'id', sequence: 0, type: 'ready', text: '' });
		for (const patch of [{ run: 'other' }, { version: 3 }, { sequence: 4 }, { revision: 'other' }, { extra: 1 }]) {
			assert.throws(() => receiveProject({ ...message, ...patch }, sent, [], receive));
		}
		assert.deepStrictEqual(receiveProject(message, sent, [], receive), { tree, figures: [] });
		assert.throws(() => receiveProject(message, sent, [], receive));
	});

	test('imports inferred parent folders and preserves private data from a newer revision', async () => {
		const base = await store.open(id);
		await store.save(base, { ...base, lesson: 'private' });
		await provider.importFiles(id, collectEntries([{ path: 'dir/sub/π.txt', bytes: binary }]));
		assert.strictEqual((await store.open(id)).lesson, 'private');
		assert.deepStrictEqual(await provider.readFile(projectURI(id, 'dir/sub/π.txt')), binary);
		await assert.rejects(provider.readFile(projectURI(id, 'lesson')));
	});
});

suite('TMC project archive', () => {
	ensureNoDisposablesAreLeakedInTestSuite();
	test('scientific dependencies are bounded and restricted to the pinned closure', () => {
		assert.deepStrictEqual(resolveWheels([]), []);
		assert.deepStrictEqual(resolveWheels(['openpyxl']), ['openpyxl', 'et-xmlfile']);
		const all = resolveWheels(libraries);
		assert.strictEqual(all.length, 21);
		assert.strictEqual(wheels.pillow.version, '13.0.0');
		assert.strictEqual(all.reduce((sum, key) => sum + wheels[key].size, 0), 41027878);
		assert.ok(all.every(key => wheels[key].size < 25 * 1024 * 1024 && /^[a-f0-9]{64}$/.test(wheels[key].hash)));
		for (const name of ['micropip', '../numpy', '__proto__', 'https://example.invalid/a.whl']) {
			assert.throws(() => resolveWheels([name]));
		}
	});

	test('refuses active content and oversize, corrupt or trailing figure data', () => {
		assert.throws(() => checkFigure(new TextEncoder().encode('<svg/>')), ProjectError);
		assert.throws(() => checkFigure(new Uint8Array(1048577)), ProjectError);
		const png = new Uint8Array(decodeBase64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=').buffer);
		checkFigure(png);
		assert.throws(() => checkFigure(new Uint8Array([...png, 0])), ProjectError);
		const huge = png.slice();
		new DataView(huge.buffer).setUint32(16, 1601);
		assert.throws(() => checkFigure(huge), ProjectError);
		png[44] ^= 1;
		assert.throws(() => checkFigure(png), ProjectError);
	});

	test('exports exact binary data, empty folders and a public lesson.json independently of progress', async () => {
		const lesson = JSON.stringify({
			format: 1, step: 0, drafts: ['private'], exercises: [null],
			lesson: { version: 1, title: 'Example', objective: 'Learn', steps: [{ title: 'Step', instruction: 'Read', check: 'Predict' }] }
		});
		for (const include of [false, true]) {
			const zip = await exportProject({ ...sample, lesson }, include);
			assert.strictEqual(new TextDecoder().decode(zip).includes('private'), include);
			assert.deepStrictEqual(await restoreProject(zip, 'test'), { ...sample, lesson: include ? lesson : undefined });
		}
		const invalid = await exportProject({ ...sample, lesson: '{}' }, true);
		await assert.rejects(restoreProject(invalid, 'test'));
	});

	test('unfinished lesson files can be backed up but opening requires valid v1 data', async () => {
		const bytes = new TextEncoder().encode('{');
		const zip = await exportProject({ ...sample, files: new Map([['draft.tmc.json', bytes]]) }, false);
		const restored = await restoreProject(zip, 'test');
		assert.deepStrictEqual(restored.files.get('draft.tmc.json'), bytes);
		assert.throws(() => readProjectLesson(bytes));
		assert.throws(() => readProjectLesson(new TextEncoder().encode('{"version":2}')));
		const lesson = { version: 1, title: 'Example', objective: 'Learn', steps: [{ title: 'Step', instruction: 'Read', check: 'Predict' }] };
		assert.strictEqual(readProjectLesson(new TextEncoder().encode(JSON.stringify(lesson))).title, lesson.title);
	});

	test('reads a deflated Python zipfile fixture and rejects CRC errors, extra data, truncation and excessive expansion', async () => {
		const zip = new Uint8Array(decodeBase64('UEsDBBQAAAAIAHurkF2GphA2BwAAAAUAAAAJAAAAc3JjL2EudHh0y0jNyckHAFBLAQIUAxQAAAAIAHurkF2GphA2BwAAAAUAAAAJAAAAAAAAAAAAAACAAQAAAABzcmMvYS50eHRQSwUGAAAAAAEAAQA3AAAALgAAAAAA').buffer);
		const result = await restoreProject(zip, 'fixture');
		assert.strictEqual(new TextDecoder().decode(result.files.get('src/a.txt')), 'hello');
		await assert.rejects(restoreProject(zip.subarray(0, -1), 'test'));
		await assert.rejects(restoreProject(new Uint8Array([...zip, 1]), 'test'));
		for (const [local, central, value] of [[14, 16, 0], [22, 24, 1500], [22, 24, 3], [6, 8, 1]]) {
			const bad = zip.slice();
			const view = new DataView(bad.buffer);
			view.setUint32(local, value, true);
			view.setUint32(46 + central, value, true);
			await assert.rejects(restoreProject(bad, 'test'));
		}
		const controller = new AbortController();
		controller.abort();
		await assert.rejects(restoreProject(zip, 'test', controller.signal), { name: 'AbortError' });
	});

	test('rejects unsafe ZIP paths, case aliases, duplicate selections, links and damaged manifests', async () => {
		for (const path of ['../bad', '/x', 'x/../y', 'C:/user', 'a\\b', 'x//y', 'LESSON.JSON', 'NUL.txt']) {
			const zip = await exportProject({ ...sample, files: new Map([...sample.files, [path, binary]]) }, false);
			await assert.rejects(restoreProject(zip, 'test'), ProjectError);
		}
		const entry = { path: 'file', bytes: binary };
		assert.throws(() => collectEntries([entry, entry]), ProjectError);
		assert.throws(() => collectEntries([{ ...entry, path: 'dir/' }]), ProjectError);
		const zip = await exportProject(sample, false);
		const view = new DataView(zip.buffer);
		const central = view.getUint32(zip.length - 27 + 16, true);
		view.setUint32(central + 38, 0xa0000000, true);
		await assert.rejects(restoreProject(zip, 'test'));
		view.setUint32(central + 38, 16, true);
		zip[central - 3] ^= 1;
		await assert.rejects(restoreProject(zip, 'test'));
	});
});
