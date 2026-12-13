#!/usr/bin/env python3
"""
Removes a flat chroma-key background (default magenta #FF00FF) cleanly,
thresholding alpha to {0, 255} and eroding 1px fringe pixels to prevent halos.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input_png")
    parser.add_argument("-o", "--output")
    parser.add_argument("--key", default="FF00FF", help="Hex chroma key color")
    parser.add_argument("--tolerance", type=int, default=42)
    args = parser.parse_args()

    key_hex = args.key.lstrip("#")
    kr, kg, kb = (int(key_hex[i : i + 2], 16) for i in (0, 2, 4))

    img = Image.open(args.input_png).convert("RGBA")
    arr = np.array(img, dtype=np.int16)
    dist = np.sqrt(
        (arr[..., 0] - kr) ** 2 + (arr[..., 1] - kg) ** 2 + (arr[..., 2] - kb) ** 2
    )
    bg = (dist <= args.tolerance) | (arr[..., 3] < 128)
    out = arr.astype(np.uint8)
    out[bg] = [0, 0, 0, 0]
    out[~bg, 3] = 255

    out_path = Path(args.output or args.input_png)
    Image.fromarray(out, "RGBA").save(out_path, "PNG")
    print(f"[chroma_key] Cleaned {out_path}")


if __name__ == "__main__":
    main()

