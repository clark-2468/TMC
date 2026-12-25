# Experimental Pillow WASM qualification

TMC currently uses the Pyodide recipe build of Pillow 13.0.0. GHSA-rr9w-vmjp-9cg9 lists Pillow through 13.0.0 as affected and links to its upstream native fix. The qualification workflow applies only the production change from Pillow commit f1d7ae17507a9131ee5f7599dd045a6ef4d40e08 to the digest-verified original source. The runtime still selects the existing pinned wheel.

| Option | Trade-off |
| --- | --- |
| Upstream backport | Can qualify before an official release but TMC would own the exact build, transitive native audit, attribution and maintenance. The original Pyodide recipe also pins libwebp 1.2.2, within the affected upstream range for CVE-2023-4863. This experiment uses the separately pinned 1.6.0 source and exercises its codec. Verify current native advisories and actual linkage before selection. |
| Wait for an official compatible wheel | Least local maintenance. Require the published fix, the exact Pyodide ABI, codec and scientific parity, provenance and notices. A fixed CPython desktop wheel cannot substitute for the Emscripten build. |
| Hold release or use provider-free recovery | Keeps the disabled-runner recovery path available and avoids qualifying affected execution for distribution. Removing Pillow or disabling codecs would change scientific functionality and still requires explicit compatibility and product review. An import shim does not remediate native code. |

The hosted experiment uses standard public Linux runners in two independent jobs. It checks the upstream recipe and builder commits, Emscripten SDK revision, source and cross-build archive hashes, CPython 3.14.2 and exact hash-locked Python inputs. The SDK distribution is addressed by its upstream build commit. Each runner records SHA-256 of the downloaded SDK archives; require pinned SDK archive digests from the observed evidence before treating the environment as final. The runner image version is recorded and compared. No package or wheel bytes leave either runner.

The workflow verifies the applied native source hash, candidate wheel ABI tag, WASM extension headers, wheel RECORD coverage and byte integrity, and the verbatim Pillow source licence. It loads the candidate with the pinned local scientific packages under Pyodide, blocks network fetch during runtime, exercises benign ImageMath, PNG, JPEG, TIFF and WebP, and verifies Matplotlib image output. It compares independent full wheel SHA-256, ABI, SDK, notice and native-member evidence. This is a Node-hosted Pyodide rehearsal. A later qualification step must run the exact admitted wheel in the browser runtime, including configured execution and recovery, before any pin changes.

Record licence texts, copyrights, build/source correspondence and linked-library attribution for Pillow and its actual libwebp, libtiff, libjpeg, libpng, zlib and FreeType inputs. Pillow's original source uses MIT-CMU terminology; the recipe says HPND. Preserve the original text. Include libwebp's BSD-3-Clause terms and relevant patent grant and libtiff's notices. Reconcile vendored subcomponents and their source obligations before redistribution. A top-level recipe declaration or passing compiler test is insufficient clearance.

A green experiment informs review. It does not update TMC, authorise publication or replace a release security decision.
