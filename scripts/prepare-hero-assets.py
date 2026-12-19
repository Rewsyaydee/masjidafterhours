#!/usr/bin/env python3
"""
Prepare the transparent hero artwork assets from the supplied high-resolution
JPGs.

- Converts the white paper background to transparency with colour
  un-premultiplication, so each PNG composites on #FFFFFF identically to the
  source JPG. No artwork is cropped or resampled.
- The placeholder logo keeps its full mark; only its empty outer margin is
  trimmed and a tiny transparent safety border is added.

Usage:
    python scripts/prepare-hero-assets.py

Requires Pillow and NumPy (build-time helper only; not an app dependency).
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "photos"
OUT = ROOT / "public" / "assets"

JOBS = [
    ("top-canopy.jpg", "top-canopy.png", False),
    ("left-side.jpg", "left-mosque.png", False),
    ("right-side.jpg", "right-scene.png", False),
    ("client-logo.jpg", "client-logo.png", True),
]

# Anything within ~9/255 of pure white is treated as paper noise, not ink.
NOISE_FLOOR = 0.035


def white_to_alpha(image: Image.Image) -> Image.Image:
    """Turn white paper into transparency while preserving the ink exactly."""
    rgb = np.asarray(image.convert("RGB"), dtype=np.float32) / 255.0

    # For art painted on white: pixel = (1 - a) * white + a * ink.
    # The smallest channel carries the strongest ink signal, so it defines the
    # opacity needed to reproduce the pixel over white.
    min_channel = rgb.min(axis=2)
    alpha = 1.0 - min_channel

    # Drop faint JPEG noise in the white paper.
    noise = alpha < NOISE_FLOOR
    alpha = np.where(noise, 0.0, alpha)

    safe_alpha = np.where(alpha > 0, alpha, 1.0)
    color = (rgb - (1.0 - alpha[..., None])) / safe_alpha[..., None]
    color = np.clip(color, 0.0, 1.0)
    color = np.where(noise[..., None], 1.0, color)

    rgba = np.concatenate([color, alpha[..., None]], axis=2)
    return Image.fromarray(np.round(rgba * 255.0).astype(np.uint8), mode="RGBA")


def trim_logo(image: Image.Image) -> Image.Image:
    """Trim only fully transparent outer margin, then add a small safe border."""
    alpha = np.asarray(image.getchannel("A"))
    ys, xs = np.where(alpha > 8)
    if len(xs) == 0:
        return image
    left, right = int(xs.min()), int(xs.max()) + 1
    top, bottom = int(ys.min()), int(ys.max()) + 1
    trimmed = image.crop((left, top, right, bottom))

    pad = max(8, round(max(trimmed.size) * 0.025))
    canvas = Image.new("RGBA", (trimmed.width + pad * 2, trimmed.height + pad * 2), (255, 255, 255, 0))
    canvas.paste(trimmed, (pad, pad), trimmed)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for source_name, target_name, is_logo in JOBS:
        source = SRC / source_name
        if not source.exists():
            raise SystemExit(f"Missing source image: {source}")
        with Image.open(source) as opened:
            converted = white_to_alpha(opened)
        if is_logo:
            converted = trim_logo(converted)
        target = OUT / target_name
        converted.save(target, format="PNG", optimize=True)
        size_kb = target.stat().st_size / 1024
        print(f"{source_name} -> public/assets/{target_name} ({converted.width}x{converted.height}, {size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
