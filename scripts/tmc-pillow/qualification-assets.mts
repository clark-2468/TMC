/* Copyright (c) Microsoft Corporation. All rights reserved. Licensed under the MIT License. */

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

import { wheels } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts';
import { loadAssets } from '../tmc-python/assets.mts';

const [, , candidate, output, ...extra] = process.argv;
if (!candidate || !output || extra.length || basename(candidate) !== wheels.pillow.file) {
	throw new Error('Provide the experimental Pillow wheel and a new local assets directory');
}
const bytes = await readFile(candidate);
const digest = createHash('sha256').update(bytes).digest('hex');
if (bytes.length !== 1057352 || digest !== '9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2') {
	throw new Error('The wheel differs from the independently matched build');
}

const assets = await loadAssets(true);
assets.set(wheels.pillow.file, bytes);
await mkdir(output, { mode: 0o700 });
for (const [name, contents] of assets) {
	await writeFile(join(output, name), contents, { flag: 'wx' });
}
