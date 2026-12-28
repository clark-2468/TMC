/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { once } from 'node:events';
import { access, readFile, readdir } from 'node:fs/promises';
import type { Server } from 'node:http';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import type { Lesson } from '../src/vs/workbench/contrib/techMeCoding/browser/lesson.js';
import { chromium, expect, type Page } from '@playwright/test';
import { measureWorkbenchStartup } from './tmc-release/measure-startup.mts';
import { rehearse } from './tmc-release/rehearse.mts';

// The test-web CLI selects sources or a download. Use its local static build adapter.
const { default: createApp } = createRequire(import.meta.url)('@vscode/test-web/out/server/app.js');

const lessons = resolve(import.meta.dirname, '../docs/techmecoding');
const sources = process.argv.includes('--sources');
const python = process.argv.includes('--python');
const serve = process.argv.includes('--serve');
const mockAI = process.argv.includes('--mock-ai');
const audit = mockAI || process.argv.includes('--audit-ai');
const measureStartup = process.argv.includes('--measure-startup');
const releasePath = process.env.TMC_RELEASE_DIR;
if (sources && serve) {
	throw new Error('Manual serving is restricted to the packaged workbench');
}
if (measureStartup && (sources || serve || python || audit)) {
	throw new Error('Measure startup on the default packaged workbench without routing or developer options');
}
if (releasePath && (sources || serve || python || measureStartup)) {
	throw new Error('Use the dedicated release harnesses for Python and timing');
}
const location = releasePath ? resolve(releasePath, 'app') : resolve(import.meta.dirname, sources ? '..' : '../../vscode-web');
const entry = 'out/vs/workbench/workbench.web.main.internal.js';
const entryUrl = (releasePath ? '/' : sources ? '/static/sources/' : '/static/build/') + entry;

/** Exercise the real import command with a browser file handle in a disposable profile. */
async function importInstructions(page: Page, name: string, contents: string) {
	await page.evaluate(async ({ name, contents, entry }) => {
		const root = await navigator.storage.getDirectory();
		const file = await root.getFileHandle(name, { create: true });
		const stream = await file.createWritable();
		await stream.write(contents);
		await stream.close();
		const picker = window as typeof window & { showOpenFilePicker?: () => Promise<FileSystemFileHandle[]> };
		const original = picker.showOpenFilePicker;
		if (!original) {
			throw new Error('This test needs Chromium with File System Access');
		}
		picker.showOpenFilePicker = async () => [file];
		try {
			const { commands } = await import(entry);
			await commands.executeCommand('techMeCoding.importInstructions');
		} finally {
			picker.showOpenFilePicker = original;
		}
	}, { name, contents, entry: entryUrl });
}

