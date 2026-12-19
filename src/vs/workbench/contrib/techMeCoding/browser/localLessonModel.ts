/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { raceCancellation } from '../../../../base/common/async.js';
import { CancellationToken, CancellationTokenSource } from '../../../../base/common/cancellation.js';
import type { ILanguageModelChatResponse } from '../../chat/common/languageModels.js';

export const lessonQuestionLimit = 1000;
export const lessonSelectionLimit = 4000;
export const lessonRequestLimit = 16 * 1024;
export const tutorReplyLimit = 8 * 1024;
const encoder = new TextEncoder();

export interface LocalLessonRequest {
	readonly payload: string;
	readonly bytes: number;
	readonly selectionShortened: boolean;
}

export function prepareTutorRequest(question: string, objective: string, stepTitle: string, instructions: string, selection?: string): LocalLessonRequest | undefined {
	question = question.trim();
	if (!question || question.length > lessonQuestionLimit) {
		return undefined;
	}
	const excerpt = selection && selection.length > lessonSelectionLimit
		? selection.slice(0, lessonSelectionLimit).replace(/[\uD800-\uDBFF]$/, '')
		: selection;
	const payload = JSON.stringify({ destination: 'local-mock', task: 'tutor', question, objective, stepTitle, instructions, excerpt: excerpt || undefined })
		.replace(/\p{Bidi_Control}/gu, char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
	const bytes = encoder.encode(payload).byteLength;
	return bytes <= lessonRequestLimit ? Object.freeze({ payload, bytes, selectionShortened: excerpt !== selection }) : undefined;
}

type LocalLessonSender = (payload: string, token: CancellationToken) => Promise<ILanguageModelChatResponse>;

export async function requestLocalLessonText(
	request: LocalLessonRequest,
	options: {
		confirm: (request: LocalLessonRequest, token: CancellationToken) => Promise<boolean>;
		send: LocalLessonSender;
		replyLimit: number;
		timeoutMs?: number;
	},
	token: CancellationToken,
): Promise<string | undefined> {
	if (token.isCancellationRequested || !await raceCancellation(options.confirm(request, token), token) || token.isCancellationRequested) {
		return undefined;
	}

	const active = new CancellationTokenSource(token);
	const deadline = setTimeout(() => active.cancel(), options.timeoutMs ?? 60000);
	try {
		const response = options.send(request.payload, active.token).then(reply => readCompleteReply(reply, options.replyLimit, active.token));
		return await raceCancellation(response, active.token);
	} finally {
		clearTimeout(deadline);
		active.dispose(true);
	}
}

async function readCompleteReply(response: ILanguageModelChatResponse, limit: number, token: CancellationToken): Promise<string | undefined> {
	const completed = Promise.resolve(response.result).then(() => true, () => false);
	let text = '';
	let bytes = 0;
	for await (const part of response.stream) {
		if (token.isCancellationRequested) {
			return undefined;
		}
		for (const item of Array.isArray(part) ? part : [part]) {
			if (item.type !== 'text') {
				continue;
			}
			if (item.value.length > limit - bytes) {
				throw new Error('Mock lesson reply exceeds its byte limit');
			}
			bytes += encoder.encode(item.value).byteLength;
			if (bytes > limit) {
				throw new Error('Mock lesson reply exceeds its byte limit');
			}
			text += item.value;
		}
	}
	if (!await completed) {
		throw new Error('Mock lesson reply did not complete');
	}
	return token.isCancellationRequested ? undefined : text;
}

/** An isolated in-process double for the lesson model response contract. */
export const localLessonMock: LocalLessonSender = async (_payload, token) => ({
	stream: (async function* () {
		if (!token.isCancellationRequested) {
			yield { type: 'text', value: 'Predict what the current line changes. Then run the example and compare the result with your prediction.' } as const;
		}
	})(),
	result: Promise.resolve(),
});
