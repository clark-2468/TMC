# Phase 4 · Learning Mode and Python execution tracing

[Migration roadmap](web-migration.md) · [Approved architecture](web-phase-4-readiness.md) · [Phase 3 verification](web-phase-3-validation.md)

## Baseline and approvals

The owner approved Phase 4A–E with separate approval for material architecture changes and Phase 5. GitHub confirmed the manual #29 squash at `386388498c0afe976adb592160c39bb111cedfce`, with tree `33473f13e0dbde17bb4a79b451e171a36fa7e405` matching its reviewed head `38065be8d55c96364fd277fdb1af95b119b3fa9a`. Its sole parent is the verified Phase 3 commit `e8400400f3849e1ae08b395572d6aff6aca84914`. The 12 Markdown changes preserve the executable tree and dependencies. The existing Phase 3 implementation, isolation, asset and cross-spawn evidence applies to the starting point. [PR #29](https://github.com/clark-2468/TMC/pull/29)

## Phase 4A · Single-file feasibility

The feasibility loopback harness requested a recording of a fixed synthetic file. It used the existing credential-free origin, opaque frame, private port and worker bootstrap. The runner continued to accept the existing Phase 3 requests while the prototype ran separately. The optional trace receiver checked the current run, sequence, phase, message shape, size and event count before delivering any event. The parent retained the deadline and termination.

### Semantics

- A line event describes the values observed before that line. The fixture checks assignment and deletion, shared aliases, recursive invocations, local parameters, a shadowed global, exception propagation and handling, yields, returns and a Unicode comment.
- The first Pyodide comparison exposed the interactive last-expression wrapper in the trace. Compiling the snapshot as a script with `compile(..., "exec", dont_inherit=True)` and using a fresh `__main__` removes that wrapper. Pyodide's JSPI path still handles input. The recording experiment uses standard script syntax. Ordinary Run retains its existing evaluator.
- CPython 3.14.2 distinguishes normal returns and yields by the current opcode in the tested cases. Exception unwinds carry no return value. A resumed generator gets a new invocation segment. The prototype keeps IDs only while frames are active and labels aliases within each observation.
- Exact built-in previews use bounded recursion, visits and output. Opaque values and truncated previews carry an incompleteness flag. The observer obtains exception names with the built-in type descriptor. The fixtures exercise custom representation, equality, iteration and property hooks, including a metaclass property. No frame object, Python object or address crosses the port.
- In-script tracing can be altered by the same programme. A well-formed observation remains untrusted. The host accepts only valid source IDs and line ranges from its own snapshot map. The renderer must treat values as plain text and avoid using any event as authority.

### Protocol and resource bounds

Version 3 trace messages use the existing private port and run sequence. Each batch is an encoded array containing the first event ordinal and one to 16 observations. Each observation carries its kind, stack, local and global bindings, omission flags and optional detail. The parent tags batches with the ordered output position it has received. A separate status records completion, an exhausted trace budget or interrupted capture. Flushes preserve ordering before output, input and finish. Exhausting the recording budget ends capture immediately. The external execution deadline still applies to the worker.

Admission caps are 20,000 Python characters and 40,000 UTF-16 units, 200 events, eight stack entries, 12 bindings and 100 characters per preview. Batches are capped at 16 KiB and 512 KiB combined. The separate 64 KiB output budget and existing deadline remain in place. The controls bound producer and receiver work for accepted data. Structured cloning and Wasm execution still have browser-level memory and availability risks.

### Reproduction

The Phase 4A corpus produced 46 observations with identical scopes, values, invocation IDs and ordering in Chromium's Pyodide and native CPython 3.14.2. The existing desktop helper agreed on event kinds and source lines, with its return event covering yield and unwind cases. The object fixtures passed without invoking learner hooks. Interactive input, Stop while prompting, 200-event truncation during a loop, a 300 ms synthetic watchdog and a fresh run passed. The existing isolation suite and strict harness type check passed.

On the final loopback run, the fresh ordinary run took 4,068 ms to prepare and 4,081 ms overall. The next recording took 3,133 ms to prepare, delivered its first event at 3,183 ms and finished in 3,197 ms. It transferred five batches and held 14,119 bytes in the harness's JSON representation. Subtracting preparation gives 13 ms and 64 ms respectively for these two runs. They are individual observations with different cache conditions. The watchdog acknowledged termination in 2 ms and the parent timer advanced 31 times during the 300 ms loop. Sampled aggregate Chromium PSS peaked at 589,312 KiB across the suite. Matching memory deltas and stable timing distributions require a separate performance run.

