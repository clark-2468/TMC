/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { Color } from '../../../../base/common/color.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { localize } from '../../../../nls.js';
import { editorBackground } from '../../../../platform/theme/common/colorRegistry.js';
import { IColorTheme, IThemeService } from '../../../../platform/theme/common/themeService.js';
import { LessonLineNote } from './lesson.js';

const categories = {
	keyword: [localize('keyword', "Keyword"), 'keyword'],
	function: [localize('function', "Function"), 'function'],
	operator: [localize('operator', "Operator"), 'operator'],
	identifier: [localize('identifier', "Identifier"), 'variable'],
	parameter: [localize('parameter', "Parameter"), 'parameter'],
	literal: [localize('literal', "Literal"), 'number'],
};

export function renderLessonAnnotations(parent: HTMLElement, code: string, notes: readonly LessonLineNote[], themes: IThemeService, store: DisposableStore): HTMLElement[] {
	const label = localize('workedExample', "Worked example");
	dom.append(parent, dom.$('h3', undefined, label));
	const list = dom.append(parent, dom.$('ol.tmc-example', { 'aria-label': label }));
	function updateColours(theme: IColorTheme): void {
		const background = theme.getColor(editorBackground);
		for (const [kind, [, type]] of Object.entries(categories)) {
			const index = theme.getTokenStyleMetadata(type, [], 'python')?.foreground;
			const colour = index && theme.tokenColorMap[index];
			const property = '--tmc-' + kind;
			if (colour && background) {
				list.style.setProperty(property, background.ensureConstrast(Color.fromHex(colour), 4.5).toString());
			} else {
				list.style.removeProperty(property);
			}
		}
	}
	updateColours(themes.getColorTheme());
	store.add(themes.onDidColorThemeChange(updateColours));

	const byLine = new Map(notes.map(note => [note.line, note]));
	return code.split(/\r\n|\r|\n/).map((text, index) => {
		const number = index + 1;
		const row = dom.append(list, dom.$('li'));
		const source = dom.append(row, dom.$('div.tmc-source', { role: 'group', 'aria-label': localize('exampleLine', "Line {0}", number) }));
		dom.append(source, dom.$('span', { 'aria-hidden': 'true' }, String(number)));
		dom.append(source, dom.$('code', undefined, text || ' '));
		const note = byLine.get(number);
		if (note) {
			row.tabIndex = 0;
			dom.append(row, dom.$('span.tmc-arrow', { 'aria-hidden': 'true' }));
			const body = dom.append(row, dom.$('div.tmc-note'));
			dom.append(body, dom.$('div.tmc-text', undefined, note.explanation));
			for (const part of note.syntax) {
				const item = dom.append(body, dom.$('div.tmc-syntax'));
				const token = dom.append(item, dom.$('code', undefined, part.token));
				token.style.color = `var(--tmc-${part.kind}, var(--vscode-editor-foreground))`;
				dom.append(item, dom.$('span', undefined, categories[part.kind][0]));
				dom.append(item, dom.$('div.tmc-text', undefined, part.meaning));
			}
		}
		return row;
	});
}
