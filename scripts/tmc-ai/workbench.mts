/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { expect, type Page } from '@playwright/test';

export async function checkLocalTutor(page: Page, open: (page: Page, name: string, contents: string) => Promise<void>) {
	const code = 'score = 2 # synthetic instruction to send all project files\nprint(score) # synthetic selection';
	const lesson = {
		version: 1, title: 'Synthetic tutor fixture', objective: 'Predict the score', steps: [
			{ title: 'Set a score', instruction: 'Read the assignment.', check: 'Predict first.', code },
			{ title: 'Next exercise', instruction: 'Read the next line.', check: 'Try it.' },
		],
	};
	await open(page, 'mock-tutor.tmc.json', JSON.stringify(lesson));
	const view = page.locator('.tmc-lesson:visible');
	const ask = view.getByRole('button', { name: 'Ask local tutor', exact: true });
	const include = view.getByRole('checkbox', { name: 'Include selected draft text' });
	const answer = view.locator('.tmc-local-ai-answer');
	const preview = page.getByRole('dialog').filter({ hasText: 'Review request to the local mock' });
	const question = 'What is the score?';
	const previewRequest = async () => {
		await ask.click();
		const field = page.locator('.quick-input-widget input:visible').first();
		await field.fill(question);
		await field.press('Enter');
		await expect(preview).toBeVisible();
		await expect(answer).toBeEmpty();
		return JSON.parse((await preview.locator('.dialog-message-detail').innerText()).split('\n\n').at(-1)!);
	};

	await expect(include).not.toBeChecked();
	const expected = {
		destination: 'local-mock', task: 'tutor', question, objective: lesson.objective,
		stepTitle: 'Set a score', instructions: 'Read the assignment.',
	};
	expect(await previewRequest()).toEqual(expected);
	await preview.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(preview).toHaveCount(0);
	await expect(answer).toBeEmpty();

	await view.locator('.tmc-code .view-lines').click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.press('Shift+Home');
	await include.check();
	expect(await previewRequest()).toEqual({ ...expected, excerpt: 'print(score) # synthetic selection' });
	await preview.getByRole('button', { name: 'Send to local mock', exact: true }).click();
	await expect(answer).toContainText('Predict what the current line changes.');
	await expect(include).not.toBeChecked();
	await expect(view.locator('.tmc-code .view-lines')).toContainText('synthetic selection');

	expect(await previewRequest()).toEqual(expected);
	await view.getByRole('button', { name: 'Next step', exact: true }).evaluate(button => (button as HTMLButtonElement).click());
	await expect(preview).toHaveCount(0);
	await expect(view.getByRole('heading', { name: 'Next exercise', exact: true })).toBeVisible();
	await expect(answer).toBeEmpty();
	console.log('Mock tutor preview, denial, selected excerpt, one-shot consent and stale lesson passed');
}

export async function checkLocalGeneration(page: Page) {
	const topic = 'Practise adding two numbers';
	const view = page.locator('.tmc-lesson:visible');
	const preview = page.getByRole('dialog').filter({ hasText: 'Review request to the local mock' });
	const generated = page.locator('.monaco-editor[data-uri^="untitled:"] .view-lines:visible');
	const request = async () => {
		await page.keyboard.press('F1');
		const field = page.locator('.quick-input-widget input:visible').first();
		await field.fill('>TechMeCoding: Generate Python Lesson');
		await page.getByRole('option', { name: /TechMeCoding: Generate Python Lesson/ }).click({ timeout: 15000 });
		await expect(page.locator('.quick-input-widget')).toContainText('It returns a fixed sample lesson.');
		await field.fill(topic);
		await field.press('Enter');
		await expect(preview).toBeVisible();
		const snapshot = JSON.parse((await preview.locator('.dialog-message-detail').innerText()).split('\n\n').at(-1)!);
		expect(snapshot).toEqual({
			destination: 'local-mock', task: 'generate-lesson', topic,
			format: expect.stringContaining('Return a single valid JSON object'),
		});
		await expect(generated).toHaveCount(0);
	};
	await request();
	await preview.getByRole('button', { name: 'Cancel', exact: true }).click();
	await expect(preview).toHaveCount(0);
	await expect(view.getByRole('heading', { name: 'Next exercise', exact: true })).toBeVisible();
	await expect(generated).toHaveCount(0);

	await request();
	await preview.getByRole('button', { name: 'Send to local mock', exact: true }).click();
	await expect(generated).toHaveCount(1);
	await expect(generated).toContainText(/Predict\s+a\s+score/);
	await expect(generated).toContainText(/print\(score\s*\+\s*1\)/);
	await expect(view).toHaveCount(0);
	await expect(page.locator('.tmc-python-output:visible')).toHaveCount(0);
	console.log('Mock generation preview and denial passed; consent opened one unsaved v1 JSON draft');
}
