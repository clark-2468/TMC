# Phase 3 readiness and implementation plan

**Integrated through #28 on 17 December 2026.** The owner approved all four decisions. The [merged results](web-phase-3-validation.md#merged-branch-verification) and [compatibility matrix](web-compatibility.md#phase-3-integration) take precedence over planned exit tests below. Real eviction, full restart, additional engines, figure accessibility and a hard memory bound remain unverified or incomplete. See [combined validation, actual scope and remaining work](web-phase-3-validation.md). The acceptance tests below describe the plan. Check the evidence before treating a proposed capability as verified. See the [integration evidence](web-migration.md#phase-2-integration-review), [requirements](../TMC_REQUIREMENTS.md), [compatibility matrix](web-compatibility.md) and [execution threat model](web-python-security.md). Keep web changes in small PRs against `web-migration`. Keep desktop execution, v1 lesson validation, example playback and real-tool lessons intact. No account, server Python, learner installation, dataset upload or AI dependency.

## Approved decisions

| Decision | Approved direction | Consequence |
| --- | --- | --- |
| Project authority, decision 03 | Use IndexedDB for durable project revisions, directories and byte content on the application site. Defer OPFS until measurements justify a second store. | Works without native directories. Storage is local to this browser profile and site, can be evicted and needs a portable backup. |
| Runtime access | Explicitly run a selected entry with a preview of the authorised project files. Keep single-snapshot execution available. Imported lessons get no project access by default. | The worker can read everything selected, including data a script could print. It receives no handle, browser storage access, credentials or other projects. |
| Write-back and recovery | Stage a complete change set, show changes and require acceptance before applying Python writes. Autosave ordinary editor changes independently. | Prevents silent replacement or deletion by imported code. Conflicts require a choice. No partial application after cancellation. |
| Libraries and figures | Use reviewed, versioned, on-demand package groups and bounded PNG output. Reject arbitrary installs and active content. | Requires package provenance, licence, memory and isolation checks before enabling each group. No general network access. |

Keep direct OS directory access, broader execution privileges, cloud sync, provider-backed AI, paid services and deployment outside this approval. Request separate review for any later change of authority or isolation.

## Reviewable implementation sequence

### 1. Project storage and Explorer

- Specify a versioned manifest with an opaque project ID, current revision, explicit directory entries, file identity, relative path, byte length and content digest. Store immutable bytes separately from the manifest. Do not use a filename or a project ID supplied by Python as authorisation.
- Register a project filesystem provider in the web workbench. Use a dedicated Browser Project view within Explorer so opening an imported project cannot grant workspace trust. Use the file service and working-copy services for normal editing. Use the registered provider for atomic batch imports and subtree changes. Support stat, list, read, write, watch, move, nested and empty folders and confirmed deletion. Send file events only after commit. Keep the desktop provider unchanged.
- Canonicalise paths once. Enforce project membership for every operation. Reject traversal, absolute host paths, drive prefixes, ambiguous separators, links, reserved names and Unicode or case collisions. Preserve original binary bytes, encoding and line endings. Never flatten duplicate basenames.
- **Exit test** · Create two projects with identical names and nested files. Rename a subtree, stop mid-write, refresh, close and reopen. Verify hashes and empty directories, atomic recovery and denial of cross-project access.

### 2. Autosave, recovery and quotas

- Debounce editor, lesson draft and progress writes. Schedule flushes on step changes and visibility changes. Never depend solely on unload. Key lesson progress by project, lesson digest, format and step. Prompt before mapping a changed lesson. Keep preferences in profile storage and small view state in workspace storage.
- Stage bytes, check the expected revision and atomically advance the manifest in one transaction. Keep the previous complete revision for rollback. Recover the last verified revision after interruption. Detect missing blobs, schema upgrades and damaged manifests. Clean unreachable staged data after recovery. Use revision checks across tabs even if change notifications are missed.
- Show saving, saved, unsaved, temporary and failed states. Estimate quota before large operations and handle actual transaction failure. Offer export and user-controlled cleanup before retry. Never discard a dirty buffer or silently switch storage. Explain private browsing, eviction and site-data deletion. A persistence request cannot guarantee recovery.
- **Exit test** · Simulate concurrent tabs, a failed migration, denied persistence, quota exhaustion, damaged content and a changed lesson. Verify old revisions remain usable and unsaved work can be downloaded.

### 3. Import, export and safe restoration

- Support file selection, drag-and-drop and individual Blob downloads, including Python, text, CSV, JSON, XLSX, Markdown, images and lesson files. Use the same v1 validator for lesson import. Treat imported files as data. Do not execute extensions, tasks, notebooks, scripts or lesson code automatically. Retain workspace trust. Optional native handles require separate permission and stay in the application.
- Export one consistent revision with a versioned manifest, hashes, relative paths, empty directories and original bytes. Offer progress inclusion explicitly. Omit credentials, handles, cache, private editor state and unrelated projects. Never upload projects to make backups.
- Restore into a fresh staging area. Validate paths and archive entries, reject duplicates, links, special entries, encryption and malformed metadata. Bound entry count, depth, expanded bytes, compression ratio and time during decompression. Verify hashes before publishing a new project. Clean up on abort.
- **Exit test** · Restore a mixed binary and Unicode project into a clean browser profile and compare every path and digest. Confirm invalid archives, cancellation and storage failures leave the old project unchanged.

