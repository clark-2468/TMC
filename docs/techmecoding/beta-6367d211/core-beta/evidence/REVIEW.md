# TMC reduced Python beta · decision record

Private candidate from web-migration e8d5172552f11f01d02f70cce775cc12d7df64cf. All release holds on the original bundle remain in effect. No deployment, changes to the integration branch, or risk acceptance.

## Reproduce on Windows

Place TMC-reduced.cjs next to the previously verified app, runner and recovery directories. Use Node from that directory in Command Prompt.

```cmd
node TMC-reduced.cjs prepare
node TMC-reduced.cjs verify
```

The first command requires the exact full inventories, refuses an existing destination and writes copies to TMC-reduced. Allow at least 600 MB free. The verification command checks every path and file digest. Keep the originals and keep this evidence outside both upload roots. Never mix a full app or full recovery folder with this candidate. The test used Node on Linux against the Windows package contents. The new folders still need verification on your computer.

## Package changes

The update changes the exact existing library list in the minified workbench once, removes twelve wheels, disables automatic language detection, removes its package and model, and omits the server icons. It updates the HTML entry point and the Python and native notices. The source repository is unchanged. The reduced app retains the five original runtime files, nine original wheels, original runner, origins, CSP, headers, rewrite and integrity pins. The recovery site contains no Python assets. The old Pyodide lock still names upstream packages. Their presence in the lock does not supply those package files. Existing historical deployment URLs and already loaded tabs must be considered separately during any future withdrawal.

All nine wheels have an embedded licence represented in NativeNotices.txt. The previously unresolved Matplotlib, Pillow, OpenBLAS and CLAPACK inputs are absent. Retained notices include Code - OSS, web and grammar credits, jschardet source, core, SDK, NumPy and pandas components. The Pyodide and Hiwire source URLs in NativeNotices.txt were fetched successfully and the SHA-256 values matched. TMC did not alter the runtime binaries. Preserve the notices and working source access throughout distribution. These are engineering checks, not an independent legal determination.

## Validation results

Google Chrome 159.0.8154.112 and Microsoft Edge 159.0.4402.72 on Linux passed configured and recovery tests. Chrome passed the configured-to-recovery storage and ZIP restore rehearsal. Both browser runs used the production hostnames on loopback. Live Cloudflare behaviour is untested.

## Isolation and residual risk

The browser test uses the repository's packaged HTTPS fixture adjusted for the two actual hostnames on loopback, the verified internal Pages rewrite and the reduced scientific workflow. The test requests all four libraries, checks nine wheel downloads and checks that PIL, matplotlib, scipy and sklearn cannot be found. It imports bz2, lzma, sqlite3, compression.zstd, pyexpat and _ctypes in the same synthetic exercise. Those imports demonstrate accessibility, not exploitation. No malformed inputs or attack tests were used. See the included test files and logs.

| Decision | Exposure on the unchanged core | Recommendation |
| --- | --- | --- |
| Bzip2 CVE-2019-12900 | Decompression memory corruption. Recipe lacks the reviewed fix. | Keep hold. Require matching backport evidence or a corrected core. |
| liblzma GHSA-vhhh-g38j-pr8q | Encoding data corruption or invalid reads. | Keep hold pending correction. |
| Zstandard CVE-2026-124851 | Streaming decompression can expose internal buffer data. | Keep hold. A network block cannot prevent output to a project. |
| SQLite CVE-2025-6965 and Expat parser holds | SQL and XML remain available, including XML used in spreadsheets. | Resolve affected paths together. |
| wasm32 libffi and musl | ABI advisories and SDK memory-safety findings need fixed-source or exact exclusion evidence. | Include in the same bounded core change review. |

An arbitrary learner program already controls its own worker. No demonstrated browser escape or cross-user leak was found in the rehearsals. Worker termination, opaque sandboxing, no outbound communication, selected inputs and confirmation before applying writes reduce exposure. They cannot guarantee correct calculations, valid output, confidentiality within the same worker or bounded memory use. Import filtering, hidden controls and file extension checks cannot enforce an exclusion of compiled code. A warning to use trusted files is guidance only.

Proposed short beta exceptions are limited to wider device coverage, extended performance and memory testing, and a second independent production build. Review within 14 days if approved. No waiver is proposed for redistribution, core memory safety, or isolation. Stop for loss of isolation, unexpected network activity, data corruption or disclosure.

## Approval boundary

Approve the reduced scope and a single coordinated core remediation cycle separately. Scope any rebuild to the pinned ABI, refreshed notices and reproducible evidence. No implementation or pin change has been approved. A corrected runtime changes the candidate identity and needs requalification. Require manual squash approval for repository changes and a separate deployment decision. Live headers, rewrite, MIME, caching, recovery and rollout checks remain pending until authorised.
