# Termux / Android Rendering & TTS Guide

When running `faceless-shorts` on Termux (`aarch64` Android, Python 3.14), `scripts/setup.sh` will fail because `espeakng-loader` lacks Android wheels, PyPI `onnxruntime` does not ship Android wheels, and desktop Chrome is absent. Use this verified pipeline instead (always ask user permission before running `pkg install` / `pip install`):

1. **Dependencies**
   - `pkg install -y ffmpeg python-numpy python-scipy`
   - `pip install edge-tts`
   - *(Optional realistic SFX generation with [`earshot`](https://github.com/Leonxlnx/earshot), offline bank — no GPU/models)*: `pkg install -y python-soxr && pip install soundfile && pip install --no-deps "earshot @ git+https://github.com/Leonxlnx/earshot"` (uses pure Python/scipy when `numba` is absent; on Python 3.14 Android without `clang`/`objdump`, patch `soundfile.py`'s fallback `elif _sys.platform in ('linux', 'android'):` so `libsndfile.so` resolves; verify via `earshot doctor` + `earshot make "step on stone" -o test.wav`).
2. **Offline Mihon `.cbz` Chapter Extraction**
   - Prefer local Mihon `.cbz` chapters when available (`python3 tools/extract_cbz.py --cbz "/storage/.../Chapter N.cbz" --out-raw ./raw --out-sheets ./sheets`). It automatically skips `1x1` tracking pixels and non-image HTML/SVG entries, keeps `160px` vertical overlap on tall strips, and generates native pixel `ruler_*.jpg` sheets for one-shot `crops.json` precision. Place reusable `earshot` stems in `<series_root>/sfx_bank/` so `tools/mix.py` loads them automatically across episodes.
3. **Voiceover + Exact Word Timestamps (`edge-tts`)**
   - Use `edge_tts.Communicate(sentence, voice, rate=..., pitch=..., boundary="WordBoundary")` with SHA-1 per-line caching (`data/tts_cache/`), a `0.55s` throttling pause, and 6x retry/backoff (falling back to `+0Hz` pitch on final retries) to handle transient WebSocket `1006` drops.
   - Verified English voice: `en-US-ChristopherNeural`. Verified Hinglish voice: `hi-IN-MadhurNeural` (`rate="+7%"`, `pitch="+2Hz"`). Avoid `en-US-AndrewMultilingualNeural` (often closes with `ConnectionClosedBeforeAudio` 1006).
   - Convert MP3 to 24 kHz mono PCM via `ffmpeg`, trim silence, and map `WordBoundary` offsets directly into `data/lines.json` and `data/words.json` (no Whisper required).
4. **Frame Capture via `browser_mcp` WebView**
   - Serve the project on `127.0.0.1` (outside `8767`, e.g. `18775`) via a local Node HTTP server accepting `POST /api/frame/:idx` and `POST /api/sheetframe/:idx`.
   - Lock the tab (`browser_lock`), open `?capture=1` (`browser_open_url`), capture QA sheets first, then run **one single `browser_eval_js` call `OP.renderAll({ q: 0.92, concurrency: 4 })`** and watch `review/frames_done.flag` via Node `fs.watch` (no `sleep`).
   - `OP.warm()` pre-renders all `img._amb` offscreen blurs first, and `OP.renderAll()` uses synchronous `toDataURL('image/jpeg', 0.92)` (~12 fps) — avoid `canvas.toBlob()` on Android WebView, which runs ~12x slower due to async compositor locks.
   - Scan panel Y-bounds first with `python3 tools/scan_bounds.py ./raw`, assemble contact sheets (`review/all.jpg`), check square end-card crops (`aspect > 0.78`), and encode the final MP4 with `ffmpeg`.
