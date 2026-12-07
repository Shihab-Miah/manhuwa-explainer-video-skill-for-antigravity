# AGENTS.md — Onboarding Manifest for AntiGem / Claude / Gemini Agents

When a user drops this repo into a workspace or tells you to follow `manhuwa-explainer-video-skill-for-antigravity`, read this document completely before executing any video generation task.

---

## 1. Mandatory Non-Negotiable Rules
1. **Never Use Doodles on Manhwa/Manga Stories:** Unless the user explicitly requests `Stick Story` / `Tall Tale` cartoons, use clean, bubble-free cropped artwork from the comic composited through `templates/manhwa-explainer/`.
2. **Never 4x Stretch Short/Wide Panels:** `drawPlate()` in `src/core/lib.js` inspects `img.width / img.height`. Keep `zoom <= 1.07` everywhere. Never bypass `drawPlate()` framed rendering for horizontal panels (`ir > 0.78`), because stretching a `940x360` slice to `1080x1920` destroys line crispness.
3. **Read ALL Comic Panels Before Scripting:** Always stitch chapter strips into numbered `5x2` sheets (`tools/scrape_strips.py`) and read every single sheet visually via `read_file` before writing `script.json`. Watching the explainer must be equivalent to having read the full chapter.
4. **No Arbitrary 1-Minute Cap:** Adapt full chapter depth naturally (`100s–180s+` if the chapter is dense); skip only unimportant filler chatter.
5. **No Unrequested "Follow" CTAs:** Never add `"Follow for Part X"` buttons or speech lines unless the user explicitly asks for a CTA on that chapter.
6. **Never Repeat `whoosh` Transitions:** Pair distinct visual transitions (`trans`: `'shutter' | 'crimson' | 'cyan' | 'dark' | 'white'`) with context-matched SFX (`shutter`, `riser`, `blade`, `zap`, `bloodSlash`, `celloLow`, `stoneGrind`, `nagaBell`, `footsteps`, `swishDeep`, `slam`, `gun`, `roar`, `crunch`, `crack`, `thud`, `heartbeat`).
7. **Natural Modern Hinglish (Never Sanskritized Hindi):** When targeting Hindi audio (`hi-IN-MadhurNeural` + English captions), read `docs/HINDI_TTS_GUIDE.md` first! Mix everyday casual Hindi verbs/grammar in Devanagari with modern English nouns/verbs in Latin script.

---

## 2. Exact Tool & Script Contracts

| Component | Path | Key Responsibility |
|---|---|---|
| Visual Engine | `src/core/lib.js` | `W=1080, H=1920, FPS=30`, anti-blur `drawPlate()`, `drawSpeedLines()`, `pill()`, `glow()` |
| Subtitle Engine | `src/core/captions.js` | `buildCaptions(script)` auto-detects Devanagari `\u0900-\u097F` vs English `words.json` and spreads English caption chunks across spoken Hindi timestamps |
| Shot Host | `src/main.js` | Dynamic image preloader (`ASSETS`), `drawTransitionOverlay(trans, lt)`, exposes `window.OP` (`ready`, `duration()`, `draw(t)`, `frame(t,q)`, `shots()`, `captions()`, `cues()`, `meta()`) |
| Voice Synth | `tools/tts.py` | Synthesizes `script.json` (`voice`, `rate`, `pitch`, `lead`, `gap`, `outro`), preserves Devanagari `\u0900-\u097F` and splits on `.?!।`, writes `data/{narration.wav, lines.json, words.json, words.txt}` |
| Studio Mixer | `tools/mix.py` | Normalizes voice (`-18 dB`), ducks music (`-23 dB`) & evolving ambience (`-25 dB`), overlays 17 procedural SFX cues -> `data/mix.wav` |
| Render Server | `tools/server_render.mjs` | Zero-dep HTTP bridge (`serve`), FFmpeg sheet grid (`sheet`), FFmpeg `libx264 -crf 18 -pix_fmt yuv420p` + `aac 192k` (`encode`) |

---

## 3. Termux / Android Execution Rules
- **Browser Capturing via `browser_mcp`:** Always run `termux-wake-lock` before starting, use ports outside `8767` (e.g. `PORT=18775`), open `?capture=1`, call `browser_lock`, and run **top-level `await`** in `browser_eval_js` (NEVER wrap in `(async()=>{})()` IIFE which returns `{}`).
- **32.0s `browser_eval_js` Timeout Protection:** Never capture more than **140–170 frames per `browser_eval_js` call** (`140` when blur-framed plates dominate).
- **Anti-Compaction Continuity:** Before `/compact` or pausing mid-series, write/update `SERIES_CONTEXT.md` + `BUILD_MANIFEST.md` in the project directory AND emit an `antigem-memory` block referencing both files so zero context is lost across sessions.
