/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export const lessonImportLimit = 1024 * 1024;

export interface LessonFrame {
	line: number;
	caption: string;
	variables: { name: string; value: string; reference?: number }[];
	/** Local Python frames, innermost first. Only populated for recorded runs. */
	stack?: { name: string; line: number }[];
	result?: { kind: 'return' | 'yield'; value: string };
	output?: string;
}

export interface LessonExercise {
	prompt: string;
	expectedAnswer: string;
	hint?: string;
}

export interface LessonStep {
	title: string;
	instruction: string;
	check: string;
	exercise?: LessonExercise;
	code?: string;
	animation?: { kind: 'variables' | 'loop' | 'function'; frames: LessonFrame[] };
}

export interface Lesson {
	version: 1;
	title: string;
	objective: string;
	steps: LessonStep[];
}

export function isLessonRecord(value: unknown, keys: string[]): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key));
}

function text(value: unknown, max: number): value is string {
	return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function optionalString(value: unknown, max: number): value is string | undefined {
	return value === undefined || (typeof value === 'string' && value.length <= max);
}

function frameError(value: unknown, lineCount: number, path: string): string | undefined {
	if (!isLessonRecord(value, ['line', 'caption', 'variables', 'output'])) {
		return path;
	}
	if (typeof value.line !== 'number' || !Number.isInteger(value.line) || value.line < 1 || value.line > lineCount) {
		return `${path}.line`;
	}
	if (!text(value.caption, 2000)) {
		return `${path}.caption`;
	}
	if (!Array.isArray(value.variables) || value.variables.length > 12) {
		return `${path}.variables`;
	}
	if (!optionalString(value.output, 1000)) {
		return `${path}.output`;
	}

	const names = new Set<string>();
	for (const [index, variable] of value.variables.entries()) {
		const variablePath = `${path}.variables[${index}]`;
		if (!isLessonRecord(variable, ['name', 'value'])) {
			return variablePath;
		}
		if (!text(variable.name, 80) || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(variable.name) || names.has(variable.name)) {
			return `${variablePath}.name`;
		}
		if (typeof variable.value !== 'string' || variable.value.length > 200) {
			return `${variablePath}.value`;
		}
		names.add(variable.name);
	}
	return undefined;
}

function exerciseError(value: unknown, path: string): string | undefined {
	if (!isLessonRecord(value, ['prompt', 'expectedAnswer', 'hint'])) {
		return path;
	}
	if (!text(value.prompt, 2000)) {
		return `${path}.prompt`;
	}
	if (!text(value.expectedAnswer, 1000)) {
		return `${path}.expectedAnswer`;
	}
	if (value.hint !== undefined && !text(value.hint, 2000)) {
		return `${path}.hint`;
	}
	return undefined;
}

function stepError(value: unknown, path: string): string | undefined {
	if (!isLessonRecord(value, ['title', 'instruction', 'check', 'code', 'animation', 'exercise'])) {
		return path;
	}
	if (!text(value.title, 120)) {
		return `${path}.title`;
	}
	if (!text(value.instruction, 2000)) {
		return `${path}.instruction`;
	}
	if (!text(value.check, 2000)) {
		return `${path}.check`;
	}
	const code = value.code;
	if (!optionalString(code, 4000)) {
		return `${path}.code`;
	}
	if (value.exercise !== undefined) {
		const error = exerciseError(value.exercise, `${path}.exercise`);
		if (error !== undefined) {
			return error;
		}
	}

	const animation = value.animation;
	if (animation === undefined) {
		return undefined;
	}
	if (!isLessonRecord(animation, ['kind', 'frames'])) {
		return `${path}.animation`;
	}
	if (typeof animation.kind !== 'string' || !['variables', 'loop', 'function'].includes(animation.kind)) {
		return `${path}.animation.kind`;
	}
	if (!Array.isArray(animation.frames) || animation.frames.length < 2 || animation.frames.length > 20) {
		return `${path}.animation.frames`;
	}
	if (!code?.trim()) {
		return `${path}.code`;
	}
	const lineCount = code.split(/\r\n|\r|\n/).length;
	for (const [index, frame] of animation.frames.entries()) {
		const error = frameError(frame, lineCount, `${path}.animation.frames[${index}]`);
		if (error !== undefined) {
			return error;
		}
	}
	return undefined;
}

export function parseLesson(value: unknown): { valid: true; lesson: Lesson } | { valid: false; errorPath: string } {
	if (!isLessonRecord(value, ['version', 'title', 'objective', 'steps'])) {
		return { valid: false, errorPath: '$' };
	}
	if (value.version !== 1) {
		return { valid: false, errorPath: 'version' };
	}
	if (!text(value.title, 120)) {
		return { valid: false, errorPath: 'title' };
	}
	if (!text(value.objective, 2000)) {
		return { valid: false, errorPath: 'objective' };
	}
	if (!Array.isArray(value.steps) || value.steps.length < 1 || value.steps.length > 30) {
		return { valid: false, errorPath: 'steps' };
	}
	const steps: LessonStep[] = [];
	for (const [index, step] of value.steps.entries()) {
		const errorPath = stepError(step, `steps[${index}]`);
		if (errorPath !== undefined) {
			return { valid: false, errorPath };
		}
		steps.push(step);
	}
	return { valid: true, lesson: { version: 1, title: value.title, objective: value.objective, steps } };
}
