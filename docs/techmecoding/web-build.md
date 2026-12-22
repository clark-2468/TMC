# Build and test the TMC web workbench

[Migration plan](web-migration.md) · [Compatibility audit](web-compatibility.md)

This is a contributor procedure for a Linux x64 checkout. Learners will not need the build tools. The target is the existing Code - OSS **web** workbench, independent of the Electron installers. The packaged application needs an embedder. Do not publish the test server, a source checkout or a directory listing.

## Reproduce the baseline

Use a fresh clone of `clark-2468/TMC` on `web-migration`, with Git, Node.js **24.22.1** from `.nvmrc` and **pnpm 12.16.0** from `package.json` on PATH. Follow the pins in the tested revision if they change. The commands below use Bash from the repository root. The build deletes and recreates **../vscode-web**. Use a dedicated parent directory with no pre-existing output of that name. Run one build at a time on small machines.

```bash
set -e
git status --short --branch
git rev-parse HEAD
node --version
pnpm --version
test ! -e ../vscode-web
export PNPM_CONFIG_FROZEN_LOCKFILE=true
export ELECTRON_SKIP_BINARY_DOWNLOAD=1
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
pnpm --dir build install --frozen-lockfile
pnpm install --frozen-lockfile --ignore-scripts
pnpm --dir remote --filter ./web install --frozen-lockfile --ignore-scripts
pnpm run build-fast --client-only --force
GOMAXPROCS=2 GOMEMLIMIT=3000MiB NODE_OPTIONS=--max-old-space-size=4608 pnpm run gulp vscode-web-min
```

This narrow install avoids Electron native builds and the root lifecycle that normally installs other workspaces. The build tools have their own install with lifecycle scripts. Keep the three lockfiles and supply-chain policies intact. Do not use this as a desktop setup. An existing desktop developer should use an independent checkout for this recipe. Avoid sharing node_modules across worktrees.

`build-fast` transpiles client sources and tests to `out/`. It does not type-check the whole client. [The packaging task](../../build/gulpfile.vscode.web.ts) compiles web extensions, bundles production assets and stages `remote/web` dependencies. The web target exports `create` from [workbench.web.main.internal](../../src/vs/workbench/workbench.web.main.internal.ts). The distinct server-web target uses a server-rendered template. Neither `pnpm run web` nor opening a JS file supplies a standalone site.

## Test and inspect

```bash
pnpm exec playwright install --only-shell chromium
pnpm run test-browser-no-install --browser chromium --run src/vs/workbench/contrib/techMeCoding/test/browser/lesson.test.ts
pnpm run oxlint scripts/test-tmc-web.mts build/next/index.ts
pnpm --dir build run typecheck
node --test --test-concurrency=1 build/next/test/{nls-sourcemap,private-to-property,source-map-url}.test.ts
pnpm exec tsc --noEmit --skipLibCheck --strict --target es2023 --module nodenext --types node scripts/test-tmc-web.mts
node scripts/test-tmc-web.mts --sources
node scripts/test-tmc-web.mts
```

For a quick check after client transpilation, use `--sources` without packaging. This uses the test harness's local source server, which may serve files from the checkout. Use only a clean checkout without credentials. The packaged run is the stronger check because it includes compiled web extensions and the final CSS. Both modes can use a local Chromium binary by setting `TMC_CHROMIUM` to its absolute path. The browser unit runner separately expects the matching Playwright installation.

The [packaged test](../../scripts/test-tmc-web.mts) binds an ephemeral loopback port, uses the pinned `@vscode/test-web` static adapter and launches a disposable Chromium profile. The adapter is internal to that package. Recheck it on upgrades. The test substitutes the file picker with real origin-private file handles containing only repository examples. It invokes the registered command, checks each step, retry feedback, hints, each answer and each frame's line and caption, steps back, edits a draft, checks navigation and rejects a bad version. It does not automate the native picker or authorise any Python execution.

For manual inspection run `node scripts/test-tmc-web.mts --serve`, open the URL on the **Open** line (the harness initially prints port zero before assignment) and stop the process with Ctrl+C. Use a disposable browser profile with public examples only. The harness marks its temporary workspace trusted and uses a new port on restart. Never use it to establish security, offline or reload guarantees.

1. Choose **File → Import Instructions…** or use the Command Palette. Select [variables-and-loop.tmc.json](variables-and-loop.tmc.json). In browsers without native handles, record whether you receive a warning or a text editor.
2. Try 4, open the hint, then try 3. Edit the first draft, change steps and go back. Confirm the edit remains and the original example stays unchanged. Use Play, Pause, Previous, Next, Replay and the slider with the keyboard.
3. Import a copy with `version` set to 2. Check that the message identifies the version. Open Markdown and text separately. Check focus, zoom and narrow widths. Save any work outside the lesson before closing. Do not assume reload recovery.
4. Check that the desktop run, trace, pip and environment actions are unavailable. Do not send AI requests as part of this smoke test.

