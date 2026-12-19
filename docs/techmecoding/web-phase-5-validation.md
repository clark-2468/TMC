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
