"""Compile the pinned Play! web core in an isolated checkout.
Requires active Emscripten 4.0.1, Git, CMake >=3.18 and Ninja on PATH.
Output stays in the Play! checkout; never replaces checked-in runtime files.
"""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess

PIN = "1f27232772e484bfb79364b751b84f41f4c87481"
CHANGES = Path(__file__).with_name("play-ps2-state.patch")
PINS = ("Play.js", "Play.wasm")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="dedicated checkout of upstream Play!, including recursive submodules")
    parser.add_argument("--jobs", default="4")
    args = parser.parse_args()
    root = args.source.resolve()
    def run(args, **opts):
        exe = shutil.which(args[0])
        if not exe:
            raise SystemExit(f"Command not found: {args[0]}. Activate the pinned toolchain.")
        return subprocess.run([exe, *args[1:]], cwd=root,
            shell=os.name == "nt" and exe.lower().endswith((".bat",".cmd")), check=True, **opts)
    rev = run(["git","rev-parse","HEAD"],capture_output=True,text=True).stdout.strip()
    if rev != PIN:
        raise SystemExit(f"Use the clean upstream Play! checkout at {PIN}.")
    changed = run(["git","status","--porcelain"],capture_output=True,text=True).stdout.strip()
    if changed:
        raise SystemExit("The upstream checkout must be clean before applying the bridge.")
    status = run(["git","submodule","status","--recursive"],capture_output=True,text=True).stdout.splitlines()
    if not status or any(line[0] != " " for line in status):
        raise SystemExit("Use git submodule update --init --recursive in the pinned source.")
    if "4.0.1" not in run(["emcc","--version"],capture_output=True,text=True).stdout:
        raise SystemExit("This runtime requires Emscripten 4.0.1, matching upstream build-js.yaml.")
    # Git checkout can convert the patch to CRLF on Windows; apply LF bytes as stdin.
    run(["git","apply","--unidiff-zero","--whitespace=error-all"],input=CHANGES.read_bytes().replace(b"\r\n",b"\n"))
    run(["emcmake","cmake","--preset","wasm-ninja"])
    run(["cmake","--build","--preset","wasm-ninja-release","--target","Play","--parallel",args.jobs])
    target=root/"build_cmake/build/wasm-ninja/Source/ui_js"
    output=target/"Release" if (target/"Release"/PINS[0]).exists() else target
    for name in PINS:
        item=output/name
        print(f"{hashlib.sha256(item.read_bytes()).hexdigest()}  {item}")
    print("Candidate only. Validate actual state rewind under CSP before vendoring.")
if __name__ == "__main__":
    main()
