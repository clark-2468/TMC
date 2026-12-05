# Anthropic SDK local memory permissions

## What the warning means

[GHSA-p7fg-763f-g4gf](https://github.com/advisories/GHSA-p7fg-763f-g4gf) reports that affected releases of the TypeScript SDK used overly broad default permissions when writing local memory files. The concern is local data isolation on shared systems. This finding does not establish that TMC uses the affected helper or that anyone accessed a memory file.

## What changed and why

Bump `@anthropic-ai/sdk` from 0.82.0 to 0.93.0 in the root, Copilot extension and Copilot chat library. The root lockfile also updates the existing Claude Agent SDK peer resolution: its manifest requires at least 0.93.0, whereas the previous workspace resolution was 0.82.0. The permission fix begins in 0.91.1; 0.93.0 is the smallest release that also satisfies the Agent SDK's peer requirement. The separately packaged Claude Agent SDK already resolves to 0.104.1 and is unchanged. No dependency policy, product defaults or network endpoints changed.

## Verification and status

- pnpm 12.16.0 verified the frozen workspace lockfile and supply-chain policies across all 56 projects.
- Three existing Copilot test files passed (119 tests): message conversion, Anthropic provider and Messages API processing.
- Offline SDK smoke checks passed under Node 24 for both locked Zod installations: loading the SDK, listing fixture models, streaming a fixture response through a mock fetch and accepting the SDK's documented Zod v4 schema import. The SDK resource types referenced by TMC also passed a strict import check. No requests went to an AI provider.
- Windows packaging and live integrations were not tested. This change targets four historical Dependabot findings; check the default-branch alerts after merging before marking them fixed.
