/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { expect, type Page } from '@playwright/test';
import { sites } from './server.mts';
import { workerSource } from './worker.mts';

export async function checkPython(page: Page, appOrigin: string, entry: string, open: (page: Page, name: string, contents: string) => Promise<void>, runtime: { assets: Map<string, Buffer>; available: boolean; runnerOrigin: string }) {
	const assets = runtime.assets;
	const host = await sites(assets, workerSource(), appOrigin);
	try {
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
		await checkProjects(page, entry);
		expect(host.blocked).toEqual([]);
	} finally {
		host.close();
	}
}

async function checkProjects(page: Page, entry: string) {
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
	const start = async (script: string, include: string[] = []) => {
		await button('Run Project').click();
		await picker.getByText(script, { exact: true }).click();
		await expect(picker.getByText('private.txt', { exact: true })).toBeVisible();
		for (const file of include) {
			const row = picker.locator('.monaco-list-row').filter({ hasText: file });
			await row.locator('.monaco-checkbox').click();
			await expect(row).toHaveAttribute('aria-checked', 'true');
		}
		await input.press('Enter');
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
}
