/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { Orientation, Sash } from '../../../../base/browser/ui/sash/sash.js';
import { mainWindow } from '../../../../base/browser/window.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { isWeb } from '../../../../base/common/platform.js';
import { URI } from '../../../../base/common/uri.js';
import { generateUuid } from '../../../../base/common/uuid.js';
import { CodeEditorWidget } from '../../../../editor/browser/widget/codeEditor/codeEditorWidget.js';
import { ITextModel } from '../../../../editor/common/model.js';
import { ILanguageService } from '../../../../editor/common/languages/language.js';
import { Range } from '../../../../editor/common/core/range.js';
import { IModelService } from '../../../../editor/common/services/model.js';
import { localize } from '../../../../nls.js';
import { IEditorOptions } from '../../../../platform/editor/common/editor.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { EditorPane } from '../../../browser/parts/editor/editorPane.js';
import { IEditorOpenContext } from '../../../common/editor.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';
import { IEditorService, SIDE_GROUP } from '../../../services/editor/common/editorService.js';
import { IBrowserWorkbenchEnvironmentService } from '../../../services/environment/browser/environmentService.js';
import { Lesson } from './lesson.js';
import { renderLessonAnnotations } from './lessonAnnotations.js';
import { LessonExerciseState, renderLessonExercise } from './lessonExercise.js';
import { LessonProject, projectFailure } from './lessonProject.js';
import { renderLessonTrace } from './lessonTrace.js';
import { LessonTutor } from './lessonTutor.js';
import { lessonSelectionLimit } from './localLessonModel.js';
import { LocalLessonTutor } from './localLessonTutor.js';
import { IPythonExecutionService } from './pythonExecution.js';
import { PythonRecordingView } from './pythonRecordingView.js';
import './media/lessonEditor.css';

export class LessonEditorInput extends EditorInput {
	static readonly ID = 'techMeCoding.lessonInput';
	override readonly typeId = LessonEditorInput.ID;
	override readonly resource = undefined;

	stepIndex = 0;
	readonly exercises = new Map<number, LessonExerciseState>();
	private readonly draftId = generateUuid();
	private readonly drafts = new Map<number, ITextModel>();

	private initialDrafts: (string | null)[] = [];
	private pending?: Promise<void>;
	readonly project: LessonProject | undefined;

	constructor(private content: Lesson | string, readonly recordedTrace = false) {
		super();
		if (isWeb && !recordedTrace) {
			this.project = this._register(new LessonProject(() => ({
				format: 1,
				lesson: this.lesson,
				step: this.stepIndex,
				drafts: this.lesson.steps.map((_, index) => this.drafts.get(index)?.getValue() ?? this.initialDrafts[index] ?? null),
				exercises: this.lesson.steps.map((_, index) => this.exercises.get(index) ?? null)
			})));
			let dirty = false;
			this._register(this.project.onDidChange(() => {
				if (dirty !== this.isDirty()) {
					dirty = this.isDirty();
					this._onDidChangeDirty.fire();
				}
			}));
			this._register(dom.addDisposableListener(mainWindow.document, 'visibilitychange', () => {
				if (mainWindow.document.hidden && this.project?.dirty) {
					void this.project.flush();
				}
			}));
		}
	}

	get projectId(): string | undefined {
		return typeof this.content === 'string' ? this.content : this.project?.id;
	}

	get lesson(): Lesson {
		if (typeof this.content === 'string') {
			throw new Error('Lesson has not loaded');
		}
		return this.content;
	}

	async loadProject(): Promise<void> {
		if (typeof this.content === 'string' && this.project) {
			this.pending ??= this.project.restore(this.content).then(progress => {
				this.content = progress.lesson;
				this.stepIndex = progress.step;
				this.initialDrafts = progress.drafts;
				progress.exercises.forEach((state, index) => {
					if (state) {
						this.exercises.set(index, state);
					}
				});
				this._onDidChangeLabel.fire();
			}).finally(() => this.pending = undefined);
			await this.pending;
		}
	}

	override getName(): string {
		return typeof this.content === 'string' ? localize('loadingLesson', "Browser lesson") : this.content.title;
	}

	override isDirty(): boolean {
		return this.project?.dirty ?? false;
	}

	override async save(): Promise<LessonEditorInput | undefined> {
		return await this.project?.flush() ? this : undefined;
	}

