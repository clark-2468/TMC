# Phase 5 readiness · Optional AI, security and performance

[Migration roadmap](web-migration.md) · [Phase 4 evidence](web-phase-4-validation.md) · [Product requirements](../TMC_REQUIREMENTS.md)

This records the original approval proposal. The owner approved provider-free and mock-only implementation, security and performance evaluation, and a caching feasibility assessment. The merged acceptance record and the next phase's separate approval gate are documented below. [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification) · [Phase 6 readiness](web-phase-6-readiness.md)

## Entry criteria

Phase 5 requires explicit owner approval. Start from the verified Phase 4 integration at `cea806ab17cc48b9346258b68a786db40cf27b17` on `web-migration`. This is an opt-in Chromium workbench with local projects, scientific execution and ephemeral observation. Ordinary editing, lessons, ZIPs, Python, figures and traces must remain usable without sign-in, a model or an upload. Keep the desktop interpreter, terminals, Git and v1 lesson format. Reuse matching evidence and retest any intervening executable, dependency or host changes. [Merged Phase 4 evidence](web-phase-4-validation.md#merged-branch-verification)

The remaining evidence covers additional browser engines, real mobile hardware, constrained memory, storage eviction, fresh desktop packaging and the production host configuration. Check their current status in the compatibility matrix before claiming support. Preserve the independent semver remediation recommendation.

## Optional tutoring and lesson generation

1. Audit the web and desktop paths through `ILanguageModelsService`, the lesson tutor, context assembly and consent UI. Identify existing model contributions and any network, storage or logging calls before enabling a provider in web. Exercise a provider-free browser first.
2. Define a small request contract for the task, current objective, the learner's question and explicitly selected excerpts. Preview the exact fields, destination, size limit and truncation before sending. Keep draft sharing off by default. Exclude recordings, frame values, project trees, datasets, environment details, workspace identifiers and execution output from automatic context. The Python frame and worker have no model access.
3. Implement against an in-process mock if approved. Cover unavailable or disabled providers, declined consent, cancellation, timeouts, oversized responses, rate limits, stale drafts and late replies. The mock receives only synthetic context. Assert zero model calls on import, ordinary execution, recording, playback, autosave and ZIP operations.
4. Treat lesson instructions, code and model output as untrusted. Keep suggestions read-only until the learner explicitly applies them. A generated lesson goes through the existing v1 parser, import bounds and a review preview. Tests should cover malformed JSON, unknown fields, hostile Markdown, copied example frames and a prompt embedded in a synthetic file. Preserve the distinction between author examples and observed learner execution.
5. Evaluate a delegated, short-lived user session only after an explicit provider and data-handling decision. Shared credentials would require an independently approved authenticated broker with server-side secrets, tenant isolation, origin restrictions, rate limits, retention and a spending cap. A browser bundle, worker, IndexedDB, source map, log or lesson archive must never contain a shared API key. Keep a mock-only fallback and a functional model-free path.

## Recommended architecture

Keep the existing Code - OSS language-model service boundary and v1 parser. The current tutor selects an OpenAI model, asks for confirmation and includes the draft only when selected. Lesson generation sends a topic and format instructions, parses the response through the v1 validator and opens an unsaved JSON editor for review. The shared helper bounds accumulated response text and can return partial text after some stream failures. Treat that behaviour as a review item for the stricter generation flow. Capability discovery, provider activation and model options still need inspection on the packaged web product. [Tutor](../../src/vs/workbench/contrib/techMeCoding/browser/lessonTutor.ts) · [Generator](../../src/vs/workbench/contrib/techMeCoding/browser/generateLesson.contribution.ts) · [Model adapter](../../src/vs/workbench/contrib/techMeCoding/browser/openAILessonModel.ts)

- **Authorise in the application.** Start with an explicit learner action, then build an immutable snapshot from an allow-list. Show the destination and exact learner fields after truncation. Send that snapshot once when confirmed. Discard it on cancellation, a changed draft, a different lesson, a different destination or editor disposal. Repeat the preview before any retry that would send again.
- **Keep the request narrow.** A tutor can use the question and bounded lesson context selected in the preview, with selected draft text disabled by default. Generation needs the topic and static lesson format. Begin with the existing 1,000-character question or topic limit and 4,000-character optional draft limit. Consider a 16 KiB total UTF-8 request ceiling, including framing, and retain the 1 MiB v1 lesson import ceiling for completed candidates. Agree on the exact limits before the first implementation.
- **Keep execution local.** Place the mock on the workbench side of the model service. Give the model adapter only the approved request and a cancellation token. Its interface has no execution, workspace, filesystem, tool-call, trace, storage or credential authority. Ignore non-text output and render advice as inert text. Require a successful terminal response before validating a generated lesson. Review the candidate in an unsaved editor and require the established explicit import action.
- **Keep live connectivity separate.** A future provider requires approval of identity, endpoint, authentication, data processing, retention and budget. Prefer a short-lived delegated user session scoped to that destination. Propose a broker only if needed, with separate authentication, tenant separation, request limits, secret management, reviewed logging and a revocation path. Keep those dependencies outside the Python execution site.

## Proposed stages and acceptance

| Stage | Work | Acceptance evidence |
| --- | --- | --- |
| 5A · Baseline and data flow | Audit existing web and desktop tutor, generator, provider activation, request assembly, persistence and logging. Inventory the packaged workbench and confirm the execution boundary on the current tip. | Provider-free packaged tests cover the five lessons, local project recovery, recording, scientific runs and unconfigured hosts. Network and storage observations on synthetic fixtures show zero tutoring sends and no trace or execution output entering model context or durable storage. Record what activation and model discovery do. |
| 5B · Mock-only tutor | Add a capability gate and an in-process model test double through the existing service. Preview bounded context and approve a single send. | The mock captures exactly the previewed fields and destination once per approval. No provider, denial, empty question, navigation, changed draft, timeout, late reply and cancellation leave core learning usable. A response crossing its byte ceiling is discarded. Advice stays inert and can never affect grading or project state. |
| 5C · Mock-only lesson generation | Send a topic with fixed format instructions. Validate the completed candidate through the v1 parser and existing input bounds. Show it for review. | Valid synthetic output opens an unsaved JSON draft and runs only through an explicit user action after import. Malformed, oversize, partial and cancelled output creates no lesson. Unexpected fields and active content remain inert or fail validation. Existing authored frames and recorded observations remain distinct. |
| 5D · Security and resource review | Repeat the isolation suite, inspect data flow and capture comparable load, execution, seeking and recovery samples. Review dependencies, notices and the distribution inventory. | All Phase 4 checks still pass on the tested tree. Model and worker boundaries stay separate, including cancellation and rejected replies. Every staged asset stays within the 25 MiB ceiling. Report timing and memory by scenario and environment. Investigate any repeatable regression against the agreed budget before widening support. |
| 5E · Optional cache and integration review | Investigate versioned static asset caching only after separate approval. Verify the final integrated tree and package together. | Partial updates, mixed versions, stale caches, eviction, interrupted fetches and recovery behave predictably. Cached bytes match the approved manifest. Project data, prompts and recordings remain outside the service-worker cache. Complete hosted checks and obtain manual integration approval before claiming the tested scope. |

## Security review

| Area | Evidence needed before extending support |
| --- | --- |
| Execution site | Repeat origin, header, frame, port and worker checks using the exact candidate configuration. Confirm credential-free isolation, CSP, COOP/COEP, Trusted Types, JSPI and fail-closed behaviour. Recheck embedding and sign-in if proposed. |
| Records and files | Verify bounded validation for trace messages, output, project snapshots, ZIPs and PNGs. Check text rendering, late and out-of-order data, cancellation and reset, discarded recording writes, conflict handling and the 16 MiB project-file cap. Exercise storage failure and interruption with synthetic fixtures. |
| Privacy | Inspect network and storage during learning, execution, playback and synthetic tutoring. Confirm recordings and their output stay in memory and never enter telemetry, model context or exported projects. Record approved fields and retention rules for any model service separately. |
| Supply chain | Compare pinned manifests and lockfiles, dependent checks and current alerts. Hash the shipped workbench, runtime and wheels, verify notices and review distribution rights. Recheck cross-spawn and track semver independently. |

## Performance and caching

Measure cold and warm application load, compressed transfers, runtime start, first output and trace observation, repeated reset, scientific package loading and figure rendering. Record peak process memory and retained heap separately, with browser version, hardware, sample count and cache state. Include a device with limited memory and exercise worker termination and recovery. Use stored traces to measure seeking without replaying Python. Report medians and tail latency with sample counts. Bring proposed resource changes back for approval.

Use a pinned Chromium build, fresh profiles for cold samples and alternating order for warm comparisons. Aim for at least 20 samples per main scenario before making tail-latency claims. Record renderer heap, peak process-tree proportional memory, worker churn, per-request bytes and timing separately. Keep the existing Phase 4 capture, watchdog, output, file and PNG limits during the baseline. Investigate startup variance and retained growth before proposing any budget change. Treat keyboard and reduced-motion checks at a narrow viewport as desktop evidence. Real mobile, screen readers and other engines need their own runs.

Profile the largest bundles and measure each artifact against the provisional 25 MiB ceiling. Prefer scheduling and transfer improvements that preserve integrity and the existing execution budgets. If approved for investigation, a PWA prototype should cache versioned immutable assets by digest and keep an explicit rollback manifest. It should exercise mixed versions, partial downloads, eviction and offline startup. Keep project data, prompts and recordings out of caches. Require fresh coverage before advertising offline support.

## Decisions for the owner

| Decision | Proposed starting point |
| --- | --- |
| Scope | Approve the provider-free baseline and mock-only stages, then review the isolation and performance evidence. Treat live provider trials as a separate decision. |
| Context and consent | Approve exact fields that the learner may choose to share, destination display and retention terms. Keep recordings, datasets and execution output out of automatic context. |
| Provider and credentials | Defer provider selection, real requests, sign-in, shared credentials, external services and spending until separate approvals. |
| Caching and distribution | Approve the offline experiment separately. Preserve the separate approvals for an actual host, public release, spending and merging into `main`. |
| Limits and support claims | Approve or revise request and response byte limits. Agree on required browsers, devices, accessibility coverage and latency and memory budgets using measured baselines. Retain documented limitations until verified. |

The Phase 5 exit evidence should include a successful provider-free workflow, mock consent and denial tests, approved data-flow and threat-model records, comparable performance samples, an integrity and size inventory, and recovery evidence. Production hosting and release remain separate Phase 6 and Phase 7 decisions.
