# Phase 6 readiness · Deployment preparation

[Migration guide](web-migration.md) · [Phase 5 validation](web-phase-5-validation.md) · [Compatibility](web-compatibility.md) · [Python security](web-python-security.md)

## Entry gate

Use the verified Phase 5 integration at `9d7b95b83468f2008048c4fc496991fb246f50f7`, tree `36e4bea069e441955c60862988886d5808dbb546`, as the candidate baseline. Phase 6 implementation requires the owner’s explicit approval. Recheck target drift and package provenance at that point. [Phase 5 merged evidence](web-phase-5-validation.md#merged-branch-verification) Keep the normal web product provider-free by default. Optional mock tutoring and generation require an explicit trusted host setting. Preserve the v1 lessons, local projects, selected-profile data and trace isolation, the signed-off desktop behaviours and the independent semver remediation work.

## Recommended architecture

Build one reviewable, reproducible static application artefact and one disjoint runner artefact from the same verified Git tree. Stage them locally with a version manifest binding the build, app and runner allow-list origins, CSP bootstrap hashes, Pyodide files, wheels, licence records and each artefact's decoded size and digest. Run both sites with production-equivalent HTTPS and headers in an isolated test fixture. Keep the existing explicit application-side configuration and fail closed on unavailable or mismatched runtime. Use content-addressed paths and ordinary HTTP caching for immutable assets. Select origin names and host-specific tooling only after the owner reviews and approves them.

The application serves the workbench and verified package bytes. The runner site serves the sandbox bootstrap and its fixed response policy. Keep credentials, cookies and project handles confined to their authorised origin and context. A release manifest and its previous verified version provide the rollback unit. The manifest contains build metadata and paths only. Authorise any external site or release separately. The proposed rehearsal uses synthetic fixtures, local HTTPS, the isolated runner and the existing optional mocks. Live AI, accounts, shared credentials, external hosts, paid services and service workers each require a separate approval.

## Implementation stages and acceptance criteria

| Stage | Acceptance |
| --- | --- |
| 6A · Freeze the release candidate | Record commit, tree, toolchain, all lockfiles and provenance. Build the static workbench and runner and verify the manifest and hashes. Every individual artefact fits in 25 MiB, including the full runtime wheel. Confirm extension and package distribution rights and notice placement. Document any unavoidable build variance. |
| 6B · Rehearse local two-origin hosting | Serve the exact artefacts using production-equivalent HTTPS, MIME, cross-origin isolation, CSP, Trusted Types and cache headers. Test first load, disallowed and unavailable runtime configuration, policy mismatch, stale assets and digest mismatch. Use narrowly scoped exact-origin responses. Verify the runner’s deny-by-default network policy and credential-free isolation. |
| 6C · Validate support and release risks | Exercise five lessons and their authored frames, progress recovery, ZIP import/export, Python and scientific libraries, recording/playback, reduced-motion and keyboard flows, consent and draft boundaries. Add evidence on targeted browsers, real mobile hardware, constrained memory and assistive technology. Run an approved fresh desktop smoke build. Record unsupported paths explicitly. |
| 6D · Rehearse rollback | Stage two compatible, verified manifests and exercise interrupted updates, corruption, old tabs and failed runner startup. Roll both roots back together. Confirm local projects, drafts and export survive artefact changes. Report recovery times, limits, and steps the owner can verify. |
| 6E · Prepare a release decision | Record GitHub status, dependency triage and residual risks, environment support and open matrix rows, accessibility, performance, offline feasibility and an operator checklist. Obtain each separate approval before host spending, public deployment, signed distribution or integration into main. |

## Security and resource prerequisites

- Test with synthetic data. Keep datasets, execution output, recordings and unselected project files out of automatic AI context. Reconfirm zero model calls, outbound execution requests and durable trace data in default and audited workflows.
- Reuse controls for the 16 MiB project limit, 1 MiB lesson import limit, PNG bounds, bounded trace protocol, worker watchdog and clean termination. Validate recovery under low storage and memory. Use scenario-specific sample counts before making latency claims.
- Recheck advisories against the exact frozen graph and both deployed bundles. Keep the confirmed cross-spawn fix and review semver independently, including the vendored copy and bundle reachability. Resolve or explicitly accept any release-blocking finding before shipping.
- Keep asset and policy integrity checks separate from the host’s caching behaviour. Signed builds, cross-engine behaviour, real hardware, production telemetry, distribution rights and deployment approvals require their own evidence.

## Release blockers and remaining evidence

| Area | Evidence required before an expanded support or release decision |
| --- | --- |
| Origin and release integrity | Verify app and runner registrable-domain separation, exact response headers, URL and redirect behaviour, MIME, and digest and CSP agreement on the proposed host. Keep an executable local rollback rehearsal tied to the previous manifest. |
| Browser and device coverage | Verify the intended browser versions, real Android and iPadOS hardware, assistive technology, keyboard and touch, constrained memory, IndexedDB denial and eviction, fresh starts, and recovery from a failed or interrupted run. The verified Phase 5 rows cover Linux Chromium and loopback fixtures. |
| Distribution | Verify extension and wheel distribution rights, notices, reproducible inventory and size headroom. Record native desktop build and smoke evidence separately. Confirm initial support scope and keep signed release, distribution and main decisions separate. |
| Dependency risk | Reconcile the full alert inventory with imports reachable from shipped bundles. Prioritise the independent semver investigation and reachable validator, archive and Markdown dependencies. Retain the owner’s direct evidence for the four closed cross-spawn alerts. |
| Timing and resource budgets | Compare repeated cold, warm and isolated runs under deployment-equivalent settings. Record bytes, browser and network configuration, sample counts, median, tail and peak memory. Treat single-host variance and Phase 5 scientific smoke timings within their measured scope. |
| Deferred capabilities | Treat service workers, offline installation, live providers and account-backed services as separate proposals. If later approved, establish consent, cache integrity, privacy, eviction and rollback evidence for that scope. |

Stop the rehearsal and retain the previous verified artefacts if the staged manifest, policies, workflow results or source inputs disagree. A failed or unverified release candidate requires review before promotion.

## Decisions for the owner

1. Confirm required browser and device support for the first release, including screen readers and constrained devices.
2. Approve the local rehearsal topology and whether to evaluate a named static host. Review projected costs, domain ownership, privacy and retention before any host setup that requires credentials or expenditure.
3. Set performance and reliability budgets from the baseline. Decide which unresolved compatibility or dependency findings block a release.
4. Consider service-worker or offline experiments, data retention and live AI as separate decisions. Keep public deployment, desktop release changes and a main merge gated.

Phase 6 implementation awaits owner approval.
