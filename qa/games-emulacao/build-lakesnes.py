"""Regera os bytes WASM a partir de LakeSnes MIT e WASI SDK 34.0.
Uso: python qa/games-emulacao/build-lakesnes.py /checkout/LakeSnes /wasi-sdk/bin/clang
O checkout de referência precisa estar limpo e no SHA indicado abaixo.
"""
import base64
import gzip
import shutil
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
PIN = "048a0d72568668f74e0cdf371dcd9e8efd614965"
EXPORTS = "malloc free nord_close nord_load nord_tick nord_button nord_multitap nord_frame nord_pal nord_battery nord_battery_size nord_samples nord_state_size nord_state_save nord_state_load".split()

def main():
    source, clang = map(lambda p: Path(p).resolve(), sys.argv[1:])
    rev = subprocess.check_output(["git", "-C", str(source), "rev-parse", "HEAD"], text=True).strip()
    clean = not subprocess.check_output(["git", "-C", str(source), "status", "--porcelain"], text=True).strip()
    if not clean or rev != PIN:
        raise SystemExit(f"Use LakeSnes limpo no commit {PIN}.")
    with tempfile.TemporaryDirectory() as temp:
        temp = Path(temp)
        patched = temp / "source"
        shutil.copytree(source / "snes", patched / "snes")
        subprocess.run(["git", "apply", "--whitespace=error-all",
                        str(Path(__file__).with_name("lakesnes-multitap.patch"))],
                       cwd=patched, check=True)
        binary = temp / "lakesnes.wasm"
        args = [str(clang), "-std=c11", "-O3", "-DNDEBUG", "-Dprintf=nord_quiet_printf",
                "-mexec-model=reactor", "-I", str(patched / "snes"), "-I", str(patched),
                "-Wl,--strip-all", "-Wl,--max-memory=67108864", *[f"-Wl,--export={x}" for x in EXPORTS],
                str(Path(__file__).with_name("lakesnes-bridge.c")), *sorted(map(str, (patched / "snes").glob("*.c"))), "-lm", "-o", str(binary)]
        subprocess.run(args, check=True)
        encoded = base64.b64encode(gzip.compress(binary.read_bytes(), compresslevel=9, mtime=0)).decode()
        target = ROOT / "public/games-player/snes/lake/bytes.mjs"
        target.write_text('// LakeSnes WASM compactado; reproduza via qa/games-emulacao/build-lakesnes.py.\nexport default "' + encoded + '";\n', encoding="utf-8")

if __name__ == "__main__":
    main()
