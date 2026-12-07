"""Download free vertical webcomic strips from an episode URL and stitch numbered 5x2 contact sheets for panel auditing."""
import argparse, html, math, re, subprocess, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True, help="Public free episode URL exposing strip image URLs")
    ap.add_argument("--out-raw", default="./raw_strips", help="Directory to store p000.jpg ..")
    ap.add_argument("--out-sheets", default="./sheets", help="Directory to store sheet_00.jpg ..")
    ap.add_argument("--font", default="./fonts/Inter-Black.otf", help="TTF/OTF font path for FFmpeg drawtext index")
    ap.add_argument("--pattern", default=r'data-src="(https://us-a\.tapas\.io/pc/[^"]+)"', help="Regex capturing image URLs")
    args = ap.parse_args()

    raw_dir, sh_dir = Path(args.out_raw), Path(args.out_sheets)
    raw_dir.mkdir(parents=True, exist_ok=True)
    sh_dir.mkdir(parents=True, exist_ok=True)

    req = urllib.request.Request(args.url, headers={"User-Agent": "Mozilla/5.0"})
    page = urllib.request.urlopen(req, timeout=15).read().decode("utf-8", "ignore")
    urls = [html.unescape(u) for u in re.findall(args.pattern, page)]
    print(f"Found {len(urls)} panels")

    def dl(item):
        i, u = item
        p = raw_dir / f"p{i:03d}.jpg"
        if not p.exists() or p.stat().st_size == 0:
            urllib.request.urlretrieve(u, p)

    with ThreadPoolExecutor(max_workers=8) as ex:
        list(ex.map(dl, enumerate(urls)))

    files = sorted(raw_dir.glob("p*.jpg"))
    per_sheet = 10
    for s in range(math.ceil(len(files) / per_sheet)):
        chunk = files[s * per_sheet : (s + 1) * per_sheet]
        inputs, filters = [], []
        for k, f in enumerate(chunk):
            idx = s * per_sheet + k
            inputs += ["-i", str(f)]
            filters.append(
                f"[{k}:v]scale=420:840:force_original_aspect_ratio=decrease,"
                f"pad=420:840:(420-iw)/2:(840-ih)/2:color=black,"
                f"drawtext=fontfile='{args.font}':text='#{idx:03d}':x=10:y=10:fontsize=34:"
                f"fontcolor=yellow:box=1:boxcolor=black@0.85[v{k}]"
            )
        while len(filters) < per_sheet:
            k = len(filters)
            filters.append(f"color=c=black:s=420x840:d=1[v{k}]")
        stack = "".join(f"[v{k}]" for k in range(per_sheet)) + (
            "xstack=inputs=10:layout=0_0|420_0|840_0|1260_0|1680_0|"
            "0_840|420_840|840_840|1260_840|1680_840[out]"
        )
        out_p = sh_dir / f"sheet_{s:02d}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters + [stack]), "-map", "[out]", "-frames:v", "1", "-q:v", "3", str(out_p)], check=True)
        print("Built", out_p.name)


if __name__ == "__main__":
    main()
