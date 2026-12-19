#!/usr/bin/env python3
"""
Prepare the transparent hero artwork assets from the supplied high-resolution
JPGs.

- Converts the white paper background to transparency with colour
  un-premultiplication, so each PNG composites on #FFFFFF identically to the
  source JPG. No artwork is cropped or resampled.
- Tightly crops the transparent canvas so CSS widths refer to the visible
  artwork rather than empty padding:
    * top-canopy.png keeps its full width and trims only the empty lower rows.
    * left-mosque.png and right-scene.png are cropped to their ink bounds.
    * client-logo.png keeps only a small transparent safety border around the
      trimmed mark.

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

# (source file, output file, trim mode)
JOBS = [
    ("top-canopy.jpg", "top-canopy.png", "canopy"),
    ("left-side.jpg", "left-mosque.png", "scene"),
    ("right-side.jpg", "right-scene.png", "scene"),
    ("client-logo.jpg", "client-logo.png", "logo"),
]

# Anything within ~9/255 of pure white is treated as paper noise, not ink.
NOISE_FLOOR = 0.035
# Faint JPEG specks below this alpha are ignored when finding art bounds.
CROP_ALPHA_THRESHOLD = 24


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


def art_bounds(image: Image.Image, *, full_width: bool = False) -> tuple[int, int, int, int]:
    """Return the crop box of visible ink, ignoring faint transparent specks."""
    alpha = np.asarray(image.getchannel("A"))
    ys, xs = np.where(alpha > CROP_ALPHA_THRESHOLD)
    if len(xs) == 0:
        return (0, 0, image.width, image.height)
    left = 0 if full_width else int(xs.min())
    right = image.width if full_width else int(xs.max()) + 1
    top, bottom = int(ys.min()), int(ys.max()) + 1
    return (left, top, right, bottom)


def crop_layer(image: Image.Image, mode: str) -> Image.Image:
    if mode == "canopy":
        return image.crop(art_bounds(image, full_width=True))
    if mode == "scene":
        return image.crop(art_bounds(image))
    if mode == "logo":
        left, top, right, bottom = art_bounds(image)
        trimmed = image.crop((left, top, right, bottom))
        pad = max(8, round(max(trimmed.size) * 0.025))
        canvas = Image.new("RGBA", (trimmed.width + pad * 2, trimmed.height + pad * 2), (255, 255, 255, 0))
        canvas.paste(trimmed, (pad, pad), trimmed)
        return canvas
    return image


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for source_name, target_name, mode in JOBS:
        source = SRC / source_name
        if not source.exists():
            raise SystemExit(f"Missing source image: {source}")
        with Image.open(source) as opened:
            converted = white_to_alpha(opened)
        result = crop_layer(converted, mode)
        target = OUT / target_name
        result.save(target, format="PNG", optimize=True)
        size_kb = target.stat().st_size / 1024
        print(f"{source_name} -> public/assets/{target_name} ({result.width}x{result.height}, {size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