## Phase 1 evidence

The GitHub base was `05d7e24c9b3d1e3d02442d3b27a20abf88666b90`. Tests used Linux x64 with two CPUs, 8 GiB, Node 24.22.1 and pnpm 12.16.0. The pre-populated checkout had an older root dependency graph. The frozen installs refreshed it and populated remote/web. No lockfiles changed. A clean-room reinstall and byte-for-byte reproducibility were not measured.

- The forced client build passed. All eight lesson and recorded-data unit tests passed twice. An HTTP observer identified the unit runner's 404 as `/favicon.ico`.
- The Playwright download endpoint returned HTTP 403, including on retry. The installed Chromium 156.0.8078.79 ran instead. The unit runner used a temporary link to that binary at its expected headless-shell path under a separate PLAYWRIGHT_BROWSERS_PATH. The workbench tests accept `TMC_CHROMIUM=/usr/bin/chromium` directly. This is Linux Chromium evidence only.
- The source test passed all five lessons, 13 steps, six exercises with hints and 35 example frames, including draft retention across steps and rejection of version 2. The source harness reported a missing test-resolver extension and a missing bundled CSS file in client-only output. This run is not a complete asset check.
- Initial lint rejected a new JavaScript file. The test is now TypeScript. The first type check identified an incorrect assumption that a file picker is always present. The test now checks the capability. Targeted lint and type checks passed for the test and build tooling. All 66 selected localisation, private-field and source-map URL tests passed.
- The first minified build lost the esbuild process to memory pressure during post-processing. The remaining failed build was stopped. The [web bundler](../../build/next/index.ts) now releases the service after all minified web entry points finish. Its later syntax checks start a fresh process. The retry used the resource settings above and passed. Source maps, post-processing and security checks remain enabled.
- The minified build produced 13 bundles and passed the syntax checks on all six post-processed files. It ran from the base plus the web build change and test subsequently committed as `d4032bc6393`. The embedded revision is the base. The packaged Chromium test repeated the five-lesson checks successfully. The manual loopback server returned HTTP 200 for the host page and stopped cleanly.
- Package inventory before archiving was 2,323 files, 79 extension manifests and 240,162,495 bytes. There was no root index.html or root licence file. A local ZIP with separate notices was about 86 MiB and passed an archive integrity test. Include full licence and attribution review before redistribution. No public artefact or deployment was created.
- The [standalone Python trials](web-compatibility.md#scientific-package-validation) used separate fixtures outside the checkout. No account, API key, external AI request or real dataset was needed.

### Local archive rehearsal

From the repository root after a successful package test, use the following commands in a fresh parent directory with the checkout named `TMC`. The result is a private build input for the test host. Extract alongside the matching checkout and use the manual server above. Keep this archive out of Git.

```bash
cd ..
test ! -e TMC-web-phase1.zip
zip -q -1 -r TMC-web-phase1.zip vscode-web TMC/LICENSE.txt TMC/ThirdPartyNotices.txt TMC/docs/techmecoding/web-build.md
unzip -tq TMC-web-phase1.zip
sha256sum TMC-web-phase1.zip
```

## Hosting and deployment assessment

Prefer a static application and a separately isolated runtime if the security experiment succeeds. The initial footprint is versioned static assets, HTTPS and two isolated security contexts, with no accounts, persistent server, database or Python compute service. Budget for storage, requests and egress. For example, 1,000 uncached starts transferring 30 MiB each would use about 29 GiB before extra wheels. Measure compressed cold and warm transfers independently of installed package size. Free allowances, licence terms, regional limits and asset ceilings need checking against the final manifest before choosing a plan.

| Candidate | Assessment | Gate |
| --- | --- | --- |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Low maintenance for static documentation. Project paths need base-URL handling. Custom response-header control is limited. | Poor fit for isolated synchronous input. Verify site and bandwidth ceilings. Do not rely on a service-worker header workaround. |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) | First candidate for a private rehearsal with [headers](https://developers.cloudflare.com/pages/configuration/headers/), HTTPS and immutable asset caching. | Check the published 25 MiB per-asset threshold, total file count and actual response headers. Any oversized workbench bundle requires an approved alternative or a different build. |
| [Vercel](https://vercel.com/docs/limits) | Supports configurable headers and static output. Keep optional API work separate. | Verify plan eligibility, build time, upload size, file count and transfer allowance. Avoid a dependency on serverless functions for local execution. |
| Static object storage plus CDN | Greater control over headers and large files. Can serve immutable runtime versions separately. | Metered storage, operations and bandwidth can introduce cost. Obtain approval before provisioning. |

The largest files measured 25,159,994 bytes (Sessions) and 25,096,399 bytes (workbench). Both fit below 25 MiB (26,214,400 bytes) with little headroom. Check maximum file size in CI on every candidate, including future Wasm and wheel assets. File sizes can change with each revision.

A release host must provide its own minimal reviewed bootstrap, correct base paths, localised messages, CSS, icons, worker and extension URLs, and original licence notices. Use HTTPS, explicit JS and Wasm types, narrow CORS, CSP and cross-origin policy tests. Verify both custom and subpath URLs. Cache hashed assets immutably, revalidate the shell, retain one known-good manifest for rollback and avoid mixing runtime, stdlib and wheel versions. Do not cache prompts or project data in a service worker. Audit network requests, offline behaviour and rollback against a real browser profile.

## Continuous verification proposal

Existing [PR checks](../../.github/workflows/pr.yml) and [CodeQL](../../.github/workflows/codeql.yml) target main and release branches on ordinary PRs. They do not automatically protect web-migration PRs. [Dependabot](../../.github/dependabot.yml) configures selected updates including a narrow npm allowlist. It does not constitute an audit of the web package. The main baseline's push CodeQL run reported success. This says nothing about open alerts or coverage of embedded Python.

In Phase 6, extend coverage without duplicating push and PR builds. Run a read-only, path-aware web job on relevant PRs to web-migration and manual dispatch, cancelling superseded PR runs. Preserve existing desktop checks. Pin actions, reuse the repository's pnpm setup and cache by platform, toolchain and all three lockfiles. Keep signing keys, AI credentials and deployment permissions out of build jobs.

Run frozen installs, targeted checks, client compilation, browser unit tests, package once and run integration tests against that package. Add the isolated runtime, filesystem, lesson, trace, consent and failure scenarios in the [matrix](web-compatibility.md). Use Chromium on relevant changes, add Firefox and WebKit coverage and schedule branded browser and device tests. Analyse web changes with CodeQL, check lockfiles, wheel hashes, licences and the final artefact. Upload checksummed archives, a size manifest, notices and test reports with short retention. Verify extraction and smoke-test the exact candidate before a separate approval-controlled deployment. No deployment trigger has been added.

## Phase 2 opt-in verification

Read the [threat model](web-python-security.md) before configuring a host. No desktop command, local Python or learner installation is needed. The following steps are for contributors with the frozen dependencies and Chromium above. Run the checks separately from the minifier and the full client type check on limited machines.

```bash
node scripts/tmc-python/test.mts
node scripts/test-tmc-web.mts --sources --python
node scripts/test-tmc-web.mts --python
node scripts/test-tmc-web.mts
node scripts/tmc-python/stage.mts https://app.example.invalid ../tmc-python-review
```

Use a new staging directory and replace the reserved example with the exact reviewed application origin for a local rehearsal. The staging command only writes files. Verify the resulting `runner/index.html` and `runner/_headers` together. Serve that directory alone on a separate, credential-free site. Never rewrite, minify or inject scripts into the hashed document. Serve `app/tmc-python/314.0.8/` at the matching absolute app path. Preserve the MIME types, COOP, COEP and CSP requirements in the assessment. The embedder must supply its own exact trusted values to the workbench construction API.

```ts
tmcPython: {
    appOrigin: 'https://app.example.invalid',
    runnerOrigin: 'https://runtime.example.test'
}
```

Never derive these values from workspace settings, lesson data or query parameters. Do not deploy the test server. The automated integration harness opts in only on loopback, simulates a missing asset, exercises retry and checks for user-triggered execution. Omitting the option leaves the existing workbench available without browser Python. The security harness accepts fixed fixtures only. Only the gated integration test uses the separate application bootstrap with synthetic editor text.

## Phase 3B browser regressions

After the frozen setup and client transpilation, run these on the revision under test. Use the synthetic project and the disposable Chromium context from the harness. The workflow also type checks the harness and runs the isolated Python tests.

```bash
pnpm run test-browser-no-install --browser chromium --run src/vs/workbench/contrib/techMeCoding/test/browser/projectFiles.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/projectStore.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/lesson.test.ts
node scripts/test-tmc-web.mts --sources
node scripts/test-tmc-web.mts --sources --python
```

See [Explorer, recovery and ZIP tests](web-project-files.md) for scope. The [merged verification](web-phase-3-validation.md#merged-branch-verification) records which runs and [asset inventory](validation/phase-3-assets.tsv) apply to the integrated revision. Before release repeat the workbench scenarios against the integrated minified package, update the asset inventory, sample cold and warm loads and measure storage and memory costs.

## Phase 3D scientific assets

The staging command and the opt-in workbench test now include all [21 pinned wheels](web-scientific-python.md). Staging downloads the exact archives from the Pyodide distribution, a verified official recipe release for Pillow 13.0.0 and two PyPI release URLs. The 310,596,029-byte recipe archive is a build input only. Use the verified individual wheel cache to avoid repeat build downloads. To reuse verified local inputs set TMC_PYODIDE to the directory of the five runtime files and TMC_WHEELS to the directory containing the wheels. Both paths are optional and all digests are still verified. Never serve a local cache directory. Stage to a new location and keep both generated trees private. The learner application fetches only selected dependencies on demand from the configured application site. Re-stage the execution page and its matching CSP hash with every worker change.

## Phase 5 merged package and checks

The merged Phase 5 source tree is `36e4bea069e441955c60862988886d5808dbb546` at `9d7b95b83468f2008048c4fc496991fb246f50f7`. Reuse the locally built `vscode-web-min` package from `479ecdc5c421437d29367cf99de8ae8e3b5a4610` for verification. The build input differs from the merged source solely in the Phase 5 validation Markdown. The verified inventory covers 2,351 files totalling 294,844,791 bytes across the workbench and staged runtime, with the largest asset 1,053,299 bytes below the 25 MiB ceiling. [Package identity and build inputs](web-phase-5-validation.md#package-identity-and-size) · [Merged checks](web-phase-5-validation.md#merged-branch-verification)

Using the pinned Node, pnpm, Chromium and verified local runtime files, run the packaged checks in disposable profiles. The harness starts local loopback fixtures.

```sh
node scripts/test-tmc-web.mts --audit-ai
node scripts/test-tmc-web.mts --mock-ai
node scripts/test-tmc-web.mts --python --audit-ai
node scripts/tmc-python/test.mts
node scripts/tmc-python/trace.test.mts
node scripts/test-tmc-web.mts --measure-startup
```

Set `TMC_CPYTHON` to the pinned 3.14.2 binary for the native trace comparison. The startup harness collects 20 fresh contexts and 20 paired reloads. Preserve the distinction between the local verification harness and the separately reviewed Phase 6 host and release artefacts. [Phase 6 rehearsal proposal](web-phase-6-readiness.md)
## Phase 6B standalone candidate

Use the Node version in `.nvmrc`, the pnpm version in `package.json` and frozen root, build and remote web dependencies. Start from a clean Git revision. Build the existing minified web workbench, then stage it with the verified Pyodide assets and a trusted host configuration. The third argument opts into the existing Python runner. Omit it to stage the provider-free application with Python disabled. Use separate registrable HTTPS sites and keep their choice stable across updates. The default application keeps all AI providers disabled.

```sh
pnpm run gulp vscode-web-min
node scripts/tmc-release/stage.mts ../tmc-candidate https://tmc-app.test:3443 https://tmc-runner.test:3443
node scripts/tmc-release/verify.mts ../tmc-candidate
```

The output contains `app/`, `runner/`, and `release.json`. Give each static site its matching root and preserve its `_headers` configuration. Keep the manifest and TLS test files outside both served roots. Preserve the installed extension layout. The stage excludes map files, dotfiles and top-level package-management metadata, checks the workbench commit and date, and fails on files at or above 25 MiB. Each manifest entry records a relative path, byte size and SHA-256 digest. The manifest itself needs an independent trusted copy for tamper verification.

Use the verified cache instructions above for build-time Pyodide and wheel inputs. The stage checks pins before writing either root. The app and runner retain the existing offline execution boundary, and static asset requests remain on the application site. The workbench bundle keeps upstream extension and dependency notices. The Python wheels preserve their embedded licence files. Review distribution rights separately before publication.

For local review, `TMC_WORKBENCH_REVISION` can identify an existing verified workbench build by its full commit. The stage checks the embedded commit and build date and compares tracked workbench inputs. Its exclusions cover the release tools, named browser test harnesses, the build-only workflow and migration Markdown. The manifest records both commits and trees. Fresh release builds use the same revision for both.

The staged notice directory includes the upstream core runtime licences. The wheel inventory identifies the embedded package notices. [Pyodide 314.0.8 licence](https://github.com/pyodide/pyodide/blob/314.0.8/LICENSE) · [CPython 3.14.2 licence](https://github.com/python/cpython/blob/v3.14.2/LICENSE) · [Scientific package inventory](web-scientific-python.md#inventory)

## Phase 6C two-site HTTPS rehearsal

Use a disposable certificate for the two staged `.test` names. Keep the private test key away from both static roots. The test pins the certificate's exact public key fingerprint and maps the named sites to loopback within its Chromium process.

```sh
mkdir -p ../tmc-local-tls
openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 2 \
  -subj /CN=tmc-app.test -addext subjectAltName=DNS:tmc-app.test,DNS:tmc-runner.test \
  -keyout ../tmc-local-tls/local.key -out ../tmc-local-tls/local.crt
node scripts/tmc-release/test.mts ../tmc-candidate ../tmc-local-tls/local.crt ../tmc-local-tls/local.key
```

Stage a separate candidate without the runner argument to check the unconfigured path. The test imports synthetic lessons, checks the secure context and headers, and exercises the existing project and scientific library scenarios when the runner is enabled. [Browser security boundaries](web-python-security.md#phase-6-local-https-rehearsal)

## Phase 6D build validation and rollback

The build-only workflow validates frozen inputs, client and release-tool types, targeted lint, build regressions, and production dependency audits. It builds and stages both static roots on the runner, tests the actual package over loopback HTTPS, and writes a candidate archive to the job's temporary directory. Registry audit results include the severity counts for each graph. Missing registry evidence and critical findings fail the check. Other findings remain subject to dependency review before release. [Workflow](../../.github/workflows/tmc-web-candidate.yml) · [Dependency review](web-dependencies.md)

Generate and verify the archive privately. The command inventories the staged roots against `release.json` before packing sorted paths with normalised timestamps. It creates a new archive and prints its SHA-256 digest. Retain the verified candidate and manifest together with the matching Git revision and tree. The digest is a verification value for an independently retained manifest. Signing and distribution require separate approval.

```sh
node scripts/tmc-release/archive.mts ../tmc-candidate ../tmc-candidate.tar.gz
```

Keep the last verified application and runner pair available. Restore both roots and their recorded response headers together. Preserve the original application origin for access to browser projects. Verify the old manifest, restart the local HTTPS fixture for that pair, reopen a synthetic project and export its files for byte comparison. Re-enable Python only after confirming the runner and runtime asset checks. The loopback rehearsal switched from the configured package to its verified unconfigured variant and back, reopened the project at the same origin, and recovered the original file bytes. Coordinate hosted rollbacks separately because the two proposed static projects have independent deployment histories. [Paired rollback procedure](web-phase-6-hosting.md#rollback-and-recovery)

## Phase 6E browser and startup checks

Use the same staged roots and loopback certificate. The startup measurement uses 20 new contexts and one reload in each context. Each sample ends when the shell appears. Transfer counts cover resources observed at that boundary. Run the browser separately from packaging and compilation for comparable measurements.

```sh
node scripts/tmc-release/measure-startup.mts ../tmc-candidate ../tmc-local-tls/local.crt ../tmc-local-tls/local.key
```

The unconfigured stage supports the ordinary lesson, project and ZIP tests. Pass `--mobile` to its release test for a Chromium Pixel 7 emulation with an 80 ms simulated latency and a 12 Mbit/s download cap. For the local mock fixture, pass `--mock-ai` when staging and run the corresponding tests with the same explicit flag. The opt-in uses the existing deterministic mock and keeps its preview, consent and manual lesson-review steps.

```sh
TMC_RELEASE_DIR=../tmc-default TMC_RELEASE_CERTIFICATE=../tmc-local-tls/local.crt \
  TMC_RELEASE_KEY=../tmc-local-tls/local.key node scripts/test-tmc-web.mts --audit-ai
node scripts/tmc-release/test.mts ../tmc-default ../tmc-local-tls/local.crt ../tmc-local-tls/local.key --mobile
TMC_RELEASE_DIR=../tmc-mock TMC_RELEASE_CERTIFICATE=../tmc-local-tls/local.crt \
  TMC_RELEASE_KEY=../tmc-local-tls/local.key node scripts/test-tmc-web.mts --mock-ai
```

### Phase 6 integrated candidate

Use the production recipe on the exact reviewed implementation squash before preparing a release. The closeout records the staged fixture modes, workbench and staging provenance, per-file verification, private archive reproducibility, Chromium results and any differences between the local and hosted environments. Keep archive bytes, TLS files and test profiles private. A local archive or a passing build-only check requires separate approval before promotion. [Merged Phase 6 evidence](web-phase-6-validation.md#merged-branch-verification) · [Phase 7 release gates](web-phase-7-readiness.md)
