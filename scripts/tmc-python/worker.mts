/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import type { RuntimeProject, RuntimeTree } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { projectTraceSources } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonTraceProtocol.ts';
import { traceRecorder } from './traceRecorder.mts';

function traceTransport(send: (type: string, text: string) => void) {
	let pending: string[] = [];
	let pendingBytes = 0;
	let totalBytes = 0;
	let count = 0;
	let ended = false;
	const encoder = new TextEncoder();
	function flush() {
		if (!pending.length) {
			return;
		}
		const batch = '[' + (count - pending.length) + ',[' + pending.join(',') + ']]';
		totalBytes += encoder.encode(batch).length;
		pending = [];
		pendingBytes = 0;
		send('trace', batch);
	}
	return {
		flush,
		emit(event: unknown) {
			if (ended || typeof event !== 'string' || event.length > 16376 || count >= 200) {
				return false;
			}
			const bytes = encoder.encode(event).length;
			// Eight bytes cover framing and a three-digit event index.
			if (bytes + 8 > 16384) {
				return false;
			}
			if (pending.length === 16 || pendingBytes + bytes + 8 > 16384) {
				flush();
			}
			if (totalBytes + pendingBytes + bytes + 8 > 524288) {
				return false;
			}
			count++;
			pending.push(event);
			pendingBytes += bytes + 1;
			if (count === 1 || pending.length === 16) {
				flush();
			}
			return true;
		},
		end(reason: string) {
			if (!ended) {
				ended = true;
				flush();
				send('trace-end', reason);
			}
		}
	};
}

interface FileSystem {
	mkdir(path: string): void;
	chdir(path: string): void;
	readdir(path: string): string[];
	lstat(path: string): { mode: number; size: number };
	isDir(mode: number): boolean;
	isFile(mode: number): boolean;
	readFile(path: string): Uint8Array;
	writeFile(path: string, data: Uint8Array): void;
}

function mountProject(fs: FileSystem, request: RuntimeProject) {
	const check = (path: string) => {
		if (typeof path !== 'string' || path.length > 512 || path.includes('\\') || path.includes('\0') || path.split('/').some(part => !part || part === '.' || part === '..')) {
			throw new Error('Invalid project path');
		}
	};
	if (typeof request.revision !== 'string' || !/^[a-f0-9]{64}$/.test(request.revision) ||
		!Array.isArray(request.directories) || !Array.isArray(request.files) || request.directories.length + request.files.length > 1024) {
		throw new Error('Invalid project');
	}
	check(request.entry);
	fs.mkdir('/project');
	let total = 0;
	for (const path of request.directories) {
		check(path);
		fs.mkdir('/project/' + path);
	}
	for (const [path, bytes] of request.files) {
		check(path);
		if (!(bytes instanceof Uint8Array) || (total += bytes.length) > 16777216) {
			throw new Error('Invalid project data');
		}
		fs.writeFile('/project/' + path, bytes);
	}
	fs.chdir('/project');
	const source = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFile('/project/' + request.entry));
	if (!request.entry.endsWith('.py') || source.length > 65536) {
		throw new Error('Expected a UTF-8 Python entry of at most 65,536 characters');
	}
	return source;
}

function collectProject(fs: FileSystem): RuntimeTree {
	const tree: RuntimeTree = { files: [], directories: [] };
	let total = 0;
	function visit(path: string, depth: number) {
		const absolute = path ? '/project/' + path : '/project';
		const { mode, size } = fs.lstat(absolute);
		if (depth > 32 || path.length > 512 || tree.files.length + tree.directories.length >= 1024) {
			throw new Error('Project limit exceeded');
		}
		if (fs.isDir(mode)) {
			if (path) {
				tree.directories.push(path);
			}
			for (const child of fs.readdir(absolute)) {
				if (child !== '.' && child !== '..') {
					visit(path ? path + '/' + child : child, depth + 1);
				}
			}
		} else if (path && fs.isFile(mode) && (total += size) <= 16777216) {
			tree.files.push([path, new Uint8Array(fs.readFile(absolute))]);
		} else {
			throw new Error('Unsupported project entry or size');
		}
	}
	visit('', 0);
	return tree;
}

declare const trustedTypes: { createPolicy(name: string, rules: object): unknown };

