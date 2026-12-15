/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { list } from 'tar';

export const manifest = {
	'pyodide.mjs': '1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70',
	'pyodide.asm.mjs': '22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972',
	'pyodide.asm.wasm': 'e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329',
	'pyodide-lock.json': '5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010',
	'python_stdlib.zip': '2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28'
};

export async function loadAssets() {
	const files = new Map<string, Buffer>();
	if (process.env.TMC_PYODIDE) {
		for (const name of Object.keys(manifest)) {
			files.set(name, await readFile(join(process.env.TMC_PYODIDE, name)));
		}
	} else {
		const response = await fetch('https://registry.npmjs.org/pyodide/-/pyodide-314.0.8.tgz', { redirect: 'error', signal: AbortSignal.timeout(60000) });
		const archive = Buffer.from(await response.arrayBuffer());
		if (!response.ok || createHash('sha512').update(archive).digest('base64') !== '74Wq1kXOC+CCEzAfxuRAO701nAcCMLjf8NrwvWpu8S41dVMXwXmLQ05dYB+F4e46AdnGo0oq7YHSVUpHsoarLQ==') {
			throw new Error('Unexpected Pyodide archive');
		}
		// Read only pinned regular files into memory. Never install or extract the package.
		list({ sync: true, onReadEntry(entry) {
			const name = entry.path.slice('package/'.length);
			if (entry.type === 'File' && entry.path === 'package/' + name && Object.hasOwn(manifest, name)) {
				const chunks: Buffer[] = [];
				entry.on('data', chunk => chunks.push(chunk));
				entry.on('end', () => files.set(name, Buffer.concat(chunks)));
			}
		} }).end(archive);
	}
	for (const [name, hash] of Object.entries(manifest)) {
		const file = files.get(name);
		if (!file || createHash('sha256').update(file).digest('hex') !== hash) {
			throw new Error('Invalid asset ' + name);
		}
	}
	return files;
}
