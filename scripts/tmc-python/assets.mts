/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { list } from 'tar';

import { manifest } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
export { manifest };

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
