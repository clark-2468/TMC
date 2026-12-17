/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Sequencer } from '../../../../base/common/async.js';
import { Emitter, Event } from '../../../../base/common/event.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { URI } from '../../../../base/common/uri.js';
import { localize } from '../../../../nls.js';
import { FileChangeType, FileSystemProviderCapabilities, FileSystemProviderErrorCode, FileType, IFileChange, IFileDeleteOptions, IFileSystemProviderWithFileReadWriteCapability, IFileWriteOptions, IStat, createFileSystemProviderError } from '../../../../platform/files/common/files.js';
import type { ProjectChanges } from './projectRun.js';
import { ProjectContents, ProjectError, ProjectSnapshot, ProjectStore, sameFiles } from './projectStore.js';

export const projectScheme = 'tmc-project';

export function projectURI(id: string, path = ''): URI {
	return URI.from({ scheme: projectScheme, path: '/' + id + (path ? '/' + path : '') });
}

function failure(code: FileSystemProviderErrorCode) {
	return createFileSystemProviderError(localize('fileOperation', "Cannot complete the browser project operation ({0}).", code), code);
}

interface Tree {
	files: Map<string, Uint8Array>;
	directories: Set<string>;
}

/** Only the explicitly mounted project is addressable. File events follow commit, never staging. */
export class ProjectFiles extends Disposable implements IFileSystemProviderWithFileReadWriteCapability {
	readonly capabilities = FileSystemProviderCapabilities.FileReadWrite | FileSystemProviderCapabilities.PathCaseSensitive;
	readonly onDidChangeCapabilities = Event.None;
	private readonly events = this._register(new Emitter<readonly IFileChange[]>());
	readonly onDidChangeFile = this.events.event;
	private readonly changed = this._register(new Emitter<void>());
	readonly onDidChangeProject = this.changed.event;
	private readonly queue = new Sequencer();
	private readonly times = new Map<string, number>();
	private current?: ProjectSnapshot;
	private clock = Date.now();
	private mounted = this.clock;

	constructor(private readonly store: ProjectStore, private readonly busy: (resource: URI) => boolean) {
		super();
	}

	get project(): ProjectSnapshot | undefined { return this.current; }

	watch() { return Disposable.None; }

	mount(id?: string): Promise<void> {
		return this.queue.queue(async () => {
			const next = id ? await this.store.open(id) : undefined;
			if (this.current && this.busy(projectURI(this.current.id))) {
				throw new ProjectError('conflict');
			}
			if (next?.recovered) {
				throw new ProjectError('corrupt');
			}
			this.current = next;
			this.times.clear();
			this.mounted = this.clock = Math.max(this.clock + 1, Date.now());
			this.changed.fire();
		});
	}

	private resolve(resource: URI): [ProjectSnapshot, string] {
		const base = this.current;
		if (!base || resource.scheme !== projectScheme || resource.authority || resource.query || resource.fragment) {
			throw failure(FileSystemProviderErrorCode.NoPermissions);
		}
		const root = '/' + base.id;
		if (resource.path === root) {
			return [base, ''];
		}
		const path = resource.path.slice(root.length + 1);
		if (!resource.path.startsWith(root + '/') || path.includes('\\') || path.split('/').some(part => !part || part === '.' || part === '..')) {
			throw failure(FileSystemProviderErrorCode.NoPermissions);
		}
		return [base, path];
	}

	async stat(resource: URI): Promise<IStat> {
		const [base, path] = this.resolve(resource);
		const data = base.files.get(path);
		if (path && !data && !base.directories.includes(path)) {
			throw failure(FileSystemProviderErrorCode.FileNotFound);
		}
		const time = this.times.get(path) ?? this.mounted;
		return { type: data ? FileType.File : FileType.Directory, ctime: time, mtime: time, size: data?.length ?? 0 };
	}

	async readdir(resource: URI): Promise<[string, FileType][]> {
		const [base, path] = this.resolve(resource);
		if (path && !base.directories.includes(path)) {
			throw failure(base.files.has(path) ? FileSystemProviderErrorCode.FileNotADirectory : FileSystemProviderErrorCode.FileNotFound);
		}
		const prefix = path ? path + '/' : '';
		const entries: [string, FileType][] = [];
		for (const name of [...base.directories, ...base.files.keys()]) {
			const relative = name.slice(prefix.length);
			if (name.startsWith(prefix) && !relative.includes('/')) {
				entries.push([relative, base.files.has(name) ? FileType.File : FileType.Directory]);
			}
		}
		return entries;
	}

	async readFile(resource: URI): Promise<Uint8Array> {
		const [base, path] = this.resolve(resource);
		const bytes = base.files.get(path);
		if (!bytes) {
			throw failure(!path || base.directories.includes(path) ? FileSystemProviderErrorCode.FileIsADirectory : FileSystemProviderErrorCode.FileNotFound);
		}
		return bytes.slice();
	}

	async assertCurrent(base: ProjectSnapshot): Promise<void> {
		const latest = await this.store.open(base.id);
		if (latest.recovered || latest.revision !== base.revision || this.current !== base) {
			throw new ProjectError('conflict');
		}
	}

