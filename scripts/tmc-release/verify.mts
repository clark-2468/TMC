/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

interface Asset {
	readonly bytes: number;
	readonly sha256: string;
}

export async function verifyRelease(root: string) {
	if (!(await lstat(join(root, 'release.json'))).isFile()) {
		throw new Error('Expected a regular release manifest');
	}
	const manifest = JSON.parse(await readFile(join(root, 'release.json'), 'utf8')) as {
		schema: number;
		revision: string;
		tree: string;
		files: Record<string, Asset>;
	};
	if (manifest.schema !== 1 || ![manifest.revision, manifest.tree].every(value => /^[0-9a-f]{40}$/.test(value))) {
		throw new Error('Invalid release manifest');
	}
	const expected = new Map(Object.entries(manifest.files));
	for (const name of ['app/index.html', 'app/start.js', 'app/_headers', 'runner/index.html', 'runner/_headers']) {
		if (!expected.has(name)) {
			throw new Error(`Release manifest is missing ${name}`);
		}
	}
	let count = 0;
	let total = 0;
	let largest = 0;
	async function visit(directory: string) {
		if (!(await lstat(join(root, directory))).isDirectory()) {
			throw new Error(`Expected a release directory: ${directory}`);
		}
		for (const entry of await readdir(join(root, directory), { withFileTypes: true })) {
			const name = `${directory}/${entry.name}`;
			if (entry.isDirectory()) {
				await visit(name);
				continue;
			}
			const asset = expected.get(name);
			if (!entry.isFile() || !asset || !Number.isSafeInteger(asset.bytes) || asset.bytes < 0 || asset.bytes >= 25 * 1024 * 1024) {
				throw new Error(`Unexpected release asset: ${name}`);
			}
			const file = join(root, name);
			if ((await lstat(file)).size !== asset.bytes || createHash('sha256').update(await readFile(file)).digest('hex') !== asset.sha256) {
				throw new Error(`Release asset differs from the manifest: ${name}`);
			}
			expected.delete(name);
			count++;
			total += asset.bytes;
			largest = Math.max(largest, asset.bytes);
		}
	}
	await visit('app');
	await visit('runner');
	if (expected.size) {
		throw new Error(`Missing release assets: ${[...expected.keys()].join(', ')}`);
	}
	return { revision: manifest.revision, tree: manifest.tree, count, total, largest };
}

if (import.meta.main) {
	const [, , path, ...extra] = process.argv;
	if (!path || extra.length) {
		throw new Error('Usage: node scripts/tmc-release/verify.mts <release-directory>');
	}
	console.log(JSON.stringify(await verifyRelease(resolve(path)), null, 2));
}
