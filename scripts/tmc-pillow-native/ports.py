"""Apply source pins only in the disposable Emscripten 5.0.3 installation."""

from hashlib import sha256
from pathlib import Path
import sys

FREETYPE = "84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c"
ZLIB = "99623ef7097352da7993ba614161fd6a311e046e"

ports = Path(sys.argv[1])
recipes = {
    "freetype.py": (
        "bdbca0b0d49e29c165d258ad7e7a07af4887fdd0c8492844a53d2f837ef9f979",
        {
            "import os": "import os\nfrom hashlib import sha256\nfrom pathlib import Path",
            "TAG = 'VER-2-13-3'": f"TAG = '{FREETYPE}'",
            "ce413487c24e689631d705f53b64725256f89fffe9aade7cf07bbd785a9cd49eb6b8d2297a55554f3fee0a50b17e8af78f505cdab565768afab833794f968c2f":
                "6beaa55dbd6a1c0f39c38c95b32b6f855a3906389c80d7ee552ed344f2d229f7c170b65109679aeb0489b437b1b6d8266fd224cf9d7bc346e781a0fa68d192e1",
            "/archive/{TAG}.zip": "/archive/{TAG}.tar.gz",
            "ports.make_pkg_config('freetype', TAG,": "ports.make_pkg_config('freetype', '2.15.0',",
            "    # Overwrite the default config file with our own.": """\
    # Preserve the driver registry supported by this SDK's fixed source list.
    module_config = Path(source_path) / 'include/freetype/config/ftmodule.h'
    module_bytes = module_config.read_bytes()
    original_digest = 'f695657e4a8b02427296414d144d9dafc5b073538718d5e0c4290ba9d318c579'
    supported_digest = '61c76e01106e7b7c80f39f8d6fd479b5323b54d757c9a2cb66d07064ef616649'
    digest = sha256(module_bytes).hexdigest()
    if digest == original_digest:
      module_bytes = module_bytes.replace(
          b'FT_USE_MODULE( FT_Driver_ClassRec, hvf_driver_class )\\n', b'')
      if sha256(module_bytes).hexdigest() != supported_digest:
        raise RuntimeError('Unexpected FreeType driver registry after removal of HVF')
      module_config.write_bytes(module_bytes)
    elif digest != supported_digest:
      raise RuntimeError('Unexpected FreeType driver registry input')
""".rstrip(),
        },
    ),
    "zlib.py": (
        "d3d8ca9a7caac82fa68e4984e47c03386093b8fa2b068e8e9eccedd3aa406926",
        {
            "VERSION = '1.3.1'": "VERSION = '1.4'",
            "8c9642495bafd6fad4ab9fb67f09b268c69ff9af0f4f20cf15dfc18852ff1f312bd8ca41de761b3f8d8e90e77d79f2ccacd3d4c5b19e475ecf09d021fdfe9088":
                "387b6c044a2637374cdf659b0bf9c7d6f1d2a9aa721648d93b48f92d96214a95b8847b716602b23b1f910f135e5d14bbf9d48f8363e2ec7fd2a8328dc182ae64",
            "f'https://github.com/madler/zlib/archive/refs/tags/v{VERSION}.tar.gz'":
                f"'https://github.com/madler/zlib/archive/{ZLIB}.tar.gz'",
            "'zlib-' + VERSION": f"'zlib-{ZLIB}'",
        },
    ),
}
for name, (expected, substitutions) in recipes.items():
    path = ports / name
    original = path.read_bytes()
    if sha256(original).hexdigest() != expected:
        raise SystemExit(f"Unexpected Emscripten 5.0.3 port bytes: {name}")
    source = original.decode()
    for old, new in substitutions.items():
        if source.count(old) != 1:
            raise SystemExit(f"Expected one source pin anchor in {name}: {old}")
        source = source.replace(old, new)
    path.write_text(source)
