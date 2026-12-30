#!/usr/bin/env python3
"""Rasterize MileLedger SVG source art into Capacitor asset PNGs."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources"
NAVY = (15, 28, 46, 255)


def rsvg(svg: Path, png: Path, width: int, height: int) -> None:
    converter = shutil.which("rsvg-convert")
    if not converter:
        raise SystemExit("rsvg-convert is required to rasterize MileLedger assets")
    subprocess.check_call(
        [converter, "-w", str(width), "-h", str(height), "-o", str(png), str(svg)]
    )


def solid(path: Path, size: int, color: tuple[int, int, int, int]) -> None:
    Image.new("RGBA", (size, size), color).save(path, "PNG")


def main() -> None:
    RES.mkdir(parents=True, exist_ok=True)
    rsvg(RES / "icon.svg", RES / "icon.png", 1024, 1024)
    rsvg(RES / "icon.svg", RES / "icon-only.png", 1024, 1024)
    rsvg(RES / "icon-foreground.svg", RES / "icon-foreground.png", 1024, 1024)
    solid(RES / "icon-background.png", 1024, NAVY)
    rsvg(RES / "splash.svg", RES / "splash.png", 2732, 2732)
    rsvg(RES / "splash.svg", RES / "splash-dark.png", 2732, 2732)
    rsvg(RES / "icon.svg", RES / "playstore-icon.png", 512, 512)
    print(f"Wrote MileLedger source assets to {RES}")


if __name__ == "__main__":
    main()
