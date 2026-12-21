/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { link, mkdtemp, readFile, rm } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { create } from 'tar';
import { verifyRelease } from './verify.mts';

const [, , candidate, archive, ...extra] = process.argv;
if (!candidate || !archive || extra.length) {
	throw new Error('Usage: node scripts/tmc-release/archive.mts <release-directory> <new-archive.tar.gz>');
}
const root = resolve(candidate);
const destination = resolve(archive);
if (!destination.endsWith('.tar.gz') || destination.startsWith(root + sep)) {
	throw new Error('Choose a .tar.gz destination outside the staged release directory');
}

const inventory = await verifyRelease(root);
const manifest = JSON.parse(await readFile(join(root, 'release.json'), 'utf8')) as { files: Record<string, unknown> };
const files = ['release.json', ...Object.keys(manifest.files)].sort();
const scratch = await mkdtemp(join(dirname(destination), '.tmc-archive-'));
try {
	const file = join(scratch, 'candidate.tar.gz');
	await pipeline(create({ cwd: root, mtime: new Date(0), portable: true, noDirRecurse: true, gzip: true }, files), createWriteStream(file, { flags: 'wx' }));
	const hash = createHash('sha256');
	for await (const bytes of createReadStream(file)) {
		hash.update(bytes);
	}
	// Link the completed archive to an exclusive destination.
	await link(file, destination);
	console.log(JSON.stringify({ ...inventory, archiveSha256: hash.digest('hex') }, null, 2));
} finally {
	await rm(scratch, { recursive: true, force: true });
}
