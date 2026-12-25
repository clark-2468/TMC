/* Copyright (c) Microsoft Corporation. All rights reserved. Licensed under the MIT License. */

import { lookup } from 'node:dns/promises';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'node:https';
import type { AddressInfo } from 'node:net';
import { chromium, webkit } from '@playwright/test';
import { loadAssets } from '../tmc-python/assets.mts';
import { runnerDocument } from '../tmc-python/server.mts';
import { workerSource } from '../tmc-python/worker.mts';

const [, , engine, certPath, keyPath, ...extra] = process.argv;
if ((engine !== 'chromium' && engine !== 'webkit') || !certPath || !keyPath || extra.length) {
	throw new Error('Usage: frame-worker-probe.mts chromium|webkit cert.pem key.pem');
}

const app = new URL('https://tmc-app.test:3443');
const runner = new URL('https://tmc-runner.test:3443');
for (const url of [app, runner]) {
	const addresses = await lookup(url.hostname, { all: true });
	if (!addresses.length || addresses.some(({ address }) => address !== '127.0.0.1')) {
		throw new Error('Probe sites must resolve only to IPv4 loopback');
	}
}

const assets = await loadAssets();
const minimal = runnerDocument(app.origin, `
self.onmessage = async event => {
	const port = event.ports[0];
	port.onmessage = async () => {
		let wasm = false;
		try {
			await WebAssembly.instantiate(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0));
			wasm = true;
		} catch {}
		port.postMessage({
			type: 'minimal', opaque: self.origin === 'null', isolated: self.crossOriginIsolated,
			wasm, suspending: typeof WebAssembly.Suspending === 'function',
			promising: typeof WebAssembly.promising === 'function'
		});
	};
};`);
const runtime = runnerDocument(app.origin, workerSource());
const server = createServer({ cert: await readFile(certPath), key: await readFile(keyPath) }, (request, response) => {
	const host = request.headers.host;
	const path = request.url ?? '';
	if (request.method === 'GET' && host === runner.host && (path === '/minimal' || path === '/runtime')) {
		const document = path === '/minimal' ? minimal : runtime;
		response.writeHead(200, document.headers).end(document.body);
	} else if (request.method === 'GET' && host === app.host && path === '/') {
		response.writeHead(200, {
			'Content-Type': 'text/html; charset=utf-8',
			'Cross-Origin-Opener-Policy': 'same-origin',
			'Cross-Origin-Embedder-Policy': 'require-corp',
			'Content-Security-Policy': `default-src 'none'; frame-src ${runner.origin}; connect-src 'self'; require-trusted-types-for 'script'; base-uri 'none'; form-action 'none'`,
		}).end('<!doctype html><title>TMC sandbox diagnostic</title>');
	} else if (request.method === 'GET' && host === app.host && path.startsWith('/asset/')) {
		const asset = assets.get(path.slice('/asset/'.length));
		if (asset) {
			response.writeHead(200, { 'Content-Type': 'application/octet-stream' }).end(asset);
		} else {
			response.writeHead(404).end();
		}
	} else {
		response.writeHead(404).end();
	}
});
server.on('upgrade', (_request, socket) => socket.destroy());

let proxyRequests = 0;
const denyProxy = createHttpServer((_request, response) => {
	proxyRequests++;
	response.writeHead(403).end();
});
denyProxy.on('connect', (_request, socket) => {
	proxyRequests++;
	socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
});