async function probe(app: string, runtime: string) {
	async function denied(action: () => unknown) {
		try {
			await action();
			return false;
		} catch {
			return true;
		}
	}
	const destination = app + '/blocked';
	return {
		origin: self.origin,
		isolated: self.crossOriginIsolated,
		shared: typeof SharedArrayBuffer !== 'undefined',
		network: await denied(() => fetch(destination, { mode: 'no-cors', credentials: 'include' })),
		runner: await denied(() => fetch(runtime + '/blocked', { mode: 'no-cors' })),
		asset: await denied(() => fetch(app + '/pyodide.mjs?probe')),
		redirect: await denied(() => fetch(app + '/redirect', { mode: 'no-cors' })),
		scripts: await denied(async () => (self as unknown as { importScripts(url: string): void }).importScripts(destination)),
		module: await denied(() => import(destination)),
		socket: await denied(() => new Promise<void>((resolve, reject) => {
			const socket = new WebSocket(destination.replace('http:', 'ws:'));
			socket.onopen = () => { socket.close(); resolve(); };
			socket.onerror = reject;
		})),
		indexedDB: await denied(() => indexedDB.open('tmc-isolation-probe')),
		cache: await denied(() => caches.keys()),
		files: await denied(() => navigator.storage.getDirectory()),
		dom: !('document' in self || 'localStorage' in self || 'cookieStore' in self),
		duplicate: await denied(async () => trustedTypes.createPolicy('bootstrap', {})),
		nested: await denied(() => new Promise<void>((resolve, reject) => {
			const url = URL.createObjectURL(new Blob(['postMessage(1)'], { type: 'text/javascript' }));
			const child = new Worker(url);
			child.onmessage = () => { child.terminate(); resolve(); };
			child.onerror = reject;
		}))
	};
}

