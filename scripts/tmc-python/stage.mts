/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadAssets } from './assets.mts';
import { runnerDocument } from './server.mts';
import { workerSource } from './worker.mts';

// Produce two disjoint static roots for local review. No public upload or host configuration.
const [, , app, destination] = process.argv;
if (!app || !destination || new URL(app).origin !== app || !app.startsWith('https://')) {
	throw new Error('Expected an exact HTTPS application origin and a new output directory');
}
const root = resolve(destination);
const assets = await loadAssets(true);
const document = runnerDocument(app, workerSource());
await mkdir(root);
const files = join(root, 'app/tmc-python/314.0.8');
await mkdir(files, { recursive: true });
for (const [name, bytes] of assets) {
	await writeFile(join(files, name), bytes);
}
const runner = join(root, 'runner');
await mkdir(runner);
await writeFile(join(runner, 'index.html'), document.body);
const headers = Object.entries(document.headers).map(([key, value]) => '  ' + key + ': ' + value);
await writeFile(join(runner, '_headers'), ['/*', ...headers, ''].join('\n'));
