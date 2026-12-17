/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export const libraries = ['numpy', 'pandas', 'scipy', 'matplotlib', 'scikit-learn', 'openpyxl', 'sympy'] as const;

interface Wheel {
	readonly version: string;
	readonly file: string;
	readonly hash: string;
	readonly size: number;
	readonly requires: string[];
	readonly url?: string;
}

// Pyodide 314.0.8 with Pillow from recipes 314-20261209 and two PyPI wheels.
export const wheels: Readonly<Record<string, Wheel>> = {
	'contourpy': { version: '1.3.3', file: 'contourpy-1.3.3-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '0ac15ebf9f820d2d1c3526388aa2818b631cb6c4aae1682efd6b4cc12c1f302c', size: 118874, requires: ['numpy'] },
	'cycler': { version: '0.12.1', file: 'cycler-0.12.1-py3-none-any.whl', hash: '8ee450085f15b47f78b034d60059af6a3649e98fa5dde073363437742cc0b4ea', size: 8321, requires: ['six'] },
	'et-xmlfile': { version: '2.0.0', file: 'et_xmlfile-2.0.0-py3-none-any.whl', hash: '7a91720bc756843502c3b7504c77b8fe44217c85c537d85037f0f536151b2caa', size: 18059, requires: [], url: 'https://files.pythonhosted.org/packages/c1/8b/5fe2cc11fee489817272089c4203e679c63b570a5aaeb18d852ae3cbba6a/et_xmlfile-2.0.0-py3-none-any.whl' },
	'fonttools': { version: '4.62.1', file: 'fonttools-4.62.1-py3-none-any.whl', hash: '0d1516e073fd0a8d8e6d9af46417b6a26209a42518024a18f7085e72d2599605', size: 1152647, requires: [] },
	'joblib': { version: '1.5.3', file: 'joblib-1.5.3-py3-none-any.whl', hash: 'fb2860ff70d0b6b43a3df5e3ce52d3a938ad2fcacd80a3f2f3f37e930843e607', size: 180317, requires: [] },
	'kiwisolver': { version: '1.5.0', file: 'kiwisolver-1.5.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '47781998156721147c128a3c74547d5703e0e3cc454d8203e629339368308a93', size: 36616, requires: [] },
	'matplotlib': { version: '3.10.8', file: 'matplotlib-3.10.8-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '722857932f8f62eac64f8439af15c94d427f9fb945f9590cd242805c983d2d54', size: 6982033, requires: ['contourpy', 'cycler', 'fonttools', 'kiwisolver', 'numpy', 'packaging', 'pillow', 'pyparsing', 'python-dateutil', 'pytz'] },
	'mpmath': { version: '1.4.1', file: 'mpmath-1.4.1-py3-none-any.whl', hash: 'e5ebd537e74b9066341a5152e83b63ff2fc37a6388fa7351e766b6e4640f7eee', size: 430985, requires: [] },
	'numpy': { version: '2.4.6', file: 'numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: 'a292c1f5d7d8a2208cd5e94fc467604c131cabcd2fc14fed6eefde121e7fabdf', size: 2960568, requires: [] },
	'openpyxl': { version: '3.1.5', file: 'openpyxl-3.1.5-py2.py3-none-any.whl', hash: '5282c12b107bffeef825f4617dc029afaf41d0ea60823bbb665ef3079dc79de2', size: 250910, requires: ['et-xmlfile'], url: 'https://files.pythonhosted.org/packages/c0/da/977ded879c29cbd04de313843e76868e6e13408a94ed6b987245dc7c8506/openpyxl-3.1.5-py2.py3-none-any.whl' },
	'packaging': { version: '26.1', file: 'packaging-26.1-py3-none-any.whl', hash: '565acbbea54da30348b6d68b6a54373e6f777987db9f1db6966b4b3a5060d303', size: 95852, requires: [] },
	'pandas': { version: '3.0.2', file: 'pandas-3.0.2-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '45ff57772cc2f366a8582c7d3097cc4e6676342ecd5a3c08184a43462d5a02ae', size: 4177749, requires: ['numpy', 'python-dateutil', 'pytz'] },
	'pillow': { version: '13.0.0', file: 'pillow-13.0.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '1db12e46ff0c7df27a97621f7064a111ae15af3831e8a838f75b9c161bbb1443', size: 1057576, requires: [] },
	'pyparsing': { version: '3.3.2', file: 'pyparsing-3.3.2-py3-none-any.whl', hash: 'f0dd8225b5f8e945980b400bd465b4b90cb0498a2eede0d9dbea98372f6110c5', size: 122781, requires: [] },
	'python-dateutil': { version: '2.9.0.post0', file: 'python_dateutil-2.9.0.post0-py2.py3-none-any.whl', hash: '9b13365edf9c188f570baf9c540bbb3029ada2a2dacb9694b3659941693ee9e5', size: 229892, requires: ['six'] },
	'pytz': { version: '2026.1.post1', file: 'pytz-2026.1.post1-py2.py3-none-any.whl', hash: 'b8249d6450146e0b61e6d710dc02ebb35a904796c4c2f97fe87d4ac5872db36a', size: 510489, requires: [] },
	'scikit-learn': { version: '1.8.0', file: 'scikit_learn-1.8.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '432f560f54c5283d13e9d7c11dddc8bdf2f15aec326cc1d7314f600786154181', size: 4449204, requires: ['scipy', 'joblib', 'threadpoolctl'] },
	'scipy': { version: '1.18.0', file: 'scipy-1.18.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', hash: '17ee329a957863516d1bb6a6aaa0c60576fac027e9cd3d43de27f58b5b599b50', size: 14029750, requires: ['numpy'] },
	'six': { version: '1.17.0', file: 'six-1.17.0-py2.py3-none-any.whl', hash: '228c50f73aa7addf2c2ccf2979c256802a59ab69cad8152b31b9443cc8140f42', size: 11050, requires: [] },
	'sympy': { version: '1.14.0', file: 'sympy-1.14.0-py3-none-any.whl', hash: '61ea8bb98049ba1c702ba3ad2607acb7ab94b9af0b6f97498741f50d3249f428', size: 4185567, requires: ['mpmath'] },
	'threadpoolctl': { version: '3.6.0', file: 'threadpoolctl-3.6.0-py3-none-any.whl', hash: '3521783ffb6bf212e03fb67ec1955af206d6ba7ea09ac21f200875077bbbe7c2', size: 18638, requires: [] },
};

export function resolveWheels(names: readonly string[]): string[] {
	const selected = new Set<string>();
	function visit(name: string) {
		if (!Object.hasOwn(wheels, name)) {
			throw new Error('Unsupported package');
		}
		if (!selected.has(name)) {
			selected.add(name);
			wheels[name].requires.forEach(visit);
		}
	}
	for (const name of names) {
		if (!libraries.some(key => key === name)) {
			throw new Error('Unsupported library');
		}
		visit(name);
	}
	return [...selected];
}
