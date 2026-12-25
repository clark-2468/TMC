/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { mainWindow } from '../../../../base/browser/window.js';
import { RunOnceScheduler } from '../../../../base/common/async.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { isWeb } from '../../../../base/common/platform.js';
import { isEqualOrParent } from '../../../../base/common/resources.js';
import { isUUID } from '../../../../base/common/uuid.js';
import { localize, localize2 } from '../../../../nls.js';
import { ICommandService } from '../../../../platform/commands/common/commands.js';
import { IDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { InstantiationType, registerSingleton } from '../../../../platform/instantiation/common/extensions.js';
import { createDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { ViewPane } from '../../../browser/parts/views/viewPane.js';
import { IWorkbenchContribution, WorkbenchPhase, registerWorkbenchContribution2 } from '../../../common/contributions.js';
import { DEFAULT_EDITOR_ASSOCIATION, SaveReason } from '../../../common/editor.js';
import { Extensions, IViewContainersRegistry, IViewsRegistry } from '../../../common/views.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { IWorkingCopyService } from '../../../services/workingCopy/common/workingCopyService.js';
import { VIEWLET_ID } from '../../files/common/files.js';
import { LessonEditorInput } from './lessonEditor.js';
import { projectFailure, projectStore } from './lessonProject.js';
import { exportProject, maxArchive, readProjectLesson, restoreProject } from './projectArchive.js';
import { ProjectFiles, projectScheme, projectURI } from './projectFiles.js';
import { readSelection } from './projectImport.js';
import { ProjectError, sameFiles } from './projectStore.js';
import { projectChanges, selectProject } from './projectRun.js';
import { libraries, wheels } from './pythonPackages.js';
import { IPythonExecutionService } from './pythonExecution.js';
import { PythonRecordingView } from './pythonRecordingView.js';
import './projectExplorer.css';

export const projectViewId = 'techMeCoding.projectExplorer';
export const IProjectFiles = createDecorator<BrowserFiles>('tmcProjectFiles');

class BrowserFiles extends ProjectFiles {
	declare readonly _serviceBrand: undefined;
	constructor(
		@IFileService files: IFileService,
		@IEditorService editors: IEditorService,
		@IWorkingCopyService copies: IWorkingCopyService,
		@INotificationService notifications: INotificationService
	) {
		super(projectStore, root => editors.editors.some(editor => editor.resource && isEqualOrParent(editor.resource, root))
			|| copies.dirtyWorkingCopies.some(copy => isEqualOrParent(copy.resource, root)));

		const key = 'tmc.activeProject';
		let previous: string | null = null;
		try {
			previous = mainWindow.sessionStorage.getItem(key);
		} catch {
			// Session storage is optional. The picker remains available.
		}
		this._register(this.onDidChangeProject(() => {
			try {
				if (this.project) {
					mainWindow.sessionStorage.setItem(key, this.project.id);
				} else {
					mainWindow.sessionStorage.removeItem(key);
				}
			} catch {
				// A denied session hint must not interrupt a committed save.
			}
		}));
		const ready = (previous && isUUID(previous) ? this.mount(previous) : Promise.resolve())
			.catch(error => notifications.warn(projectFailure(error)))
			.then(() => {
				if (!this._store.isDisposed) {
					this._register(files.registerProvider(projectScheme, this));
				}
			});
		this._register(files.onWillActivateFileSystemProvider(event => {
			if (event.scheme === projectScheme) {
				event.join(ready);
			}
		}));

		const save = this._register(new RunOnceScheduler(() => {
			for (const copy of copies.dirtyWorkingCopies) {
				if (copy.resource.scheme === projectScheme) {
					void copy.save({ reason: SaveReason.AUTO }).catch(error => notifications.error(projectFailure(error)));
				}
			}
		}, 750));
		this._register(copies.onDidChangeContent(copy => {
			if (copy.resource.scheme === projectScheme) {
				save.schedule();
			}
		}));
	}
}

class ProjectExplorer extends ViewPane {
	protected override renderBody(container: HTMLElement): void {
		super.renderBody(container);
		const root = dom.append(container, dom.$('.tmc-project-files'));
		const content = dom.append(root, dom.$('div'));
		const { files, editors, prompts, notifications, commands, dialogs, copies, python } = this.instantiationService.invokeFunction(accessor => ({
			files: accessor.get(IProjectFiles), editors: accessor.get(IEditorService), prompts: accessor.get(IQuickInputService),
			notifications: accessor.get(INotificationService), commands: accessor.get(ICommandService), dialogs: accessor.get(IDialogService),
			copies: accessor.get(IWorkingCopyService), python: accessor.get(IPythonExecutionService)
		}));
		const controls = this._register(new DisposableStore());
		const unsaved = new Error('unsaved');
		const run = (task: () => Promise<unknown>) => {
			void task().catch(error => {
				if (error === unsaved) {
					notifications.warn(localize('saveFirst', "Save file changes before continuing."));
				} else if (error instanceof ProjectError && error.code === 'limit') {
					notifications.warn(localize('limit', "Check the limits of 1,024 entries, 16 MiB of files and 26 MiB per ZIP."));
				} else if (error instanceof ProjectError && error.code === 'conflict') {
					notifications.warn(localize('conflict', "Keep a copy of unsaved changes. Close project files and reopen the project to see the latest revision."));
				} else if (error instanceof DOMException && error.name === 'QuotaExceededError') {
					notifications.error(projectFailure(error));
				} else {
					notifications.error(localize('cannotChange', "Project operation failed. Check paths, duplicates, file sizes and archive format. Close affected editors before renaming or deleting."));
				}
			});
		};
		const button = (parent: HTMLElement, label: string, task: () => Promise<unknown>) => {
			const control = dom.append(parent, dom.$<HTMLButtonElement>('button'));
			control.textContent = label;
			controls.add(dom.addDisposableListener(control, 'click', () => run(task)));
			return control;
		};
		const pick = (kind: 'files' | 'folder' | 'zip', task: (list: FileList) => Promise<void>) => {
			const picker = root.ownerDocument.createElement('input');
			picker.type = 'file';
			picker.multiple = kind !== 'zip';
			if (kind === 'folder') {
				picker.webkitdirectory = true;
			} else if (kind === 'zip') {
				picker.accept = '.zip';
			}
			picker.onchange = () => {
				const list = picker.files;
				if (list?.length) {
					run(() => task(list));
				}
			};
			picker.click();
		};
		const dirty = () => copies.dirtyWorkingCopies.some(copy => copy.resource.scheme === projectScheme);
		const requireClean = () => {
			if (dirty()) {
				throw unsaved;
			}
		};
		let status: HTMLElement | undefined;
		const updateStatus = () => {
			if (status) {
				status.textContent = dirty() ? localize('dirty', "Unsaved file changes") : localize('clean', "Files saved in this browser");
			}
		};
		this._register(copies.onDidChangeDirty(updateStatus));
		let gallery: { id: string; canvases: HTMLCanvasElement[] } | undefined;
		const recordedFigures = dom.append(root, dom.$('div'));
		let recordedProject: typeof files.project;
		let generation = 0;
		const clearRecordedFigures = () => {
			generation++;
			dom.clearNode(recordedFigures);
		};
		const renderFigures = (parent: HTMLElement, canvases: readonly HTMLCanvasElement[]) => {
			if (!canvases.length) {
				return;
			}
			const figures = dom.append(parent, dom.$('.project-figures'));
			for (const [index, canvas] of canvases.entries()) {
				canvas.setAttribute('role', 'img');
				canvas.setAttribute('aria-label', localize('plot', "Python figure {0}", index + 1));
				dom.append(figures, canvas);
				button(figures, localize('savePlot', "Download Figure {0}", index + 1), async () => {
					const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
					if (blob) {
						dom.triggerDownload(new Uint8Array(await blob.arrayBuffer()), 'figure-' + (index + 1) + '.png');
					}
				});
			}
		};
		const decodeFigures = async (figures: readonly Uint8Array<ArrayBuffer>[]) => {
			const canvases: HTMLCanvasElement[] = [];
			for (const bytes of figures) {
				const bitmap = await mainWindow.createImageBitmap(new Blob([bytes], { type: 'image/png' }));
				try {
					const canvas = root.ownerDocument.createElement('canvas');
					canvas.width = bitmap.width;
					canvas.height = bitmap.height;
					canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
					canvases.push(canvas);
				} finally {
					bitmap.close();
				}
			}
			return canvases;
		};
		const recording = python.enabled ? this._register(new PythonRecordingView(root, figures => {
			const current = generation;
			run(async () => {
				const canvases = await decodeFigures(figures);
				if (generation === current && !this._store.isDisposed) {
					renderFigures(recordedFigures, canvases);
				}
			});
		})) : undefined;
		this._register(python.onDidReset(() => {
			clearRecordedFigures();
			recording?.reset();
		}));
		this._register(copies.onDidChangeDirty(() => {
			if (recordedProject && dirty()) {
				recording?.markStale();
			}
		}));
		const runProject = async (scientific: boolean, record = false) => {
			const base = files.project;
			if (!base || !python.enabled || python.busy) {
				return;
			}
			requireClean();
			const scripts = [...base.files.keys()].filter(path => path.endsWith('.py'));
			if (!scripts.length) {
				notifications.info(localize('noScript', "Create or import a .py file first."));
				return;
			}
			const entry = (await prompts.pick(scripts.map(label => ({ label })), { title: localize('entry', "Choose a saved Python entry file") }))?.label;
			if (!entry) {
				return;
			}
			const choices = [...base.directories, ...base.files.keys()].filter(path => path !== entry);
			const selected = choices.length ? await prompts.pick(choices.map(path => ({
				label: path + (base.files.has(path) ? '' : '/'), path, picked: false
			})), {
				canPickMany: true,
				title: record ? localize('traceInclude', "Record {0} with selected saved files. Temporary writes are discarded.", entry)
					: localize('include', "Run {0} with selected saved files and parent folders", entry),
				placeHolder: localize('access', "Python can read and print these files. Leave empty to run the entry alone.")
			}) : [];
			if (!selected) {
				return;
			}
			const packages = scientific ? await prompts.pick(libraries.map(label => ({
				label, description: wheels[label].version
			})), {
				canPickMany: true, title: localize('packages', "Choose libraries for this run"),
				placeHolder: localize('downloads', "Selected libraries and their dependencies download from this site.")
			}) : [];
			if (!packages || (scientific && !packages.length)) {
				return;
			}
			const request = selectProject(base, entry, selected.map(item => item.path));
			await files.assertCurrent(base);
			requireClean();
			if (record && recording) {
				const handle = python.recordProject(request, packages.map(item => item.label), recording);
				if (handle) {
					recordedProject = base;
					clearRecordedFigures();
					recording.attach(handle);
					gallery = undefined;
					draw();
				}
				return;
			}
			gallery = undefined;
			draw();
			const result = await python.runProject(request, packages.map(item => item.label));
			if (!result) {
				return;
			}
			const changes = projectChanges(base, request, result.tree);
			const canvases = await decodeFigures(result.figures);
			if (files.project !== base || this._store.isDisposed) {
				throw new ProjectError('conflict');
			}
			gallery = { id: base.id, canvases };
			draw();
			const summary = [
				...changes.added.map(path => localize('added', "Create {0}", path)),
				...changes.modified.map(path => localize('modified', "Replace {0}", path)),
				...changes.removed.map(path => localize('removed', "Delete {0}", path))
			];
			if (!summary.length) {
				return;
			}
			const review = await dialogs.confirm({
				type: 'warning', message: localize('review', "Apply Python changes to “{0}”?", base.name),
				detail: summary.join('\n'), primaryButton: localize('apply', "Apply Changes"),
				cancelButton: localize('discard', "Discard")
			});
			if (review.confirmed) {
				await files.applyRun(base, changes, () => !dirty());
			}
		};
		const draw = () => {
			controls.clear();
			dom.clearNode(content);
			status = undefined;
			const project = files.project;
			if (recordedProject && recordedProject.id !== project?.id) {
				recordedProject = undefined;
				clearRecordedFigures();
				recording?.reset();
			} else if (recordedProject && recordedProject !== project) {
				recording?.markStale();
			}
			const actions = dom.append(content, dom.$('.project-actions'));
			if (gallery?.id !== project?.id) {
				gallery = undefined;
			}
			if (!project) {
				button(actions, localize('create', "New Project"), async () => {
					const name = await prompts.input({ prompt: localize('name', "Browser project name") });
					if (name?.trim()) {
						await files.mount((await projectStore.create({ name: name.trim(), files: new Map(), directories: [] })).id);
					}
				});
				button(actions, localize('open', "Open Project"), () => commands.executeCommand('techMeCoding.projects.open'));
				button(actions, localize('restore', "Restore ZIP"), async () => pick('zip', async list => {
					const zip = list[0];
					if (zip.size > maxArchive) {
						throw new ProjectError('limit');
					}
					const contents = await restoreProject(new Uint8Array(await zip.arrayBuffer()), zip.name.replace(/\.zip$/i, ''));
					const restored = await projectStore.create(contents);
					await files.mount(restored.id);
					if (contents.lesson) {
						notifications.info(localize('restoredLesson', "Use Open Browser Project to open the restored lesson."));
					}
				}));
				dom.append(content, dom.$('p')).textContent = localize('local', "Stored in this browser. Clearing site data or storage eviction can remove projects. Keep a ZIP backup.");
				return;
			}
			const { id } = project;
			dom.append(content, dom.$('strong')).textContent = project.name;
			status = dom.append(content, dom.$('.project-status'));
			status.setAttribute('role', 'status');
			updateStatus();
			if (python.enabled) {
				const start = button(actions, localize('projectRun', "Run Project"), () => runProject(false));
				const science = button(actions, localize('projectScience', "Run with Libraries"), () => runProject(true));
				const record = button(actions, localize('projectRecord', "Record Project"), () => runProject(false, true));
				const recordScience = button(actions, localize('projectRecordScience', "Record with Libraries"), () => runProject(true, true));
				const stop = button(actions, localize('projectStop', "Stop Python"), async () => python.stop());
				button(actions, localize('projectReset', "Reset Python"), async () => python.reset());
				const state = dom.append(content, dom.$('.project-python'));
				const update = () => {
					recordScience.disabled = record.disabled = science.disabled = start.disabled = python.busy;
					stop.disabled = !python.busy;
					state.textContent = python.status;
				};
				controls.add(python.onDidChange(update));
				update();
			} else if (python.compatibilityMessage) {
				dom.append(content, dom.$('p.project-python')).textContent = python.compatibilityMessage;
			}
			renderFigures(content, gallery?.canvases ?? []);
			const create = async (folder: boolean) => {
				const path = await prompts.input({ prompt: localize('path', "Relative path in an existing folder") });
				if (path) {
					const uri = projectURI(id, path);
					if (folder) {
						await files.mkdir(uri);
					} else {
						await files.writeFile(uri, new Uint8Array(), { create: true, overwrite: false, atomic: false, unlock: false });
					}
				}
			};
			button(actions, localize('newFile', "New File"), () => create(false));
			button(actions, localize('newFolder', "New Folder"), () => create(true));
			const upload = async (list: FileList) => files.importFiles(id, await readSelection(list));
			button(actions, localize('importFiles', "Import Files"), async () => pick('files', upload));
			if (typeof root.ownerDocument.createElement('input').webkitdirectory === 'boolean') {
				button(actions, localize('importFolder', "Import Folder"), async () => pick('folder', upload));
			}
			button(actions, localize('export', "Export ZIP"), async () => {
				requireClean();
				const latest = await projectStore.open(id);
				if (latest.recovered || !sameFiles(project, latest)) {
					throw new ProjectError('conflict');
				}
				let include = false;
				if (latest.lesson !== undefined) {
					const choice = await prompts.pick([
						{ label: localize('filesOnly', "Files only"), include: false },
						{ label: localize('private', "Include saved lesson, answers and drafts"), include: true }
					], { title: localize('exportSaved', "Export saved project data") });
					if (!choice) {
						return;
					}
					include = choice.include;
				}
				if (include && editors.editors.some(editor => editor instanceof LessonEditorInput && editor.projectId === id && editor.isDirty())) {
					notifications.warn(localize('wait', "Save lesson changes before exporting progress."));
					return;
				}
				dom.triggerDownload(await exportProject(latest, include), 'project.zip');
			});
			button(actions, localize('close', "Close Project"), () => files.mount());
			dom.append(content, dom.$('p')).textContent = localize('drop', "Drop files here. Close file tabs before moving, deleting or switching projects.");
			for (const path of [...project.directories, ...project.files.keys()].sort()) {
				const file = project.files.has(path);
				const resource = projectURI(id, path);
				const row = dom.append(content, dom.$('.project-row'));
				const manage = async () => {
					const choice = await prompts.pick([
						...(file && path.toLowerCase().endsWith('.json') ? [{ label: localize('lesson', "Open as Lesson"), action: 'lesson' }] : []),
						...(file ? [{ label: localize('download', "Download"), action: 'download' }] : []),
						{ label: localize('rename', "Rename or Move"), action: 'rename' },
						{ label: localize('delete', "Delete"), action: 'delete' }
					], { title: path });
					switch (choice?.action) {
						case 'lesson':
							requireClean();
							await editors.openEditor(new LessonEditorInput(readProjectLesson(await files.readFile(resource))), { pinned: true });
							break;
						case 'download':
							requireClean();
							dom.triggerDownload(await files.readFile(resource), path.split('/').pop()!);
							break;
						case 'rename': {
							const target = await prompts.input({ value: path, prompt: localize('destination', "New relative path") });
							if (target && target !== path) {
								await files.rename(resource, projectURI(id, target));
							}
							break;
						}
						case 'delete':
							if ((await dialogs.confirm({
								type: 'warning', message: localize('deleteConfirm', "Delete “{0}” and all its contents?", path),
								primaryButton: localize('deleteButton', "Delete")
							})).confirmed) {
								await files.delete(resource, { recursive: true, useTrash: false, atomic: false });
							}
					}
				};
				button(row, file ? path : path + '/', file ? () => editors.openEditor({
					resource, options: { pinned: true, override: DEFAULT_EDITOR_ASSOCIATION.id }
				}) : manage);
				button(row, '…', manage).setAttribute('aria-label', localize('manage', "Manage {0}", path));
			}
		};
		for (const type of ['dragover', 'drop'] as const) {
			this._register(dom.addDisposableListener(root, type, event => {
				event.preventDefault();
				event.stopPropagation();
				const transfer = event.dataTransfer;
				const id = files.project?.id;
				if (type === 'drop' && id && transfer) {
					run(async () => files.importFiles(id, await readSelection(transfer.files, transfer.items)));
				}
			}));
		}
		this._register(files.onDidChangeProject(draw));
		draw();
	}
}

class RegisterProjects implements IWorkbenchContribution {
	constructor(@IProjectFiles _files: BrowserFiles) {
		const explorer = Registry.as<IViewContainersRegistry>(Extensions.ViewContainersRegistry).get(VIEWLET_ID)!;
		Registry.as<IViewsRegistry>(Extensions.ViewsRegistry).registerViews([{
			id: projectViewId, name: localize2('view', "Browser Project"), ctorDescriptor: new SyncDescriptor(ProjectExplorer),
			canToggleVisibility: true, order: 2, weight: 60
		}], explorer);
	}
}

if (isWeb) {
	registerSingleton(IProjectFiles, BrowserFiles, InstantiationType.Eager);
	registerWorkbenchContribution2('techMeCoding.registerProjects', RegisterProjects, WorkbenchPhase.BlockRestore);
}
