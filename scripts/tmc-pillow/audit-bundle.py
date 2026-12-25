"""Inventory only the qualified wheel's contents and WebAssembly dynamic dependencies."""

from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import sys
from zipfile import ZipFile

digest = "9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2"
wheel = Path(sys.argv[1])
assert sha256(wheel.read_bytes()).hexdigest() == digest


def varuint(data, offset):
    value = 0
    for shift in range(0, 35, 7):
        byte = data[offset]
        offset += 1
        value |= (byte & 0x7F) << shift
        if byte < 0x80:
            assert value <= 0xFFFFFFFF
            return value, offset
    raise ValueError("Oversize WebAssembly length")


def string(data, offset):
    size, first = varuint(data, offset)
    last = first + size
    assert last <= len(data)
    return data[first:last].decode("utf-8"), last


def dynamic_dependencies(data):
    assert data.startswith(b"\x00asm\x01\x00\x00\x00")
    dependencies = []
    offset = 8
    while offset < len(data):
        section = data[offset]
        size, first = varuint(data, offset + 1)
        offset = first + size
        assert offset <= len(data)
        if section != 0:
            continue
        content = data[first:offset]
        name, pos = string(content, 0)
        assert name != "dylink", "Legacy dynamic-link metadata needs separate review"
        if name != "dylink.0":
            continue
        while pos < len(content):
            subtype = content[pos]
            size, start = varuint(content, pos + 1)
            pos = start + size
            assert pos <= len(content)
            if subtype == 2:  # WASM_DYLINK_NEEDED
                needed = content[start:pos]
                count, cursor = varuint(needed, 0)
                for _ in range(count):
                    item, cursor = string(needed, cursor)
                    dependencies.append(item)
                assert cursor == len(needed)
    return sorted(dependencies)


with ZipFile(wheel) as archive:
    files = [entry for entry in archive.infolist() if not entry.is_dir()]
    assert len({entry.filename for entry in files}) == len(files)
    bundles = Counter()
    members = {}
    dynamic = {}
    notices = {}
    for entry in files:
        filename = entry.filename
        payload = archive.read(entry)
        path = Path(filename)
        assert not path.is_absolute() and ".." not in path.parts
        bundles[path.parts[0]] += 1
        members[filename] = sha256(payload).hexdigest()
        if payload.startswith(b"\x00asm"):
            dynamic[filename] = dynamic_dependencies(payload)
        if "/licenses/" in filename:
            notices[filename] = members[filename]
    assert any(path.startswith("PIL/_imagingmath.") for path in dynamic)

print(json.dumps({
    "wheel_sha256": digest,
    "roots": bundles,
    "dynamic_dependencies": dynamic,
    "notices": notices,
    "members": members,
}, indent=2, sort_keys=True))
