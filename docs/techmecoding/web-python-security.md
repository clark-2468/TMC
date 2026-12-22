# Browser Python security assessment

[Migration decisions](web-migration.md) · [Test entry point](../../scripts/tmc-python/test.mts) · [Dependency review](web-dependencies.md)

**Decision 04 approved for gated hosts only.** The initial synthetic experiment at `8d8fa658c65` preceded workbench integration. Evidence is limited to Linux Chromium 156.0.8078.79. There is no deployed origin, user content, server execution, account or shared secret. Recheck containment before widening the audience, adding packages or connecting persistence.

## Phase 6 local HTTPS rehearsal

Serve the verified `app/` and `runner/` roots on separate registrable sites. The rehearsal uses two `.test` hostnames and a loopback listener. It checks the package against its private manifest before binding, serves listed assets through `GET` and `HEAD`, and consumes `_headers` as server configuration. Ensure the exact same-origin requests and absence of redirects on the final host before any release. [Static hosting feasibility](web-phase-6-hosting.md)

The workbench uses COOP `same-origin`, COEP `require-corp`, and an application CSP that only permits same-origin fetches and the configured runner frame. Trusted Types enforcement applies to the workbench entry documents. The existing extension-host document keeps its separate hash-pinned bootstrap and same-origin worker policy. The opaque Python runner keeps its original Trusted Types policy, script hash, `connect-src 'none'`, exact application `frame-ancestors` and isolated worker lifecycle. The test Chromium session pins the local certificate's public key. TLS verification elsewhere retains its normal configuration.

