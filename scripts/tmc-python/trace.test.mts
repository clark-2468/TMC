/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, type Page } from '@playwright/test';
import { createPythonReceiver } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';
import { createTraceReceiver, traceSourceFits, type TraceEvent } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonTraceProtocol.ts';
import { pythonTraceScript } from '../../src/vs/workbench/contrib/techMeCoding/browser/pythonTrace.ts';
import { loadAssets, manifest } from './assets.mts';
import type { exercise } from './client.mts';
import { fixtures } from './fixtures.mts';
import { sites } from './server.mts';
import { traceRecorder } from './traceRecorder.mts';
import { workerSource } from './worker.mts';

function checkProtocol() {
	assert.ok(traceSourceFits('🐍'.repeat(20000)));
	assert.ok(!traceSourceFits('a'.repeat(20001)));
	assert.ok(!traceSourceFits('🐍'.repeat(20001)));
	const ready = { version: 1, run: 'test', sequence: 0, type: 'ready', text: '' };
	const event: TraceEvent = ['line', [[1, 0, 2, '<module>']], [['global', 'n', '1', true, null]], false, false, true, null];
	const batch = { ...ready, version: 3, sequence: 1, type: 'trace', text: JSON.stringify([0, [event]]) };
	for (const bad of [
		{ ...batch, run: 'old' },
		{ ...batch, sequence: 9 },
		{ ...batch, extra: true },
		{ ...batch, type: 'stdout' },
		{ ...batch, text: 'x'.repeat(16385) },
		{ ...batch, text: '🐍'.repeat(5000) },
		{ ...batch, text: JSON.stringify([0, Array(17).fill(event)]) },
		{ ...batch, text: JSON.stringify([0, [['line', [[1, 1, 2, 'other']], [], false, false, false, null]]]) },
		{ ...batch, text: JSON.stringify([0, [['line', [[1, 0, 99, 'no line']], [], false, false, false, null]]]) },
		{ ...batch, text: JSON.stringify([0, [['line', [[1, 0, 1, 'name']], [event[2][0], event[2][0]], false, false, false, null]]]) },
		{ ...batch, text: JSON.stringify([0, [['line', [[1, 0, 1, 'name']], [['global', 'n', 'x'.repeat(101), false, null]], false, false, false, null]]]) },
	]) {
		const receive = createPythonReceiver('test', createTraceReceiver([3], () => assert.fail('Unexpected observation'), () => {}));
		receive(ready);
		assert.throws(() => receive(bad));
	}
	const ordinary = createPythonReceiver('test');
	ordinary(ready);
	assert.throws(() => ordinary(batch));
	const receive = createPythonReceiver('test', createTraceReceiver([3], () => {}, () => {}));
	assert.throws(() => receive({ ...batch, sequence: 0 }));
	receive(ready);
	receive(batch);
	assert.throws(() => receive({ ...batch, sequence: 2 }), /sequence/);
	assert.throws(() => receive({ ...ready, sequence: 2, type: 'done' }), /Missing trace completion/);
	receive({ ...batch, sequence: 2, type: 'trace-end', text: 'complete' });
	assert.throws(() => receive({ ...batch, sequence: 3 }));
	receive({ ...ready, sequence: 3, type: 'done' });
	assert.throws(() => receive({ ...batch, sequence: 4 }));
}

function compareNative(executable: string, events: TraceEvent[], output: string) {
	assert.equal(spawnSync(executable, ['--version'], { encoding: 'utf8' }).stdout.trim(), 'Python 3.14.2');
	const source = JSON.stringify(fixtures.trace);
	const driver = `${traceRecorder}
captured = []
code = compile(${source}, "lesson.py", "exec")
finish = begin_trace(single_codes(code), lambda event: captured.append(json.loads(event)) or True)
try:
    exec(code, {"__name__": "__main__", "__file__": "lesson.py"})
finally:
    end = finish()
print(json.dumps([end, captured]), file=sys.stderr)
`;
	const native = spawnSync(executable, ['-I', '-'], { input: driver, encoding: 'utf8' });
	assert.equal(native.status, 0, native.stderr);
	assert.equal(native.stdout, output);
	assert.deepEqual(JSON.parse(native.stderr), ['complete', events]);
	const folder = mkdtempSync(join(tmpdir(), 'tmc-desktop-trace-'));
	try {
		const script = join(folder, 'lesson.py');
		const record = join(folder, 'record.json');
		writeFileSync(script, fixtures.trace);
		const desktop = spawnSync(executable, ['-I', '-c', pythonTraceScript, script, record], { encoding: 'utf8' });
		assert.equal(desktop.status, 0, desktop.stderr);
		assert.equal(desktop.stdout, output);
		const { frames } = JSON.parse(readFileSync(record, 'utf8'));
		const projection = events.map(([kind, [frame]]) => [kind === 'yield' || kind === 'unwind' ? 'return' : kind, frame[2]]);
		assert.deepEqual(frames.map((frame: { event: string; line: number }) => [frame.event, frame.line]), projection);
		console.log('CPython 3.14.2 exact observation parity and desktop event/line parity');
	} finally {
		rmSync(folder, { recursive: true });
	}
}