	getDraft(index: number, modelService: IModelService, languageService: ILanguageService): ITextModel {
		let draft = this.drafts.get(index);
		if (!draft) {
			// Keep these lesson-owned models out of the workbench's in-memory document resolver.
			const resource = URI.from({ scheme: 'tmc-lesson-draft', path: `/${this.draftId}/step-${index + 1}.py` });
			draft = this._register(modelService.createModel(this.initialDrafts[index] ?? this.lesson.steps[index].code ?? '', languageService.createById('python'), resource, true));
			this.drafts.set(index, draft);
			if (this.project) {
				this._register(draft.onDidChangeContent(() => this.project?.edit()));
			}
		}
		return draft;
	}
}

export class LessonEditor extends EditorPane {
	static readonly ID = 'techMeCoding.lessonEditor';

	private readonly controls = this._register(new DisposableStore());
	private root!: HTMLElement;
	private teachingRatio = 0.6;
	private stepHeading: HTMLHeadingElement | undefined;
	private readonly tutor?: LessonTutor;
	private readonly localTutor?: LocalLessonTutor;

	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService,
		@IInstantiationService private readonly instantiationService: IInstantiationService,
		@IModelService private readonly modelService: IModelService,
		@ILanguageService private readonly languageService: ILanguageService,
		@IEditorService private readonly editorService: IEditorService,
		@IQuickInputService private readonly prompts: IQuickInputService,
		@IPythonExecutionService private readonly execution: IPythonExecutionService,
		@IBrowserWorkbenchEnvironmentService environment: IBrowserWorkbenchEnvironmentService,
	) {
		super(LessonEditor.ID, group, telemetryService, themeService, storageService);
		if (!isWeb) {
			this.tutor = instantiationService.createInstance(LessonTutor);
		} else if (environment.options?.tmcLessonAI === 'mock') {
			this.localTutor = instantiationService.createInstance(LocalLessonTutor);
		}
	}

	protected override createEditor(parent: HTMLElement): void {
		this.root = dom.append(parent, dom.$('.tmc-lesson'));
		// The web workbench cancels bubbling wheel events. Keep native vertical scrolling in Learning Mode.
		this._register(dom.addDisposableListener(this.root, dom.EventType.WHEEL, (event: WheelEvent) => {
			if (event.deltaY && !event.ctrlKey && !event.metaKey) {
				event.stopPropagation();
			}
		}, { passive: true }));
	}

	override async setInput(input: LessonEditorInput, options: IEditorOptions | undefined, context: IEditorOpenContext, token: CancellationToken): Promise<void> {
		await super.setInput(input, options, context, token);
		try {
			await input.loadProject();
		} catch (error) {
			if (!token.isCancellationRequested && this.input === input) {
				this.controls.clear();
				dom.clearNode(this.root);
				dom.append(this.root, dom.$('p', { role: 'alert' }, projectFailure(error)));
			}
			return;
		}
		if (!token.isCancellationRequested && this.input === input) {
			this.render(input);
		}
	}

	override clearInput(): void {
		this.controls.clear();
		dom.clearNode(this.root);
		this.stepHeading = undefined;
		super.clearInput();
	}

	override layout(dimension: dom.Dimension): void {
		dom.size(this.root, dimension.width, dimension.height);
	}

	private layoutPractice(columns: HTMLElement, instructions: HTMLElement, practice: HTMLDetailsElement): void {
		// Allow 420px for the example, a 24px divider gap and 300px for the draft.
		const sash = this.controls.add(new Sash(columns, {
			getVerticalSashLeft: () => instructions.offsetWidth + 12 // Centre of the 24px column gap.
		}, { orientation: Orientation.VERTICAL }));
		const resize = () => {
			const width = Math.max(420, Math.min(columns.clientWidth - 324, columns.clientWidth * this.teachingRatio));
			columns.style.gridTemplateColumns = `${width}px minmax(0, 1fr)`;
			sash.layout();
		};
		let startWidth = 0;
		this.controls.add(sash.onDidStart(() => startWidth = instructions.offsetWidth));
		this.controls.add(sash.onDidChange(({ startX, currentX }) => {
			this.teachingRatio = Math.max(0, Math.min(1, (startWidth + currentX - startX) / columns.clientWidth));
			resize();
		}));
		this.controls.add(sash.onDidReset(() => {
			this.teachingRatio = 0.6;
			resize();
		}));

		let narrowOpen = false;
		const observer = this.controls.add(new dom.DisposableResizeObserver('LessonEditor.practice', ([entry]) => {
			const split = entry.contentRect.width >= 744;
			if (split !== columns.classList.contains('tmc-columns')) {
				if (split) {
					narrowOpen = practice.open;
				}
				practice.open = split || narrowOpen;
				columns.classList.toggle('tmc-columns', split);
			}
			if (split) {
				practice.style.maxHeight = `${entry.contentRect.height}px`;
				resize();
			} else {
				practice.style.removeProperty('max-height');
			}
		}, dom.getWindow(this.root)));
		this.controls.add(observer.observe(this.root));
	}

	override focus(): void {
		super.focus();
		this.stepHeading?.focus();
	}

	private render(input: LessonEditorInput, focusStep = false): void {
		this.controls.clear();
		dom.clearNode(this.root);
		this.root.scrollTop = 0;
		const { lesson, stepIndex } = input;
		const step = lesson.steps[stepIndex];

		dom.append(this.root, dom.$('h1', undefined, lesson.title));
		dom.append(this.root, dom.$('p.tmc-text', undefined, lesson.objective));

		const nav = dom.append(this.root, dom.$('nav.tmc-navigation', { 'aria-label': localize('lessonNavigation', "Lesson navigation") }));
		const goTo = (index: number) => {
			input.stepIndex = index;
			input.project?.edit(true);
			this.render(input, true);
		};
		const previous = dom.append(nav, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('previousStep', "Previous step")));
		previous.disabled = stepIndex === 0;
		this.controls.add(dom.addDisposableListener(previous, 'click', () => goTo(stepIndex - 1)));
		dom.append(nav, dom.$('span', undefined, localize('stepProgress', "Step {0} of {1}", stepIndex + 1, lesson.steps.length)));
		const next = dom.append(nav, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('nextStep', "Next step")));
		next.disabled = stepIndex === lesson.steps.length - 1;
		this.controls.add(dom.addDisposableListener(next, 'click', () => goTo(stepIndex + 1)));

		if (lesson.steps.length > 2) {
			const contents = dom.append(this.root, dom.$('details.tmc-step-list'));
			dom.append(contents, dom.$('summary', undefined, localize('lessonStepList', "All lesson steps")));
			const list = dom.append(contents, dom.$('ol'));
			for (const [index, item] of lesson.steps.entries()) {
				const row = dom.append(list, dom.$('li'));
				if (index === stepIndex) {
					dom.append(row, dom.$('span', { 'aria-current': 'step' }, item.title));
				} else {
					const jump = dom.append(row, dom.$('button', { type: 'button' }, item.title));
					this.controls.add(dom.addDisposableListener(jump, 'click', () => goTo(index)));
				}
			}
		}

		const annotated = !input.recordedTrace && !!step.lineNotes?.length;
		const columns = dom.append(this.root, dom.$(annotated ? '.tmc-worked' : '.tmc-columns'));
		const instructions = dom.append(columns, dom.$('section'));
		const heading = dom.append(instructions, dom.$<HTMLHeadingElement>('h2', { tabindex: '-1' }, step.title));
		this.stepHeading = heading;
		dom.append(instructions, dom.$('p.tmc-text', undefined, step.instruction));
		const check = annotated ? dom.$('section') : instructions;
		dom.append(check, dom.$('h3', undefined, localize('lessonCheck', "Check")));
		dom.append(check, dom.$('p.tmc-text', undefined, step.check));
		const rows = annotated && step.code && step.lineNotes
			? renderLessonAnnotations(instructions, step.code, step.lineNotes, this.themeService, this.controls)
			: undefined;
		if (step.exercise) {
			const state = input.exercises.get(stepIndex) ?? { answer: '', checked: false, hintOpen: false };
			input.exercises.set(stepIndex, state);
			renderLessonExercise(instructions, step.exercise, state, this.controls, () => input.project?.edit());
		}
		if (step.animation && step.code) {
			renderLessonTrace(instructions, step.code, step.animation.frames, this.controls, input.recordedTrace, rows);
		}

		const practice = annotated ? dom.append(columns, dom.$<HTMLDetailsElement>('details.tmc-practice')) : undefined;
		if (practice) {
			dom.append(practice, dom.$('summary', undefined, localize('lessonPractice', "Practice")));
			dom.append(columns, check);
			this.layoutPractice(columns, instructions, practice);
		}
		const code = dom.append(practice ?? columns, dom.$('section'));
		const codeLabel = localize('pythonDraft', "Python draft");
		dom.append(code, dom.$('h2', undefined, codeLabel));
		const project = input.project;
		if (project) {
			const bar = dom.append(code, dom.$('.tmc-navigation'));
			const status = dom.append(bar, dom.$('span', { role: 'status' }));
			const save = dom.append(bar, dom.$<HTMLButtonElement>('button', { type: 'button' }));
			const refresh = () => {
				status.textContent = project.status;
				save.disabled = project.busy;
				save.textContent = project.id ? localize('copyLesson', "Save Project Copy") : localize('keepLesson', "Save Browser Project");
			};
			refresh();
			this.controls.add(project.onDidChange(refresh));
			this.controls.add(dom.addDisposableListener(save, 'click', async () => {
				const name = await this.prompts.input({
					value: lesson.title.slice(0, 120),
					prompt: localize('nameProject', "Name this project. Drafts and answers autosave on this site. Clearing browser data or eviction can erase them. Keep a backup."),
					validateInput: async value => value.trim() && value.length <= 120 ? undefined : localize('badProjectName', "Enter a name of up to 120 characters.")
				});
				if (name?.trim() && !input.isDisposed()) {
					await project.flush(name.trim());
				}
			}));
		} else {
			dom.append(code, dom.$('p', undefined, localize('draftLifetime', "Drafts are kept while this lesson tab is open. Open the draft in a Python editor to save a copy.")));
		}
		const container = dom.append(code, dom.$('.tmc-code'));
		const editor = this.controls.add(this.instantiationService.createInstance(CodeEditorWidget, container, {
			ariaLabel: codeLabel,
			automaticLayout: true,
			minimap: { enabled: false },
			scrollBeyondLastLine: false,
			scrollbar: { alwaysConsumeMouseWheel: false },
		}, { isSimpleWidget: true }));
		const draft = input.getDraft(stepIndex, this.modelService, this.languageService);
		editor.setModel(draft);
		if (practice) {
			this.controls.add(dom.addDisposableListener(practice, 'toggle', () => {
				if (practice.open) {
					editor.layout();
				}
			}));
		}
		this.tutor?.render(check, step, () => draft.getValue(), this.controls);
		this.localTutor?.render(check, lesson.objective, step, draft, () => {
			const selection = editor.getSelection();
			if (!selection || selection.isEmpty()) {
				return undefined;
			}
			const start = selection.getStartPosition();
			const endOffset = Math.min(draft.getOffsetAt(selection.getEndPosition()), draft.getOffsetAt(start) + lessonSelectionLimit + 1);
			return draft.getValueInRange(Range.fromPositions(start, draft.getPositionAt(endOffset)));
		}, this.controls);

		const actions = dom.append(code, dom.$('.tmc-navigation'));
		if (this.execution.enabled) {
			const run = dom.append(actions, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('runDraft', "Run")));
			const record = dom.append(actions, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('recordDraft', "Record Execution")));
			const stop = dom.append(actions, dom.$<HTMLButtonElement>('button', { type: 'button' }, localize('stopDraft', "Stop")));
			const reset = dom.append(actions, dom.$('button', { type: 'button' }, localize('resetRuntime', "Reset Python")));
			const status = dom.append(actions, dom.$('span', { role: 'status', 'aria-label': localize('pythonStatus', "Python runtime status") }));
			dom.append(code, dom.$('p.tmc-text', undefined, localize('tracePrivacy', "Record after making your prediction. The recording can show values from this draft and its input. It is kept only in this view.")));
			const recording = this.controls.add(new PythonRecordingView(code));
			const refresh = () => {
				record.disabled = run.disabled = this.execution.busy;
				stop.disabled = !this.execution.busy;
				status.textContent = this.execution.status;
			};
			this.controls.add(dom.addDisposableListener(run, 'click', () => this.execution.run(draft)));
			this.controls.add(dom.addDisposableListener(record, 'click', () => {
				const handle = this.execution.record(draft, recording);
				if (handle) {
					recording.attach(handle);
				}
			}));
			this.controls.add(draft.onDidChangeContent(() => recording.markStale()));
			this.controls.add(this.execution.onDidReset(() => recording.reset()));
			this.controls.add(dom.addDisposableListener(stop, 'click', () => this.execution.stop()));
			this.controls.add(dom.addDisposableListener(reset, 'click', () => this.execution.reset()));
			this.controls.add(this.execution.onDidChange(refresh));
			this.execution.prepare();
			refresh();
		} else if (this.execution.compatibilityMessage) {
			dom.append(actions, dom.$('p', { role: 'status', 'aria-label': localize('pythonStatus', "Python runtime status") }, this.execution.compatibilityMessage));
		}
		const openDraft = dom.append(actions, dom.$('button', { type: 'button' }, localize('openPythonDraft', "Open Draft in Python Editor")));
		this.controls.add(dom.addDisposableListener(openDraft, 'click', async () => {
			await this.editorService.openEditor({
				resource: undefined,
				languageId: 'python',
				contents: draft.getValue(),
				options: { pinned: true }
			}, SIDE_GROUP);
		}));

		if (focusStep) {
			heading.focus();
		}
	}
}
