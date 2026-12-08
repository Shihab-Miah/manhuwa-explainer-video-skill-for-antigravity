# Manhuwa Explainer Video Skill for Antigravity

A complete, code-driven pipeline and skill pack for **AntiGem / Antigravity / Claude Code / Gemini CLI** agents and creators to turn **manhwa, manga, and webtoon chapters** into crisp vertical **`1080x1920`, `30 fps` H.264 + AAC** explainer videos—complete with anti-blur framing, scene-specific VFX/transitions, multi-layer procedural audio (`$0`, zero paid APIs required), and **natural conversational Hinglish voiceover + synced English subtitles**.

> If you load this repository into a fresh workspace or point an AI coding agent at `README.md` + `AGENTS.md` + `skills/faceless-shorts/`, both beginners and fresh agents inherit the entire workflow, fixes, scripts, and QA standards cleanly.

---

## Why This Pipeline Exists (Key Lessons Baked In)

1. **Match the Comic's True Visual Tone:** Never put cute round doodle/stick-figure vectors onto dark, gritty manhwa series. Composite clean, bubble-free cropped comic artwork with camera pans, zoom punches, screen shakes, speed lines, glow flares, and particle dust.
2. **Zero 4x Stretch Blur on Wide/Short Panels:** Vertical webtoons often contain wide or short subpanels (`e.g. 940x360 px`). Stretching a `360px` strip to fill `1920px` height and zooming `1.16x` causes visible pixel blur. This engine's `drawPlate()` (`src/core/lib.js`) automatically renders plates with aspect `> 0.78` inside sharp `1:1` floating manga viewports (`<= 1.06x` zoom) over a dark blurred ambient copy of the artwork—keeping every ink line sharp.
3. **Never Repeat Generic `whoosh` Cuts:** Every transition is matched to the story context—visual cuts (`shutter`, `crimson`, `cyan`, `dark`, `white`) pair with a 17-SFX synthesis library (`shutter`, `riser`, `blade`, `zap`, `bloodSlash`, `celloLow`, `stoneGrind`, `nagaBell`, `footsteps`, `swishDeep`, `slam`, `gun`, `roar`, `crunch`, `crack`, `thud`, `heartbeat`) and dynamic evolving room/cavern ambience.
4. **Full Chapter Completeness (No Arbitrary 1-Minute Cap):** Let each chapter run at its natural narrative depth (~2+ min if needed) so watching equals having read the entire manhwa chapter—keep every twist, joke, and motive while cutting unimportant filler.
5. **Natural Urban Conversational Hinglish TTS + English Subtitles:** Avoid stiff Sanskritized Hindi words like *पाताल*, *अमानवीय*, *चेतावनी अनसुनी*, *सिंहासन*. Use **code-switched Hinglish** (everyday Hindi connectives/verbs in Devanagari paired with authentic English nouns/verbs in Latin script) with `hi-IN-MadhurNeural` (`rate: +7%`, `pitch: +2Hz`), plus Devanagari-aware clause timing so crisp English captions stay synced on screen. See [`docs/HINDI_TTS_GUIDE.md`](docs/HINDI_TTS_GUIDE.md).

---

## Repository Structure

```text
├── README.md                              # Overview, setup & end-to-end guide
├── AGENTS.md                              # Instant agent onboarding & strict operating rules
├── skills/faceless-shorts/
│   ├── SKILL.md                           # Updated skill instructions for AntiGem/Antigravity
│   └── references/termux-android.md       # Android Termux WebView capture & edge-tts guide
├── docs/
│   ├── HINDI_TTS_GUIDE.md                 # Hinglish code-switching research & voice tuning
│   ├── VISUAL_QA_CHECKLIST.md             # Contact-sheet & full-res visual audit checklist
│   └── GEMINI_RULES_SNIPPET.md            # Drop-in rules for ~/.gemini/config/GEMINI.md
└── templates/manhwa-explainer/            # Ready-to-copy project template
    ├── index.html                         # 1080x1920 WebView canvas host
    ├── script.sample.json                 # Sample Hinglish narration + English `caps`
    ├── fonts/                             # Bundled Inter-Black & Inter-ExtraBold (SIL OFL)
    ├── src/
    │   ├── main.js                        # Dynamic asset loader & transition shaders
    │   ├── shots.sample.js                # Annotated shot sequencer (`ASSETS` + `buildShots`)
    │   └── core/
    │       ├── lib.js                     # Anti-blur `drawPlate()`, speed lines, easing math
    │       ├── timing.js                  # `L`, `Le`, `Wd`, `lineWords` timing accessors
    │       └── captions.js                # English exact match + Hindi->English clause sync
    └── tools/
        ├── scrape_strips.py               # Strip downloader + 5x2 labeled contact sheets
        ├── extract_cbz.py                 # Offline Mihon/local .cbz -> overlapped strips + sheets
        ├── scan_bounds.py                 # Fast Y-bound & white-gutter scanner prior to cropping
        ├── crop_plates.py                 # Lanczos + edge-preserving unsharp cropper
        ├── tts.py                         # Unicode/Hindi `edge-tts` + SHA-1 cache + WordBoundary
        ├── mix.py                         # 4-layer ducked voice/music/ambience/SFX mixer
        └── server_render.mjs              # Local WebView HTTP bridge + FFmpeg encoder
```

