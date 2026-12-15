/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

// Serialised as the only script allowed by the execution document's CSP.
export function bootstrap(expected: string, workerSource: string) {
	window.addEventListener('message', event => {
		if (event.source !== parent || event.origin !== expected || event.ports.length !== 1 || event.data !== 'start') {
			return;
		}
		const port = event.ports[0];
		const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
		const factory = (window as unknown as { trustedTypes: { createPolicy(name: string, rules: object): { createScriptURL(value: string): string } } }).trustedTypes;
		const policy = factory.createPolicy('bootstrap', { createScriptURL: (value: string) => value === url ? url : '' });
		const worker = new Worker(policy.createScriptURL(url));
		worker.postMessage(null, [port]);
		worker.onerror = () => parent.postMessage('failure', expected);
		worker.onmessage = () => parent.postMessage('failure', expected);
		window.addEventListener('message', stop => {
			if (stop.source === parent && stop.origin === expected && stop.data === 'terminate' && !stop.ports.length) {
				worker.terminate();
				parent.postMessage('terminated', expected);
			}
		}, { once: true });
		window.onpagehide = () => {
			worker.terminate();
			URL.revokeObjectURL(url);
		};
	}, { once: true });
	parent.postMessage('ready', expected);
}
