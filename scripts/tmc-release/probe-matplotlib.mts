/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { wheels } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts';
import { manifest } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';

// Test only. Isolate the native extension from Pillow and the rest of the plotting stack.
const source = process.argv[2];
if (!source) {
	throw new Error('Pass the local verified asset directory');
}
const directory = await mkdtemp(join(tmpdir(), 'tmc-ft2font-'));
const savedFetch = globalThis.fetch;
try {
	const pins = new Map<string, string>(Object.entries(manifest));
	for (const name of ['numpy', 'matplotlib']) {
		pins.set(wheels[name].file, wheels[name].hash);
	}
	for (const [file, hash] of pins) {
		const bytes = await readFile(join(source, file));
		if (createHash('sha256').update(bytes).digest('hex') !== hash) {
			throw new Error('Pin mismatch for ' + file);
		}
		await writeFile(join(directory, file), bytes, { flag: 'wx' });
	}
	const lock = JSON.parse(await readFile(join(directory, 'pyodide-lock.json'), 'utf8'));
	lock.packages.matplotlib.depends = ['numpy'];
	globalThis.fetch = async () => { throw new Error('Unexpected probe request'); };
	const { loadPyodide } = await import(pathToFileURL(join(directory, 'pyodide.mjs')).href);
	const instance = await loadPyodide({
		indexURL: directory + sep,
		packageBaseUrl: directory + sep,
		lockFileContents: lock,
	});
	await instance.loadPackage(['matplotlib']);
	instance.runPython(`
import importlib.util, pathlib, sysconfig
path, = pathlib.Path(sysconfig.get_paths()['purelib']).glob("matplotlib/ft2font*.so")
spec = importlib.util.spec_from_file_location("ft2font", path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
print(module.__freetype_version__, module.__freetype_build_type__)
`);
} finally {
	globalThis.fetch = savedFetch;
	await rm(directory, { recursive: true, force: true });
}
