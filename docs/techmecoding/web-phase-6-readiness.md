# Phase 6 readiness · Deployment preparation

[Migration guide](web-migration.md) · [Phase 5 validation](web-phase-5-validation.md) · [Compatibility](web-compatibility.md) · [Python security](web-python-security.md)

## Entry gate

The owner approved Phase 6 deployment preparation after Phase 5 closeout. The starting revision is the #39 documentation squash `823af6ca806d29c760e548b902832f3999c7b7c0`, tree `9753911a381d29dfe68a062078eea2776f0c96c4`. Its sole parent is the verified Phase 5 implementation at `9d7b95b83468f2008048c4fc496991fb246f50f7`, tree `36e4bea069e441955c60862988886d5808dbb546`. Recheck target drift and package provenance as each review advances. Keep the normal web product provider-free by default. Optional mock tutoring and generation require an explicit trusted host setting. Preserve the v1 lessons, local projects, selected-profile data and trace isolation, the signed-off desktop behaviours and the independent semver investigation. [Phase 5 merged evidence](web-phase-5-validation.md#merged-branch-verification)

## Recommended architecture

Build one reviewable, reproducible static application artefact and one disjoint runner artefact from the same verified Git tree. Stage them locally with a version manifest binding the build, app and runner allow-list origins, CSP bootstrap hashes, Pyodide files, wheels, licence records and each artefact's decoded size and digest. Run both sites with production-equivalent HTTPS and headers in an isolated test fixture. Keep the existing explicit application-side configuration and fail closed on unavailable or mismatched runtime. Use content-addressed paths and ordinary HTTP caching for immutable assets. Select live origin names and activate hosting only after separate owner approval. [Hosting feasibility](web-phase-6-hosting.md)

The application serves the workbench and verified package bytes. The runner site serves the sandbox bootstrap and its fixed response policy. Keep credentials, cookies and project handles confined to their authorised origin and context. A release manifest and its previous verified version provide the rollback unit. The manifest contains build metadata and paths only. Authorise any external site or release separately. The proposed rehearsal uses synthetic fixtures, local HTTPS, the isolated runner and the existing optional mocks. Live AI, accounts, shared credentials, external hosts, paid services and service workers each require a separate approval.

## Implementation stages and acceptance criteria

| Stage | Acceptance |
| --- | --- |
| 6A · Assess hosting feasibility | Compare capacity, cost, HTTPS, site separation, security headers, caching and rollback. Select a candidate and document what requires local or hosted verification. |
| 6B · Prepare the production build | Record commit, tree, toolchain, lockfiles and provenance. Build both static roots and verify manifest hashes, licence notices and the 25 MiB individual asset ceiling. Identify unavoidable build variance and scope desktop evidence. |
| 6C · Rehearse secure local hosting | Serve the exact artefacts over local two-site HTTPS using production-equivalent MIME, isolation, CSP, Trusted Types and cache headers. Test the unconfigured path, policy and integrity failures, cancellation, worker disposal and project isolation. |
| 6D · Automate build validation and rehearse rollback | Build and validate without publication. Bind artefacts to a release version. Rehearse interrupted updates and paired rollback with verified assets and retained project data. |
| 6E · Expand compatibility, accessibility and performance evidence | Exercise the lessons, project and scientific workflows, runtime recording and mock AI boundaries. Test additional browser engines, keyboard and assistive technology where available. Distinguish emulation, real devices and scenarios with sufficient timing samples. |
| 6F · Validate the integrated candidate | Review actual merged trees and run combined product, security, dependency and operational checks. Record residual risks and prepare the release review and Phase 7 readiness assessment. |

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
2. Review projected costs, domain ownership, privacy and retention before separately approving any hosting setup, public availability or expenditure.
3. Set performance and reliability budgets from the baseline. Decide which unresolved compatibility or dependency findings block a release.
4. Consider service-worker or offline experiments, data retention and live AI as separate decisions. Keep public deployment, desktop release changes and a main merge gated.

Public deployment and Phase 7 implementation each require explicit owner approval.
