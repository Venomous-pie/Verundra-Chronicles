#!/usr/bin/env python3
"""
Downscale and consistently auto-crop character portraits from source/portraits/
into public/assets/portraits/ (512x512 LANCZOS, plus optional 256x256 chunky variant).
Uses the union bounding box across all expressions of a character so faces never jump.
"""
import argparse
from pathlib import Path
from PIL import Image


def compute_union_bbox(paths):
    union = None
    for p in paths:
        with Image.open(p).convert("RGBA") as img:
            bbox = img.getbbox()
            if not bbox:
                continue
            if union is None:
                union = list(bbox)
            else:
                union[0] = min(union[0], bbox[0])
                union[1] = min(union[1], bbox[1])
                union[2] = max(union[2], bbox[2])
                union[3] = max(union[3], bbox[3])
    if union is None:
        return None
    # Expand to square around center so aspect ratio is preserved
    w = union[2] - union[0]
    h = union[3] - union[1]
    side = max(w, h)
    cx = (union[0] + union[2]) // 2
    cy = (union[1] + union[3]) // 2
    half = side // 2
    return (cx - half, cy - half, cx - half + side, cy - half + side)


def process_character(src_dir: Path, out_dir: Path, size: int):
    pngs = sorted(src_dir.glob("*.png"))
    if not pngs:
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    bbox = compute_union_bbox(pngs)
    for p in pngs:
        with Image.open(p).convert("RGBA") as img:
            if bbox:
                # Pad canvas if square bbox extends outside image bounds
                pad_left = max(0, -bbox[0])
                pad_top = max(0, -bbox[1])
                pad_right = max(0, bbox[2] - img.width)
                pad_bottom = max(0, bbox[3] - img.height)
                if any((pad_left, pad_top, pad_right, pad_bottom)):
                    canvas = Image.new(
                        "RGBA",
                        (img.width + pad_left + pad_right, img.height + pad_top + pad_bottom),
                        (0, 0, 0, 0),
                    )
                    canvas.paste(img, (pad_left, pad_top))
                    cropped = canvas.crop((
                        bbox[0] + pad_left,
                        bbox[1] + pad_top,
                        bbox[2] + pad_left,
                        bbox[3] + pad_top,
                    ))
                else:
                    cropped = img.crop(bbox)
            else:
                cropped = img
            resized = cropped.resize((size, size), Image.Resampling.LANCZOS)
            resized.save(out_dir / p.name, "PNG")
            print(f"[prep_portraits] {p.name} -> {out_dir / p.name} ({size}x{size})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--src", default="source/portraits")
    parser.add_argument("--out", default="public/assets/portraits")
    parser.add_argument("--size", type=int, default=512)
    args = parser.parse_args()

    src_root = Path(args.src)
    out_root = Path(args.out)
    if not src_root.exists():
        print(f"Source directory not found: {src_root}")
        return
    for char_dir in sorted(p for p in src_root.iterdir() if p.is_dir()):
        process_character(char_dir, out_root / char_dir.name, args.size)


if __name__ == "__main__":
    main()

