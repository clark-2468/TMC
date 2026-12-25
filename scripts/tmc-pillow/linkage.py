"""Record the actual archive inputs and upstream notices from the qualification build."""

from hashlib import sha256
import json
from pathlib import Path
import re
import sys

work = Path(sys.argv[1]).resolve()
pillow_logs = [
    log for log in (work / "build-logs").rglob("*.log")
    if "pillow" in log.stem.lower()
]
assert pillow_logs, "Pillow-specific build log missing"
archives = {}
for log in pillow_logs:
    for line in log.read_text(errors="replace").splitlines():
        # A wasm-ld --trace line starts with the resolved archive or its member.
        match = re.match(r"^\s*(/[^\s()]+\.a)(?:\([^)]*\))?\s*$", line)
        if not match:
            continue
        path = Path(match[1])
        assert path.is_file() and path.is_relative_to(work), path
        archives[str(path.relative_to(work))] = sha256(path.read_bytes()).hexdigest()

linked = {Path(name).name for name in archives}
for library in ("webp", "tiff", "jpeg", "z", "freetype"):
    assert any(re.fullmatch(rf"lib{library}(?:[-_][\w.-]+|\d+)?\.a", name) for name in linked), (
        library, sorted(linked)
    )

notice_names = re.compile(r"^(license|copying|copyright|notice|patents|freetype\.txt|ftl\.txt)(?:[._-].+)?$", re.I)
notices = {}
for root in [work / "recipes/packages" / name for name in ("Pillow", "libwebp", "libtiff")] + [
    work / "emsdk/upstream/emscripten/cache/ports",
    work / "emsdk/upstream/emscripten/system/lib/libc",
]:
    for file in sorted(root.rglob("*"), key=str):
        if file.is_file() and notice_names.fullmatch(file.name):
            notices[str(file.relative_to(work))] = sha256(file.read_bytes()).hexdigest()

for name in ("Pillow", "libwebp", "libtiff"):
    assert any(path.startswith(f"recipes/packages/{name}/") for path in notices), name

png_archives = sorted(name for name in linked if re.fullmatch(r"libpng(?:[-_][\w.-]+|\d+)?\.a", name))
print(json.dumps({
    "archives": archives,
    "notice_sources": notices,
    # The recipe prepares libpng, but Pillow can implement PNG using its own codec and zlib.
    "libpng_archive_inputs": png_archives,
}, sort_keys=True, indent=2))
