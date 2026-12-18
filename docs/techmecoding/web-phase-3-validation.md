# Phase 3E · Combined validation

17 December 2026 · [Implementation plan](web-phase-3-plan.md) · [Compatibility](web-compatibility.md) · [Dependency investigation](security-remediation/2026-12-16-semver.md)

## Merged branch verification

The owner manually integrated #24 through #28 on 17 December 2026. The verified tip of [web-migration](https://github.com/clark-2468/TMC/commit/e8400400f3849e1ae08b395572d6aff6aca84914) is `e8400400f3849e1ae08b395572d6aff6aca84914`. Its full tree is `6ac1f98ab571c8cff3d4c1e92625b5545685ee8f`. Each squash has the immediately preceding tip as its sole parent, starting at Phase 2 commit `04ef21bbd968dab752f20ba4f3aeab9cb29fb45a`. Each complete tree, including modes, matched the corresponding reviewed PR head.

| Change | Final reviewed head | Squash on web-migration | Checks on the head | Post-merge scan |
| --- | --- | --- | --- | --- |
| [#24 Documentation](https://github.com/clark-2468/TMC/pull/24) | `6f894dd34267532b8d90f0f4fce54aef3f4504f5` | `a537d9b5daba97bc6dd393220d5e225093dbe02e` | 4/4 · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50026475413) | [Passed](https://github.com/clark-2468/TMC/actions/runs/50063718671) |
| [#25 Storage](https://github.com/clark-2468/TMC/pull/25) | `adb932be85a954aef304165791f858bef3398292` | `12a222318bec358323c600af97086c91a6241bdc` | 5/5 · [Browser](https://github.com/clark-2468/TMC/actions/runs/50074452685) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50074453099) | [Passed](https://github.com/clark-2468/TMC/actions/runs/50117247997) |
| [#26 Explorer](https://github.com/clark-2468/TMC/pull/26) | `a134d63e774014cd476851933720dd30b8156138` | `928a328e92329ef7dcb33e525a8928e70ee3e74e` | 5/5 · [Browser](https://github.com/clark-2468/TMC/actions/runs/50118211093) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50118211076) | [Passed](https://github.com/clark-2468/TMC/actions/runs/50134407763) |
| [#27 Project execution](https://github.com/clark-2468/TMC/pull/27) | `2cd3913d37dcb4a8410c5e69f16eae2f63d5d772` | `91d5477e7b87881b56a765929345d220e317c58a` | 5/5 · [Browser](https://github.com/clark-2468/TMC/actions/runs/50134710686) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50134710727) | [Passed](https://github.com/clark-2468/TMC/actions/runs/50144534848) |
| [#28 Libraries and figures](https://github.com/clark-2468/TMC/pull/28) | `464941224ad9b19e54ad838da21e991b859fc5e3` | `e8400400f3849e1ae08b395572d6aff6aca84914` | 5/5 · [Browser](https://github.com/clark-2468/TMC/actions/runs/50144826060) · [CodeQL](https://github.com/clark-2468/TMC/actions/runs/50144825277) | [Passed](https://github.com/clark-2468/TMC/actions/runs/50162879030) |

### Why prior evidence applies

- The #24 squash added ten documentation files or edits. Reconciliation introduced no executable changes relative to the original cumulative candidate `592252da4333ca001f07a0c2a067e929cf35c878`. Its tree differs from the merged tip only under this documentation directory. The final #28 head and the target have no tracked difference anywhere.
- For #26, #27 and #28, the earlier squashes produced 9, 8 and 15 conflicting paths. Applying just the reviewed incremental patches to their respective new bases reproduced the original candidate trees after #24. The 19, 14 and 20 changed paths and blob IDs matched GitHub's trial merges. No prior feature was replayed twice.
- The four feature workflows ran on their reconciled PRs. The final PR's browser job passed frozen root, build and remote web setup, strict harness type checking, a client build, protocol and isolation probes, 30 Chromium unit tests and both workbench scenarios. The identical merged tree carries that evidence forward. [Browser job](https://github.com/clark-2468/TMC/actions/runs/50144826060/job/154626546607)
- The separate post-merge CodeQL workflow on `e8400400f3849e1ae08b395572d6aff6aca84914` concluded successfully. Actions, JavaScript and TypeScript, and Python each passed. [Post-merge CodeQL](https://github.com/clark-2468/TMC/actions/runs/50162879030)
- The merged checkout was clean during verification. Rechecked each of the 2,351 paths, sizes and digests against the [saved inventory](validation/phase-3-assets.tsv), including the separate runner and headers. The inline bootstrap hash matched its CSP. The five core files matched the application manifest. The recipe lock digest, ABI and Pillow 13.0.0 wheel matched the [pinned correction](web-scientific-python.md#pillow-security-correction). Rechecked all 21 wheel files, their exact versions, hashes, compressed and expanded sizes, source records, example embedded notices and 5,306 ZIP member CRCs. The build output is a verified earlier artefact. A later rebuild may embed different commit metadata.
- Root, build, remote and Claude dependency inputs, package manager settings and lockfiles match the Phase 2 base. Rechecked eight root references to cross-spawn 6.0.10 or 7.1.2, one build reference to 7.1.2 and the Claude 7.1.2 resolution. The Windows checks, dashboard closure evidence and frozen Claude install are inherited. The audit figures below are dated snapshots, not a refreshed advisory feed. Keep the independent [semver investigation](security-remediation/2026-12-16-semver.md) and the remaining audit work open.

### Scope of the result

| Surface | What the evidence establishes | Boundary |
| --- | --- | --- |
| Projects and recovery | Independent IndexedDB projects, nested file operations, transactional saves, verified fallback, cancelled writes, stale revision rejection, Unicode draft and exercise recovery. | Quota and denial errors were simulated. A two-page experiment exercised stale writes. Full restart, real eviction, private mode and live cross-tab refresh remain separate. |
| Explorer and backup | The workbench imported and renamed files, autosaved CSV, downloaded files and restored binary content and empty directories. ZIP recovery passed in a fresh context. | Opening a project does not grant workspace trust. Test native folder variants and additional archive tools. |
| Python and synchronisation | A chosen entry imported a local module and read CSV. Accepted binary write-back succeeded. Stop and a failing assertion published no partial file. Unit tests rejected unrelated paths, open editors, forged results and stale revisions. | Dirty and open-editor guards include simulated cases. Conflicts require preserving edits and retrying. No unrestricted disk access. |
| Scientific workflow | The workbench used all seven pinned libraries. It cleaned CSV, performed numerical, statistical, symbolic and regression checks, reopened an XLSX, read JSON and exported a PNG from two displayed figures. | The hosted source workflow reached running in 8,035 ms and completed the exercise in 15,481 ms including UI automation. Do not compare this directly with packaged loopback timings. |
| Learning and isolation | Five v1 lessons, unsupported-version rejection, opt-in execution, interactive input, Stop, deadline and recovery passed. The negative tests covered malformed messages, integrity failure, network and storage denial, nested workers and output bounds. | These checks cover controlled Linux Chromium and synthetic data. Other engines, credentials, native desktop, production headers and hostile workloads require separate evidence. |

### Rechecking a later revision

Fetch the actual target and compare `git rev-parse <revision>^{tree}` with the value above. Inspect changed paths and modes before running code. If inputs change, repeat the relevant [build and browser checks](web-build.md#phase-3b-browser-regressions), asset staging and negative tests. For a manual smoke test on a verified synthetic host, save a lesson draft, reopen it, import the [project example](web-project-python.md), run only the chosen files, check the proposed changes and restore a backup in a second profile. Use the [scientific example](web-scientific-python.md#try-an-analysis) to inspect the cleaned workbook and PNG. Confirm that an unconfigured host keeps execution unavailable.

## Original review checkpoints

The following heads supplied the earlier local evidence. The table above records the final reconciled heads and merged commits.

| Stage | Branch and review | Tested revision | Scope |
| --- | --- | --- | --- |
| 3A | [web/project-storage · #25](https://github.com/clark-2468/TMC/pull/25) | `ee979f57488577113e8a128fd8def7d30006ab5c` | IndexedDB, revisions, autosave, recovery and private lesson progress |
| 3B | [web/project-files · #26](https://github.com/clark-2468/TMC/pull/26) | `fdaded650dc597cda97ed414491b2cf6ff437772` | Explorer, working copies, file selection, downloads, validated ZIP exchange |
| 3C | [web/python-projects · #27](https://github.com/clark-2468/TMC/pull/27) | `48d741883e531fc7af7b0a532715d8f9e283a9f0` | Authorised files in a fresh worker, multi-file Python, review and commit guards |
| 3D–E | [web/scientific-python · #28](https://github.com/clark-2468/TMC/pull/28) | `592252da4333ca001f07a0c2a067e929cf35c878` | Scientific package selection, Matplotlib figures, integrated checks and Pillow correction |

Original local build candidate tree `91503341f9bb90877ba83f8fbbd7565055a95263`. The original documentation-only checkpoint is `2232559a09cda4297a186446628b7b3bed6c4bf7`. The documentation PR also records this review. Consult the [candidate build guide](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-build.md), [project guide](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-project-python.md) and [wheel inventory](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-scientific-python.md).

## Reproducible test surface

Linux x64 with two CPU cores, 8 GiB cgroup limit, Node 24.22.1, pnpm 12.16.0, npm 11.19.1 and Chromium 156.0.8078.79. Synthetic projects and disposable contexts only. The app ran on loopback with the separate opaque execution context. No actual student data, accounts, shared keys, hosted Python, cloud storage, public deployment or real third-party execution service. Build-time package retrieval is distinct from runtime access.

- Keep IDE single-source Run separate from explicit project selection. The browser checks host opt-in and isolation. Imported folders do not become trusted workspaces. Desktop file and process providers stay separate.
- Phase 3B added a dedicated view listing project paths inside Code - OSS Explorer. It uses the normal editor and file provider, without changing the host workspace. Close affected tabs before accepting replacements or deletions. Unselected files cannot be overwritten by naming them in worker output.
- The workbench offers a review of the whole change list. Conflicts fail closed and require a manual copy or retry. No inline diff, automatic merge or real-time cross-tab refresh. Python can print any selected input. Only commit reviewed results. The previous verified revision offers limited recovery. Maintain independent backups.
- Ordinary files are inert until opened. Selecting Open as Lesson validates v1 before creating a temporary lesson. Browser data is site- and profile-local, unencrypted and subject to loss. Do not store secrets. ZIP support is a restricted subset. Archive limits do not impose a heap ceiling on Python libraries reading arbitrary data.

## Combined results

The minified web build completed in 7.55 minutes. The [asset inventory with SHA-256 digests](validation/phase-3-assets.tsv) records the exact uncompressed files on disk, including both apps in the web output. It excludes build caches and the build-only upstream recipe archive. The workbench and dedicated runtime are separate sites. The browser does not load the entire inventory for a normal lesson.

| Output | Files | Bytes | Largest file (bytes) |
| --- | ---: | ---: | ---: |
| Web build | 2,323 | 240,224,970 | Sessions bundle 25,159,994 |
| Staged runtime including optional wheels | 28 | 54,573,435 | SciPy 14,029,750 |
| Combined | 2,351 | 294,798,405 | 1,054,406 bytes below 25 MiB |

The main workbench bundle is 25,142,605 bytes. Recheck both bundles on every release build against the provisional Cloudflare asset limit. The 21 optional wheels total 41,027,878 bytes and expand to 138,570,920 bytes before execution. The base Python assets total 13,530,536 bytes. The staged runner and headers total 15,021 bytes. Confirmed the inline runner hash matches the staged CSP. Neither the host configuration nor hosting costs were tested in production.

- **Packaged workbench** · Passed interactive Unicode input, simulated asset failure and recovery, Stop during an infinite loop with a responsive editor, subsequent editor execution, selection, local imports, CSV, binary write-back and rollback on cancellation and a failing assertion.
- **Scientific run** · Passed all seven libraries in the same workbench exercise. Pandas dropped incomplete rows, NumPy and SciPy checked a dot product and mean, scikit-learn fitted and predicted, SymPy differentiated, OpenPyXL and Pandas reopened the workbook and Python checked the JSON report. Matplotlib generated line, scatter, bar and histogram plots across two displayed figures. The first downloaded PNG was 23,906 bytes. Verified 21 distinct wheel requests and the installed Pillow version.
- **Disabled host** · Passed five bundled lessons, rejection of an unsupported version, saved step, exercise and Unicode draft recovery, Explorer import and rename, autosave, individual download and ZIP recovery after reload and in a fresh Chromium context.
- **Regression** · All 30 Chromium unit cases passed. Coverage includes interruption, corrupt revisions, simulated storage denial and quota exhaustion, open editors, collisions, unauthorised paths, stale revisions, malicious ZIPs, package selection and invalid PNGs. The full client type check and 66 Node build regressions passed on `5d54e64f8a3d966a86c55ee5e0e805115a7eb87a`. Reused those results for unchanged areas after the Pillow correction. Rechecked the TMC client, test harness and targeted lint on the final candidate.
- **Isolation** · Passed the independent Chromium checks including bad integrity, malformed and out-of-sequence messages, denied network and browser storage, nested worker rejection, JSPI, output limits, cancellation, deadline and clean rerun. The [project](https://github.com/clark-2468/TMC/actions/runs/50020754143) and [scientific](https://github.com/clark-2468/TMC/actions/runs/50024360262) GitHub browser jobs passed. Check [project CodeQL](https://github.com/clark-2468/TMC/actions/runs/50020754165), [scientific CodeQL](https://github.com/clark-2468/TMC/actions/runs/50024360203) and the current head of each PR before manual integration. Superseded runs were cancelled.

## Measurements

The standalone probe took 4,814 ms to ready and 4,829 ms overall on its first run. The next fresh worker in the same browser profile took 4,003 ms to ready and 4,021 ms overall. This measures profile reuse with two cumulative Wasm requests and one request for each other core asset. The packaged seven-library run reached Python running in 30,268 ms and finished file acceptance and PNG download in 49,946 ms. The timings include picker automation and loopback asset access. They do not isolate network transfer or predict performance on another device.

The packaged Python test peaked at 1,343,116 KiB and the disabled-host test at 1,044,703 KiB of sampled Chromium proportional set size. Sampling summed browser processes once per second and can miss transient peaks. This is neither a Python heap measurement nor a safety bound. The synthetic scientific profile reported a site quota of 10,737,836,405 bytes and usage of 418,165 bytes before the run. Quotas vary by device, profile and browser.

### File path and storage

A separate Chromium experiment ran the actual bundled storage, file provider, snapshot, write-back and ZIP modules on a synthetic origin. Two pages shared one database. The second page changed a saved file and the first page's stale write was rejected. Reading back from the store preserved the newer bytes.

One binary file, an empty entry script and a one-byte change were used. Each row is a single observation in milliseconds under concurrent build load. The clone column uses structuredClone, without a worker round trip. Persistence includes validation and rehashing. ZIP restore covers parsing and integrity checks before a new database commit.

| Binary size | Create and verify | Mount | Snapshot | Clone | Validate and persist | ZIP export | ZIP restore |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 KiB | 41 | 3 | <1 | <1 | 10 | 8 | 2 |
| 1 MiB | 67 | 30 | 1 | 2 | 21 | 88 | 93 |
| 16 MiB | 291 | 160 | 44 | 110 | 754 | 954 | 970 |

16 MiB plus one byte was rejected. The first local measurement script indexed the wrong synthetic array element. The corrected run selected the file by path and checked both ends of the restored data. Sampled aggregate Chromium proportional set size peaked at 529,100 KiB in this run. These results support keeping the current admission limits pending more measurements. Evaluate OPFS separately if repeated large-project tests justify it.

### Capacity decisions

Keep the 16 MiB total file limit. At the boundary, persisting a one-byte change took 754 ms and each ZIP operation approached a second. Repeat under memory pressure with many small files before changing the limit. Measure incremental hashing and fewer buffer copies before proposing a second storage backend. Preserve atomic revision and recovery behaviour in every variant.

Allow headroom for two revisions, staged imports and working copies. An origin quota estimate reserves no capacity. Test failed saves and backup recovery after real quota pressure. Profile cold network transfer, verification, decompression, imports and computation separately. A fresh interpreter must never inherit another programme's state. Retain the per-asset check on both web bundles as tracing is considered.

## Security and dependencies

- Python runs in a disposable worker with an opaque origin. The dedicated runner site must be credential-free. Preserve frame origin checks, strict message sequence and revision, CSP, Trusted Types, JSPI checks, no worker egress, rejected storage, output budgets and execution deadline. Never trust a result as evidence of correctness or identity. No Python filesystem handle reaches the browser's persistent store.
- A scan of PyPI release metadata identified 83 records against Pillow 12.2.0. The official 314-20261209 Pyodide recipe release provided a matching ABI replacement. Verified the published release archive hash, lock hash and wheel hash. Checked 5,306 entries in 21 final wheels for CRC, duplicate names, path escape, symlink and encryption flags. Confirmed embedded distribution licences. A deliberately modified Pillow wheel failed staging. No active advisory records were returned for the other 20 exact Python distributions or Pillow 13.0.0. This does not cover all statically linked libraries or prove absence of vulnerabilities.
- The original scientific workflow encountered a standalone TypeScript failure after PNG checksum reuse pulled in workbench declarations. Separating protocol types resolved it. The first project fixtures contained literal escaped line breaks. Corrected worker and workbench fixtures passed. Test harness logs include an expected simulated 503, occasional connection reset and missing optional test resolver, CSS or language-detection resources. Review these separately before distribution.
- No npm manifest or lockfile change since the merged Phase 2 base. The pre-merge validation reused frozen installation evidence and ran the registry audits. The merge check reused those dated results. The original Windows cross-spawn correction remains at 6.0.10 and 7.1.2. No matching audit records appeared. The four alert closures rely on the owner's verified GitHub dashboard evidence. No alert was dismissed. Keep [semver](security-remediation/2026-12-16-semver.md) separate, including the 62 paths and vendored copy. High and moderate findings still require independent triage.

| Audit | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: |
| Root | 0 | 27 | 24 | 9 |
| Build | 0 | 2 | 10 | 1 |
| Remote | 0 | 23 | 2 | 1 |
| Standalone Claude | 0 | 0 | 0 | 0 |

## Outstanding gates

A release still requires browser and native validation beyond Linux Chromium, real private profiles, eviction and quota pressure, accessibility and touch review, hostile and large workbook workloads, additional archive fuzzing, cross-window review, low-memory measurements, deployment headers, site separation, credential flows and redistribution notices. The first PNG surface has numbered labels and downloads. It has no interactive zoom, generated descriptions or equivalent data table. Presentation and spreadsheet safety depend on the programme. No special macro scanner, spreadsheet formula sanitiser or hard Wasm heap limit is provided. Never load untrusted pickled models.

The next decision is the [Phase 4 readiness assessment](web-phase-4-readiness.md). Phase 4, broader execution authority, paid services, public deployment, native release and any merge to main require separate approval.
