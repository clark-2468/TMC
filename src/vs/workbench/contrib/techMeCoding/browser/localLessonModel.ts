/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { raceCancellation } from '../../../../base/common/async.js';
import { CancellationToken, CancellationTokenSource } from '../../../../base/common/cancellation.js';
import type { ILanguageModelChatResponse } from '../../chat/common/languageModels.js';
import { lessonImportLimit, parseLesson, type Lesson } from './lesson.js';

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
	return encodeRequest({ task: 'tutor', question, objective, stepTitle, instructions, excerpt: excerpt || undefined }, excerpt !== selection);
}

export function prepareGenerationRequest(topic: string, format: string): LocalLessonRequest | undefined {
	topic = topic.trim();
	if (!topic || topic.length > lessonQuestionLimit) {
		return undefined;
	}
	return encodeRequest({ task: 'generate-lesson', topic, format }, false);
}

function encodeRequest(fields: Record<string, string | undefined>, selectionShortened: boolean): LocalLessonRequest | undefined {
	const payload = JSON.stringify({ destination: 'local-mock', ...fields })
		.replace(/\p{Bidi_Control}/gu, char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
	const bytes = encoder.encode(payload).byteLength;
	return bytes <= lessonRequestLimit ? Object.freeze({ payload, bytes, selectionShortened }) : undefined;
}

export function validateGeneratedLesson(text: string): string | undefined {
	if (text.length > lessonImportLimit || encoder.encode(text).byteLength > lessonImportLimit) {
		return undefined;
	}
	let value: unknown;
	try {
		value = JSON.parse(text);
	} catch {
		return undefined;
	}
	const parsed = parseLesson(value);
	if (!parsed.valid || parsed.lesson.steps.some(step => step.animation !== undefined)) {
		return undefined;
	}
	const formatted = JSON.stringify(parsed.lesson, undefined, 2) + '\n';
	if (encoder.encode(formatted).byteLength <= lessonImportLimit) {
		return formatted;
	}
	const compact = JSON.stringify(parsed.lesson);
	return encoder.encode(compact).byteLength <= lessonImportLimit ? compact : undefined;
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

/** Isolated in-process doubles for the lesson model response contract. */
function mockReply(value: string): LocalLessonSender {
	return async (_payload, token) => ({
		stream: (async function* () {
			if (!token.isCancellationRequested) {
				yield { type: 'text', value } as const;
			}
		})(),
		result: Promise.resolve(),
	});
}

export const localLessonMock = mockReply('Predict what the current line changes. Then run the example and compare the result with your prediction.');
export const localGenerationMock = mockReply(JSON.stringify({
	version: 1,
	title: 'Predict a score',
	objective: 'Use a variable and predict the result of addition.',
	steps: [{
		title: 'Add one to the score',
		instruction: 'Read the assignment. Predict the number before you run the example.',
		check: 'Compare the printed number with your prediction.',
		code: 'score = 2\nprint(score + 1)',
		exercise: { prompt: 'What number will Python print?', expectedAnswer: '3' },
	}],
} satisfies Lesson));
