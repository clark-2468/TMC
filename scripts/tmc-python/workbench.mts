/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { expect, type Page } from '@playwright/test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { sites } from './server.mts';
import { workerSource } from './worker.mts';

export async function checkPython(page: Page, appOrigin: string, entry: string, open: (page: Page, name: string, contents: string) => Promise<void>, runtime: { assets: Map<string, Buffer>; available: boolean; runnerOrigin: string }, audit = false) {
	const assets = runtime.assets;
	const host = await sites(assets, workerSource(), appOrigin);
	try {
		const wheels = new Set<string>();
		page.on('request', request => {
			const url = new URL(request.url());
			if (url.pathname.endsWith('.whl')) {
				expect(url.origin).toBe(appOrigin);
				wheels.add(url.pathname);
			}
		});
		runtime.runnerOrigin = host.runtime;
		page.on('requestfailed', request => {
			if (request.url().startsWith(host.runtime)) {
				console.log('Runtime request failed', request.failure()?.errorText);
			}
		});
		await page.goto(appOrigin);
		await page.locator('.monaco-workbench').waitFor();
		expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
		console.log('Isolated workbench loaded');
		const editor = page.locator('.tmc-lesson:visible');
		const button = (name: string) => editor.getByRole('button', { name, exact: true });
		const status = editor.getByRole('status', { name: 'Python runtime status', exact: true });
		const state = (text: string) => expect(status).toHaveText(text, { timeout: 90000 });
		const output = page.locator('.monaco-editor[data-uri^="tmc-python-output:"] .view-lines');
		const lesson = { version: 1, title: 'Synthetic Python', objective: 'Try Python', steps: [{
			title: 'Input', instruction: 'Read a name.', check: 'Check the result.', code: 'print("hello", input("Name? "))'
		}] };
		await open(page, 'runtime.tmc.json', JSON.stringify(lesson));
		await state('Python unavailable. Reset to retry.');
		console.log('Expected dependency failure');
		runtime.available = true;
		await button('Reset Python').click();
		await state('Python ready');
		await expect(output).toHaveCount(0);
		console.log('Python prepared without running the draft');
		await button('Run').click();
		await state('Python waiting for input');
		const input = page.locator('.quick-input-widget input:visible').first();
		await input.fill('café 🐍');
		await input.press('Enter');
		await state('Python finished');
		await expect(output).toContainText('café 🐍');
		console.log('Interactive draft passed');
		const edit = async (code: string) => {
			await editor.locator('.tmc-code .view-lines').click();
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.insertText(code);
		};
		await edit('score = 1\nscore += 2\nprint(score)\n');
		const recording = editor.getByRole('region', { name: 'Recorded Python run' });
		const recordedOutput = recording.locator('.tmc-recording-stdout');
		await expect(recording).toHaveCount(0);
		await button('Record Execution').click();
		await expect(recording.getByRole('status')).toHaveText('Recording finished.', { timeout: 90000 });
		await expect(recordedOutput).toHaveText('3');
		const seek = recording.getByRole('slider', { name: 'Recording event' });
		await seek.focus();
		await seek.press('Home');
		await expect(recording.locator('[aria-current="step"]')).toHaveText('score = 1');
		await expect(recordedOutput).toBeEmpty();
		await recording.getByRole('button', { name: 'Next event', exact: true }).click();
		await expect(recording.locator('[aria-current="step"]')).toHaveText('score += 2');
		await expect(recording.getByText('score = 1', { exact: true }).last()).toBeVisible();
		await recording.getByRole('button', { name: 'Previous event', exact: true }).click();
		await expect(recording.locator('[aria-current="step"]')).toHaveText('score = 1');
		await seek.focus();
		await seek.press('End');
		await expect(recordedOutput).toHaveText('3');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await expect(recording.getByRole('button', { name: 'Play recording', exact: true })).toBeDisabled();
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await edit('print("changed")');
		await expect(recording.getByRole('status')).toContainText('The source has changed');
		await seek.press('Home');
		await expect(recording.locator('[aria-current="step"]')).toHaveText('score = 1');
		await button('Reset Python').click();
		await expect(recording).toHaveCount(0);
		await state('Python ready');
		console.log('Recording playback, keyboard seeking, stale snapshot and Reset passed');
		await edit('print("loop", flush=True)\nwhile True:\n    pass');
		await button('Run').click();
		await expect(output).toContainText('loop', { timeout: 90000 });
		await edit('print(6 * 7)');
		await expect(editor.locator('.tmc-code .view-lines')).toContainText('print(6');
		await button('Stop').click();
		await state('Python stopped');
		console.log('Workbench responded during infinite loop');
		await button('Open Draft in Python Editor').click();
		await page.locator('.monaco-editor[data-uri^="untitled:"]:visible').first().waitFor();
		console.log('Opened Python editor');
		await state('Python ready');
		await page.evaluate(async entry => {
			const { commands } = await import(entry);
			await commands.executeCommand('techMeCoding.browserPython.run');
		}, entry);
		await expect(output).toContainText('42', { timeout: 90000 });
		console.log('Python editor run passed after termination');
		expect(wheels.size).toBe(0);
		await checkProjects(page, entry, wheels);
		await checkLearningRecording(page, open, audit);
		expect(host.blocked).toEqual([]);
	} finally {
		host.close();
	}
}