After the frozen Phase 3 setup, use the repository's pinned Node and pnpm versions. Set `TMC_PYODIDE` to the verified core files, or let the harness fetch and verify the official archive. Set `TMC_CHROMIUM` for a compatible installed Chromium, or use the Playwright Chromium installed by the workflow. Set `TMC_CPYTHON` to an absolute path to native CPython 3.14.2 for the exact comparison and existing desktop helper test.

```sh
node scripts/tmc-python/test.mts
node scripts/tmc-python/trace.test.mts
```

Chromium runs in disposable loopback contexts, with synthetic inputs and verified assets. The native test executes only the fixed fixture. The desktop helper's existing trace-file behaviour is exercised with a temporary synthetic file. The browser experiment keeps observations in memory and reports only metrics and assertion results.

## Phase 4B · Recording and playback

In a lesson on an approved execution host, make a prediction, then choose **Record Execution**. The command captures the current draft and starts the existing isolated Python session. It shows a source excerpt with the observed line, the full captured source, local and global values, call identities, shared objects and separate standard output and error. The selected event determines the historical output position. Following the live run shows the streams as they arrive. Use the slider or previous and next buttons for individual observations. Set the playback speed before playing a completed run. The reduced-motion setting disables timed playback while keeping manual controls available.

The recording survives edits to the draft as a labelled stale snapshot. It clears on Reset, lesson navigation or close. It lives in the view and its scoped execution callbacks. The lesson model, exercise feedback, autosave and author frames keep their existing data formats. The output from a recording stays in this view. Ordinary Run still uses the regular Python output editor. Stop terminates the worker, and Pause live follow controls only the displayed event.

Experimental recording compiles the script as CPython does and treats missing frames and limited previews as unknown. It shows changes only for the same invocation or module scope. It derives new and removed bindings only from complete observations of that scope. Scientific adapters, evaluation, breakpoint suspension and stable object identity across events require separate evidence.

## Phase 4C · Selected project files and scientific runs

**Record Project** and **Record with Libraries** reuse the Explorer's explicit entry, file and library selection. The worker can read only the selected project snapshot and its isolated runtime. Python source IDs derive from the saved UTF-8 files in that snapshot. CSV, JSON and Excel inputs remain data. The combined source budget still applies across the selected modules.

The recorder associates source IDs with compiled code objects. The project import finder delegates to Python's existing path finder and wraps only exact selected source modules. It keeps the usual module cache and package initialisation rules. A module that imports the same filename from another directory has a different source ID. Reimports have separate module identities. The recorder checks the mounted bytes against its original copy before associating imported code. Dynamic code and edited temporary modules remain outside the captured source table. The workbench never navigates to a worker-provided path. The trace shows gaps around observed calls outside the selected sources. Native calls with no Python event can only be understood at the surrounding user lines.

The workbench checks the existing run sequence and then accepts only the versioned recording events or a terminal, bounded PNG result. A recorded project cannot return a filesystem tree, prompt for write-back or publish a new revision. Temporary changes disappear with the worker. The approved PNG validator and canvas renderer serve both ordinary and recorded runs. A figure belongs to its run. It has no inferred source-line association. Project previews keep text and containers opaque, while bounded scalar observations and alias labels remain available. Scientific objects use opaque previews. Explicit programme output can still contain selected data.

Chromium on the source workbench passed a selected nested package fixture with circular imports, distinct same.py paths, a caught cross-module exception, an outside-source gap and discarded writes. It also recorded the full scientific exercise covering all seven libraries, CSV cleaning, workbook creation and reopen, JSON processing and two figures. The PNG download was 23,906 bytes. The recording offered no Apply Changes and published none of the temporary files. Ordinary execution of the same scientific script subsequently offered reviewed write-back and produced the same PNG size. The two single observations took 13,579 and 15,062 ms to enter running, and 28,475 and 29,972 ms overall respectively. They include file and package picker actions. This order and cache state cannot establish a speed difference.

## Phase 4D and 4E · Review and validation

Each branch targeted `web-migration`. On the #29 base `386388498c0afe976adb592160c39bb111cedfce`, the first three trial merge trees exactly matched the reviewed branches. Hosted Chromium, all three CodeQL analyses and the CodeQL aggregate passed at those heads. The merged-branch section records the later per-PR reconciliation and checks.