> **Live Multi-Chapter Production Example:** Check out the [`dungeon-odyssey`](https://github.com/Shihab-Miah/manhuwa-explainer-video-skill-for-antigravity/tree/dungeon-odyssey) branch for complete real-world Episode 1–5 scripts, crop coordinates, shot sequencers, and chapter READMEs!

---

## Quick Start (Termux / Android or Linux / macOS)

### 1. Install Prerequisites
- **FFmpeg**, **Node.js (v18+)**, and **Python 3 (v3.10+)**
- Python audio/TTS packages:
  ```bash
  pip install edge-tts numpy scipy
  ```
- *(Optional — Recorded-Bank Foley & Ambience via [`earshot`](https://github.com/Leonxlnx/earshot), offline CPU only)*: On Termux install `pkg install -y python-soxr && pip install soundfile` first, then `pip install --no-deps "earshot @ git+https://github.com/Leonxlnx/earshot"` (`earshot make "..." -o sfx.wav`). See [`skills/faceless-shorts/references/termux-android.md`](skills/faceless-shorts/references/termux-android.md).
- *(Termux Android only)*: Enable **Browser Automation MCP** in AntiGem (**App Settings -> MCP -> Presets -> Browser Automation MCP**) and activate `termux-wake-lock` before long renders.
- Copy `skills/faceless-shorts/` into your `~/.gemini/config/skills/faceless-shorts/` folder so your agent auto-detects the skill!

### 2. Start a New Episode From Template
```bash
cp -r templates/manhwa-explainer my-series/ep1
cd my-series/ep1
```

### 3. Inspect All Chapter Panels (Do Not Skip!)
Use **either** local offline Mihon `.cbz` chapters (`tools/extract_cbz.py`, recommended—works on `720p+` offline webp/jpg with 160px overlap so long strips never clip mid-panel) **or** `tools/scrape_strips.py`:
```bash
# Option A: Local Mihon/device .cbz archive (fast, offline, zero network limits)
python3 tools/extract_cbz.py --cbz "/sdcard/.../Chapter 6.cbz" --out-raw ./raw --out-sheets ./sheets

# Option B: Public web URL strips
python3 tools/scrape_strips.py --url "<PUBLIC_FREE_EPISODE_URL>" --out-raw ./raw --out-sheets ./sheets
```
Read all `sheets/sheet_*.jpg` in full sequence so **no plot turn, visual gag, or cliffhanger is missed**.

### 4. Crop Clean Bubble-Free Plates & Sharpen
Scan non-white vertical artwork bands first (`python3 tools/scan_bounds.py ./raw`) so crops avoid blank white webtoon gutters and 1px height rounding issues, define `crops.json` (`crop=iw:ih:0:0` or `crop=940:ih-Y:0:Y` for full tails), and run:
```bash
python3 tools/crop_plates.py ./raw crops.json
```
Visually check `review/plates_preview.jpg` before proceeding.

### 5. Write Conversational Hinglish Script & Synthesize Voice
Copy `script.sample.json` -> `script.json` following [`docs/HINDI_TTS_GUIDE.md`](docs/HINDI_TTS_GUIDE.md), then run:
```bash
python3 tools/tts.py .
```
Inspect `data/words.txt` and listen to slices of `data/narration.wav` to verify natural Hinglish flow before rendering video.

### 6. Build `src/shots.js`, Verify & Mix Audio
Rename `src/shots.sample.js` -> `src/shots.js`, declare `ASSETS` and context-matched `mkPlate` cuts, then launch the render server:
```bash
PORT=18775 node tools/server_render.mjs serve
```
In WebView / headless Chrome:
1. Open `http://127.0.0.1:18775/index.html?capture=1` and wait for `window.OP.ready === true`.
2. Push `{ duration: OP.duration(), meta: OP.meta(), cues: OP.cues() }` (`POST /api/cues`), then run `python3 tools/mix.py .` to synthesize `data/mix.wav`.
3. Capture sample sheet frames (`POST /api/sheetframe/:i`) -> `node tools/server_render.mjs sheet 11` -> visually inspect `review/all.jpg` and key full-size frames per [`docs/VISUAL_QA_CHECKLIST.md`](docs/VISUAL_QA_CHECKLIST.md).
4. Start autonomous capture inside WebView once via `OP.renderAll({ q: 0.92, concurrency: 4 })` and wait on `review/frames_done.flag` (`OP.warm()` + 4-way `toDataURL` pipeline streams ~12 fps in a single shot without 32s eval timeouts). Reuse core `earshot` stems in `<series_root>/sfx_bank/` via `tools/mix.py`.
5. Encode final `1080x1920` MP4:
   ```bash
   node tools/server_render.mjs encode MySeries_Ep1_V1.0.0_YYYYMMDD_HHMM.mp4
   ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate renders/MySeries_Ep1_V1.0.0_YYYYMMDD_HHMM.mp4
   ```

### YouTube Publishing Notes (Shorts vs. Long-Form Compilations)
- **YouTube Shorts Threshold (`<= 3:00` / `180 s`):** Vertical `9:16` episodes `<= 180s` qualify for YouTube Shorts; episodes exceeding `3:00` automatically upload as standard long-form videos. Remember that Shorts **longer than 60s** with third-party Content ID claims are blocked globally—our procedural `mix.py` audio avoids third-party music claims.
- **Merging Multi-Chapter Compilations:** Because all episodes share identical H.264/AAC specs (`1080x1920`, `30 fps`, `yuv420p`, `48 kHz`), `ffmpeg -f concat` merges chapters effortlessly with zero quality loss. Strip duplicate *"To be continued..."* cards and add chapter timestamps (plus optional `16:9` horizontal padded framing for desktop/TV binge sessions).

---

## Important Copyright Note
This repository provides **100% original code, pipeline tooling, documentation, and SIL-OFL Inter typography**. Never commit copyrighted comic strips or full anime/manhwa renders into public repositories; only keep cleaned/transformed assets strictly in your local workspace as needed.
