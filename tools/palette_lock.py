#!/usr/bin/env python3
"""
Snaps every opaque pixel of a PNG sprite/sheet to the nearest color in public/assets/palette.json
using perceptual RGB/Lab distance and reports the colors used.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input_png")
    parser.add_argument("-o", "--output", help="Output PNG (defaults to overwriting input)")
    parser.add_argument("--palette", default="public/assets/palette.json")
    args = parser.parse_args()

    pal_data = json.loads(Path(args.palette).read_text())
    pal_rgb = np.array([hex_to_rgb(c) for c in pal_data["colors"]], dtype=np.float32)

    img = Image.open(args.input_png).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    alpha = arr[..., 3]
    mask = alpha >= 128

    rgb = arr[mask, :3].astype(np.float32)
    # Weighted Euclidean RGB approximation for fast perceptual matching
    weights = np.array([2.0, 4.0, 3.0], dtype=np.float32)
    diff = rgb[:, None, :] - pal_rgb[None, :, :]
    dists = np.sum((diff * diff) * weights, axis=2)
    nearest_idx = np.argmin(dists, axis=1)

    snapped = pal_rgb[nearest_idx].astype(np.uint8)
    arr[mask, :3] = snapped
    arr[mask, 3] = 255
    arr[~mask, :4] = 0

    out_path = Path(args.output or args.input_png)
    Image.fromarray(arr, "RGBA").save(out_path, "PNG")
    used = len(np.unique(nearest_idx))
    print(f"[palette_lock] {out_path} locked to {used}/{len(pal_rgb)} palette colors.")


if __name__ == "__main__":
    main()

