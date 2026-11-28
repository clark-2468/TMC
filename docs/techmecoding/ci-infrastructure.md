# TMC GitHub Actions infrastructure

## Runner inventory

| Runner | Architecture | Standard public repository capacity | Workloads |
| --- | --- | --- | --- |
| `ubuntu-24.04` | x64 | 4 vCPU, 16 GB RAM, 14 GB published SSD allocation | Change detection, fixture builds, CodeQL, Linux tests and cache preparation |
| `windows-2025` | x64 | 4 vCPU, 16 GB RAM, 14 GB published SSD allocation | Windows tests, WSL, cache preparation and existing portable/release builds |
| `macos-15` | ARM64 | 3 M1 cores, 7 GB RAM, 14 GB published SSD allocation | macOS test workflow and existing Apple Silicon builds |
| `macos-15-intel` | x64 | 4 vCPU, 14 GB RAM, 14 GB published SSD allocation | Existing Intel release build |

These are GitHub's standard public-runner specifications. Actual free workspace space depends on the runner image and installed tools. Private-repository Linux and Windows standard capacity is lower. Fixture jobs log measured CPU, memory and disk. Former 8-core pools had more headroom. A checkout can succeed while a full product build still hits disk or memory limits. WSL provisioning on hosted Windows can also stall. The WSL smoke job has a 60-minute limit and remains part of the inherited test gate. Re-test it on a Windows-enabled merge group or release-branch PR.

## Repository-wide review

- Replaced Microsoft Linux, Windows and macOS pools across the inherited workflows, including both Windows 1ES jobs. Kept x64 and ARM64 where the existing build architecture calls for them. The TMC platform packaging and release workflows already use standard hosted labels.
- GitHub's pnpm caches and workspace-image jobs serve different consumers. Changed the cache warmer from the upstream-only `VSCODE_OSS` secret to the repository token and added manual dispatch. Product tests still have their original cache fallback. Fixture jobs use a clean checkout and frozen dependencies, preserving the Chromium test, render, baseline and aggregate gates.
- The external screenshot service and its OIDC exchange are optional for TMC, controlled by the repository variable `TMC_ENABLE_UPSTREAM_SCREENSHOT_SERVICE`. Leave it unset unless the service operator has explicitly configured TMC. GitHub artifacts and local screenshot baseline enforcement are independent of the service.
- Default and advanced CodeQL runs were duplicating analysis, and GitHub rejected the advanced result uploads. The transition described in [CodeQL coverage and migration](codeql.md) retains the repository's CodeQL jobs. The workflow also covers merge groups on main. PR commits cancel superseded analysis. Runs on main continue without cancellation so they can establish a base. The product and fixture PR workflows cancel superseded work. Cache and workspace-image producers allow the current run to finish so useful caches are retained.
- Merge-queue ruleset definitions are inherited from upstream. The existing Rulesets workflow checks the live repository, and a missing or different ruleset needs an administrator's review. Do not blindly apply Microsoft's JSON or remove required checks. Preserve the PR Gate and Screenshots & Tests names. Review whether any live rules name old default-setup checks during the CodeQL transition.
- Scheduled workspace-image and pnpm warming jobs can both prepare overlapping dependencies, but disk images also include Electron and browsers and support faster product test setup. Measure their artifact and cache utilisation before reducing schedules. The CSS cascade scan is a separate regression diagnostic. The public upstream repositories referenced by dependency acquisition and smoke-test fixtures remain legitimate build dependencies.

## Costs

Standard hosted runners are free for public repositories under GitHub's current Actions pricing. TMC's direct compute cost is therefore expected to be zero for these runner labels while it remains public. Artifacts and caches consume storage and quotas. Retain only the history needed for testing and release review. If TMC becomes private or opts into larger runners, check its included allowance and current rates. Estimate billable usage by summing minutes per matrix job by platform, including retries and the daily producer jobs. A runner waiting for capacity has not yet started executing. [Runner specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## After approval

After PR #5 is merged and CodeQL uploads succeed, update each of PRs #1–#4 from main without force-pushing, then let its tests and scans run on the new merge base. Check that the branch remains focused on its security fix and inspect its latest PR Gate, Screenshots & Tests and CodeQL results. Merge each security PR only after separate approval.
