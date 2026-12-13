#!/usr/bin/env python3
"""
Packs a folder of ordered PNG frames into a uniform, pivot-aligned spritesheet + JSON.
Ensures feet pivot stays locked at the target (px, py) across every frame to prevent jitter.
"""
import argparse
import json
from pathlib import Path
from PIL import Image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input_dir", help="Folder containing ordered frame PNGs")
    parser.add_argument("output_sheet", help="Output spritesheet PNG path")
    parser.add_argument("--fw", type=int, default=48, help="Frame width")
    parser.add_argument("--fh", type=int, default=48, help="Frame height")
    parser.add_argument("--pivot-x", type=float, default=0.5)
    parser.add_argument("--pivot-y", type=float, default=44 / 48)
    parser.add_argument("--cols", type=int, default=8)
    args = parser.parse_args()

    frames = sorted(Path(args.input_dir).glob("*.png"))
    if not frames:
        raise SystemExit(f"No PNG frames found in {args.input_dir}")

    cols = max(1, min(args.cols, len(frames)))
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * args.fw, rows * args.fh), (0, 0, 0, 0))

    target_px = round(args.fw * args.pivot_x)
    target_py = round(args.fh * args.pivot_y)
    meta_frames = []

    for idx, fpath in enumerate(frames):
        with Image.open(fpath).convert("RGBA") as img:
            bbox = img.getbbox()
            cell_x = (idx % cols) * args.fw
            cell_y = (idx // cols) * args.fh
            if bbox:
                cropped = img.crop(bbox)
                # Align bottom-center of opaque sprite to target feet pivot
                dx = target_px - cropped.width // 2
                dy = target_py - cropped.height
                sheet.paste(cropped, (cell_x + dx, cell_y + dy), cropped)
            meta_frames.append({"index": idx, "file": fpath.name})

    out_path = Path(args.output_sheet)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, "PNG")
    out_json = out_path.with_suffix(".json")
    out_json.write_text(
        json.dumps(
            {
                "frameWidth": args.fw,
                "frameHeight": args.fh,
                "pivot": [args.pivot_x, args.pivot_y],
                "frames": meta_frames,
            },
            indent=2,
        )
    )
    print(f"[frames_to_sheet] Packed {len(frames)} frames -> {out_path} ({sheet.width}x{sheet.height})")


if __name__ == "__main__":
    main()

