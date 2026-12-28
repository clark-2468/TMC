"""Retarget the reviewed qualification harness in runner scratch space."""

from hashlib import sha256
from pathlib import Path
import sys

BASE_DIGEST = "9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2"
BASE_BYTES = "1057352"
WHEEL_DIGEST = "dd4efa63f9a6f43162d112b9648c158dc5aec7b310cb0e905e375124ab95f257"
WHEEL_BYTES = "1074118"

base = Path(sys.argv[1]).resolve()
output = Path(sys.argv[2])
output.mkdir(mode=0o700)
sources = {
    "audit-bundle.py": ("5c1e9dc2de9136b19c9a54aa0659b094ac965a4cff740deb454e41095a674be3", {
        BASE_DIGEST: (WHEEL_DIGEST, 1),
    }),
    "qualification-assets.mts": ("6c5a3b90c99faaa0f0a0411fd87bcc582233c98a33a52ad047f9f243ca42c708", {
        BASE_DIGEST: (WHEEL_DIGEST, 1),
        BASE_BYTES: (WHEEL_BYTES, 1),
        "../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts":
            ((base.parent.parent / "src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts").as_uri(), 1),
        "../tmc-python/assets.mts": ((base.parent / "tmc-python/assets.mts").as_uri(), 1),
    }),
    "packaged.sh": ("cda78951a809d917acff25a03459839c811eeeeb1892a4100bb5c858b53e3663", {
        BASE_DIGEST: (WHEEL_DIGEST, 2),
        BASE_BYTES: (WHEEL_BYTES, 1),
        "node scripts/tmc-pillow/qualification-assets.mts": ('node "$TMC_NATIVE_QUALIFICATION_ASSETS"', 1),
    }),
}

for name, (digest, replacements) in sources.items():
    original = (base / name).read_bytes()
    if sha256(original).hexdigest() != digest:
        raise SystemExit(f"Unexpected reviewed Pillow harness source: {name}")
    text = original.decode()
    for old, (new, expected_count) in replacements.items():
        if text.count(old) != expected_count:
            raise SystemExit(f"Unexpected rehearsal input in {name}: {old}")
        text = text.replace(old, new)
    (output / name).write_text(text)
