# TechMeCoding web migration

**Current release and roadmap** — [Live beta 6367d211, owner decisions, recovery and next steps](beta-6367d211/HANDOVER.md). The pre-beta status and instructions below are historical.

**Phase 6 deployment preparation integrated** | [Security evidence](web-python-security.md) · [Dependency triage](web-dependencies.md) · [Compatibility by feature and lesson](web-compatibility.md) · [Build and test record](web-build.md) · [Product requirements](../TMC_REQUIREMENTS.md)

The goal is to take a beginner from a prediction to a real, editable, multi-file Python project in a browser. Ordinary editing, execution, tracing and data analysis must work without local installation, an account, AI or uploading the project. Preserve desktop releases and real-tool instruction throughout. This document distinguishes the current baseline from proposals that need experiments and approval.

## Current integration

The owner manually integrated Phase 5 through #38 at `9d7b95b83468f2008048c4fc496991fb246f50f7`. Each squash matches the reviewed tree and incremental patch. The default browser workbench remains provider-free. A trusted host can opt into local mock tutoring and lesson generation with explicit consent. Lessons, projects, scientific execution and transient recordings use the established Phase 4 controls. [Phase 5 closeout evidence](web-phase-5-validation.md#merged-branch-verification) · [Phase 6 readiness](web-phase-6-readiness.md)

