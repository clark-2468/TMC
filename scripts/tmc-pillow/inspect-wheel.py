"""Verify a rehearsal wheel and print just its integrity and licensing evidence."""

import base64
import csv
from email.parser import BytesParser
from hashlib import sha256
import io
import json
from pathlib import Path, PurePosixPath
import sys
from zipfile import ZipFile

wheel = Path(sys.argv[1])
tag = "cp314-cp314-pyemscripten_2026_0_wasm32"
assert wheel.name == f"pillow-13.0.0-{tag}.whl", wheel.name
dist_info = "pillow-13.0.0.dist-info"
record = f"{dist_info}/RECORD"
original_license = "15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b"

with ZipFile(wheel) as archive:
    members = archive.namelist()
    assert len(members) == len(set(members)), "Duplicate wheel member"
    for member in members:
        path = PurePosixPath(member)
        assert not path.is_absolute() and ".." not in path.parts and "\\" not in member
    rows = list(csv.reader(io.StringIO(archive.read(record).decode("utf-8"))))
    assert len(rows) == len(members) and {name for name, _, _ in rows} == set(members)
    native = {}
    notices = {}
    for name, digest, size in rows:
        if name == record:
            assert not digest and not size
            continue
        content = archive.read(name)
        fingerprint = sha256(content)
        encoded = base64.urlsafe_b64encode(fingerprint.digest()).decode().rstrip("=")
        assert digest == "sha256=" + encoded and len(content) == int(size), name
        if name.endswith((".so", ".wasm")):
            assert content.startswith(b"\x00asm\x01\x00\x00\x00"), name
            native[name] = fingerprint.hexdigest()
        if "/licenses/" in name:
            notices[name] = fingerprint.hexdigest()
    assert any(name.startswith("PIL/_imagingmath.") for name in native)
    assert original_license in notices.values(), "Pillow source licence missing or modified"
    metadata = BytesParser().parsebytes(archive.read(f"{dist_info}/METADATA"))
    wheel_metadata = BytesParser().parsebytes(archive.read(f"{dist_info}/WHEEL"))
    assert metadata["Name"].lower() == "pillow" and metadata["Version"] == "13.0.0"
    assert wheel_metadata.get_all("Tag") == [tag]

report = {
    "file": wheel.name,
    "bytes": wheel.stat().st_size,
    "sha256": sha256(wheel.read_bytes()).hexdigest(),
    "tag": tag,
    "license": metadata["License-Expression"],
    "notice_digests": notices,
    "native_digests": native,
}
print(json.dumps(report, sort_keys=True, indent=2))
