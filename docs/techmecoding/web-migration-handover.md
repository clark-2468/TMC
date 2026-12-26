# TMC web migration handover

**Status.** Phases 1–6 are complete. Phase 7 is in qualification, with release clearance withheld. Draft #54 preserves the reproducible Pillow experiment. Pyodide core bzip2 has an independent release hold. The [provenance and notice annex](web-migration-handover-evidence.md) and [offline operator record](web-migration-handover-operator.md) preserve the evidence for a fresh checkout.

## 1. Project baseline

TMC brings guided accessible lessons, real Python execution and tracing, multi-file projects, datasets, plots, persistence and backup to the existing Code - OSS web workbench. Keep learning local by default and available without accounts, AI or a local Python installation. Preserve the separate desktop path, strictly opt in to runtime execution and preview every optional data transfer. See the [original requirements](../TMC_REQUIREMENTS.md), [migration plan](web-migration.md), [build guide](web-build.md), [compatibility matrix](web-compatibility.md) and [execution security contract](web-python-security.md).

| Phase | Completed work and evidence |
| --- | --- |
| 1 · Foundation | Branch, compatibility audit, minified web build and packaged Chromium lessons. Baseline `05d7e24c9b3`, foundation `d4032bc6393` and `0760e95dce2`. [Roadmap](web-migration.md) |
| 2 · Runtime | Pinned Pyodide and opt-in isolated execution, bounded IO, cancellation/reset and CPython comparison. #22 squash `04ef21bbd96`, closeout #24. [Integration review](web-migration.md#phase-2-integration-review) |
| 3 · Projects and data | Browser persistence, Explorer, import/ZIP recovery, selected-file execution, pinned scientific wheels and bounded figures. #25–#28, implementation tip `e8400400f38`. [Validation](web-phase-3-validation.md) |
| 4 · Education | Bounded real execution trace and recording, scoped playback, multi-file and scientific lessons, exact CPython observations. Implementation tip `cea806ab17cc48b9346258b68a786db40cf27b17`. [Validation](web-phase-4-validation.md) |
| 5 · AI, security and performance | Provider-free baseline, opt-in local mock tutor/generator, consent and validation, isolation, performance and deferred cache feasibility. #35–#38 implementation `9d7b95b83468f2008048c4fc496991fb246f50f7`; docs #39 `823af6ca806d29c760e548b902832f3999c7b7c0`. [Closeout](web-phase-5-validation.md) |
| 6 · Deployment preparation | #41–#45 static staging and two-site HTTPS, automated build checks, compatibility and rollback rehearsals. Implementation `71433b63c617ed4397c035a6befec4be6d29dcd2`, tree `70dd3b484449a2c1ad0b53c58e7771b49af438a2`. Docs #46 `473f2bf38d687103de3b323511a9e9d6ea88d2f0`, tree `e0c5977b1f2dc6a45b18a374363cf9f833ff5ef0`. [Closeout](web-phase-6-validation.md) · [Hosting plan](web-phase-6-hosting.md) |

Phase 7 integrated direct tar and Node SQLite transitive tar remediation, KaTeX and its notice, the independent qualification workflow, a test-only Pillow backport harness, native notice evidence and the Chromium-only scope. Source/advisory clearance, final redistribution and hosting remain open. [Dependency baseline](web-dependencies.md) · [Qualification workflow](web-phase-7-qualification.md) · [Pillow experiment](web-phase-7-pillow-qualification.md) · [Earlier Pillow notice review](web-phase-7-pillow-redistribution-review.md)

## 2. Exact Git and workflow state

Repository `clark-2468/TMC`, `refs/heads/web-migration` verified at `e4454b287f5469fb57a1c751122f27cd6c42b1bd`, tree `68c09c46626abff86915c459e6472d5f46af5e34`. Recheck after any owner squash and use the live remote target, even if the active worktree is on an older branch.