checkProtocol();
const server = await sites(await loadAssets(), workerSource(fixtures));
try {
	const browser = await chromium.launch({ executablePath: process.env.TMC_CHROMIUM });
	try {
		const page = await browser.newPage();
		const errors: string[] = [];
		page.on('pageerror', error => errors.push(error.name));
		await page.goto(server.origin);
		const run = async (fixture: keyof typeof fixtures, trace = true, stop = false, timeout?: number, target: Page = page, sample?: { cache: string; number: number }) => {
			const result = await target.evaluate(options => (window as unknown as { exercise: typeof exercise }).exercise(options),
				{ fixture, manifest, runtime: server.runtime, lines: trace ? fixtures[fixture].split('\n').length : undefined, stop, timeout });
			assert.ok(result.termination >= 0, 'Missing termination acknowledgement');
			console.log(fixture, trace ? 'recorded' : 'ordinary', result.status, JSON.stringify({
				sample, startupMs: result.startup, totalMs: result.elapsed, firstEventMs: result.firstEvent, firstOutputMs: result.firstOutput,
				terminationMs: result.termination, ticks: result.ticks,
				batches: result.trace.length, events: result.trace.reduce((sum, batch) => sum + batch.events.length, 0),
				traceWireBytes: result.traceWireBytes, largestBatch: result.largestBatch, traceBytes: Buffer.byteLength(JSON.stringify(result.trace)),
			}));
			return result;
		};
		const ordinary = await run('trace', false);
		const recorded = await run('trace');
		assert.equal(recorded.status, 'done', recorded.stderr);
		assert.equal(recorded.stdout, '3\n');
		assert.deepEqual([recorded.stdout, recorded.stderr], [ordinary.stdout, ordinary.stderr]);
		assert.equal(recorded.traceEnd, 'complete');
		const events = recorded.trace.flatMap(batch => batch.events);
		const global = (line: number, name: string) => events.find(event => event[0] === 'line' && event[1][0][2] === line)?.[2]
			.find(binding => binding[0] === 'global' && binding[1] === name);
		assert.equal(global(3, 'score')?.[2], '1');
		assert.equal(global(4, 'score')?.[2], '3');
		assert.equal(global(7, 'shared')?.[4], global(7, 'alias')?.[4]);
		assert.notEqual(global(7, 'shared')?.[4], global(7, 'copy')?.[4]);
		assert.equal(global(8, 'copy'), undefined);
		const recursion = events.filter(event => event[0] === 'call' && event[1][0][3] === 'recurse');
		assert.equal(new Set(recursion.map(event => event[1][0][0])).size, 3);
		assert.deepEqual(recursion.map(event => event[2].find(binding => binding[0] === 'local' && binding[1] === 'n')?.[2]), ['2', '1', '0']);
		assert.ok(events.some(event => event[0] === 'exception' && event[1].length === 4 && event[6] === 'ValueError'));
		assert.ok(events.some(event => event[0] === 'yield' && event[6] === '3'));
		assert.ok(events.some(event => event[0] === 'return' && event[1][0][3] === 'generate' && event[6] === '9'));
		assert.equal(events.at(-1)?.[1][0][3], '<module>');
		assert.ok(recorded.trace.some(batch => batch.output === 2));
		if (process.env.TMC_CPYTHON) {
			compareNative(process.env.TMC_CPYTHON, events, recorded.stdout);
		} else {
			console.log('Native CPython comparison requires TMC_CPYTHON');
		}
		assert.equal((await run('traceObjects')).stdout, 'inspected\n');
		const exceptionType = await run('traceExceptionType');
		assert.equal(exceptionType.status, 'done', exceptionType.stderr);
		assert.ok(exceptionType.trace.some(batch => batch.events.some(event => event[0] === 'exception' && event[6] === 'Failure')));
		const input = await run('input');
		assert.equal(input.stdout, 'Name? café 🐍 ✓\n');
		assert.equal(input.traceEnd, 'complete');
		assert.equal((await run('input', true, true)).status, 'stopped');
		const spin = await run('spin', true, false, 300);
		assert.equal(spin.status, 'timeout');
		assert.ok(spin.ticks >= 2);
		assert.equal(spin.traceEnd, 'limit');
		assert.equal(spin.trace.flatMap(batch => batch.events).length, 200);
		assert.equal((await run('trace')).stdout, recorded.stdout);
		assert.deepEqual(server.blocked, []);
		assert.deepEqual(errors, []);
		if (process.argv.includes('--measure')) {
			const checkSample = async (measured: Page, trace: boolean, cache: string, sample: number) => {
				const result = await run('trace', trace, false, undefined, measured, { cache, number: sample });
				assert.equal(result.stdout, '3\n');
				assert.equal(result.status, 'done');
			};
			for (let sample = 1; sample <= 20; sample++) {
				for (const trace of sample % 2 ? [false, true] : [true, false]) {
					const context = await browser.newContext();
					try {
						const measured = await context.newPage();
						await measured.goto(server.origin);
						await checkSample(measured, trace, 'fresh context', sample);
					} finally {
						await context.close();
					}
				}
			}
			const profile = await browser.newContext();
			try {
				const measured = await profile.newPage();
				const cdp = await profile.newCDPSession(measured);
				await measured.goto(server.origin);
				await cdp.send('HeapProfiler.collectGarbage');
				const before = (await cdp.send('Runtime.getHeapUsage')).usedSize;
				const cold = await run('trace', true, false, undefined, measured);
				assert.equal(cold.status, 'done');
				for (let sample = 1; sample <= 20; sample++) {
					for (const trace of sample % 2 ? [false, true] : [true, false]) {
						await checkSample(measured, trace, 'reused context', sample);
					}
				}
				await cdp.send('HeapProfiler.collectGarbage');
				const after = (await cdp.send('Runtime.getHeapUsage')).usedSize;
				await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
				assert.equal((await run('trace', true, false, undefined, measured)).status, 'done');
				console.log('Application JavaScript heap after collection, bytes', before, after);
			} finally {
				await profile.close();
			}
		}
		assert.deepEqual(server.blocked, []);
	} finally {
		await browser.close();
	}
} finally {
	server.close();
}
