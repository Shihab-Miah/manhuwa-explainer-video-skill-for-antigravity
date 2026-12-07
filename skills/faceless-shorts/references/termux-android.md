# Termux / Android Rendering & TTS Guide

When running `faceless-shorts` on Termux (`aarch64` Android, Python 3.14), `scripts/setup.sh` will fail because `espeakng-loader` lacks Android wheels, PyPI `onnxruntime` does not ship Android wheels, and desktop Chrome is absent. Use this verified pipeline instead (always ask user permission before running `pkg install` / `pip install`):

1. **Dependencies**
   - `pkg install -y ffmpeg python-numpy python-scipy`
   - `pip install edge-tts`
2. **Voiceover + Exact Word Timestamps (`edge-tts`)**
   - Use `edge_tts.Communicate(sentence, voice, rate=..., pitch=..., boundary="WordBoundary")` with SHA-1 per-line caching (`data/tts_cache/`), a `0.55s` throttling pause, and 6x retry/backoff (falling back to `+0Hz` pitch on final retries) to handle transient WebSocket `1006` drops.
   - Verified English voice: `en-US-ChristopherNeural`. Verified Hinglish voice: `hi-IN-MadhurNeural` (`rate="+7%"`, `pitch="+2Hz"`). Avoid `en-US-AndrewMultilingualNeural` (often closes with `ConnectionClosedBeforeAudio` 1006).
   - Convert MP3 to 24 kHz mono PCM via `ffmpeg`, trim silence, and map `WordBoundary` offsets directly into `data/lines.json` and `data/words.json` (no Whisper required).
3. **Frame Capture via `browser_mcp` WebView**
   - Serve the project on `127.0.0.1` (outside `8767`, e.g. `18775`) via a local Node HTTP server accepting `POST /api/frame/:idx` and `POST /api/sheetframe/:idx`.
   - Lock the tab (`browser_lock`), open `?capture=1` (`browser_open_url`), and stream frames via `browser_eval_js` using top-level `await` (never an IIFE) + `fetch('/api/frame/' + i, { method: 'POST', body: OP.frame(i / FPS, 0.92) })`.
   - Keep `browser_eval_js` render loops to **~140–170 frames per batch** (lower `140` when ambient blur filters dominate) so each call finishes cleanly within the 32s evaluation timeout.
   - Assemble contact sheets (`review/all.jpg`) and encode the final MP4 with `ffmpeg`.
