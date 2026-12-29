# TMC reduced Python beta · release approval checklist

**Approved by the project owner for limited public beta.** Recorded 2026-12-27 08:38 UTC from explicit instructions in this chat. The owner is deploying manually on Windows and reports running the recovery deployment command. Its result, deployment IDs, Python activation and live validation remain pending. Codex is to await results without deployment, investigation, qualification, rebuilding or development. Each production upload is public. Run each block separately in Windows Command Prompt and stop at any error or unexpected result. Use a clean directory outside Git with no functions folder or Wrangler configuration. Keep the verifier, private manifests, ZIPs and evidence outside the three upload folders.

## Approval record

- [x] Owner verified the Windows copy with 2,332 app files, 3 runner files and 2,318 recovery files. The base is web-migration e8d5172552f11f01d02f70cce775cc12d7df64cf with the reduced core overlay. The exact folder digests are below.
- [x] Chrome and Edge on Linux passed local HTTPS isolation, tamper rejection, cancellation, deadline, Learning Mode, tracing and scientific checks. Chrome passed recovery, persisted project and ZIP restore. Windows file verification does not establish live browser compatibility.
- [x] All identified mandatory packaging and redistribution items for this candidate are satisfied on the recorded engineering evidence. Keep the Code - OSS licence and third-party credits, web and grammar notices, jschardet source, CPython and Pyodide notices, native and nine wheel licences, modified MPL build files, patches and working upstream source access available throughout distribution. Removed assets and excluded packages remain excluded. This assessment is limited to these exact files. Never waive missing rights.
- [x] The owner authorises the two existing Free Direct Upload projects only, including recovery first, runner, configured app, live validation and emergency recovery. No project creation, Git integration, DNS change, custom domain, Functions, spending, live AI, main integration or PR merge.
- [x] The owner approves Chrome and Edge scope and defers broader compatibility, extended performance checks and a second independent build. These are qualification deferrals.
- [x] The owner accepts the sole 14-day Expat exception below, subject to daily monitoring, immediate suspension criteria and no automatic renewal.
- [ ] Record first public Python activation and expiry in UTC upon receipt of deployment results. The recovery command does not start the exception.

| Folder | SHA-256 of sorted inventory |
|---|---|
| app | 83d0b2506868d82fae2d3f7b306a6d8f98480b2b1201a15621e9fde014b0ebaa |
| runner | ee2d50c1e2a1a5358008893f5ec98ee84d59f197edf27f3db13e9dc7a24b89cf |
| recovery | 013941b90c01b7427d77e9602fa8841709dbb816915024321f987427107279c5 |

## Temporary exception

Only the unresolved applicability of non-public reports in https://github.com/libexpat/libexpat/issues/1160 to the bundled Expat 2.11.0 is in scope. Published corrections indexed by the review are covered. XML and spreadsheet processing remain reachable. Malformed inputs could disrupt the worker or compromise data or output within it. Browser isolation and deadlines limit exposure without ensuring correctness. Trusted inputs are user guidance, not a technical restriction.

Require a clear warning in the beta invitation and onboarding before use. “Use only code, XML and spreadsheets you trust. Avoid sensitive data. Export a ZIP before running code and review changes before applying them.”

Owner reviews and logs the tracker and upstream releases before enabling Python, daily during the exception, on new disclosures and by **10 January 2027 UTC** for a 27 December 2026 launch. Record the exact activation time. Expire 14 days after the configured app first goes live at the same UTC time. If launch moves, record the revised expiry before deployment. No automatic renewal. At expiry require confirmed resolution or fresh explicit approval, otherwise switch to recovery. No exception covers a known applicable unpatched flaw, failed isolation, missing rights or older packages.

## Preflight after approval

Open CMD in the directory containing TMC-core-update.cjs and TMC-core-beta. Compare the first output to 0ee24b63414c820b83293a7d73dc191b24fb64111bdf786f48d889a5fe52f203 before running Node.

~~~cmd
certutil -hashfile TMC-core-update.cjs SHA256
~~~

~~~cmd
node TMC-core-update.cjs verify
npx --yes wrangler@4.177.0 whoami
npx --yes wrangler@4.177.0 pages project list
~~~

Check all counts above and the intended account, both existing Direct Upload projects, Free plan and production branch web-migration. Cancel any creation, Git or billing prompt. If signed out, use npx --yes wrangler@4.177.0 login and repeat preflight. Keep a private record of the deployment IDs, branch, UTC time and URLs for each step. Only the two stable origins are valid for application testing.

## 1. Establish recovery on the app origin

~~~cmd
npx --yes wrangler@4.177.0 pages deploy ".\TMC-core-beta\recovery" --project-name=tmc-beta-app --branch=web-migration
~~~

~~~cmd
npx --yes wrangler@4.177.0 pages deployment list --project-name=tmc-beta-app
curl.exe -fsS -D - -o NUL https://tmc-beta-app.pages.dev/
curl.exe -fsS https://tmc-beta-app.pages.dev/start.js -o "%TEMP%\tmc-recovery-start.js" && fc /b ".\TMC-core-beta\recovery\start.js" "%TEMP%\tmc-recovery-start.js"
curl.exe -sS -D - -o NUL https://tmc-beta-app.pages.dev/tmc-python/314.0.8/pyodide.asm.wasm
~~~