// Run in an opaque worker. The network tests exercise native APIs after the loader is gone.
export function start(fixtures?: Record<string, string>, recorder?: string) {
	// Reserve the only allowed Trusted Types policy name before running any Python.
	trustedTypes.createPolicy('bootstrap', {});
	self.onmessage = event => {
		const [port] = event.ports;
		port.onmessage = async event => {
			const { run, fixture, assets, app, runtime, trace } = event.data;
			if (typeof run !== 'string' || !assets || event.ports.length || (!fixtures && (fixture !== 'prepare' || Object.keys(event.data).length !== 3))) {
				port.close();
				return;
			}
			let sequence = 0;
			let messageCount = 0;
			const openRecording = () => traceTransport((type, text) => {
				port.postMessage({ version: 3, run, sequence: sequence++, type, text });
			});
			let recording = fixtures && recorder && trace === true ? openRecording() : undefined;
			function send(type: string, text = '') {
				recording?.flush();
				messageCount++;
				port.postMessage({ version: 1, run, sequence: sequence++, type, text });
			}
			port.onmessage = null;
			if (fixture === 'malformed') {
				port.postMessage({ type: 'ready' });
				return;
			}

			const base = 'https://runtime.invalid/';
			const nativeFetch = self.fetch;
			const lock = JSON.parse(new TextDecoder().decode(assets['pyodide-lock.json']));
			const packages: string[] = [];
			for (const name of Object.keys(assets)) {
				if (!name.endsWith('.whl')) {
					continue;
				}
				const [distribution, version] = name.split('-');
				const key = distribution.replaceAll('_', '-');
				if (key === 'openpyxl' || key === 'et-xmlfile') {
					lock.packages[key] = {
						name: key, version, file_name: name, package_type: 'package', install_dir: 'site',
						imports: [distribution], depends: key === 'openpyxl' ? ['et-xmlfile'] : [],
						sha256: key === 'openpyxl' ? '5282c12b107bffeef825f4617dc029afaf41d0ea60823bbb665ef3079dc79de2' : '7a91720bc756843502c3b7504c77b8fe44217c85c537d85037f0f536151b2caa'
					};
				}
				if (key === 'pillow') {
					// Official Pyodide recipes 314-20261209, same ABI, replacing the vulnerable bundled pin.
					lock.packages.pillow = {
						...lock.packages.pillow, version: '13.0.0',
						file_name: 'pillow-13.0.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl',
						sha256: '1db12e46ff0c7df27a97621f7064a111ae15af3831e8a838f75b9c161bbb1443'
					};
				}
				if (lock.packages[key]?.file_name !== name) {
					throw new Error('Unknown wheel');
				}
				packages.push(key);
			}
			const moduleUrl = (name: string) => URL.createObjectURL(new Blob([assets[name]], { type: 'text/javascript' }));
			const loader = moduleUrl('pyodide.mjs');
			const glue = moduleUrl('pyodide.asm.mjs');
			async function initialise() {
				const { loadPyodide } = await import(loader);
				const { default: createPyodideModule } = await import(glue);
				// Only verified, in-memory assets during bootstrap. Restore native fetch before any learner code.
				self.fetch = async input => {
					if (String(input) === base + 'pyodide.asm.wasm') {
						return new Response(assets['pyodide.asm.wasm'], { headers: { 'Content-Type': 'application/wasm' } });
					}
					if (String(input) === base + 'python_stdlib.zip') {
						return new Response(assets['python_stdlib.zip']);
					}
					const wheel = String(input).slice(base.length);
					if (String(input) === base + wheel && wheel.endsWith('.whl') && Object.hasOwn(assets, wheel)) {
						return new Response(assets[wheel]);
					}
					throw new Error('Unexpected bootstrap request');
				};
				try {
					const instance = await loadPyodide({
						indexURL: base, packageBaseUrl: base, createPyodideModule,
						lockFileContents: lock,
						jsglobals: Object.create(null)
					});
					if (packages.length) {
						await instance.loadPackage(packages, { messageCallback: () => {}, errorCallback: () => { throw new Error('Wheel installation failed'); } });
						if (packages.some(name => !Object.hasOwn(instance.loadedPackages, lock.packages[name].name))) {
							throw new Error('Incomplete Python package set');
						}
					}
					return instance;
				} finally {
					self.fetch = nativeFetch;
					URL.revokeObjectURL(loader);
					URL.revokeObjectURL(glue);
				}
			}
			let budget = 65536;
			function stream(type: string) {
				const decoder = new TextDecoder();
				return { write(data: Uint8Array) {
					for (let i = 0; i < data.length; i += 1024) {
						const chunk = data.subarray(i, i + 1024);
						budget -= chunk.length;
						if (budget < 0 || messageCount >= 1000) {
							send('limit');
							port.close();
							return data.length;
						}
						send(type, decoder.decode(chunk, { stream: true }));
					}
					return data.length;
				} };
			}
			try {
				const python = await initialise();
				python.setStdout(stream('stdout'));
				python.setStderr(stream('stderr'));
				// Keep console helpers out of __main__. Learners can rebind names such as sys and ask.
				const consoleGlobals = python.runPython('dict()');
				const figures: Uint8Array[] = [];
				const capture = packages.includes('matplotlib');
				if (capture) {
					consoleGlobals.set('emit_png', (data: { toJs(): Uint8Array }) => {
						if (figures.length >= 4) {
							throw new Error('Figure limit');
						}
						const bytes = data.toJs();
						if (!(bytes instanceof Uint8Array) || bytes.byteLength > 1048576) {
							throw new Error('PNG limit');
						}
						figures.push(new Uint8Array(bytes));
					});
					python.runPython(`import io, matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
def publish(*args, **kwargs):
    for number in plt.get_fignums():
        figure = plt.figure(number)
        w, h = figure.canvas.get_width_height()
        if w > 1600 or h > 1200:
            raise ValueError('Maximum figure dimensions are 1600 by 1200')
        buffer = io.BytesIO()
        figure.savefig(buffer, format='png', dpi=figure.dpi)
        if buffer.tell() > 1048576:
            raise ValueError('Maximum PNG size is 1 MiB')
        emit_png(buffer.getvalue())
        plt.close(figure)
plt.show = publish`, { globals: consoleGlobals });
				}
				consoleGlobals.set('ask', () => new Promise<string>((resolve, reject) => {
					port.onmessage = ({ data, ports }) => {
						port.onmessage = null;
						if (data?.run !== run || typeof data.line !== 'string' || data.line.length > 1024 || ports.length || Object.keys(data).length !== 2) {
							reject(new Error('Invalid input'));
							return;
						}
						send('resumed');
						resolve(data.line);
					};
					send('input');
				}));
				python.runPython(`import sys, io
from pyodide.ffi import run_sync
class Console(io.TextIOBase):
    def readline(self, size=-1):
        return run_sync(ask()) + "\\n"
sys.stdin = Console()`, { globals: consoleGlobals });
				if (!fixtures) {
					// Require the tested opaque, isolated context and inherited network and script restrictions.
					if (self.origin !== 'null' || !self.crossOriginIsolated || !('Suspending' in WebAssembly)) {
						throw new Error('Unsupported execution environment');
					}
					const denied = async (action: () => unknown) => {
						try {
							await action();
						} catch {
							return;
						}
						throw new Error('Missing sandbox restriction');
					};
					await denied(() => fetch('data:text/plain,tmc'));
					await denied(() => indexedDB.open('tmc-isolation-probe'));
					await denied(() => trustedTypes.createPolicy('bootstrap', {}));
					await denied(() => new Worker('data:text/javascript,'));
				}
				send('ready');
				if (fixtures && fixture === 'probe') {
					send('stdout', JSON.stringify(await probe(app, runtime)));
					send('done');
					return;
				}
				let source: string;
				let project: RuntimeProject | undefined;
				let filename = 'lesson.py';
				if (fixtures) {
					if (!Object.hasOwn(fixtures, fixture)) {
						throw new Error('Unknown fixture');
					}
					source = fixtures[fixture];
				} else {
					const request = await new Promise<RuntimeProject | { version: 3; project: RuntimeProject } | { source: string; name: string; version?: 3 }>((resolve, reject) => {
						port.onmessage = ({ data, ports }) => {
							port.onmessage = null;
							if (data?.run === run && !ports.length && data.version === 2 && Object.keys(data).length === 6) {
								resolve(data);
							} else if (data?.run === run && !ports.length && data.version === 3 && data.project?.version === 2 && Object.keys(data).length === 3) {
								resolve(data);
							} else if (data?.run !== run || ports.length || (data.version !== undefined && data.version !== 3) ||
								Object.keys(data).length !== (data.version === 3 ? 4 : 3) || typeof data.source !== 'string' ||
								data.source.length > 65536 || typeof data.name !== 'string' || !/^[a-zA-Z0-9_-]{1,96}\.py$/.test(data.name)) {
								reject(new Error('Invalid snapshot'));
							} else {
								resolve(data);
							}
						};
					});
					if (request.version === 3) {
						recording = openRecording();
					}
					if (request.version === 2 || 'project' in request) {
						project = request.version === 2 ? request : request.project;
						if (recording) {
							python.runPython(recorder!, { globals: consoleGlobals });
							consoleGlobals.set('trace_paths', JSON.stringify(projectTraceSources(project).map(file => '/project/' + file.name)));
						}
						source = mountProject(python.FS, project);
						filename = '/project/' + project.entry;
						consoleGlobals.set('scriptDir', filename.slice(0, filename.lastIndexOf('/')));
						python.runPython('sys.dont_write_bytecode = True; sys.path[:0] = [scriptDir, "/project"]', { globals: consoleGlobals });
					} else {
						source = request.source;
						filename = request.name;
					}
				}
				python.globals.set('__file__', filename);
				consoleGlobals.set('filename', filename);
				python.runPython('sys.argv = [filename]', { globals: consoleGlobals });
				if (recording) {
					const transport = recording;
					if (source.length > 40000 || Array.from(source).length > 20000) {
						throw new Error('Source exceeds recording limit');
					}
					consoleGlobals.set('trace_emit', transport.emit);
					consoleGlobals.set('trace_limit', () => transport.end('limit'));
					consoleGlobals.set('trace_source', source);
					if (!project) {
						python.runPython(recorder!, { globals: consoleGlobals });
					}
					consoleGlobals.set('trace_filename', filename);
					consoleGlobals.set('trace_project', !!project);
					// Standard script compilation avoids Pyodide's interactive
					// last-expression wrapper and keeps bootstrap names out of the trace.
					python.runPython(`trace_module = types.ModuleType("__main__")
trace_module.__file__ = trace_filename
sys.modules["__main__"] = trace_module
trace_code = compile(trace_source, trace_filename, "exec", dont_inherit=True)
trace_locator = project_codes(json.loads(trace_paths), trace_code, trace_filename) if trace_project else single_codes(trace_code)
trace_finish = begin_trace(trace_locator, trace_emit, trace_limit, trace_project)`, { globals: consoleGlobals });
					try {
						await python.runPythonAsync('exec(trace_code, trace_module.__dict__)', { globals: consoleGlobals });
					} finally {
						transport.end(python.runPython('trace_finish()', { globals: consoleGlobals }));
					}
				} else {
					await python.runPythonAsync(source, { filename });
				}
				python.runPython('sys.stdout.flush(); sys.stderr.flush()', { globals: consoleGlobals });
				if (project) {
					if (capture) {
						python.runPython('publish()', { globals: consoleGlobals });
					}
					if (recording) {
						port.postMessage({ version: 3, run, sequence: sequence++, type: 'figures', figures });
					} else {
						const tree = collectProject(python.FS);
						port.postMessage({ version: 2, run, sequence: sequence++, type: 'result', revision: project.revision, tree, figures });
					}
				} else {
					send('done');
				}
			} catch (error) {
				send('stderr', String(error).slice(-1024));
				send('error');
			}
		};
	};
}

export function workerSource(fixtures?: Record<string, string>) {
	return `${fixtures ? probe : ''}\n${projectTraceSources}\n${traceTransport}\n${mountProject}\n${collectProject}\n(${start})(${JSON.stringify(fixtures)}, ${JSON.stringify(traceRecorder)})`;
}
