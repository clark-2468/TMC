/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadAssets } from '../tmc-python/assets.mts';
import { runnerDocument } from '../tmc-python/server.mts';
import { workerSource } from '../tmc-python/worker.mts';

const repo = resolve(import.meta.dirname, '../..');
const packageRoot = resolve(repo, '../vscode-web');
const main = 'out/vs/workbench/workbench.web.main.internal.js';
const extensionFrame = 'vs/workbench/services/extensions/worker/webWorkerExtensionHostIframe.html';
const assetCeiling = 25 * 1024 * 1024;

function git(...args: string[]) {
	return execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
}

function exactOrigin(value: string) {
	const url = new URL(value);
	if (url.protocol !== 'https:' || url.origin !== value || !/^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/.test(url.hostname) || !/[a-z]/.test(url.hostname.split('.').at(-1)!)) {
		throw new Error('Expected a canonical HTTPS origin with a DNS hostname');
	}
	return url;
}

function digest(bytes: Buffer | string) {
	return createHash('sha256').update(bytes).digest('hex');
}

function headerFile(headers: Record<string, string>, path = '/*') {
	const lines = Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`);
	if (lines.some(line => line.length > 2000 || /[\r\n]/.test(line))) {
		throw new Error('Invalid static hosting header');
	}
	return [path, ...lines, ''].join('\n');
}

const args = process.argv.slice(2);
const mockAI = args.at(-1) === '--mock-ai';
if (mockAI) {
	args.pop();
}
const [outputPath, application, execution, ...extra] = args;
if (!outputPath || !application || extra.length) {
	throw new Error('Usage: node scripts/tmc-release/stage.mts <new-output-directory> <app-https-origin> [runner-https-origin] [--mock-ai]');
}
const app = exactOrigin(application);
const runner = execution ? exactOrigin(execution) : undefined;
if (runner && (app.hostname === runner.hostname || app.hostname.endsWith(`.${runner.hostname}`) || runner.hostname.endsWith(`.${app.hostname}`))) {
	throw new Error('Use two independent HTTPS sites for the application and runner');
}

if (git('status', '--porcelain=v1', '--untracked-files=no')) {
	throw new Error('Commit tracked build inputs before staging');
}
const revision = git('rev-parse', 'HEAD');
const workbenchRevision = process.env.TMC_WORKBENCH_REVISION ?? revision;
if (!/^[0-9a-f]{40}$/.test(workbenchRevision) || git('rev-parse', `${workbenchRevision}^{commit}`) !== workbenchRevision) {
	throw new Error('Expected a full workbench build commit');
}
const stagingPaths = [
	':(exclude)scripts/tmc-release/**',
	':(exclude)scripts/test-tmc-web.mts',
	':(exclude)scripts/tmc-python/workbench.mts',
	':(exclude,glob)docs/techmecoding/web-*.md',
	':(exclude).github/workflows/tmc-web-candidate.yml',
];
if (workbenchRevision !== revision && git('diff', '--name-only', workbenchRevision, revision, '--', '.', ...stagingPaths)) {
	throw new Error('Workbench build inputs differ from the staging revision');
}
const product = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8')) as { version: string; type: string };
const mainCode = await readFile(join(packageRoot, main), 'utf8');
if (product.type !== 'module' || !mainCode.includes(`commit:"${workbenchRevision}"`)) {
	throw new Error('Build the minified workbench from the verified workbench revision first');
}
const buildDate = await readFile(join(packageRoot, 'out/date'), 'utf8');
if (new Date(buildDate).getTime() !== new Date(git('log', '-1', '--format=%cI', workbenchRevision)).getTime()) {
	throw new Error('Packaged build date differs from the source commit');
}
const [extensionSource, extensionOutput] = await Promise.all([
	readFile(join(repo, 'src', extensionFrame), 'utf8'),
	readFile(join(packageRoot, 'out', extensionFrame), 'utf8'),
]);
if (extensionSource.replace(/\r\n/g, '\n') !== extensionOutput.replace(/\r\n/g, '\n')) {
	throw new Error('Bundled extension host document differs from the source');
}
// Reuse the source document's CSP hash. The build copies this document verbatim.
const extensionHashes = [...extensionSource.matchAll(/'sha256-([A-Za-z0-9+/]{43}=)'/g)];
if (extensionHashes.length !== 1) {
	throw new Error('Expected a single CSP hash in the extension host document');
}
const extensionHash = extensionHashes[0][1];
const assets = await loadAssets(true);
const sandbox = runnerDocument(app.origin, workerSource());

const output = resolve(outputPath);
await mkdir(output);

// Inventory paths are POSIX relative names. The release manifest stays outside both public roots.
const files: Record<string, { bytes: number; sha256: string }> = {};
async function record(name: string, bytes: Buffer | string) {
	const size = Buffer.byteLength(bytes);
	if (size >= assetCeiling) {
		throw new Error(`Asset reaches the 25 MiB ceiling: ${name}`);
	}
	files[name] = { bytes: size, sha256: digest(bytes) };
	await writeFile(join(output, name), bytes, { flag: 'wx' });
}

async function copyDirectory(relative: string) {
	await mkdir(join(output, 'app', relative));
	const entries = await readdir(join(packageRoot, relative), { withFileTypes: true });
	for (const entry of entries.sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0)) {
		if (entry.name.startsWith('.') || /\.(?:map|[cm]?tsbuildinfo)$/i.test(entry.name)) {
			continue;
		}
		if (/\.(?:key|pfx|p12|pem|log)$/i.test(entry.name)) {
			throw new Error(`Unexpected file in web build: ${relative}/${entry.name}`);
		}
		const name = `${relative}/${entry.name}`;
		if (entry.isDirectory()) {
			await copyDirectory(name);
		} else if (entry.isFile()) {
			await record(`app/${name}`, await readFile(join(packageRoot, name)));
		} else {
			throw new Error(`Unexpected file type in web build: ${name}`);
		}
	}
}

await mkdir(join(output, 'app'));
await mkdir(join(output, 'runner'));
for (const dir of ['out', 'extensions', 'node_modules']) {
	await copyDirectory(dir);
}
for (const name of ['favicon.ico', 'code-192.png', 'code-512.png']) {
	await record(`app/${name}`, await readFile(join(packageRoot, name)));
}

const runtimePath = 'app/tmc-python/314.0.8';
await mkdir(join(output, runtimePath), { recursive: true });
for (const [name, bytes] of assets) {
	await record(`${runtimePath}/${name}`, bytes);
}
for (const name of ['LICENSE.txt', 'ThirdPartyNotices.txt']) {
	await record(`app/${name}`, await readFile(join(repo, name)));
}
await record('app/PythonNotices.md', await readFile(join(repo, 'docs/techmecoding/web-scientific-python.md')));
await mkdir(join(output, 'app/notices'));
await record('app/notices/KaTeX.txt', await readFile(join(repo, 'node_modules/katex/LICENSE')));
for (const name of ['Pyodide.txt', 'CPython.txt']) {
	await record(`app/notices/${name}`, await readFile(join(import.meta.dirname, 'notices', name)));
}

await record('app/index.html', `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>TechMeCoding</title>
	<link rel="icon" href="/favicon.ico">
	<link rel="stylesheet" href="/${main.replace(/\.js$/, '.css')}">
</head>
<body>
	<noscript>TechMeCoding needs JavaScript to open the editor.</noscript>
	<script src="/out/nls.messages.js"></script>
	<script type="module" src="/start.js"></script>
</body>
</html>
`);
const hostOptions = {
	...(runner ? { tmcPython: { appOrigin: app.origin, runnerOrigin: runner.origin } } : {}),
	...(mockAI ? { tmcLessonAI: 'mock' } : {}),
};
await record('app/start.js', `globalThis._VSCODE_FILE_ROOT = new URL('/out/', location.origin).href;
const { create } = await import('/${main}');
create(document.body, {
	productConfiguration: { enableTelemetry: false, enableExperiments: false },
	configurationDefaults: { 'chat.disableAIFeatures': true },
	...${JSON.stringify(hostOptions)},
});
`);
await record('app/404.html', '<!doctype html><html lang="en"><meta charset="utf-8"><title>File unavailable</title><p>File unavailable.</p></html>\n');
const appHeaders = headerFile({
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Embedder-Policy': 'require-corp',
	'Cross-Origin-Resource-Policy': 'same-origin',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'no-referrer',
	'Cache-Control': 'no-cache',
	'Content-Security-Policy': [
		'default-src \'none\'',
		`script-src 'self' blob: 'wasm-unsafe-eval' 'sha256-${extensionHash}'`,
		'style-src \'self\' \'unsafe-inline\'',
		'img-src \'self\' data: blob:',
		'font-src \'self\' data: blob:',
		'media-src \'self\' blob:',
		'worker-src \'self\' blob:',
		`frame-src 'self'${runner ? ` ${runner.origin}` : ''}`,
		'connect-src \'self\'',
		'frame-ancestors \'self\'',
		'base-uri \'none\'',
		'form-action \'none\'',
	].join('; '),
});
// The workbench entry points enforce Trusted Types. The upstream extension host document
// has its own hash-pinned bootstrap and worker policy, independent of the Python runner.
const trustedTypes = { 'Content-Security-Policy': 'require-trusted-types-for \'script\'' };
await record('app/_headers', [appHeaders, headerFile(trustedTypes, '/'), headerFile(trustedTypes, '/index.html')].join('\n'));
await record('runner/index.html', sandbox.body);
await record('runner/_headers', headerFile({ ...sandbox.headers, 'Cache-Control': 'no-cache' }));
await record('runner/404.html', '<!doctype html><html lang="en"><meta charset="utf-8"><title>File unavailable</title><p>File unavailable.</p></html>\n');

const lockfiles = Object.fromEntries(await Promise.all(['pnpm-lock.yaml', 'build/pnpm-lock.yaml', 'remote/pnpm-lock.yaml'].map(async name =>
	[name, digest(await readFile(join(repo, name)))])));
await writeFile(join(output, 'release.json'), JSON.stringify({
	schema: 1,
	version: product.version,
	revision,
	tree: git('rev-parse', 'HEAD^{tree}'),
	workbenchRevision,
	workbenchTree: git('rev-parse', `${workbenchRevision}^{tree}`),
	buildDate,
	node: process.version,
	lockfiles,
	origins: { app: app.origin, runner: runner?.origin ?? null },
	mockAI,
	files,
}, null, 2) + '\n', { flag: 'wx' });
console.log(`Staged ${Object.keys(files).length} files for ${revision}`);