### 4. Python project snapshots and changes

- Extend the execution service through a separately negotiated, versioned project capability. Preserve the existing single-file protocol. On Run, resolve dirty buffers explicitly and capture the entry, model versions, revision and authorised bytes. Display the selection. Never stream files in response to arbitrary worker path requests.
- Mirror into a fresh Pyodide memory filesystem under `/project`. Keep platform libraries outside the export boundary. Set working directory, script arguments, module search path, `__main__` and `__file__`. Exercise relative and absolute virtual paths, sibling modules, packages, `open()`, `pathlib`, compatible `os` calls, bytes, text, exceptions and unit tests. Document unsupported host paths, processes, system Git and virtual environments.
- Treat worker results as untrusted. Validate run ID, sequence, revision, file count, canonical paths, hashes, types and cumulative byte limits. Stage creates, edits, renames and deletions. On acceptance, compare the snapshot to current models and disk revisions again. Offer compare, keep current or save as copy on conflicts. Never overwrite dirty editors. Publish atomically and refresh Explorer. Discard incomplete results on Stop, timeout, crash or protocol failure. Keep exceptions inspectable without committing writes.
- **Exit test** · Run the existing scores project with passing and failing tests. Edit its input during execution and check conflict handling. Exercise blocked input, infinite loops, interruption during writes, stale replies and a new run with no prior globals or files. Preserve immutable source references for future tracing.

### 5. Local data and scientific packages

Use the [standalone observations and fixtures](web-compatibility.md#scientific-package-validation) as starting evidence only. Load each group on demand through the trusted app. Resolve the full dependency graph against the pinned Pyodide ABI. Verify every digest, origin, size, licence and extraction path. Transfer verified bytes to the isolated worker. Keep package fetches independent of learner data and filenames. No generic pip proxy, CDN fallback or worker egress. Make failures retryable without damaging the project.

| Group | Product acceptance test |
| --- | --- |
| Python standard library | Round-trip UTF-8 text, bytes, quoted CSV and nested JSON. Test BOM, alternate delimiters, missing values, malformed records and explicit encoding errors. Preserve raw data and offer a separate spreadsheet-safe CSV export. |
| NumPy and pandas | Matrix product yields 11. Read scores 2, missing and 3, clean and sum to 5. Export CSV and JSON, reopen and check values, types, dates and missing-data policy. |
| OpenPyXL and pandas Excel | Review the separate OpenPyXL and et-xmlfile wheels. Bound ZIP expansion, XML, rows and cells. Reject unsupported macros and external resources. Do not evaluate formulas. Round-trip a multi-sheet XLSX with A1 equal to 42. |
| SciPy and SymPy | Solve the documented system for 2 and 3 within tolerance, check a statistical result and differentiate x² to 2x. Test cancellation and unsupported native routines. |
| scikit-learn | Fit the seeded regression fixture and predict 6 at 3 within 1e-5. Keep computation local and single-process. Never load untrusted pickled models. |
| Matplotlib | Use Agg for static figures. Plot cleaned scores, export PNG and reopen it. Check content, labels, fonts, multi-figure order and cleanup. |

### 6. Figures, budgets and release evidence

- Deliver bounded PNG results through a dedicated typed channel. Validate signature, dimensions, pixel count, image count and aggregate bytes before decoding. Reject HTML, scripts and active SVG. Use an accessible workbench panel with caption, text or table alternative, keyboard navigation, zoom, save-to-project and download. Revoke object URLs on close or reset.
- Measure the simultaneous cost of stored blobs, editor models, transferable buffers, Wasm heap, decoded tables and images. Set conservative tested caps for each operation before enabling it. Test just below, at and above each cap. Keep existing watchdogs and output limits. Do not assume termination provides a hard heap cap. Keep large packages outside entry bundles. Measure cold, warm, interrupted and offline starts, cache invalidation and the 25 MiB per-file hosting constraint.
- Keep the separate credential-free site, opaque frame, COOP/COEP, restrictive CSP, Trusted Types, JSPI and disposable worker. Test missing headers, corrupt assets, forged messages, unapproved paths, denied storage, cross-project reads and egress with synthetic data. Check that logs, telemetry and optional AI receive no project bytes. No silent fallback to server execution.
- Extend targeted CI with provider and protocol unit tests, property tests for paths and round trips, corruption and cancellation tests, and packaged Chromium project workflows. Retain all five lessons, disabled-host tests, desktop checks, frozen installs, audits and CodeQL. Add Firefox, WebKit, touch, keyboard, screen-reader and low-memory coverage. Test editing and export even when execution is disabled.
- **Exit test** · Import a project, clean data, run two modules, create a figure and workbook, resolve a conflicting edit, close the browser and restore a ZIP in a fresh profile. Verify bytes, progress, responsiveness and no data upload. Record revisions, timings, memory, package notices, unsupported cases and remaining approvals in the matrix. No public release follows from passing these tests.
