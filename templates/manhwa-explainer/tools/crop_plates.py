"""Example batch cropper applying Lanczos + edge-preserving unsharp sharpening and building plates_preview.jpg."""
import json, subprocess, sys
from pathlib import Path


def run_crops(raw_dir: Path, ast_dir: Path, rev_dir: Path, font: Path, specs: list):
    ast_dir.mkdir(parents=True, exist_ok=True)
    rev_dir.mkdir(parents=True, exist_ok=True)
    outs = []
    for name, src_file, crop_expr in specs:
        dst = ast_dir / f"{name}.jpg"
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(raw_dir / src_file),
            "-vf", f"{crop_expr},scale=1080:-1:flags=lanczos,unsharp=5:5:0.75:3:3:0.35",
            "-q:v", "2", str(dst),
        ], check=True)
        outs.append((name, dst))

    if outs:
        cols = 6
        rows = (len(outs) + cols - 1) // cols
        total = cols * rows
        inputs, filters = [], []
        for k, (name, p) in enumerate(outs):
            inputs += ["-i", str(p)]
            filters.append(
                f"[{k}:v]scale=270:440:force_original_aspect_ratio=decrease,"
                f"pad=270:440:(270-iw)/2:(440-ih)/2:color=black,"
                f"drawtext=fontfile='{font}':text='{name}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.85[v{k}]"
            )
        while len(filters) < total:
            k = len(filters)
            filters.append(f"color=c=black:s=270x440:d=1[v{k}]")
        layout = "|".join(f"{(k%cols)*270}_{(k//cols)*440}" for k in range(total))
        stack = "".join(f"[v{k}]" for k in range(total)) + f"xstack=inputs={total}:layout={layout}[out]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters + [stack]), "-map", "[out]", "-frames:v", "1", "-q:v", "3", str(rev_dir / "plates_preview.jpg")], check=True)
        print(f"Built {len(outs)} sharpened plates + review/plates_preview.jpg")


if __name__ == "__main__":
    # Usage: python3 tools/crop_plates.py <raw_strips_dir> <crops.json>
    # crops.json format: [["p01_intro", "p002.jpg", "crop=iw:ih:0:0"], ...]
    raw = Path(sys.argv[1])
    cfg = json.loads(Path(sys.argv[2]).read_text())
    run_crops(raw, Path("assets"), Path("review"), Path("fonts/Inter-Black.otf"), cfg)