	applyRun(base: ProjectSnapshot, changes: ProjectChanges, clean: () => boolean): Promise<void> {
		const affected = [...changes.added, ...changes.modified, ...changes.removed].map(path => projectURI(base.id, path.replace(/\/$/, '')));
		const guard = () => this.current === base && clean() && !affected.some(resource => this.busy(resource));
		return this.edit(projectURI(base.id), tree => {
			if (!guard()) {
				throw new ProjectError('conflict');
			}
			tree.files.clear();
			tree.directories.clear();
			for (const [path, bytes] of changes.files) {
				tree.files.set(path, bytes);
			}
			for (const path of changes.directories) {
				tree.directories.add(path);
			}
		}, guard);
	}

	private edit(resource: URI, change: (tree: Tree, path: string) => void, guard?: () => boolean): Promise<void> {
		return this.queue.queue(async () => {
			const [base, path] = this.resolve(resource);
			const files = new Map(base.files);
			const directories = new Set(base.directories);
			change({ files, directories }, path);
			const changes: IFileChange[] = [];
			const record = (key: string, type: FileChangeType) => changes.push({ resource: projectURI(base.id, key), type });
			for (const key of base.directories) {
				if (!directories.has(key)) {
					record(key, FileChangeType.DELETED);
				}
			}
			for (const key of base.files.keys()) {
				if (!files.has(key)) {
					record(key, FileChangeType.DELETED);
				}
			}
			for (const key of directories) {
				if (!base.directories.includes(key)) {
					record(key, FileChangeType.ADDED);
				}
			}
			for (const [key, value] of files) {
				if (base.files.get(key) !== value) {
					record(key, base.files.has(key) ? FileChangeType.UPDATED : FileChangeType.ADDED);
				}
			}
			const latest = await this.store.open(base.id);
			// A lesson-only save may have advanced the revision. Never replace newer file bytes.
			if (latest.recovered || (latest.revision !== base.revision && (guard || !sameFiles(base, latest)))) {
				throw new ProjectError('conflict');
			}
			const next = { ...latest, files, directories: [...directories] };
			const revision = await this.store.save(latest, next, undefined, guard);
			this.current = { ...next, revision };
			this.clock = Math.max(Date.now(), this.clock + 1);
			for (const item of changes) {
				this.times.set(this.resolve(item.resource)[1], this.clock);
			}
			this.events.fire(changes);
			this.changed.fire();
		});
	}

	async writeFile(resource: URI, bytes: Uint8Array, options: IFileWriteOptions): Promise<void> {
		const data = new Uint8Array(bytes);
		return this.edit(resource, ({ files, directories }, path) => {
			if (!path || directories.has(path)) {
				throw failure(FileSystemProviderErrorCode.FileIsADirectory);
			}
			if (!options.create && !files.has(path)) {
				throw failure(FileSystemProviderErrorCode.FileNotFound);
			}
			if (!options.overwrite && files.has(path)) {
				throw failure(FileSystemProviderErrorCode.FileExists);
			}
			files.set(path, data);
		});
	}

	mkdir(resource: URI): Promise<void> {
		return this.edit(resource, ({ files, directories }, path) => {
			if (!path || directories.has(path) || files.has(path)) {
				throw failure(FileSystemProviderErrorCode.FileExists);
			}
			directories.add(path);
		});
	}

	rename(from: URI, to: URI): Promise<void> {
		return this.edit(from, ({ files, directories }, path) => {
			const [, target] = this.resolve(to);
			if (!path || !target || target.startsWith(path + '/') || this.busy(from) || this.busy(to)) {
				throw failure(FileSystemProviderErrorCode.NoPermissions);
			}
			if (files.has(target) || directories.has(target)) {
				throw failure(FileSystemProviderErrorCode.FileExists);
			}
			if (!directories.has(path) && !files.has(path)) {
				throw failure(FileSystemProviderErrorCode.FileNotFound);
			}
			for (const key of [...directories, ...files.keys()]) {
				if (key === path || key.startsWith(path + '/')) {
					const destination = target + key.slice(path.length);
					if (directories.delete(key)) {
						directories.add(destination);
					} else {
						files.set(destination, files.get(key)!);
						files.delete(key);
					}
				}
			}
		});
	}

	delete(resource: URI, options: IFileDeleteOptions): Promise<void> {
		return this.edit(resource, ({ files, directories }, path) => {
			if (!path || this.busy(resource) || options.useTrash) {
				throw failure(FileSystemProviderErrorCode.NoPermissions);
			}
			if (!directories.delete(path) && !files.delete(path)) {
				throw failure(FileSystemProviderErrorCode.FileNotFound);
			}
			for (const key of [...directories, ...files.keys()]) {
				if (key.startsWith(path + '/')) {
					if (!options.recursive) {
						throw failure(FileSystemProviderErrorCode.NoPermissions);
					}
					directories.delete(key);
					files.delete(key);
				}
			}
		});
	}

	importFiles(id: string, entries: Pick<ProjectContents, 'files' | 'directories'>): Promise<void> {
		return this.edit(projectURI(id), ({ files, directories }) => {
			for (const key of entries.directories) {
				if (files.has(key)) {
					throw failure(FileSystemProviderErrorCode.FileExists);
				}
				directories.add(key);
			}
			for (const [key, value] of entries.files) {
				if (directories.has(key) || files.has(key) || this.busy(projectURI(id, key))) {
					throw failure(FileSystemProviderErrorCode.FileExists);
				}
				files.set(key, value.slice());
			}
		});
	}
}
