# Phase 5 readiness · Optional AI, security and performance

[Migration roadmap](web-migration.md) · [Phase 4 evidence](web-phase-4-validation.md) · [Product requirements](../TMC_REQUIREMENTS.md)

## Entry criteria

Phase 5 requires owner approval and verification of the actual Phase 4 integration tree. Reuse evidence from identical trees and rerun the checks affected by intervening changes. The baseline is an opt-in Chromium workbench with local projects, scientific execution and ephemeral observation. Ordinary editing, lessons, ZIPs, Python, figures and traces must remain usable without sign-in, a model or an upload. Keep the desktop interpreter, terminals, Git and v1 lesson format.

The remaining evidence covers additional browser engines, real mobile hardware, constrained memory, storage eviction, fresh desktop packaging and the production host configuration. Check their current status in the compatibility matrix before claiming support. Preserve the independent semver remediation recommendation.

## Optional tutoring and lesson generation

1. Audit the web and desktop paths through `ILanguageModelsService`, the lesson tutor, context assembly and consent UI. Identify existing model contributions and any network, storage or logging calls before enabling a provider in web. Exercise a provider-free browser first.
2. Define a small request contract for the task, current objective, the learner's question and explicitly selected excerpts. Preview the exact fields, destination, size limit and truncation before sending. Keep draft sharing off by default. Exclude recordings, frame values, project trees, datasets, environment details, workspace identifiers and execution output from automatic context. The Python frame and worker have no model access.
3. Implement against an in-process mock if approved. Cover unavailable or disabled providers, declined consent, cancellation, timeouts, oversized responses, rate limits, stale drafts and late replies. The mock receives only synthetic context. Assert zero model calls on import, ordinary execution, recording, playback, autosave and ZIP operations.
4. Treat lesson instructions, code and model output as untrusted. Keep suggestions read-only until the learner explicitly applies them. A generated lesson goes through the existing v1 parser, import bounds and a review preview. Tests should cover malformed JSON, unknown fields, hostile Markdown, copied example frames and a prompt embedded in a synthetic file. Preserve the distinction between author examples and observed learner execution.
5. Evaluate a delegated, short-lived user session only after an explicit provider and data-handling decision. Shared credentials would require an independently approved authenticated broker with server-side secrets, tenant isolation, origin restrictions, rate limits, retention and a spending cap. A browser bundle, worker, IndexedDB, source map, log or lesson archive must never contain a shared API key. Keep a mock-only fallback and a functional model-free path.

## Security review

| Area | Evidence needed before extending support |
| --- | --- |
| Execution site | Repeat origin, header, frame, port and worker checks using the exact candidate configuration. Confirm credential-free isolation, CSP, COOP/COEP, Trusted Types, JSPI and fail-closed behaviour. Recheck embedding and sign-in if proposed. |
| Records and files | Verify bounded validation for trace messages, output, project snapshots, ZIPs and PNGs. Check text rendering, late and out-of-order data, cancellation and reset, discarded recording writes, conflict handling and the 16 MiB project-file cap. Exercise storage failure and interruption with synthetic fixtures. |
| Privacy | Inspect network and storage during learning, execution, playback and synthetic tutoring. Confirm recordings and their output stay in memory and never enter telemetry, model context or exported projects. Record approved fields and retention rules for any model service separately. |
| Supply chain | Compare pinned manifests and lockfiles, dependent checks and current alerts. Hash the shipped workbench, runtime and wheels, verify notices and review distribution rights. Recheck cross-spawn and track semver independently. |

## Performance and caching

Measure cold and warm application load, compressed transfers, runtime start, first output and trace observation, repeated reset, scientific package loading and figure rendering. Record peak process memory and retained heap separately, with browser version, hardware, sample count and cache state. Include a device with limited memory and exercise worker termination and recovery. Use stored traces to measure seeking without replaying Python. Report medians and tail latency with sample counts. Bring proposed resource changes back for approval.

Profile the largest bundles and measure each artifact against the provisional 25 MiB ceiling. Prefer scheduling and transfer improvements that preserve integrity and the existing execution budgets. If approved for investigation, a PWA prototype should cache versioned immutable assets by digest and keep an explicit rollback manifest. It should exercise mixed versions, partial downloads, eviction and offline startup. Keep project data, prompts and recordings out of caches. Require fresh coverage before advertising offline support.

## Decisions for the owner

| Decision | Proposed starting point |
| --- | --- |
| Scope | Approve a mock-only tutoring slice, an isolation review and performance measurement. Accept each independently and keep provider trials gated. |
| Context and consent | Approve exact fields that the learner may choose to share, destination display and retention terms. Keep recordings, datasets and execution output out of automatic context. |
| Provider and credentials | Defer provider selection, real requests, sign-in, shared credentials, external services and spending until separate approvals. |
| Caching and distribution | Approve the offline experiment separately. Preserve the separate approvals for an actual host, public release, spending and merging into `main`. |
| Support claims | Agree on required browsers, devices, accessibility coverage and acceptable resource budgets using the measurements. Retain explicitly documented limitations until verified. |

The Phase 5 exit evidence should include a successful provider-free workflow, mock consent and denial tests, approved data-flow and threat-model records, comparable performance samples, an integrity and size inventory, and recovery evidence. Production hosting and release remain separate Phase 6 and Phase 7 decisions.
