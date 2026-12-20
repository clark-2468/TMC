# Phase 5 · Optional AI, security and performance

[Readiness assessment](web-phase-5-readiness.md) · [Migration guide](web-migration.md) · [Merged Phase 4 evidence](web-phase-4-validation.md#merged-branch-verification)

## Phase 5A baseline and data flow

The owner approved the provider-free baseline, mock tutor and generator, security and performance review, and caching feasibility assessment. The approved limits are 1,000 characters for a question or topic, 4,000 characters for an optional draft excerpt, 16 KiB for the encoded request and 1 MiB for lesson import. Live providers, external model requests, credentials, sign-in, brokers, service workers, caching implementation and releases retain separate approval gates.

The actual integration baseline is `a1413d7b4b26dc625921e3f4565a3ffa6285426d`, tree `982c68552fd6f1fe24f65141e1536e1a4811608d`. It is the manual #34 documentation squash on verified Phase 4 commit `cea806ab17cc48b9346258b68a786db40cf27b17`. Only the five reviewed Markdown files changed. The verified package and frozen dependency inputs carry forward. [PR #34](https://github.com/clark-2468/TMC/pull/34) · [Phase 4 implementation CodeQL](https://github.com/clark-2468/TMC/actions/runs/50513304572)

| Existing path | Audit finding and Phase 5 constraint |
| --- | --- |
| Tutor | The shared lesson editor constructs the tutor. On an explicit Ask Tutor action, the tutor reads the question, discovers an OpenAI model, then asks for confirmation. The payload contains the step title, instructions and question, with the draft controlled by a checkbox. Use a default-off web capability and show an exact immutable preview before the mock receives a request. |
| Generation | The shared action discovers an OpenAI model before confirmation. It sends a topic and static instructions, then parses the returned text with the v1 validator and opens an unsaved editor. Keep that review path and require a completed reply for the web mock. |
| Model discovery and send | `selectLanguageModels` resolves the vendor and may activate an extension before showing available models. The service logs model selection and records provider usage telemetry on the live request path. Model configuration and credentials belong to that provider. The existing desktop flow remains available. Web mock requests use the same response contract locally, without registering or activating an extension provider. |
| Model response | The shared desktop stream reader can return buffered text on some failures. A complete terminal result, byte bounds and cancellation are required for web model output. Tutoring advice uses plain text. A generation candidate must pass the current v1 validator before review. |
| Python, project files and recordings | Python uses a separate credential-free site and bounded private port. Recording buffers live in their view and callbacks. Lesson autosave stores the draft and exercise state. The recorder has no link to the model service, and its output is outside project persistence and export. Keep selected source, datasets, output, trace and project authority separate from the mock. |

The browser audit runs real packaged lesson and project commands in disposable contexts. It allows only GET and HEAD to the exact loopback application and optional runner origins. It rejects attempts at other requests and sockets, and asserts that no service worker starts or remains registered in the application. Failure diagnostics contain only the method or connection type and origin. A synthetic recording computes an output marker from two strings and the harness checks for the resulting marker in IndexedDB and Web Storage. This verifies the sampled browser storage in these scenarios. The worker isolation suite and code-path review provide separate evidence.

```sh
node scripts/test-tmc-web.mts --audit-ai
node scripts/test-tmc-web.mts --audit-ai --python
```

Use the pinned tools and verified assets from the Phase 4 build record. Keep any browser support and resource claims tied to the observed configuration.

Both packaged runs passed using Node 24.22.1 and Chromium 156.0.8078.79. The unconfigured workbench completed all five lessons, saved draft and answer recovery, Explorer editing and ZIP restoration. The configured workbench completed recording and playback, nested project execution, reviewed ordinary write-back, discarded recording writes, and all seven scientific library scenarios with PNG export. The output marker was absent from IndexedDB and Web Storage. Both runs reported zero outbound requests, sockets and service workers. Strict harness types and targeted lint passed. The earlier Playwright service-worker blocking option injected a read in each opaque frame. The audit now observes registrations and leaves the sandbox intact.

The verified 2,351-file inventory matched the Phase 4 staged package byte for byte. Its SHA-256 is `a31e5c480c805e5edfbc4e6944ef82ad3accb4ac1dee3802fc203133f93c723b`. The largest individual asset remains 25,159,994 bytes, leaving 1,054,406 bytes below 25 MiB.

[PR #35](https://github.com/clark-2468/TMC/pull/35) passed Chromium and all three CodeQL analyses plus the aggregate check. Its trial merge reproduced the reviewed tree `ccde7cb95c3c4fa65cdece921b86c0b71d6b9124`.

## Phase 5B mock tutor boundary

Only a trusted workbench construction option of `tmcLessonAI: 'mock'` enables the local browser tutor. The default web path has no tutor or provider discovery. Direct invocation of the desktop generation command on web returns before selecting a provider. The desktop tutor continues using its existing model and consent flow.

The user sees the exact UTF-8 JSON payload, its byte count and the local destination before approving one request. The payload allow-list contains the question, lesson objective, step title and instructions, and an explicitly enabled primary draft selection. Selection sharing resets to off. The application captures at most 4,000 UTF-16 units of selection, conservatively satisfying the character limit, and preserves a complete surrogate pair boundary. It visibly escapes Unicode direction controls so the preview preserves field order. It rejects an encoded payload above 16 KiB before confirmation.

The in-process mock uses the existing language-model reply type and a fixed tutorial suggestion. It has no network client, provider activation, telemetry, credential store or Python access. The confirmed immutable snapshot is the only input. Replies require successful terminal completion and at most 8 KiB of UTF-8 text. The tutor displays the text inertly. Cancellation, draft changes and lesson navigation detach the pending attempt. The one-minute limit matches the existing tutor deadline.

The source workbench passed the mock tutor preview, denial, explicit selection, one-shot consent and stale-lesson scenarios in Chromium. The provider-free source run passed all five lessons, draft recovery, Explorer and fresh-context ZIP restoration. Both runs passed the local-only network audit. The 13 focused browser unit tests covered UTF-8 limits, immutable consent, malformed and incomplete replies, cancellation, timeout and the existing trace model.

## Phase 5C mock lesson generation

The web command is available only when the trusted host enables the local mock. The same guard applies to direct command execution. The learner reviews the exact topic and fixed v1 format instructions before a send. The topic uses the tutor's 1,000-character limit and 16 KiB request envelope. No lesson state, Python output, project files or recordings enter the request.

The browser mock returns a fixed sample. After successful terminal completion, the workbench checks the 1 MiB UTF-8 ceiling and parses the candidate with the existing strict v1 validator. It rejects generated animations to preserve the distinction between authored examples and observed learner execution. The ordinary v1 import path continues to accept valid authored frames. Valid output opens as an unsaved JSON document for explicit review, saving and import. The confirmation never imports the result or runs its Python code.

Sixteen focused Chromium unit tests passed, including the generation request field allow-list, malformed and oversized replies, strict v1 fields, literal markup in JSON and rejection of generated frames. The client types, strict harness types, targeted lint and source build passed.

The source workbench passed tutor and generator consent and denial. Invoking the generation command from the palette and approving the preview opened one unsaved JSON draft, without an imported lesson or Python output. The same run observed no outbound requests, sockets or service workers.

## Phase 5D security and performance review

### Regression and privacy

The complete candidate uses the workbench-side mock capability. The default packaged host exposes neither mock UI entry. The same runtime guard checks direct generation commands before the code obtains the live model service. On opt-in, the local adapters consume the exact confirmed byte-bounded snapshot. They use an in-process response contract with access limited to the confirmed payload and cancellation token. Tutor advice is rendered as text. Validation-only generator output uses the existing untitled JSON editor, with its normal workbench dirty-editor handling. The topic is absent from the fixed mock document. Files and Python execution still require their own explicit actions.

The quick-input path uses a disposable input box. The workbench disposes of the request after the operation. The tutor retains its displayed reply in the current view until another question, navigation or disposal. Tutor context is limited to the previewed question, objective, step title and instruction, with an optional user-selected primary draft excerpt. The default preview in the mock browser test contains none of the synthetic embedded instructions from the draft. The selected preview contains only the selected line. The generation preview receives a topic plus fixed v1 instructions. Datasets, other files, traces and runtime output stay in their existing project and execution paths. An application-level capability gate controls only the two TechMeCoding actions. The general Code - OSS provider registry stays outside this feature.

The configured and unconfigured source audits and the mock source browser tests passed. Client and build tooling types, strict harness types, targeted lint, 42 selected Chromium unit tests and 66 Node build regressions passed. Project coverage included conflicts, storage denial and quota errors, validated write-back, rollback, ZIP restoration, draft and exercise recovery and five published lessons. The standalone isolated site passed its policy, asset and private-message boundary checks. CPython 3.14.2 matched the pinned browser observations, and the desktop trace path matched event and line order. Browser runs used synthetic data. Existing fixtures tested keyboard seeking, reduced motion, narrow viewport, live input and project and scientific traces.

### Dependencies and policy

The root, build and remote pnpm registry audits reported 60, 13 and 26 advisory records respectively, with zero critical records and no cross-spawn advisory. The two standalone SDK npm lock audits reported zero findings with optional native binaries excluded. These registry snapshots describe the frozen graphs. The default-branch alert inventory and reachable web-package inputs each require separate review. GitHub rejected the fresh Dependabot API read with HTTP 403. Keep the owner's previous manual confirmation for the four closed cross-spawn alerts. The verified locks remain pinned to cross-spawn 6.0.10 and 7.1.2 in root, and 7.1.2 in build and Claude. The separate semver advisory still appears on 55 root, six build and one remote importer paths. Lockfiles, package manifests, runner policy, production execution and storage limits match the baseline. [Cross-spawn evidence](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration) · [Semver investigation](security-remediation/2026-12-16-semver.md)

### Sample method

Use Node 24.22.1, pnpm 12.16.0 and pinned Chromium 156.0.8078.79 on the Linux x86-64 test workspace with a two-CPU cgroup budget and 8 GiB memory limit. The browser tests use local loopback services. Fresh application samples start with a new browser context and their paired reloads use the same context. Workbench timing ends when the shell becomes visible. Transfer, encoded and decoded resource bytes describe available same-origin entries up to that point. Deferred resources, network transport and CDN settings require separate measurements.

The Python benchmark runs a small synthetic trace fixture on the isolated site. Twenty ordinary and twenty recorded runs each use fresh contexts. Twenty warm pairs alternate order in one already primed context. Every run starts a fresh sandbox and Python worker, checks verified input bytes, executes the same program and confirms termination. Time to first trace event measures receipt of the first batch. The heap metric samples the application renderer after collection. The Linux process-tree PSS metric samples Chromium at one-second intervals and captures approximate peak proportional memory, including sandbox and worker processes. A separate CPU-throttled smoke check covers recovery only.

| Isolated Python scenario | Samples | Start ms, median / p95 | First output ms, median / p95 | First trace batch ms, median / p95 | Finish ms, median / p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fresh context, ordinary | 20 | 4,782 / 6,859 | 4,802 / 6,874 | — | 4,813 / 6,881 |
| Fresh context, recorded | 20 | 4,987 / 6,127 | 5,082 / 6,216 | 5,057 / 6,205 | 5,096 / 6,255 |
| Reused context, ordinary | 20 | 4,433 / 5,424 | 4,450 / 5,446 | — | 4,468 / 5,458 |
| Reused context, recorded | 20 | 4,323 / 5,578 | 4,409 / 5,692 | 4,398 / 5,658 | 4,418 / 5,706 |

P95 uses nearest rank. Recorded samples retained 46 observations in five batches, 14,026 bytes of trace wire data and at most 16 events per batch. Reused-context recorded total time reached 8,432 ms in the slowest sample. The process-tree peak reached 852,554 KiB PSS. After collection the application renderer heap was 608,964 bytes before the warmed series and 865,460 bytes after it. The CPU-throttled smoke test completed. These are fixture observations on one machine. A hard heap ceiling and mobile support require separate evidence. Fresh and reused samples have spread large enough that the small differences between ordinary and recorded medians are not a general performance guarantee.

The source multi-file seek loop measured 39 positions at 0.22 ms median and 1.09 ms maximum for synchronous rendering without rerunning Python. One source scientific run completed in 37.1 seconds including picker automation and the recorded counterpart took 41.8 seconds including figure download. Both used all seven libraries and produced two figures. Report these as single-run smoke timings. The disposable profile reported a quota of 10,737,836,405 bytes and 418,165 bytes in use at the sample point. Those browser values vary by device and profile. Existing tests exercise quota and storage failures.

### Package identity and size

The minified build embeds code checkpoint `479ecdc5c421437d29367cf99de8ae8e3b5a4610`, tree `88204a135038232506c97c203d8ba48d7c5011c3`. The Phase 5D/E evidence commit changes only Markdown after that checkpoint. Across the two staged roots and workbench there are 2,351 files totalling 294,844,791 bytes. This is an increase of 9,801 bytes over the verified Phase 4 package and stage. The largest individual asset is the 25,161,101-byte workbench bundle. Its SHA-256 is `a06e2eb8d76b9877b60d387cd60d00dbacae458a15e22ea3d8fa8eb1da74fd55`. It leaves 1,053,299 bytes below 25 MiB. The full sorted SHA-256 inventory is retained in the build evidence. Its digest is `d50361a63af9a9ab36f9d89f5a19db8d6aba86a13a5858e4b26f8c1b5d83931d`.

All 28 staged runtime and runner records match the verified baseline. This includes 26 runtime assets and the separate bootstrap and headers. Verified all 21 wheel versions, hashes, source records, embedded notices and 5,306 archive member CRCs. The runner document digest is `303616b6437e10d9c86974ff057876c0010f6af46e17ced1787f71807c144df1`. Its script hash matches the CSP, with COOP, COEP, Trusted Types and network restrictions intact. Asset size compatibility is confirmed for the tested package. Review actual HTTPS policy responses and release licensing before host deployment.

### Reproduce the reviewed evidence

Use the pinned toolchain and local verified runtime assets from the [build record](web-build.md). The browser harness starts disposable loopback hosts with synthetic data. Start from the minified package built for the reviewed source and use `--sources` for source parity.

```sh
pnpm run typecheck-client
node scripts/test-tmc-web.mts --audit-ai
node scripts/test-tmc-web.mts --python --audit-ai
node scripts/test-tmc-web.mts --mock-ai
node scripts/test-tmc-web.mts --measure-startup
node scripts/tmc-python/test.mts
node scripts/tmc-python/trace.test.mts --measure
```

The named Linux Chromium build is the verified browser for this review. Real mobile and constrained hardware, Firefox and WebKit, screen readers, fresh desktop packaging and production equivalent headers remain separate work. The source harness can report optional CSS or extension 404s and a deliberate runtime preparation failure. The packaged harness uses the actual built output and has a known optional language-detection 404.

The new minified package passed all three Chromium application modes. The default mode retained the five lessons, exercise feedback, project and ZIP recovery, and direct invocation of the disabled generator returned without prompting. The configured mode passed ordinary and recorded scientific execution, output and bounded PNGs, reviewed write-back and rollback, live input and termination. It kept the synthetic execution output out of IndexedDB and Web Storage. The opt-in mock mode passed consent, refusal, selected excerpt, stale request cancellation, and explicit review of the returned JSON. All three browser audits observed zero outbound requests, sockets or service workers. Packaged playback rendered 39 seeks at 0.15 ms median and 0.89 ms maximum. The single ordinary and recorded scientific scenarios took 38.1 seconds and 40.0 seconds respectively including picker automation, with figure download included in the recording result.

### Workbench startup comparison

| Minified package | Context | Samples | Shell visible ms, median / p95 | Transfer bytes to shell | Encoded body bytes to shell |
| --- | --- | ---: | ---: | ---: | ---: |
| Verified Phase 4 package | Fresh | 20 | 3,719 / 4,477 | 29,235,352 | 29,232,652 |
| Verified Phase 4 package | Reload | 20 | 1,283 / 1,591 | 29,235,352 | 29,232,652 |
| Phase 5 candidate | Fresh | 20 | 3,837 / 4,222 | 29,242,124 | 29,239,424 |
| Phase 5 candidate | Reload | 20 | 1,336 / 1,585 | 29,242,124 | 29,239,424 |

The local host served uncompressed bodies and the measured reload transferred the same bytes as the fresh load. Candidate transfer grew by 6,772 bytes to the measured shell. The candidate fresh median rose by 118 ms and reload median by 53 ms, with overlapping observed ranges across sequential batches. Peak sampled Chromium PSS for startup was 532,791 KiB for the baseline and 543,512 KiB for the candidate. These differences need repeat measurements on representative devices to establish a regression. The phase retains the existing production configuration and resource ceilings. The measurements favour investigating transfer and runtime startup at the host rehearsal before changing trace capture or worker budgets.

## Phase 5E static cache feasibility

Versioned static caching is a candidate for a separately approved experiment. The workbench, runner, runtime, wheels and response policies must be tied to one release manifest. Carry the exact same cache partition and eligibility rules through staging, rollback and any host adapter. Keep the Python runner isolated on its own site. It needs no service worker and must retain its credential-free, integrity-verified transfer from the application.

| Design | Acceptance evidence before implementing or claiming offline support |
| --- | --- |
| Content-addressed static allow-list | Cache only reviewed GET responses for exact release asset paths. Verify digest, MIME type and isolation-relevant headers against the manifest. Exclude redirects, opaque responses, mutable entries, user URLs, prompts, generated drafts, project files, datasets, recordings and credentials. |
| Release activation | Validate a complete candidate in a separate cache before publishing its ready marker. Keep the current manifest intact during interrupted downloads or quota errors. Pin active tabs to the manifest that started them. Leave existing network-only startup operational when caching is disabled. |
| Cross-site isolation | Keep application scope separate from the runner origin. Verify COOP, COEP, CORP, frame CSP, CSP script hashes and Trusted Types at the target host on cache hits, misses and resumed downloads. Check integrity on worker boot even when assets were cached. |
| Recovery and rollback | Test interrupted fetch, mixed manifests, corrupt bytes, eviction, new/old tabs, failed worker update, offline reload and rollback to the previous verified release. An incomplete offline release needs an explicit error and a recovery path. Stored projects must survive cache replacement. |
| Storage and performance | Estimate the extra space for two release generations. Measure startup, installation, eviction and recovery on real devices, slow links and private profiles. Compare against normal HTTP caching and retain the existing project and execution limits. |

Phase 5 uses ordinary browser caching in benchmark reloads. Service worker, managed offline caches, live models, new services, release and expenditure retain their separate approval gates.

## Merged branch verification

On 20 December 2026, the owner manually squash-merged all four Phase 5 implementation PRs into `web-migration`. GitHub reported the four merges and the final ref at `9d7b95b83468f2008048c4fc496991fb246f50f7`. Git verified each sole parent in order from the original baseline `a1413d7b4b26dc625921e3f4565a3ffa6285426d`, plus exact tree equality and the reviewed incremental binary patch for each squash.

| PR | Final reviewed head | Actual squash | Verified tree |
| --- | --- | --- | --- |
| [#35](https://github.com/clark-2468/TMC/pull/35) | `df91250a6b30146bb7049e84b3219f95fb3b6906` | `7b300883a397d11fd3e12d1b87dabae0d2245ccb` | `ccde7cb95c3c4fa65cdece921b86c0b71d6b9124` |
| [#36](https://github.com/clark-2468/TMC/pull/36) | `8b2ec60e22c1608fa3ee15094e2e1aa1469970dc` | `aa8c7294aed06c8364572cc7e68480bcd233029b` | `c0863035dc7553ed593c2c643ec31896817c7298` |
| [#37](https://github.com/clark-2468/TMC/pull/37) | `b40f9edfa6e01da9b39fc2842a3ba6b2ad2d3d7c` | `a86ff5bcbd64506bddd97740b3af4f0caaa1ad49` | `73b29d2e91187e0352cd9403fdf30ab36a3fd6ed` |
| [#38](https://github.com/clark-2468/TMC/pull/38) | `cfc83f7183bae807da0840feb7dd7618e65c1f57` | `9d7b95b83468f2008048c4fc496991fb246f50f7` | `36e4bea069e441955c60862988886d5808dbb546` |

The final tree is identical to the cumulative review at `e25b17651f7a5ec50690c8ccdb42a2a3fe130237`. It differs from the retained minified build input `479ecdc5c421437d29367cf99de8ae8e3b5a4610` only in this Markdown file. Package manifests, lockfiles, runner, runtime asset sourcing and production Python boundaries match the baseline. The identical inputs justify reusing the full type and lint checks, 42 Chromium unit tests, 66 build regressions and 80 measured isolated Python runs from four 20-sample scenarios.

| PR | Checks on the final PR head | Checks on the actual squash |
| --- | --- | --- |
| #35 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50525191064) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50525190888) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50608690105) |
| #36 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50609087210) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50609087195) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50620757410) |
| #37 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50620901729) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50620901723) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50632919293) |
| #38 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50633073985) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50633073961) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50638512321) |

All five checks passed on each final PR head, including the three CodeQL analyses and aggregate check. The dedicated hosted Chromium workflow runs on pull requests. The post-merge CodeQL workflow covers JavaScript/TypeScript, Python and GitHub Actions on each actual squash.

### Package and runtime identity

Revalidated every one of the 2,351 files against the reviewed inventory by exact path, size and SHA-256. The package and staged runtime total 294,844,791 bytes. The largest file leaves 1,053,299 bytes of headroom below 25 MiB. Verified all 21 wheel hashes, versions, provenance records and notices, and 5,306 ZIP member CRCs. The 26 runtime assets match the earlier verified stage. The runner document digest remains `303616b6437e10d9c86974ff057876c0010f6af46e17ced1787f71807c144df1`, and the inline script and staged CSP agree. [Package record](#package-identity-and-size) · [Build and check commands](web-build.md#phase-5-merged-package-and-checks)

### Post-merge browser, security and privacy

The default, mock and configured audits ran from `9d7b95b83468f2008048c4fc496991fb246f50f7` against the verified retained package, with Node 24.22.1, pnpm 12.16.0 and Linux Chromium 156.0.8078.79. The harness reported zero outbound requests, sockets and service workers in all three modes. It exercised these synthetic scenarios:

- Default host lesson import and recovery, all five lessons, direct invocation with the generator disabled, Explorer editing and ZIP recovery in a fresh browser context.
- Mock-only consent, denial, the explicitly selected excerpt, stale lesson handling, and opening a validated JSON draft for manual review.
- Configured Python readiness and recovery from a deliberate asset response failure, live input, Stop, Reset, project imports, reviewed write-back and rollback, multi-file traces, all seven scientific libraries and bounded PNG downloads. The synthetic recorded output was absent from the sampled IndexedDB and Web Storage.

The standalone isolation suite also passed its policy, integrity, message validation, input, error, memory recovery, output limit and termination checks. The trace harness reproduced exact CPython 3.14.2 observations and desktop event and line parity. The recorded fixture still produced 46 events, and the cancellation, timeout and subsequent clean execution checks passed.

The packaged test still reports an optional language-detection 404. Lesson and runtime assertions passed. The GitHub integration returned HTTP 403 for the Dependabot and code-scanning alert inventories. The linked workflow conclusions establish CI execution, and the owner's earlier direct verification remains the closure evidence for the four cross-spawn alerts. The alerts outside that verified set and the independent semver investigation remain release review items.

### Post-merge performance repeat

The startup repeat used the same verified minified bytes, loopback harness, toolchain and two-CPU workspace budget. Each fresh browser context was paired with a reload. P95 uses nearest rank.

| Context | Samples | Reviewed shell visible ms, median / p95 | Post-merge shell visible ms, median / p95 | Post-merge transfer bytes to shell |
| --- | ---: | ---: | ---: | ---: |
| Fresh | 20 | 3,837 / 4,222 | 11,044 / 12,629 | 29,242,124 |
| Reload | 20 | 1,336 / 1,585 | 6,311 / 7,610 | 29,242,124 |

Both runs transferred the same bytes to the measured point. The post-merge startup series reached 665,628 KiB peak sampled Chromium PSS, compared with 543,512 KiB for the reviewed series. The single packaged scientific scenarios took 83.8 seconds ordinary and 95.3 seconds recorded in the repeat, compared with 38.1 and 40.0 seconds previously, including picker automation and the recorded figure download. Packaged playback measured 39 synchronous seeks at 0.17 ms median and 7.35 ms maximum. The local startup harness logged background request cancellations during reload and completed all 40 measurements.

The same build had materially different timings between sessions. The cause was not isolated and the measurements do not establish production latency or a release budget. Retain this variance as an unresolved risk, compare runs on an idle representative host with production-equivalent serving, and establish a budget before changing any execution limit. The four earlier 20-sample isolated Python series remain the detailed reference for this exact runner and source.

### Acceptance and subsequent decisions

| Approved scope | Evidence and limits |
| --- | --- |
| 5A · Provider-free baseline and data flow | Default workbench retains lessons, local projects, recovery and opt-in browser Python. The audit constrains the model context boundary and confirms local-only communication for the exercised browser modes. |
| 5B · Mock tutor | Trusted host opt-in and one-shot consent to the exact reviewed payload. Approved bounds remain 1,000 characters for the question, 4,000 for the optional excerpt, 16 KiB for the UTF-8 request and 8 KiB for the reply. Reused unit and refreshed packaged checks cover denied consent, stale replies and inert advice. |
| 5C · Mock generator | Scope is topic plus fixed format, with the same request envelope and the existing 1 MiB v1 lesson limit. The completed response must validate before an unsaved JSON draft opens. Import and execution remain separate learner actions. |
| 5D · Security and performance | The retained manifest, runtime policies, dependency inputs and reviewed execution limits match. Representative local Chromium timings and PSS are recorded with sample counts, alongside the fresh packaged and isolation checks. Real-device performance and hard browser memory limits require separate evidence. |
| 5E · Integration and cache feasibility | All four squashes and incremental patches exactly match the reviewed implementation. This phase covers static-cache feasibility. Service workers, disconnected installation, mixed-version recovery, eviction and rollback need separate approval and implementation evidence. [Cache feasibility](#phase-5e-static-cache-feasibility) |

Open release work includes additional browser engines, constrained real hardware, assistive technology, private browsing and eviction, fresh desktop packaging, production-equivalent HTTPS and isolation headers, distribution rights and dependency reachability. Live providers, identity, credentials, brokers, offline caching, public deployment, spending and integration into `main` retain independent approval gates. Phase 6 is a readiness assessment awaiting separate owner approval to implement. [Compatibility matrix](web-compatibility.md) · [Phase 6 readiness](web-phase-6-readiness.md)
