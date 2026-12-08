# Visual & Audio QA Checklist (Mandatory Before Full Encode)

Never encode a full `2,000–5,000` frame batch without inspecting both contact sheets and full-res sample frames.

## 1. Panel Scanning & Crop Inspection (`review/plates_preview.jpg`)
- **Measure Bounds First:** Run `python3 tools/scan_bounds.py ./raw` to find exact non-white vertical panel Y-ranges and exact strip heights. Use `crop=iw:ih:0:0` or `crop=940:ih-Y:0:Y` for full-tail crops to prevent FFmpeg off-by-1 rounding failures.
- **Zero Stray Speech Bubbles:** No clipped white speech bubble edges, bubble tails, or half-cut original subtitle letters (`"GASP"`, `"SP"`, `"WAIT!!"`).
- **Edge Sharpness:** All cropped plates should pass through Lanczos + gentle sharpening (`unsharp=5:5:0.75:3:3:0.35`).
- **Complete Ending Titles:** Multi-strip logos split across tap-scrolling pages (`p134 + p135` or `p006 + p007`) must be vertically stacked (`vstack`) before cropping so title artwork isn't sliced in half.

## 2. Anti-Blur Framing & End-Card Lock (`src/core/lib.js` -> `drawPlate`)
- Check resolution & aspect ratio (`ir = width / height`) of every crop:
  - Tall native plates (`ir <= 0.78`): Full-bleed cover-fit, zoom strictly capped (`<= 1.07x`).
  - Short/wide plates (`ir > 0.78` or height `< 1400px`): **Never stretch 4x vertically!** `drawPlate()` caches a blurred ambient canvas (`img._amb`) once per image and frames the crisp art (`actualW x fh`, centered around `y = 775`) cleanly above captions.
- **End-Card Square Rule (`aspect > 0.78`):** Always crop `"To be continued..."` cards near-square (e.g. `940x960`) so publisher logos stay centered inside the floating box instead of stretching into full-bleed mode and colliding behind captions.
- Keep all pills, characters, emblems, and cropped frames **above `y = 1310`** so captions at `CAP.y = 1545` never collide with heads or title graphics.

## 3. Pre-Render Contact Sheet (`review/all.jpg`) & Full-Res Sampling
1. Capture 2 sample frames per shot (`0.35` and `0.78` progress) -> stitch via `node tools/server_render.mjs sheet 11`.
2. Read `review/all.jpg` AND inspect at least 4–6 individual full-res frames (`review/sheet_raw/s00xx.jpg`)—especially wide framed shots (`p05_baby`, eyes, altars), glow overlays, and the final end card.
3. Verify pure pitch-black `#000000` end cards don't create faint gray bounding box edges against `#05060A` canvas (fill canvas `#000000` before `drawPlate` if using black background plates).

## 4. Audio Check (`tools/mix.py` & `tools/tts.py`)
- Verify `WordBoundary` coverage (`words.txt`) — Devanagari requires `\u0900-\u097F` normalization and `।` (`\u0964`) sentence termination in `tts.py`.
- Confirm transition variety: No two adjacent cuts should rely on generic repeated `whoosh` sweeps.
- Listen directly to rendered voice samples (`narration.wav` / test clip) before committing a multi-minute render to verify casual Hinglish flow.
