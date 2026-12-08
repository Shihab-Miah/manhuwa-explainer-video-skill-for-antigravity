"""Unpack Mihon/local .cbz chapters into clean 150px-overlapped sub-strips and 5x2 labeled contact sheets."""
import argparse, io, math, subprocess, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def natural_key(name: str):
    import re
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", name)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cbz", required=True, help="Path to local chapter .cbz archive")
    ap.add_argument("--out-raw", default="./raw", help="Directory to store p000.jpg ..")
    ap.add_argument("--out-sheets", default="./sheets", help="Directory to store sheet_00.jpg ..")
    ap.add_argument("--font", default="./fonts/Inter-Black.otf", help="Font path for sheet labels")
    ap.add_argument("--slice-h", type=int, default=1700, help="Target strip height before slicing tall strips")
    ap.add_argument("--overlap", type=int, default=160, help="Vertical overlap pixels so panels are never split")
    ap.add_argument("--no-rulers", action="store_true", help="Skip generating native Y-ruler contact sheets")
    args = ap.parse_args()

    cbz_path = Path(args.cbz)
    raw_dir, sh_dir = Path(args.out_raw), Path(args.out_sheets)
    raw_dir.mkdir(parents=True, exist_ok=True)
    sh_dir.mkdir(parents=True, exist_ok=True)

    strips = []
    idx = 0
    with zipfile.ZipFile(cbz_path) as z:
        members = sorted(
            [
                m for m in z.namelist()
                if m.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
                and not m.endswith("/")
                and not m.startswith("__MACOSX/")
                and not Path(m).name.startswith(".")
            ],
            key=natural_key,
        )
        print(f"Found {len(members)} candidate entries in {cbz_path.name}")
        for name in members:
            raw_bytes = z.read(name)
            try:
                with Image.open(io.BytesIO(raw_bytes)) as src_im:
                    im = src_im.convert("RGB")
            except Exception as exc:
                print(f"  [skip] {name}: unreadable image ({type(exc).__name__})")
                continue
            w, h = im.size
            if min(w, h) < 20:
                print(f"  [skip] {name}: spacer pixel ({w}x{h})")
                continue
            if h <= args.slice_h + 250:
                p = raw_dir / f"p{idx:03d}.jpg"
                im.save(p, quality=94)
                strips.append(p)
                idx += 1
            else:
                step = max(400, args.slice_h - args.overlap)
                y = 0
                while y < h:
                    y1 = min(h, y + args.slice_h)
                    if y1 - y < 260 and y > 0:
                        break
                    p = raw_dir / f"p{idx:03d}.jpg"
                    im.crop((0, y, w, y1)).save(p, quality=94)
                    strips.append(p)
                    idx += 1
                    if y1 >= h:
                        break
                    y += step

    if not strips:
        raise SystemExit(f"No valid images extracted from {cbz_path}")

    print(f"Extracted {len(strips)} sub-strips -> {raw_dir}")
    per_sheet = 10
    font_path = Path(args.font)
    if not font_path.is_file():
        for fallback in ("./fonts/Inter-Black.otf", "/system/fonts/Roboto-Bold.ttf", "/system/fonts/NotoSans-Bold.ttf"):
            if Path(fallback).is_file():
                font_path = Path(fallback)
                break
    font_opt = f"fontfile='{font_path}':" if font_path.is_file() else ""
    for s in range(math.ceil(len(strips) / per_sheet)):
        batch = strips[s * per_sheet : (s + 1) * per_sheet]
        inputs, filters = [], []
        for k, p in enumerate(batch):
            inputs += ["-i", str(p)]
            filters.append(
                f"[{k}:v]scale=320:540:force_original_aspect_ratio=decrease,"
                f"pad=320:540:(320-iw)/2:(540-ih)/2:color=black,"
                f"drawtext={font_opt}text='#{s*per_sheet+k:03d}':x=8:y=8:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.8[v{k}]"
            )
        while len(filters) < per_sheet:
            k = len(filters)
            filters.append(f"color=c=black:s=320x540:d=1[v{k}]")
        layout = "|".join(f"{(k%5)*320}_{(k//5)*540}" for k in range(per_sheet))
        stack = "".join(f"[v{k}]" for k in range(per_sheet)) + f"xstack=inputs={per_sheet}:layout={layout}[out]"
        out = sh_dir / f"sheet_{s:02d}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters + [stack]), "-map", "[out]", "-frames:v", "1", "-q:v", "3", str(out)], check=True)
        print(f"Built {out.name}")

    if not args.no_rulers:
        try:
            rfont = ImageFont.truetype(str(font_path), 22) if font_path.is_file() else ImageFont.load_default()
        except Exception:
            rfont = ImageFont.load_default()
        cw, ch = 360, 850
        for s in range(math.ceil(len(strips) / per_sheet)):
            batch = strips[s * per_sheet : (s + 1) * per_sheet]
            canvas = Image.new("RGB", (5 * cw, 2 * ch), (0, 0, 0))
            for k, p in enumerate(batch):
                with Image.open(p) as src_p:
                    im = src_p.convert("RGB")
                    w, h = im.size
                    d = ImageDraw.Draw(im)
                    for y in range(0, h, 100):
                        col = (255, 220, 0) if y % 200 == 0 else (0, 220, 255)
                        d.line([(0, y), (w, y)], fill=col, width=2 if y % 200 == 0 else 1)
                        if y % 200 == 0:
                            d.rectangle([4, y + 2, 92, y + 28], fill=(0, 0, 0))
                            d.text((8, y + 2), str(y), fill=(255, 220, 0), font=rfont)
                    d.rectangle([w - 130, 4, w - 4, 34], fill=(0, 0, 0))
                    d.text((w - 124, 6), f"{p.stem} {h}", fill=(255, 255, 255), font=rfont)
                    scale_h = round(cw * h / w)
                    tile = im.resize((cw, scale_h)) if scale_h <= ch else im.resize((round(w * ch / h), ch))
                    ox = (k % 5) * cw + (cw - tile.width) // 2
                    oy = (k // 5) * ch
                    canvas.paste(tile, (ox, oy))
            rout = sh_dir / f"ruler_{s:02d}.jpg"
            canvas.save(rout, quality=88)
            print(f"Built {rout.name}")


if __name__ == "__main__":
    main()
