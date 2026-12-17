/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { list } from 'tar';

import { manifest } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { libraries, resolveWheels, wheels } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts';
export { manifest };

// Build-time only. Verify the upstream release before parsing. Never serve or extract the archive.
async function patchedPillow(): Promise<Buffer> {
	const url = 'https://github.com/pyodide/pyodide-recipes/releases/download/314-20261209/packages.tar.gz';
	const signal = AbortSignal.timeout(180000);
	const release = await fetch(url, { redirect: 'manual', credentials: 'omit', signal });
	const location = new URL(release.headers.get('location') ?? url);
	if (location.origin !== 'https://release-assets.githubusercontent.com') {
		throw new Error('Unexpected Pyodide recipe host');
	}
	const response = await fetch(location, { redirect: 'error', credentials: 'omit', signal });
	if (!response.ok || !response.body) {
		throw new Error('Pyodide recipes unavailable');
	}
	const archive = Buffer.alloc(310596029);
	let offset = 0;
	const reader = response.body.getReader();
	while (true) {
		const { value, done } = await reader.read();
		if (done) {
			break;
		}
		archive.set(value, offset);
		offset += value.length;
	}
	if (offset !== archive.length || createHash('sha256').update(archive).digest('hex') !== '99726b6c78e580d56dbec62a8cecbd9bbe7baae01b40d473ea77ffb3f7d462e3') {
		throw new Error('Invalid recipe release');
	}
	const chunks: Buffer[] = [];
	list({ sync: true, onReadEntry(entry) {
		if (entry.type === 'File' && (entry.path === './' + wheels.pillow.file || entry.path === wheels.pillow.file) && entry.size === wheels.pillow.size) {
			entry.on('data', chunk => chunks.push(Buffer.from(chunk)));
		}
	} }).end(archive);
	return Buffer.concat(chunks);
}

export async function loadAssets(scientific = false) {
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
	if (scientific) {
		const lock = JSON.parse(files.get('pyodide-lock.json')!.toString());
		for (const name of resolveWheels(libraries)) {
			const wheel = wheels[name];
			const pin = lock.packages[name];
			if (name !== 'pillow' && !wheel.url && (pin?.sha256 !== wheel.hash || pin.file_name !== wheel.file || pin.version !== wheel.version ||
				JSON.stringify(pin.depends) !== JSON.stringify(wheel.requires))) {
				throw new Error('Wheel differs from runtime lock ' + name);
			}
			let bytes: Buffer;
			if (process.env.TMC_WHEELS) {
				bytes = await readFile(join(process.env.TMC_WHEELS, wheel.file));
			} else if (name === 'pillow') {
				bytes = await patchedPillow();
			} else {
				const url = wheel.url ?? 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/' + wheel.file;
				const response = await fetch(url, { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(60000) });
				if (!response.ok) {
					throw new Error('Wheel unavailable ' + name);
				}
				bytes = Buffer.from(await response.arrayBuffer());
			}
			if (bytes.length !== wheel.size || createHash('sha256').update(bytes).digest('hex') !== wheel.hash) {
				throw new Error('Invalid wheel ' + name);
			}
			files.set(wheel.file, bytes);
		}
	}
	return files;
}
