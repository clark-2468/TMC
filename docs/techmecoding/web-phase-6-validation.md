# Phase 6 deployment preparation evidence

[Migration guide](web-migration.md) · [Hosting feasibility](web-phase-6-hosting.md) · [Build and rehearsal](web-build.md) · [Python security](web-python-security.md) · [Compatibility](web-compatibility.md)

## Starting revision and review sequence

The Phase 5 documentation squash `823af6ca806d29c760e548b902832f3999c7b7c0` has tree `9753911a381d29dfe68a062078eea2776f0c96c4`. It matched the tested #39 tree. All four Phase 5 implementation post-merge CodeQL scans and the #39 documentation scan succeeded. The following heads identify the final reviewed versions. The final squash and refreshed checks are recorded in [merged branch verification](#merged-branch-verification). [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification)

| Review | Final reviewed branch head | Cumulative tree |
| --- | --- | --- |
| [#41 · Hosting feasibility](https://github.com/clark-2468/TMC/pull/41) | `355d670488e6577974b2c82376c47e08092f049b` | `a75a183d2884925f36f88b7efdb6bd4934dd7f2e` |
| [#42 · Static workbench and runner](https://github.com/clark-2468/TMC/pull/42) | `dd159dd4a3f4cfafe738e24a8a9d76937fe2af6e` | `94bd6adceec256a95533f9d4c89d8c511916ac94` |
| [#43 · Secure HTTPS rehearsal](https://github.com/clark-2468/TMC/pull/43) | `931fe2dfd8e9e53c0fa7aa602183f2806ab25791` | `85b55f19d9270ca56497014df9afc0c1ab33e429` |
| [#44 · Build-only CI and rollback](https://github.com/clark-2468/TMC/pull/44) | `35cc11ac6a4f08a6a397f95bc9d7b94937b37808` | `46114adad4ea3cb1f8f3eb729158662bbd0b280c` |
| [#45 · Compatibility, recovery and timing](https://github.com/clark-2468/TMC/pull/45) | `f5867abc37d3f3733a7a13228756a2646ed2ffd8` | `70dd3b484449a2c1ad0b53c58e7771b49af438a2` |

## Production package and safeguards

The Linux minified build used Node 24.22.1 and pnpm 12.16.0. The recorded workbench build is `54a204e4c74d679867421c9d594c8ce73c982a23` and the staged configuration is `079e41da1088964fe92f8ab4411ddb18441b949b`. The subsequent #42 quote-style revision preserved the stage script's syntax and literal values. The inventory recorded 2,340 files and 294,972,157 bytes, with a largest file of 25,161,101 bytes and 1,053,299 bytes of headroom. All 26 pinned Python runtime and package files matched, including 21 wheels. The manifest SHA-256 is `76469f5da636b71b8c82bf5194d54f2e89fe4e56c2fd1c3740cfd36943290ad3`.

CodeQL flagged the expression used to extract the extension host script from the packaged HTML. The #42 fix verifies the packaged document against its tracked source and reuses the document's existing CSP hash. The configured, unconfigured and mock variants all used that same hash in local verification. The downstream reviewed and merged trees include this correction. The #45 rehearsal exercised all three local modes. [CodeQL finding](https://github.com/clark-2468/TMC/runs/156337158877)

The two-origin Chromium rehearsal rejected mismatched runtime bytes before Python started and recovered after reset. It verified explicit cancellation, the existing 60-second deadline and iframe disposal. The package executed multi-file projects, selected inputs, CSV, spreadsheet and JSON workflows, seven scientific libraries, bounded PNGs, recording and file write-back. The fixture request audit observed zero outbound requests, WebSockets and service workers. A seven-library recording hit its existing deadline during an overlapping archive job. The same package passed the complete suite on an isolated repeat. Keep constrained-device testing and scientific workload timing in scope for release review. [Local security evidence](web-python-security.md#phase-6-local-https-rehearsal)

## Build validation and rollback

The archive matched every inventory entry. A second stream generated SHA-256 `723c46893fff7e6f39eb10e5cb15be75160ddbf277c87fb9387a086714b2b1df`, matching the stored archive. The paired local rollback reopened the synthetic project on the same application origin and recovered the original file bytes. Full client types, strict release-tool types and scoped lint passed. The full build regression run had 1,862 passes, one skip and one failure. The failing cancellation test's child had terminated, and the workspace's PID 1 retained its zombie PID. The exact test passed in a subprocess that reaped its own orphaned descendants. The hosted workflow runs the original tests.

The production registry audit found zero critical advisories and matched the previous approved advisory IDs. Remaining high-severity records, distribution rights, provider behaviour, native desktop smoke runs and real-device coverage remain release decisions. [Audit counts](web-dependencies.md#phase-6-production-candidate)

## Pre-merge startup measurements

Linux Chromium 156.0.8078.79 loaded the verified static package over loopback HTTPS on the two-CPU, 8 GiB test workspace. The script measured navigation to a visible workbench shell in 20 fresh contexts and 20 paired reloads. It used the staged `no-cache` policy and the local server, whose successful static responses sent the full asset bytes for both scenarios. The 95th percentile uses the nearest-rank sample.

| Workbench shell | Samples | Median | 95th percentile | Maximum | Observed transfer at the shell |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fresh browser context | 20 | 11.52 s | 14.90 s | 15.19 s | 29,233,088 bytes |
| Reload in the same context | 20 | 6.33 s | 8.05 s | 8.12 s | 29,233,088 bytes |

These measurements describe one local build and host. Deferred assets, production network paths, CDN revalidation, slow-device behaviour and sustained scientific load require separate evidence. The seven-library executions and recordings were individual functional observations. [Measurement command](web-build.md#phase-6e-browser-and-startup-checks)

## Compatibility and recovery

The verified static package passed all five published lessons, rejected an unsupported lesson version and recovered a Unicode draft and exercise after reload. The Explorer tests verified file edits, ZIP export and byte-for-byte recovery in a fresh browser context. The opt-in mock package passed tutor preview, denial, excerpt selection, one-shot consent and stale-lesson handling. Mock generation opened one unsaved v1 draft after consent. Both audits observed zero outbound requests, WebSockets or service workers.

Chromium Pixel 7 emulation verified visible navigation controls, focus, keyboard activation and touch navigation with 80 ms simulated latency and a 12 Mbit/s download cap. The browser's quota override still permitted the initial save, so the regression test injects `QuotaExceededError` at the project IndexedDB write boundary. The lesson stayed open and saved after the injected error was removed. Native quota exhaustion, eviction, real-device performance and screen-reader compatibility require separate evidence. The workspace network policy denied the Firefox and WebKit downloads. [Browser and device matrix](web-compatibility.md#phase-6-local-candidate)

## Merged branch verification

The owner manually squash-merged #41–#45, in order, into `web-migration` from the Phase 5 closeout `823af6ca806d29c760e548b902832f3999c7b7c0`. Each actual squash has the immediately preceding revision as its sole parent. Each cumulative tree and incremental binary patch matched the reviewed counterpart. The final squash also matches the complete Git tree of the passing #45 trial merge `ed48aecec746e369c548c4b8bfec2cf5ac842a53` and head `f5867abc37d3f3733a7a13228756a2646ed2ffd8`. The #45 binary patch SHA-256 is `9d58e01e91affcbe7a1abcc28bce02757f660ff9f9285a85ef4e52c6db00890a`. Phase 6 changes are confined to the release tooling, build-only validation, browser fixtures and migration documentation.

| PR | Actual squash | Reviewed Git tree | Post-merge CodeQL |
| --- | --- | --- | --- |
| #41 | `b6f0ede9448df6386cbdee24f7542f3103cb0c4e` | `a75a183d2884925f36f88b7efdb6bd4934dd7f2e` | [50797429902](https://github.com/clark-2468/TMC/actions/runs/50797429902) |
| #42 | `2f3b950b086b40b240ff2f05251bdcc44f5b3128` | `94bd6adceec256a95533f9d4c89d8c511916ac94` | [50822856171](https://github.com/clark-2468/TMC/actions/runs/50822856171) |
| #43 | `ae56da710fde3b79f8bbded768d297210239d706` | `85b55f19d9270ca56497014df9afc0c1ab33e429` | [50864199142](https://github.com/clark-2468/TMC/actions/runs/50864199142) |
| #44 | `24b589f6c42bf1b48aee0fe18c1cea66add3b851` | `46114adad4ea3cb1f8f3eb729158662bbd0b280c` | [50907852006](https://github.com/clark-2468/TMC/actions/runs/50907852006) |
| #45 | `71433b63c617ed4397c035a6befec4be6d29dcd2` | `70dd3b484449a2c1ad0b53c58e7771b49af438a2` | [51074273410](https://github.com/clark-2468/TMC/actions/runs/51074273410) |

All five post-merge CodeQL runs passed their JavaScript/TypeScript, Python and Actions analyses. The #45 trial's three CodeQL analyses, aggregate check, build-only candidate and standalone browser isolation passed. The candidate checked types, lint and build regressions, audited the production dependency graphs, compiled the minified workbench, verified the staged assets, rehearsed packaged Chromium in the configured, default and mock modes, and created a private archive. [Candidate](https://github.com/clark-2468/TMC/actions/runs/50925513804) · [Source and browser units](https://github.com/clark-2468/TMC/actions/runs/50925513830) · [PR CodeQL](https://github.com/clark-2468/TMC/actions/runs/50925514016)

## Fresh merged-revision package

A fresh minified Linux build completed in the detached checkout of the actual #45 squash with Node 24.22.1, pnpm 12.16.0 and the previously installed frozen dependency inputs. The existing build provenance option supplied that verified SHA to the upstream version reader. Both build and staging manifests identify the same merged commit and tree. The configured package identifies version 1.148.0 and the Git build date 22 December 2026 at 13:50:56 UTC.

| Local package mode | Files | Bytes | Release manifest SHA-256 |
| --- | ---: | ---: | --- |
| Configured Python | 2,340 | 294,972,157 | `9f1ade4ae3b206eefcfc27f6a7550b97e38aa1ae7ecd4d7e6cc117f4aca30721` |
| Default, Python disabled | 2,340 | 294,972,029 | `01a2cac988068da8b6203ef1c402f24a4001c0eaa911007011dcb0366678170c` |
| Explicit local mock | 2,340 | 294,972,049 | `eee613a754d8214d005a62d50b82477631cc6b6131af66e79e3e969177fe2ad3` |

Each package has 2,337 application files and three runner files. The largest asset is the 25,161,101-byte workbench bundle with 1,053,299 bytes of headroom under the 25 MiB ceiling. All 26 pinned Python assets, including the 21 wheels, verified against their recorded digests. The runtime, its licence notices, the application and runner headers, and the runner document match the previous verified configured package. Generated bundle digests and some chunk names differ between the two source revisions. Independent cross-machine rebuild reproducibility is a release criterion.

Two generations of the private configured archive matched byte-for-byte at SHA-256 `eb5e602f5ca052ba3a1b1665f51387fa816b02d1f9915a68ea61e8b708b855b4`. Both were generated outside the served roots using the verified manifest. An independent archive read checked every member name, byte count and digest against the manifest.

## Combined functional and security checks

| Area | Result on the merged revision |
| --- | --- |
| Browser units | 42 tests passed covering lessons, local projects and storage, trace data and mock consent and validation. |
| Types and lint | Full client types passed in the clean checkout with the same Git tree as the merged revision and in the hosted candidate. Strict release-tool types and scoped lint passed on the merged revision. The full client check exceeded the local memory budget while the temporary build checkout was in RAM; it completed after that checkout was removed. |
| Source browser rehearsals | Configured, unconfigured and mock-only scenarios passed after a fresh source transpile. |
| Build regressions | The full run passed 1,860 tests and skipped one. Three disk-backed Agent Host fixtures correctly rejected RAM-backed temporary storage. All three passed with disk-backed temporary files on the same checkout, yielding 1,863 verified passes and one skip. The child-process tests used a local subprocess reaper to avoid retaining orphaned test PIDs. |
| Packaged lessons, editing and recovery | All five lessons opened and exercised their steps. Unsupported format versions were rejected. Saved steps, exercises and Unicode drafts survived reload. Explorer edits, CSV autosave, individual download and ZIP recovery in a fresh Chromium context passed. |
| Deployment settings and recovery | The provider-free workbench stayed usable with Python disabled. The rollback rehearsal reopened the same synthetic project at the unchanged application origin with the runner disabled, with the previous verified pair and with the new pair. The exported file matched the original bytes. |
| Mobile and accessibility fixture | Chromium Pixel 7 emulation passed keyboard focus and activation, touch navigation, and save recovery after an injected IndexedDB quota error at 80 ms simulated latency and 12 Mbit/s download. |
| Mock-only AI and privacy | Preview, denial, selected context, one-shot consent and stale-lesson handling passed. The generator opened one unsaved v1 draft after consent. The audited packaged configured, default, mobile and mock runs, and the source rehearsals, observed zero outbound requests, WebSockets or service workers. |
| Multi-file Python, data and recordings | The packaged HTTPS and source rehearsals passed project selection, nested and circular imports, CSV, Excel and JSON processing, binary write-back and assertion rollback. NumPy, pandas, SciPy, scikit-learn, SymPy, Matplotlib and openpyxl ran together with two bounded PNG outputs. Live input, recording playback, keyboard seeking, stale snapshot handling and reset passed. Synthetic recording output stayed out of the sampled IndexedDB and Web Storage. |
| Trace parity | Exact CPython 3.14.2 observations and desktop event and line parity passed. The first synthetic stress run reached its 300 ms test deadline after 17 events. An unchanged repeat demonstrated the 200-event cap, timeout and disposal, then completed the next trace. |
| Python protocol and resource boundaries | The standalone synthetic suite passed origin isolation, forbidden network and storage operations, malformed-message rejection, stdout bounds, cancellation and timeout. The packaged configured rehearsal verified integrity rejection and reset, explicit cancellation and disposal at the existing 60-second deadline. |

All source and package fixtures ran locally with disposable browser contexts. The first packaged Python run hit a tooltip intercepting the scientific picker click. An unchanged isolated repeat passed the complete rehearsal. The text scan found four AWS-pattern substrings embedded in identifiers in two TypeScript bundles that match the previously verified package byte-for-byte. A boundary-aware scan returned zero standalone credential-pattern matches. The asset inventory contained no private key files, source maps or logs. Production lockfiles and resolved cross-spawn pins remained byte-identical to the Phase 6 entry. Three fresh production registry audits returned zero critical findings. A new high-severity `tar` advisory in root and remote graphs requires distribution review. [Dependency evidence](web-dependencies.md#phase-6-merged-dependency-check) · [Runtime safeguards](web-python-security.md#phase-6-integrated-package)

## Startup and playback on the merged revision

Linux Chromium 156.0.8078.79 used loopback HTTPS and the staged no-cache policy in the two-CPU, 8 GiB test workspace. Navigation was timed until the workbench shell was visible. Each fresh context was followed by one reload. The p95 is the nearest-rank sample.

| Workbench shell | Samples | Median | p95 | Maximum | Median transfer at shell |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fresh context | 20 | 7.32 s | 10.56 s | 11.43 s | 29,233,088 bytes |
| Paired reload | 20 | 4.74 s | 5.80 s | 6.07 s | 29,233,088 bytes |

Fresh transfers at shell visibility were 29,233,088 bytes in every sample. Reload transfers ranged from 29,233,088 to 29,300,889 bytes. The samples exclude later workbench requests, public hosting, and real device and network effects. Treat differences from the earlier measurements as run and package variation until a controlled comparison isolates causes.

The complete configured package run recorded 39 synchronous seek measurements with a 0.36 ms median and 23.32 ms maximum. The source run recorded 39 with a 0.69 ms median and 12.17 ms maximum. This is in-page event handling for one trace. In the packaged repeat, seven-library recording reached startup at 36.41 s and finished at 74.87 s. The ordinary packaged run reached startup at 35.37 s and finished at 70.88 s. In a single synthetic source run the seven-library recording reached startup at 40.06 s and produced its result at 80.11 s. The ordinary scientific run reached startup at 51.60 s and finished at 107.52 s. These wall-clock timings include picker automation and loading. Device responsiveness and scientific load distributions require separate samples.

## Release blockers

Public promotion requires a separate decision on current provider terms and actual HTTPS headers, cache behaviour and asset transport, redistribution rights, unresolved dependency reachability and remediation findings, and browser and device support. The local compatibility evidence covers Linux Chromium and mobile emulation. Other browser engines, physical mobile devices, native storage eviction, screen readers, and fresh Windows and macOS installers remain unverified. The storage and runtime tests exercise bounded operations without establishing a browser heap limit. Verify supported-device performance and retain the paired rollback packages before an approved release. [Hosting and rollback](web-phase-6-hosting.md) · [Phase 7 readiness](web-phase-7-readiness.md)
