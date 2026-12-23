# Phase 7 readiness assessment

[Phase 6 validation](web-phase-6-validation.md) · [Hosting feasibility](web-phase-6-hosting.md) · [Compatibility and recovery](web-compatibility.md) · [Dependency review](web-dependencies.md)

## Entry evidence

Phase 6 integrated the two-site static package, local HTTPS rehearsal, build-only checks, private archive, and browser compatibility and recovery fixtures. The implementation tip is `71433b63c617ed4397c035a6befec4be6d29dcd2`, tree `70dd3b484449a2c1ad0b53c58e7771b49af438a2`. Use the reviewed Phase 6 closeout and the actual documentation squash as the next planning baseline. Phase 7 implementation requires explicit owner approval. Deployment, infrastructure, distribution and integration into `main` each require separate owner approval.

## Proposed substages and acceptance criteria

| Substage | Work proposed | Evidence required before advancing |
| --- | --- | --- |
| 7A · Release candidate and distribution scope | Select the exact source revision, supported environments and distribution channels. Review Code - OSS and bundled extension rights, runtime and wheel licences, required notices and any source-offer obligations. Review open dependency findings by reachability. | Record the verified source commit and tree, supported scope, complete bill of materials and rights disposition. Fix in-scope findings or obtain documented owner acceptance with a rationale, risk owner and follow-up. Keep the independent semver investigation separately reviewed. |
| 7B · Reproducible release candidate | Perform a clean pinned build and an independent repeat. Validate the two static roots, manifest, private archive and previous rollback pair. Repeat lessons, projects, scientific and recording workflows, mock consent and runtime isolation on the exact candidate. | Match the independently reviewed inventories and explain any reproducibility differences. Verify every emitted asset is under 25 MiB, the cross-spawn pins and controls are retained, CI and CodeQL pass, and the exact package contains the expected notices and no credential material. |
| 7C · Compatibility and release targets | Test the proposed browsers and systems with physical mobile devices, keyboard-only navigation, representative screen readers, storage pressure, interruption and constrained memory. Validate desktop packaging and smoke tests separately where Windows or macOS is offered. | Publish support only for verified targets. Document failures and any deliberately excluded target. Agree performance, recovery and accessibility thresholds before measuring and report sample counts, conditions and failure rates for each supported target. |
| 7D · Hosting and rollback rehearsal | With separate provider approval, verify two independent HTTPS sites on the selected service, its limits, terms and administration. Check the actual deployed response headers, redirects, MIME, caching, integrity, network isolation and privacy. Rehearse paired rollback and storage recovery. | Validate two distinct registrable sites, a credential-free runner, fail-closed runtime configuration and no learner content in sampled external request and log paths. Restore both previous site versions and recover an exact synthetic project at the original application origin. Validate the on-call owner, rollback authority and artefact retention. |
| 7E · Publication decision and handover | Present the release candidate and rollback pair for owner sign-off. Document distribution, version identification, incident handling, upgrade and rollback, and decide whether to integrate into `main`. | Obtain separate explicit approval for each intended integration, service, expenditure and publication action. Match the approved package digests and approved channel. Confirm that a release can be halted or reverted and that support and incident owners have accepted their roles. |

## Hosting proposal and release blockers

Prefer two independent Cloudflare Pages static projects if the current terms, limits and live header behaviour still fit the validated split. The workbench origin must stay stable for project storage. Keep a separate credential-free runner origin and both deployment versions paired. TMC's local rehearsal establishes the expected headers and behaviour for the package. Provider account ownership, cost, domains, uncompressed asset transport, TLS, header matching, redirects, HTTP caching and rollback retention still need verification on the selected service. Portable two-site static HTTPS hosting remains an option where it meets the same criteria. [Configuration and estimated traffic](web-phase-6-hosting.md)

Browser evidence is centred on Linux Chromium and Pixel 7 emulation. Firefox, WebKit, real low-memory mobile devices, native storage eviction, screen-reader behaviour, and Windows and macOS release packaging have outstanding validation. The browser worker protocol has bounded execution and storage operations. Browser heap enforcement has no verified guarantee. Capture performance and reliability on the approved infrastructure and intended devices before committing to release support or latency targets. [Phase 6 limitations](web-phase-6-validation.md) · [Compatibility matrix](web-compatibility.md)

Resolve or explicitly accept applicable dependency findings, including the fresh high-severity `tar` registry record, confirm redistribution rights for the offered packages, and validate the actual provider’s static delivery before public promotion. Keep an immutable manifest and the current and previous verified package pairs. Use a fail-closed Python configuration during rollout or rollback if the pair is out of sync.

## Decisions requiring owner approval

- Approve the Phase 7 scope, the release channel, the supported browsers and devices, and any documented residual risks.
- Approve provider selection, account or service activation, credentials if needed, domain registration and any expenditure separately.
- Approve any `main` integration, signing and distribution arrangement, and public publication or deployment separately.
- Approve changes to security boundaries or execution limits separately. Live AI, authentication, service workers and offline caching require separate proposals and approval.
