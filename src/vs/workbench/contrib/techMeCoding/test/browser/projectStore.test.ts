/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { generateUuid } from '../../../../../base/common/uuid.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { LessonProgress, LessonProject } from '../../browser/lessonProject.js';
import { ProjectContents, ProjectError, ProjectStore } from '../../browser/projectStore.js';

suite('TMC browser projects', () => {
	const disposables = ensureNoDisposablesAreLeakedInTestSuite();
	let database: string;
	let store: ProjectStore;
	const empty: ProjectContents = { name: 'Independent', directories: [], files: new Map() };
	const progress: LessonProgress = {
		format: 1, step: 0,
		lesson: { version: 1, title: 'Example', objective: 'Learn', steps: [{ title: 'Step', instruction: 'Read', check: 'Predict' }] },
		drafts: ['print("你好")'], exercises: [{ answer: '你好', hintOpen: true, checked: true }]
	};

	setup(function () {
		if (typeof indexedDB === 'undefined') {
			this.skip();
		}
		database = 'test.tmc.' + generateUuid();
		store = new ProjectStore(database);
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

	async function damage(id: string, abort: boolean): Promise<void> {
		await new Promise<void>((resolve, reject) => {
			const request = indexedDB.open(database);
			request.onerror = () => reject(request.error);
			request.onsuccess = () => {
				const db = request.result;
				const tx = db.transaction(['heads', 'blobs'], 'readwrite');
				const heads = tx.objectStore('heads');
				const head = heads.get(id);
				head.onsuccess = () => {
					const key = [id, head.result.current.manifest.files[0].hash];
					tx.objectStore('blobs').delete(key);
					if (abort) {
						heads.delete(id);
						tx.abort();
					}
				};
				tx.onabort = () => abort ? resolve() : reject(tx.error);
				tx.oncomplete = () => abort ? reject(new Error('Unexpected commit')) : resolve();
				db.close();
			};
		});
	}

	test('reopens independent projects with nested directories, Unicode and binary copies', async () => {
		const bytes = new Uint8Array([0, 255, 7]);
		const first = await store.create({ ...empty, directories: ['café', 'café/empty'], files: new Map([['café/a.bin', bytes], ['b.bin', bytes]]) });
		const second = await store.create(empty);
		bytes.fill(1);
		first.files.get('b.bin')!.fill(2);
		assert.deepStrictEqual(first.files.get('café/a.bin'), new Uint8Array([0, 255, 7]));
		const reopened = await new ProjectStore(database).open(first.id);
		assert.deepStrictEqual(reopened.files.get('b.bin'), new Uint8Array([0, 255, 7]));
		assert.deepStrictEqual(reopened.directories, ['café', 'café/empty']);
		assert.strictEqual((await store.open(second.id)).files.size, 0);
		assert.strictEqual((await store.list()).length, 2);
		await store.delete(second);
		await assert.rejects(store.open(second.id), { code: 'missing' });
		assert.strictEqual((await store.open(first.id)).revision, first.revision);
	});

	test('rejects paths outside the project, collisions and missing parents', async () => {
		for (const directories of [['.'], ['..'], ['/root'], ['C:/a'], ['a\\b'], ['a/../b'], ['a', 'A'], ['a/child'], ['e\u0301'], ['NUL.txt'], ['a.'], ['a//b']]) {
			await assert.rejects(store.create({ ...empty, directories }), ProjectError);
		}
		await assert.rejects(store.create({ ...empty, directories: ['a'], files: new Map([['A', new Uint8Array()]]) }), ProjectError);
		await assert.rejects(store.create({ ...empty, directories: Array.from({ length: 1025 }, (_, i) => String(i)) }), { code: 'limit' });
		await assert.rejects(store.create({ ...empty, files: new Map([['big', new Uint8Array(16 * 1024 * 1024 + 1)]]) }), { code: 'limit' });
		assert.deepStrictEqual(await store.list(), []);
	});

	test('two writers cannot both publish, rename or delete from a stale revision', async () => {
		const base = await store.create(empty);
		const second = new ProjectStore(database);
		const results = await Promise.allSettled([store.save(base, { ...empty, name: 'First' }), second.save(base, { ...empty, name: 'Second' })]);
		assert.strictEqual(results.filter(result => result.status === 'fulfilled').length, 1);
		const rejected = results.find(result => result.status === 'rejected');
		assert.strictEqual(rejected?.reason.code, 'conflict');
		await assert.rejects(second.delete(base), { code: 'conflict' });
		assert.notStrictEqual((await store.open(base.id)).name, empty.name);
	});

	test('cancelled or interrupted writes leave the complete old revision', async () => {
		const base = await store.create({ ...empty, files: new Map([['x', new Uint8Array([9])]]) });
		const controller = new AbortController();
		const save = store.save(base, empty, controller.signal);
		controller.abort();
		await assert.rejects(save, { name: 'AbortError' });
		await damage(base.id, true);
		assert.deepStrictEqual(await store.open(base.id), base);
	});

	test('falls back to a verified revision and refuses a project with no valid copy', async () => {
		const base = await store.create({ ...empty, files: new Map([['x', new Uint8Array([9])]]) });
		const revision = await store.save(base, { ...empty, files: new Map([['y', new Uint8Array([8])]]) });
		await damage(base.id, false);
		const recovered = await store.open(base.id);
		assert.deepStrictEqual(recovered, { ...base, recovered: true, revision });
		await assert.rejects(store.save(recovered, empty), { code: 'corrupt' });
		await assert.rejects(store.save(base, empty), { code: 'conflict' });
		const only = await store.create(base);
		await damage(only.id, false);
		await assert.rejects(store.open(only.id), { code: 'corrupt' });
	});

	test('restores private lesson progress without placing it in files', async () => {
		const project = disposables.add(new LessonProject(() => progress, store));
		assert.ok(await project.flush('Lesson'));
		const other = disposables.add(new LessonProject(() => progress, store));
		assert.deepStrictEqual(await other.restore(project.id!), progress);
		assert.strictEqual((await store.open(project.id!)).files.size, 0);
		project.edit();
		await project.flush();
		other.edit();
		assert.strictEqual(await other.flush(), false);
		assert.ok(other.dirty && other.needsCopy);
		assert.ok(await other.flush('Keep both'));
		assert.notStrictEqual(project.id, other.id);
	});

	test('saving drafts and copying a lesson preserve intervening project file changes', async () => {
		const project = disposables.add(new LessonProject(() => progress, store));
		assert.ok(await project.flush('Lesson'));
		const base = await store.open(project.id!);
		const files = new Map([['answers.csv', new Uint8Array([1])]]);
		await store.save(base, { ...base, files });
		project.edit();
		assert.ok(await project.flush());
		const next = await store.open(project.id!);
		assert.deepStrictEqual(next.files, files);
		files.set('data.csv', new Uint8Array([2]));
		await store.save(next, { ...next, files });
		assert.ok(await project.flush('Copy'));
		assert.deepStrictEqual((await store.open(project.id!)).files, files);
	});

	test('storage denial and quota errors retain unsaved state without automatic fallback', async () => {
		for (const name of ['SecurityError', 'QuotaExceededError']) {
			const denied = new ProjectStore(database, () => { throw new DOMException('Synthetic failure', name); });
			const project = disposables.add(new LessonProject(() => progress, denied));
			assert.strictEqual(await project.flush('Unavailable'), false);
			assert.ok(project.dirty);
			assert.strictEqual(project.id, undefined);
		}
		assert.deepStrictEqual(await store.list(), []);
	});

	test('an edit during a pending save remains dirty until a later flush', async () => {
		let draft = 'before';
		const project = disposables.add(new LessonProject(() => ({ ...progress, drafts: [draft] }), store));
		const saving = project.flush('Lesson');
		await Promise.resolve();
		assert.ok(project.busy);
		draft = 'after';
		project.edit();
		assert.strictEqual(await saving, false);
		assert.ok(project.dirty);
		assert.ok(await project.flush());
		const restored = disposables.add(new LessonProject(() => progress, store));
		assert.deepStrictEqual((await restored.restore(project.id!)).drafts, ['after']);
	});

	test('malformed private progress never becomes a live lesson', async () => {
		const invalid = await store.create({ ...empty, lesson: JSON.stringify({ ...progress, step: 4 }) });
		const project = disposables.add(new LessonProject(() => progress, store));
		await assert.rejects(project.restore(invalid.id), ProjectError);
		assert.strictEqual(project.id, undefined);
	});
});
