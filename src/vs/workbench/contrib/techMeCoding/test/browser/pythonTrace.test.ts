/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { createTraceReceiver, type TraceBinding, type TraceEvent } from '../../browser/pythonTraceProtocol.js';
import { TraceTimeline } from '../../browser/pythonTraceTimeline.js';

const binding = (name: string, value: string, complete = true): TraceBinding => ['local', name, value, complete, null];
const observation = (invocation: number, line: number, bindings: TraceBinding[], partial = false): TraceEvent =>
	['line', [[invocation, 0, line, 'example']], bindings, partial, false, false, null];

suite('TMC Python recording', () => {
	ensureNoDisposablesAreLeakedInTestSuite();

	test('reconstructs the same scopes and output after reverse and out-of-order seeking', () => {
		const timeline = new TraceTimeline();
		const data = [
			observation(1, 1, [binding('n', '1'), binding('items', '<container>', false)]),
			observation(2, 1, [binding('n', '99')]),
			observation(1, 2, [binding('n', '2'), binding('items', '<container>', false)]),
			observation(1, 3, [], true),
			observation(1, 4, [binding('items', '<container>', false)])
		];
		timeline.add({ events: data.slice(0, 2), output: 0 });
		timeline.output('stdout', 'one');
		timeline.add({ events: data.slice(2, 3), output: 3 });
		timeline.output('stderr', 'two');
		timeline.add({ events: data.slice(3), output: 6 });
		assert.strictEqual(timeline.index, 4);
		const read = (index: number) => {
			timeline.seek(index);
			return [timeline.current?.event, timeline.bindings('local'), timeline.outputAt(timeline.current!.output)];
		};
		const expected = data.map((_, index) => read(index));
		for (const index of [4, 3, 2, 1, 0, 2, 4, 0, 1, 3]) {
			assert.deepStrictEqual(read(index), expected[index]);
		}
		timeline.seek(1);
		assert.strictEqual(timeline.bindings('local')[0].change, undefined);
		timeline.seek(2);
		assert.deepStrictEqual(timeline.bindings('local').map(row => row.change), ['changed', 'unknown']);
		timeline.seek(3);
		assert.deepStrictEqual(timeline.bindings('local'), []);
		assert.deepStrictEqual(timeline.outputAt(4), [{ stream: 'stdout', text: 'one' }, { stream: 'stderr', text: 't' }]);
		timeline.follow();
		assert.strictEqual(timeline.index, 4);
	});

	test('rejects batches outside source, size and count budgets without partial delivery', () => {
		let accepted = 0;
		const receiver = createTraceReceiver([1], batch => { accepted += batch.events.length; }, () => {});
		const valid = observation(1, 1, []);
		assert.throws(() => receiver.receive('trace', JSON.stringify([0, [valid, observation(1, 2, [])]]), 0));
		assert.strictEqual(accepted, 0);
		for (let i = 0; i < 200; i += 10) {
			receiver.receive('trace', JSON.stringify([i, Array(10).fill(valid)]), 0);
		}
		assert.throws(() => receiver.receive('trace', JSON.stringify([200, [valid]]), 0));
		receiver.receive('trace-end', 'limit', 0);
		assert.throws(() => receiver.receive('trace-end', 'complete', 0));
		assert.strictEqual(accepted, 200);
	});
});
