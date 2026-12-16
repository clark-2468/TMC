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
		expect(host.blocked).toEqual([]);
	} finally {
		host.close();
	}
}
