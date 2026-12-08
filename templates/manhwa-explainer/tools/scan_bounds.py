"""Scan raw vertical webcomic strips for non-white panel Y-bounds before cropping."""
import subprocess, sys
from pathlib import Path
import numpy as np


def scan_dir(raw_dir: Path):
    for p in sorted(raw_dir.glob("p*.jpg")):
        out = subprocess.check_output([
            "ffmpeg", "-v", "error", "-i", str(p),
            "-vf", "scale=40:-1", "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ]).rstrip()
        h = len(out) // 40
        arr = np.frombuffer(out[: h * 40], dtype=np.uint8).reshape(h, 40)
        active = np.where((arr.mean(axis=1) < 246) | (arr.std(axis=1) > 10))[0]
        segs = []
        for y in active:
            if not segs or y > segs[-1][1] + 2:
                segs.append([int(y), int(y)])
            else:
                segs[-1][1] = int(y)
        s = 940 / 40.0
        mapped = [(round(a * s), round((b + 1) * s)) for a, b in segs if (b - a) * s > 40]
        print(f"{p.name}: h~{round(h * s)} bands={mapped}")


if __name__ == "__main__":
    scan_dir(Path(sys.argv[1] if len(sys.argv) > 1 else "./raw"))
