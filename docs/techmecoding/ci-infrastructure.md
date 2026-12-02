# TMC GitHub Actions infrastructure

## Runner inventory

| Runner | Architecture | Standard public repository capacity | Workloads |
| --- | --- | --- | --- |
| `ubuntu-24.04` | x64 | 4 vCPU, 16 GB RAM, 14 GB published SSD allocation | Change detection, fixture builds, CodeQL, Linux tests and cache preparation |
| `windows-2025` | x64 | 4 vCPU, 16 GB RAM, 14 GB published SSD allocation | Windows tests, WSL, cache preparation and existing portable/release builds |
| `macos-15` | ARM64 | 3 M1 cores, 7 GB RAM, 14 GB published SSD allocation | macOS test workflow and existing Apple Silicon builds |
| `macos-15-intel` | x64 | 4 vCPU, 14 GB RAM, 14 GB published SSD allocation | Existing Intel release build |

These are GitHub's standard public-runner specifications. Actual free workspace space depends on the runner image and installed tools. Private-repository Linux and Windows standard capacity is lower. Fixture jobs log measured CPU, memory and disk. Former 8-core pools had more headroom. Compile & Hygiene runs its independent build and type checks sequentially to reduce peak memory use. Linux and Windows test artifacts include available XML reports. WSL provisioning on hosted Windows can also stall. The WSL smoke job has a 60-minute limit and remains part of the test gate alongside the three Windows Electron smoke shards.

## Repository-wide review

- Replaced Microsoft Linux, Windows and macOS pools across the inherited workflows, including both Windows 1ES jobs. Kept x64 and ARM64 where the existing build architecture calls for them. The TMC platform packaging and release workflows already use standard hosted labels.
- GitHub's pnpm caches and workspace-image jobs serve different consumers. Changed the cache warmer from the upstream-only `VSCODE_OSS` secret to the repository token and added manual dispatch. Product tests still have their original cache fallback. Fixture jobs use a clean checkout and frozen dependencies, preserving the Chromium test, render, baseline and aggregate gates.
- The external screenshot service and its OIDC exchange are optional for TMC, controlled by the repository variable `TMC_ENABLE_UPSTREAM_SCREENSHOT_SERVICE`. Leave it unset unless the service operator has explicitly configured TMC. GitHub artifacts and local screenshot baseline enforcement are independent of the service.
- Default and advanced CodeQL runs were duplicating analysis, and GitHub rejected the advanced result uploads. The transition described in [CodeQL coverage and migration](codeql.md) retains the repository's CodeQL jobs. The workflow also covers merge groups on main. PR commits cancel superseded analysis. Runs on main continue without cancellation so they can establish a base. The product and fixture PR workflows cancel superseded work. Cache and workspace-image producers allow the current run to finish so useful caches are retained.
- Windows and WebKit checks run on PRs when affected. Set the repository Actions variable `TMC_USE_MERGE_QUEUE` to `true` only after configuring a merge queue on `main` that runs these checks. The variable then defers those checks for PRs into `main`. Release branch PRs still run them directly. The inherited Rulesets workflow checks the live repository. Review any divergence from its definitions and any references to old default-setup checks before changing repository rules.
- Scheduled workspace-image and pnpm warming jobs can both prepare overlapping dependencies, but disk images also include Electron and browsers and support faster product test setup. Measure their artifact and cache utilisation before reducing schedules. The CSS cascade scan is a separate regression diagnostic. The public upstream repositories referenced by dependency acquisition and smoke-test fixtures remain legitimate build dependencies.

## Costs

Standard hosted runners are free for public repositories under GitHub's current Actions pricing. TMC's direct compute cost is therefore expected to be zero for these runner labels while it remains public. Artifacts and caches consume storage and quotas. Retain only the history needed for testing and release review. If TMC becomes private or opts into larger runners, check its included allowance and current rates. Estimate billable usage by summing minutes per matrix job by platform, including retries and the daily producer jobs. A runner waiting for capacity has not yet started executing. [Runner specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## After approval

After PR #5 is merged and CodeQL uploads succeed, update each of PRs #1–#4 from main without force-pushing, then let its tests and scans run on the new merge base. Check that the branch remains focused on its security fix and inspect its latest PR Gate, Screenshots & Tests and CodeQL results. Merge each security PR only after separate approval.

## Validation evidence

- All workflow definitions passed actionlint after expanding YAML aliases for the local linter. The Detect Changes action also passed a local PR-context check for selecting the relevant downstream test suites. Validate the GitHub job and full downstream gate on the first PR or merge group that runs the repaired Code OSS workflow.
- The hosted [fixture rehearsal](https://github.com/clark-2468/TMC/actions/runs/46192940861) ran from a cold checkout. Screenshots rendered, matched the baseline and uploaded successfully. The Linux job reported x86_64, four CPUs, 15 GiB visible RAM and 88 GB free on the workspace filesystem at startup. The repair-branch trigger used for this rehearsal was temporary. The workflow now has a manual dispatch entry.
- [Copilot Setup Steps](https://github.com/clark-2468/TMC/actions/runs/46192760117) passed on the hosted Linux runner, including the root and remote installs.
- [Advanced CodeQL](https://github.com/clark-2468/TMC/actions/runs/46191793308) reached SARIF processing on Actions, C#, Python and Rust. GitHub rejected those uploads while default setup was enabled. JavaScript/TypeScript in that run was cancelled. The owner subsequently switched to advanced setup.
- The existing [native v1.0.0 build](https://github.com/clark-2468/TMC/actions/runs/46161005200) passed on all four release targets. This PR leaves those workflows intact. The hosted-runner migration of the inherited Windows WSL, macOS reusable tests and workspace-image producer still needs execution on its applicable triggers. The macOS reusable product-test workflow already had no active caller in the PR workflow. Native macOS build and release jobs run separately.

After the switch to advanced setup, GitHub [accepted SARIF uploads from all five CodeQL jobs](https://github.com/clark-2468/TMC/actions/runs/46193787229/attempts/2). The [hosted fixture rehearsal](https://github.com/clark-2468/TMC/actions/runs/46192940861) passed all 98 Playwright tests, the screenshot baseline check and the aggregate gate.
