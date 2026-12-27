globalThis._VSCODE_FILE_ROOT = new URL('/out/', location.origin).href;
const { create } = await import('/out/vs/workbench/workbench.web.main.internal.js');
create(document.body, {
	productConfiguration: { enableTelemetry: false, enableExperiments: false },
	configurationDefaults: { 'chat.disableAIFeatures': true, 'workbench.editor.languageDetection': false },
	...{},
});