| PR | State and actual squash commit or exact draft head | Verified evidence |
| --- | --- | --- |
| [#47](https://github.com/clark-2468/TMC/pull/47) | Merged, `06c88eebda81ade731d3427125c1ea277a05da90` | [Direct tar post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51676830912) |
| [#48](https://github.com/clark-2468/TMC/pull/48) | Merged, `cc9458ae24b5c3d4325c68bbff75e32931296bb7` | [KaTeX 0.18.10 post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51697752837) |
| [#49](https://github.com/clark-2468/TMC/pull/49) | Merged, `25e6c9c3c0122923bcb34b01b1dfb4605b4e3e85` | Linux SQLite native smoke and tar 8.0.2 validation. [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51713082897) |
| [#50](https://github.com/clark-2468/TMC/pull/50) | Merged, `a3f0e980f686b631fd68d7af6e5227dbf01ffebf` | [Two clean public builds and matching archive digests](https://github.com/clark-2468/TMC/actions/runs/51754748562) for tested #49 source and loopback origins, evidence only. [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51763119556) |
| [#52](https://github.com/clark-2468/TMC/pull/52) | Merged test harness, `9ec457d70840907cd38cd1a4c9bdff6853ec7756` | [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51808711163) |
| [#53](https://github.com/clark-2468/TMC/pull/53) | Owner squash `5564dc15ad39d203f7ff6d35c43f5bca8778e3e3`, sole parent #52, tree `46ec6d1538f233bff63f2de5abbaa5e6dcac84ca` | Binary delta SHA-256 `b39adfbbb08ee87f6495df8862a1ac720aeb1bf909b4da5cfbd61a2869e714c6`. [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51828148493) Actions, Python and JS/TS passed. Evidence scope only. |
| [#51](https://github.com/clark-2468/TMC/pull/51) | Owner squash `e4454b287f5469fb57a1c751122f27cd6c42b1bd`, sole parent #53, exact target tree above | Binary delta SHA-256 `b43731f6a9d952ddc804a695ef59f3547218debcfcbdcb4563e8fe4527d33b9d`. [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/51843143079) Actions, Python and JS/TS passed. [Browser matrix](https://github.com/clark-2468/TMC/actions/runs/51828769988), [candidate](https://github.com/clark-2468/TMC/actions/runs/51828769939) and [isolation](https://github.com/clark-2468/TMC/actions/runs/51828769924) passed on the matching reviewed tree. |
| [#54](https://github.com/clark-2468/TMC/pull/54) | Open draft, `web/phase-7-pillow-native-remediation` at `2d4f58bec33a6f57e686b9f7965f81c6fdbdbead`, tree `804cc4630fc70f15d2aecc90d5d3b9762c0ac22e` | Ordered trial `383068ffeb6e5b76fd76ad0da158104b420bd001` has #51 squash then draft head with the same tree. Delta SHA-256 `0e8a9a3fe5db853b14d92083ecde085652240a99fb8cece955a4bea3e31f1cf5`. [Qualification](https://github.com/clark-2468/TMC/actions/runs/51853757710), [all CodeQL](https://github.com/clark-2468/TMC/actions/runs/51853757708), aggregate and review checks passed. Preserve the draft while evidence is open. |

#54 reproduces a **1,074,118-byte** `pillow-13.0.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl`, SHA-256 **`dd4efa63f9a6f43162d112b9648c158dc5aec7b310cb0e905e375124ab95f257`**. Both clean builds matched wheel, archive link trace, bundle inventory and notice evidence. ABI/RECORD, four benign codecs, dependent science, packaged Chromium 149.0.7827.55, integrity rejection/reset, isolation, cancellation/deadline and disabled-runner recovery passed. Earlier [exact rebuild and packaged run](https://github.com/clark-2468/TMC/actions/runs/51832741512) produced the same candidate. [Exact draft scripts](https://github.com/clark-2468/TMC/tree/2d4f58bec33a6f57e686b9f7965f81c6fdbdbead/scripts/tmc-pillow-native)

The shipped Pillow pin is `1db12e46ff0c7df27a97621f7064a111ae15af3831e8a838f75b9c161bbb1443`, 1,057,576 bytes. The earlier #52/#53 wheel `9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2`, 1,057,352 bytes, remains on hold because it links affected FreeType 2.13.3. #54 remains test-only, with no committed runtime pin change or wheel upload.

## 3. Consolidated bundled native inventory

The [evidence annex](web-migration-handover-evidence.md) gives exact archived digests, provenance, notice text and advisory reasoning. **Affected input** means a matched upstream issue or unremediated source. **Hold** means evidence is insufficient to clear the shipped binary. **Source non-applicability evidence** is limited to a named issue. **Open** means the source/notice, reachability or advisory assessment remains incomplete. Reachability here refers to shipped code or exposed configured Python facilities.

### Main Pyodide module

Pyodide 314.0.8 release `f37a18559ae11c5f371beb1c9462a663fc461`, CPython 3.14.2, wasm32, Emscripten 5.0.3, ABI 2026_0. WASM SHA-256 `e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329`; JS glue `22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972`. It ships in both app modes; execution remains gated by the approved configured runner. Core system libraries are separate from Pillow's side-module archives.

| Component | Provenance, licence and scope | Advisory / action |
| --- | --- | --- |
| Pyodide and CPython | Pyodide MPL 2.0, CPython upstream licence. Existing core notices are staged. Release recipe supplies standard-library modules. | **Open.** Verify corresponding source and full native per-object closure, including SDK components below. |
| bzip2 1.0.6 | Exact runtime version, SHA-512-pinned SDK archive and retained licence. Standard-library bzip2 is present. | **Release hold, CVE-2019-12900.** The exact pinned source matches the pre-fix context; upstream `74de1e2e6ffc9d51ef9824db71a8ffee5962cdbc` applies forward only. Identified Pyodide SDK patches omit it. Shipped-binary provenance for a separate fix is absent. |
| zlib 1.3.1 | Exact version probe and pinned SDK archive, zlib licence retained. Core CPython zlib is independent of Pillow. | **Source evidence against applicability of CVE-2026-85091's named path.** Exact source lacks the named routine and Pyodide patches leave the source unchanged. Document narrower GHSA vs broader CNA range. Other issues remain for review. |
| SQLite 3.39.0 | Exact in-memory source ID `14e166f40dbfa6e055543f8301525f2ca2e96a02a57269818b9e69e162e98918`; recipe uses autoconf 3390000 and upstream copyright disclaimer. Available via Python `sqlite3`; separate from Node/#49. | **Open.** Verify exact patch provenance and native advisories; wrapper-only findings do not resolve this build's applicability. |
| Zstandard 1.5.7 | Stdlib metadata and CPython source-deps tag. Matching LICENSE and COPYING retained. | **Open** for exact build/source provenance, notice selection and applicable advisories. |
| liblzma 5.2.2 | Exact version export; XZ 5.2.2 recipe. COPYING identifies liblzma as public domain and distinguishes separately licensed tools. | **Open** for exact component, source/patch and advisory mapping. |
| LLVM compiler-rt and libc++abi | Exact WASM contains source paths for both. Emscripten 5.0.3 component notices retained, including Apache-2.0 with LLVM exceptions and legacy terms. | **Open** for additional linked SDK components and component-specific notices. No absence inference for libc/musl, libunwind or libc++ from string scans. |
| libffi and Hiwire | Makefile pins `f08493d249d2067c8b3207ba46693dd858f95db3` and `6a1e67280a15d929ebeceee54a6358c9c8d5f697`. Exact notices retained and WASM symbols corroborate linkage. | **Open** per-object and advisory mapping. |
| Emscripten glue and platform code | Emscripten 5.0.3 MIT and University of Illinois/NCSA source terms. The extension builder uses `SIDE_MODULE=2`. | **Open** for component-specific attribution beyond the evidence above, in both app packages. |

### Pillow and direct static dependencies

| Component | Provenance, licence and exposure | Advisory / action |
| --- | --- | --- |
| Pillow 13.0.0 / ImageMath | Pinned source and embedded Pillow licence. #54 uses upstream fix `f1d7ae17507a9131ee5f7599dd045a6ef4d40e08`. Available to selected scientific workloads. | **Affected existing pin**, GHSA-rr9w-vmjp-9cg9. No published fixed release listed at handover. Exact #54 backport and benign tests passed. |
| FreeType | #54 pins snapshot `84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c` (2.15.0 dev), linked legacy SJLJ archive, exact FTL notices retained. Original driver registry restored, with HVF excluded. | **Earlier 2.13.3 input affected**, CVE-2026-23865. #54 includes published fixes reviewed for that CVE and CVE-2026-50811/95512. Broader snapshot advisory/notice review open. |
| zlib 1.4 | #54 pins `99623ef7097352da7993ba614161fd6a311e046e`, exact licence retained. PNG round trip verified. | Contains reviewed fix for CVE-2026-85091. Retain distinct notice and review other applicable advisories. |
| libwebp 1.6.0 | Pinned `4fa21912338357f89e4fd51cf2368325b59e9bd9`, linked WebP/mux/demux. COPYING and PATENTS retained; codec exercised. | **Earlier 1.2.2 input affected**, CVE-2023-4863. Reviewed selected OSS-Fuzz ancestry only for 1.6.0. |
| libtiff 4.7.2 | Linked archive, pinned recipe, matching source notice and benign codec round trip. | Enumerated OSS-Fuzz ancestry checked; complete native advisory reconciliation open. |
| IJG JPEG 9f | SHA-512-pinned SDK archive, linked JPEG, API 9.0 reported. Preserve IJG README and acknowledgement. | **Open** for full native advisory review. |
| libpng / compiler additions | Exact Pillow link trace records seven archives, no libpng separately; six WASM modules declare no dynamic-library names. | These observations do not settle complete static source/SDK attribution. Keep bundled member hashes. |
| Aileron and Adobe Courier Bold | Aileron subset attributed CC0 via Pillow #7354 and embedded metadata. Byte-matched legacy `courB08` fallback bitmaps carry Adobe/DEC permission, copyright, trademark and disclaimer terms. | Keep applicable notices with both eventual app packages. Recover exact text from annex. |

### Scientific wheels and fonts

[Authoritative 21-wheel inventory](web-scientific-python.md#inventory) records versions, sources and example licences. The retained Phase 6 package's read-only ZIP listing identified the following native-named members. Counts are file evidence, not a full linked-archive inventory. Confirm the final exact wheel digests and recipe graph before selecting notices.

| Distribution | Observed native or bundled content | Remaining verification |
| --- | --- | --- |
| NumPy 2.4.6 and SciPy 1.18.0 | 15 and 107 native-named files; SciPy includes `scipy.libs/libopenblas.so`. | Identify exact OpenBLAS/BLAS/LAPACK builds, licences, dynamic/static overlap and advisories. |
| pandas 3.0.2 and scikit-learn 1.8.0 | 45 and 69 native-named files. | Map code, SDK imports, vendoring, licences and applicability on exact final members. |
| Matplotlib 3.10.8 | Eight native-named files and 39 packaged font files. Uses Pillow. | Map exact graphics/codecs/fonts independently of Pillow, including FreeType if separately embedded. |
| contourpy 1.3.3 and kiwisolver 1.5.0 | One native-named file each. | Resolve build graph, runtime code, notice and advisory applicability. |
| Remaining 13 distributions | cycler 0.12.1, et-xmlfile 2.0.0, fonttools 4.62.1, joblib 1.5.3, mpmath 1.4.1, openpyxl 3.1.5, packaging 26.1, pyparsing 3.3.2, python-dateutil 2.9.0.post0, pytz 2026.1.post1, six 1.17.0, SymPy 1.14.1, threadpoolctl 3.6.0. | No native-named members or standalone font files in retained listing. Still verify embedded content, wheel notices and shipped graph. |

Keep the independent semver investigation separate. The annex also retains the historical npm advisory-path inventory. Review actual bundled npm/extension paths and avoid assuming that desktop findings apply to the static package or that no package result implies clearance.

## 4. Remaining Phase 7 work in priority order

1. Complete main-module object attribution, wheel/transitive native inventory and actual shipped advisory reachability. Reuse archived digests and evidence, especially for #54. Check for a compatible official fixed Pillow release.
2. Resolve **core bzip2 hold** independently of Pillow. Obtain exact binary provenance proving a backport, or owner authorisation to qualify a narrow 314.0.8 backport or verified bzip2 1.0.8 port. New core needs repeat builds, exact binary and ABI/lock integrity, component notices and configured/recovery tests. A newer Emscripten SDK alone gives no fix evidence. No core rebuild initiated.
3. Complete exact native/embedded/SDK attribution and obtain explicit owner redistribution clearance. Include replacement Pillow notices, LLVM component notices, IJG and FreeType acknowledgements, WebP PATENTS, Adobe/DEC and other exact applicable texts in both app manifests after authorisation. Existing stage emits core notices but no explicit replacement Pillow notice set. Check required presence and hashes independently of general manifest consistency.
4. Only after clearance create a separate runtime PR, with explicit offline/ephemeral verified wheel inputs, exact size and digest, fail-closed integrity and matched notices. Preserve #54 draft and owner manual squash. Reverify live trial and post-merge checks for any later squash.
5. Requalify the exact final source and configured/recovery pair on independent pinned hosted builds. Verify matching inventories, manifests and archive SHA-256, security, no outbound runtime requests, exact recovery, package limits and the relevant performance and accessibility checks. Public CI retains evidence only; retain final packages locally on an authorised machine. The owner ruled out a new private repository and accepted matching public hosted archive digests for tested configurations. Older workflow documentation mentions a private caller. Follow the newer owner decision. Local disk is constrained.
6. Re-run real desktop Chrome and Edge independently on the final pair and document exact versions and OS. #51 passed Chrome 159.0.8154.112 and Edge 159.0.4402.72 on Ubuntu 24.04. Firefox 151.0 and Playwright WebKit 26.5 passed compatibility message, zero Python asset/runner requests and ZIP recovery only. Defer Safari, WebKit and Firefox execution, and keep unsupported configurations unqualified.
7. Continue offline Cloudflare preparation using the [operator record](web-migration-handover-operator.md). The approved architecture is two distinct Cloudflare Pages Free Direct Upload projects with production `pages.dev` origins, pinned Wrangler and £0/month. After separate approval and assignment of hostnames, validate exact live HTTPS headers, origin boundaries and same-origin recovery, then rehearse paired rollback before launch.
8. Seek separate owner decisions for any residual risk, redistribution, Cloudflare creation/deployment, public release and `main` integration. Record final reviewed source/tree, package hashes and test/rollback evidence.

## 5. Owner decisions and release boundaries

Manual owner squash only. Overnight authorisation ended. Preserve distinct app and runner sites, opaque sandbox, integrity checks, scoped CSP/cross-origin isolation, bounded protocol, no outbound execution, local storage and disabled-runner recovery. Keep the incompatibility message and ZIP recovery on supported fallback configurations. No live AI, credentials, broker, service workers or offline caching. No expenditure, domain purchases, paid services, Cloudflare project creation, deployment, distribution, public publication, new repositories, automatic GitHub deployments, protection changes or `main` integration without explicit authorisation. Codex cannot accept unresolved security/licensing risk for the owner. Preserve the separate semver work.

## 6. Opening prompt for the replacement Codex chat

> Resume TMC Phase 7 in `clark-2468/TMC`. Read `AGENTS.md` and `docs/techmecoding/web-migration-handover.md` with both linked annexes. If unmerged, read them from the PR “Hand over TMC Phase 7 web release qualification” on `docs/web-migration-handover` targeting `web-migration`. Verify live source, PR and check identities against the handover before changing anything. Preserve draft #54, reuse its proven builds and packaged Chromium evidence, and follow the prioritised Phase 7 plan. Keep the independent Pyodide bzip2 release hold. Do not initiate a core rebuild, select or repin a runtime, accept residual risk or clear redistribution without my explicit authorisation. Initial scope is verified Chromium only, with Firefox/Safari/WebKit fail-closed recovery and deferred execution. Owner manual squash only. Retain all existing security boundaries and keep semver work separate. No spending, new private repository, Cloudflare projects/credentials/deployment, wheel/package publication, live AI or main integration without my explicit approval. Use existing TMC public evidence-only CI and retain final packages locally on an authorised machine. Avoid repeating completed work.
