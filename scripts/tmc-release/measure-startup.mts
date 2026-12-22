/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { resolve } from 'node:path';
import { chromium, type LaunchOptions } from '@playwright/test';
import { rehearse } from './rehearse.mts';

export async function measureWorkbenchStartup(url: string, launch: LaunchOptions) {
	const browser = await chromium.launch(launch);
	try {
		console.log('Chromium', browser.version());
		for (let sample = 1; sample <= 20; sample++) {
			const context = await browser.newContext();
			try {
				const page = await context.newPage();
				for (const cache of ['fresh', 'reload']) {
					const started = performance.now();
					if (cache === 'fresh') {
						await page.goto(url, { waitUntil: 'domcontentloaded' });
					} else {
						await page.reload({ waitUntil: 'domcontentloaded' });
					}
					await page.locator('.monaco-workbench').waitFor();
					const shellMs = performance.now() - started;
					const bytes = await page.evaluate(() => {
						const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[];
						return entries.filter(entry => new URL(entry.name).origin === window.location.origin)
							.reduce((totals, entry) => ({
								transfer: totals.transfer + entry.transferSize,
								encoded: totals.encoded + entry.encodedBodySize,
								decoded: totals.decoded + entry.decodedBodySize,
							}), { transfer: 0, encoded: 0, decoded: 0 });
					});
					console.log('Workbench startup', JSON.stringify({ sample, cache, shellMs, ...bytes }));
				}
			} finally {
				await context.close();
			}
		}
	} finally {
		await browser.close();
	}
}

if (import.meta.main) {
	const [, , root, certificate, key, ...extra] = process.argv;
	if (!root || !certificate || !key || extra.length) {
		throw new Error('Usage: node scripts/tmc-release/measure-startup.mts <release-directory> <local-certificate> <local-key>');
	}
	const { appOrigin, chromiumArgs, server } = await rehearse(resolve(root), certificate, key);
	try {
		await measureWorkbenchStartup(appOrigin, { executablePath: process.env.TMC_CHROMIUM, args: chromiumArgs });
	} finally {
		server.close();
	}
}
