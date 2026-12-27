/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export const lessonImportLimit = 1024 * 1024;

export function formatGeneratedLesson(lesson: Lesson): string | undefined {
	const encoder = new TextEncoder();
	const formatted = JSON.stringify(lesson, undefined, 2) + '\n';
	if (encoder.encode(formatted).byteLength <= lessonImportLimit) {
		return formatted;
	}
	const compact = JSON.stringify(lesson);
	return encoder.encode(compact).byteLength <= lessonImportLimit ? compact : undefined;
}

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

const syntaxKinds = ['keyword', 'function', 'operator', 'identifier', 'parameter', 'literal'] as const;

export interface LessonLineNote {
	line: number;
	explanation: string;
	syntax: { token: string; kind: typeof syntaxKinds[number]; meaning: string }[];
}

export interface LessonStep {
	lineNotes?: LessonLineNote[];
	title: string;
	instruction: string;
	check: string;
	exercise?: LessonExercise;
	code?: string;
	animation?: { kind: 'variables' | 'loop' | 'function'; frames: LessonFrame[] };
}

export interface Lesson {
	version: 1 | 2;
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

function lineNotesError(notes: unknown, code: string, path: string): string | undefined {
	if (!Array.isArray(notes)) {
		return path;
	}
	const count = code.split(/\r\n|\r|\n/).length;
	const seen = new Set<number>();
	for (const [index, note] of notes.entries()) {
		const at = `${path}[${index}]`;
		if (!isLessonRecord(note, ['line', 'explanation', 'syntax'])) {
			return at;
		}
		if (typeof note.line !== 'number' || !Number.isInteger(note.line) || note.line < 1 || note.line > count || seen.has(note.line)) {
			return `${at}.line`;
		}
		seen.add(note.line);
		if (!text(note.explanation, 2000)) {
			return `${at}.explanation`;
		}
		if (!Array.isArray(note.syntax) || note.syntax.length > 30) {
			return `${at}.syntax`;
		}
		for (const [i, part] of note.syntax.entries()) {
			const field = `${at}.syntax[${i}]`;
			if (!isLessonRecord(part, ['token', 'kind', 'meaning'])) {
				return field;
			}
			if (!text(part.token, 120)) {
				return `${field}.token`;
			}
			if (!syntaxKinds.some(kind => kind === part.kind)) {
				return `${field}.kind`;
			}
			if (!text(part.meaning, 2000)) {
				return `${field}.meaning`;
			}
		}
	}
	return undefined;
}

function stepError(value: unknown, path: string, version: Lesson['version']): string | undefined {
	const keys = ['title', 'instruction', 'check', 'code', 'animation', 'exercise'];
	if (version === 2) {
		keys.push('lineNotes');
	}
	if (!isLessonRecord(value, keys)) {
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
	if (value.lineNotes !== undefined) {
		if (!code?.trim()) {
			return `${path}.code`;
		}
		const error = lineNotesError(value.lineNotes, code, `${path}.lineNotes`);
		if (error) {
			return error;
		}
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
	if (value.version !== 1 && value.version !== 2) {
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
		const errorPath = stepError(step, `steps[${index}]`, value.version);
		if (errorPath !== undefined) {
			return { valid: false, errorPath };
		}
		steps.push(step);
	}
	return { valid: true, lesson: { version: value.version, title: value.title, objective: value.objective, steps } };
}