The rehearsal covers an unconfigured shell, rejection of a synthetic runtime digest mismatch before starting Python, and reset and retry with the verified assets. Cancellation and the existing 60-second execution deadline each dispose of the sandbox iframe. Its request audit allows only the two exact local origins and checks for unexpected sockets and service workers. These checks apply to the local package and selected browser. A provider must separately demonstrate actual header, HTTPS, MIME, cache and redirect behaviour. [Local reproduction](web-build.md#phase-6c-two-site-https-rehearsal)

## Integrated scope through Phase 5

The Phase 5 squash chain preserves the Phase 4 runner, dependency inputs, storage and execution controls. Packaged Chromium audits on the merged source cover default, configured isolated Python and opt-in mock modes. They observe only fixture traffic on approved loopback origins and check for unexpected outbound requests, sockets or service workers. The configured audit verifies sampled synthetic recording output stayed out of IndexedDB and Web Storage. These results apply to the tested origins, browser and fixtures. [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification)

The optional mock runs on the workbench side. Its interface receives the confirmed bounded payload and cancellation token. Selected draft text requires opt-in per request, and traces, Python output, datasets and unselected project files stay outside automatic context. The tutor renders text and the strict v1 generator opens an unsaved editor for manual review. The Python runner retains its original port and authority. Production hosting, real providers, retention, shared credentials and offline caches retain their separate approval gates. [Phase 5 data-flow review](web-phase-5-validation.md#regression-and-privacy) · [Phase 6 security prerequisites](web-phase-6-readiness.md#security-and-resource-prerequisites)

## Integrated scope through Phase 4

The Phase 3 checkpoint integrates the approved snapshot bridge and scientific packages. Project execution is a separate, explicit action. The owner then approved opt-in recording and manually merged it into `web-migration` through `cea806ab17cc48b9346258b68a786db40cf27b17`. The earlier findings below cover the original single-source path. [Phase 3 merge](web-phase-3-validation.md#merged-branch-verification) · [Phase 4 threat review](web-phase-4-readiness.md#security-and-privacy) · [Merged trace verification](web-phase-4-validation.md#merged-branch-verification)

### Phase 4 recording boundary

The merged workbench routes version 3 recording batches through the existing per-run private port. The receiver checks the sender, run sequence, ordinal, event shape, source reference, stack, bindings and total limits before a batch reaches the view. The parent retains the external watchdog. The worker uses the same opaque frame, disposable execution context, asset verification, input and deny-by-default network and storage policy as ordinary execution.

The view treats observations as untrusted plain text for education. Recording cannot publish a filesystem result, grade an exercise or act on a learner's behalf. The selected source snapshot and transient observations clear with the recording. They have no persistence, archive, telemetry or AI route. Temporary project writes remain inside the worker. Untrusted code can influence its own observations. Worker termination and accepted message budgets provide bounded application-level handling while browser allocation and structured cloning retain residual memory risk.

| Boundary | Verification on the merged tree | Remaining trust assumption |
| --- | --- | --- |
| Host and execution site | Gate checks, disabled-host lessons, separate loopback sites, opaque origin, cross-origin isolation, JSPI, Trusted Types and CSP. The shipped runner hash matches the staged header. | Operators must verify independent HTTPS sites, credential isolation, headers, no redirects and no execution-site service workers. |
| Worker and messages | Network, socket, script and storage probes, nested worker denial, malformed messages, authority tests, output limits, deadline, Stop and a subsequent clean run. | A hostile worker can forge a value or omit events. Cloning happens before validation. |
| Project authority | Selection excludes project IDs and private state. Open-editor guards, revision checks, unselected-path rejection, cancellation and assertion rollback passed. | Any selected text can be printed or written to output. Review results and protect local backups. |
| Assets and figures | Pinned packages, SHA-256 checks, negative integrity tests, PNG length, CRC, dimensions, structure, canvas rendering and re-encoded download. | A valid package or PNG can still be expensive. Do not assume a hard memory limit, macro protection or spreadsheet sanitisation. |

## Phase 3B and 3C project boundary

The [project provider](web-project-files.md) mounts one browser project in the application. Files remain data, including imported Python, workspace configuration and unfinished lesson JSON. Learning Mode validates a lesson before displaying it. Opening a project grants no access to the execution site. The single-source Run action remains unchanged. [Run Project](web-project-python.md) sends a saved entry plus selected project files after explicit approval. The host withholds handles, project IDs and private progress. Version 2 replies are restricted to that run and revision. Treat every return as hostile, require user review and protect dirty, open and newer files at commit. Do not enable the new action outside an approved host.

## Phase 3D package and figure boundary

The [scientific asset inventory](web-scientific-python.md) extends the app's verified asset list. Only the trusted application downloads a selected package closure. The worker reads supplied bytes during boot and returns to the native blocked network environment before executing Python. A project result can also contain up to four checked PNGs. Image decoding is separate from project write-back. The host draws pixels on canvas and re-encodes downloads. Repeat the negative network, storage, protocol and rendering checks after changing any asset or runner.

## Trust boundaries

Assume imported Python is hostile, including a programme that reaches arbitrary JavaScript inside its worker. The browser, the workbench, the versioned bootstrap and the exact verified distribution are trusted. Assets to protect include the user's session, workbench APIs, other projects, private files, prompts and availability. The worker may forge any result or suppress errors. Never treat its output as a grade, command, path, HTML or evidence of authorship.

1. The test host binds two ephemeral loopback ports. The app uses 127.0.0.1 and the execution page uses localhost. Require independent HTTPS sites in production. Reserve the latter solely for the reviewed static bootstrap with no authentication, cookies, logging of user content, service workers, redirects or uploads. An opaque child reports origin `null`, so checking the window and a fixed frame URL alone cannot authenticate a redirected document. The execution host and its configuration are part of the trusted base.
2. Both documents send COOP `same-origin`, COEP `require-corp`, nosniff and no-referrer. The runner adds CORP `cross-origin` and restricts frame ancestors to the app. The app restricts frame sources to the runner and fetches same-origin pinned assets with credentials omitted and redirects rejected. Only a hashed script can start the test page. Never copy the test app CSP wholesale onto Code - OSS. Review its extension hosts, webviews, assets, sign-in and pop-ups separately.
3. Use a fresh iframe with `sandbox="allow-scripts"` and delegated cross-origin isolation. No same-origin privilege, navigation permission or pop-ups. A classic worker loaded from a local Blob inherits the runner CSP. Only a hashed bootstrap, blob scripts and Wasm compilation are permitted. Default, network, form and base URL access are denied. No network origin is authorised for modules. `worker-src blob:` alone allowed a nested worker. Require Trusted Types for script sinks and allow only the bootstrap policy name. The frame accepts the exact URL it created. The worker reserves that name with no URL factory before loading Pyodide. Rejection of both another policy and a child worker was observed. Fail closed on unsupported engines.
4. The frame checks the parent window and origin. The parent checks the child window, opaque origin and handshake. Only that opaque target needs `*` delivery. A transferred MessagePort carries the run. The trusted frame owns termination. The app validates version, fresh ID, sequence, exact fields, type, state, ports and UTF-8 budgets. Its watchdog is outside the worker. Close the port and discard the entire frame after each run. The harness selects only its compiled fixtures. The separate product bootstrap has a prepare message, checks its own environment and sends ready before accepting one bounded snapshot on that port.
5. Verify the npm archive SHA-512 before parsing in memory and each file SHA-256 in Node and the browser. The local cache option verifies the same files. Bootstrap reads for Wasm and stdlib return verified in-memory responses. Native fetch is restored before testing. No CDN, arbitrary wheel downloads or general network proxy. Empty `jsglobals` reduces accidental access. Python introspection and exposed callables may still reach JavaScript, so the browser policies have to withstand native worker calls.
6. The fixture adapts `sys.stdin.readline` using Pyodide's `run_sync` and a Promise with a bounded synthetic reply. This exercises WebAssembly JavaScript Promise Integration (JSPI) without sharing memory between sites. Never block the workbench or rerun a programme to supply input. Without required isolation, Trusted Types or JSPI, keep execution unavailable pending a reviewed fallback.

## Observations

Run `node scripts/tmc-python/test.mts` after the [frozen root install](web-build.md) and Playwright Chromium setup. Set `TMC_CHROMIUM` for an installed Chromium or `TMC_PYODIDE` for a directory of the exact five assets. Node behind an environment proxy may require `--use-env-proxy`. The harness exits on failed assertions. Its columns are fixture, outcome, milliseconds to ready, total milliseconds, milliseconds to termination acknowledgement and parent timer ticks during execution.

| Check | Result |
| --- | --- |
| Arithmetic, conditions, iteration, functions, class and script identity | Returned 24, separate warning, `__main__ lesson.py` and fresh state on repeated starts and after a timeout. |
| Unicode, input cancellation and errors | Prompt then `café 🐍 ✓` in order. Stopped while awaiting a reply. The exception contained lesson.py, divide and ZeroDivisionError. |
| Authority | App and worker cross-origin isolated. Worker origin null. SharedArrayBuffer available. No worker DOM, localStorage or cookieStore. IndexedDB open, Cache Storage and OPFS denied. No fixture path for another project. No handles sent. |
| Egress | Native app and runner requests, a modified asset URL, redirect endpoint, script import, dynamic module import and WebSocket denied. Neither local server saw a probe or upgrade. No external endpoints were probed. |
| Integrity and messages | Rejected an altered expected digest and malformed live worker reply. Direct receiver tests rejected wrong version, stale ID, extra fields, missing keys, invalid type, sequence gaps, replay, oversized multibyte chunks, aggregate overflow and output after completion. |
| Exhaustion | A request above the platform's representable size was rejected. A multibyte output flood hit the 65,536-byte budget. Enforce at most 1,024 messages of up to 4,096 bytes each. The worker also stops sending at its own lower message threshold. |
| Infinite loops | Stop scheduled after 150 ms and watchdog after 300 ms. Parent timer advanced 17 and 31 times respectively. Both frame acknowledgements arrived 2 ms after the request. This measures a call to terminate, not OS memory reclamation. Fresh Python then passed. |
| Startup | One fresh profile, first ready 5,981 ms and next ready 4,946 ms including local fetch, verification, iframe and interpreter. Four files came from cache on the second run. Wasm transferred again. CPU contention during compilation produced starts over 20 seconds. No real network or device percentile claim. |

The initial inline hash failed until the HTML declared UTF-8. A module worker failed to start in the opaque document. A classic worker loaded the verified modules successfully. An early negative integrity test rejected before other downloads settled and the following fetch failed. Waiting for all digest checks fixed the sequence. The Trusted Types change addressed the observed nested-worker failure. Recheck these behaviours on browser upgrades.

## Workbench validation

The minified Code - OSS workbench passed the loopback opt-in scenario in Chromium 156. A deliberate 503 cancelled the other in-flight downloads (the test server can report a reset). Reset fetched the assets and reached ready without opening output. Run accepted Unicode input and printed the result. The draft remained editable while the captured snapshot looped indefinitely. Stop returned control. Opening the edited draft in an untitled Python editor prepared a fresh runtime and running the editor command returned 42. A file backed by a real user directory was deliberately excluded. The unconfigured package passed all five published lessons, playback and invalid-version rejection with Run absent.

Initial test failures changed the harness. Intercepting the main document with Playwright caused Chromium to reject loopback frame navigation under Local Network Access. Supplying the configuration in the real server response fixed the classification without weakening browser checks. An early editor command raced preparation. The test now waits for ready. Chromium also emitted an unhandled page error when the opaque worker queried IndexedDB enumeration. The direct open test now verifies denial with page errors treated as failures. An earlier concurrent browser run was stopped under memory pressure.

The test server warned about its existing same-origin extension-host iframe. That is distinct from the Python frame, which only has allow-scripts. The packaged editor also requested a missing optional regexp language detection asset. Review extension hosting and automatic language detection separately. Explicit Python mode worked. Do not publish this test host.

## Integration review on 16 December 2026

At `962de43`, assigning `sys = 3` and printing it produced the intended output followed by an erroneous AttributeError during the runtime flush. Console setup, input and flushing now use a separate Python dictionary. The same synthetic programme finished successfully. The input fixture reassigns `sys`, `ask` and `run_sync` and checks that console helpers are absent from learner globals. This prevents accidental name collisions. Python introspection remains in the threat model.

With the corrected worker, the Chromium isolation suite, packaged opt-in workbench and all five disabled-host lessons plus invalid-version rejection passed before synchronisation. The local servers recorded no egress probes. A standalone check of host selection with simulated browser capabilities rejected absent configuration, wrong app, same hostname including a different port, non-origin URL, insecure runner and missing secure context, isolation, Trusted Types or JSPI. These checks do not validate a deployed host.

Re-staging for `https://app.example.invalid` produced a 7,788-byte execution page and 559-byte header file. The hash matched the exact inline script. The staged policy retained network denial, the specific frame ancestor, blob worker restriction and Trusted Types. Check actual response headers on every proposed host. A denied data URL in the worker alone does not establish that all HTTPS connections are blocked. Repeat the [integration checks](web-migration.md#phase-2-integration-review) against the synchronised commit.

## Merged branch verification

On 16 December 2026, the merged tree at `04ef21bbd96` matched the approved runtime candidate including the host gate, protocol, loader and bootstrap. The staged files matched the previously tested bytes. Synthetic probes on the merged checkout confirmed the opaque isolated worker, no DOM or direct storage, denied network, redirect, module, script, WebSocket, duplicate policy and nested worker attempts. No probe reached either loopback service. Tampered integrity input, unexpected messages and replay, sequence and UTF-8 limits were rejected. The packaged workbench required opt-in and a user run. Cancellation and recovery passed. The full earlier output flood, input cancellation and timeout results remain applicable to the identical code. The latter tests were not rerun.

These results apply to controlled Chromium loopback hosts. Continue requiring a separate credential-free execution site, strict headers, no redirects, no service workers or secrets, verified assets, an opaque frame, a fresh worker, bounded messages and an external watchdog. The subsequently approved project authority is limited to the selected snapshot and reviewed file changes described above. No real user files or credentials entered the test.

## Residual risk and approved scope

A deliberate oversized allocation test does not establish a heap cap. Browser structured cloning can consume memory before a receiver validates data. Message floods, native code, additional browser channels, side channels, console diagnostics and renderer crashes need further testing. The Phase 2 probes used no real cookies, credentials, project storage, network services or learner work. Phase 3 used actual IndexedDB with synthetic data. No Firefox, WebKit, mobile, production HTTPS, full workbench header or credential-flow guarantee follows from these tests. A responsive test page is only preliminary evidence for the workbench.

The approved integration uses [IPythonExecutionService](../../src/vs/workbench/contrib/techMeCoding/browser/pythonExecution.ts) and a [disposable session](../../src/vs/workbench/contrib/techMeCoding/browser/pythonSandbox.ts). The trusted embedder provides an exact origin pair. The gate checks the configured application origin, a distinct runner hostname, secure context, isolation, Trusted Types and JSPI. Only the loopback test pair allows HTTP. Site separation, absence of credentials and correct headers are operator prerequisites. A hostname comparison cannot verify registrable domain ownership or DNS, and a compromised execution site could impersonate the bootstrap. Do not configure an unreviewed site.

Preparation starts with a Python editor or lesson. The host fetches and keeps verified files in memory. Each new execution uses a fresh frame. The worker reserves the policy name before Python, checks its opaque origin and isolation, then requires data fetch, IndexedDB and duplicate policy creation to fail. The active programme is sent only after ready. A fresh frame has a 60-second load deadline. A run has a 60-second deadline including prompts. Stop discards the frame and cancels pending requests. Reset also drops the cached assets and clears output. There is no cooperative interrupt or web trace API. Project snapshots and pinned packages use the separately approved actions above.

The single-file snapshot contains only current text (at most 65,536 UTF-16 units) and a restricted basename or main.py. File and draft edits made during execution do not affect the run. The existing editor displays the bounded streams in order in a virtual text document. Input uses Quick Input with a 1,024-unit bound. Do not type secrets. Output and traceback links, persistence, terminal escapes and automatic execution are outside scope. The active text model must have Python language mode. No workspace traversal occurs.

## Assets and distribution

Pyodide 314.0.8 embeds CPython 3.14.2. See [pinned digests](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts). The five payloads total 13,530,536 bytes uncompressed or 6,343,086 bytes with separate local gzip level 6 compression. The local test served uncompressed bytes.

| File | Bytes |
| --- | ---: |
| pyodide.mjs | 17,758 |
| pyodide.asm.mjs | 1,250,259 |
| pyodide.asm.wasm | 9,597,892 |
| pyodide-lock.json | 119,077 |
| python_stdlib.zip | 2,545,550 |

The Phase 1 package remeasured 2,323 files and 240,162,495 bytes. Sessions and workbench were 25,159,994 and 25,096,399 bytes, leaving 1,054,406 and 1,118,001 bytes under 25 MiB. The Phase 2 minified build measured 2,323 files and 240,173,476 bytes. Sessions was unchanged and workbench grew to 25,104,523 bytes with 1,109,877 bytes left. At `962de43` the five verified assets plus a 7,546-byte execution page and 559-byte header file for the example origin bring the combined local inventory to 2,330 files and 253,712,117 bytes before a workbench host and additional notices. Keep them outside the entry bundles. Cloudflare Pages or Workers Static Assets remains provisional. Verify both HTTPS host configurations, cache behaviour, Wasm MIME, exact policy hashes, origin allowlists, redirect and error responses before choosing hosting.

No runtime binary is committed. Before redistribution provide [Pyodide MPL 2.0 source and licence](https://github.com/pyodide/pyodide/tree/314.0.8), the [CPython licence and notices](https://github.com/python/cpython/blob/v3.14.2/LICENSE), a reviewed inventory of linked libraries, standard library and toolchain obligations, plus the existing application and extension notices. The npm metadata alone does not clear redistribution. No additional wheels were loaded.

## Phase 6 integrated package

The merged release tools use two independent HTTPS sites and retain the credential-free opaque runner, its worker CSP and the existing disposal and execution limits. Staging compares the packaged extension host document with the tracked source before using its pinned CSP hash. The configuration and test manifest stay outside both served roots. Python stays disabled without trusted runner configuration. The opt-in mock remains local and requires explicit consent. The combined record includes the observed integrity rejection and recovery, cancellation and deadline, project and recording isolation, and outbound request, socket and service worker observations. Verify these controls again at any separately approved provider. [Merged validation](web-phase-6-validation.md#merged-branch-verification) · [Phase 7 readiness](web-phase-7-readiness.md)