async function checkLearningRecording(page: Page, open: (page: Page, name: string, contents: string) => Promise<void>, audit: boolean) {
	const contents = await readFile(join(import.meta.dirname, '../../docs/techmecoding/variables-and-loop.tmc.json'), 'utf8');
	await open(page, 'recording-parity.tmc.json', contents);
	const lesson = page.locator('.tmc-lesson:visible').filter({
		has: page.getByRole('heading', { level: 1, name: 'Keep score with variables and a for loop', exact: true })
	});
	const button = (name: string) => lesson.getByRole('button', { name, exact: true });
	const recording = lesson.getByRole('region', { name: 'Recorded Python run' });
	const runtime = lesson.getByRole('status', { name: 'Python runtime status' });
	const author = lesson.locator('.tmc-trace');
	const edit = async (source: string) => {
		await lesson.locator('.tmc-code .view-lines').click();
		await page.keyboard.press('ControlOrMeta+a');
		await page.keyboard.insertText(source);
	};
	await expect(author).toContainText('Assign 2 to the name score.');
	const example = await author.innerText();
	const answer = lesson.locator('.tmc-exercise textarea');
	await expect(recording).toHaveCount(0);
	await answer.fill('3');
	await button('Check answer').click();
	const feedback = lesson.locator('.tmc-exercise [role=status]');
	await expect(feedback).toHaveText('Correct.');
	await edit('score = 5\nscore += int(input("Add a score: "))\nprint(score)');
	await button('Record Execution').click();
	await expect(runtime).toHaveText('Python waiting for input', { timeout: 90000 });
	await expect(recording.locator('[aria-current="step"]')).toHaveText('score += int(input("Add a score: "))');
	const input = page.locator('.quick-input-widget input:visible').first();
	await input.fill('4');
	await input.press('Enter');
	await expect(recording.getByRole('status')).toHaveText('Recording finished.', { timeout: 90000 });
	await expect(recording.locator('.tmc-recording-stdout')).toContainText('9');
	await expect(feedback).toHaveText('Correct.');
	expect(await author.innerText()).toBe(example);
	await button('Next step').click();
	await expect(recording).toHaveCount(0);
	await button('Previous step').click();
	await expect(answer).toHaveValue('3');
	await expect(lesson.locator('.tmc-code .view-lines')).toContainText('score = 5');
	expect(await author.innerText()).toBe(example);
	await page.setViewportSize({ width: 740, height: 820 });
	const outputMarker = 'tmc-synthetic-' + 'ephemeral-output';
	await edit(audit ? 'score = 10\nprint(score)\nprint("tmc-synthetic-" + "ephemeral-output")' : 'score = 10\nprint(score)');
	await button('Record Execution').click();
	await expect(recording.getByRole('status')).toHaveText('Recording finished.', { timeout: 90000 });
	const stdout = recording.locator('.tmc-recording-stdout');
	if (audit) {
		await expect(stdout).toContainText(outputMarker);
		await expect(stdout).toContainText('10');
		await assertEphemeralOutput(page, outputMarker);
	} else {
		await expect(stdout).toHaveText('10');
	}
	await expect(recording.getByRole('slider', { name: 'Recording event' })).toBeVisible();
	await expect(feedback).toHaveText('Correct.');
	expect(await author.innerText()).toBe(example);
	console.log('Published example and feedback preserved after edited recordings, live input, navigation and narrow viewport');
}

