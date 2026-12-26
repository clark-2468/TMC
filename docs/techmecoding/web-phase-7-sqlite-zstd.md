# Phase 7 · SQLite and Zstandard in the Pyodide core

**Keep release on hold for both libraries.** SQLite 3.39.0 falls in the native CVE-2025-6965 range and includes several optional modules covered by later advisories. Zstandard 1.5.7 falls in the CVE-2026-124851 range and CPython uses the streaming decoder. No exact binary backport evidence was found. These are affected inputs with accessible APIs. The checks below did not test exploitability or demonstrate a disclosure.

Reviewed on 26 December 2026 against `web-migration` at `1148ac5476d52fe2cc932ecb65a024f198233273`. Reuse the [runtime identities](web-migration-handover-evidence.md#separately-bundled-sqlite) and [core asset pins](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts). This review concerns the configured Python runner. Both app modes carry the bytes. Node SQLite and the separate Pillow candidate cannot remediate these copies.

The [advisory index](validation/phase-7-core-advisories.tsv) pins 23 published CVE records by commit and SHA-256. The SQLite selection includes records identified through the [Debian package changelog](https://deb.debian.org/debian/pool/main/s/sqlite3/sqlite3_3.55.0-1.debian.tar.xz). It is a scoped review. Refresh applicable advisories before selection and reconcile the SQLite maintainer's [assessment](https://www.sqlite.org/cves.html), which returned HTTP 403 here.

## SQLite

The [SQLite mirror](https://github.com/sqlite/sqlite/tree/47d8c40ca522babfadf3f774d9869cf5f6a5896e) records VERSION 3.39.0 and manifest.uuid `14e166f40dbfa6e055543f8301525f2ca2e96a02a57269818b9e69e162e98918`, matching the runtime source ID. Its LICENSE.md disclaims copyright. The [Pyodide recipe](https://github.com/pyodide/pyodide/blob/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/Makefile#L237-L260) builds a static library with threading disabled. The exact [autoconf archive](https://www.sqlite.org/2022/sqlite-autoconf-3390000.tar.gz) returned HTTP 403. The mirror cannot prove the builder's archive contents, generated amalgamation or downstream patch state.

The offline probe found THREADSAFE=0, MAX_COLUMN=2000, MAX_EXPR_DEPTH=1000 and MAX_LENGTH=1000000000. FTS3, FTS4, FTS5, R-Tree, Geopoly, JSON and maths are present. Connection methods include serialisation, deserialisation and authorisation. The extension loading method was absent. There is no assumption that the application itself loads arbitrary databases. Configured Python code can use these facilities.

| SQLite records | Disposition for this build |
| --- | --- |
| CVE-2025-6965 | **Hold.** Google's native SQLite record covers versions before 3.50.2. Aggregate SQL is available, and the source tree includes aggregate analysis. This resolves the earlier package-scope question. A NuGet wrapper upgrade would leave this copy unchanged. |
| CVE-2026-11822, CVE-2026-11824, CVE-2026-119373 | **Potentially affected.** FTS5 is enabled and registered. The source includes fts5MergeRowidLists. The first two records cover versions before 3.53.2 and the third before 3.54.0. Reconcile individual fixes and enabled code in the chosen build. |
| CVE-2026-119371, CVE-2026-119376, CVE-2026-119591 | **Potentially affected.** SQL expression processing is available. The configured depth limit alone does not exclude the reported stack issues. The source contains countOfViewOptimization. |
| CVE-2026-119377, CVE-2026-119378 | **Potentially affected.** Authorisation callbacks are exposed and R-Tree is registered. Do not rely on SQLite authorisation for runner isolation. |
| CVE-2026-119375, CVE-2022-35737 | **Open.** Verify the applicable database and WAL modes for the virtual filesystem and the native formatting call paths respectively. The observed Python length limit is insufficient to clear all native callers. |
| CVE-2023-7104, CVE-2026-50813, CVE-2026-119379 | **Session extension excluded in the observed build.** Neither ENABLE_SESSION nor ENABLE_PREUPDATE_HOOK appears in the compile options. The [3.39.0 option list](https://github.com/sqlite/sqlite/blob/version-3.39.0/src/ctime.c) reports these flags when enabled. |
| CVE-2026-119372 | **Build exclusion.** ENABLE_FTS3_PARENTHESIS is absent from the same option list. FTS3 and FTS4 alone do not satisfy the advisory. |
| CVE-2025-29087, CVE-2025-3277 | **Function exclusion.** No concat_ws registration in the fresh runtime or corresponding name in the reviewed C sources. The former record starts at 3.44.0. |
| CVE-2025-29088, CVE-2022-46908 | **Version or component exclusion.** The first record covers 3.49.0. The latter concerns SQLite's native CLI safe mode. Pyodide builds the library. Python's sqlite3 module entry point is separate. |
| CVE-2024-0232, CVE-2026-119374, CVE-2025-7709 | **Evidence against the named paths.** Across 396 regular .c and .h files in the mirror tag, searches for jsonParseAddNodeArray, fts5DoSecureDelete and tombstone respectively returned no matches. The last record also specifies a later version. Preserve the source qualification caveat for generated code and equivalent implementations. |

## Zstandard

[Meta's release advisory](https://github.com/meta/zstd/releases/tag/v1.6.0) identifies CVE-2026-124851. The CNA specifies 1.5.1 through 1.5.7. The [CPython decompressor](https://github.com/python/cpython/blob/v3.14.2/Modules/_zstd/decompressor.c) calls ZSTD_decompressStream and the local Python API completed a normal round trip. The upstream fix appears in 1.6.0. This is a remediation reference only. No replacement version has been selected.

The [source-deps input](https://github.com/python/cpython-source-deps/tree/eef946ae8cf1591c0e5cc5f43486210768647c2e) matches [upstream 1.5.7](https://github.com/meta/zstd/tree/f8745da6ff1ad1e7bab384bd1f9d742439278e99) across 122 regular files, including the lib/ and build/cmake/ trees and two root licence files. The [retained licence texts](web-migration-handover-evidence.md#separately-bundled-zstandard) match. Record the selected licence route and stage the applicable full notices in both packages before redistribution.

- The [build recipe](https://github.com/pyodide/pyodide/blob/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/Makefile#L209-L235) disables legacy and multithread support, programs, tests and contrib. Both support switches exist in the reviewed CMake source. The corresponding legacy and threaded fixes in the [1.6.0 changelog](https://github.com/meta/zstd/blob/v1.6.0/CHANGELOG) are outside that recipe. Confirm effective compiler settings before final exclusion.
- Dictionary and prefix APIs, context resets and parameter setters occur in the CPython wrapper. Reconcile the remaining dictionary, prefix and compression fixes against permitted settings and final objects. The wrapper has no direct sequence-compression calls. Do not infer absence of indirect native calls.
- Neither source download in the Pyodide recipe enforces a digest or shows a component patch step. None of the ten [CPython patches](https://github.com/pyodide/pyodide/tree/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/patches) mentions sqlite or zstd, case insensitive. The four sqlite3 and two compression/zstd Python files in the pinned standard library match CPython 3.14.2. These comparisons leave the compiled object provenance open.

## Reproduction

Use the five locally verified core files and the offline Node setup from the [liblzma review](web-phase-7-liblzma.md#exact-scope). Run the following in Pyodide with fetch disabled, without loading scientific wheels. The [observations](validation/phase-7-core-probe.txt) record the complete sorted options and module names followed by the ordinary query, function count, methods, length limit and frame result.

```python
import sqlite3, compression.zstd as z
db=sqlite3.connect(':memory:')
print(sorted(x[0] for x in db.execute("pragma compile_options")))
print(sorted(x[0] for x in db.execute("pragma module_list")))
print(db.execute("select count(*), json_valid('{}') from (select 1)").fetchone())
print(db.execute("select count(*) from pragma_function_list where name='concat_ws'").fetchone())
print([n for n in ('enable_load_extension','deserialize','serialize','setlimit','getlimit','set_authorizer') if hasattr(db,n)])
print(db.getlimit(sqlite3.SQLITE_LIMIT_LENGTH))
db.close()
sample=b'TMC Phase 7'
frame=z.compress(sample)
print(len(frame), z.ZstdDecompressor().decompress(frame)==sample)
```

| Observed input | SHA-256 |
| --- | --- |
| [SQLite mirror tag archive](https://github.com/sqlite/sqlite/archive/refs/tags/version-3.39.0.tar.gz) | `f5037cf915ebe1e336da357735155716a0f08eade41851be010f0a6c7be78b63` |
| SQLite LICENSE.md | `9c6479123f32a1ed50d9a0af203dfe8972e65035b0cdeef436b5f8d0924517fe` |
| [CPython 3.14.2 archive](https://github.com/python/cpython/archive/refs/tags/v3.14.2.tar.gz) | `452d758a660bf1faa31b0b5e39999721b6034421b1cb0a3a26223a344c4fa949` |
| [CPython source-deps Zstandard archive](https://github.com/python/cpython-source-deps/archive/refs/tags/zstd-1.5.7.tar.gz) | `f24b52470d12f466e9fa4fcc94e6c530625ada51d7b36de7fdc6ed7e6f499c8e` |
| [Upstream Zstandard archive](https://github.com/facebook/zstd/archive/refs/tags/v1.5.7.tar.gz) | `37d7284556b20954e56e1ca85b80226768902e2edabd3b649e9e72c0c9012ee3` |
| Both Zstandard file lists | `60bbf5c5925706a501948746424d774d9177a59dbbfd46bc7565e0ceebc3c296` |

For the file-list hash, remove the archive root, select regular files under lib/ and build/cmake/ plus LICENSE and COPYING, and sort by relative path. Hash the concatenation of each lowercase SHA-256, two spaces, the relative path and LF in UTF-8. The archive hashes identify the reviewed downloads, not vendor signatures.

**Release decision required later.** Include SQLite and Zstandard in the same core remediation assessment as [bzip2](web-migration-handover-evidence.md#bzip2-cve-2019-12900-patch-provenance) and [liblzma](web-phase-7-liblzma.md). Require exact binary backport evidence or explicitly authorised fixed inputs, repeat builds, matched notices and qualification. The independent Matplotlib and Pillow reviews remain open. No core rebuild, runtime change, redistribution or risk acceptance is authorised by this evidence.
