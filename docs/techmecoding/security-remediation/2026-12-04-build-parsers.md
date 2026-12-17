# Query, XML and test serialisation dependencies · 4 December 2026

Companion to the [TMC security remediation log](https://github.com/clark-2468/TMC/blob/c38999853e837c7948c3533e621fc9d6242d1f53/docs/techmecoding/security-remediation-log.md).

| Warning | Change and reason | Verification |
| --- | --- | --- |
| `qs` (2 baseline reports): [certain malformed arrays can cause an uncaught serialisation error](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw). | Re-resolve Express (workspace) and typed-rest-client (build) from 6.16.0 to the already-used 6.17.1. Both parent ranges already allow this. | Normal array query parameters round-tripped through the real typed-rest-client and Express on loopback. |
| `fast-xml-parser` (2 baseline reports): [XML parsing may take disproportionately long on some input](https://github.com/advisories/GHSA-474x-hrwr-fgx4). A [separate validator advisory](https://github.com/advisories/GHSA-7cfw-w2rf-f3jc) was also checked but is not added to the baseline count. | Update the parser under the two Azure XML adapter versions to 5.12.1, within their declared 5.x ranges. Resolve only its dependency subtree with the seven-day policy intact. | XML validation, parsing and ordinary Azure XML round-trips passed through both adapter versions with the selected dependency graph. |
| `serialize-javascript` (1 baseline report): [function serialisation did not fully escape HTML markup](https://github.com/advisories/GHSA-m5mm-p8h7-m29v). | Update the remaining 7.0.5 resolution under the existing workspace override to the already-used 7.1.4. No new override or package-age exception. | The Mocha runner passed two normal compatibility checks, including serialisation of an ordinary object and function. |

Frozen lockfile and supply-chain checks passed with pnpm 12.16.0 in the workspace (56 projects) and build root (three projects), with lifecycle scripts disabled. Full application packaging was not run locally. These five baseline findings are not counted as Fixed until GitHub confirms closure on `main`.