/** Check the published lesson corpus against the rendered workbench. */
async function checkLessons(page: Page) {
	const editor = page.locator('.tmc-lesson:visible');
	const button = (name: string) => editor.getByRole('button', { name, exact: true });
	const files = (await readdir(lessons)).filter(name => name.endsWith('.tmc.json')).sort();
	expect(files).toContain('variables-and-loop.tmc.json');
	for (const file of files) {
		const contents = await readFile(join(lessons, file), 'utf8');
		const lesson: Lesson = JSON.parse(contents);
		await importInstructions(page, file, contents);
		await expect(editor.locator('h1')).toHaveText(lesson.title);
		await expect(button('Record Execution')).toHaveCount(0);
		await expect(button('Ask local tutor')).toHaveCount(0);
		for (const [index, step] of lesson.steps.entries()) {
			if (index > 0) {
				await button('Next step').click();
			}
			await expect(editor.getByRole('heading', { level: 2, name: step.title, exact: true })).toBeVisible();
			if (step.exercise) {
				const answer = editor.locator('.tmc-exercise textarea');
				if (step.exercise.hint) {
					await answer.fill('incorrect: ' + step.exercise.expectedAnswer);
					await button('Check answer').click();
					await expect(editor.locator('.tmc-exercise [role=status]')).toContainText('Try again.');
					await editor.locator('.tmc-exercise summary').click();
					await expect(editor.getByText(step.exercise.hint, { exact: true })).toBeVisible();
				}
				await answer.fill(step.exercise.expectedAnswer);
				await button('Check answer').click();
				await expect(editor.locator('.tmc-exercise [role=status]')).toHaveText('Correct.');
			}
			const annotated = !!step.lineNotes?.length;
			if (annotated) {
				const rows = editor.locator('.tmc-example li');
				if (step.exercise && step.animation) {
					await expect(editor.locator('.tmc-example ~ .tmc-exercise ~ .tmc-playback')).toHaveCount(1);
				}
				if (await editor.evaluate(node => node.scrollHeight > node.clientHeight)) {
					await editor.evaluate(node => { node.scrollTop = 0; });
					await editor.hover({ position: { x: 12, y: 60 } });
					await page.mouse.wheel(0, 300);
					await expect.poll(() => editor.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
				}
				await expect(rows).toHaveCount(step.code!.split(/\r\n|\r|\n/).length);
				for (const note of step.lineNotes!) {
					await expect(rows.nth(note.line - 1)).toContainText(note.explanation);
				}
			}
			if (step.animation) {
				if (annotated) {
					await editor.locator('.tmc-playback summary').click();
				}
				await expect(editor.getByText('Example execution trace', { exact: true })).toBeVisible();
				for (const [frameIndex, frame] of step.animation.frames.entries()) {
					if (frameIndex > 0) {
						await button('Next frame').click();
					}
					await expect(editor.locator(annotated ? '.tmc-example li' : '.tmc-trace-lines li').nth(frame.line - 1)).toHaveAttribute('aria-current', 'step');
					await expect(editor.getByText(frame.caption, { exact: true })).toBeVisible();
				}
				await button('Previous frame').click();
				await expect(editor.getByText(step.animation.frames[step.animation.frames.length - 2].caption, { exact: true })).toBeVisible();
			}
		}
		if (file === 'variables-and-loop.tmc.json') {
			await editor.locator('.tmc-code .view-lines').click();
			await page.keyboard.press('ControlOrMeta+End');
			await page.keyboard.insertText(' # retained');
			await button('Previous step').click();
			await button('Next step').click();
			await expect(editor.locator('.tmc-code .view-lines')).toContainText('retained');
			await expect(editor.locator('.tmc-trace-lines')).not.toContainText('retained');
		}
		console.log('Passed', file);
	}
	await importInstructions(page, 'invalid.json', '{"version":3}');
	await expect(page.getByText(/Invalid TMC lesson at version/).first()).toBeVisible();
	console.log('Rejected unsupported lesson version');
}

async function checkProject(page: Page) {
	const lesson = { version: 2, title: 'Local project', objective: 'Keep edits', steps: [
		{ title: 'Start', instruction: 'Edit the draft.', check: 'Read it.', code: 'print(1)' },
		{ title: 'Continue', instruction: 'Predict.', check: 'Check.', code: 'print(2)', lineNotes: [{ line: 1, explanation: 'Show <b>2</b>.', syntax: [] }], exercise: { prompt: 'Output?', expectedAnswer: '2' } }
	] };
	await importInstructions(page, 'local.tmc.json', JSON.stringify(lesson));
	const editor = page.locator('.tmc-lesson:visible');
	const button = (name: string) => editor.getByRole('button', { name, exact: true });
	await button('Save Browser Project').click();
	const name = page.locator('.quick-input-widget input:visible').first();
	await name.fill('Saved lesson');
	await name.press('Enter');
	const status = editor.getByText('Saved in this browser · Saved lesson', { exact: true });
	await expect(status).toBeVisible();
	await button('Next step').click();
	const answer = editor.locator('.tmc-exercise textarea');
	await answer.fill('2');
	await button('Check answer').click();
	const practice = editor.locator('.tmc-practice summary');
	const viewport = page.viewportSize()!;
	await page.setViewportSize({ width: 1600, height: 900 });
	await expect(practice).toBeHidden();
	await expect(editor.locator('.tmc-practice')).toHaveCSS('position', 'sticky');
	const draft = editor.locator('.tmc-code .view-lines');
	await draft.click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.insertText(' # caf\u00e9');
	await expect(draft).toContainText('caf\u00e9');
	await expect(status).toBeVisible();
	await page.reload();
	await page.locator('.monaco-workbench').waitFor();
	await page.evaluate(async entry => {
		const { commands } = await import(entry);
		void commands.executeCommand('techMeCoding.projects.open');
	}, entryUrl);
	await page.locator('.quick-input-widget').getByText('Saved lesson', { exact: true }).first().click();
	await expect(editor.locator('.tmc-note')).toHaveText('Show <b>2</b>.');
	await expect(editor.locator('.tmc-source code')).toHaveText('print(2)');
	await page.setViewportSize({ width: 700, height: 900 });
	await expect(practice).toBeVisible();
	await practice.click();
	await expect(status).toBeVisible();
	await expect(draft).toContainText('caf\u00e9');
	await expect(answer).toHaveValue('2');
	await expect(editor.locator('.tmc-exercise [role=status]')).toHaveText('Correct.');
	await page.setViewportSize(viewport);
	console.log('Reopened the saved step, exercise and Unicode draft after reload');
}

async function checkFiles(page: Page, freshPage: () => Promise<Page>) {
	page.setDefaultTimeout(20000);
	const view = page.locator('.tmc-project-files:visible');
	const button = (name: string) => view.getByRole('button', { name, exact: true });
	const input = page.locator('.quick-input-widget input:visible').first();
	const enter = async (label: string, value: string) => {
		await button(label).click();
		await input.fill(value);
		await input.press('Enter');
	};
	await button('Close Project').click();
	await enter('New Project', 'Synthetic files');
	await enter('New Folder', 'empty');
	await expect(button('Run Project')).toHaveCount(0);
	await expect(button('Run with Libraries')).toHaveCount(0);
	await expect(button('empty/')).toBeVisible();
	await view.evaluate(element => {
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(new File(['# hello'], 'first.py'));
		element.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }));
	});
	await expect(button('first.py')).toBeVisible();
	await button('Manage first.py').click();
	await page.locator('.quick-input-widget').getByText('Rename or Move', { exact: true }).click();
	await input.fill('second.py');
	await input.press('Enter');
	await expect(button('second.py')).toBeVisible();
	const choose = page.waitForEvent('filechooser');
	await button('Import Files').click();
	const binary = Buffer.from([0, 1, 255, 0]);
	await (await choose).setFiles([
		{ name: 'values.csv', mimeType: 'text/csv', buffer: Buffer.from('x,y\n1,2') },
		{ name: 'binary.bin', mimeType: 'application/octet-stream', buffer: binary }
	]);
	await button('values.csv').click();
	const lines = page.locator('.monaco-editor[data-uri^="tmc-project:"] .view-lines:visible');
	await expect(lines).toContainText('1,2');
	await lines.click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.insertText('3');
	await expect(lines).toContainText('1,23');
	const download = async (name: string) => {
		const event = page.waitForEvent('download');
		if (name === 'Export ZIP') {
			await button(name).click();
		} else {
			await button('Manage ' + name).click();
			await page.locator('.quick-input-widget').getByText('Download', { exact: true }).click();
		}
		return readFile(await (await event).path());
	};
	await expect(view.locator('.project-status')).toHaveText('Files saved in this browser', { timeout: 10000 });
	expect((await download('values.csv')).toString()).toBe('x,y\n1,23');
	const zip = await download('Export ZIP');
	await lines.click();
	await page.keyboard.press('ControlOrMeta+k');
	await page.keyboard.press('w');
	await expect(lines).toHaveCount(0);
	await button('Close Project').click();
	const restore = page.waitForEvent('filechooser');
	await button('Restore ZIP').click();
	await (await restore).setFiles({ name: 'test.zip', mimeType: 'application/zip', buffer: zip });
	await expect(button('empty/')).toBeVisible();
	expect(await download('binary.bin')).toEqual(binary);
	expect((await download('values.csv')).toString()).toBe('x,y\n1,23');
	expect((await download('second.py')).toString()).toBe('# hello');
	page.setDefaultTimeout(sources ? 180000 : 60000);
	await page.reload();
	await page.locator('.monaco-workbench').waitFor();
	await page.evaluate(async entry => {
		const { commands } = await import(entry);
		await commands.executeCommand('workbench.view.explorer');
	}, entryUrl);
	await expect(button('second.py')).toBeVisible({ timeout: 20000 });
	expect(await download('binary.bin')).toEqual(binary);
	console.log('Explorer import, rename, CSV autosave, individual download, ZIP restore and reload passed');

	// A second browser context shares neither IndexedDB nor the session mount hint.
	const fresh = await freshPage();
	fresh.setDefaultTimeout(sources ? 180000 : 60000);
	try {
		await fresh.goto(page.url());
		await fresh.locator('.monaco-workbench').waitFor();
		await fresh.evaluate(async entry => {
			const { commands } = await import(entry);
			await commands.executeCommand('workbench.view.explorer');
		}, entryUrl);
		const panel = fresh.locator('.tmc-project-files:visible');
		const chooser = fresh.waitForEvent('filechooser');
		await panel.getByRole('button', { name: 'Restore ZIP' }).click();
		await (await chooser).setFiles({ name: 'backup.zip', mimeType: 'application/zip', buffer: zip });
		await expect(panel.getByText('empty/', { exact: true })).toBeVisible();
		const event = fresh.waitForEvent('download');
		await panel.getByRole('button', { name: 'Manage binary.bin' }).click();
		await fresh.locator('.quick-input-widget').getByText('Download', { exact: true }).click();
		expect(await readFile(await (await event).path())).toEqual(binary);
		console.log('Verified ZIP recovery in a fresh browser context');
	} finally {
		await fresh.context().close();
	}
}

