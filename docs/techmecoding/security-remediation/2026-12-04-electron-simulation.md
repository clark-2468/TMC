# Copilot simulation Electron runtime

## What the warnings mean

Eight historical Dependabot findings apply to the Electron runtime used by the Copilot simulation workbench. They concern permission checks, cookies, extension tab information, off-screen frame handling and certificate trust. [The certificate advisory](https://github.com/advisories/GHSA-jr5w-w6x2-84p9) has the highest minimum fixed version on the Electron 42 line (42.11.16).

## What changed and why

The Copilot extension's development dependency now resolves to [Electron 42.11.18](https://github.com/electron/electron/releases/tag/v42.11.18), replacing the affected 42.10.0 while staying on the same major line. The public advisory database did not match the eight advisories to 42.11.18. The actual TMC desktop build has a distinct Electron version, 43.8.10, and the eight findings did not match that version either. The desktop pin and its checksum file are unchanged.

Related advisories: [HID and USB](https://github.com/advisories/GHSA-fw47-9c62-h3vw), [external links](https://github.com/advisories/GHSA-997q-gvvc-jwmx), [off-screen rendering](https://github.com/advisories/GHSA-h3v5-h239-pg29), [frame subscription](https://github.com/advisories/GHSA-3qxv-5xgr-q7w9), [extension tabs](https://github.com/advisories/GHSA-98mx-cjp9-gchm), [pointer lock](https://github.com/advisories/GHSA-x562-297c-g43g) and [SameSite](https://github.com/advisories/GHSA-2p8c-gr87-2676).

## Verification and status

- Frozen pnpm 12.16.0 and supply-chain verification passed across 56 workspace projects.
- The upstream Linux x64 release archive matched its published SHA-256 and the extracted executable reported Electron 42.11.18 in Node mode.
- Eight existing runtime-selection tests passed. These use platform fixtures and are not equivalent to running on Windows or macOS.
- The graphical Copilot simulation workbench was not launched. No live models were called. Review as a draft pending the normal simulator check, and wait for the default-branch rescan before counting the eight alerts as fixed.
