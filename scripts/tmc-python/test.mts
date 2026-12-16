/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { loadAssets, manifest } from './assets.mts';
import type { exercise } from './client.mts';
import { fixtures } from './fixtures.mts';
import { createPythonReceiver } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { sites } from './server.mts';
import { workerSource } from './worker.mts';

function checkProtocol() {
	const ready = { version: 1, run: 'one', sequence: 0, type: 'ready', text: '' };
	for (const invalid of [null, [], {}, { ...ready, version: 2 }, { ...ready, sequence: 1 }, { ...ready, run: 'other' }, { ...ready, extra: 1 }, { ...ready, type: 'fetch' }, { ...ready, text: 1 }]) {
		assert.throws(() => createPythonReceiver('one')(invalid));
	}
	const receive = createPythonReceiver('one');
	receive(ready);
	assert.throws(() => receive(ready));
	const stdout = { ...ready, type: 'stdout', sequence: 1 };
	assert.throws(() => receive({ ...stdout, text: 'é'.repeat(2049) }));
	for (let i = 1; i <= 16; i++) {
		receive({ ...stdout, sequence: i, text: 'a'.repeat(4096) });
	}
	assert.throws(() => receive({ ...stdout, sequence: 17, text: 'x' }));
	receive({ ...ready, sequence: 17, type: 'done' });
	assert.throws(() => receive({ ...stdout, sequence: 18 }));
}

checkProtocol();
const server = await sites(await loadAssets(), workerSource(fixtures));
try {
	const browser = await chromium.launch({ executablePath: process.env.TMC_CHROMIUM });
	try {
		const page = await browser.newPage();
		const errors: string[] = [];
		page.on('pageerror', error => errors.push(error.message));
		await page.goto(server.origin);
		assert.equal(await page.evaluate(() => crossOriginIsolated), true);
		const before = { ...manifest, 'pyodide.mjs': 'bad digest' };
		const run = async (fixture: string, stop = false, timeout?: number, hashes = manifest) => {
			const result = await page.evaluate(options => (window as unknown as { exercise: typeof exercise }).exercise(options),
				{ fixture, runtime: server.runtime, manifest: hashes, stop, timeout });
			console.log(fixture, result.status, result.startup, result.elapsed, result.termination, result.ticks);
			assert.ok(result.termination >= 0, 'Missing termination acknowledgement');
			return result;
		};
		console.log(browser.version(), await page.evaluate(() => crossOriginIsolated));
		const first = await run('basics');
		assert.deepEqual([first.status, first.stdout, first.stderr], ['done', '24\n__main__ lesson.py\nfresh\n', 'warning\n']);
		console.log('First downloads', server.hits);
		const second = await run('basics');
		assert.equal(second.stdout, first.stdout);
		console.log('Cumulative downloads', server.hits);
		await assert.rejects(run('basics', false, undefined, before), /Integrity failure/);
		const probe = await run('probe');
		assert.equal(probe.status, 'done');
		assert.deepEqual(JSON.parse(probe.stdout), {
			origin: 'null', isolated: true, shared: true, network: true, runner: true, asset: true,
			redirect: true, scripts: true, module: true, socket: true, indexedDB: true, cache: true,
			files: true, dom: true, duplicate: true, nested: true
		});
		assert.equal((await run('malformed')).status, 'Invalid message');
		assert.equal((await run('authority')).stdout, 'restricted\n');
		const input = await run('input');
		assert.equal(input.stdout, 'Name? café 🐍 ✓\n');
		assert.deepEqual(input.events, ['ready', 'stdout', 'input', 'resumed', 'stdout', 'done']);
		assert.equal((await run('input', true)).status, 'stopped');
		const error = await run('error');
		assert.equal(error.status, 'error');
		assert.match(error.stderr, /lesson\.py[\s\S]+divide[\s\S]+ZeroDivisionError/);
		assert.equal((await run('memory')).stdout, 'allocation rejected\n');
		const output = await run('output');
		assert.equal(output.status, 'limit');
		assert.ok(Buffer.byteLength(output.stdout) <= 65536);
		const spin = await run('spin', true);
		assert.equal(spin.status, 'stopped');
		assert.ok(spin.ticks >= 2);
		assert.equal((await run('spin', false, 300)).status, 'timeout');
		assert.equal((await run('basics')).stdout, first.stdout);
		assert.deepEqual(server.blocked, []);
		assert.deepEqual(errors, []);
	} finally {
		await browser.close();
	}
} finally {
	server.close();
}
