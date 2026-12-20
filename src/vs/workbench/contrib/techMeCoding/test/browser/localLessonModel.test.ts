/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';
import { DeferredPromise } from '../../../../../base/common/async.js';
import { CancellationToken, CancellationTokenSource } from '../../../../../base/common/cancellation.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import type { ILanguageModelChatResponse } from '../../../chat/common/languageModels.js';
import { lessonSelectionLimit, prepareTutorRequest, requestLocalLessonText, tutorReplyLimit } from '../../browser/localLessonModel.js';

suite('TMC local lesson model', () => {
	const disposables = ensureNoDisposablesAreLeakedInTestSuite();

	function request() {
		return prepareTutorRequest('Why did the score change?', 'Track a score', 'Add a point', 'Read one line.')!;
	}

	function reply(value: string): ILanguageModelChatResponse {
		return {
			stream: (async function* () { yield { type: 'text', value } as const; })(),
			result: Promise.resolve(),
		};
	}

	test('previews only the bounded approved fields and exact bytes', () => {
		const prepared = request();
		assert.ok(Object.isFrozen(prepared));
		assert.deepStrictEqual(JSON.parse(prepared.payload), {
			destination: 'local-mock', task: 'tutor', question: 'Why did the score change?',
			objective: 'Track a score', stepTitle: 'Add a point', instructions: 'Read one line.',
		});
		assert.strictEqual(prepared.bytes, new TextEncoder().encode(prepared.payload).length);
		const direction = prepareTutorRequest('What?', 'Objective', 'Step', 'Read \u202e these characters')!;
		assert.ok(direction.payload.includes('\\u202e'));
		assert.strictEqual(JSON.parse(direction.payload).instructions, 'Read \u202e these characters');
		const long = prepareTutorRequest('What?', 'Objective', 'Step', 'Instructions', 'a'.repeat(lessonSelectionLimit - 1) + '🐍')!;
		assert.strictEqual(JSON.parse(long.payload).excerpt.length, lessonSelectionLimit - 1);
		assert.strictEqual(long.selectionShortened, true);
		assert.strictEqual(prepareTutorRequest(' ', 'Objective', 'Step', 'Instructions'), undefined);
		assert.strictEqual(prepareTutorRequest('🐍'.repeat(501), 'Objective', 'Step', 'Instructions'), undefined);
		assert.strictEqual(prepareTutorRequest('What?', 'Objective', 'Step', 'Instructions', '\u0000'.repeat(4000)), undefined);
	});

	test('sends exactly the previewed request once after consent', async () => {
		const prepared = request();
		const sent: string[] = [];
		let consented = false;
		const result = await requestLocalLessonText(prepared, {
			confirm: async preview => {
				assert.strictEqual(preview, prepared);
				consented = true;
				return true;
			},
			send: async payload => {
				assert.ok(consented);
				sent.push(payload);
				return reply('<literal response>');
			},
			replyLimit: tutorReplyLimit,
		}, CancellationToken.None);
		assert.deepStrictEqual(sent, [prepared.payload]);
		assert.strictEqual(result, '<literal response>');
	});

	test('decline and stale preview make zero calls', async () => {
		const token = disposables.add(new CancellationTokenSource());
		const send = async () => assert.fail('A request was sent without current consent');
		assert.strictEqual(await requestLocalLessonText(request(), {
			confirm: async () => false, send, replyLimit: tutorReplyLimit,
		}, token.token), undefined);
		assert.strictEqual(await requestLocalLessonText(request(), {
			confirm: async () => { token.cancel(); return true; }, send, replyLimit: tutorReplyLimit,
		}, token.token), undefined);
	});

	test('discards oversized replies, failed completion and rate limit failures', async () => {
		const prepare = { confirm: async () => true, replyLimit: tutorReplyLimit };
		await assert.rejects(requestLocalLessonText(request(), {
			...prepare, send: async () => reply('🐍'.repeat(tutorReplyLimit / 4 + 1)),
		}, CancellationToken.None), /byte limit/);
		await assert.rejects(requestLocalLessonText(request(), {
			...prepare, send: async () => ({
				...reply('unverified text'), result: Promise.reject(new Error('partial')),
			}),
		}, CancellationToken.None), /did not complete/);
		let attempts = 0;
		await assert.rejects(requestLocalLessonText(request(), {
			...prepare, send: async () => { attempts++; throw new Error('429'); },
		}, CancellationToken.None), /429/);
		assert.strictEqual(attempts, 1);
	});

	test('cancellation and timeout discard a late reply', async () => {
		const token = disposables.add(new CancellationTokenSource());
		const late = new DeferredPromise<ILanguageModelChatResponse>();
		const sent = new DeferredPromise<void>();
		const result = requestLocalLessonText(request(), {
			confirm: async () => true, replyLimit: tutorReplyLimit,
			send: async () => { await sent.complete(); return late.p; },
		}, token.token);
		await sent.p;
		token.cancel();
		assert.strictEqual(await result, undefined);
		await late.complete(reply('late'));

		const timedOut = new DeferredPromise<ILanguageModelChatResponse>();
		assert.strictEqual(await requestLocalLessonText(request(), {
			confirm: async () => true, replyLimit: tutorReplyLimit, timeoutMs: 5,
			send: () => timedOut.p,
		}, CancellationToken.None), undefined);
		await timedOut.complete(reply('late'));
	});
});
