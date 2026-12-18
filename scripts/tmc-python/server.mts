/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { bootstrap } from './frame.mts';
import { exercise } from './client.mts';
import { createPythonReceiver } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { createTraceReceiver } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonTraceProtocol.ts';

const headers = {
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Embedder-Policy': 'require-corp',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'no-referrer'
};
const page = (code: string) => '<!doctype html><body><script>' + code + '</script>';
const hash = (code: string) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`;

export function runnerDocument(origin: string, worker: string) {
	const code = `(${bootstrap})(${JSON.stringify(origin)}, ${JSON.stringify(worker).replaceAll('<', '\\u003c')})`;
	return { body: page(code), headers: {
		...headers, 'Content-Type': 'text/html; charset=utf-8',
		'Cross-Origin-Resource-Policy': 'cross-origin',
		'Content-Security-Policy': `default-src 'none'; script-src ${hash(code)} 'wasm-unsafe-eval' blob:; worker-src blob:; require-trusted-types-for 'script'; trusted-types bootstrap; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors ${origin}`
	} };
}

export async function sites(assets: Map<string, Buffer>, worker: string, parentOrigin?: string) {
	const blocked: string[] = [];
	const hits = new Map<string, number>();
	const client = [createPythonReceiver, createTraceReceiver, exercise].join('\n');
	const app = createServer((request, response) => {
		const path = request.url ?? '';
		if (path === '/') {
			response.writeHead(200, {
				...headers, 'Content-Type': 'text/html; charset=utf-8',
				'Content-Security-Policy': `default-src 'none'; script-src ${hash(client)}; frame-src ${runtime}; connect-src 'self'`
			}).end(page(client));
		} else if (path === '/redirect') {
			blocked.push('redirect');
			response.writeHead(302, { Location: runtime + '/blocked' }).end();
		} else if (assets.has(path.slice(1))) {
			const name = path.slice(1);
			hits.set(name, (hits.get(name) ?? 0) + 1);
			response.writeHead(200, {
				...headers, 'Cache-Control': 'public,max-age=3600,immutable',
				'Content-Type': name.endsWith('.wasm') ? 'application/wasm' : name.endsWith('.mjs') ? 'text/javascript' : 'application/octet-stream'
			}).end(assets.get(name));
		} else {
			if (path !== '/favicon.ico') {
				blocked.push('app');
			}
			response.writeHead(404).end();
		}
	});
	const runner = createServer((request, response) => {
		if (request.url !== '/') {
			blocked.push('runner');
			response.writeHead(404).end();
			return;
		}
		const result = runnerDocument(parentOrigin ?? origin, worker);
		response.writeHead(200, result.headers).end(result.body);
	});
	for (const site of [app, runner]) {
		site.on('upgrade', (_, socket) => { blocked.push('socket'); socket.destroy(); });
		await once(site.listen(0, '127.0.0.1'), 'listening');
	}
	const origin = 'http://127.0.0.1:' + (app.address() as AddressInfo).port;
	const runtime = 'http://localhost:' + (runner.address() as AddressInfo).port;
	return { origin, runtime, blocked, hits, close() { runner.close(); app.close(); } };
}
