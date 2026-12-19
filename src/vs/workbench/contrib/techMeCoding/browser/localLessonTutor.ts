/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { CancellationToken, CancellationTokenSource } from '../../../../base/common/cancellation.js';
import { DisposableStore, toDisposable } from '../../../../base/common/lifecycle.js';
import type { ITextModel } from '../../../../editor/common/model.js';
import { localize } from '../../../../nls.js';
import { IDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import type { LessonStep } from './lesson.js';
import { lessonQuestionLimit, lessonRequestLimit, localLessonMock, type LocalLessonRequest, prepareTutorRequest, requestLocalLessonText, tutorReplyLimit } from './localLessonModel.js';
import './media/localLessonAI.css';

export async function confirmLocalLessonRequest(dialog: IDialogService, request: LocalLessonRequest, token: CancellationToken): Promise<boolean> {
	const summary = localize('localLessonPreviewBytes', "Local mock only. This request uses {0} of {1} UTF-8 bytes.", request.bytes, lessonRequestLimit);
	const shortened = request.selectionShortened ? '\n' + localize('localLessonPreviewShortened', "The selected draft excerpt was shortened.") : '';
	const result = await dialog.confirm({
		message: localize('localLessonPreviewTitle', "Review request to the local mock"),
		detail: summary + shortened + '\n\n' + request.payload,
		custom: { classes: ['tmc-local-ai-preview'] },
		primaryButton: localize('localLessonSend', "Send to local mock"),
		token,
	});
	return result.confirmed;
}

export class LocalLessonTutor {
	constructor(
		@IQuickInputService private readonly quickInput: IQuickInputService,
		@IDialogService private readonly dialog: IDialogService,
	) { }

	render(parent: HTMLElement, objective: string, step: LessonStep, draft: ITextModel, getSelection: () => string | undefined, store: DisposableStore): void {
		const section = dom.append(parent, dom.$('section.tmc-tutor'));
		dom.append(section, dom.$('h3', undefined, localize('localTutorHeading', "Local mock tutor")));
		const ask = dom.append(section, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('localTutorAsk', "Ask local tutor")));
		const cancel = dom.append(section, dom.$<HTMLButtonElement>('button', { type: 'button', hidden: true }, localize('localTutorCancel', "Cancel tutor request")));
		const label = dom.append(section, dom.$('label.tmc-local-ai-selection'));
		const include = dom.append(label, dom.$<HTMLInputElement>('input', { type: 'checkbox' }));
		label.append(localize('localTutorInclude', "Include selected draft text"));
		const status = dom.append(section, dom.$('p', { role: 'status' }));
		const answer = dom.append(section, dom.$('p.tmc-text.tmc-local-ai-answer'));
		let active: CancellationTokenSource | undefined;

		store.add(toDisposable(() => active?.cancel()));
		store.add(draft.onDidChangeContent(() => active?.cancel()));
		store.add(dom.addDisposableListener(cancel, 'click', () => active?.cancel()));
		store.add(dom.addDisposableListener(ask, 'click', async () => {
			if (active) {
				return;
			}
			const attempt = active = new CancellationTokenSource();
			const token = attempt.token;
			ask.disabled = include.disabled = true;
			status.textContent = answer.textContent = '';
			try {
				const question = (await this.quickInput.input({
					prompt: localize('localTutorQuestion', "Ask a question about this step"),
					validateInput: async value => value.length > lessonQuestionLimit ? localize('localTutorQuestionLimit', "Use 1,000 characters or fewer.") : undefined,
				}, token))?.trim();
				if (!question || token.isCancellationRequested) {
					return;
				}
				const request = prepareTutorRequest(question, objective, step.title, step.instruction, include.checked ? getSelection() : undefined);
				if (!request) {
					status.textContent = localize('localTutorOversize', "The request is too large. Try a shorter question or draft selection.");
					return;
				}
				const text = await requestLocalLessonText(request, {
					confirm: async (preview, token) => {
						const approved = await confirmLocalLessonRequest(this.dialog, preview, token);
						if (approved && !token.isCancellationRequested) {
							cancel.hidden = false;
							status.textContent = localize('localTutorWaiting', "Waiting for the local mock…");
						}
						return approved;
					},
					send: localLessonMock,
					replyLimit: tutorReplyLimit,
				}, token);
				if (!token.isCancellationRequested && text !== undefined) {
					answer.textContent = text;
					status.textContent = localize('localTutorReplied', "Local mock replied.");
				} else if (!token.isCancellationRequested && !cancel.hidden) {
					status.textContent = localize('localTutorTimeout', "The local mock timed out.");
				}
			} catch {
				if (!token.isCancellationRequested) {
					status.textContent = localize('localTutorFailed', "The local mock could not reply.");
				}
			} finally {
				attempt.dispose();
				active = undefined;
				include.checked = false;
				ask.disabled = include.disabled = false;
				cancel.hidden = true;
				if (token.isCancellationRequested) {
					status.textContent = localize('localTutorCancelled', "Tutor request cancelled.");
				}
			}
		}));
	}
}