await access(join(location, entry));
const cert = process.env.TMC_RELEASE_CERTIFICATE;
const key = process.env.TMC_RELEASE_KEY;
if (releasePath && (!cert || !key)) {
	throw new Error('Set TMC_RELEASE_CERTIFICATE and TMC_RELEASE_KEY for HTTPS release tests');
}
const hosted = releasePath ? await rehearse(resolve(releasePath), cert!, key!) : undefined;
const app = hosted ? undefined : await createApp({ build: { type: sources ? 'sources' : 'static', location }, esm: true, coi: python });
const runtime = python ? { assets: await (await import('./tmc-python/assets.mts')).loadAssets(true), available: false, runnerOrigin: '' } : undefined;
if (mockAI && app) {
	app.middleware.unshift(async (context: { path: string; body: string }, next: () => Promise<void>) => {
		await next();
		if (context.path === '/') {
			const flag = 'tmcLessonAI: "mock"';
			context.body = context.body.replace('...config,', '...config, ' + flag + ',');
			expect(context.body).toContain(flag);
		}
	});
}
if (runtime) {
	// Configure the real loopback response so Chromium can classify both sites correctly.
	app.middleware.unshift(async (context: { path: string; body: string }, next: () => Promise<void>) => {
		await next();
		if (context.path === '/' && runtime.runnerOrigin) {
			const address = server.address();
			if (!address || typeof address === 'string') {
				throw new Error('Expected local test server');
			}
			const config = JSON.stringify({ appOrigin: 'http://127.0.0.1:' + address.port, runnerOrigin: runtime.runnerOrigin });
			context.body = context.body.replace('...config,', '...config, tmcPython: ' + config + ',');
			expect(context.body).toContain(config);
		}
	});
	app.use(async (context: { path: string; status: number; type: string; body: Buffer }) => {
		const name = context.path.slice('/tmc-python/314.0.8/'.length);
		const file = runtime.assets.get(name);
		if (file && context.path === '/tmc-python/314.0.8/' + name) {
			if (!runtime.available && name === 'pyodide.mjs') {
				context.status = 503;
				return;
			}
			context.type = name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
			context.body = file;
		}
	});
}
const server: Server = hosted?.server ?? app.listen(0, '127.0.0.1');
try {
	if (!server.listening) {
		await once(server, 'listening');
	}
	const address = server.address();
	if (!address || typeof address === 'string') {
		throw new Error('Expected a local TCP port');
	}
	const url = hosted?.appOrigin ?? 'http://127.0.0.1:' + address.port;
	if (serve) {
		console.log('Open', url, 'and press Ctrl+C here to stop.');
		await once(process, 'SIGINT');
	} else if (measureStartup) {
		await measureWorkbenchStartup(url, { executablePath: process.env.TMC_CHROMIUM });
	} else {
		const browser = await chromium.launch({ executablePath: process.env.TMC_CHROMIUM, args: hosted?.chromiumArgs });
		try {
			console.log('Chromium', browser.version());
			const blocked = new Set<string>();
			const newPage = async () => {
				const context = await browser.newContext();
				if (audit) {
					context.on('serviceworker', worker => blocked.add('Service worker ' + new URL(worker.url()).origin));
					await context.route('**/*', async route => {
						const origin = new URL(route.request().url()).origin;
						const method = route.request().method();
						if ((origin === url || origin === runtime?.runnerOrigin) && (method === 'GET' || method === 'HEAD')) {
							await route.continue();
						} else {
							blocked.add(method + ' ' + origin);
							await route.abort();
						}
					});
					await context.routeWebSocket('**/*', socket => {
						blocked.add('WebSocket ' + new URL(socket.url()).origin);
						socket.close();
					});
				}
				return context.newPage();
			};
			const page = await newPage();
			page.setDefaultTimeout(sources ? 180000 : 60000);
			const errors: string[] = [];
			page.on('pageerror', error => errors.push(error.message));
			if (mockAI) {
				await page.goto(url);
				await page.locator('.monaco-workbench').waitFor();
				const { checkLocalTutor, checkLocalGeneration } = await import('./tmc-ai/workbench.mts');
				await checkLocalTutor(page, importInstructions);
				await checkLocalGeneration(page);
			} else if (runtime) {
				const { checkPython } = await import('./tmc-python/workbench.mts');
				await checkPython(page, url, entryUrl, importInstructions, runtime, audit);
			} else {
				await page.goto(url);
				await page.locator('.monaco-workbench').waitFor();
				if (audit) {
					await page.evaluate(async entry => {
						const { commands } = await import(entry);
						await commands.executeCommand('techMeCoding.generateLesson');
					}, entryUrl);
					await expect(page.locator('.quick-input-widget:visible')).toHaveCount(0);
					await expect(page.locator('.monaco-editor[data-uri^="untitled:"]:visible')).toHaveCount(0);
				}
				await checkLessons(page);
				await checkProject(page);
				const lesson = page.locator('.tmc-lesson:visible');
				await expect(lesson.getByRole('button', { name: 'Run', exact: true })).toHaveCount(0);
				await expect(lesson.getByRole('button', { name: 'Record Execution', exact: true })).toHaveCount(0);
				await checkFiles(page, newPage);
			}
			expect(errors).toEqual([]);
			if (audit) {
				expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
				expect([...blocked]).toEqual([]);
				console.log('Local-only browser audit passed without outbound requests, sockets or service workers');
			}
		} finally {
			await browser.close();
		}
	}
} finally {
	server.close();
}