async function assertEphemeralOutput(page: Page, marker: string): Promise<void> {
	const persisted = await page.evaluate(async marker => {
		const databases = await indexedDB.databases();
		for (const { name } of databases) {
			if (!name) {
				continue;
			}
			const db = await new Promise<IDBDatabase>((resolve, reject) => {
				const request = indexedDB.open(name);
				request.onsuccess = () => resolve(request.result);
				request.onerror = () => reject(request.error);
			});
			try {
				for (const name of db.objectStoreNames) {
					const values = await new Promise<unknown[]>((resolve, reject) => {
						const request = db.transaction(name).objectStore(name).getAll();
						request.onsuccess = () => resolve(request.result);
						request.onerror = () => reject(request.error);
					});
					if (JSON.stringify(values, (_key, value) => {
						if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
							return new TextDecoder().decode(value);
						}
						return value;
					}).includes(marker)) {
						return true;
					}
				}
			} finally {
				db.close();
			}
		}
		return [...Object.values(localStorage), ...Object.values(sessionStorage)].some(value => value.includes(marker));
	}, marker);
	expect(persisted).toBe(false);
	console.log('Synthetic recording output stayed out of IndexedDB and Web Storage');
}

export async function checkProjects(page: Page, entry: string, wheels: Set<string>) {
	await page.evaluate(async entry => {
		const { commands } = await import(entry);
		await commands.executeCommand('workbench.view.explorer');
	}, entry);
	page.setDefaultTimeout(25000);
	const view = page.locator('.tmc-project-files:visible');
	const button = (name: string) => view.getByRole('button', { name, exact: true });
	const picker = page.locator('.quick-input-widget:visible');
	const input = picker.locator('input:visible').first();
	await button('New Project').click();
	await input.fill('Project tests');
	await input.press('Enter');
	const upload = async (data: Record<string, string>) => {
		const chooser = page.waitForEvent('filechooser');
		await button('Import Files').click();
		await (await chooser).setFiles(Object.entries(data).map(([name, source]) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(source) })));
		await expect(button(Object.keys(data)[0])).toBeVisible();
	};
	await upload({
		'main.py': [
			'import os, csv, unittest',
			'from pathlib import Path',
			'from scores import total',
			'assert os.getcwd() == "/project" and __file__ == "/project/main.py"',
			'assert not Path("private.txt").exists()',
			'with open("scores.csv") as f: result = total(list(csv.reader(f))[0])',
			'unittest.TestCase().assertEqual(result, 42)',
			'Path("/project/results").mkdir()',
			'Path("results/value.bin").write_bytes(bytes([0, result, 255]))',
			'print("snapshot-ok", result)'
		].join('\n'),
		'scores.py': 'def total(row): return sum(map(int, row))',
		'scores.csv': '19,23',
		'private.txt': 'excluded',
		'stop.py': 'open("partial", "w").write("x")\nprint("waiting-stop", flush=True)\nwhile True: pass',
		'fail.py': 'open("partial", "w").write("x")\nassert False'
	});
	const start = async (script: string, include: string[] = [], science = false, record = false) => {
		await button(record ? (science ? 'Record with Libraries' : 'Record Project') : (science ? 'Run with Libraries' : 'Run Project')).click();
		await picker.getByText(script, { exact: true }).click();
		await expect(picker.locator('.monaco-checkbox').first()).toBeVisible();
		for (const file of include) {
			await input.fill(file);
			const row = picker.locator('.monaco-list-row').filter({ hasText: file });
			await row.locator('.monaco-checkbox').click();
			await expect(row).toHaveAttribute('aria-checked', 'true');
			await input.fill('');
		}
		await input.press('Enter');
		if (science) {
			await expect(picker.getByText('numpy', { exact: true })).toBeVisible();
			await picker.getByRole('checkbox', { name: 'Toggle all checkboxes' }).click();
			await input.press('Enter');
		}
	};
	const state = (text: string) => expect(view.locator('.project-python')).toHaveText(text, { timeout: 90000 });
	const output = page.locator('.monaco-editor[data-uri^="tmc-python-output:"] .view-lines:visible').first();
	await start('main.py', ['scores.py', 'scores.csv']);
	await expect(output).toContainText(/snapshot-ok|Error|Traceback/, { timeout: 90000 });
	await expect(output).toContainText('snapshot-ok');
	await state('Python finished');
	await page.getByRole('button', { name: 'Apply Changes', exact: true }).click();
	await expect(button('results/value.bin')).toBeVisible();
	await start('stop.py');
	await expect(output).toContainText('waiting-stop', { timeout: 90000 });
	await button('Stop Python').click();
	await state('Python stopped');
	await start('fail.py');
	await state('Python error. See Python output.');
	await expect(button('partial')).toHaveCount(0);
	console.log('Selected project imports, CSV, binary write-back, cancellation and assertion rollback passed');
	expect(wheels.size).toBe(0);
	const recorded = view.getByRole('region', { name: 'Recorded Python run' });
	const fixture = await mkdtemp(join(tmpdir(), 'tmc-recording-'));
	const folder = basename(fixture);
	const nested = {
		'left/__init__.py': '',
		'left/inner/__init__.py': '',
		'left/inner/same.py': 'from . import peer\nvalue = 2\ndef total(): return peer.use() + 1',
		'left/inner/peer.py': 'from . import same\ndef use(): return same.value',
		'right/__init__.py': '',
		'right/same.py': 'def missing(): raise ValueError("synthetic")',
		'trace.py': [
			'from left.inner.same import total',
			'from right.same import missing',
			'from pathlib import Path',
			'assert not Path("private.txt").exists()',
			'assert total() == 3',
			'try:',
			'    missing()',
			'except ValueError:',
			'    print("cross-module exception")',
			'Path("recording-only.txt").write_text("temporary")',
			'print("project trace complete")'
		].join('\n')
	};
	try {
		for (const [path, text] of Object.entries(nested)) {
			const destination = join(fixture, path);
			await mkdir(dirname(destination), { recursive: true });
			await writeFile(destination, text);
		}
		const chooser = page.waitForEvent('filechooser');
		await button('Import Folder').click();
		await (await chooser).setFiles(fixture);
		const paths = Object.keys(nested).map(path => folder + '/' + path);
		await expect(button(folder + '/trace.py')).toBeVisible();
		await start(folder + '/trace.py', paths.filter(path => !path.endsWith('/trace.py')), false, true);
		await expect(recorded.getByRole('status')).toHaveText('Recording finished.', { timeout: 90000 });
		await expect(recorded.locator('.tmc-recording-stdout')).toContainText('project trace complete');
		await expect(recorded.locator('.tmc-recording-stdout')).toContainText('cross-module exception');
		await expect(button('recording-only.txt')).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Apply Changes', exact: true })).toHaveCount(0);
		const seen = await recorded.evaluate(panel => {
			const slider = panel.querySelector('input[type=range]') as HTMLInputElement;
			const details: string[] = [];
			const seekTimes: number[] = [];
			for (let i = 1; i <= Number(slider.max); i++) {
				const started = performance.now();
				slider.value = String(i);
				slider.dispatchEvent(new Event('input'));
				seekTimes.push(performance.now() - started);
				details.push(panel.textContent ?? '');
			}
			seekTimes.sort((a, b) => a - b);
			return {
				medianMs: seekTimes[Math.floor(seekTimes.length / 2)],
				maxMs: seekTimes.at(-1),
				count: seekTimes.length,
				left: details.some(text => text.includes('/left/inner/same.py, line')),
				right: details.some(text => text.includes('/right/same.py, line') && text.includes('Raised an exception')),
				peer: details.some(text => text.includes('/left/inner/peer.py, line') && text.includes('/left/inner/same.py, line')),
				gap: details.some(text => text.includes('Execution entered code outside the captured sources'))
			};
		});
		expect(seen).toMatchObject({ left: true, right: true, peer: true, gap: true });
		console.log('Synchronous seek rendering samples, median and max ms', seen.count, seen.medianMs, seen.maxMs);
		await button('Close Project').click();
		await expect(recorded).toHaveCount(0);
		await button('Open Project').click();
		await picker.getByText('Project tests', { exact: true }).click();
		await expect(button('main.py')).toBeVisible();
		console.log('Nested and circular imports, distinct same.py source IDs, cross-module exception, gaps and discarded project writes passed');
	} finally {
		await rm(fixture, { recursive: true, force: true });
	}
	await upload({
		'analysis.py': [
			'import json, numpy as np, pandas as pd, sympy as sp',
			'from scipy import stats',
			'from sklearn.linear_model import LinearRegression',
			'from openpyxl import load_workbook',
			'import matplotlib.pyplot as plt',
			'import PIL',
			'assert PIL.__version__ == "13.0.0"',
			'from pathlib import Path',
			'assert not Path("private.txt").exists()',
			'data = pd.read_csv("data.csv").dropna()',
			'x = data.x.to_numpy()',
			'assert np.dot(x, x) == 14 and stats.describe(x).mean == 2',
			'assert abs(LinearRegression().fit(x[:, None], data.y).predict([[4]])[0] - 8) < 0.001',
			't = sp.Symbol("t")',
			'assert sp.diff(t**2, t) == 2*t',
			'data.to_excel("clean.xlsx", index=False, engine="openpyxl")',
			'assert load_workbook("clean.xlsx").active["B4"].value == 6',
			'assert pd.read_excel("clean.xlsx", engine="openpyxl").shape == (3, 2)',
			'Path("report.json").write_text(json.dumps({"mean": float(x.mean())}))',
			'assert json.loads(Path("report.json").read_text())["mean"] == 2',
			'fig, axes = plt.subplots(2, 2)',
			'axes[0,0].plot(x, data.y)',
			'axes[0,1].scatter(x, data.y)',
			'axes[1,0].bar(x, data.y)',
			'axes[1,1].hist(x)',
			'plt.savefig("results.png")',
			'plt.show()',
			'plt.figure(); plt.plot(data.y)',
			'print("science-ok")'
		].join('\n'),
		'data.csv': 'x,y\n1,2\n2,4\n3,6\n4,'
	});
	const storage = await page.evaluate(() => navigator.storage.estimate());
	console.log('Synthetic profile site quota and usage in bytes', storage.quota, storage.usage);
	const tracedStarted = Date.now();
	await start('analysis.py', ['data.csv'], true, true);
	await state('Python running');
	const tracedStartup = Date.now() - tracedStarted;
	await expect(recorded.locator('.tmc-recording-stdout')).toContainText('science-ok', { timeout: 125000 });
	await state('Python finished');
	await expect(view.locator('canvas')).toHaveCount(2);
	await expect(button('clean.xlsx')).toHaveCount(0);
	await expect(button('report.json')).toHaveCount(0);
	await expect(button('results.png')).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Apply Changes', exact: true })).toHaveCount(0);
	const tracedImage = page.waitForEvent('download');
	await button('Download Figure 1').click();
	const tracedPng = await readFile(await (await tracedImage).path());
	expect(tracedPng.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
	console.log('Seven-library recording, tabular results, and two bounded PNGs with discarded writes', tracedStartup, Date.now() - tracedStarted, tracedPng.length);
	await button('Close Project').click();
	await expect(recorded).toHaveCount(0);
	await button('Open Project').click();
	await picker.getByText('Project tests', { exact: true }).click();
	await expect(button('analysis.py')).toBeVisible();
	const started = Date.now();
	await start('analysis.py', ['data.csv'], true);
	await state('Python running');
	console.log('Scientific startup including picker automation', Date.now() - started, 'ms');
	await expect(output).toContainText(/science-ok|Error|Traceback/, { timeout: 125000 });
	await expect(output).toContainText('science-ok');
	expect(wheels.size).toBe(21);
	await state('Python finished');
	await page.getByRole('button', { name: 'Apply Changes', exact: true }).click();
	for (const name of ['clean.xlsx', 'report.json', 'results.png']) {
		await expect(button(name)).toBeVisible();
	}
	await expect(view.locator('canvas')).toHaveCount(2);
	const image = page.waitForEvent('download');
	await button('Download Figure 1').click();
	const png = await readFile(await (await image).path());
	expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
	console.log('Seven libraries, cleaned spreadsheet, JSON and two PNG figures', Date.now() - started, 'ms', png.length, 'bytes');

}
