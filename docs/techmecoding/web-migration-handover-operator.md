# TMC offline Pages operator record

[Handover](web-migration-handover.md). The two Pages Free projects, names, credentials, matched production packages and live authorisation are outstanding. Commands that contact Cloudflare are future owner-gated actions. The old private archive is not required.

# Phase 7D · Cloudflare hosting preparation

## Decision

Use two **Cloudflare Pages Free Direct Upload** projects in the existing account. Use one distinct default production hostname per project, for example `tmc-workbench.pages.dev` and `tmc-python-runner.pages.dev` if available. `pages.dev` is a public suffix. Each proposed production hostname is consequently a different registrable site. Pages per-deployment and preview subdomains under a single project inherit that project's registrable site. Use actual distinct production project names and keep the app hostname stable for IndexedDB recovery.

Two Workers in one account default to `workbench.ACCOUNT.workers.dev` and `runner.ACCOUNT.workers.dev`. The public suffix is `workers.dev`, so both have the same registrable site, `ACCOUNT.workers.dev`. A different origin is insufficient. Workers Static Assets requires two independently registrable hosts for this architecture. A mixed Pages/Workers pair can achieve separate sites without buying a domain, but it introduces distinct routing and rollback behaviour and is unnecessary for the two-Pages design.

Reviewed 24 December 2026 using Cloudflare's official documentation repository and the maintained Public Suffix List. The public documentation URLs returned HTTP 403 in this workspace, so the official sources were read via GitHub. [Public Suffix List](https://github.com/publicsuffix/list/blob/main/public_suffix_list.dat) · [Workers hostname scheme](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

| Check | Pages Direct Upload | Workers Static Assets |
| --- | --- | --- |
| Free static capacity | Wrangler 20,000 files per project, 25 MiB per asset. Dashboard 1,000 files. Phase 6 configured evidence has 2,337 app files and three runner files. Largest 25,161,101 bytes, 1,053,299 under 25 MiB. | 20,000 files per Worker version, 25 MiB per asset, so both roots fit. |
| Response headers | Static `_headers` supports 100 rules and 2,000 characters per line. Matches are cumulative and repeated values are comma-separated. TMC's validated app and runner examples fit with three and one rules respectively, maximum lines 411 and 315 characters. | Equivalent static `_headers` limits. Worker-generated responses bypass this static handling. Asset-only routing avoids invocation and response divergence. Also check HTML handling and the documented full-body 200 for Range requests. |
| Rollback | Each successful retained production deployment is a possible target. Deployments older than 30 days can be deleted apart from the 100 newest and the active production deployment. Preview deployments cannot be used as production rollback targets. | Dashboard or Wrangler can move traffic to a previously deployed version among the latest 100. Propagation and version skew still apply. No atomic paired rollback on either product. |
| Cost | £0/month expected for Free, default hostnames and purely static responses. Static requests are free and unlimited. The documented 500 builds per month is the Free build quota, separate from static requests. Direct Upload packages already-built files. | Static requests and asset storage are free. Worker invocation has a separate Free quota, 100,000 requests/day, and can be metered on paid plans. No script or extra products are needed for a static asset deployment. |

