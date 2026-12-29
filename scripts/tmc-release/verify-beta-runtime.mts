/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

// Independent of the mutable staging manifest. Compare the reduced beta payload
// with PR #61 at 08261f9520025059dd06f719551c5d57d7102de9. Never deploy from here.
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [archive, candidate, ...extra] = process.argv.slice(2);
if (!archive || !candidate || extra.length) {
	throw new Error('Usage: node scripts/tmc-release/verify-beta-runtime.mts <beta-6367d211 archive> <candidate directory or --reference-only>');
}

type Inventory = Record<string, { bytes: number; sha256: string }>;
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

async function load(file: string, expected: string): Promise<Inventory> {
	const bytes = await readFile(join(archive, file));
	if (digest(bytes) !== expected) {
		throw new Error('Changed reference manifest: ' + file);
	}
	return JSON.parse(bytes.toString('utf8')).files;
}

async function directory(path: string) {
	if (!(await lstat(path)).isDirectory()) {
		throw new Error('Expected a real directory: ' + path);
	}
}

async function checkTree(path: string, files: Inventory) {
	await directory(path);
	const entries = await readdir(path);
	if (entries.length !== Object.keys(files).length) {
		throw new Error('Unexpected file count: ' + path);
	}
	for (const name of entries) {
		const entry = join(path, name);
		const stat = await lstat(entry);
		if (!Object.hasOwn(files, name) || !stat.isFile() || stat.size !== files[name].bytes || digest(await readFile(entry)) !== files[name].sha256) {
			throw new Error('Unexpected file or content: ' + entry);
		}
	}
}

const configured = await load('production/release.json', '8752fd43aedfc899947e2951faa61967a272411797ff0f48b74dc3a30e1a7ec9');
const recovery = await load('core-beta/evidence/recovery-release.json', 'a35f05a1c6cfd401d9e99d02ab639fb19109f805a61a0e8d92bf2f17d8d2c9a2');
function subset(prefix: string): Inventory {
	return Object.fromEntries(Object.entries(configured).filter(([name]) => name.startsWith(prefix)).map(([name, file]) => [name.slice(prefix.length), file]));
}

const runtime = subset('app/tmc-python/314.0.8/');
if (Object.keys(runtime).length !== 14 || Object.keys(runtime).filter(name => name.endsWith('.whl')).length !== 9 ||
	Object.keys(recovery).some(name => name.startsWith('app/tmc-python/'))) {
	throw new Error('Unexpected reduced beta profile');
}
await checkTree(join(archive, 'production', 'runner'), subset('runner/'));
console.log('Reference manifests and archived runner verified.');
if (candidate !== '--reference-only') {
	await directory(candidate);
	const app = join(candidate, 'app');
	const fallback = join(candidate, 'recovery');
	await directory(app);
	await directory(fallback);
	if ((await readdir(fallback)).some(name => name.toLowerCase() === 'tmc-python')) {
		throw new Error('Recovery must omit Python');
	}
	const root = join(app, 'tmc-python');
	await directory(root);
	const versions = await readdir(root);
	if (versions.length !== 1 || versions[0] !== '314.0.8') {
		throw new Error('Unexpected runtime directories');
	}
	await checkTree(join(root, versions[0]), runtime);
	await checkTree(join(candidate, 'runner'), subset('runner/'));
	console.log('Reduced runtime and runner bytes match. Recovery omits the runtime directory.');
} else {
	console.log('No candidate supplied. Candidate bytes were not checked.');
}
console.log('This check does not verify workbench integration, hosting, licences or approval.');
