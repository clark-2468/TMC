/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash, X509Certificate } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { checkProjects } from '../tmc-python/workbench.mts';
import { rehearse } from './rehearse.mts';

const [, , root, certificate, key, ...extra] = process.argv;
if (!root || !certificate || !key || extra.length) {
	throw new Error('Usage: node scripts/tmc-release/test.mts <release-directory> <local-certificate> <local-key>');
}
const cert = new X509Certificate(await readFile(certificate));
const pin = createHash('sha256').update(cert.publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
const { appOrigin, runnerOrigin, server } = await rehearse(resolve(root), certificate, key);
const sites = [appOrigin, runnerOrigin].filter((origin): origin is string => Boolean(origin));
const hosts = sites.map(origin => `MAP ${new URL(origin).hostname} 127.0.0.1`);
try {
	const browser = await chromium.launch({
		executablePath: process.env.TMC_CHROMIUM,
		args: ['--no-proxy-server', `--host-resolver-rules=${hosts.join(', ')}, MAP * ~NOTFOUND`, `--ignore-certificate-errors-spki-list=${pin}`],
	});
	try {
		const context = await browser.newContext();
		const page = await context.newPage();
		const unexpected = new Set<string>();
		const wheels = new Set<string>();
		const errors: string[] = [];
		let runnerHeaders: Record<string, string> | undefined;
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
		const document = await page.goto(appOrigin);
		expect(document?.status()).toBe(200);
		expect(document?.headers()['cross-origin-opener-policy']).toBe('same-origin');
		expect(document?.headers()['cross-origin-embedder-policy']).toBe('require-corp');
		expect(document?.headers()['content-security-policy']).toContain('require-trusted-types-for \'script\'');
		await page.locator('.monaco-workbench').waitFor({ timeout: 90000 });
		expect(await page.evaluate(() => isSecureContext && crossOriginIsolated)).toBe(true);
		const entry = '/out/vs/workbench/workbench.web.main.internal.js';
		await page.evaluate(async entry => {
			const lesson = { version: 1, title: 'Local HTTPS lesson', objective: 'Calculate a number.', steps: [{
				title: 'Calculate', instruction: 'Run the draft.', check: 'Check the number.', code: 'print(6 * 7)',
			}] };
			const storage = await navigator.storage.getDirectory();
			const file = await storage.getFileHandle('local-https.tmc.json', { create: true });
			const stream = await file.createWritable();
			await stream.write(JSON.stringify(lesson));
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
		}, entry);
		const lesson = page.locator('.tmc-lesson:visible');
		await expect(lesson.locator('h1')).toHaveText('Local HTTPS lesson');
		const run = lesson.getByRole('button', { name: 'Run', exact: true });
		if (runnerOrigin) {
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
			console.log('Verified that Python stays disabled without a configured runner');
		}
		expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
		expect(errors).toEqual([]);
		expect([...unexpected]).toEqual([]);
		console.log('Verified isolated HTTPS workbench and absence of outbound requests, sockets and service workers');
	} finally {
		await browser.close();
	}
} finally {
	server.close();
}
