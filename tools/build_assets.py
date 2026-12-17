#!/usr/bin/env python3
"""Encode project-page media and print paste-ready HTML.

Run from the repository root:

    python tools/build_assets.py            # build every spec that has a source
    python tools/build_assets.py hero s05   # build only matching ids
    python tools/build_assets.py --check    # size report only, no encoding

Each spec produces assets/video/<out>.mp4 and assets/img/<out>-poster.jpg,
then prints the exact <video> or <img> tag to paste into index.html.
Nothing here is required to preview the page: placeholders work on their own.
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEO_DIR = ROOT / "assets" / "video"
IMG_DIR = ROOT / "assets" / "img"

# Where the raw footage lives, relative to this repository.
SOURCE_ROOT = ROOT.parent

MAX_FILE_MB = 100      # GitHub Pages hard limit per file
TOTAL_BUDGET_MB = 800  # keep the repository comfortably under 1 GB

# ---------------------------------------------------------------- specs
# kind: "video"  -> 16:9 film with a poster
#       "clip"   -> ambient loop, no controls, 4:3 by default
# Optional: ss (seek before encode), dur (seconds), w (max width), crf,
#           poster_at (seconds into the encoded file).
SPECS: list[dict] = [
    {
        "id": "hero",
        "out": "hero",
        "src": Path("E:/l2_hero_v1/hero_v1_master_1080p60.mp4"),
        "kind": "video",
        "w": 1920,
        "crf": 28,
        "fps": 30,
        "dur": None,
        "note": "opening film, silent, loops; the 720p copy (hero-720.mp4, crf 28) is encoded by hand",
    },
    {
        "id": "film-main",
        "out": "film-main",
        # the 剪映 edit with the current method film spliced in (see README);
        # the page's poster is assets/img/film-poster.jpg and is kept by hand
        "src": Path("E:/l2_film/film_master_v2.mp4"),
        "kind": "video",
        "w": 1920,
        "crf": 26,
        "note": "main film; the master has sound, the web copy is silent",
    },
    {
        "id": "s02",
        "out": "s02-player",
        "src": SOURCE_ROOT / "_subclips/task_blocks1.mp4",
        "kind": "clip",
        "ss": 0,
        "dur": 12,
        "w": 1280,
        "crf": 25,
    },
    {
        "id": "s04",
        "out": "s04-sim",
        "src": SOURCE_ROOT / "_subclips/task_tube.mp4",
        "kind": "clip",
        "ss": 0,
        "dur": 12,
        "w": 1280,
        "crf": 25,
    },
]

# Real-world tiles: (id, label, source file, in-point, length)
REAL_WORLD = [
    ("s05-cloth", "cloth", "_subclips/cloth_success.mp4", 0, 10),
    ("s05-blocks", "blocks", "_subclips/task_blocks2.mp4", 0, 10),
    ("s05-bulb", "bulb", "_subclips/task_bulb.mp4", 0, 10),
    ("s05-tube", "tube", "_subclips/task_tube.mp4", 0, 10),
    ("s05-drawer", "drawer", "_subclips/task_drawer.mp4", 0, 10),
    ("s05-lemon", "lemon", "_subclips/task_lemon.mp4", 0, 10),
    ("s05-lemon2", "lemon-in", "_subclips/task_lemon2.mp4", 0, 10),
    ("s05-cloth2", "cloth-2", "_subclips/task_cloth.mp4", 0, 10),
]

for _id, _label, _src, _ss, _dur in REAL_WORLD:
    SPECS.append({
        "id": _id,
        "out": _id,
        "src": SOURCE_ROOT / _src,
        "kind": "clip",
        "ss": _ss,
        "dur": _dur,
        "w": 960,
        "crf": 26,
        "label": _label,
    })


# ---------------------------------------------------------------- helpers
def ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        sys.exit("ffmpeg not found on PATH. Install it, or encode elsewhere and drop files in.")
    return exe


def run(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip().splitlines()[-1] if proc.stderr else "ffmpeg failed")


def encode(spec: dict) -> Path:
    src: Path = spec["src"]
    if not src.exists():
        raise FileNotFoundError(src)

    out = VIDEO_DIR / f"{spec['out']}.mp4"
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    cmd = [ffmpeg(), "-y", "-hide_banner", "-loglevel", "error"]
    if spec.get("ss"):
        cmd += ["-ss", str(spec["ss"])]
    cmd += ["-i", str(src)]
    if spec.get("dur"):
        cmd += ["-t", str(spec["dur"])]
    cmd += [
        "-vf", f"scale='min({spec['w']},iw)':-2:flags=lanczos" + (f",fps={spec['fps']}" if spec.get("fps") else ""),
        "-c:v", "libx264",
        "-profile:v", "high",
        "-pix_fmt", "yuv420p",
        "-crf", str(spec["crf"]),
        "-preset", "slow",
        "-movflags", "+faststart",
    ]
    cmd += ["-c:a", "aac", "-b:a", "128k"] if spec.get("audio") else ["-an"]
    cmd += [str(out)]
    run(cmd)

    poster = IMG_DIR / f"{spec['out']}-poster.jpg"
    at = spec.get("poster_at", 0.6)
    run([ffmpeg(), "-y", "-hide_banner", "-loglevel", "error",
         "-ss", str(at), "-i", str(out), "-frames:v", "1", "-q:v", "3", str(poster)])
    return out


def snippet(spec: dict) -> str:
    out = f"assets/video/{spec['out']}.mp4"
    poster = f"assets/img/{spec['out']}-poster.jpg"
    if spec["kind"] == "video":
        return (
            '<div class="player" data-player>\n'
            '  <video preload="none" playsinline\n'
            f'         poster="{poster}">\n'
            f'    <source src="{out}" type="video/mp4">\n'
            '  </video>\n'
            '</div>'
        )
    ratio = spec.get("ratio", "4 / 3")
    return (
        f'<div class="frame" style="aspect-ratio: {ratio}">\n'
        f'  <video preload="none" muted loop playsinline poster="{poster}">\n'
        f'    <source src="{out}" type="video/mp4">\n'
        '  </video>\n'
        '</div>'
    )


def size_report() -> int:
    files = sorted(VIDEO_DIR.glob("*.mp4")) + sorted(IMG_DIR.glob("*.jpg"))
    total = 0.0
    over = False
    for f in files:
        mb = f.stat().st_size / 1e6
        total += mb
        flag = "  ** over 100 MB **" if mb > MAX_FILE_MB else ""
        over = over or bool(flag)
        print(f"  {mb:8.2f} MB  {f.relative_to(ROOT)}{flag}")
    print(f"\n  total {total:.1f} MB / budget {TOTAL_BUDGET_MB} MB")
    if over:
        print("  at least one file exceeds the GitHub Pages per-file limit")
    elif total > TOTAL_BUDGET_MB:
        print("  over the repository budget: drop a clip, shorten it, or raise CRF")
    else:
        print("  ok")
    return 0 if not over else 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="*", help="only build specs whose id contains one of these")
    ap.add_argument("--check", action="store_true", help="print sizes, encode nothing")
    ap.add_argument("--json", action="store_true", help="emit snippets as JSON")
    args = ap.parse_args()

    if args.check:
        return size_report()

    built, skipped = [], []
    for spec in SPECS:
        if args.ids and not any(i in spec["id"] for i in args.ids):
            continue
        if not Path(spec["src"]).exists():
            skipped.append(spec["id"])
            continue
        print(f"encoding {spec['id']} …", flush=True)
        out = encode(spec)
        print(f"  -> {out.relative_to(ROOT)} ({out.stat().st_size / 1e6:.1f} MB)")
        built.append(spec)

    if skipped:
        print("\nno source for: " + ", ".join(skipped))

    if built:
        print("\n" + "─" * 68 + "\npaste these into index.html\n" + "─" * 68)
        if args.json:
            print(json.dumps({s["out"]: snippet(s) for s in built}, indent=2, ensure_ascii=False))
        else:
            for s in built:
                print(f"\n<!-- {s['id']} -->\n{snippet(s)}")

    print()
    return size_report()


if __name__ == "__main__":
    raise SystemExit(main())
