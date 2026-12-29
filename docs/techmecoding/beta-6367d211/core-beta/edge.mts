/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { lookup } from 'node:dns/promises';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, expect, firefox, webkit } from '/workspace/TMC/node_modules/@playwright/test/index.mjs';
import { checkProjects } from './workbench.mts';
import { rehearse } from './edge-server.mts';

const [, , root, certificate, key, mode, ...extra] = process.argv;
const mobile = mode === '--mobile';
const otherBrowser = mode === '--firefox' ? firefox : mode === '--webkit' ? webkit : undefined;
const channel = mode === '--chrome' ? 'chrome' : mode === '--msedge' ? 'msedge' : undefined;
if (!root || !certificate || !key || (mode && !mobile && !otherBrowser && !channel) || extra.length) {
	throw new Error('Usage: node scripts/tmc-release/test.mts <release-directory> <local-certificate> <local-key> [--mobile|--chrome|--msedge|--firefox|--webkit]');
}
const { appOrigin, runnerOrigin, chromiumArgs, server } = await rehearse(resolve(root), certificate, key);
const sites = [appOrigin, runnerOrigin].filter((origin): origin is string => Boolean(origin));
try {
	if (otherBrowser) {
		// Alternate engines use the OS resolver. Keep the disposable TLS exception on loopback.
		for (const origin of sites) {
			const addresses = await lookup(new URL(origin).hostname, { all: true });
			if (!addresses.length || addresses.some(({ address }) => address !== '127.0.0.1')) {
				throw new Error('Alternate browser rehearsal requires IPv4 loopback host mappings');
			}
		}
	}
	const browser = otherBrowser ? await otherBrowser.launch() : await chromium.launch({
		channel,
		executablePath: process.env.TMC_CHROMIUM,
		args: chromiumArgs,
	});
	try {
		const context = await browser.newContext(mobile ? devices['Pixel 7'] : otherBrowser ? { ignoreHTTPSErrors: true } : {});
		const page = await context.newPage();
		const mobileSession = mobile ? await context.newCDPSession(page) : undefined;
		if (mobileSession) {
			await mobileSession.send('Network.enable');
			await mobileSession.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 1500000, uploadThroughput: 250000 });
		}
		const unexpected = new Set<string>();
		const wheels = new Set<string>();
		const errors: string[] = [];
		let runnerHeaders: Record<string, string> | undefined;
		let runnerRequests = 0;
		let runtimeRequests = 0;
		if (otherBrowser) {
			page.on('requestfailed', request => {
				const url = new URL(request.url());
				if (sites.includes(url.origin)) {
					console.log('Loopback request failed', url.origin, url.pathname, request.failure()?.errorText);
				}
			});
			page.on('console', message => {
				if (['warning', 'error'].includes(message.type()) || message.text().startsWith('TMC sandbox lifecycle:')) {
					console.log('Browser diagnostic:', message.text());
				}
			});
		}
		if (otherBrowser && runnerOrigin) {
			const runnerUrl = `${runnerOrigin}/`;
			// Observe only the loopback fixture's existing lifecycle messages.
			await page.addInitScript(runnerUrl => {
				if (window !== window.top) {
					return;
				}
				window.addEventListener('message', event => {
					if (event.origin !== 'null' || !['ready', 'failure', 'terminated'].includes(event.data)) {
						return;
					}
					const fromRunner = Array.from(document.querySelectorAll('iframe')).some(frame =>
						frame.src === runnerUrl && frame.contentWindow === event.source);
					if (fromRunner) {
						console.info('TMC sandbox lifecycle:', event.data);
					}
				});
			}, runnerUrl);
			page.on('framenavigated', frame => {
				if (frame.url() === runnerUrl) {
					console.log('TMC sandbox frame navigated');
				}
			});
			page.on('worker', worker => {
				if (new URL(worker.url()).protocol === 'blob:') {
					void worker.evaluate(() => ({
						opaque: self.origin === 'null',
						isolated: self.crossOriginIsolated,
						wasmSuspending: Object.hasOwn(WebAssembly, 'Suspending'),
					})).then(state => console.log('Blob worker capabilities:', state), () => {});
				}
			});
		}
		let serveVerifiedRuntime = !runnerOrigin;
		context.on('serviceworker', worker => unexpected.add('Service worker ' + new URL(worker.url()).origin));
		page.on('websocket', socket => unexpected.add('WebSocket ' + new URL(socket.url()).origin));
		page.on('pageerror', error => errors.push(error.message));
		page.on('response', response => {
			if (runnerOrigin && response.url() === `${runnerOrigin}/` && response.ok()) {
				runnerHeaders = response.headers();
			}
		});
		await context.route('**/*', async route => {
			const request = route.request();
			const url = new URL(request.url());
			const method = request.method();
			if (url.origin === runnerOrigin) {
				runnerRequests++;
			}
			if (url.origin === appOrigin && url.pathname.startsWith('/tmc-python/')) {
				runtimeRequests++;
			}
			if (url.pathname.endsWith('.whl')) {
				expect(url.origin).toBe(appOrigin);
				wheels.add(url.pathname);
			}
			if (!serveVerifiedRuntime && url.origin === appOrigin && url.pathname === '/tmc-python/314.0.8/pyodide.mjs') {
				await route.fulfill({ status: 200, contentType: 'text/javascript', body: '// Synthetic integrity mismatch\n' });
			} else if (sites.includes(url.origin) && (method === 'GET' || method === 'HEAD')) {
				await route.continue();
			} else {
				unexpected.add(`${method} ${url.origin}`);
				await route.abort();
			}
		});
		const appResponse = await page.goto(appOrigin, { timeout: 90000 });
		expect(appResponse?.status()).toBe(200);
		expect(appResponse?.headers()['cross-origin-opener-policy']).toBe('same-origin');
		expect(appResponse?.headers()['cross-origin-embedder-policy']).toBe('require-corp');
		expect(appResponse?.headers()['content-security-policy']).toContain('require-trusted-types-for \'script\'');
		await page.locator('.monaco-workbench').waitFor({ timeout: 90000 });
		expect(await page.evaluate(() => isSecureContext && crossOriginIsolated)).toBe(true);
		if (channel) {
			const userAgent = await page.evaluate(() => navigator.userAgent);
			expect(userAgent).toMatch(/Chrome\//);
			expect(/\bEdg\//.test(userAgent)).toBe(channel === 'msedge');
		}
		const entry = '/out/vs/workbench/workbench.web.main.internal.js';
		const fixture = { version: 1, title: 'Local HTTPS lesson', objective: 'Calculate a number.', steps: [{
			title: 'Calculate', instruction: 'Run the draft.', check: 'Check the number.', code: 'print(6 * 7)',
		}, {
			title: 'Review the result', instruction: 'Read the number.', check: 'Check the calculation.', code: 'print(42)',
		}] };
		if (otherBrowser) {
			// Use the real project file chooser when the native workbench picker or OPFS is unavailable.
			await page.evaluate(async entry => {
				const { commands } = await import(entry);
				await commands.executeCommand('workbench.view.explorer');
			}, entry);
			const project = page.locator('.tmc-project-files:visible');
			await project.getByRole('button', { name: 'New Project', exact: true }).click();
			const name = page.locator('.quick-input-widget input:visible').first();
			await name.fill('HTTPS lesson fixture');
			await name.press('Enter');
			const choose = page.waitForEvent('filechooser');
			await project.getByRole('button', { name: 'Import Files', exact: true }).click();
			await (await choose).setFiles({
				name: 'local-https.tmc.json', mimeType: 'application/json',
				buffer: Buffer.from(JSON.stringify(fixture)),
			});
			await project.getByRole('button', { name: 'Manage local-https.tmc.json', exact: true }).click();
			await page.locator('.quick-input-widget:visible').getByText('Open as Lesson', { exact: true }).click();
			await expect(page.locator('.tmc-lesson:visible').getByRole('heading', { name: fixture.title, exact: true })).toBeVisible();
			const backup = page.waitForEvent('download');
			await project.getByRole('button', { name: 'Export ZIP', exact: true }).click();
			const archive = await (await backup).path();
			await project.getByRole('button', { name: 'Close Project', exact: true }).click();
			const restore = page.waitForEvent('filechooser');
			await project.getByRole('button', { name: 'Restore ZIP', exact: true }).click();
			await (await restore).setFiles({ name: 'project.zip', mimeType: 'application/zip', buffer: await readFile(archive) });
			await expect(project.getByRole('button', { name: 'Manage local-https.tmc.json', exact: true })).toBeVisible();
			await project.getByRole('button', { name: 'Manage local-https.tmc.json', exact: true }).click();
			await page.locator('.quick-input-widget:visible').getByText('Open as Lesson', { exact: true }).click();
			await project.getByRole('button', { name: 'Close Project', exact: true }).click();
		} else {
			await page.evaluate(async ({ entry, fixture }) => {
				const storage = await navigator.storage.getDirectory();
				const file = await storage.getFileHandle('local-https.tmc.json', { create: true });
				const stream = await file.createWritable();
				await stream.write(JSON.stringify(fixture));
				await stream.close();
				const windowWithPicker = window as typeof window & { showOpenFilePicker?: () => Promise<FileSystemFileHandle[]> };
				const picker = windowWithPicker.showOpenFilePicker;
				windowWithPicker.showOpenFilePicker = async () => [file];
				try {
					const { commands } = await import(entry);
					await commands.executeCommand('techMeCoding.importInstructions');
				} finally {
					windowWithPicker.showOpenFilePicker = picker;
				}
			}, { entry, fixture });
		}
		const lesson = page.locator('.tmc-lesson:visible');
		await expect(lesson.locator('h1')).toHaveText('Local HTTPS lesson');
		if (mobileSession) {
			const next = lesson.getByRole('button', { name: 'Next step', exact: true });
			await next.focus();
			await expect(next).toBeFocused();
			await expect(next).toBeInViewport();
			await page.keyboard.press('Enter');
			await expect(lesson.getByRole('heading', { name: 'Review the result', exact: true })).toBeVisible();
			await lesson.getByRole('button', { name: 'Previous step', exact: true }).press('Enter');
			await expect(lesson.getByRole('heading', { name: 'Calculate', exact: true })).toBeVisible();
			await next.tap();
			await expect(lesson.getByRole('heading', { name: 'Review the result', exact: true })).toBeVisible();
			console.log('Keyboard and touch navigation passed on Chromium Pixel 7 emulation at 80 ms latency and 12 Mbit/s download');
			const save = async () => {
				await lesson.getByRole('button', { name: 'Save Browser Project', exact: true }).tap();
				const name = page.locator('.quick-input-widget input:visible').first();
				await name.fill('Quota fixture');
				await name.press('Enter');
			};
			// Exercise the save failure deterministically in this disposable browser context.
			const restoreStorage = await page.evaluateHandle(() => {
				const transaction = IDBDatabase.prototype.transaction;
				IDBDatabase.prototype.transaction = function (...args: Parameters<IDBDatabase['transaction']>) {
					if (this.name === 'tmc.projects' && args[1] === 'readwrite') {
						throw new DOMException('Synthetic project quota failure', 'QuotaExceededError');
					}
					return transaction.apply(this, args);
				};
				return () => { IDBDatabase.prototype.transaction = transaction; };
			});
			try {
				await save();
				await expect(page.getByText('Browser storage is full. Keep this tab open and save your work elsewhere.', { exact: true })).toBeVisible();
				await expect(lesson.getByRole('heading', { name: 'Review the result', exact: true })).toBeVisible();
			} finally {
				await restoreStorage.evaluate(restore => restore());
				await restoreStorage.dispose();
			}
			await save();
			await expect(lesson.getByText('Saved in this browser · Quota fixture', { exact: true })).toBeVisible();
			console.log('The lesson stayed open during a simulated IndexedDB quota error and saved after storage recovered');
		}
		const run = lesson.getByRole('button', { name: 'Run', exact: true });
		if (runnerOrigin && !otherBrowser) {
			const status = lesson.getByRole('status', { name: 'Python runtime status', exact: true });
			await expect(status).toHaveText('Python unavailable. Reset to retry.', { timeout: 90000 });
			expect(runnerHeaders).toBeUndefined();
			serveVerifiedRuntime = true;
			await lesson.getByRole('button', { name: 'Reset Python', exact: true }).click();
			await expect(status).toHaveText('Python ready', { timeout: 90000 });
			expect(runnerHeaders?.['cross-origin-resource-policy']).toBe('cross-origin');
			expect(runnerHeaders?.['content-security-policy']).toContain('connect-src \'none\'');
			expect(runnerHeaders?.['content-security-policy']).toContain(`frame-ancestors ${appOrigin}`);
			await run.click();
			await expect(status).toHaveText('Python finished', { timeout: 90000 });
			const output = page.locator('.monaco-editor[data-uri^="tmc-python-output:"] .view-lines');
			await expect(output).toContainText('42');
			await lesson.locator('.tmc-code .view-lines').click();
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.insertText('print("running test", flush=True)\nwhile True:\n    pass');
			await run.click();
			await expect(output).toContainText('running test', { timeout: 90000 });
			await lesson.getByRole('button', { name: 'Stop', exact: true }).click();
			await expect(status).toHaveText('Python stopped', { timeout: 90000 });
			await expect(page.locator(`iframe[src="${runnerOrigin}/"]`)).toHaveCount(0);
			await run.click();
			await expect(status).toHaveText('Python stopped after 60 seconds', { timeout: 90000 });
			await expect(page.locator(`iframe[src="${runnerOrigin}/"]`)).toHaveCount(0);
			console.log('Verified integrity mismatch rejection, reset, cancellation and the existing execution deadline');
			await checkProjects(page, entry, wheels);
		} else {
			await expect(run).toHaveCount(0);
			await expect(lesson.getByRole('button', { name: 'Reset Python', exact: true })).toHaveCount(0);
			expect(runnerRequests).toBe(0);
			expect(runnerHeaders).toBeUndefined();
			expect(runtimeRequests).toBe(0);
			if (runnerOrigin) {
				await expect(page.locator(`iframe[src="${runnerOrigin}/"]`)).toHaveCount(0);
			}
			if (otherBrowser) {
				await expect(lesson.getByRole('status', { name: 'Python runtime status', exact: true }))
					.toContainText('Python execution is unavailable in this browser.', { timeout: 5000 });
				console.log('Verified compatibility message, disabled Python, and project ZIP recovery');
			} else {
				console.log('Verified that Python stays disabled without a configured runner');
			}
		}
		expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
		expect(errors).toEqual([]);
		expect([...unexpected]).toEqual([]);
		console.log(`Verified isolated HTTPS workbench on ${channel ?? (otherBrowser ?? chromium).name()} ${browser.version()} and absence of outbound requests, sockets and service workers`);
	} finally {
		await browser.close();
	}
} finally {
	server.close();
}