- [ ] Confirm production ID, HTTPS 200 for home, byte match for start.js and 404 for WASM. In both browsers verify editor, save, reopen, export and restore a synthetic project. Confirm execution unavailable, no runtime or runner requests and no external frame in recovery CSP. Preserve the recovery ID and a test project for transition checks.

## 2. Deploy the isolated runner

~~~cmd
npx --yes wrangler@4.177.0 pages deploy ".\TMC-core-beta\runner" --project-name=tmc-beta-runner --branch=web-migration
~~~

~~~cmd
npx --yes wrangler@4.177.0 pages deployment list --project-name=tmc-beta-runner
curl.exe -fsS -D - https://tmc-beta-runner.pages.dev/ -o "%TEMP%\tmc-runner.html" && fc /b ".\TMC-core-beta\runner\index.html" "%TEMP%\tmc-runner.html"
type ".\TMC-core-beta\runner\_headers"
~~~

- [ ] Require HTTPS 200, byte match and the staged policies. Runner CORP must be cross-origin, CSP connect-src 'none', frame-ancestors only https://tmc-beta-app.pages.dev, hash-restricted bootstrap, blob workers and enforced Trusted Types. Do not weaken the sandbox or headers to make the site work. Keep recovery active if anything fails.

## 3. Enable Python only after both gates pass

~~~cmd
node TMC-core-update.cjs verify && npx --yes wrangler@4.177.0 pages deploy ".\TMC-core-beta\app" --project-name=tmc-beta-app --branch=web-migration
~~~

~~~cmd
npx --yes wrangler@4.177.0 pages deployment list --project-name=tmc-beta-app
curl.exe -fsS -D - -o NUL https://tmc-beta-app.pages.dev/
type ".\TMC-core-beta\app\_headers"
curl.exe -fsS -D - https://tmc-beta-app.pages.dev/node_modules/jschardet/dist/jschardet.min.js -o "%TEMP%\tmc-vendor.js" && fc /b ".\TMC-core-beta\app\tmc-vendor\jschardet\dist\jschardet.min.js" "%TEMP%\tmc-vendor.js"
for %F in (start.js PythonNotices.md LICENSE.txt ThirdPartyNotices.txt) do (curl.exe -fsS "https://tmc-beta-app.pages.dev/%F" -o "%TEMP%\tmc-%F" && fc /b ".\TMC-core-beta\app\%F" "%TEMP%\tmc-%F")
for %F in (".\TMC-core-beta\app\notices\*") do (curl.exe -fsS "https://tmc-beta-app.pages.dev/notices/%~nxF" -o "%TEMP%\tmc-%~nxF" && fc /b "%~fF" "%TEMP%\tmc-%~nxF")
for %F in (".\TMC-core-beta\app\tmc-python\314.0.8\*") do (curl.exe -fsS "https://tmc-beta-app.pages.dev/tmc-python/314.0.8/%~nxF" -o "%TEMP%\tmc-%~nxF" && fc /b "%~fF" "%TEMP%\tmc-%~nxF")
~~~

Use single % in interactive CMD. Inspect every result, including all 14 runtime and wheel files. Any failed download or difference fails the gate. The rewrite must return 200 without Location. Verify public access to referenced upstream sources. No announcement until all checks pass.

- [ ] Compare effective policies to the staged _headers in each mode. Both origins require COOP same-origin, COEP require-corp, nosniff, no-referrer and no-cache. App CORP same-origin, connections self only, frames self and the exact runner, Trusted Types enforced at the entry point. Check TLS, module JavaScript and application/wasm MIME types, no unexpected cookies, cache transformations, redirects, CSP violations or external traffic.
- [ ] In fresh Chrome and Edge sessions at https://tmc-beta-app.pages.dev verify crossOriginIsolated is true, the sandboxed runner loads on its own origin, no unexpected requests, sockets or service workers appear and the previous test project persists on reload. Exercise print(6*7), Learning Mode, trace stepping, Stop and Reset. Verify NumPy, pandas, SymPy and OpenPyXL with synthetic CSV and spreadsheet round trips. Check selected-file access, approval before writes and ZIP export/restore. Retain the results privately.

## Emergency suspension

Suspend immediately for a relevant unpatched advisory, evidence of exploitation, isolation or integrity failure, unexpected network or file access, data corruption, failed mandatory checks, missing redistribution rights or exception expiry. Stop invitations and ask users to stop execution and close old tabs. If the issue affects only the configured app or runner, restore the app first. In Cloudflare Pages select tmc-beta-app, Deployments, the recorded verified recovery production ID, then Rollback to this deployment. Alternatively re-upload the verified recovery copy.

~~~cmd
node TMC-core-update.cjs verify && npx --yes wrangler@4.177.0 pages deploy ".\TMC-core-beta\recovery" --project-name=tmc-beta-app --branch=web-migration
~~~

Repeat step 1 checks on the unchanged origin. Confirm no Python execution, no runner requests, runtime 404, project persistence and ZIP restore in both browsers. Never clear learner storage. Do not roll back to the old full or original reduced build. Leave the runner disconnected. If compromised, separately restrict the affected runner and historical deployment URLs under incident authority. Rollback does not revoke open tabs, cached files or deployment-specific URLs. If recovery shares the fault or rights issue, suspend access to all affected copies instead of redistributing it. Record the incident and require renewed approval before reactivation.
