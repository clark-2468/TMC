/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { isWeb } from '../../../../base/common/platform.js';
import { isUUID } from '../../../../base/common/uuid.js';
import { localize, localize2 } from '../../../../nls.js';
import { Action2, MenuId, registerAction2 } from '../../../../platform/actions/common/actions.js';
import { IDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IInstantiationService, ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { EditorExtensions, IEditorFactoryRegistry, IEditorSerializer } from '../../../common/editor.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { IViewsService } from '../../../services/views/common/viewsService.js';
import { IProjectFiles, projectViewId } from './projectExplorer.js';
import { LessonEditorInput } from './lessonEditor.js';
import { projectFailure, projectStore } from './lessonProject.js';

class ProjectSerializer implements IEditorSerializer {
	canSerialize(editor: EditorInput): boolean {
		return editor instanceof LessonEditorInput && !!editor.projectId;
	}

	serialize(editor: EditorInput): string | undefined {
		return editor instanceof LessonEditorInput ? editor.projectId : undefined;
	}

	deserialize(_instantiation: IInstantiationService, id: string): LessonEditorInput | undefined {
		return isUUID(id) ? new LessonEditorInput(id) : undefined;
	}
}

async function availableSpace(): Promise<string> {
	try {
		const { usage, quota } = await navigator.storage.estimate();
		if (usage !== undefined && quota !== undefined) {
			return localize('space', "About {0} MiB available on this site", Math.floor(Math.max(0, quota - usage) / 1048576));
		}
	} catch {
		// Some browsers allow IndexedDB but withhold estimates.
	}
	return localize('noEstimate', "Storage estimate unavailable");
}

if (isWeb) {
	Registry.as<IEditorFactoryRegistry>(EditorExtensions.EditorFactory).registerEditorSerializer(LessonEditorInput.ID, ProjectSerializer);

	for (const [action, title] of [
		['open', localize2('openProject', "Open Browser Project...")],
		['rename', localize2('renameProject', "Rename Browser Project...")],
		['delete', localize2('deleteProject', "Delete Browser Project...")]
	] as const) {
		registerAction2(class extends Action2 {
			constructor() {
				super({
					id: 'techMeCoding.projects.' + action,
					title, category: localize2('category', "TechMeCoding"), f1: true,
					menu: action === 'open' ? { id: MenuId.MenubarFileMenu, group: '2_open', order: 11 } : undefined
				});
			}

			override async run(accessor: ServicesAccessor): Promise<void> {
				const prompts = accessor.get(IQuickInputService);
				const editors = accessor.get(IEditorService);
				const notifications = accessor.get(INotificationService);
				const dialog = accessor.get(IDialogService);
				const files = accessor.get(IProjectFiles);
				const views = accessor.get(IViewsService);
				try {
					const entries = await projectStore.list();
					if (!entries.length) {
						notifications.info(localize('noProjects', "Choose New Project in Explorer or Save Browser Project in a lesson."));
						return;
					}
					const choice = await prompts.pick(entries.map(entry => ({ label: entry.name, description: entry.id.slice(0, 8), id: entry.id })), {
						title: title.value, placeHolder: await availableSpace()
					});
					if (!choice) {
						return;
					}
					const existing = editors.editors.find(editor => editor instanceof LessonEditorInput && editor.projectId === choice.id);
					if (action === 'open') {
						let project = await projectStore.open(choice.id);
						if (project.recovered && !project.lesson) {
							const copy = await dialog.confirm({ message: localize('copyRecovered', "Open the previous verified revision as a new project?") });
							if (!copy.confirmed) {
								return;
							}
							project = await projectStore.create(project);
						}
						if (!project.recovered && files.project?.id !== project.id) {
							await files.mount(project.id);
						}
						await views.openView(projectViewId, true);
						if (project.lesson) {
							await editors.openEditor(existing ?? new LessonEditorInput(project.id), { pinned: true });
						}
						return;
					}
					if (existing || files.project?.id === choice.id) {
						notifications.warn(localize('closeProject', "Close this project before renaming or deleting it."));
						return;
					}
					const base = await projectStore.open(choice.id);
					if (action === 'delete') {
						const result = await dialog.confirm({
							type: 'warning',
							message: localize('confirmDelete', "Delete “{0}” and its recovery copy from this browser?", base.name),
							primaryButton: localize('delete', "Delete Project")
						});
						if (result.confirmed) {
							await projectStore.delete(base);
						}
					} else if (base.recovered) {
						notifications.warn(localize('recoverFirst', "Open the recovered project and save a copy first."));
					} else {
						const name = await prompts.input({ value: base.name, prompt: localize('newName', "New project name") });
						if (name?.trim()) {
							await projectStore.save(base, { ...base, name: name.trim() });
						}
					}
				} catch (error) {
					notifications.error(projectFailure(error));
				}
			}
		});
	}
}
