# TMC public beta · production 6367d211

The owner deployed the reduced Python beta manually from Windows to Cloudflare Pages Free using Wrangler 4.177.0 Direct Upload on production branch `web-migration`. On 27 December 2026 the owner reported production app ID **6367d211** and confirmed live lesson, Browser Project and ordinary editor scrolling, basic Python and NumPy. Treat this record as current over older pre-launch status, prompts and held full-build reports. Phases 1–6 remain complete. Limited beta is live, wider production approval remains outstanding.

## Operations first

- Application and recovery share https://tmc-beta-app.pages.dev. The isolated runner uses https://tmc-beta-runner.pages.dev. Both projects are static, separate and independent of Git. No Pages Functions, Git auto-deployment, DNS changes, custom domains or paid services.
- The owner reported running the recovery upload. The **recovery and runner deployment IDs, first configured app timestamp and full provider validation log are unrecorded**. Obtain the original production history from the owner or authorised read-only Pages history. Record exact UTC activation, expiry, IDs and daily results. Do not infer activation from the scroll update. Direct live comparison from the previous cloud workspace was blocked by its proxy. The manifests identify the prepared files, not a remote attestation.
- [Owner approval and operational checks](approval.md) recorded 27 December 2026 at 08:38 UTC cover the verified reduced core, recovery, runner, live checks and emergency rollback. The owner later applied the one-file UI update. No continuing authority for Codex to deploy. The older checklist refers to the **pre-fix** application. Never follow its initial upload sequence as a new instruction.
- **Only accepted security exception** — uncertainty about unpublished [Expat reports](https://github.com/libexpat/libexpat/issues/1160) affecting 2.11.0. XML and spreadsheets remain reachable. Owner must check and log the tracker and upstream releases **daily** and on disclosure. Record UTC, reviewer, links, applicability and action. No completed daily log or automated monitoring is evidenced here. Use trusted files, avoid sensitive data, export ZIPs and review writes.
- **Expiry** — first public Python activation + 14 days, same UTC time. For 27 December 2026 activation the review and expiry date is **10 January 2027 UTC**. Resolve the missing hour promptly. No reset on update, no automatic renewal. If already due or continued authority cannot be established, escalate immediately for suspension. Require verified resolution or explicit fresh owner acceptance before continuing past expiry.
- Suspend immediately for an applicable unpatched finding, exploitation, isolation or integrity failure, unexpected network/file access, corrupt or unauthorised writes, missing rights, failed mandatory checks or expiry. Inform the owner, stop invitations and close old execution tabs. Keep learner storage intact.

## Emergency recovery

The owner should restore the recorded safe **production** deployment of `tmc-beta-app` first, or use the following from the original verified Windows folder. Stop if verification fails. Use only the authorised account and existing project. Recovery contains **zero Python assets**. Do not use the old full recovery or older Python builds.

~~~cmd
node TMC-core-update.cjs verify && npx --yes wrangler@4.177.0 pages deploy ".\TMC-core-beta\recovery" --project-name=tmc-beta-app --branch=web-migration
~~~

Check the recovery start.js and headers against [the saved files](production/recovery/), HTTP 404 for /tmc-python/314.0.8/pyodide.asm.wasm, no runner requests, disabled execution, project persistence and ZIP export/restore in Chrome and Edge. The two home HTML files are identical. Leave the runner disconnected. Rollback cannot revoke historical deployment URLs, caches or loaded tabs. Address those separately with incident authority. If the fault affects recovery too, restrict affected sites instead. Require renewed approval to reactivate.

## Repository versus production

The integration and workbench source was `web-migration` after #60, commit `e8d5172552f11f01d02f70cce775cc12d7df64cf`, tree `8b880c79a351195e684bc0ec70874481c54f7a22`. Original web build 2026-12-26T20:58:48Z, Node 24.22.1 and pnpm 12.16.0. **Git checkout alone will not reproduce production.** This review branch archives the deployment overlay and tests without changing normal build targets. No runtime binaries, private keys, learner data or upload bundles belong in Git.

| Site | Files | SHA-256 of sorted path and digest inventory |
|---|---:|---|
| App | 2,332 | `6089dcd5e8205895da266e2962e1f5b577338efae025ee33638b0ec5795dc1f3` |
| Runner | 3 | `ee2d50c1e2a1a5358008893f5ec98ee84d59f197edf27f3db13e9dc7a24b89cf` |
| Recovery | 2,318 | `013941b90c01b7427d77e9602fa8841709dbb816915024321f987427107279c5` |

1. [Final manifest](production/release.json), [recovery manifest](core-beta/evidence/recovery-release.json) and [UI delta](scroll/trees.json) identify exact files. [Configured](production/configured.tsv) and [recovery](production/recovery.tsv) compare against original production-origin staging after normalising the 917 app/node_modules paths to app/tmc-vendor. Wrangler skips node_modules. Preserve the internal 200 rewrite, headers, origins and CSP. [Runner files](production/runner/) are unchanged.
2. [Notice assembly](beta/prepare-pair.py), [Pages mapping](pages/pages.py) and [reduction](reduced/build.py) remove the language detection model, branding and twelve wheels, constrain the picker and remove the recovery runtime. Preserve all notices and corresponding source access, including jschardet, Pyodide and Hiwire. The nine wheel licences and reviewed packaging checks passed. Historical full-build rights holds remain separate.
3. [Core recipe](core-beta/source/), [modified Pyodide files](core-beta/modified/), [staging and pin edits](core-beta/stage.py) and [evidence](core-beta/evidence/) preserve the coordinated build. Pyodide 314.0.8, Emscripten 5.0.3 wasm32 ABI 2026_0, CPython 3.14.11, Expat 2.11.0, bzip2 1.0.8, XZ 5.8.5, Zstandard 1.6.0, SQLite 3.55.0, libffi 3.8.3, zlib 1.3.2 and three musl fixes. Loader and nine wheels unchanged. Four hashes changed in the workbench. See [bounded review](core-beta/REVIEW.md) for SQLite exclusions, host test diagnostic and evidence limits.
4. [Exact final transformation](scroll/changes.json), [Windows updater](scroll/TMC-web-fix.cjs) and [equivalent source patch](scroll/TMC-web-fix.patch) preserve the single changed workbench JS. Native lesson and project panes handle wheel events before workbench cancellation. Sidebar bypasses synthetic touch handling. Trace keyboard focus and lesson editor wheel boundaries are web scoped. Ordinary Run and Reset load no wheels. Use **Run with Libraries** or **Record with Libraries**, tick each package per run. The error now explains this.
5. Archive scripts retain original workspace paths and stage prerequisites. Some need temporary input trees or private earlier folders. They are provenance, not a clean-checkout build command. Keep the Windows folders and original archives privately. No second independent build was performed. Use [archive hashes](SHA256SUMS) for evidence integrity, not deployment verification.

## Qualification and next work

Reuse [Chrome](core-beta/chrome.log), [Edge](core-beta/msedge.log), [native checks](core-beta/checks.log), [notices](core-beta/audit.log), [rollback](core-beta/rollback.log), [Windows updater rehearsal](scroll/verify.log) and [scroll tests](scroll/). Both branded Linux browsers on loopback HTTPS reached the bottom of long lessons, traces and sidebar by wheel, thumb drag, keyboard and emulated touch. Ordinary editor and NumPy guidance passed. Original Lab 3 and physical touch were not locally tested. Do not equate local results with live provider checks.

1. Close the operational record and maintain the Expat decision above. Confirm outstanding live headers, isolation, asset hashes, rewrite, source access and rollback evidence only where missing and authorised.
2. At the next authorised engineering cycle, integrate the archived UI source and reduced packaging profile, runtime pins and notices into maintainable build targets. Add regression coverage from the saved gestures and package tests. Compare output with final inventories before replacing anything.
3. Retain Python, Learning Mode, tracing, NumPy, pandas, SymPy and OpenPyXL. Keep SciPy, Matplotlib, scikit-learn and Pillow excluded pending native and redistribution clearance, including Matplotlib FreeType and scientific BLAS inputs. Preserve draft [#54](https://github.com/clark-2468/TMC/pull/54) on `web/phase-7-pillow-native-remediation` at `2d4f58bec33a6f57e686b9f7965f81c6fdbdbead`. Original full and unremediated reduced candidates retain the bzip2 hold.
4. Wider browser support, extended performance and memory testing, physical devices and an independent reproducibility pass are deferred. Chrome and Edge only. Preserve separate opaque sandbox, worker controls, pinned integrity, fail-closed behaviour, selected inputs, explicit write confirmation and Python-free recovery.

**Owner boundaries.** Manual owner squash only into web-migration. No merge to main, live AI, spending, publication, redistribution, new projects, runtime changes, rebuilding, deployment or risk acceptance without explicit authority. No new implementation is requested by this handover.

## Opening prompt

> Resume clark-2468/TMC on web-migration. Read AGENTS.md, docs/TMC_REQUIREMENTS.md and docs/techmecoding/beta-6367d211/HANDOVER.md from docs/web-beta-6367d211 if unmerged. Production 6367d211 is live. Start with the Expat expiry and daily monitoring record, then identify the next authorised roadmap item. Reuse archived evidence. Preserve #54, Chrome/Edge, isolation and manual owner squash. No builds, changes, deployment, spending, live AI, risk acceptance or main integration without approval.
