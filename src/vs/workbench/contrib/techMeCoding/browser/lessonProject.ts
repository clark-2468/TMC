/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { RunOnceScheduler, Sequencer } from '../../../../base/common/async.js';
import { Emitter } from '../../../../base/common/event.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { localize } from '../../../../nls.js';
import { Lesson, isLessonRecord, parseLesson } from './lesson.js';
import type { LessonExerciseState } from './lessonExercise.js';
import { ProjectError, ProjectSnapshot, ProjectStore, sameFiles } from './projectStore.js';

export interface LessonProgress {
	readonly format: 1;
	readonly lesson: Lesson;
	readonly step: number;
	readonly drafts: (string | null)[];
	readonly exercises: (LessonExerciseState | null)[];
}

export function decodeLessonProgress(text: string): LessonProgress {
	const progress: LessonProgress = JSON.parse(text);
	if (!isLessonRecord(progress, ['format', 'lesson', 'step', 'drafts', 'exercises'])) {
		throw new ProjectError('invalid');
	}
	const parsed = parseLesson(progress.lesson);
	if (!parsed.valid || progress.format !== 1 || !Number.isInteger(progress.step) || progress.step < 0 || progress.step >= parsed.lesson.steps.length) {
		throw new ProjectError('invalid');
	}
	const count = parsed.lesson.steps.length;
	if (!Array.isArray(progress.drafts) || progress.drafts.length !== count || !Array.isArray(progress.exercises) || progress.exercises.length !== count) {
		throw new ProjectError('invalid');
	}
	for (const draft of progress.drafts) {
		if (draft !== null && (typeof draft !== 'string' || draft.length > 65536)) {
			throw new ProjectError('limit');
		}
	}
	for (const state of progress.exercises) {
		if (state !== null && (!isLessonRecord(state, ['answer', 'checked', 'hintOpen']) || typeof state.answer !== 'string' || state.answer.length > 2000 || typeof state.checked !== 'boolean' || typeof state.hintOpen !== 'boolean')) {
			throw new ProjectError('invalid');
		}
	}
	return { ...progress, lesson: parsed.lesson };
}

export const projectStore = new ProjectStore();

export function projectFailure(error: unknown): string {
	if (error instanceof ProjectError && error.code === 'conflict') {
		return localize('projectConflict', "Another tab changed this project. Save a copy to keep your edits.");
	}
	if (error instanceof ProjectError && error.code === 'limit') {
		return localize('projectLimit', "Save failed. Check the project size and the 65,536 character limit per draft.");
	}
	if (error instanceof DOMException && error.name === 'QuotaExceededError') {
		return localize('projectFull', "Browser storage is full. Keep this tab open and save your work elsewhere.");
	}
	return localize('projectUnavailable', "Browser project unavailable. Check site storage permissions and keep a separate copy of your work.");
}

/** One lesson and its private progress travel together. Re-imported lessons always start independently. */
export class LessonProject extends Disposable {
	private readonly change = this._register(new Emitter<void>());
	readonly onDidChange = this.change.event;
	private readonly queue = new Sequencer();
	private readonly scheduled = this._register(new RunOnceScheduler(() => void this.flush(), 500));
	private base?: ProjectSnapshot;
	private generation = 0;
	private saved = 0;
	private saving = false;
	private failure?: string;

	constructor(private readonly capture: () => LessonProgress, private readonly store = projectStore) {
		super();
	}

	get id(): string | undefined { return this.base?.id; }
	get dirty(): boolean { return this.generation !== this.saved || (this.saving && !this.base); }
	get busy(): boolean { return this.saving; }
	get needsCopy(): boolean { return !!this.base?.recovered || !!this.failure; }

	get status(): string {
		if (this.saving) {
			return localize('projectSaving', "Saving…");
		}
		if (this.failure) {
			return this.failure;
		}
		if (this.base?.recovered) {
			return localize('projectRecovered', "Recovered the previous revision. Save a copy before continuing.");
		}
		if (this.dirty) {
			return localize('projectDirty', "Unsaved changes");
		}
		return this.base ? localize('projectSaved', "Saved in this browser · {0}", this.base.name) : localize('projectTemporary', "Temporary · Closing this lesson loses your changes.");
	}

	async restore(id: string): Promise<LessonProgress> {
		const base = await this.store.open(id);
		if (!base.lesson) {
			throw new ProjectError('missing');
		}
		const progress = decodeLessonProgress(base.lesson);
		this.base = base;
		return progress;
	}

	edit(immediate = false): void {
		if (!this.base && !this.saving && !this.failure) {
			return;
		}
		this.generation++;
		this.change.fire();
		if (this.base && !this.needsCopy) {
			this.scheduled.schedule(immediate ? 0 : 500);
		}
	}

	flush(copyName?: string): Promise<boolean> {
		return this.queue.queue(async () => {
			if (this.isDisposed() || (!copyName && (!this.dirty || !this.base || this.base.recovered))) {
				return !this.dirty;
			}
			this.saving = true;
			this.change.fire();
			const generation = this.generation;
			try {
				const lesson = JSON.stringify(this.capture());
				decodeLessonProgress(lesson);
				if (copyName) {
					const latest = this.base && !this.needsCopy ? await this.store.open(this.base.id) : this.base;
					this.base = await this.store.create({ name: copyName, directories: latest?.directories ?? [], files: latest?.files ?? new Map(), lesson });
				} else if (this.base) {
					// Preserve intervening file edits without accepting stale lesson changes.
					const latest = await this.store.open(this.base.id);
					const filesOnly = !latest.recovered && latest.lesson === this.base.lesson && !sameFiles(latest, this.base);
					const base = filesOnly ? latest : this.base;
					const revision = await this.store.save(base, { ...base, lesson });
					this.base = { ...base, revision, lesson };
				}
				this.saved = generation;
				this.failure = undefined;
				if (this.dirty && !this.isDisposed()) {
					this.scheduled.schedule();
				}
				return !this.dirty;
			} catch (error) {
				this.failure = projectFailure(error);
				if (!this.base) {
					this.generation++;
				}
				return false;
			} finally {
				this.saving = false;
				this.change.fire();
			}
		});
	}

	private isDisposed(): boolean {
		return this._store.isDisposed;
	}
}
