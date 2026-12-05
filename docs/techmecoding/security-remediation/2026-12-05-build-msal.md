# MSAL Node in the build workspace

An origin-validation error in MSAL Node's authorisation-code flow can disclose request parameters. Microsoft identifies 7.1.0 as the first patched release. The build publishing helper uses a client assertion and the client-credentials flow. The presence of the affected dependency alone does not establish exposure through that helper. [Security advisory](https://github.com/advisories/GHSA-xcx6-jx8p-x3h5)

The build manifest pins MSAL Node 7.2.1 and Azure Identity 4.14.1. Updating both removes the old direct resolution and the indirect copy previously selected by Azure Identity 4.13.1. The generated build lock resolves both paths to MSAL Node 7.2.1.

## Verification

- pnpm 12.16.0 regenerated the build lock and accepted a subsequent frozen, lockfile-only install with lifecycle scripts disabled. Supply-chain verification covered 499 entries across the three build workspace projects with the configured seven-day minimum release age.
- Under Node 24, the actual token helper from `getPublishAuthTokens.ts` ran against a mocked MSAL client. Tests checked the client and authority configuration, the client assertion, the requested Cosmos and Blob scopes, the returned token and timestamps, and rejection of an empty SDK result.
- Live Azure authentication, the publishing pipeline, desktop authentication and Windows broker integration were outside this validation. The mock exercises the helper’s SDK contract. GitHub alert closure requires confirmation after the default branch is rescanned.
