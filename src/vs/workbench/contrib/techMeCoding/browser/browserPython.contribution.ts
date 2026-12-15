/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Codicon } from '../../../../base/common/codicons.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { getCodeEditor } from '../../../../editor/browser/editorBrowser.js';
import { localize2 } from '../../../../nls.js';
import { Action2, MenuId, registerAction2 } from '../../../../platform/actions/common/actions.js';
import { ContextKeyExpr, IContextKeyService, RawContextKey } from '../../../../platform/contextkey/common/contextkey.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { ResourceContextKey } from '../../../common/contextkeys.js';
import { registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { IPythonExecutionService } from './pythonExecution.js';

const enabled = new RawContextKey<boolean>('tmcPythonEnabled', false);
const busy = new RawContextKey<boolean>('tmcPythonBusy', false);

class PythonTools extends Disposable {
	constructor(
		@IPythonExecutionService execution: IPythonExecutionService,
		@IContextKeyService context: IContextKeyService,
		@IEditorService editors: IEditorService,
	) {
		super();
		if (execution.enabled) {
			enabled.bindTo(context).set(true);
			const running = busy.bindTo(context);
			running.set(execution.busy);
			this._register(execution.onDidChange(() => running.set(execution.busy)));
			const prepare = () => {
				if (editors.activeTextEditorLanguageId === 'python') {
					execution.prepare();
				}
			};
			this._register(editors.onDidActiveEditorChange(prepare));
			prepare();
		}
	}
}

registerWorkbenchContribution2('workbench.contrib.tmcPython', PythonTools, WorkbenchPhase.AfterRestored);

const python = ResourceContextKey.LangId.isEqualTo('python');
for (const [id, title, icon, when] of [
	['run', localize2('run', "Run Python in Browser"), Codicon.run, ContextKeyExpr.and(enabled, python, busy.toNegated())],
	['stop', localize2('stop', "Stop Browser Python"), Codicon.debugStop, ContextKeyExpr.and(enabled, busy)],
	['reset', localize2('reset', "Reset Browser Python"), Codicon.refresh, enabled]
] as const) {
	registerAction2(class extends Action2 {
		constructor() {
			super({
				id: 'techMeCoding.browserPython.' + id, title, icon, f1: true,
				category: localize2('category', "TechMeCoding"),
				precondition: when,
				menu: { id: MenuId.EditorTitle, group: 'navigation', when: ContextKeyExpr.and(python, when) }
			});
		}
		override run(accessor: ServicesAccessor): void {
			const service = accessor.get(IPythonExecutionService);
			if (id === 'run') {
				const model = getCodeEditor(accessor.get(IEditorService).activeTextEditorControl)?.getModel();
				if (model) {
					service.run(model);
				}
			} else {
				service[id]();
			}
		}
	});
}