The earlier integration records cover local projects and recovery, the scientific asset inventory, and lesson and project recording on Linux Chromium. [Phase 3 checkpoint](web-phase-3-validation.md#merged-branch-verification) · [Phase 4 merged validation](web-phase-4-validation.md#merged-branch-verification)

The owner manually squash-merged Phase 6 through [#45](https://github.com/clark-2468/TMC/pull/45) at `71433b63c617ed4397c035a6befec4be6d29dcd2`. The cumulative tree `70dd3b484449a2c1ad0b53c58e7771b49af438a2` matches the reviewed candidate. The staged workbench and Python runner use two static HTTPS roots. The build-only workflow validates them on loopback and generates a private archive. Phase 7 implementation and publication require separate owner approval. [Phase 6 closeout](web-phase-6-validation.md#merged-branch-verification) · [Hosting feasibility](web-phase-6-hosting.md) · [Phase 7 readiness](web-phase-7-readiness.md)

## Starting point

The integration branch `web-migration` was created from [main at 05d7e24](https://github.com/clark-2468/TMC/commit/05d7e24c9b3d1e3d02442d3b27a20abf88666b90), following the ruleset, archive extraction, PostCSS, test tooling and Octokit changes. The supplied checkout ended at `5473712`. It was clean. The GitHub check found six open PRs, all targeting main and individually reported mergeable. None touched the lesson contribution or this documentation. Mergeability can change and does not establish compatibility between PRs.

| PRs at audit | Exposure and follow-up |
| --- | --- |
| [#11](https://github.com/clark-2468/TMC/pull/11) query, XML and test serialisation | Root and build lockfiles overlap #20 and build changes in #18. |
| [#12](https://github.com/clark-2468/TMC/pull/12) validation dependencies and [#15](https://github.com/clark-2468/TMC/pull/15) simulation Electron | Both drafts change Copilot's manifest and root lockfile. Distinguish desktop tooling from bundled extension code. |
| [#17](https://github.com/clark-2468/TMC/pull/17) source maps, [#18](https://github.com/clark-2468/TMC/pull/18) build authentication and [#20](https://github.com/clark-2468/TMC/pull/20) Zod 4 | Drafts. #17 and #20 share root dependency policy files. #20 also changes Markdown, Mermaid and remote dependencies. Retest packaging after approved updates. |

Keep feature PRs based on and targeted at `web-migration`. Before each task inspect local edits, refresh both refs, check intervening dependency changes and record tested SHAs. Integrate approved upstream fixes through reviewed changes into this branch. Never reset an existing integration branch. No desktop workflow, release tag or main ref changes are part of this baseline.

## What exists

- [Common workbench registration](../../src/vs/workbench/workbench.common.main.ts) loads [TMC](../../src/vs/workbench/contrib/techMeCoding/browser) in both products. `instructions.contribution.ts` routes JSON through `parseLesson` and Markdown/text to regular editors. `LessonEditorInput` owns a random draft identifier, per-step text models and exercise state. `LessonEditor` renders a code editor, navigation, checks, tutor and trace controls. Temporary models can be lost on close. [Save Browser Project](web-project-storage.md) opts into local draft and progress recovery.
- `python.contribution.ts` and `pythonEnvironment.contribution.ts` explicitly exclude web. Trusted local execution uses the selected interpreter, a real terminal and confirmation. `pythonTrace.ts` embeds the recorder. `recordedPythonTrace.ts` validates the file exchanged with that process. Retain those protections. A browser cannot inherit the terminal, interpreter, virtual environment, Git executable or arbitrary host paths.
- [BrowserMain](../../src/vs/workbench/browser/web.main.ts) registers user data, logs and handle storage, a temporary in-memory provider and optional HTML file access. [BrowserStorageService](../../src/vs/workbench/services/storage/browser/storageService.ts) already scopes preferences and workspace state. TMC stores projects separately in IndexedDB. [FileDialogService](../../src/vs/workbench/services/dialogs/browser/fileDialogService.ts) can offer an upload when local handles are unavailable, but that action opens editors directly and returns no URI to the lesson importer. The [Browser Project](web-project-files.md) picker supports Open as Lesson through the v1 validator. Test the general lesson importer independently.
- `product.json` names TechMeCoding. The web manifest and icons retain upstream identity. The web build packages workbench modules, workers, dependencies and extensions. A host still has to initialise the workbench. The separate [mobile build](../../build/next/MOBILE.md) packages the Agents entry. It does not deliver the TMC editor. Start with the responsive web workbench and test touch and narrow layouts there. The upstream test harness is for development only. [Windows](windows-build.md), [cross-platform releases](releases.md), [CI](ci-infrastructure.md) and [security remediation](security-remediation-log.md) remain separate evidence. The CI notes record a native v1.0.0 rehearsal. A fresh desktop smoke test remains outstanding.

## Decisions and approval boundaries

| Record | Status | Rationale and consequence |
| --- | --- | --- |
| 01 · Reuse Code - OSS and v1 | Directed | Keep the common contribution, editor models, Explorer, file service, accessible controls and parser. No new UI framework or schema fork. |
| 02 · Browser execution | Gated integration approved | Prefer pinned Pyodide in a disposable worker for standard CPython and local data. Validate import size, input, trace semantics and containment before adopting it. Do not enable untrusted code on a shared app origin. |
| 03 · Project authority | Integrated on the web | Use a dedicated IndexedDB project store with a versioned transactional manifest and an explicitly authorised, ephemeral runtime copy. Evaluate OPFS for large blobs only after measuring copy costs. Keep exports portable. |
| 04 · Isolation and input | Approved for explicitly configured hosts only | Separate credential-free site, opaque frame, disposable classic worker, COOP/COEP, Trusted Types and JSPI. Disable on unsupported hosts. Embedding, sign-in, distribution and other engines still need validation. |
| 05 · Distribution and AI | Local mock integrated · release decisions pending | Tutor and generator stay local and optional. Hosting, live provider identity, data retention and funding require separate decisions. A public deployment, domain purchase, paid usage, server execution or merge to main needs explicit approval. |

## Phase 3 decisions

The owner accepted the Phase 2 results and approved the four decisions in the [original implementation plan](https://github.com/clark-2468/TMC/blob/2232559a09cda4297a186446628b7b3bed6c4bf7/docs/techmecoding/web-phase-3-plan.md). This supersedes its initial pending status. [Phase 3A](web-project-storage.md) introduces transactional storage and opt-in lesson autosave. [Phase 3B](web-project-files.md) adds the Browser Project view in Explorer, file editing and portable backups. [Phase 3C](web-project-python.md) introduces explicit selection and reviewed write-back. [Phase 3D](web-scientific-python.md) adds on-demand verified packages and bounded PNGs. [Phase 3E](web-phase-3-validation.md) records combined validation and the subsequent merge checks.

Ordinary saves should proceed without repeated prompts. Require explicit authority for the runtime snapshot and confirmation for destructive changes, conflicts or overwriting unsaved work. Retain independent site isolation and use trusted, pinned on-demand assets. Keep unrelated dependency upgrades separate. Public hosting, paid infrastructure and integration into main require separate approval.

## Execution and project behaviour

### Run a draft or file

1. Only an approved host can enable [browser Python](web-python-security.md). Preparation does not run a lesson. Each explicit run uses a fresh opaque frame and worker. Draft and editor actions send a single bounded source snapshot. [Run Project](web-project-python.md) uses a saved entry and the selected inputs. The host keeps project identity and private lesson progress local.
2. A private port carries run-scoped, sequenced, bounded input, output and recording messages. JSPI handles interactive input. Stop discards the worker, and an external watchdog limits the run including prompts. The browser has no guaranteed hard heap ceiling. Recording batches use a versioned protocol and checked snapshot line references.
3. [Run with Libraries](web-scientific-python.md) loads the selected verified dependency set. The runtime cannot install arbitrary packages or fetch additional data. PNGs use a bounded, validated path to canvas. Project changes require review before a transactional save.

### Keep one project consistent

- Decision 03 implementation refinement · Mount one explicitly opened project on the web-only `tmc-project` file provider. Use a dedicated Explorer view and normal text editors. Keep the host workspace unchanged so an imported folder cannot become a trusted workspace, supply workspace settings or activate tasks by being imported. File identity is the project ID plus canonical path. A move publishes delete and add events together. The view uses the same transactional provider for batch imports and subtree operations.
- The [storage contract](web-project-storage.md) covers autosave, recovery, quota estimates and eviction. Preserve a separate backup. Multiple writers must pass a revision check. Conflicts require copying pending work or reopening the latest version.
- The worker mounts only selected project bytes and required parent paths under `/project`. It can also read its own runtime. The host rejects invalid results, collisions with unselected files, stale revisions and attempts to replace open or dirty files. Cancellation and failure discard incomplete changes.
- [Selection, drop and ZIP exchange](web-project-files.md#archive-contract) support browser-local transfer. Restore into a fresh project. Only include private lesson state by explicit choice. Backups are unencrypted.

### Teach from execution

The integrated Phase 4 workbench uses scoped, bounded CPython observations on the existing execution boundary. The validation record describes the limits, unsupported operations and evidence on the merged revision. [Approved assessment](web-phase-4-readiness.md) · [Phase 4 validation](web-phase-4-validation.md)

The v1 author frames retain their original source. Recording uses a bounded `sys.settrace` observer in the pinned browser runtime and preserves the desktop process path. A line event describes state before the numbered line. Author frames can describe the effects after it. The versioned protocol carries checked source and invocation identities, local and global scopes, output offsets and truncation. Backwards playback visits historical observations. Stop terminates the worker. Exercise checking uses the existing lesson data independently of observations from learner code.

## Security and privacy review

| Risk | Required controls and evidence before release |
| --- | --- |
| Python can access JavaScript, storage, network APIs and worker messaging | A same-origin worker protects responsiveness only. Retain the fresh opaque sandbox without same-origin privileges, hosted separately from the app, with reviewed worker creation and a transferred port. Verify worker loading, opaque-origin CORS, CSP inheritance and isolation in each engine. Validate sender window, channel and run identity. Never give the sandbox app cookies, tokens, project handles or other projects. Reject the design if isolation fails. |
| Data leaves via scripts, workers, redirects, sockets, requests or logging | Deny outbound access in the execution context, including dynamic script imports. Prefer parent-supplied, integrity-verified assets from a fixed manifest. Test that arbitrary requests cannot be encoded into permitted asset URLs. Review frame navigation and all channels, service workers, extension hosts and telemetry separately. Log status codes and timings without source, prompts, paths or datasets. |
| Browser policy conflicts | Require HTTPS, correct Wasm MIME and restrictive CSP for both documents and worker responses. Scope Wasm compilation permission to the runtime. Test COOP `same-origin` and COEP `require-corp` with CORP or narrow CORS, isolated workers, fonts, webviews, pop-ups and authentication. Verify actual `crossOriginIsolated`. Never disable web security to pass a test. |
| Malicious files, misleading output and resource exhaustion | Validate messages as strictly as imports, including lengths, paths and line references. No automatic execution. Render untrusted text as text, prefer bounded raster plots, reject active content, limit queues and test floods, crashes and cancellation. Worker code can tamper with its own trace or file output. The parent owns all persistence decisions. |
| Optional AI | Keep the browser mock behind the trusted host setting and the existing desktop model workflow separate. Preview the exact fields, destination and truncation before each send. Draft sharing starts off, and files, traces, outputs and datasets stay outside automatically assembled context. Treat suggestions as inert text and require a validated unsaved JSON review before lesson import. [Phase 5 consent and generator evidence](web-phase-5-validation.md#merged-branch-verification) |
| Credential exposure | The [browser shell](../../src/vs/code/browser/workbench/workbench.ts) can fall back to transparent local storage. Do not rely on it for shared or long-lived secrets. Prefer an approved delegated short-lived user session. Shared credentials would require a separately approved authenticated broker with server-side secrets, origin checks, limited requests, retention rules and spending controls. No AI infrastructure or live requests in this phase. |
| Supply chain and redistribution | Preserve lockfile policies, CodeQL and dependency alerts. Review inherited advisories for the shipped graph, bundled extensions, loaders and embedded Python separately. Generate an inventory with hashes, licences and notices for Code - OSS, extensions, Pyodide and each wheel. Review marketplace terms and upstream URLs before distribution. |

## Delivery plan

| Phase | Independently reviewable changes | Exit evidence |
| --- | --- | --- |
| 1 · Foundation | Branch, audit, build recipe and packaged lesson test | Record branch, build, limitations and observed browser results. |
| 2 · Runtime | First test isolation and pinned Pyodide with synthetic fixtures only. Then implement the service, draft and file actions, streams, input, cancellation and reset after review. | No UI stall or unintended authority. Compare variables, conditions, loops, classes, exceptions and input with CPython. Stop an infinite loop and run successfully again. |
| 3 · Projects and data | Universal import fallback, durable provider, recovery and ZIP round trip, runtime synchronisation, then pinned package groups and plots | Restore after closing, simulate quota and interruption, test conflicting edits and exact binary round trips. Pass each [package scenario](web-compatibility.md#scientific-package-validation). |
| 4 · Education | Trace capture, provenance, live highlights, scoped playback, multi-file mapping, project lesson alternatives | Compare real events with desktop, preserve v1, test every published lesson, keyboard, reduced motion and narrow layouts. Keep real-tool exercises available. |
| 5 · AI, security and performance | Provider-free baseline, mock-only tutor and generator, security and performance checks, static cache feasibility | Verify consent, v1 lesson review, no-provider operation, isolation, comparable samples, asset integrity and squash equivalence. Offline implementation and availability claims require separate approval and evidence. |
| 6 · Deployment preparation | Reviewed static host adapter, CI, inventory, checksums and rollback rehearsal | Serve the exact artefact locally with production headers. Test real browsers, accessibility and desktop regressions. No automatic deployment. |
| 7 · Release review | Reconcile every open matrix row, retained desktop dependency, security finding and documented exception | Provide signed-off parity evidence and recovery instructions. Seek separate explicit approvals for main and public release. |

## Phase 2 integration review

16 December 2026. [#21](https://github.com/clark-2468/TMC/pull/21) reached `web-migration` at `a3c94d16c26e15e855d8a59cf38b891f16d79c8e`. That is the immediate parent of the [#22](https://github.com/clark-2468/TMC/pull/22) merge `04ef21bbd968dab752f20ba4f3aeab9cb29fb45a`. The tested `web/python-runtime` head `709cd699ee23ad630168edd8bef6b375964b8a48` and merged tip both resolve to tree `8ccc752bc4917b0041158f7467bba1d7585903e3`. There is no tracked difference, including CI, dependency inputs and the sandbox implementation.

| Evidence | Result |
| --- | --- |
| Actual merged commit | Frozen root, build and remote web installs passed with Node 24.22.1, pnpm 12.16.0 and the existing supply-chain policy. Standalone Claude npm 11.19.1 ci passed without scripts or optional binaries. [Fresh audits](web-dependencies.md#default-branch-follow-up) retained other findings. No critical or cross-spawn records. |
| Runtime and lessons on the merged checkout | Reused the byte-identical source tree’s minified package. In Linux Chromium 156 the deliberate 503 and reset, explicit Run, Unicode input, responsive editing, loop termination and editor recovery passed. Without opt-in, all five lessons passed and an unsupported version was rejected. The known optional language-detection 404 remains. |
| Merged security checks | Re-staged the runner and assets. Contents matched the earlier stage byte for byte. Checked CSP script hash, policy and isolation headers. Re-ran the protocol assertions and the live probe, malformed reply and authority fixtures. See [security scope](web-python-security.md#merged-branch-verification). |
| Reused evidence at the identical tree | Client build, client and build type checks, strict runtime script check, eight lesson unit tests, 72 Node regression tests, full standalone isolation suite, [browser CI](https://github.com/clark-2468/TMC/actions/runs/49846629071) and [three PR CodeQL analyses](https://github.com/clark-2468/TMC/actions/runs/49846628911) passed. No second compilation or full stress run. |
| Package inventory rechecked | 2,323 files and 240,173,476 bytes for the minified web output. Including the staged assets, runner and headers gives 2,330 files and 253,712,359 bytes. Largest file 25,159,994 bytes, leaving 1,054,406 under 25 MiB. No distribution approval. |
| Independent security work | [Windows evidence and four verified fixes](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration) on main `62a4362fbd90b5933a8d0cc87e48fef8b00bdd55`. Both branches have identical affected locks. Keep the [semver recommendation](security-remediation/2026-12-16-semver.md) separate. |

**Phase 2 complete for the approved gated scope.** [Post-merge CodeQL on web-migration](https://github.com/clark-2468/TMC/actions/runs/49870295929) passed JavaScript/TypeScript, Python and Actions. [Post-merge CodeQL on main](https://github.com/clark-2468/TMC/actions/runs/49870324102) also passed. No production host, sign-in, hard heap cap, cross-browser, mobile, native packaging or redistribution clearance follows from these results. Retain the [residual risks](web-python-security.md#residual-risk-and-approved-scope).

The owner subsequently approved the [four Phase 3 decisions](web-phase-3-plan.md). See [Phase 3 validation](web-phase-3-validation.md) for tested feature heads and remaining limitations.

### Continuation

The original documentation checkpoint is `2232559a09cda4297a186446628b7b3bed6c4bf7`. Preserve the separate semver investigation. Both Phase 2 monitoring tasks are paused. No further evidence is required for the four confirmed Dependabot fixes.

The Phase 5 implementation and its acceptance evidence establish the baseline for Phase 6 deployment preparation. Preserve the independent semver investigation and existing release approvals. Phase 6 readiness proposes a local two-origin rehearsal and release checks, with production hosting, live providers, service workers, offline implementation and distribution subject to separate decisions. [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification) · [Phase 6 readiness](web-phase-6-readiness.md)