| Review | Head | Tree | Hosted evidence |
| --- | --- | --- | --- |
| [#30](https://github.com/clark-2468/TMC/pull/30) · `web/trace-feasibility` | `4821d7f1efc6486c0711d9e7eba7efeed36d57b1` | `7fd93f818a789dfc8be932ae872429aaaa26b4f4` | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50265397087) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50265397038) |
| [#31](https://github.com/clark-2468/TMC/pull/31) · `web/trace-playback` | `be5811013ced671b82222bf2d7f5ef119d0a69b7` | `25db2aeb9a0d04d9394aa4f4d20d4d2c9772af4f` | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50266811274) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50266811246) |
| [#32](https://github.com/clark-2468/TMC/pull/32) · `web/trace-projects` | `b9a4a067f18e7b8f7172a3d0955a002b033adfee` | `d1111ea2cc1f562d09a0bf751e5ffae35e56cec3` | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50268327266) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50268327304) |

The cumulative executable and harness checkpoint on `web/trace-parity` is `aa715210d76a9b45e0260209edf140b37fcac6e5`, tree `d4d3580479ce2e7c297e6d132f8bd83ec72053ac`. Subsequent documentation commits added the evidence and the Phase 5 assessment for #33.

### Educational and compatibility evidence

The existing lesson suite visits all five published v1 lessons, 13 steps, six exercises and 35 authored frames. It covers prediction, hints, feedback, draft retention and rejection of an invalid lesson version. Persistence tests save and reopen a synthetic lesson with its selected step, Unicode draft and selected answer. Project tests restore ZIP archives in the original and a fresh Chromium context. Recording tests inspect the pre-line state, selected source and output through live input and keyboard seeking, check reduced motion and stale source, and check Reset and navigation. Each test exercises synthetic data.

In the source workbench the published score exercise kept its authored observations and correct feedback through two recordings of edited drafts. The first showed the current line while waiting for input and printed 9. The step retained its draft and answer after navigation while the recording cleared. The second printed 10 at a 740×820 viewport. The first test attempt hit two visible lesson editors after opening a split. The test now selects the published lesson by title.

Teaching parity retains the existing author animations, desktop actions and grading semantics. Browser recording can show the observed learner line, sources and scope. Native process debugging, terminals, environments, system Git and the desktop trace-file route remain native workflows. Native coverage in this phase is the desktop recorder fixture on Linux with matching CPython. Windows and macOS desktop packages, screen readers, touch input and other browser engines require product-level validation.

### Dependency and asset boundary

The toolchain, manifests, lockfiles and independent semver record are unchanged. Frozen root, build and remote web installs passed in the hosted jobs. The standalone Claude installation evidence carries forward from the unchanged lock and policy used in the Phase 3 verification. The root lock has eight cross-spawn references resolving only to 6.0.10 and 7.1.2. The build lock has one reference resolving to 7.1.2, and the Claude lock resolves to 7.1.2. The Windows launch controls are unchanged.

The staged runner bootstrap matches its CSP hash. Its HTML SHA-256 is `303616b6437e10d9c86974ff057876c0010f6af46e17ced1787f71807c144df1`. The 26 core and scientific asset files match the separately reviewed Phase 3 bytes. Checks verified all 21 wheel hashes, versions, provenance records, embedded licence notices and 5,306 archive member CRCs. The 16 MiB per-project-file limit and the policy for reviewed ordinary Run Project write-back are unchanged. [Phase 3 limits](web-phase-3-validation.md) · [Wheel and licence records](web-scientific-python.md#inventory)

The disposable source test profile estimated 10,737,836,405 bytes of site quota with 418,165 bytes in use at the sampled project stage. Browser estimates do not promise capacity or prevent eviction. A fresh-context ZIP restore remains the verified recovery path. The current browser supplies no hard per-run Pyodide memory ceiling.

### Performance observations

Measurements on Linux Chromium 156.0.8078.79 with the two-CPU, 8 GiB workspace used verified loopback assets and the 46-observation parity fixture. Preparation includes runner and worker startup. Every run still starts a fresh worker. Millisecond results below use three alternating warm runs per mode and one sample for the other conditions.

| Scenario | Preparation | First observation | Total | After preparation |
| --- | ---: | ---: | ---: | ---: |
| Ordinary, fresh context | 4,550 | — | 4,568 | 18 |
| Recording, fresh context | 3,445 | 3,508 | 3,540 | 95 |
| Ordinary, warm median | 3,043 | — | 3,064 | 18 |
| Recording, warm median | 3,276 | 3,356 | 3,377 | 75 |
| Recording, 4× throttled Chromium application renderer | 4,773 | 4,863 | 4,900 | 127 |

The warm recording median added 57 ms after preparation. End-to-end times varied with browser startup. The 4× throttle applies to the application target. Its result cannot establish worker or real mobile-device performance. The 46 observations used five batches with at most 16 events each, 14,026 encoded payload bytes and 14,119 bytes in the harness representation. Headers and structured-clone allocation are outside those payload counts. The spin fixture stopped capture at 200 events. Its synthetic 300 ms watchdog terminated in 2 ms with 30 parent timer ticks. Prompt cancellation terminated in 6 ms and a fresh run recovered.

The application renderer's collected JavaScript heap measured 608,964 bytes before the samples and 835,864 after seven runs. This delta includes retained application state and excludes separate worker and Wasm heaps. Sampled Chromium process-tree proportional memory peaked at 802,575 KiB in this harness and 1,752,957 KiB in the full source workbench suite. Neither number is an allocation ceiling. The source workbench processed 39 sequential seek actions in a median 0.125 ms and maximum 0.645 ms of synchronous handler and rendering work, excluding paint and physical input delay.

The source scientific recording took 14,323 ms to reach running and 29,479 ms overall. The subsequent ordinary run took 14,396 and 28,150 ms, with the same 23,906-byte PNG export. These are single samples with picker automation and different cache states.

### Minified package and size

The minified build passed in 4.43 minutes with 13 bundles and six post-processed JavaScript syntax checks. The workbench bundle embeds the tested executable checkpoint `aa715210d76a9b45e0260209edf140b37fcac6e5`. The build contains 2,323 files and 240,245,631 bytes. Including the separately staged runtime and runner, there are 2,351 files and 294,834,990 bytes. The local byte and SHA-256 inventory has digest `a31e5c480c805e5edfbc4e6944ef82ad3accb4ac1dee3802fc203133f93c723b`.

The largest individual asset is the Sessions bundle at 25,159,994 bytes, leaving 1,054,406 bytes below the provisional 25 MiB ceiling. The workbench bundle is 25,155,369 bytes and the largest wheel is SciPy at 14,029,750 bytes. This verifies the asset size limit on the local package. Hosting, production response headers, compressed transfers and deployment remain separate decisions.

The opted-in packaged Chromium suite passed the published exercise recordings, cancellation, recovery, selected file execution, reviewed write-back, failed-execution rollback, nested and circular imports and the seven-library recordings. The recorded and ordinary scientific jobs took 29,858 and 27,477 ms including the picker. Each exported a 23,906-byte PNG. Chromium's peak sampled process-tree proportional memory was 1,415,249 KiB. The unconfigured package passed all five lessons, rejected the unsupported version, reopened the saved draft and answer, restored exact project data from ZIP in a fresh context and exposed neither Run nor Record Execution.

Client transpilation, full client type checking, all 34 selected browser unit tests, all 66 Node build regression tests, build tooling types, strict harness types and targeted lint passed. The first full client type check reached the workspace memory limit when concurrent with Chromium. The serial rerun succeeded. The negative Chromium suite passed its isolation, integrity, message rejection, input, cancellation, output limit, timeout and recovery assertions.

### Reproduce and complete integration

Use the pinned tools and frozen setup from the build record. The standalone trace test takes `--measure` for the additional cold, warm and CPU-throttled samples. Set `TMC_CPYTHON` for the native comparison and use the verified `TMC_PYODIDE` and `TMC_WHEELS` directories for local offline assets. The source harness can report missing optional CSS, test-resolver and language detection assets, and a deliberate failed preparation can cancel in-flight loopback requests. The packaged harness checks the actual production output separately.

```sh
pnpm run build-fast --client-only --force
pnpm run typecheck-client
pnpm run test-browser-no-install --browser chromium --run src/vs/workbench/contrib/techMeCoding/test/browser/projectFiles.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/projectStore.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/lesson.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/pythonTrace.test.ts
node scripts/tmc-python/test.mts
node scripts/tmc-python/trace.test.mts --measure
node scripts/test-tmc-web.mts --sources --python
node scripts/test-tmc-web.mts --sources
GOMAXPROCS=2 GOMEMLIMIT=3000MiB NODE_OPTIONS=--max-old-space-size=4608 pnpm run gulp vscode-web-min
node scripts/test-tmc-web.mts --python
node scripts/test-tmc-web.mts
node scripts/tmc-python/stage.mts https://app.example.invalid ../new-local-staging-directory
```

After each manual merge, verify the actual commit, parents, target and tree before running code. If a later branch needs reconciliation after a squash, retain the reviewed tree and incremental changes. Check the updated trial merge and relevant checks. After the final merge, inspect drift from the tested tree, reuse matching evidence, verify the merged security checks, stage the actual runner and repeat targeted packaged smoke tests. Phase 5 implementation requires its own approval. [Build record](web-build.md) · [Phase 5 assessment](web-phase-5-readiness.md)

## Merged branch verification

On 19 December 2026, GitHub confirmed that the owner had manually squash-merged #30 through #33 to `web-migration`. The four squashes form an unbroken single-parent chain from #29 at `386388498c0afe976adb592160c39bb111cedfce`. The final remote tip is `cea806ab17cc48b9346258b68a786db40cf27b17`.

| PR | Actual reviewed head | Actual squash | Verified tree |
| --- | --- | --- | --- |
| [#30](https://github.com/clark-2468/TMC/pull/30) | `4821d7f1efc6486c0711d9e7eba7efeed36d57b1` | `6cbdf595db6887f0f662be7bd44cd9e8348fdbe8` | `7fd93f818a789dfc8be932ae872429aaaa26b4f4` |
| [#31](https://github.com/clark-2468/TMC/pull/31) | `af40efd3396a7880785709990acbbbc7653e9472` | `8a65674d19b325232263c7b2ac76330d3e34e339` | `25db2aeb9a0d04d9394aa4f4d20d4d2c9772af4f` |
| [#32](https://github.com/clark-2468/TMC/pull/32) | `ba1baa14cc65b8bdb3f884346b4337356fff010e` | `72a8b75f036007c9363167918664196edb90ff58` | `d1111ea2cc1f562d09a0bf751e5ffae35e56cec3` |
| [#33](https://github.com/clark-2468/TMC/pull/33) | `58c70311a7c14bed28e5f8349e33322051351fdd` | `cea806ab17cc48b9346258b68a786db40cf27b17` | `3502fb937e9a998fdda3e04034527175806ec420` |

The three reconciliations kept the reviewed trees and incremental patches byte for byte. The final squash has an empty diff against the cumulative reviewed head `1370fba721babc417b83a86ef5412630aa193b2c` and the final trial merge `54aeb02091bae314df5032f668be0c9bcad661ee`. It differs from the executable checkpoint only under `docs/techmecoding`. Dependency manifests, lockfiles, Windows launch safeguards and the independent semver record remain as reviewed.

| PR | Passed checks on the final PR head | Post-merge workflow at the squash |
| --- | --- | --- |
| #30 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50265397087) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50265397038) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50329174028) |
| #31 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50329460051) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50329459973) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50493862421) |
| #32 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50493999308) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50493999329) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50500407090) |
| #33 | [Chromium](https://github.com/clark-2468/TMC/actions/runs/50500532536) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50500532491) | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50513304572) |

All five checks passed on each final PR head, including the browser suite, the three CodeQL language jobs and the aggregate check. The dedicated Chromium workflow runs on pull requests. CodeQL is the only GitHub Actions push workflow recorded for these four squash commits. The linked post-merge runs show the three language jobs for each actual squash.

### Tests on the merged checkout

Used Node 24.22.1, pnpm 12.16.0, Linux Chromium 156.0.8078.79 and native CPython 3.14.2. The exact executable and dependency inputs justify carrying forward strict and full client type checking, targeted lint, 34 browser unit tests, 66 build regressions, source Chromium and the minified build. The retained package embeds `aa715210d76a9b45e0260209edf140b37fcac6e5`. The browser and security harnesses ran from the merged revision. The documentation review changes only Markdown.

The restaged runner and retained workbench have a byte-identical 2,351-file inventory at 294,834,990 bytes. Its SHA-256 is `a31e5c480c805e5edfbc4e6944ef82ad3accb4ac1dee3802fc203133f93c723b`. The largest asset remains 25,159,994 bytes, with 1,054,406 bytes below 25 MiB. The runner HTML hash is `303616b6437e10d9c86974ff057876c0010f6af46e17ced1787f71807c144df1`. The fresh stage matched its CSP script hash, isolation headers, all 26 runtime asset hashes and all 21 wheel pins, provenance records and embedded licences. The archive checks validated 5,306 member CRCs. The root, build and Claude cross-spawn pins still resolve to the approved 6.0.10 and 7.1.2 sets.

The standalone isolation suite passed its integrity, origin, network and storage restriction, message validation, input, output limit, timeout, termination and recovery checks. Native CPython and Pyodide again matched all 46 structured observations, and the desktop helper matched event kinds and lines on the fixed Linux fixture. The trace limit stopped capture at 200 events. Prompt cancellation took 45 ms and the synthetic watchdog termination took 191 ms on this run. The parent stayed responsive with 24 timer ticks during the spin.

The packaged opt-in run passed the authored example and edited learner recording with live input, feedback, draft retention, navigation and narrow layout. It also passed Stop and recovery, selected project imports, CSV, reviewed write-back, failure rollback, nested and circular imports, distinct source identities, cross-module exceptions, explicit gaps and discarded recording writes. The seven-library recording and ordinary run processed the tabular fixtures and each exported a 23,906-byte PNG. The deliberate unavailable-asset fixture returned HTTP 503 and recovered on reset. The optional language-detection asset returned its previously observed HTTP 404.

The unconfigured package passed all five lessons, the 13 steps, six exercises and 35 authored frames. It rejected an unsupported lesson version, restored a saved step, draft and answer after reload, and recovered exact project data from ZIP in a fresh context. The assertions confirmed that Run and Record Execution were unavailable.

### Merged performance sample

The same paired harness used three alternating warm pairs and one sample for the other conditions. Times are in milliseconds.

| Scenario | Preparation | First observation | Total | After preparation |
| --- | ---: | ---: | ---: | ---: |
| Ordinary, fresh context | 7,185 | — | 7,231 | 46 |
| Recording, fresh context | 7,512 | 7,588 | 7,621 | 109 |
| Ordinary, warm median | 8,643 | — | 8,675 | 32 |
| Recording, warm median | 8,389 | 8,490 | 8,525 | 142 |
| Recording, 4× throttled Chromium application renderer | 8,283 | 8,487 | 8,533 | 250 |

The warm recording added 110 ms after preparation in this small sample. The payload remained 14,026 encoded bytes in five batches. Peak sampled Chromium process-tree proportional memory was 759,131 KiB in the standalone suite. The app renderer's collected JavaScript heap rose from 608,964 to 835,732 bytes across the seven samples and excludes worker and Wasm heaps. Startup was slower than in the earlier run despite exact executable and asset equivalence. The two samples show variability across sessions. A controlled repeat with more samples is needed before setting latency targets or attributing the difference.

The packaged seven-library recording reached running in 33,038 ms and completed in 68,319 ms. The following ordinary run took 36,690 ms and 80,356 ms. These single samples include picker automation and differing cache states. The 39 sequential seek actions used 0.190 ms median and 1.070 ms maximum synchronous handler and render time. Paint and physical input delay are outside that measurement. Peak sampled Chromium process-tree proportional memory was 1,399,341 KiB across the packaged opt-in suite.

### Remaining limitations

- The verified configuration uses an explicitly enabled, isolated host and Linux Chromium. Firefox, WebKit, real mobile hardware, screen readers, touch input, fresh Windows and macOS packages, production HTTPS headers and actual hosting remain unverified.
- Selected Python source and bounded observations cover learner-level calls. Compiled library internals, interactive breakpoints and stable cross-event object identities require separate work. Learner code can affect the observations it produces. Recordings remain ephemeral and separate from assessment, persistence and AI.
- The watchdog and application limits bound admitted data and execution time. Browser allocation, message cloning, Wasm memory and storage eviction retain residual risks. ZIP restore in a fresh context was tested. Browser restart and eviction recovery need separate evidence.
- Public deployment, production hosting, spending, merging into `main` and implementing Phase 5 require their own approvals. Continue to track the semver recommendation independently. [Compatibility matrix](web-compatibility.md) · [Phase 5 readiness](web-phase-5-readiness.md)
