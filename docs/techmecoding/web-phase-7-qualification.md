# Phase 7 release qualification

The release qualification workflow builds one explicitly chosen `web-migration` revision on two independent Ubuntu 24.04 GitHub-hosted runners. Each runner uses frozen dependency graphs, the source revision's Node, pnpm and Playwright pins, and commit-pinned actions. The comparison records the runner image and fails if the two image versions or pinned tool identities differ. The hosted image label is maintained by GitHub and can change between runs.

Each build checks types, lint, build regressions and production dependency audit metadata. It builds the minified workbench, verifies the staged files, runs packaged Chromium on loopback HTTPS, exercises provider-free recovery and opt-in mocks, and creates deterministic archives. The comparison checks the exact manifests, staged inventories and archive SHA-256 digests. It reads and compares the archive bytes directly when package retention is enabled on a private run.

## Public PR verification

The workflow PR builds its integrated base revision and retains test evidence and fingerprints for one day. Downloadable archives require a separate private workflow run. A successful public comparison does not clear the direct byte-comparison or private artefact gates.

## Private release and recovery packages

Use an owner-approved **private** GitHub repository with GitHub Actions enabled, authorised downloaders, sufficient included runner minutes and sufficient artefact storage. Review those allowances first. A run uses two standard Linux build jobs with a 60-minute timeout each and one comparison job with a 15-minute timeout. Allow room for both replicas' configured and recovery archives plus evidence. No paid runners or storage are assumed. If an existing private repository or its free quota is unavailable, stop before dispatch.

Put this caller on the private repository's default branch after approval. Replace `QUALIFICATION_WORKFLOW_COMMIT` with the full reviewed and merged commit containing the workflow. This creates a manual Actions entry in the private repository.

```yaml
name: TMC private qualification
on:
  workflow_dispatch:
    inputs:
      source_commit:
        description: Approved full source commit
        type: string
        required: true
      source_tree:
        description: Approved full source tree
        type: string
        required: true
      app_origin:
        description: Assigned HTTPS application pages.dev origin, or empty for rehearsal
        type: string
      runner_origin:
        description: Assigned HTTPS runner pages.dev origin, or empty for rehearsal
        type: string

permissions:
  contents: read

jobs:
  qualify:
    uses: clark-2468/TMC/.github/workflows/tmc-web-qualification.yml@QUALIFICATION_WORKFLOW_COMMIT
    with:
      source_commit: ${{ inputs.source_commit }}
      source_tree: ${{ inputs.source_tree }}
      app_origin: ${{ inputs.app_origin }}
      runner_origin: ${{ inputs.runner_origin }}
      retain_packages: true
```

1. Supply the full approved source commit and tree from the integration record. Both jobs check the exact checkout and require the commit to be on `web-migration`.
2. Leave both origins empty to build rehearsal packages. Supply both assigned production origins only after the owner has separately approved project creation and supplied the hostnames. The origin inputs accept distinct single-label HTTPS production `pages.dev` hostnames. The browser tests still use loopback HTTPS. The production packages need the separately approved live validation.
3. Wait for both builds and **Compare independent builds** to pass. A failed or partial run does not qualify any archives. If retrying, rerun all jobs so both replicas and comparison use the same attempt.
4. In the private run's **Artifacts** section, download either replica's `qualification-private-packages` artefact and its matching evidence. Extract the workflow artefact ZIP locally and check `sha256sum -c archive.sha256` against the two `.tar.gz` files. Keep the verified pair together with its manifest, approved source identity and recorded digests. Both replicas expire after one day.
5. Use `configured.tar.gz` for the approved two-site hosting procedure. The matched `recovery.tar.gz` has the same application origin and disables the separate runner. Validate the package roots and existing Pages operator runbook before any separately approved rehearsal. Live header and origin checks and rollback rehearsal follow that approval.

The workflow performs no release publication, deployment or Cloudflare API calls. Passing build and byte checks records reproducibility. Redistribution clearance, advisory mitigation and compatibility, live security and recovery validation remain separate release gates.
