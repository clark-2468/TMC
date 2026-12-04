# CSV, certificate test and IP parsing dependencies · 4 December 2026

Companion to the [TMC security remediation log](https://github.com/clark-2468/TMC/blob/c38999853e837c7948c3533e621fc9d6242d1f53/docs/techmecoding/security-remediation-log.md).

| Baseline warning | Change and reason | Verification |
| --- | --- | --- |
| `csv-parse` (2): [CSV headers could cause unsafe object property replacement](https://github.com/advisories/GHSA-8cw4-87c7-c6xx). | Move the Copilot tooling dependency from 6.2.1 to 7.0.2; the advisory does not list a patched 6.x. Use the named export in the alternative-action script, matching the v7 declaration and the existing test's namespace import. | Parsed a normal UTF-8 BOM CSV with quoted JSON using the script's column and escaping options. |
| `node-forge` (1): [incorrect handling of multi-prime RSA keys](https://github.com/advisories/GHSA-w73w-hhm4-q25p). | Advance the existing 1.x override to 1.4.4 for the proxy certificate test dependency. No new global override. | Generated an ordinary synthetic test certificate, round-tripped PEM and verified the signature. |
| `ip-address` (1): [some IPv6 scope identifiers take disproportionate CPU time to parse](https://github.com/advisories/GHSA-rxp7-6hxx-x8q5). | Re-resolve the workspace's rate limiter and SOCKS consumers to 10.7.4, already used by the remote lockfile and accepted by both parent ranges. The standalone Claude lock is already newer. | Both consumers resolve the patched library; ordinary scoped and canonical IPv6 addresses parsed successfully. |

Pinned pnpm 12.16.0 accepted the frozen workspace lockfile and supply-chain policies. No package-age exceptions were introduced. Full Copilot pipelines, proxy integration and desktop builds were not run locally. Do not count these four reports as Fixed before confirmation on `main`.
