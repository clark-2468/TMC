# Phase 3E · Integration review

17 December 2026 · [Implementation plan](web-phase-3-plan.md) · [Compatibility](web-compatibility.md) · [Dependency investigation](security-remediation/2026-12-16-semver.md)

## Scope and review order

The implementation is stacked on `web-migration` at `04ef21bbd968dab752f20ba4f3aeab9cb29fb45a`. Validation covers the cumulative candidate. It does not certify a future squash merge, production host or desktop release. Review the documentation in [#24](https://github.com/clark-2468/TMC/pull/24) and these PRs in order. Each targets the migration branch. Later branches contain their predecessors.

| Stage | Branch and review | Tested revision | Scope |
| --- | --- | --- | --- |
| 3A | [web/project-storage · #25](https://github.com/clark-2468/TMC/pull/25) | `ee979f57488577113e8a128fd8def7d30006ab5c` | IndexedDB, revisions, autosave, recovery and private lesson progress |
| 3B | [web/project-files · #26](https://github.com/clark-2468/TMC/pull/26) | `fdaded650dc597cda97ed414491b2cf6ff437772` | Explorer, working copies, file selection, downloads, validated ZIP exchange |
| 3C | [web/python-projects · #27](https://github.com/clark-2468/TMC/pull/27) | `48d741883e531fc7af7b0a532715d8f9e283a9f0` | Authorised files in a fresh worker, multi-file Python, review and commit guards |
| 3D–E | [web/scientific-python · #28](https://github.com/clark-2468/TMC/pull/28) | `592252da4333ca001f07a0c2a067e929cf35c878` | Scientific package selection, Matplotlib figures, integrated checks and Pillow correction |

Candidate tree `91503341f9bb90877ba83f8fbbd7565055a95263`. The original documentation-only checkpoint is `2232559a09cda4297a186446628b7b3bed6c4bf7`. The documentation PR also records this review. Consult the [candidate build guide](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-build.md), [project guide](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-project-python.md) and [wheel inventory](https://github.com/clark-2468/TMC/blob/592252da4333ca001f07a0c2a067e929cf35c878/docs/techmecoding/web-scientific-python.md).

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

## Security and dependencies

- Python runs in a disposable worker with an opaque origin. The dedicated runner site must be credential-free. Preserve frame origin checks, strict message sequence and revision, CSP, Trusted Types, JSPI checks, no worker egress, rejected storage, output budgets and execution deadline. Never trust a result as evidence of correctness or identity. No Python filesystem handle reaches the browser's persistent store.
- A scan of PyPI release metadata identified 83 records against Pillow 12.2.0. The official 314-20261209 Pyodide recipe release provided a matching ABI replacement. Verified the published release archive hash, lock hash and wheel hash. Checked 5,306 entries in 21 final wheels for CRC, duplicate names, path escape, symlink and encryption flags. Confirmed embedded distribution licences. A deliberately modified Pillow wheel failed staging. No active advisory records were returned for the other 20 exact Python distributions or Pillow 13.0.0. This does not cover all statically linked libraries or prove absence of vulnerabilities.
- The original scientific workflow encountered a standalone TypeScript failure after PNG checksum reuse pulled in workbench declarations. Separating protocol types resolved it. The first project fixtures contained literal escaped line breaks. Corrected worker and workbench fixtures passed. Test harness logs include an expected simulated 503, occasional connection reset and missing optional test resolver, CSS or language-detection resources. Review these separately before distribution.
- No npm manifest or lockfile change since the merged Phase 2 base. Reused frozen installation evidence and reran the registry audits. The original Windows cross-spawn correction remains at 6.0.10 and 7.1.2. No matching audit records appeared. The four alert closures rely on the owner's verified GitHub dashboard evidence. No alert was dismissed. Keep [semver](security-remediation/2026-12-16-semver.md) separate, including the 62 paths and vendored copy. High and moderate findings still require independent triage.

| Audit | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: |
| Root | 0 | 27 | 24 | 9 |
| Build | 0 | 2 | 10 | 1 |
| Remote | 0 | 23 | 2 | 1 |
| Standalone Claude | 0 | 0 | 0 | 0 |

## Outstanding gates

A release still requires browser and native validation beyond Linux Chromium, real private profiles, eviction and quota pressure, accessibility and touch review, hostile and large workbook workloads, additional archive fuzzing, cross-window review, low-memory measurements, deployment headers, site separation, credential flows and redistribution notices. The first PNG surface has numbered labels and downloads. It has no interactive zoom, generated descriptions or equivalent data table. Presentation and spreadsheet safety depend on the programme. No special macro scanner, spreadsheet formula sanitiser or hard Wasm heap limit is provided. Never load untrusted pickled models.

After a manual merge, verify the actual target commit, compare changes and reconcile subsequent heads before integration. Re-run invalidated checks. Retain manual approval for every merge. Keep main, public hosting, paid infrastructure, broader execution authority and Phase 4 outside the scope of this review.
