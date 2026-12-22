# Phase 6 deployment preparation evidence

[Migration guide](web-migration.md) · [Hosting feasibility](web-phase-6-hosting.md) · [Build and rehearsal](web-build.md) · [Python security](web-python-security.md) · [Compatibility](web-compatibility.md)

## Starting revision and review sequence

The Phase 5 documentation squash `823af6ca806d29c760e548b902832f3999c7b7c0` has tree `9753911a381d29dfe68a062078eea2776f0c96c4`. It matched the tested #39 tree. All four Phase 5 implementation post-merge CodeQL scans and the #39 documentation scan succeeded. The following Phase 6 revisions identify staged reviews. Final acceptance requires the exact manually merged trees and the combined checks. [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification)

| Review | Branch head at local verification | Cumulative tree |
| --- | --- | --- |
| [#41 · Hosting feasibility](https://github.com/clark-2468/TMC/pull/41) | `355d670488e6577974b2c82376c47e08092f049b` | `a75a183d2884925f36f88b7efdb6bd4934dd7f2e` |
| [#42 · Static workbench and runner](https://github.com/clark-2468/TMC/pull/42) | `4565416d09665bc5e1d5feefea8589f7157e4e5a` | `94bd6adceec256a95533f9d4c89d8c511916ac94` |
| [#43 · Secure HTTPS rehearsal](https://github.com/clark-2468/TMC/pull/43) | `e555fc8cf571ca95169de4567228a7f387876fba` | `47b7bc478b5a8ff5c29df8dc750280e9a4d60e70` |
| [#44 · Build-only CI and rollback](https://github.com/clark-2468/TMC/pull/44) | `d476b7a6e1674ef4a1de3729ef86901a89f7807a` | `7dde108e200a865a4d0cabc54473180d42c8e249` |

## Production package and safeguards

The Linux minified build used Node 24.22.1 and pnpm 12.16.0. The recorded workbench build is `54a204e4c74d679867421c9d594c8ce73c982a23` and the staged configuration is `079e41da1088964fe92f8ab4411ddb18441b949b`. The subsequent #42 quote-style revision preserved the stage script's syntax and literal values. The inventory recorded 2,340 files and 294,972,157 bytes, with a largest file of 25,161,101 bytes and 1,053,299 bytes of headroom. All 26 pinned Python runtime and package files matched, including 21 wheels. The manifest SHA-256 is `76469f5da636b71b8c82bf5194d54f2e89fe4e56c2fd1c3740cfd36943290ad3`.

CodeQL flagged the expression used to extract the extension host script from the packaged HTML. The #42 fix verifies the packaged document against its tracked source and reuses the document's existing CSP hash. The configured, unconfigured and mock variants all used that same hash in local verification. The downstream reviews require this fix and fresh hosted checks when they reach their integration turn. [CodeQL finding](https://github.com/clark-2468/TMC/runs/156337158877)

The two-origin Chromium rehearsal rejected mismatched runtime bytes before Python started and recovered after reset. It verified explicit cancellation, the existing 60-second deadline and iframe disposal. The package executed multi-file projects, selected inputs, CSV, spreadsheet and JSON workflows, seven scientific libraries, bounded PNGs, recording and file write-back. The fixture request audit observed zero outbound requests, WebSockets and service workers. A seven-library recording hit its existing deadline during an overlapping archive job. The same package passed the complete suite on an isolated repeat. Keep constrained-device testing and scientific workload timing in scope for release review. [Local security evidence](web-python-security.md#phase-6-local-https-rehearsal)

## Build validation and rollback

The archive matched every inventory entry. A second stream generated SHA-256 `723c46893fff7e6f39eb10e5cb15be75160ddbf277c87fb9387a086714b2b1df`, matching the stored archive. The paired local rollback reopened the synthetic project on the same application origin and recovered the original file bytes. Full client types, strict release-tool types and scoped lint passed. The full build regression run had 1,862 passes, one skip and one failure. The failing cancellation test's child had terminated, and the workspace's PID 1 retained its zombie PID. The exact test passed in a subprocess that reaped its own orphaned descendants. The hosted workflow runs the original tests.

The production registry audit found zero critical advisories and matched the previous approved advisory IDs. Remaining high-severity records, distribution rights, provider behaviour, native desktop smoke runs and real-device coverage remain release decisions. [Audit counts](web-dependencies.md#phase-6-production-candidate)

## Startup measurements

Linux Chromium 156.0.8078.79 loaded the verified static package over loopback HTTPS on the two-CPU, 8 GiB test workspace. The script measured navigation to a visible workbench shell in 20 fresh contexts and 20 paired reloads. It used the staged `no-cache` policy and the local server, whose successful static responses sent the full asset bytes for both scenarios. The 95th percentile uses the nearest-rank sample.

| Workbench shell | Samples | Median | 95th percentile | Maximum | Observed transfer at the shell |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fresh browser context | 20 | 11.52 s | 14.90 s | 15.19 s | 29,233,088 bytes |
| Reload in the same context | 20 | 6.33 s | 8.05 s | 8.12 s | 29,233,088 bytes |

These measurements describe one local build and host. Deferred assets, production network paths, CDN revalidation, slow-device behaviour and sustained scientific load require separate evidence. The seven-library executions and recordings were individual functional observations. [Measurement command](web-build.md#phase-6e-browser-and-startup-checks)

## Compatibility and recovery

The verified static package passed all five published lessons, rejected an unsupported lesson version and recovered a Unicode draft and exercise after reload. The Explorer tests verified file edits, ZIP export and byte-for-byte recovery in a fresh browser context. The opt-in mock package passed tutor preview, denial, excerpt selection, one-shot consent and stale-lesson handling. Mock generation opened one unsaved v1 draft after consent. Both audits observed zero outbound requests, WebSockets or service workers.

Chromium Pixel 7 emulation verified visible navigation controls, focus, keyboard activation and touch navigation with 80 ms simulated latency and a 12 Mbit/s download cap. The browser's quota override still permitted the initial save, so the regression test injects `QuotaExceededError` at the project IndexedDB write boundary. The lesson stayed open and saved after the injected error was removed. Native quota exhaustion, eviction, real-device performance and screen-reader compatibility require separate evidence. The workspace network policy denied the Firefox and WebKit downloads. [Browser and device matrix](web-compatibility.md#phase-6-local-candidate)