[Pages limits](https://developers.cloudflare.com/pages/platform/limits/) · [Direct Upload limits](https://developers.cloudflare.com/pages/get-started/direct-upload/#limits) · [Pages static pricing](https://developers.cloudflare.com/pages/functions/pricing/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets) · [Workers static billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/) · [Workers rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

## Owner runbook after explicit approval

1. Select the two Pages Free **Direct Upload** projects and use the same production branch label, for example `production`. Keep GitHub deployment disconnected. Use Wrangler for both roots so the process and recorded deploy IDs are consistent. The dashboard can inspect both projects or roll them back. Its upload limit fits the runner only. Identify the actual unique public production origins before staging. Reconfirm Free, direct upload and intended account locally.
2. Use the checked-out exact source commit and the pinned, approved Wrangler version. From a clean verified build, stage the configured pair with the real HTTPS origins. Also stage a provider-free recovery application using the same application origin and no runner argument. Re-run `verify.mts` on each stage and retain the release manifests and archive digests outside both served roots. Before sending files, verify exactly the recorded source/tree, both manifests, archive SHA-256, security headers, no credentials, file count, largest-file size, rights and release approvals.
3. Following the separate release approval, upload `runner/` to the runner project first. Verify its canonical root response and exact allow-list for the application origin. Upload `app/` to the application project separately. Explicitly select its project and production branch. Upload only the two named folders. Preserve generated `_headers` and `404.html`; keep the packaging manifest and unrelated files private. Record both deployment IDs, provider URLs, git tree and verified manifest digests.
4. At the public production roots, verify 200 HTTPS responses with no unexpected redirect. Pages may redirect `/index.html` to `/`; use `/` for the runner and inspect the final canonical document. Make sure missing script, Wasm and wheel paths return 404 rather than the application shell. Capture response headers on good assets, documents, worker scripts and 404s. Check effective CSP and Trusted Types in Chromium, including both app policies on the canonical root. Validate app COOP and COEP, app same-origin CORP, runner cross-origin CORP, CSP bootstrap hash, exact runner `frame-ancestors`, `connect-src 'none'`, `nosniff`, correct JS and Wasm MIME, binary wheel bytes, no-runner cookies or authentication, and the opaque iframe/worker isolation. Compare decoded served asset digests to the local manifest. Check both origins without cookies and with synthetic data. A response-header mismatch, redirect or integrity mismatch blocks Python enablement and promotion.
5. Rehearse exact same-origin recovery using synthetic projects. Verify direct startup, editor/storage and export with Python disabled; then validate the configured and deliberately mismatched runner paths without external data. Record header/security results, median and p95 with sample counts, recovery bytes, and public-origin observations. Preserve hostnames and avoid custom cache rules or service workers. Verify cache revalidation and force a clean reload after switching deployment versions.
6. For a rollback or runner-affecting update, use the verified provider-free recovery app at the established application origin while the pair is incomplete. Restore the previous runner and configured app using their matching production deployment IDs, or re-upload both verified roots if retention expired. Stop if either root, header or digest does not match. Reopen and export a synthetic saved project with identical bytes. Retain both private artefact pairs independent of Cloudflare history. The first live release has no prior provider deployment to roll back to, so pre-stage and verify the provider-free recovery package.

After separate explicit approval, once the project names, pinned tool and staged pair are final, the command shapes are:

```sh
wrangler pages project create "$APP_PROJECT" --production-branch production
wrangler pages project create "$RUNNER_PROJECT" --production-branch production
node scripts/tmc-release/stage.mts "$CONFIGURED_RELEASE" "https://$APP_HOST" "https://$RUNNER_HOST"
node scripts/tmc-release/stage.mts "$RECOVERY_RELEASE" "https://$APP_HOST"
node scripts/tmc-release/verify.mts "$CONFIGURED_RELEASE"
node scripts/tmc-release/verify.mts "$RECOVERY_RELEASE"
wrangler pages deploy "$CONFIGURED_RELEASE/runner" --project-name "$RUNNER_PROJECT" --branch production
# Verify the canonical runner before the application upload.
wrangler pages deploy "$CONFIGURED_RELEASE/app" --project-name "$APP_PROJECT" --branch production
```

The Free plan and hostname selection are conditional recommendations. Real hosted header/MIME/redirect validation, actual costs and account state remain unverified. Account changes, payment, domain changes, live deployment and publication remain owner gates.

## Owner-approved architecture and deployment command record

The owner approved two Cloudflare Pages Free Direct Upload projects and separate production `pages.dev` hostnames. Project creation and network publication each require explicit authorisation. As of this record, the final release revision, the two verified package pairs and actual assigned hostnames are pending. Below, run connection or upload commands only after the applicable approval. Bash instructions work on Linux, macOS or WSL. Keep the operator directory out of all web roots and outside the TMC checkout.

### Prepare and lock the operator CLI

Use Node 24.22.1, as pinned by the current TMC baseline. The proposed pin is Wrangler 4.175.0. Compare the registry integrity with the reviewed release metadata, resolve the operator lockfile once, review the audit and retain the lockfile for future `npm ci`. Use a version approved at release time if revalidation identifies an applicable security issue. The CLI is separate from TMC's runtime and build dependencies.

```bash
set -euo pipefail
OPS="$HOME/tmc-pages-operator"
mkdir -p "$OPS"
cd "$OPS"
# First-time setup, in a new operator directory.
test ! -e package.json
printf '%s\n' '{"name":"tmc-pages-operator","version":"1.0.0","private":true,"dependencies":{"wrangler":"4.175.0"}}' > package.json
npm install --package-lock-only --ignore-scripts --no-audit --no-fund
npm audit --omit=dev
npm ci --no-audit --no-fund
WRANGLER="$OPS/node_modules/.bin/wrangler"
"$WRANGLER" --version
```

### Create the two projects after separate approval

Log in on your local machine with the existing Cloudflare account using Wrangler's browser flow. Keep login material on your machine. Select the Free account and confirm the two names are different. The explicit production branch is a Pages label. No Git connection is needed.

```bash
APP_PROJECT='tmc-workbench'        # Replace with the available project name you choose.
RUNNER_PROJECT='tmc-python-runner' # Replace with the available project name you choose.
test "$APP_PROJECT" != "$RUNNER_PROJECT"
"$WRANGLER" login
"$WRANGLER" whoami
"$WRANGLER" pages project create "$APP_PROJECT" --production-branch production
"$WRANGLER" pages project create "$RUNNER_PROJECT" --production-branch production
"$WRANGLER" pages project list
```

Record the two **assigned** production origins in the dashboard. A preview is also publicly addressable unless access controls are separately configured. Use the local HTTPS rehearsal for pre-authorisation testing. Do not set custom domains, Functions, Worker code, bindings, accounts or cache overrides.

### Build or receive the exact approved artefacts

In the clean checkout for the approved release, verify both the Git revision and tree. The verified release operator record must provide these values. The workbench output lives in `../vscode-web`; use an isolated parent directory without a previous build there. The release qualification must include an independent pinned repeat. Once an exact pair is qualified, copy the verified package instead of rebuilding it at deployment time.

```bash
: "${RELEASE_SHA:?set the approved full commit}"
: "${RELEASE_TREE:?set the approved Git tree}"
: "${APP_ORIGIN:?set the assigned https://PROJECT.pages.dev origin}"
: "${RUNNER_ORIGIN:?set the other assigned https://PROJECT.pages.dev origin}"
test "$(git rev-parse HEAD)" = "$RELEASE_SHA"
test "$(git rev-parse 'HEAD^{tree}')" = "$RELEASE_TREE"
test -z "$(git status --porcelain=v1 --untracked-files=no)"
node --input-type=module -e '
const origins = process.argv.slice(1);
const projects = new Set(origins.filter(value => /^https:\/\/[a-z0-9-]+\.pages\.dev$/.test(value)));
if (projects.size !== 2) throw new Error("Expected two distinct canonical Pages production origins");
' "$APP_ORIGIN" "$RUNNER_ORIGIN"
test "$(node -v)" = "v$(cat .nvmrc)"
test "$(pnpm -v | tail -1)" = 12.16.0
export ELECTRON_SKIP_BINARY_DOWNLOAD=1
pnpm --dir build install --frozen-lockfile
pnpm install --frozen-lockfile --ignore-scripts
pnpm --dir remote --filter ./web install --frozen-lockfile --ignore-scripts
BUILD_SOURCEVERSION="$RELEASE_SHA" pnpm run gulp vscode-web-min
STAGE="$OPS/releases/$RELEASE_SHA"
mkdir -p "$STAGE"
ACTIVE="$STAGE/configured"
RECOVERY="$STAGE/recovery"
node scripts/tmc-release/stage.mts "$ACTIVE" "$APP_ORIGIN" "$RUNNER_ORIGIN"
node scripts/tmc-release/stage.mts "$RECOVERY" "$APP_ORIGIN"
node scripts/tmc-release/verify.mts "$ACTIVE"
node scripts/tmc-release/verify.mts "$RECOVERY"
node scripts/tmc-release/archive.mts "$ACTIVE" "$STAGE/configured.tar.gz"
node scripts/tmc-release/archive.mts "$RECOVERY" "$STAGE/recovery.tar.gz"
```

The private inventory must record `release.json` and archive SHA-256 for both packages, largest asset, origins, source revision and tree, the exact CLI lock and the previous verified configured pair. The recovery package is built from the same approved release and has the same application origin; its manifest records `runner: null` and `mockAI: false`. Its app works without the runner. The recovery package's unused runner folder stays private.

### Publish and verify after separate approval

Use a local operator session from `$OPS`, with absolute paths. Compare both manifests against the independently recorded trusted digests and rerun the release verifier immediately before upload. Check the assigned project names, production branch and Free plan. On an update, switch the app to the verified recovery app first if the app and runner will be temporarily out of sync. On day one, the stored recovery app is the fallback.

```bash
cd "$OPS"
"$WRANGLER" pages deploy "$ACTIVE/runner" --project-name "$RUNNER_PROJECT" --branch production
# Stop here for the runner verification below.
"$WRANGLER" pages deploy "$ACTIVE/app" --project-name "$APP_PROJECT" --branch production
"$WRANGLER" pages deployment list --project-name "$RUNNER_PROJECT"
"$WRANGLER" pages deployment list --project-name "$APP_PROJECT"
```

For each canonical production root, run `curl --compressed -sS -D headers.txt -o received.html -w '%{http_code}\n' "$ORIGIN/"` from the private operator directory. Require 200 without following redirects and compare the decoded body to the local `index.html` with `cmp`. This check is made first for the runner and again for the pair. Validate the staged header policies on live responses. Repeated app CSP values may be combined in one header; require both the application policy and the Trusted Types policy. Check HTTPS and exact origin, no cookies on the runner, `frame-ancestors $APP_ORIGIN`, pinned bootstrap CSP hash, `connect-src 'none'`, runner cross-origin CORP, and app COOP same-origin, COEP require-corp and same-origin CORP. Check `nosniff`, `no-cache` revalidation and absence of redirects at runtime URLs. Verify 404 status on intentionally missing synthetic script, Wasm and wheel URLs. Use the release manifest to compare served decoded asset hashes and lengths, including every runtime asset, Wasm with `application/wasm`, JS with a JavaScript MIME type, and binary wheels. `_headers` is provider configuration and is checked by its effect. Test `404.html` by requesting a missing path. If Pages redirects an ancillary HTML file to its canonical sibling, compare bytes at its final same-origin URL and confirm the actual consumer tolerates it. Use clean browser profiles and synthetic projects to verify `crossOriginIsolated`, the opaque frame, offline worker network boundary, lessons, science, recording, cancellation and ZIP byte recovery. Block public promotion on any mismatch.

### Roll back or recover

Keep the exact previous production deployment IDs for **both** projects and private copies of their roots. On a mismatch or first-release incident, verify and publish the provider-free recovery app to the **same** application project:

```bash
"$WRANGLER" pages deploy "$RECOVERY/app" --project-name "$APP_PROJECT" --branch production
```

Confirm the app opens, Python stays disabled, the runner is not contacted, and a saved synthetic file can be exported unchanged. Restore the previous runner first. In the dashboard select the matching runner production deployment and **Rollback to this deployment**, then verify it. Restore the matching application production deployment in the same way. If either deployment expired, re-upload the verified previous roots with the same Wrangler commands, substituting `$PREVIOUS/runner` and `$PREVIOUS/app`. Recompare headers and digests on both sites, clean-reload and retry synthetic project export and configured execution. Retain an incident record with times and exact paired IDs. No hostname change, storage reset or restore of just one side is required.

[Wrangler 4.175.0 package metadata](https://registry.npmjs.org/wrangler/4.175.0) · [Wrangler Pages commands](https://developers.cloudflare.com/workers/wrangler/commands/pages/) · [Pages serving behaviour](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/)

## Browser scope for Phase 7 rehearsal

The owner approved an initial release limited to verified Chromium configurations. Record the exact Chrome and Microsoft Edge versions and operating system tested against the matched release and recovery packages. Qualify each brand separately and repeat the live HTTPS security and recovery procedure after authorised deployment. Desktop Chromium evidence cannot substitute for Safari, Firefox, mobile or an untested branded browser. On the tested unsupported fallback configurations, expect a clear compatibility message, project ZIP recovery and zero Python asset or runner requests. Treat a failure in a configuration declared supported as a release blocker.

Before rehearsing an eventual replacement-wheel release, check the approved wheel size and SHA-256 and the complete required notice list in both configured and recovery app manifests. The current stage's core notices and scientific inventory do not by themselves attest to the replacement wheel's native or embedded notices. Keep the matching pair offline pending clearance and deployment authorisation.

Keep the configured and recovery pair offline while the Pyodide core bzip2 CVE-2019-12900 provenance hold is unresolved. This hold applies independently of Pillow wheel qualification and each app mode carries the core runtime.

## Audited operator source snapshot

Reconstruct the kit in a new local directory using the exact named blocks (LF and final newline, or decode JSON where indicated). Verify size and SHA-256 before use. The included npm audit is historical evidence.

### README.md

SHA-256 `16b005b2137507cd9a5f3b76c3c2a09d7605d23a981a7b7370cfeb9b8f9c80c1`, 4,103 bytes.

````markdown
# TMC Pages operator package

**Local preparation only.** The approved design uses two Pages Free Direct Upload projects with distinct production pages.dev origins. Project creation and production uploads require separate owner approval. There are no secrets, account IDs, hostnames or authentication sessions in this package.

## Prepare locally

Use Node 24.22.1. From this directory, run `npm ci --no-audit --no-fund`, `npm audit --omit=dev`, and `node --test verify.test.mjs`. Wrangler 4.175.0 and the exact npm graph are pinned in the lockfile. The saved registry audit had zero findings. Recheck it before use.

## After project creation is separately approved

1. In your local terminal, run `./node_modules/.bin/wrangler login` and `./node_modules/.bin/wrangler whoami`. Keep authentication material on your computer.
2. Export `APP_PROJECT` and `RUNNER_PROJECT` as two distinct project names, then run `TMC_PROJECT_CREATION_APPROVAL=owner-approved-create-two-free-projects bash pages.sh create` from this directory.
3. Confirm the two project targets in the dashboard. Use one Free account, no custom domains, no Functions, and no Git connection. Record the actual separate production URLs as `APP_ORIGIN` and `RUNNER_ORIGIN`.

## Match the recovery package

From the clean, qualified TMC checkout with the independently repeated minified workbench build, export `RELEASE_SHA`, `RELEASE_TREE`, the actual origins and a new private `PAIR_DIR`. Run `bash /path/to/operator/stage-pair.sh`. The script creates a configured package and a provider-free recovery package whose manifest records the exact same app origin, source commit and tree. It verifies both and builds private archives. Compare the two manifest hashes with the release qualification record. Retain the archives and the previous verified app/runner pair outside the served roots. Final packages need the approved source and real assigned names.

## After deployment is separately approved

Export `APP_PROJECT`, `RUNNER_PROJECT`, their origins, `RELEASE_SHA` and `RELEASE_TREE`. Set `ACTIVE` and `RECOVERY` to the generated package directories and set `ACTIVE_MANIFEST_SHA` and `RECOVERY_MANIFEST_SHA` to the trusted SHA-256 values recorded separately. Then run:

```bash
TMC_DEPLOYMENT_APPROVAL=owner-approved-production-upload bash pages.sh first-release
```

The script checks both packages, deploys the runner first, verifies its live assets, then publishes and verifies the app. It records the provider deployment listings in the terminal. Save the two production deployment IDs together. Use `update-release` to put the app into provider-free recovery mode before replacing an existing pair. The scripts fail immediately on a mismatch. Do not proceed with public promotion until a clean browser confirms cross-origin isolation, credential-free runner, local lessons and mock defaults, scientific execution, cancellation and synthetic project ZIP recovery. The automated verifier checks all asset bytes, canonical responses, security headers, MIME and fallback behaviour; the browser checks remain separate.

## Rollback

For a recovery-only incident, run `TMC_DEPLOYMENT_APPROVAL=owner-approved-production-upload bash pages.sh recover`. The app keeps the same origin, preserves stored projects and disables Python. Verify by reopening a synthetic project and exporting identical bytes. To restore the previous matched release via its verified files, also export `PREVIOUS`, `PREVIOUS_MANIFEST_SHA`, `PREVIOUS_SHA` and `PREVIOUS_TREE`, then use the same flag with `restore-previous`. It publishes recovery first, restores and verifies the previous runner, then restores the matching app and verifies both. For a dashboard rollback, select each recorded production deployment ID in runner-then-app order while recovery is in place. Verify with `node verify.mjs pair "$PREVIOUS" "$PREVIOUS_MANIFEST_SHA"`. Save the incident timeline and replacement deployment IDs. Never change hostnames or clear browser storage during a rollback.

Official command reference: https://developers.cloudflare.com/workers/wrangler/commands/pages/
````

### package.json

SHA-256 `8a4a25fed7fcb0b31249bba88a5a962eabd47c828336ab7238063f70b1b29f61`, 102 bytes.

````json
{"name":"tmc-wrangler-review","version":"1.0.0","private":true,"dependencies":{"wrangler":"4.175.0"}}
````

### package-lock.json

SHA-256 `2f62a0ea5c1daa5ea7dbd28f516f907f5caa79adaa78ed83880a3fe39f6b9fe5`, 67,562 bytes.

````json
{
  "name": "tmc-wrangler-review",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "tmc-wrangler-review",
      "version": "1.0.0",
      "dependencies": {
        "wrangler": "4.175.0"
      }
    },
    "node_modules/@cloudflare/kv-asset-handler": {
      "version": "0.5.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/kv-asset-handler/-/kv-asset-handler-0.5.1.tgz",
      "integrity": "sha512-48OysfSW3MkQY1XjkhkpPkgrEkOvgfoyHzA2eyX5wpzFpijC02uWigv3hkNdJdT3C7ybW/U17yYHXeR68pLeww==",
      "license": "MIT OR Apache-2.0",
      "engines": {
        "node": ">=22.0.0"
      }
    },
    "node_modules/@cloudflare/unenv-preset": {
      "version": "2.16.2",
      "resolved": "https://registry.npmjs.org/@cloudflare/unenv-preset/-/unenv-preset-2.16.2.tgz",
      "integrity": "sha512-JBP1+Z7ZSNG/d4mRP+y8VC5dka3tZVMLEZRvS+rzQ4DGV1EoxRFQckcJTTkXbHSQiTj0DtNI01Zwb/V2fX0mvQ==",
      "license": "MIT OR Apache-2.0",
      "peerDependencies": {
        "unenv": "2.0.0-rc.24",
        "workerd": ">1.20260305.0 <2.0.0-0"
      },
      "peerDependenciesMeta": {
        "workerd": {
          "optional": true
        }
      }
    },
    "node_modules/@cloudflare/workerd-darwin-64": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workerd-darwin-64/-/workerd-darwin-64-1.20261210.1.tgz",
      "integrity": "sha512-NAP6o5Vgc+hPkCKXmAgdMH2tl0ZsDEEWhh8+qYYKK89ACHnn3YIoA8aiPCddniU+QAmBmDDh0R7HIYyoXZYreQ==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/@cloudflare/workerd-darwin-arm64": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workerd-darwin-arm64/-/workerd-darwin-arm64-1.20261210.1.tgz",
      "integrity": "sha512-ZeZI9Mqfl5bevpUY98MGpaYMM+P0dlJLQlAkgBwaYSBxIQ0bIIIodv3wJYzqDuTVDrx9vvfaH36YfhTVjKpfjg==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/@cloudflare/workerd-linux-64": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workerd-linux-64/-/workerd-linux-64-1.20261210.1.tgz",
      "integrity": "sha512-LP2W9+naqSaYLCY3nU+DL8cPfskJjiriCQ3s7p7MBGvCqv6jrS5zavvy7t7nhtrJ98s3LjU6pEWxzEmAHdITpw==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/@cloudflare/workerd-linux-arm64": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workerd-linux-arm64/-/workerd-linux-arm64-1.20261210.1.tgz",
      "integrity": "sha512-9tbo15YeNmmnYorwOFFM+4UwFyLlVsusn1Qinhmk4Xvz601TZRZj8lsD/zAE9apM3EHaIsbx6XjRVtS4rjhsvw==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/@cloudflare/workerd-windows-64": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workerd-windows-64/-/workerd-windows-64-1.20261210.1.tgz",
      "integrity": "sha512-ALECM7UFvYkW3Cpw8hyXHGFcMEyI+RwIbUVeRbcoKRQQzfMtSY+Osp/3GaActFKviUV5I6GjgyI9F5+tzF66JQ==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/@cloudflare/workers-types": {
      "version": "5.20261210.1",
      "resolved": "https://registry.npmjs.org/@cloudflare/workers-types/-/workers-types-5.20261210.1.tgz",
      "integrity": "sha512-Vd0mQBI15mjxeXNt8Md6pALkdVQmVoMzN96TEFQscaku8O//kbYFBQI9KDLMPFNZs2sEFutGhwWgYiS0sfgsGg==",
      "license": "MIT OR Apache-2.0"
    },
    "node_modules/@cloudflare/workers-utils": {
      "version": "0.66.0",
      "resolved": "https://registry.npmjs.org/@cloudflare/workers-utils/-/workers-utils-0.66.0.tgz",
      "integrity": "sha512-2klezv/NMCoPS1wwHNhBFigKkp/ChoYrUIYZZrcZl4nvfTYIBmlkzTWuCeKYjgpdhJ9+Rc9S93Zk1ikqN2BRwg==",
      "license": "MIT OR Apache-2.0",
      "dependencies": {
        "@cspotcode/source-map-support": "0.8.1",
        "chalk": "5.3.0",
        "dotenv": "16.3.1",
        "undici": "8.13.1"
      },
      "engines": {
        "node": ">=22.19.0"
      },
      "peerDependencies": {
        "vitest": "^4.1.0 || ^5.0.0"
      },
      "peerDependenciesMeta": {
        "vitest": {
          "optional": true
        }
      }
    },
    "node_modules/@cspotcode/source-map-support": {
      "version": "0.8.1",
      "resolved": "https://registry.npmjs.org/@cspotcode/source-map-support/-/source-map-support-0.8.1.tgz",
      "integrity": "sha512-IchNf6dN4tHoMFIn/7OE8LWZ19Y6q/67Bmf6vnGREv8RSbBVb9LPJxEcnwrcwX6ixSvaiGoomAUvu4YSxXrVgw==",
      "license": "MIT",
      "dependencies": {
        "@jridgewell/trace-mapping": "0.3.9"
      },
      "engines": {
        "node": ">=12"
      }
    },
    "node_modules/@emnapi/runtime": {
      "version": "1.11.3",
      "resolved": "https://registry.npmjs.org/@emnapi/runtime/-/runtime-1.11.3.tgz",
      "integrity": "sha512-Xz4Tpyki7XyrpbUK1jR1AhdAdaXyhhY4lZ3neLodmhpuWfy2PAQN5B46sAiU4liOXGLkHypn/qU+jvfWSCYYLA==",
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.2.tgz",
      "integrity": "sha512-XExcO+dvLKvVtNTibSTBej1NCAbaGhWn9Ww1ZPx80qsahhPFe/8jgWP0IchNe0F3HwkU7n8ejhH8bjonqht8mQ==",
      "cpu": [
        "ppc64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.2.tgz",
      "integrity": "sha512-kXXoiPVVGQcnIYGOeaovwOURpniDBpSq4A03qkQ+BMQqtGG6HYap3xne9C1O1yo4TR3qxlCX5IqqmX6fFo2Lqg==",
      "cpu": [
        "arm"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.2.tgz",
      "integrity": "sha512-5YfKeeI8qWfBZIX+u2xZC3Zlb3Os/gLS2sbEKM+I4ZOcsWmHS2WLysCcQZDAFRslDUU5Oiq44gf6PYN1vGwG5A==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.2.tgz",
      "integrity": "sha512-O387ite7SzUyCcy3JQX4P4bLtEA7bLLkx+esve5JHnyYfNTxcVpXZo9jhdB0lTKN44gztELTdU7nS8Nr16Fs1Q==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.2.tgz",
      "integrity": "sha512-n4KqkOQrraxHJcgjM1RvwbigfQKIKJVpM7xp+KsxiyUSrRdIXnt73VhrPAx0fV44hgfmIVKjxMN9J1t5jySVkw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.2.tgz",
      "integrity": "sha512-uq6suIWYP37qzGddBKPw5QEQPi6HiLGsO7UmkpfyaYNQ3D+rN6w6WfwH+nuqcGXWvawGwxOEroO4YGnFh95azw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.2.tgz",
      "integrity": "sha512-n+I0BTSRIoy+d6RPKnEVwql5UwBJolytvY4mAOIEJorKlqgPII8ix6slVVrfZ5Tnj7glIZvloylbB/EJPMWEXw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.2.tgz",
      "integrity": "sha512-78XJTJkvPs0kz2w61301PJjXl4g7q3JqiYMZ/M/yVI73EHBrCRTgkhu9oqG7vPqq+a/yadEW8aD+agKlk5xrmg==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.2.tgz",
      "integrity": "sha512-XlDnu2q5yoqems+xay6wSAcg9DDD7K9RLKZEBOMZm3ckNpJBvOX20tSfby8KfrrhINDyv9V2YVZKY/SpoGJI8w==",
      "cpu": [
        "arm"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.2.tgz",
      "integrity": "sha512-pW4AC0P3it8c7do9MVM4p51FzHzdM/TZrerurgRcHJ2WTa1VQ1CIq18xncfpBJw4ojkiZZrKW2yIBWBP92j6Ug==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.2.tgz",
      "integrity": "sha512-CYbnj78HsIeA+DhgUKgFCfvNsTHFhMMrinUrMZpDXJXKN8T3XViTZ/+wtHeVxEWY8ewSzTFN+nRmSwO2tZaLUQ==",
      "cpu": [
        "ia32"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.2.tgz",
      "integrity": "sha512-buwkd8nsph4R+ajRvw0qM5Hja/TXQow3ptzWO2EbG/cqcIkHloRrdlBtQlshyYGTNFvfkfJ5tpPLVkY4DtsPfQ==",
      "cpu": [
        "loong64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.2.tgz",
      "integrity": "sha512-ZVykbDyk7519VwiNb9Lcj9m8XM6v5V9uKPvrEMkkEedVewf+0itkhahp4HDpgERXhwLRpWFypsGbG/J8s0QjJA==",
      "cpu": [
        "mips64el"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.2.tgz",
      "integrity": "sha512-CAXl+Dtd9UUuJd8pKKdwh6MLm3MUMiqMPmhZ3tTSXPqfyQ3vDl6R5hZdZ/kYojK4ofXtdfSv1tFq8XzWx3heNQ==",
      "cpu": [
        "ppc64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.2.tgz",
      "integrity": "sha512-GeXCej4IQtU1B+QlDV8W/RRvbzI3O/Stss+/bCXv4lZls5WGRtu2a+3JkA3i4qIUlMXpcHebWpF8AkJhATowuA==",
      "cpu": [
        "riscv64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.2.tgz",
      "integrity": "sha512-3H1weTYZPxt/WOhByszQZybS9w5lKzUn1FDMsgEChbHWQwHYQQRfBxgCcZvPhjHfKyJjIievvMmEUawJrdY9Dg==",
      "cpu": [
        "s390x"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.2.tgz",
      "integrity": "sha512-4xTZr1FUmSoQW4XIWmit3tzQrUTZM+N3P0XV8xROKYF50XfI7xeO90+1bZvNwxIufQ9hDQVRJH5YhgPVF8A/HQ==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-sSATRjPeDBg3pdgHoQfoYBob11Kk1FGa9lui5RIHZCoCkJa9QKlvl3/vKz2usCmYYjs7ymJR/2Nnsqe+Hjt5nw==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.2.tgz",
      "integrity": "sha512-lqnzCV+mM0gIADaKihiCg6ifgfU2L3h5E33rNQBN1Y4MaVGnzryzmvvf7UHxprpQdE8hpqLolJ9Rl+SkIRDpyw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.2.tgz",
      "integrity": "sha512-AL2qJILH7lNjrDmCQDvdxMfAUIv8KMNZOvrwAQ8i8//ntL9FflhOyMJ8OZSMBb8/AWXe3/5v5S20y3zCoZWKoQ==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.2.tgz",
      "integrity": "sha512-QtiuPytchRyC4rwUKhexJdQKvDuZ6hWloi3igqPQNUJCS1/v9EiO3UTOXR6A3FoMo4fnAKbWJdqaIwhOzh8qEw==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openharmony-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.2.tgz",
      "integrity": "sha512-WkhYDmpTjLvGlScA1rwjRUmhl4k8oXR3cIbtqWmELgU/dFeHHlEllxDvdWcNJV9rbzCexB5vz8gtNewWLgCT7Q==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.2.tgz",
      "integrity": "sha512-GPMSkTOtMnv2U2F8gxe4Io6qmVs+YKyp832Etqqxr0hFngmXQ3rzwytelm3GIn7T4VviRUlf3sOgBOiTdvaf7g==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.2.tgz",
      "integrity": "sha512-PIhhEkE9uPBleRBrQEJpUn7MBnibZzbGzYWPmY3x+YoVg/95zbjB4CxPPOQ8l5tYYM4mMaCthF8/1DIfBQQyWQ==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.2.tgz",
      "integrity": "sha512-YmJbfTlvU7Sdn9BB+4PRES4oB6pxgS37MAONj+hBr/cpXS1aBPKXxNnDbu+QCWPj0o9dgyxeq79g6c5P8KeuYA==",
      "cpu": [
        "ia32"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.2.tgz",
      "integrity": "sha512-5ebpxr3nWMzrL/rnUI755Jkuee0bHL/Gq0WTF9lvcpv73wAp5eu8MfBUgWK9bhWvZjj7yX8etf/8tI8Ney695g==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@img/colour": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/@img/colour/-/colour-1.1.0.tgz",
      "integrity": "sha512-Td76q7j57o/tLVdgS746cYARfSyxk8iEfRxewL9h4OMzYhbW4TAcppl0mT4eyqXddh6L/jwoM75mo7ixa/pCeQ==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@img/sharp-darwin-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-darwin-arm64/-/sharp-darwin-arm64-0.35.5.tgz",
      "integrity": "sha512-QRUlFQ0WxvdWyqqG/WtI3iupfD5rBzmCHXSdPsY91sAtVtTo7Q4cb6zOccZ3gqEqkr0f1As1ehLqmEpDsRf+lg==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-darwin-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-darwin-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-darwin-x64/-/sharp-darwin-x64-0.35.5.tgz",
      "integrity": "sha512-+BR255RhDlpygUpOc/Jdt1nT6DQ3XG/ERo5wbcdOf5Q320dKtPCKPLR1LJs9VGXRaMa8l1uUa0tkCNOXiAxZUw==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-darwin-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-freebsd-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-freebsd-wasm32/-/sharp-freebsd-wasm32-0.35.5.tgz",
      "integrity": "sha512-Y/z91nEZ4uIBX5X3nfTovjU9lHNKFYbL2lpHCLVNmXQK03VIZvXBBt0KxbPGp2SdGSF+2mQU4e+hQaWOt86iAw==",
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "dependencies": {
        "@img/sharp-wasm32": "0.35.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-darwin-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-darwin-arm64/-/sharp-libvips-darwin-arm64-1.3.4.tgz",
      "integrity": "sha512-5R89nBYiRdUlSWJxPhO+GVtaXzXSxKnRu/xqMn3KTA3L9EB9Oy/P+Nn2f2vlhPuUdy/Zusb2DarbyTpGCfEDuw==",
      "cpu": [
        "arm64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "darwin"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-darwin-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-darwin-x64/-/sharp-libvips-darwin-x64-1.3.4.tgz",
      "integrity": "sha512-iR2OKH80yi0U+dUplyh3/xdpFvps6YkCwsXenIJxqxR1v9o+xtKTGbS9H7cps+2Vxjc8B1j96p75NmTGjIhtpQ==",
      "cpu": [
        "x64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "darwin"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-arm": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-arm/-/sharp-libvips-linux-arm-1.3.4.tgz",
      "integrity": "sha512-LmRtTsOHuvM2+wlO2Db37dx5MiZhB0FvSunciw48YjdOkZz9KAiRbm8ujeMOA1INqmei5NapFxYEK1D1ZSidmw==",
      "cpu": [
        "arm"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-arm64/-/sharp-libvips-linux-arm64-1.3.4.tgz",
      "integrity": "sha512-Y3dgX/6lE2QhQb+Gxy0WZxfg9MEm/JBjamZpS2IklP7xIQoKN4hzAm7KcMVGtaVDt3neE9OKBC7vAfonA/Lr1A==",
      "cpu": [
        "arm64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-ppc64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-ppc64/-/sharp-libvips-linux-ppc64-1.3.4.tgz",
      "integrity": "sha512-Le6boB8Tai0Nis+gIxIpKx68UDVVIqdR8Tin5Yf1z2LJJQLDJvCDRqRu+jC2qCoD+eIomonmOwB4smBRxfVpYQ==",
      "cpu": [
        "ppc64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-riscv64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-riscv64/-/sharp-libvips-linux-riscv64-1.3.4.tgz",
      "integrity": "sha512-aHkkIEHPRdQEegJN20MLmGtxYD9R2wQr3Cwpddnu5+YKMt6Uzax7S9h5gpZTo8wyrGuZSlfQ63OevL5mTyOC7Q==",
      "cpu": [
        "riscv64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-s390x": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-s390x/-/sharp-libvips-linux-s390x-1.3.4.tgz",
      "integrity": "sha512-ra/mB6MikESDUO7Yg+Mi95bFBb9GsObURuhnOv3OqknjGe9sZrG8tCe9q0xSIGrtLgvgw0gKnFWcK4blSgQOuQ==",
      "cpu": [
        "s390x"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-x64/-/sharp-libvips-linux-x64-1.3.4.tgz",
      "integrity": "sha512-GJ//SSXbnwSDes02umB3nDJLFcQzw8a18V8fyhqr6tV515tOEMdImjjxj1AoafMRz56F3PHgftnj1QEKSU1zkw==",
      "cpu": [
        "x64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linuxmusl-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-arm64/-/sharp-libvips-linuxmusl-arm64-1.3.4.tgz",
      "integrity": "sha512-hvulFwtjUcagsis6BBxHwGFwWoNZjgYmULGVrZcyfNbjA8hKILbRxGg15/7w5HDyXHXUos/j6baAWqnCyQ2DWA==",
      "cpu": [
        "arm64"
      ],
      "libc": [
        "musl"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linuxmusl-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-x64/-/sharp-libvips-linuxmusl-x64-1.3.4.tgz",
      "integrity": "sha512-6zXKeE/p39I1AmA3cJG35eyBGNqNddLnUXjhwBnsGjFPWqf5VKkDBEqaEkPDoTEtkxwi2vv8Tcr2mDyP4So7Fg==",
      "cpu": [
        "x64"
      ],
      "libc": [
        "musl"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-linux-arm": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-arm/-/sharp-linux-arm-0.35.5.tgz",
      "integrity": "sha512-LEaXK2WdXVK5ykcw0buWyPMsmLLL2vpHLD6yrNSW+JGEL3BZPA4tpKN6iaMc4AxTTAoaX/sU1rOL51lcIz48ZQ==",
      "cpu": [
        "arm"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-arm": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-arm64/-/sharp-linux-arm64-0.35.5.tgz",
      "integrity": "sha512-LYVx5JTsOM2CBzmxreh+nl64/3H6Xb09iSLknqH47z2T2DFFxDeFLP5y4dJwe6H7uGQlHPyEEtIqyo3DYsRwdQ==",
      "cpu": [
        "arm64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-ppc64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-ppc64/-/sharp-linux-ppc64-0.35.5.tgz",
      "integrity": "sha512-QVxAAq8evVRI9ia2vqgwrmWucn5Dfv+JdWzj75pD8omHLPSP7f8p20O8jxzjCcuCEQEOtYOZUmX1hkiZ0kdevA==",
      "cpu": [
        "ppc64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-ppc64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-riscv64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-riscv64/-/sharp-linux-riscv64-0.35.5.tgz",
      "integrity": "sha512-LtdreXguaavKODPIfzJ4kffx7UNt1omwtK0rch4EBbbSTXPnxWmYSayXdLJw0fJzQ97kHt1gL/yh4tvU+nCyRQ==",
      "cpu": [
        "riscv64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-riscv64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-s390x": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-s390x/-/sharp-linux-s390x-0.35.5.tgz",
      "integrity": "sha512-UZasTOFiYzotTsGOCu42BfUzP6Tu6Do/947iRm1RsLKvlllxwGcn4RN27LibGWceix4Y+Pmw3jsnTcCQIgWjqA==",
      "cpu": [
        "s390x"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-s390x": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-x64/-/sharp-linux-x64-0.35.5.tgz",
      "integrity": "sha512-SxFtLTeJInhAA9Q836kux2vZNeOBQEx658qvbboZScr0wIARym3IcGmW7KpVD5sbVg0Ojy+udFQdayYIZyoNog==",
      "cpu": [
        "x64"
      ],
      "libc": [
        "glibc"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linuxmusl-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linuxmusl-arm64/-/sharp-linuxmusl-arm64-0.35.5.tgz",
      "integrity": "sha512-9HbMclmI1zlNkFRs3z9/eBtDjfD0sGlrX1z6b1qwmiFY5ElDLh4BC0LPBdVp7z1DXFiKlIcznf+ZlsuZzLxQqg==",
      "cpu": [
        "arm64"
      ],
      "libc": [
        "musl"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linuxmusl-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linuxmusl-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linuxmusl-x64/-/sharp-linuxmusl-x64-0.35.5.tgz",
      "integrity": "sha512-4KOphqB035HrVdqLZfCgMzzERrQkkzOwRhl4OAkRO1YCldbaFjySXMaK534Mo0V+LndnlJk+sbUyLeU0ULyD1A==",
      "cpu": [
        "x64"
      ],
      "libc": [
        "musl"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linuxmusl-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-wasm32/-/sharp-wasm32-0.35.5.tgz",
      "integrity": "sha512-Ptsga1su4tQx+LLF1ECS9U6nz5kmrXKo6XVbtR48Ke3ZRxxgaWBu7IDtEe1quo8hiupwm6WFqxVlXaSf7IINGQ==",
      "license": "Apache-2.0 AND LGPL-3.0-or-later AND MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/runtime": "^1.11.3"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-webcontainers-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-webcontainers-wasm32/-/sharp-webcontainers-wasm32-0.35.5.tgz",
      "integrity": "sha512-hfhF/FmoQyTUkA0bIKFOtw536BQSeBMe6BF6QyWlrPxT754+TFLaZ7sKKTfvvM0yJgKgaYTwnFCIZ/GuDw5SUA==",
      "cpu": [
        "wasm32"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "dependencies": {
        "@img/sharp-wasm32": "0.35.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-arm64/-/sharp-win32-arm64-0.35.5.tgz",
      "integrity": "sha512-X4t7g+7ZA5DKblCBEXGjUqqemj4vczING/5viFwAL8h4N3qYeyjwdCvRLHi4EdOUI+2Z7UFlp1VM+p/AuEtm6Q==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-ia32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-ia32/-/sharp-win32-ia32-0.35.5.tgz",
      "integrity": "sha512-5Zm82LoBc43nhwNybZlG7Y1KO//Zhsn306fQl29ZOuStHLGTo3BWL83q3cznX0poxSAMuYL1On/BHBxkBeKr6A==",
      "cpu": [
        "ia32"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": "^20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-x64/-/sharp-win32-x64-0.35.5.tgz",
      "integrity": "sha512-x76eH0vEiHlcMQu8Y8IenntaACtddpT6W0wmXtWrnKcnKI7ME5DdgqhAD6SEWOEl1v2zDvkZDhFA9KnURwpfqg==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@jridgewell/resolve-uri": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/@jridgewell/resolve-uri/-/resolve-uri-3.1.3.tgz",
      "integrity": "sha512-lhTtjtoEArWBjismtfS761S9Hlyn+nIZqOZVYoZ1Xn82PMNMVnk+jj/NhC4fAXGTs7ydONcJiR5vyQBTMDu27g==",
      "license": "MIT",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@jridgewell/sourcemap-codec": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/@jridgewell/sourcemap-codec/-/sourcemap-codec-1.6.0.tgz",
      "integrity": "sha512-T7jf+5zgsZHwNJ4lvQ7/aezbyk0nNX+zJVWpmHA7VYsEx7a7qr5Rg5IbtJFqkgze5Y2sruq1RUY8Q837Od7iFw==",
      "license": "MIT"
    },
    "node_modules/@jridgewell/trace-mapping": {
      "version": "0.3.9",
      "resolved": "https://registry.npmjs.org/@jridgewell/trace-mapping/-/trace-mapping-0.3.9.tgz",
      "integrity": "sha512-3Belt6tdc8bPgAtbcmdtNJlirVoTmEb5e2gC94PnkwEW9jI6CAHUeoG85tjWP5WquqfavoMtMwiG4P926ZKKuQ==",
      "license": "MIT",
      "dependencies": {
        "@jridgewell/resolve-uri": "^3.0.3",
        "@jridgewell/sourcemap-codec": "^1.4.10"
      }
    },
    "node_modules/@poppinss/colors": {
      "version": "4.1.6",
      "resolved": "https://registry.npmjs.org/@poppinss/colors/-/colors-4.1.6.tgz",
      "integrity": "sha512-H9xkIdFswbS8n1d6vmRd8+c10t2Qe+rZITbbDHHkQixH5+2x1FDGmi/0K+WgWiqQFKPSlIYB7jlH6Kpfn6Fleg==",
      "license": "MIT",
      "dependencies": {
        "kleur": "^4.1.5"
      }
    },
    "node_modules/@poppinss/dumper": {
      "version": "0.6.5",
      "resolved": "https://registry.npmjs.org/@poppinss/dumper/-/dumper-0.6.5.tgz",
      "integrity": "sha512-NBdYIb90J7LfOI32dOewKI1r7wnkiH6m920puQ3qHUeZkxNkQiFnXVWoE6YtFSv6QOiPPf7ys6i+HWWecDz7sw==",
      "license": "MIT",
      "dependencies": {
        "@poppinss/colors": "^4.1.5",
        "@sindresorhus/is": "^7.0.2",
        "supports-color": "^10.0.0"
      }
    },
    "node_modules/@poppinss/exception": {
      "version": "1.2.3",
      "resolved": "https://registry.npmjs.org/@poppinss/exception/-/exception-1.2.3.tgz",
      "integrity": "sha512-dCED+QRChTVatE9ibtoaxc+WkdzOSjYTKi/+uacHWIsfodVfpsueo3+DKpgU5Px8qXjgmXkSvhXvSCz3fnP9lw==",
      "license": "MIT"
    },
    "node_modules/@sindresorhus/is": {
      "version": "7.2.0",
      "resolved": "https://registry.npmjs.org/@sindresorhus/is/-/is-7.2.0.tgz",
      "integrity": "sha512-P1Cz1dWaFfR4IR+U13mqqiGsLFf1KbayybWwdd2vfctdV6hDpUkgCY0nKOLLTMSoRd/jJNjtbqzf13K8DCCXQw==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "url": "https://github.com/sindresorhus/is?sponsor=1"
      }
    },
    "node_modules/@speed-highlight/core": {
      "version": "1.2.24",
      "resolved": "https://registry.npmjs.org/@speed-highlight/core/-/core-1.2.24.tgz",
      "integrity": "sha512-qeW2e1l78afw8VhRPfPQ1Gjj+KU5XFQ/OFV5ti6eTa9bruO7mJyZtA4vw0ofqmA3tKCkROE9xLk3VZoeRc98nw==",
      "license": "CC0-1.0"
    },
    "node_modules/@types/node": {
      "version": "18.19.130",
      "resolved": "https://registry.npmjs.org/@types/node/-/node-18.19.130.tgz",
      "integrity": "sha512-GRaXQx6jGfL8sKfaIDD6OupbIHBr9jv7Jnaml9tB7l4v068PAOXqfcujMMo5PhbIs6ggR1XODELqahT2R8v0fg==",
      "license": "MIT",
      "dependencies": {
        "undici-types": "~5.26.4"
      }
    },
    "node_modules/@types/node-fetch": {
      "version": "2.6.13",
      "resolved": "https://registry.npmjs.org/@types/node-fetch/-/node-fetch-2.6.13.tgz",
      "integrity": "sha512-QGpRVpzSaUs30JBSGPjOg4Uveu384erbHBoT1zeONvyCfwQxIkUshLAOqN/k9EjGviPRmWTTe6aH2qySWKTVSw==",
      "license": "MIT",
      "dependencies": {
        "@types/node": "*",
        "form-data": "^4.0.4"
      }
    },
    "node_modules/@types/ws": {
      "version": "8.5.10",
      "resolved": "https://registry.npmjs.org/@types/ws/-/ws-8.5.10.tgz",
      "integrity": "sha512-vmQSUcfalpIq0R9q7uTo2lXs6eGIpt9wtnLdMv9LVpIjCA/+ufZRozlVoVelIYixx1ugCBKDhn89vnsEGOCx9A==",
      "license": "MIT",
      "dependencies": {
        "@types/node": "*"
      }
    },
    "node_modules/@types/yargs": {
      "version": "17.0.24",
      "resolved": "https://registry.npmjs.org/@types/yargs/-/yargs-17.0.24.tgz",
      "integrity": "sha512-6i0aC7jV6QzQB8ne1joVZ0eSFIstHsCrobmOtghM11yGlH0j43FKL2UhWdELkyps0zuf7qVTUVCCR+tgSlyLLw==",
      "license": "MIT",
      "dependencies": {
        "@types/yargs-parser": "*"
      }
    },
    "node_modules/@types/yargs-parser": {
      "version": "21.0.3",
      "resolved": "https://registry.npmjs.org/@types/yargs-parser/-/yargs-parser-21.0.3.tgz",
      "integrity": "sha512-I4q9QU9MQv4oEOz4tAHJtNz1cwuLxn2F3xcc2iV5WdqLPpUnj30aUuxt1mAxYTG+oe8CZMV/+6rU4S4gRDzqtQ==",
      "license": "MIT"
    },
    "node_modules/abort-controller": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/abort-controller/-/abort-controller-3.0.0.tgz",
      "integrity": "sha512-h8lQ8tacZYnR3vNQTgibj+tODHI5/+l06Au2Pcriv/Gmet0eaj4TwWH41sO9wnHDiQsEj19q0drzdWdeAHtweg==",
      "license": "MIT",
      "dependencies": {
        "event-target-shim": "^5.0.0"
      },
      "engines": {
        "node": ">=6.5"
      }
    },
    "node_modules/agentkeepalive": {
      "version": "4.6.0",
      "resolved": "https://registry.npmjs.org/agentkeepalive/-/agentkeepalive-4.6.0.tgz",
      "integrity": "sha512-kja8j7PjmncONqaTsB8fQ+wE2mSU2DJ9D4XKoJ5PFWIdRMa6SLSN1ff4mOr4jCbfRSsxR4keIiySJU0N9T5hIQ==",
      "license": "MIT",
      "dependencies": {
        "humanize-ms": "^1.2.1"
      },
      "engines": {
        "node": ">= 8.0.0"
      }
    },
    "node_modules/asynckit": {
      "version": "0.4.0",
      "resolved": "https://registry.npmjs.org/asynckit/-/asynckit-0.4.0.tgz",
      "integrity": "sha512-Oei9OH4tRh0YqU3GxhX79dM/mwVgvbZJaSNaRk+bshkj0S5cfHcgYakreBjrHwatXKbz+IoIdYLxrKim2MjW0Q==",
      "license": "MIT"
    },
    "node_modules/call-bind-apply-helpers": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/call-bind-apply-helpers/-/call-bind-apply-helpers-1.0.2.tgz",
      "integrity": "sha512-Sp1ablJ0ivDkSzjcaJdxEunN5/XvksFJ2sMBFfq6x0ryhQV/2b/KwFe21cMpmHtPOSij8K99/wSfoEuTObmuMQ==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/chalk": {
      "version": "5.3.0",
      "resolved": "https://registry.npmjs.org/chalk/-/chalk-5.3.0.tgz",
      "integrity": "sha512-dLitG79d+GV1Nb/VYcCDFivJeK1hiukt9QjRNVOsUtTy1rR1YJsmpGGTZ3qJos+uw7WmWF4wUwBd9jxjocFC2w==",
      "license": "MIT",
      "engines": {
        "node": "^12.17.0 || ^14.13 || >=16.0.0"
      },
      "funding": {
        "url": "https://github.com/chalk/chalk?sponsor=1"
      }
    },
    "node_modules/cloudflare": {
      "version": "5.2.0",
      "resolved": "https://registry.npmjs.org/cloudflare/-/cloudflare-5.2.0.tgz",
      "integrity": "sha512-dVzqDpPFYR9ApEC9e+JJshFJZXcw4HzM8W+3DHzO5oy9+8rLC53G7x6fEf9A7/gSuSCxuvndzui5qJKftfIM9A==",
      "license": "Apache-2.0",
      "dependencies": {
        "@types/node": "^18.11.18",
        "@types/node-fetch": "^2.6.4",
        "abort-controller": "^3.0.0",
        "agentkeepalive": "^4.2.1",
        "form-data-encoder": "1.7.2",
        "formdata-node": "^4.3.2",
        "node-fetch": "^2.6.7"
      }
    },
    "node_modules/combined-stream": {
      "version": "1.0.8",
      "resolved": "https://registry.npmjs.org/combined-stream/-/combined-stream-1.0.8.tgz",
      "integrity": "sha512-FQN4MRfuJeHf7cBbBMJFXhKSDq+2kAArBlmRBvcvFE5BB1HZKXtSFASDhdlz9zOYwxh8lDdnvmMOe/+5cdoEdg==",
      "license": "MIT",
      "dependencies": {
        "delayed-stream": "~1.0.0"
      },
      "engines": {
        "node": ">= 0.8"
      }
    },
    "node_modules/cookie": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/cookie/-/cookie-1.1.1.tgz",
      "integrity": "sha512-ei8Aos7ja0weRpFzJnEA9UHJ/7XQmqglbRwnf2ATjcB9Wq874VKH9kfjjirM6UhU2/E5fFYadylyhFldcqSidQ==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/express"
      }
    },
    "node_modules/delayed-stream": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/delayed-stream/-/delayed-stream-1.0.0.tgz",
      "integrity": "sha512-ZySD7Nf91aLB0RxL4KGrKHBXl7Eds1DAmEdcoVawXnLD7SDhpNgtuII2aAkg7a7QS41jxPSZ17p4VdGnMHk3MQ==",
      "license": "MIT",
      "engines": {
        "node": ">=0.4.0"
      }
    },
    "node_modules/detect-libc": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/detect-libc/-/detect-libc-2.1.2.tgz",
      "integrity": "sha512-Btj2BOOO83o3WyH59e8MgXsxEQVcarkUOpEYrubB0urwnN10yQ364rsiByU11nZlqWYZm05i/of7io4mzihBtQ==",
      "license": "Apache-2.0",
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/devtools-protocol": {
      "version": "0.0.1182435",
      "resolved": "https://registry.npmjs.org/devtools-protocol/-/devtools-protocol-0.0.1182435.tgz",
      "integrity": "sha512-EmlkWb62wSbQNE1gRZZsi4KZYRaF5Skpp183LhRU7+sadKR06O1dHCjZmFSEG6Kv7P6S/UYLxcY3NlYwqKM99w==",
      "license": "BSD-3-Clause"
    },
    "node_modules/dotenv": {
      "version": "16.3.1",
      "resolved": "https://registry.npmjs.org/dotenv/-/dotenv-16.3.1.tgz",
      "integrity": "sha512-IPzF4w4/Rd94bA9imS68tZBaYyBWSCE47V1RGuMrB94iyTOIEwRmVL2x/4An+6mETpLrKJ5hQkB8W4kFAadeIQ==",
      "license": "BSD-2-Clause",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/motdotla/dotenv?sponsor=1"
      }
    },
    "node_modules/dunder-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/dunder-proto/-/dunder-proto-1.0.1.tgz",
      "integrity": "sha512-KIN/nDJBQRcXw0MLVhZE9iQHmG68qAVIBg9CqmUYjmQIhgij9U5MFvrqkUL5FbtyyzZuOeOt0zdeRe4UY7ct+A==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.1",
        "es-errors": "^1.3.0",
        "gopd": "^1.2.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/error-stack-parser-es": {
      "version": "1.0.5",
      "resolved": "https://registry.npmjs.org/error-stack-parser-es/-/error-stack-parser-es-1.0.5.tgz",
      "integrity": "sha512-5qucVt2XcuGMcEGgWI7i+yZpmpByQ8J1lHhcL7PwqCwu9FPP3VUXzT4ltHe5i2z9dePwEHcDVOAfSnHsOlCXRA==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/antfu"
      }
    },
    "node_modules/es-define-property": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/es-define-property/-/es-define-property-1.0.1.tgz",
      "integrity": "sha512-e3nRfgfUZ4rNGL232gUgX06QNyyez04KdjFrF+LTRoOXmrOgFKDg4BCdsjW8EnT69eqdYGmRpJwiPVYNrCaW3g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-errors": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/es-errors/-/es-errors-1.3.0.tgz",
      "integrity": "sha512-Zf5H2Kxt2xjTvbJvP2ZWLEICxA6j+hAmMzIlypy4xcBg1vKVnx89Wy0GbS+kf5cwCVFFzdCFh2XSCFNULS6csw==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-object-atoms": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/es-object-atoms/-/es-object-atoms-1.1.2.tgz",
      "integrity": "sha512-HWcBoN6NileqtSydK2FqHbS/LoDd2pqrnQHLyJzBj4kOp/ky2MWMN694xOfkK8/SnUsW2DH7EfyVlydKCsm1Zw==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/es-set-tostringtag": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/es-set-tostringtag/-/es-set-tostringtag-2.1.0.tgz",
      "integrity": "sha512-j6vWzfrGVfyXxge+O0x5sh6cvxAog0a/4Rdd2K36zCMV5eJ+/+tOAngRO8cODMNWbVRdVlmGZQL2YS3yR8bIUA==",
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "get-intrinsic": "^1.2.6",
        "has-tostringtag": "^1.0.2",
        "hasown": "^2.0.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/esbuild": {
      "version": "0.28.2",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.2.tgz",
      "integrity": "sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==",
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.28.2",
        "@esbuild/android-arm": "0.28.2",
        "@esbuild/android-arm64": "0.28.2",
        "@esbuild/android-x64": "0.28.2",
        "@esbuild/darwin-arm64": "0.28.2",
        "@esbuild/darwin-x64": "0.28.2",
        "@esbuild/freebsd-arm64": "0.28.2",
        "@esbuild/freebsd-x64": "0.28.2",
        "@esbuild/linux-arm": "0.28.2",
        "@esbuild/linux-arm64": "0.28.2",
        "@esbuild/linux-ia32": "0.28.2",
        "@esbuild/linux-loong64": "0.28.2",
        "@esbuild/linux-mips64el": "0.28.2",
        "@esbuild/linux-ppc64": "0.28.2",
        "@esbuild/linux-riscv64": "0.28.2",
        "@esbuild/linux-s390x": "0.28.2",
        "@esbuild/linux-x64": "0.28.2",
        "@esbuild/netbsd-arm64": "0.28.2",
        "@esbuild/netbsd-x64": "0.28.2",
        "@esbuild/openbsd-arm64": "0.28.2",
        "@esbuild/openbsd-x64": "0.28.2",
        "@esbuild/openharmony-arm64": "0.28.2",
        "@esbuild/sunos-x64": "0.28.2",
        "@esbuild/win32-arm64": "0.28.2",
        "@esbuild/win32-ia32": "0.28.2",
        "@esbuild/win32-x64": "0.28.2"
      }
    },
    "node_modules/event-target-shim": {
      "version": "5.0.1",
      "resolved": "https://registry.npmjs.org/event-target-shim/-/event-target-shim-5.0.1.tgz",
      "integrity": "sha512-i/2XbnSz/uxRCU6+NdVJgKWDTM427+MqYbkQzD321DuCQJUqOuJKIA0IM2+W2xtYHdKOmZ4dR6fExsd4SXL+WQ==",
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/form-data": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/form-data/-/form-data-4.0.7.tgz",
      "integrity": "sha512-ih1mhUKO67ZUiadFzRnVmvt++G5h/Cvz2+NBUrxB9ll8z89J3sTnvxRWFXPNttCUE0+XYUnWm8zrBx2xJ89J5g==",
      "license": "MIT",
      "dependencies": {
        "asynckit": "^0.4.0",
        "combined-stream": "^1.0.8",
        "es-set-tostringtag": "^2.1.0",
        "hasown": "^2.0.4",
        "mime-types": "^2.1.35"
      },
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/form-data-encoder": {
      "version": "1.7.2",
      "resolved": "https://registry.npmjs.org/form-data-encoder/-/form-data-encoder-1.7.2.tgz",
      "integrity": "sha512-qfqtYan3rxrnCk1VYaA4H+Ms9xdpPqvLZa6xmMgFvhO32x7/3J/ExcTd6qpxM0vH2GdMI+poehyBZvqfMTto8A==",
      "license": "MIT"
    },
    "node_modules/formdata-node": {
      "version": "4.4.1",
      "resolved": "https://registry.npmjs.org/formdata-node/-/formdata-node-4.4.1.tgz",
      "integrity": "sha512-0iirZp3uVDjVGt9p49aTaqjk84TrglENEDuqfdlZQ1roC9CWlPk6Avf8EEnZNcAqPonwkG35x4n3ww/1THYAeQ==",
      "license": "MIT",
      "dependencies": {
        "node-domexception": "1.0.0",
        "web-streams-polyfill": "4.0.0-beta.3"
      },
      "engines": {
        "node": ">= 12.20"
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/function-bind": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/function-bind/-/function-bind-1.1.2.tgz",
      "integrity": "sha512-7XHNxH7qX9xG5mIwxkhumTox/MIRNcOgDrxWsMt2pAr23WHp6MrRlN7FBSFpCpr+oVO0F744iUgR82nJMfG2SA==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/get-intrinsic": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/get-intrinsic/-/get-intrinsic-1.3.0.tgz",
      "integrity": "sha512-9fSjSaos/fRIVIp+xSJlE6lfwhES7LNtKaCBIamHsjr2na1BiABJPo0mOjjz8GJDURarmCPGqaiVg5mfjb98CQ==",
      "license": "MIT",
      "dependencies": {
        "call-bind-apply-helpers": "^1.0.2",
        "es-define-property": "^1.0.1",
        "es-errors": "^1.3.0",
        "es-object-atoms": "^1.1.1",
        "function-bind": "^1.1.2",
        "get-proto": "^1.0.1",
        "gopd": "^1.2.0",
        "has-symbols": "^1.1.0",
        "hasown": "^2.0.2",
        "math-intrinsics": "^1.1.0"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/get-proto": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/get-proto/-/get-proto-1.0.1.tgz",
      "integrity": "sha512-sTSfBjoXBp89JvIKIefqw7U2CCebsc74kiY6awiGogKtoSGbgjYE/G/+l9sF3MWFPNc9IcoOC4ODfKHfxFmp0g==",
      "license": "MIT",
      "dependencies": {
        "dunder-proto": "^1.0.1",
        "es-object-atoms": "^1.0.0"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/gopd": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/gopd/-/gopd-1.2.0.tgz",
      "integrity": "sha512-ZUKRh6/kUFoAiTAtTYPZJ3hw9wNxx+BIBOijnlG9PnrJsCcSjs1wyyD6vJpaYtgnzDrKYRSqf3OO6Rfa93xsRg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/has-symbols": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/has-symbols/-/has-symbols-1.1.0.tgz",
      "integrity": "sha512-1cDNdwJ2Jaohmb3sg4OmKaMBwuC48sYni5HUw2DvsC8LjGTLK9h+eb1X6RyuOHe4hT0ULCW68iomhjUoKUqlPQ==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/has-tostringtag": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/has-tostringtag/-/has-tostringtag-1.0.2.tgz",
      "integrity": "sha512-NqADB8VjPFLM2V0VvHUewwwsw0ZWBaIdgo+ieHtK3hasLz4qeCRjYcqfB6AQrBggRKppKF8L52/VqdVsO47Dlw==",
      "license": "MIT",
      "dependencies": {
        "has-symbols": "^1.0.3"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/hasown": {
      "version": "2.0.4",
      "resolved": "https://registry.npmjs.org/hasown/-/hasown-2.0.4.tgz",
      "integrity": "sha512-T2UbfbBEF32wiepXIsMlTW9+dDYC6wMh/t/vYA4tuOMKqWz/n3vr1NFSxQiyP+zk2mXsoMA/i/7qV6LKut1t1A==",
      "license": "MIT",
      "dependencies": {
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/humanize-ms": {
      "version": "1.2.1",
      "resolved": "https://registry.npmjs.org/humanize-ms/-/humanize-ms-1.2.1.tgz",
      "integrity": "sha512-Fl70vYtsAFb/C06PTS9dZBo7ihau+Tu/DNCk/OyHhea07S+aeMWpFFkUaXRa8fI+ScZbEI8dfSxwY7gxZ9SAVQ==",
      "license": "MIT",
      "dependencies": {
        "ms": "^2.0.0"
      }
    },
    "node_modules/kleur": {
      "version": "4.1.5",
      "resolved": "https://registry.npmjs.org/kleur/-/kleur-4.1.5.tgz",
      "integrity": "sha512-o+NO+8WrRiQEE4/7nwRJhN1HWpVmJm511pBHUxPLtp0BUISzlBplORYSmTclCnJvQq2tKu/sgl3xVpkc7ZWuQQ==",
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/math-intrinsics": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/math-intrinsics/-/math-intrinsics-1.1.0.tgz",
      "integrity": "sha512-/IXtbwEk5HTPyEwyKX6hGkYXxM9nbj64B+ilVJnC/R6B0pH5G4V3b0pVbL7DBj4tkhBAppbQUlf6F6Xl9LHu1g==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/mime-db": {
      "version": "1.52.0",
      "resolved": "https://registry.npmjs.org/mime-db/-/mime-db-1.52.0.tgz",
      "integrity": "sha512-sPU4uV7dYlvtWJxwwxHD0PuihVNiE7TyAbQ5SWxDCB9mUYvOgroQOwYQQOKPJ8CIbE+1ETVlOoK1UC2nU3gYvg==",
      "license": "MIT",
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/mime-types": {
      "version": "2.1.35",
      "resolved": "https://registry.npmjs.org/mime-types/-/mime-types-2.1.35.tgz",
      "integrity": "sha512-ZDY+bPm5zTTF+YpCrAU9nK0UgICYPT0QtT1NZWFv4s++TNkcgVaT0g6+4R2uI4MjQjzysHB1zxuWL50hzaeXiw==",
      "license": "MIT",
      "dependencies": {
        "mime-db": "1.52.0"
      },
      "engines": {
        "node": ">= 0.6"
      }
    },
    "node_modules/miniflare": {
      "version": "5.20261210.1",
      "resolved": "https://registry.npmjs.org/miniflare/-/miniflare-5.20261210.1.tgz",
      "integrity": "sha512-99I5jhJJ+bUEbyVu/oZDpn3nPygYVetOg7HzWEqIKDQn2lC5wvJ7oAxSMl0IoZ1Yk4ELrCa2PXDtsAm/GGR8NQ==",
      "license": "MIT",
      "dependencies": {
        "@cloudflare/workers-types": "5.20261210.1",
        "@cspotcode/source-map-support": "0.8.1",
        "@types/ws": "8.5.10",
        "sharp": "0.35.5",
        "undici": "8.13.1",
        "workerd": "1.20261210.1",
        "ws": "8.23.1",
        "youch": "4.1.0-beta.10",
        "zod": "4.6.6"
      },
      "engines": {
        "node": ">=22.19.0"
      },
      "peerDependencies": {
        "kerberos": "^2.0.0"
      },
      "peerDependenciesMeta": {
        "kerberos": {
          "optional": true
        }
      }
    },
    "node_modules/ms": {
      "version": "2.1.3",
      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
      "license": "MIT"
    },
    "node_modules/node-domexception": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/node-domexception/-/node-domexception-1.0.0.tgz",
      "integrity": "sha512-/jKZoMpw0F8GRwl4/eLROPA3cfcXtLApP0QzLmUT/HuPCZWyB7IY9ZrMeKw2O/nFIqPQB3PVM9aYm0F312AXDQ==",
      "deprecated": "Use your platform's native DOMException instead",
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/jimmywarting"
        },
        {
          "type": "github",
          "url": "https://paypal.me/jimmywarting"
        }
      ],
      "license": "MIT",
      "engines": {
        "node": ">=10.5.0"
      }
    },
    "node_modules/node-fetch": {
      "version": "2.7.0",
      "resolved": "https://registry.npmjs.org/node-fetch/-/node-fetch-2.7.0.tgz",
      "integrity": "sha512-c4FRfUm/dbcWZ7U+1Wq0AwCyFL+3nt2bEw05wfxSz+DWpWsitgmSgYmy2dQdWyKC1694ELPqMs/YzUSNozLt8A==",
      "license": "MIT",
      "dependencies": {
        "whatwg-url": "^5.0.0"
      },
      "engines": {
        "node": "4.x || >=6.0.0"
      },
      "peerDependencies": {
        "encoding": "^0.1.0"
      },
      "peerDependenciesMeta": {
        "encoding": {
          "optional": true
        }
      }
    },
    "node_modules/path-to-regexp": {
      "version": "6.3.0",
      "resolved": "https://registry.npmjs.org/path-to-regexp/-/path-to-regexp-6.3.0.tgz",
      "integrity": "sha512-Yhpw4T9C6hPpgPeA28us07OJeqZ5EzQTkbfwuhsUg0c237RomFoETJgmp2sa3F/41gfLE6G5cqcYwznmeEeOlQ==",
      "license": "MIT"
    },
    "node_modules/pathe": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/pathe/-/pathe-2.0.3.tgz",
      "integrity": "sha512-WUjGcAqP1gQacoQe+OBJsFA7Ld4DyXuUIjZ5cc75cLHvJ7dtNsTugphxIADwspS+AraAUePCKrSVtPLFj/F88w==",
      "license": "MIT"
    },
    "node_modules/semver": {
      "version": "7.8.6",
      "resolved": "https://registry.npmjs.org/semver/-/semver-7.8.6.tgz",
      "integrity": "sha512-9lpSSU4Mly3mrtruwLs1eLK6+gzbzqeBFwRNjIjE+9LuDpWdYctrQlQ3ej1Ilgi7gknpsTRnPoLP8DpCHqHIJw==",
      "license": "ISC",
      "bin": {
        "semver": "bin/semver.js"
      },
      "engines": {
        "node": ">=10"
      }
    },
    "node_modules/sharp": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/sharp/-/sharp-0.35.5.tgz",
      "integrity": "sha512-Ywn4OnzGukp7CDMrp08RQ50YKmuwG47brZgIVPTvBaaAfQlRlygrRqSrxdCiL9M+LlzLBiJ68IR1QqvzHyjC7g==",
      "license": "Apache-2.0",
      "dependencies": {
        "@img/colour": "^1.1.0",
        "detect-libc": "^2.1.2",
        "semver": "^7.8.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-darwin-arm64": "0.35.5",
        "@img/sharp-darwin-x64": "0.35.5",
        "@img/sharp-freebsd-wasm32": "0.35.5",
        "@img/sharp-libvips-darwin-arm64": "1.3.4",
        "@img/sharp-libvips-darwin-x64": "1.3.4",
        "@img/sharp-libvips-linux-arm": "1.3.4",
        "@img/sharp-libvips-linux-arm64": "1.3.4",
        "@img/sharp-libvips-linux-ppc64": "1.3.4",
        "@img/sharp-libvips-linux-riscv64": "1.3.4",
        "@img/sharp-libvips-linux-s390x": "1.3.4",
        "@img/sharp-libvips-linux-x64": "1.3.4",
        "@img/sharp-libvips-linuxmusl-arm64": "1.3.4",
        "@img/sharp-libvips-linuxmusl-x64": "1.3.4",
        "@img/sharp-linux-arm": "0.35.5",
        "@img/sharp-linux-arm64": "0.35.5",
        "@img/sharp-linux-ppc64": "0.35.5",
        "@img/sharp-linux-riscv64": "0.35.5",
        "@img/sharp-linux-s390x": "0.35.5",
        "@img/sharp-linux-x64": "0.35.5",
        "@img/sharp-linuxmusl-arm64": "0.35.5",
        "@img/sharp-linuxmusl-x64": "0.35.5",
        "@img/sharp-webcontainers-wasm32": "0.35.5",
        "@img/sharp-win32-arm64": "0.35.5",
        "@img/sharp-win32-ia32": "0.35.5",
        "@img/sharp-win32-x64": "0.35.5"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        }
      }
    },
    "node_modules/supports-color": {
      "version": "10.2.2",
      "resolved": "https://registry.npmjs.org/supports-color/-/supports-color-10.2.2.tgz",
      "integrity": "sha512-SS+jx45GF1QjgEXQx4NJZV9ImqmO2NPz5FNsIHrsDjh2YsHnawpan7SNQ1o8NuhrbHZy9AZhIoCUiCeaW/C80g==",
      "license": "MIT",
      "engines": {
        "node": ">=18"
      },
      "funding": {
        "url": "https://github.com/chalk/supports-color?sponsor=1"
      }
    },
    "node_modules/tr46": {
      "version": "0.0.3",
      "resolved": "https://registry.npmjs.org/tr46/-/tr46-0.0.3.tgz",
      "integrity": "sha512-N3WMsuqV66lT30CrXNbEjx4GEwlow3v6rr4mCcv6prnfwhS01rkgyFdjPNBYd9br7LpXV1+Emh01fHnq2Gdgrw==",
      "license": "MIT"
    },
    "node_modules/tslib": {
      "version": "2.9.1",
      "resolved": "https://registry.npmjs.org/tslib/-/tslib-2.9.1.tgz",
      "integrity": "sha512-a4Ux9VKuIMHsOS7ENbEq6hK2ZGYIT27Rtl0E4eD9KqwxhKiQeMZE/9xb3IdYwWaSOyIBQLExhQgXDTYoiCxnWA==",
      "license": "0BSD",
      "optional": true
    },
    "node_modules/undici": {
      "version": "8.13.1",
      "resolved": "https://registry.npmjs.org/undici/-/undici-8.13.1.tgz",
      "integrity": "sha512-Kt7EaPjh0s93lJH/PmW3d5rhkcpUa6fS3jqZ7+YGxNd9L7Xy/i827xe4C2uhhq+pJebM4tQOl5AgHmW11G5Skg==",
      "license": "MIT",
      "engines": {
        "node": ">=22.19.0"
      }
    },
    "node_modules/undici-types": {
      "version": "5.26.5",
      "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-5.26.5.tgz",
      "integrity": "sha512-JlCMO+ehdEIKqlFxk6IfVoAUVmgz7cU7zD/h9XZ0qzeosSHmUJVOzSQvvYSYWXkFXC+IfLKSIffhv0sVZup6pA==",
      "license": "MIT"
    },
    "node_modules/unenv": {
      "version": "2.0.0-rc.24",
      "resolved": "https://registry.npmjs.org/unenv/-/unenv-2.0.0-rc.24.tgz",
      "integrity": "sha512-i7qRCmY42zmCwnYlh9H2SvLEypEFGye5iRmEMKjcGi7zk9UquigRjFtTLz0TYqr0ZGLZhaMHl/foy1bZR+Cwlw==",
      "license": "MIT",
      "dependencies": {
        "pathe": "^2.0.3"
      }
    },
    "node_modules/web-streams-polyfill": {
      "version": "4.0.0-beta.3",
      "resolved": "https://registry.npmjs.org/web-streams-polyfill/-/web-streams-polyfill-4.0.0-beta.3.tgz",
      "integrity": "sha512-QW95TCTaHmsYfHDybGMwO5IJIM93I/6vTRk+daHTWFPhwh+C8Cg7j7XyKrwrj8Ib6vYXe0ocYNrmzY4xAAN6ug==",
      "license": "MIT",
      "engines": {
        "node": ">= 14"
      }
    },
    "node_modules/webidl-conversions": {
      "version": "3.0.1",
      "resolved": "https://registry.npmjs.org/webidl-conversions/-/webidl-conversions-3.0.1.tgz",
      "integrity": "sha512-2JAn3z8AR6rjK8Sm8orRC0h/bcl/DqL7tRPdGZ4I1CjdF+EaMLmYxBHyXuKL849eucPFhvBoxMsflfOb8kxaeQ==",
      "license": "BSD-2-Clause"
    },
    "node_modules/whatwg-url": {
      "version": "5.0.0",
      "resolved": "https://registry.npmjs.org/whatwg-url/-/whatwg-url-5.0.0.tgz",
      "integrity": "sha512-saE57nupxk6v3HY35+jzBwYa0rKSy0XR8JSxZPwgLr7ys0IBzhGviA1/TUGJLmSVqs8pb9AnvICXEuOHLprYTw==",
      "license": "MIT",
      "dependencies": {
        "tr46": "~0.0.3",
        "webidl-conversions": "^3.0.0"
      }
    },
    "node_modules/workerd": {
      "version": "1.20261210.1",
      "resolved": "https://registry.npmjs.org/workerd/-/workerd-1.20261210.1.tgz",
      "integrity": "sha512-UC2x7nJDaaLp+gx4Ouw8+9Mqp5O+NXs9yYnn4oBqoP28I8tpBqgYt34eNH/D1SOqx3ivcUpxTe05Hoc3pvYQrA==",
      "hasInstallScript": true,
      "license": "Apache-2.0",
      "bin": {
        "workerd": "bin/workerd"
      },
      "engines": {
        "node": ">=16"
      },
      "optionalDependencies": {
        "@cloudflare/workerd-darwin-64": "1.20261210.1",
        "@cloudflare/workerd-darwin-arm64": "1.20261210.1",
        "@cloudflare/workerd-linux-64": "1.20261210.1",
        "@cloudflare/workerd-linux-arm64": "1.20261210.1",
        "@cloudflare/workerd-windows-64": "1.20261210.1"
      }
    },
    "node_modules/wrangler": {
      "version": "4.175.0",
      "resolved": "https://registry.npmjs.org/wrangler/-/wrangler-4.175.0.tgz",
      "integrity": "sha512-tUPQf16fLCQk/JtsgVz5PksgL3+5xTbHek/pxw/PgJ4zxWA2KCUdKDiEZKlwvOIP6FYgBx9Y/EtmzJSnjIkFkQ==",
      "license": "MIT OR Apache-2.0",
      "dependencies": {
        "@cloudflare/kv-asset-handler": "0.5.1",
        "@cloudflare/unenv-preset": "2.16.2",
        "@cloudflare/workers-types": "5.20261210.1",
        "@cloudflare/workers-utils": "0.66.0",
        "@cspotcode/source-map-support": "0.8.1",
        "@types/yargs": "17.0.24",
        "cloudflare": "5.2.0",
        "devtools-protocol": "0.0.1182435",
        "esbuild": "0.28.2",
        "miniflare": "5.20261210.1",
        "path-to-regexp": "6.3.0",
        "undici": "8.13.1",
        "unenv": "2.0.0-rc.24",
        "workerd": "1.20261210.1"
      },
      "bin": {
        "cf-wrangler": "bin/cf-wrangler.js",
        "wrangler": "bin/wrangler.js",
        "wrangler2": "bin/wrangler.js"
      },
      "engines": {
        "node": ">=22.19.0"
      },
      "optionalDependencies": {
        "fsevents": "2.3.3"
      }
    },
    "node_modules/ws": {
      "version": "8.23.1",
      "resolved": "https://registry.npmjs.org/ws/-/ws-8.23.1.tgz",
      "integrity": "sha512-1rzWDSN0NOi3tpwgHsQExjWRoKUGtjCkJ2gZRaaRtzhYLboMytOI9pj9PU7yCgY37auqdd4OyLofZDbkeuZmPA==",
      "license": "MIT",
      "engines": {
        "node": ">=10.0.0"
      },
      "peerDependencies": {
        "bufferutil": "^4.0.1",
        "utf-8-validate": ">=5.0.2"
      },
      "peerDependenciesMeta": {
        "bufferutil": {
          "optional": true
        },
        "utf-8-validate": {
          "optional": true
        }
      }
    },
    "node_modules/youch": {
      "version": "4.1.0-beta.10",
      "resolved": "https://registry.npmjs.org/youch/-/youch-4.1.0-beta.10.tgz",
      "integrity": "sha512-rLfVLB4FgQneDr0dv1oddCVZmKjcJ6yX6mS4pU82Mq/Dt9a3cLZQ62pDBL4AUO+uVrCvtWz3ZFUL2HFAFJ/BXQ==",
      "license": "MIT",
      "dependencies": {
        "@poppinss/colors": "^4.1.5",
        "@poppinss/dumper": "^0.6.4",
        "@speed-highlight/core": "^1.2.7",
        "cookie": "^1.0.2",
        "youch-core": "^0.3.3"
      }
    },
    "node_modules/youch-core": {
      "version": "0.3.3",
      "resolved": "https://registry.npmjs.org/youch-core/-/youch-core-0.3.3.tgz",
      "integrity": "sha512-ho7XuGjLaJ2hWHoK8yFnsUGy2Y5uDpqSTq1FkHLK4/oqKtyUU1AFbOOxY4IpC9f0fTLjwYbslUz0Po5BpD1wrA==",
      "license": "MIT",
      "dependencies": {
        "@poppinss/exception": "^1.2.2",
        "error-stack-parser-es": "^1.0.5"
      }
    },
    "node_modules/zod": {
      "version": "4.6.6",
      "resolved": "https://registry.npmjs.org/zod/-/zod-4.6.6.tgz",
      "integrity": "sha512-4UmzQUF5fxvfcYHlbjBmejU+w+hbDnWFx4aS8kBx7nPBHcO2SqPbpAG8snbdg+Xse4pRefR98hgjFgIMCI/UhA==",
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/colinhacks"
      }
    }
  }
}
````

### npm-audit.json

SHA-256 `33f0feb8b276a0d960e217c1c42a17d6e06eaee97d97792d13ed3d5a0c38f0c5`, 362 bytes.

````json
{
  "auditReportVersion": 2,
  "vulnerabilities": {},
  "metadata": {
    "vulnerabilities": {
      "info": 0,
      "low": 0,
      "moderate": 0,
      "high": 0,
      "critical": 0,
      "total": 0
    },
    "dependencies": {
      "prod": 77,
      "dev": 0,
      "optional": 60,
      "peer": 0,
      "peerOptional": 0,
      "total": 136
    }
  }
}
````

### pages.sh

SHA-256 `200c735362a0415d207dd1c89b8d3fd1b89dc2da7e6d8dfc38783249dd090f06`, 3,778 bytes.

````bash
#!/usr/bin/env bash
set -euo pipefail
export WRANGLER_SEND_METRICS=false
tool_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
wrangler="$tool_dir/node_modules/.bin/wrangler"
verify="$tool_dir/verify.mjs"
expected_lock=2f62a0ea5c1daa5ea7dbd28f516f907f5caa79adaa78ed83880a3fe39f6b9fe5

check_project_names() {
  [[ "${APP_PROJECT:-}" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ &&
     "${RUNNER_PROJECT:-}" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ &&
     "$APP_PROJECT" != "$RUNNER_PROJECT" ]] || {
    echo 'Set two distinct Pages project names.' >&2
    exit 2
  }
}
check_cli() {
  test -x "$wrangler"
  test "$(node -e 'console.log(require("node:crypto").createHash("sha256").update(require("node:fs").readFileSync(process.argv[1])).digest("hex"))' "$tool_dir/package-lock.json")" = "$expected_lock"
  node -e 'if(require(process.argv[1]).version!=="4.175.0")process.exit(1)' "$tool_dir/node_modules/wrangler/package.json"
}
check_expected_release() {
  local metadata
  metadata=$(node "$verify" inspect "$1" "$2")
  node -e '
    const a = require("node:assert/strict");
    const {revision,tree,origins}=JSON.parse(process.argv[1]);
    a.equal(revision,process.argv[2],"Approved revision mismatch");
    a.equal(tree,process.argv[3],"Approved tree mismatch");
    a.equal(origins.app,process.argv[4],"App origin mismatch");
    a.equal(origins.runner,process.argv[5] || null,"Runner origin mismatch");
  ' "$metadata" "$3" "$4" "$APP_ORIGIN" "$5"
}
upload() {
  "$wrangler" pages deploy "$1" --project-name "$2" --branch production
}
recover() {
  upload "$RECOVERY/app" "$APP_PROJECT"
  node "$verify" app "$RECOVERY" "$RECOVERY_MANIFEST_SHA"
}
deploy_pair() {
  upload "$1/runner" "$RUNNER_PROJECT"
  node "$verify" runner "$1" "$2"
  upload "$1/app" "$APP_PROJECT"
  node "$verify" pair "$1" "$2"
}
case "${1:-}" in
  create)
    test "${TMC_PROJECT_CREATION_APPROVAL:-}" = 'owner-approved-create-two-free-projects'
    check_project_names
    check_cli
    "$wrangler" pages project create "$APP_PROJECT" --production-branch production
    "$wrangler" pages project create "$RUNNER_PROJECT" --production-branch production
    "$wrangler" pages project list
    ;;
  first-release|update-release|recover|restore-previous)
    test "${TMC_DEPLOYMENT_APPROVAL:-}" = 'owner-approved-production-upload'
    check_project_names
    : "${APP_ORIGIN:?Set actual app production origin}"
    : "${RUNNER_ORIGIN:?Set actual runner production origin}"
    [[ "$APP_ORIGIN" =~ ^https://[a-z0-9-]+\.pages\.dev$ && "$RUNNER_ORIGIN" =~ ^https://[a-z0-9-]+\.pages\.dev$ && "$APP_ORIGIN" != "$RUNNER_ORIGIN" ]]
    : "${RELEASE_SHA:?Set the approved active revision}"
    : "${RELEASE_TREE:?Set the approved active tree}"
    : "${RECOVERY:?Set the verified recovery package directory}"
    : "${RECOVERY_MANIFEST_SHA:?Set independently verified recovery manifest digest}"
    check_cli
    check_expected_release "$RECOVERY" "$RECOVERY_MANIFEST_SHA" "$RELEASE_SHA" "$RELEASE_TREE" ''
    case "$1" in
      recover) recover ;;
      restore-previous)
        check_expected_release "${PREVIOUS:?}" "${PREVIOUS_MANIFEST_SHA:?}" "${PREVIOUS_SHA:?}" "${PREVIOUS_TREE:?}" "$RUNNER_ORIGIN"
        recover
        deploy_pair "$PREVIOUS" "$PREVIOUS_MANIFEST_SHA"
        ;;
      *)
        check_expected_release "${ACTIVE:?}" "${ACTIVE_MANIFEST_SHA:?}" "$RELEASE_SHA" "$RELEASE_TREE" "$RUNNER_ORIGIN"
        if [[ "$1" = update-release ]]; then recover; fi
        deploy_pair "$ACTIVE" "$ACTIVE_MANIFEST_SHA"
        ;;
    esac
    "$wrangler" pages deployment list --project-name "$RUNNER_PROJECT"
    "$wrangler" pages deployment list --project-name "$APP_PROJECT"
    ;;
  *)
    echo "Usage: bash pages.sh create|first-release|update-release|recover|restore-previous" >&2
    exit 2
    ;;
esac
````

### stage-pair.sh

SHA-256 `1e28f3fc4dcc16b1c0691083a4569158eadc876477ba237412e9b85dbc3d3d03`, 1,452 bytes.

````bash
#!/usr/bin/env bash
set -euo pipefail
tool_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
: "${RELEASE_SHA:?Set the exact qualified source commit}"
: "${RELEASE_TREE:?Set the exact qualified source tree}"
: "${APP_ORIGIN:?Set the actual app production origin}"
: "${RUNNER_ORIGIN:?Set the actual runner production origin}"
: "${PAIR_DIR:?Choose a new private artefact directory}"
[[ "$APP_ORIGIN" =~ ^https://[a-z0-9-]+\.pages\.dev$ &&
   "$RUNNER_ORIGIN" =~ ^https://[a-z0-9-]+\.pages\.dev$ &&
   "$APP_ORIGIN" != "$RUNNER_ORIGIN" ]]
test "$(git rev-parse HEAD)" = "$RELEASE_SHA"
test "$(git rev-parse 'HEAD^{tree}')" = "$RELEASE_TREE"
test -z "$(git status --porcelain=v1 --untracked-files=no)"
test "$(node -v)" = "v$(cat .nvmrc)"
umask 077
mkdir -- "$PAIR_DIR"
for mode in configured recovery; do
  package="$PAIR_DIR/$mode"
  if [[ "$mode" = configured ]]; then
    node scripts/tmc-release/stage.mts "$package" "$APP_ORIGIN" "$RUNNER_ORIGIN"
  else
    node scripts/tmc-release/stage.mts "$package" "$APP_ORIGIN"
  fi
  manifest=$(node -e 'console.log(require("node:crypto").createHash("sha256").update(require("node:fs").readFileSync(process.argv[1])).digest("hex"))' "$package/release.json")
  node "$tool_dir/verify.mjs" inspect "$package" "$manifest"
  node scripts/tmc-release/archive.mts "$package" "$PAIR_DIR/$mode.tar.gz" > "$PAIR_DIR/$mode.archive.json"
  printf '%s\n' "$manifest" > "$PAIR_DIR/$mode.manifest.sha256"
done
````

### verify.mjs

SHA-256 `9f995b48b78856d692cce22c3c1c0dde0a96740989c7af4a907a3da8064150fe`, 7,994 bytes.

````js
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir, lstat} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pagesOrigin = /^https:\/\/[a-z0-9-]+\.pages\.dev$/;
const revision = /^[a-f\d]{40}$/;
const digest = /^[a-f\d]{64}$/;

export async function verifyLocal(directory, trustedDigest) {
  const root = resolve(directory);
  assert.match(trustedDigest, digest, 'Expected an independently recorded manifest SHA-256');
  const json = await readFile(join(root, 'release.json'));
  assert.equal(hash(json), trustedDigest, 'Unrecognised release manifest');
  const manifest = JSON.parse(json);
  const {origins, files} = manifest;
  assert.equal(manifest.schema, 1);
  assert.equal(manifest.mockAI, false);
  assert.match(manifest.revision, revision);
  assert.match(manifest.tree, revision);
  assert.equal(manifest.workbenchRevision, manifest.revision);
  assert.equal(manifest.workbenchTree, manifest.tree);
  assert.match(origins.app, pagesOrigin);
  if (origins.runner !== null) {
    assert.match(origins.runner, pagesOrigin);
    assert.notEqual(origins.app, origins.runner);
  }
  const expected = new Set(Object.keys(files));
  for (const side of ['app', 'runner']) {
    for (const name of ['_headers','index.html','404.html']) assert(files[side + '/' + name], side + '/' + name);
    assert((await lstat(join(root, side))).isDirectory(), 'Expected a real static root');
    assert([...expected].filter(name => name.startsWith(side + '/')).length <= 20_000);
    async function walk(relative) {
      for (const entry of await readdir(join(root, relative), {withFileTypes: true})) {
        const name = relative + '/' + entry.name;
        assert(!/(^|\/)(functions|_worker\.js|_routes\.json|_redirects)(\/|$)/.test(name), 'Forbidden dynamic route: ' + name);
        if (entry.isDirectory()) {
          await walk(name);
          continue;
        }
        assert(entry.isFile() && expected.delete(name), 'Unexpected entry: ' + name);
        assert(!/\.(key|pem|pfx|p12|map|log)$/i.test(name), 'Forbidden artefact: ' + name);
        const data = await readFile(join(root, name));
        assert(data.length < 25 * 1024 * 1024, 'Asset exceeds TMC ceiling: ' + name);
        assert.equal(data.length, files[name].bytes, name);
        assert.equal(hash(data), files[name].sha256, name);
      }
    }
    await walk(side);
  }
  assert.equal(expected.size, 0, 'Manifest has missing assets');
  return {root, manifest};
}

function policies(value) {
  return value.split(',').map(policy => policy.trim()).sort();
}

async function verifyHeaders(root, side, response, appOrigin) {
  const configured = await readFile(join(root, side, '_headers'), 'utf8');
  let rule;
  const expected = new Map();
  for (const line of configured.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) {
      rule = line.trim();
      continue;
    }
    if (rule !== '/*' && rule !== '/') continue;
    const colon = line.indexOf(':');
    const name = line.slice(0, colon).trim().toLowerCase();
    const val = line.slice(colon + 1).trim();
    expected.set(name, [...(expected.get(name) ?? []), val]);
  }
  for (const [name, values] of expected) {
    const actual = response.headers.get(name) ?? '';
    if (name === 'content-security-policy') assert.deepEqual(policies(actual), policies(values.join(',')), side + ' CSP');
    else assert.equal(actual.toLowerCase(), values.join(', ').toLowerCase(), side + ' ' + name);
  }
  const csp = response.headers.get('content-security-policy') ?? '';
  assert.match(csp, /require-trusted-types-for 'script'/);
  assert.match(csp, /'sha256-[\w+/=]+'/);
  assert.equal(response.headers.get('cross-origin-opener-policy'), 'same-origin');
  assert.equal(response.headers.get('cross-origin-embedder-policy'), 'require-corp');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(response.headers.get('cache-control') ?? '', /\bno-cache\b/);
  assert.equal(response.headers.get('cross-origin-resource-policy'), side === 'runner' ? 'cross-origin' : 'same-origin');
  if (side === 'runner') {
    assert.equal(response.headers.has('set-cookie'), false, 'Runner must be credential-free');
    assert.equal(response.headers.has('www-authenticate'), false);
    assert.match(csp, /connect-src 'none';/);
    assert.match(csp, /trusted-types bootstrap/);
    assert(csp.split(';').some(directive => directive.trim() === 'frame-ancestors ' + appOrigin));
  }
}

export async function verifyLive(release, side, request = fetch) {
  const {root, manifest} = release;
  const origin = manifest.origins[side];
  assert.match(origin, pagesOrigin, 'This root is not configured for public verification');
  function get(path) {
    return request(origin + path, {redirect: 'manual', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(30_000)});
  }
  async function verifyBytes(response, entry) {
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.length, manifest.files[entry].bytes, entry);
    assert.equal(hash(bytes), manifest.files[entry].sha256, entry);
  }
  const home = await get('/');
  assert.equal(home.status, 200, side + ' canonical root status');
  await verifyHeaders(root, side, home, manifest.origins.app);
  await verifyBytes(home, side + '/index.html');
  for (const suffix of ['js', 'wasm', 'whl']) {
    const response = await get('/_tmc_probe_missing_58acc5fd.' + suffix);
    assert.equal(response.status, 404, side + ' missing asset fallback');
    await verifyBytes(response, side + '/404.html');
  }
  let passed = 0;
  for (const entry of Object.keys(manifest.files)) {
    if (!entry.startsWith(side + '/')) continue;
    const name = entry.slice(side.length + 1);
    if (['_headers', 'index.html', '404.html'].includes(name)) continue;
    const path = '/' + name.split('/').map(encodeURIComponent).join('/');
    let response = await get(path);
    if (name.endsWith('.html') && response.status >= 300 && response.status < 400) {
      const canonical = path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path.slice(0, -5);
      const location = response.headers.get('location');
      assert(location, 'Missing canonical redirect target: ' + name);
      assert.equal(new URL(location, origin).href, origin + canonical, name);
      await response.body?.cancel();
      response = await get(canonical);
    }
    assert.equal(response.status, 200, entry);
    const mime = (response.headers.get('content-type') ?? '').split(';')[0].toLowerCase();
    if (/\.(m?js|cjs)$/.test(name)) assert(/^(text|application)\/(x-)?(java|ecma)script$/.test(mime), entry + ' JavaScript MIME: ' + mime);
    if (name.endsWith('.wasm')) assert.equal(mime, 'application/wasm', entry);
    if (name.endsWith('.whl')) assert(['application/octet-stream', 'application/zip', 'application/x-zip-compressed'].includes(mime), entry + ' wheel MIME: ' + mime);
    await verifyBytes(response, entry);
    passed++;
  }
  console.log(side + ': verified canonical document, headers, missing paths and ' + passed + ' asset responses');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [mode, directory, sha, ...extra] = process.argv.slice(2);
  assert(['inspect','app','runner','pair'].includes(mode) && directory && sha && !extra.length,
    'Usage: node verify.mjs inspect|app|runner|pair DIRECTORY TRUSTED_MANIFEST_SHA256');
  const release = await verifyLocal(directory, sha);
  if (mode === 'inspect') console.log(JSON.stringify({revision: release.manifest.revision, tree: release.manifest.tree, origins: release.manifest.origins}));
  if (mode === 'runner' || mode === 'pair') await verifyLive(release, 'runner');
  if (mode === 'app' || mode === 'pair') await verifyLive(release, 'app');
}
````

### verify.test.mjs

SHA-256 `a8532d1c56933583654936f3338be286683cd4ced1eddcec50994e311914b097`, 4,174 bytes.

````js
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {verifyLocal, verifyLive} from './verify.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('offline verification of both static roots and rejection of drift', async () => {
  const root = await mkdtemp(join(tmpdir(), 'tmc-pages-operator-test-'));
  try {
    const origins = {app: 'https://tmc-operator-app.pages.dev', runner: 'https://tmc-operator-runner.pages.dev'};
    const revision = 'a'.repeat(40);
    const tree = 'b'.repeat(40);
    const files = {};
    const routes = new Map();
    for (const side of ['app','runner']) {
      await mkdir(join(root,side));
      const headers = {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Cross-Origin-Resource-Policy': side === 'app' ? 'same-origin' : 'cross-origin',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache',
        'Content-Security-Policy': "default-src 'none'; script-src 'sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='; require-trusted-types-for 'script'; connect-src 'none'; trusted-types bootstrap; frame-ancestors " + origins.app
      };
      const text = '/*\n' + Object.entries(headers).map(([name,value]) => '  ' + name + ': ' + value).join('\n') + '\n';
      const bytesByName = {'index.html':'synthetic home', '404.html':'synthetic missing', '_headers':text, 'core.js':'// synthetic'};
      for (const [name, content] of Object.entries(bytesByName)) {
        files[side + '/' + name] = {bytes: Buffer.byteLength(content), sha256: hash(content)};
        await writeFile(join(root,side,name),content);
      }
      routes.set(origins[side] + '/', () => new Response(bytesByName['index.html'], {headers}));
      routes.set(origins[side] + '/core.js', () => new Response(bytesByName['core.js'], {headers:{'content-type':'text/javascript'}}));
      for (const ext of ['js','wasm','whl']) routes.set(origins[side] + '/_tmc_probe_missing_58acc5fd.' + ext,
        () => new Response(bytesByName['404.html'], {status:404}));
    }
    const bytes = JSON.stringify({schema:1, origins, files, revision, tree, workbenchRevision:revision, workbenchTree:tree, mockAI:false});
    await writeFile(join(root,'release.json'),bytes);
    await assert.rejects(verifyLocal(root,'0'.repeat(64)), /Unrecognised/);
    const release = await verifyLocal(root,hash(bytes));
    const request = async (url, options) => {
      assert.equal(options.credentials,'omit');
      assert.equal(options.redirect,'manual');
      assert(routes.has(url), url);
      return routes.get(url)();
    };
    await verifyLive(release,'runner',request);
    await verifyLive(release,'app',request);
    const runnerHome = routes.get(origins.runner + '/');
    routes.set(origins.runner + '/', () => {
      const response = runnerHome();
      response.headers.set('set-cookie', 'synthetic=1');
      return response;
    });
    await assert.rejects(verifyLive(release,'runner',request), /credential-free/);
    routes.set(origins.runner + '/', runnerHome);
    const missingAsset = origins.app + '/_tmc_probe_missing_58acc5fd.wasm';
    routes.set(missingAsset, () => new Response('synthetic home'));
    await assert.rejects(verifyLive(release,'app',request), /missing asset fallback/);
    routes.set(missingAsset, () => new Response('synthetic missing', {status:404}));
    routes.set(origins.app + '/core.js', () => new Response('// other text', {headers:{'content-type':'text/javascript'}}));
    await assert.rejects(verifyLive(release,'app',request), /app\/core.js/);
    routes.set(origins.app + '/core.js', () => new Response('// synthetic'));
    await assert.rejects(verifyLive(release,'app',request), /JavaScript MIME/);
    await writeFile(join(root,'app','core.js'),'tampered');
    await assert.rejects(verifyLocal(root,hash(bytes)), /app\/core.js/);
  } finally {
    await rm(root,{recursive:true,force:true});
  }
});
````
