# AGENTS.md — Onboarding Manifest for AntiGem / Claude / Gemini Agents

When a user drops this repo into a workspace or tells you to follow `manhuwa-explainer-video-skill-for-antigravity`, read this document completely before executing any video generation task.

---

## 1. Mandatory Non-Negotiable Rules
1. **Never Use Doodles on Manhwa/Manga Stories:** Unless the user explicitly requests `Stick Story` / `Tall Tale` cartoons, use clean, bubble-free cropped artwork from the comic composited through `templates/manhwa-explainer/`.
2. **Never 4x Stretch Short/Wide Panels:** `drawPlate()` in `src/core/lib.js` inspects `img.width / img.height`. Keep `zoom <= 1.07` everywhere. Never bypass `drawPlate()` framed rendering for horizontal panels (`ir > 0.78`), because stretching a `940x360` slice to `1080x1920` destroys line crispness.
3. **Read ALL Comic Panels Before Scripting:** Always stitch chapter strips into numbered `5x2` sheets (`tools/scrape_strips.py`) and read every single sheet visually via `read_file` before writing `script.json`. Watching the explainer must be equivalent to having read the full chapter.
4. **No Arbitrary 1-Minute Cap:** Adapt full chapter depth naturally (`100s–180s+` if the chapter is dense); skip only unimportant filler chatter.
5. **No Unrequested "Follow" CTAs:** Never add `"Follow for Part X"` buttons or speech lines unless the user explicitly asks for a CTA on that chapter.
6. **Never Repeat `whoosh` Transitions:** Pair distinct visual transitions (`trans`: `'shutter' | 'crimson' | 'cyan' | 'dark' | 'white'`) with context-matched SFX (`shutter`, `riser`, `blade`, `zap`, `bloodSlash`, `celloLow`, `stoneGrind`, `nagaBell`, `footsteps`, `swishDeep`, `slam`, `gun`, `roar`, `crunch`, `crack`, `thud`, `heartbeat`)—or layer extra offline foley generated via `earshot make` when installed (`~/.gemini/config/skills/earshot/`).
7. **Natural Modern Hinglish (Never Sanskritized Hindi):** When targeting Hindi audio (`hi-IN-MadhurNeural` + English captions), read `docs/HINDI_TTS_GUIDE.md` first! Mix everyday casual Hindi verbs/grammar in Devanagari with modern English nouns/verbs in Latin script.

---

## 2. Exact Tool & Script Contracts

| Component | Path | Key Responsibility |
|---|---|---|
| Visual Engine | `src/core/lib.js` | `W=1080, H=1920, FPS=30`, anti-blur `drawPlate()` with per-image `img._amb` backdrop cache, `drawSpeedLines()`, `pill()`, `glow()` |
| Subtitle Engine | `src/core/captions.js` | `buildCaptions(script)` auto-detects Devanagari `\u0900-\u097F` vs English `words.json` and spreads English caption chunks across spoken Hindi timestamps |
| Shot Host | `src/main.js` | Dynamic image preloader (`ASSETS`), loads `script.json`, exposes `window.OP` (`ready`, `warm()`, `renderAll()`, `duration()`, `draw(t)`, `frame(t,q)`, `shots()`, `captions()`, `cues()`, `meta()`) |
| Strip Scraper | `tools/scrape_strips.py` | Downloads unlocked webcomic episodes and builds `5x2` numbered contact sheets |
| Local CBZ Extractor | `tools/extract_cbz.py` | Unpacks offline `.cbz` chapters (`160px` overlap) into `raw/`, `sheets/sheet_*.jpg`, and `100px`/`200px` native pixel-ruler sheets (`sheets/ruler_*.jpg`) |
| Strip Bound Scanner | `tools/scan_bounds.py` | Scans `raw/p*.jpg` at `40px` width via FFmpeg to reveal exact non-white artwork Y-bands & strip heights before authoring `crops.json` |
| Voice Synth | `tools/tts.py` | Synthesizes `script.json` (`voice`, `rate`, `pitch`, `lead`, `gap`, `outro`), caches lines in `data/tts_cache/`, preserves Devanagari `\u0900-\u097F` & `।`, writes `data/{narration.wav, lines.json, words.json, words.txt}` |
| Studio Mixer | `tools/mix.py` | Normalizes voice (`-18 dB`), ducks music (`-23 dB`) & evolving ambience (`-25 dB`), overlays procedural cues + shared/local `earshot` `.wav` stems (`../sfx_bank/`, `data/earshot_sfx/`) -> `data/mix.wav` |
| Render Server | `tools/server_render.mjs` | Zero-dep async HTTP bridge (`serve` + `/api/progress` + `review/frames_done.flag`), FFmpeg sheet grid (`sheet`), FFmpeg `libx264 -crf 18 -pix_fmt yuv420p` + `aac 192k` (`encode`) |

---

## 3. Termux / Android & Quota-Safe Execution Rules
- **Browser Capturing via `browser_mcp`:** Always run `termux-wake-lock` before starting, use ports outside `8767` (e.g. `PORT=18775`), open `?capture=1`, call `browser_lock`, and run **top-level `await`** in `browser_eval_js` (NEVER wrap in `(async()=>{})()` IIFE which returns `{}`).
- **Autonomous Single-Call Capture (`OP.renderAll()`):** After QA sheet approval, trigger `OP.renderAll({ q: 0.92, concurrency: 4 })` once in `browser_eval_js` and watch `review/frames_done.flag` via Node `fs.watch`. It pre-warms `img._amb` caches (`OP.warm()`) and streams frames at ~12 fps via fast `toDataURL` (avoid `canvas.toBlob()` in Android WebView, which is ~12x slower!), saving ~40 AI turns of quota. Keep `OP.frame` for QA sheets or manual chunking if needed.
- **FFmpeg Crop Precision & Square End Cards:** Run `python3 tools/scan_bounds.py ./raw` first, use `crop=iw:ih:0:0` or `crop=940:ih-Y:0:Y` for full/tail crops (avoids 1px rounding crashes), stack split titles cleanly via `vstack`, and keep `"To be continued..."` end cards near-square (`aspect > 0.78`, e.g., `940x960`) so publisher logos frame cleanly above `CAP.y`.
- **Sequential Multi-Chapter Execution & Offload Rule:** Finish chapters strictly one by one. Keep working files/renders inside the workspace during active editing and QA, then after final **PASS** verdict automatically **move** the finished `.mp4` to `/sdcard/Download/<project-name>/` (and clean `renders/`, `data/*.wav`, `data/tts_cache`) while updating `SERIES_CONTEXT.md` + `BUILD_MANIFEST.md`.
- **Anti-Compaction Continuity:** Before `/compact` or pausing mid-series, write/update `SERIES_CONTEXT.md` + `BUILD_MANIFEST.md` in the project directory AND emit an `antigem-memory` block referencing both files so zero context is lost across sessions.
