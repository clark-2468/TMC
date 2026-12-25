/* Copyright (c) Microsoft Corporation. All rights reserved. Licensed under the MIT License. */

import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import { libraries, resolveWheels, wheels } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts';
import { loadAssets } from '../tmc-python/assets.mts';

const [, , candidate, ...extra] = process.argv;
if (!candidate || extra.length || basename(candidate) !== wheels.pillow.file) {
	throw new Error('Pass the verified experimental Pillow wheel for a local scientific rehearsal');
}
const assets = await loadAssets(true);
const wheel = await readFile(candidate);
const lock = JSON.parse(assets.get('pyodide-lock.json')!.toString());
const packages = resolveWheels(libraries);
for (const name of packages) {
	const pin = wheels[name];
	lock.packages[name] = {
		...lock.packages[name],
		name, version: pin.version, file_name: pin.file,
		package_type: 'package', install_dir: 'site',
		imports: lock.packages[name]?.imports ?? [name.replaceAll('-', '_')],
		sha256: name === 'pillow' ? createHash('sha256').update(wheel).digest('hex') : pin.hash,
		depends: pin.requires,
	};
}
assets.set(wheels.pillow.file, wheel);
const directory = await mkdtemp(join(tmpdir(), 'tmc-pillow-science-'));
const savedFetch = globalThis.fetch;
try {
	for (const [name, contents] of assets) {
		await writeFile(join(directory, name), contents, { flag: 'wx' });
	}
	// Test-only lock and local resources. Runtime pins and policies are unchanged.
	globalThis.fetch = async () => { throw new Error('Unexpected scientific rehearsal network request'); };
	const { loadPyodide } = await import(pathToFileURL(join(directory, 'pyodide.mjs')).href);
	const instance = await loadPyodide({
		indexURL: directory + sep,
		packageBaseUrl: directory + sep,
		lockFileContents: lock,
	});
	await instance.loadPackage(packages);
	await instance.runPythonAsync(`
from io import BytesIO
import sys
import numpy as np
import pandas as pd
from scipy import linalg
import matplotlib
matplotlib.use("Agg")
from matplotlib import pyplot as plt
from PIL import Image, ImageMath, features
from sklearn.linear_model import LinearRegression
import openpyxl
import sympy

assert sys.version_info[:3] == (3, 14, 2) and sys.platform == "emscripten"
pixels = np.zeros((12, 12, 3), dtype=np.uint8)
pixels[:, :, 0] = 180
image = Image.fromarray(pixels)
for codec in ("PNG", "JPEG", "TIFF", "WEBP"):
    stream = BytesIO()
    image.save(stream, format=codec)
    stream.seek(0)
    with Image.open(stream) as restored:
        restored.load()
        assert restored.format == codec and restored.size == image.size
        assert restored.resize((4, 4)).getpixel((1, 1))[0] >= 175
assert features.version_module("webp") == "1.6.0"
print("Native codec versions:", ", ".join(
    f"{name}={features.version(name)}" for name in ("webp", "libtiff", "jpg", "zlib", "freetype2")
))
left = Image.new("I", (2, 2), 5)
right = Image.new("I", (2, 2), 7)
assert ImageMath.lambda_eval(lambda values: values["left"] + values["right"], left=left, right=right).getpixel((0, 0)) == 12
assert pd.DataFrame({"x": [3, 5]}).x.sum() == 8
assert np.isclose(linalg.det([[1, 2], [3, 4]]), -2)
assert np.isclose(LinearRegression().fit([[0], [1], [2]], [1, 3, 5]).predict([[3]])[0], 7)
book = openpyxl.Workbook()
book.active["A1"] = 42
sheet = BytesIO()
book.save(sheet)
sheet.seek(0)
assert openpyxl.load_workbook(sheet).active["A1"].value == 42
assert sympy.expand((sympy.Symbol("x") + 1)**2).subs("x", 3) == 16
figure, axis = plt.subplots()
axis.imshow(image)
plot = BytesIO()
figure.savefig(plot, format="png")
plt.close(figure)
plot.seek(0)
with Image.open(plot) as output:
    output.load()
    assert output.width > 12 and output.height > 12
`);
	console.log('Verified local scientific packages, benign ImageMath, four codecs and Matplotlib image output');
} finally {
	globalThis.fetch = savedFetch;
	await rm(directory, { recursive: true, force: true });
}
