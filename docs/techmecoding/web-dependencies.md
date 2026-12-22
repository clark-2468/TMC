# Web dependency triage

15 December 2026 · [Public remediation log](security-remediation-log.md) · [Python assessment](web-python-security.md)

## Phase 3 close-out

The [combined record](web-phase-3-validation.md#merged-branch-verification) separates the final lockfile and asset checks from the earlier registry audit. No JavaScript package input changed since the Phase 2 merge. Cross-spawn remains fixed on the reviewed locks. Keep [semver](security-remediation/2026-12-16-semver.md), including all 62 paths and the vendored workbench source, on an independent remediation track. Resolve remaining high and moderate findings before making release claims. The scientific wheels have a separate trust and redistribution review.

## Original Phase 2 audit

The GitHub push summary on the default branch reported 191 dependency warnings, including four critical, 118 high, 50 moderate and 19 low. Main `05d7e24` and web-migration `0760e95` had identical dependency inputs. Only the four critical records could be reconciled individually. The integration lacked dashboard access. Do not infer the identities or disposition of the remaining 187 from an npm scan.

Independent `pnpm audit --json` results on the frozen baseline follow. These are advisory and range entries per workspace and can overlap. A package can be present but unused, optional or bundled into a different target. Keep private exports out of Git.

| Workspace | Critical | High | Moderate | Low | Web relevance |
| --- | ---: | ---: | ---: | ---: | --- |
| Root | 2 | 31 | 21 | 9 | Includes shipped extensions, desktop, tests and tooling. |
| Build | 1 | 4 | 8 | 1 | Produces artefacts. Review CI permissions and untrusted build inputs. |
| Remote | 0 | 23 | 1 | 1 | Only the KaTeX record had a path from the web importer. Remote server tar and Zod paths do not originate there. |

## Phase 3D inventory

See the [21 scientific wheels, licences and sizes](web-scientific-python.md#inventory). All hashes, versions and approved relationships are pinned. No npm inputs or cross-spawn safeguards changed. Maintain the independent semver investigation and retain distribution gates.

## Phase 3B inventory

No new dependency or lockfile change. The [project archive reader and writer](web-project-files.md) use typed arrays, Web Crypto, browser streams and native raw DEFLATE decoding. Stored ZIPs use no decompressor. The project store retains IndexedDB schema 1. No scientific packages or additional execution assets are staged. Keep the independent semver investigation separate from this feature.

## Priorities

1. [Windows command injection](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) accounted for all four original critical alerts. The original root resolutions were 6.0.6 and 7.0.6. The build and standalone Claude locks resolved 7.0.6. [#21](https://github.com/clark-2468/TMC/pull/21) and [#23](https://github.com/clark-2468/TMC/pull/23) delivered compatible fixes for the migration and default branches. Retain the Windows launch guards, including for MCP stdio clients. See the [closure record](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration).
2. Review [Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) in the packaged Markdown and Mermaid extensions first. Both declare 4.4.3. [#20](https://github.com/clark-2468/TMC/pull/20) proposes 4.6.7, leaves v3 paths and overlaps other lockfile work. Confirm which inputs reach bundled validators. [KaTeX](https://github.com/advisories/GHSA-238p-pmpm-9mq7) 0.16.47 is present in the staged web tree and Markdown graphs. Evaluate 0.18.2 or later with rendering and sanitisation tests before crossing versions.
3. Prioritise archive processing separately. The root and remote reports each include 22 high tar records. Distinguish remote extraction and build inputs from static web assets. The Python test harness verifies the exact archive digest before parsing regular files into memory. It extracts nothing to disk. Audit embedded CPython and Wasm dependencies separately from npm.
4. [#11](https://github.com/clark-2468/TMC/pull/11) covers qs, XML adapters and test serialisation. [#12](https://github.com/clark-2468/TMC/pull/12) covers CSV, proxy certificate tests and IP handling. [#15](https://github.com/clark-2468/TMC/pull/15) targets simulation Electron, [#17](https://github.com/clark-2468/TMC/pull/17) Node source-map readers and [#18](https://github.com/clark-2468/TMC/pull/18) build authentication. Review runtime consumers before classifying tooling dependencies as unreachable. Reconcile shared lockfiles on a fresh base, retain policy checks and run packaging and desktop validation independently. None was merged here.

Before distribution obtain the remaining dashboard inventory, map exact versions and bundled code to reachable inputs, check vendored libraries and licences, review high findings in CI and Windows agents, and verify fixes in the appropriate branch. Existing checks and the seven-day policy remain in force.

## Default branch follow-up

[The independent main fix](https://github.com/clark-2468/TMC/pull/23) merged on 16 December 2026. The owner verified four Fixed statuses in Dependabot. The merged web and default branches have identical affected lockfiles. Check the Windows workflow filters separately in any future branch reconciliation. The main workflow covers both root majors, while the migration workflow has a narrower root sample.

The merged web audit again showed no critical or cross-spawn records. Counts below refer to the registry audits, not the GitHub alert inventory.

| Graph | High | Moderate | Low |
| --- | ---: | ---: | ---: |
| Root | 27 | 24 | 9 |
| Build | 2 | 10 | 1 |
| Remote | 23 | 2 | 1 |
| Standalone Claude | 0 | 0 | 0 |

See the independent [semver investigation](security-remediation/2026-12-16-semver.md). Prioritise reachable archive, Markdown, KaTeX and validator findings before introducing new import paths. No unrelated upgrades were applied.

## Phase 5 integration

The merged source retains the baseline dependency manifests and lockfiles. Root still pins cross-spawn 6.0.10 and 7.1.2, and build and standalone Claude pin 7.1.2. The Phase 5 package audit verifies all 21 wheel records and embedded notices. Registry audit counts describe the frozen dependency graphs. The GitHub API returned HTTP 403 for the default-branch alert inventory, so the owner's earlier direct verification remains the evidence for the four closed alerts. Review the independent semver investigation, reachable bundled advisories and distribution rights separately before release. [Phase 5 dependency and policy evidence](web-phase-5-validation.md#dependencies-and-policy) · [Cross-spawn closure](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration) · [Semver investigation](security-remediation/2026-12-16-semver.md)

## Phase 6 production candidate

Production-only registry audits against the frozen build inputs found 42 root advisories, one build advisory and 26 remote advisories. The critical count was zero, and all advisory IDs were present in the Phase 5 registry snapshot. These graphs contained 24, one and 23 high-severity records respectively. Review reachability from the shipped web artefacts and the independent semver work before release. The root, build, remote and standalone Claude lockfiles match the Phase 6 entry revision and retain the cross-spawn remediation. The candidate package verification covers all 21 pinned wheels. [Build-only workflow](../../.github/workflows/tmc-web-candidate.yml) · [Scientific package inventory](web-scientific-python.md#inventory)

## Phase 6 merged dependency check

The merged implementation leaves the Phase 6 entry dependency manifests and lockfiles unchanged, including the cross-spawn fixes in the root, build and standalone Claude graphs. The fresh registry audit and packaged wheel inventory are recorded with the merged build evidence. Advisory counts describe the registry graphs and include tooling and desktop consumers. Before release, distinguish shipped reachability from build-only exposure and keep the independent semver review separate. [Merged validation](web-phase-6-validation.md#merged-branch-verification) · [Cross-spawn closure](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration)

Fresh production registry audits on the merged revision returned 41 root records (24 high, 14 moderate and three low), one high build record, and 26 remote records (23 high, two moderate and one low). All had zero critical records. The new high `tar` advisory was reported for `7.5.22` in root and remote graphs. The lockfiles are byte-identical to the Phase 6 entry, so this is a change in registry findings. The static file inventory contains no standalone `tar` package directory. Review bundled, build, desktop and remote reachability and the compatibility of the patched major version before signing off distribution. Keep the archive build-only and the independent semver review separate. [New `tar` advisory](https://github.com/advisories/GHSA-9239-v992-p74f)
