"""Offline inventory of pinned scientific wheels. Pillow has a separate qualification."""
import json
import re
import subprocess
import sys
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile


def take(stream, size):
    block = stream.read(size)
    if len(block) != size:
        raise ValueError("Truncated WebAssembly metadata")
    return block


def uint(stream):
    value = 0
    for shift in range(0, 35, 7):
        byte = take(stream, 1)[0]
        value |= (byte & 127) << shift
        if byte < 128 and value < 2**32:
            return value
    raise ValueError("Invalid WebAssembly length")


def field(stream):
    return take(stream, uint(stream))


def linkage(data):
    # Emscripten puts dylink.0 first. Fail on an unfamiliar layout.
    stream = BytesIO(data)
    if take(stream, 9) != b"\0asm\x01\0\0\0\0":
        raise ValueError("Expected WASM v1 with initial custom section")
    section = BytesIO(field(stream))
    if field(section) != b"dylink.0":
        raise ValueError("Missing dylink.0")
    needed = []
    while tag := section.read(1):
        payload = BytesIO(field(section))
        if tag == b"\x02":  # WASM_DYLINK_NEEDED
            needed.extend(field(payload).decode() for _ in range(uint(payload)))
            if payload.read(1):
                raise ValueError("Unexpected trailing dependency data")
    return needed, stream.tell()


def verified(directory, name, digest, size=None):
    data = (directory / name).read_bytes()
    if (size is not None and len(data) != size) or sha256(data).hexdigest() != digest:
        raise ValueError(f"Pin mismatch for {name}")
    return data


def inventory(directory):
    root = Path(__file__).resolve().parents[2]
    pins, manifest = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {wheels} from './src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts';"
        "import {manifest} from './src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts';"
        "console.log(JSON.stringify([wheels,manifest]))",
    ], cwd=root))
    lock = json.loads(verified(directory, "pyodide-lock.json", manifest["pyodide-lock.json"]))["packages"]
    blas = lock["libopenblas"]
    with ZipFile(BytesIO(verified(directory, blas["file_name"], blas["sha256"]))) as archive:
        reference = archive.read("libopenblas.so")
    _, offset = linkage(reference)
    rows = []
    found_blas = False
    for name, pin in sorted(pins.items()):
        if name == "pillow":
            continue
        if "url" not in pin and lock[name]["sha256"] != pin["hash"]:
            raise ValueError(f"Lock disagrees with {name}")
        wheel = verified(directory, pin["file"], pin["hash"], pin["size"])
        rows.append((name, "wheel", pin["file"], pin["hash"], "-"))
        with ZipFile(BytesIO(wheel)) as archive:
            if len(set(archive.namelist())) != len(archive.namelist()):
                raise ValueError(f"Duplicate member in {name}")
            for path in sorted(archive.namelist()):
                if path.endswith("/"):
                    continue
                data = archive.read(path)
                deps = []
                if data.startswith(b"\0asm"):
                    kind = "wasm"
                    deps, start = linkage(data)
                    if path == "scipy.libs/libopenblas.so" and name == "scipy":
                        if data[start:] != reference[offset:]:
                            raise ValueError("OpenBLAS differs beyond dylink.0")
                        found_blas = True
                elif data.startswith(b"!<arch>\n"):
                    kind = "archive"
                elif path.lower().endswith((".so", ".a", ".wasm", ".dll", ".dylib", ".o")):
                    raise ValueError(f"Unclassified native member {path}")
                elif path.lower().endswith((".ttf", ".otf", ".woff", ".woff2", ".pfb", ".ttc")):
                    kind = "font"
                elif re.search(r"licen[cs]e|copying|copyright|notice|^authors$", Path(path).name, re.I):
                    kind = "notice-name"
                else:
                    continue
                rows.append((name, kind, path, sha256(data).hexdigest(), ",".join(deps) or "-"))
    if not found_blas:
        raise ValueError("Missing SciPy OpenBLAS")
    return rows


if __name__ == "__main__":
    records = inventory(Path(sys.argv[1]))
    print("package\tkind\tfile\tsha256\tneeded")
    for row in records:
        print(*row, sep="\t")