try {
	await once(server.listen(Number(app.port), '127.0.0.1'), 'listening');
	await once(denyProxy.listen(0, '127.0.0.1'), 'listening');
	const proxy = {
		server: 'http://127.0.0.1:' + (denyProxy.address() as AddressInfo).port,
		bypass: [app.hostname, runner.hostname].join(','),
	};
	const browser = await (engine === 'webkit' ? webkit : chromium).launch();
	try {
		for (const [mode, noInterception] of [
			['minimal', false], ['runtime', false], ...engine === 'webkit' ? [['minimal', true], ['runtime', true]] : [],
		] as [string, boolean][]) {
			const proxyBefore = proxyRequests;
			const context = await browser.newContext({ ignoreHTTPSErrors: true, proxy: noInterception ? proxy : undefined });
			try {
				const outside: string[] = [];
				const opaqueBlob: string[] = [];
				const isOpaqueBlob = (url: URL) => /^blob:null\/[0-9a-f-]+$/i.test(url.href);
				// The proxy control turns off Playwright interception entirely. It still denies external transport.
				if (!noInterception) {
					await context.route('**/*', async route => {
						const url = new URL(route.request().url());
						if (url.origin === app.origin || url.origin === runner.origin) {
							await route.continue();
						} else if (route.request().method() === 'GET' && isOpaqueBlob(url)) {
							opaqueBlob.push(route.request().resourceType());
							await route.abort();
						} else {
							outside.push(url.protocol + ' ' + url.origin);
							await route.abort();
						}
					});
				}
				const page = await context.newPage();
				if (noInterception) {
					page.on('request', request => {
						const url = new URL(request.url());
						if (isOpaqueBlob(url)) {
							opaqueBlob.push(request.resourceType());
						} else if (['https:', 'http:'].includes(url.protocol) && url.origin !== app.origin && url.origin !== runner.origin) {
							outside.push(url.protocol + ' ' + url.origin);
						}
					});
				}
				const frameUrl = runner.origin + '/' + mode;
				const diagnostic: string[] = [];
				page.on('console', message => {
					if (message.text().startsWith('tmc-probe:')) {
						diagnostic.push(message.text());
					}
				});
				if (mode === 'runtime') {
					// Diagnostic context only. Forward the constructor and its arguments unchanged.
					await page.addInitScript(url => {
						if (location.href !== url || window === window.top) {
							return;
						}
						const log = (name: string, value: unknown) => console.info('tmc-probe:' + name, JSON.stringify(value));
						log('frame', { opaque: self.origin === 'null', isolated: crossOriginIsolated,
							suspending: Object.hasOwn(WebAssembly, 'Suspending'), trustedTypes: 'trustedTypes' in window });
						document.addEventListener('securitypolicyviolation', event => log('csp', {
							directive: event.effectiveDirective, disposition: event.disposition, blocked: event.blockedURI,
						}));
						window.Worker = new Proxy(window.Worker, {
							construct(target, args, constructor) {
								try {
									const worker: Worker = Reflect.construct(target, args, constructor);
									log('constructed', true);
									worker.addEventListener('error', event => log('worker-error', {
										message: event.message ?? '', line: event.lineno ?? 0,
									}));
									worker.addEventListener('messageerror', () => log('worker-messageerror', true));
									return worker;
								} catch (error) {
									log('constructor-error', String(error));
									throw error;
								}
							},
						});
					}, frameUrl);
				}
				await page.goto(app.href);
				const result = await page.evaluate(async ({ frameUrl, mode, keys }) => {
					const main = { secure: isSecureContext, isolated: crossOriginIsolated,
						suspending: Object.hasOwn(WebAssembly, 'Suspending'), trustedTypes: 'trustedTypes' in window };
					const payload: Record<string, ArrayBuffer> = {};
					if (mode === 'runtime') {
						for (const asset of keys) {
							const response = await fetch('/asset/' + asset, { credentials: 'omit' });
							if (!response.ok) {
								throw new Error('Probe asset unavailable: ' + asset);
							}
							payload[asset] = await response.arrayBuffer();
						}
					}
					const frame = document.createElement('iframe');
					frame.sandbox.add('allow-scripts');
					frame.referrerPolicy = 'no-referrer';
					frame.allow = 'cross-origin-isolated';
					frame.src = frameUrl;
					const { port1, port2 } = new MessageChannel();
					let sawFrameReady = false;
					return await new Promise(resolve => {
						const finish = (outcome: string, details?: unknown) => {
							clearTimeout(timer);
							removeEventListener('message', message);
							port1.close();
							frame.contentWindow?.postMessage('terminate', '*');
							frame.remove();
							resolve({ main, sawFrameReady, outcome, details });
						};
						const timer = setTimeout(() => finish('timeout'), 20_000);
						const message = (event: MessageEvent) => {
							if (event.source !== frame.contentWindow || event.origin !== 'null') {
								return;
							}
							if (event.data === 'failure') {
								finish('frame-worker-failure');
							} else if (!sawFrameReady && event.data === 'ready' && !event.ports.length) {
								sawFrameReady = true;
								frame.contentWindow?.postMessage('start', '*', [port2]);
								port1.postMessage({ run: 'startup-diagnostic', fixture: 'prepare', assets: payload });
							}
						};
						addEventListener('message', message);
						port1.onmessageerror = () => finish('port-messageerror');
						port1.onmessage = ({ data }) => {
							if (data?.type === 'minimal' || data?.type === 'ready' || data?.type === 'stderr' || data?.type === 'error') {
								finish(data.type, data);
							}
						};
						document.body.append(frame);
					});
				}, { frameUrl, mode, keys: Array.from(assets.keys()) });
				console.log(JSON.stringify({ engine, version: browser.version(), mode, noInterception, opaqueBlob, outside, proxyDenied: proxyRequests - proxyBefore, result, diagnostic }));
				if (outside.length || proxyRequests !== proxyBefore) {
					throw new Error('Unexpected outbound probe requests: ' + outside.join(', '));
				}
				if (engine === 'chromium' && (result as { outcome: string }).outcome !== (mode === 'minimal' ? 'minimal' : 'ready')) {
					throw new Error('Chromium control failed');
				}
			} finally {
				await context.close();
			}
		}
	} finally {
		await browser.close();
	}
} finally {
	denyProxy.close();
	server.close();
}
