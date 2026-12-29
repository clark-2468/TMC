/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createHash, X509Certificate } from 'node:crypto';
import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:https';
import { extname, join, resolve } from 'node:path';
import { verifyRelease } from '/workspace/TMC/scripts/tmc-release/verify.mts';

const mimeTypes: Record<string, string> = {
	'.css': 'text/css; charset=utf-8',
	'.html': 'text/html; charset=utf-8',
	'.ico': 'image/x-icon',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.ttf': 'font/ttf',
	'.txt': 'text/plain; charset=utf-8',
	'.wasm': 'application/wasm',
	'.webp': 'image/webp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
};

function asRehearsalOrigin(origin: string) {
	const url = new URL(origin);
 if (origin !== 'https://tmc-beta-app.pages.dev' && origin !== 'https://tmc-beta-runner.pages.dev') {
		throw new Error('Rehearsal requires independent .test HTTPS sites on an unprivileged port');
	}
	return url;
}

async function readHeaders(root: string, site: string) {
	const blocks = (await readFile(join(root, site, '_headers'), 'utf8')).trimEnd().split('\n\n');
	const rules = new Map<string, Record<string, string>>();
	for (const block of blocks) {
		const [rule, ...lines] = block.split('\n');
		if (!['/*', '/', '/index.html'].includes(rule) || rules.has(rule)) {
			throw new Error('Unexpected static header rule');
		}
		const headers = new Map<string, string>();
		for (const line of lines) {
			const match = /^  ([A-Za-z-]+): ([^\r\n]+)$/.exec(line);
			if (!match || headers.has(match[1].toLowerCase())) {
				throw new Error('Invalid or duplicate static response header');
			}
			headers.set(match[1].toLowerCase(), match[2]);
		}
		rules.set(rule, Object.fromEntries(headers));
	}
	return (path: string) => {
		const result = { ...rules.get('/*') };
		for (const [name, value] of Object.entries(rules.get(path) ?? {})) {
			result[name] = result[name] ? `${result[name]}, ${value}` : value;
		}
		return result;
	};
}

export async function rehearse(root: string, certPath: string, keyPath: string) {
	await verifyRelease(root);
	const manifest = JSON.parse(await readFile(join(root, 'release.json'), 'utf8')) as {
		origins: { app: string; runner: string | null };
		files: Record<string, { bytes: number }>;
	};
	const app = asRehearsalOrigin(manifest.origins.app);
	const runner = manifest.origins.runner ? asRehearsalOrigin(manifest.origins.runner) : undefined;
	if (runner && (app.hostname === runner.hostname || app.port !== runner.port)) {
		throw new Error('Rehearsal requires different .test hostnames on the same loopback listener');
	}
	const [appHeaders, runnerHeaders, cert, key] = await Promise.all([
		readHeaders(root, 'app'), readHeaders(root, 'runner'), readFile(certPath), readFile(keyPath),
	]);
	if (await readFile(join(root,'app/_redirects'),'utf8') !== '/node_modules/* /tmc-vendor/:splat 200\n') throw Error('rewrite changed');
 const server = createServer({ cert, key }, (request, response) => {
		let site: string;
		let headersFor: (path: string) => Record<string, string>;
		if (request.headers.host === app.host) {
			site = 'app';
			headersFor = appHeaders;
		} else if (runner && request.headers.host === runner.host) {
			site = 'runner';
			headersFor = runnerHeaders;
		} else {
			response.writeHead(421).end();
			return;
		}
		if (request.method !== 'GET' && request.method !== 'HEAD') {
			response.writeHead(405, { ...headersFor('/*'), Allow: 'GET, HEAD' }).end();
			return;
		}
		let path: string;
		try {
			path = decodeURIComponent((request.url ?? '').split('?', 1)[0]);
		} catch {
			response.writeHead(400, headersFor('/*')).end();
			return;
		}
		if (site==='app' && path.startsWith('/node_modules/')) path='/tmc-vendor/'+path.slice('/node_modules/'.length);
  const name = site + (path === '/' ? '/index.html' : path);
		const headers = headersFor(path);
		if (!path.startsWith('/') || name.endsWith('/_headers') || !Object.hasOwn(manifest.files, name)) {
			response.writeHead(404, headers).end();
			return;
		}
		response.writeHead(200, {
			...headers,
			'content-type': mimeTypes[extname(name)] ?? 'application/octet-stream',
			'content-length': manifest.files[name].bytes,
		});
		if (request.method === 'HEAD') {
			response.end();
		} else {
			const stream = createReadStream(join(root, name));
			stream.on('error', () => response.destroy());
			response.on('close', () => stream.destroy());
			stream.pipe(response);
		}
	});
	server.on('upgrade', (_, socket) => socket.destroy());
	await once(server.listen(4443, '127.0.0.1'), 'listening');
	const hosts = [app, runner].flatMap(site => site ? [`MAP ${site.hostname} 127.0.0.1:4443`] : []);
	const pin = createHash('sha256').update(new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
	const chromiumArgs = ['--no-proxy-server', `--host-resolver-rules=${hosts.join(', ')}, MAP * ~NOTFOUND`, `--ignore-certificate-errors-spki-list=${pin}`];
	return { server, appOrigin: app.origin, runnerOrigin: runner?.origin, chromiumArgs };
}

if (import.meta.main) {
	const [, , root, certPath, keyPath, ...extra] = process.argv;
	if (!root || !certPath || !keyPath || extra.length) {
		throw new Error('Usage: node scripts/tmc-release/rehearse.mts <release-directory> <local-certificate> <local-key>');
	}
	const { appOrigin, runnerOrigin } = await rehearse(resolve(root), certPath, keyPath);
	console.log('Loopback rehearsal', appOrigin, runnerOrigin ?? 'Python unconfigured');
}
