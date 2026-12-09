# Solo Farming In The Tower — Build & Context Manifest

> For any fresh or post-`/compact` AI session: Read this file + `SERIES_CONTEXT.md` to
> restore **100% of architecture, user rules, code interfaces, exact file paths,
> audio/video pipeline recipes, and story state** without guessing or losing context.

## 1. User's Strict Creative & Technical Rules
1. **Visual Aesthetic:** Clean, bubble-free cropped *Solo Farming In The Tower* manhwa
   artwork (Aqua Manga `.cbz` panels). **Never** use cartoon/doodle vector characters.
2. **Anti-Blur Framing Rule (Learned Ep. 1 -> V2):**
   - **NEVER** cover-stretch short/wide subpanels (`width / height > 0.78`, e.g.,
     `940x350` crops) to fill `1080x1920` height (~4x stretch + zoom = blurry!).
   - Wide/short plates are rendered inside sharp `1:1` ink clarity inside a floating
     framed viewport (`actualW x fh`, centered around `y = 775` cleanly above
     `CAP.y = 1545`) over a darkened blurred ambient copy of the same image
     (`ctx.filter = 'blur(36px) brightness(0.28) saturate(1.25)'`).
   - Re-crop all assets using FFmpeg `lanczos` + `unsharp=5:5:0.75:3:3:0.35`, and
     strictly cap zoom drift within `1.00 .. 1.07x` (`0.92 .. 1.06` in framed mode).
3. **Chapter Completeness (No Arbitrary 1-Minute Cap):**
   - Let every chapter run at its natural storytelling depth (e.g., ~2+ mins) so
     watching equals reading the entire manhwa chapter.
4. **Audio, Narration & English Subtitles (Hindi Reach Mode — V2.1 Conversational Hinglish):**
   - Narration uses **`hi-IN-MadhurNeural`** (`edge-tts`, `rate: "+7%"`, `pitch: "+2Hz"`,
     `WordBoundary` enabled, SHA-1 cache in `data/tts_cache/`).
   - **Never use stiff/Sanskritized Hindi.** Use code-switched urban Hinglish:
     everyday Devanagari connectives/verbs + Latin English nouns/verbs, with phonetic
     Devanagari for tricky silent-vowel loanwords (`डंजन` / `डंजन्स`). Use commas `,`
     instead of `...` ellipses.
   - Captions stay in **crisp high-contrast English** (`CAP = { y: 1545, size: 120,
     maxW: 930 }`, `Inter-Black.otf`).
   - **Never repeat generic `whoosh` transitions.** Match visual transitions and audio
     cues to every cut's mood.
5. **Reusable GitHub Skill & Template Repo:**
   - Published publicly at `https://github.com/Shihab-Miah/manhuwa-explainer-video-skill-for-antigravity`
     (local staging: `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/manhuwa-explainer-video-skill-for-antigravity`).
6. **Ending CTA Rule:** Do **NOT** append `"Follow for Part X"` CTAs unless explicitly
   requested for a specific chapter.
7. **Storage Offload:** After final verdict, move finished `[Name]_V[Version]_[YYYYMMDD_HHMM].mp4`
   files to `/sdcard/Download/solo-farming-tower-series/` and clean `renders/`,
   `data/*.wav`, `data/tts_cache`.

## 2. Directory Layout & File Contracts
- **Root:** `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/scratch/solo-farming-tower-series/`
  - Offloaded Final MP4 Exports: `/sdcard/Download/solo-farming-tower-series/`
  - `SERIES_CONTEXT.md` — Story arc progress & Tapas chapter map
  - `BUILD_MANIFEST.md` — This full technical reference
  - `ep1/` — Episode 1 project folder
    - `index.html` — Loads `Inter-Black.otf` / `Inter-ExtraBold.otf`,
      `<canvas id="cv" width="1080" height="1920">`, imports `src/main.js`
    - `script.json` — `{ title, version, voice, rate, lead, outro, gap, music,
      sources, lines: [{ text, caps }] }`
    - `assets/*.jpg` — Clean bubble-free Lanczos+unsharp cropped manhwa plates
    - `data/{narration.wav, lines.json, words.json, words.txt, cues.json, mix.wav}`
    - `src/core/lib.js` — `W=1080, H=1920, FPS=30`, `C`, easing fns (`eo, eio, eob,
      seg, lerp`), `drawPlate(img, t, opts)`, `drawSpeedLines()`, `pill()`, `glow()`
    - `src/core/timing.js` — `loadTiming()`, `T`, `L(i)`, `Le(i)`, `Wd(w, line)`,
      `lineWords(i)`
    - `src/core/captions.js` — `buildCaptions(script)` (supports both English
      `WordBoundary` match & Hindi->English bilingual clause sync!), `drawCaption(t)`
    - `src/main.js` — Loads `ASSET_NAMES`, builds `OP = { ready, duration(), draw(t),
      frame(t,q), shots(), captions(), cues(), meta() }`, renders transitions
    - `src/shots.js` — `buildShots(imgs)` returning `{ shots, cues, meta }`
    - `tools/tts.py` — `python3 tools/tts.py ep1` (`edge-tts` synthesis ->
      `narration.wav` + timings; patched with Devanagari `\u0900-\u097F` word
      normalization + `।` `\u0964` Hindi sentence terminator support)
    - `tools/mix.py` — `python3 tools/mix.py ep1` (ducked narration `-18dB`,
      score `-23dB`, ambience `-25dB`, SFX synth palette -> `mix.wav`)
    - `tools/server_render.mjs` — `PORT=18775 node tools/server_render.mjs serve` /
      `sheet [cols]` / `encode <Out.mp4>`
    - `review/{plates_preview.jpg, all.jpg, cover.jpg, qa_*.jpg, frames_raw/}`
    - `renders/SoloFarming_Ep1_Ch1_V1.0.0_20261209.mp4`

## 3. Verified Termux / Android Render Workflow (`aarch64`, Python 3.14, Node 26)
1. **Acquire Manhwa Strips:**
   - **Local Mihon `.cbz` (Chapter 1 ready!):** Located at
     `/storage/emulated/0/emulated/downloads/Aqua Manga (EN)/Solo Farming In The Tower/`
     (`Chapter 1_9b2e73.cbz`). Extract cleanly with
     `python3 ../manhuwa-explainer-video-skill-for-antigravity/templates/manhwa-explainer/tools/extract_cbz.py --cbz "<file.cbz>" --out-raw ./raw --out-sheets ./sheets`
     (auto-skips `1x1` spacers & SVG promo entries).
2. **Audio & Word Timings:** `python3 ep1/tools/tts.py ep1` -> inspect
   `ep1/data/words.txt`.
3. **WebView Frame Capture (`browser_mcp`):**
   - Run `termux-wake-lock`. Start `PORT=18775 node tools/server_render.mjs serve`
     (avoid port `8767`!).
   - Open `http://127.0.0.1:18775/index.html` (`new_tab: true`), call
     `browser_lock(locked=true, tab_id)`.
   - Verify `OP.ready`, sweep `draw(t)` every `0.25s`, POST `/api/cues`, push
     ~100–300 `/api/frame/:idx` frames per `browser_eval_js` batch (top-level `await`,
     NO IIFE!).
   - **Visually inspect `review/all.jpg` + sample full-res frames via `read_file` BEFORE
     rendering full batch!** Fix any bubble edge, blur, or caption overlap.
   - Full render via sequential `browser_eval_js` calls (top-level `await`, NO IIFE!).
     Keep each batch to **140–170 frames** (strictly under `browser_eval_js` 32.0s
     timeout; heavy speed-line scenes keep <=150 frames).
   - Release lock, close tab, kill Node daemon, encode via
     `node tools/server_render.mjs encode <Name_V...mp4>`, verify via `ffprobe`,
     inspect QA frames; once final **PASS** verdict is given, **move** finished
     `.mp4` exports to `/sdcard/Download/solo-farming-tower-series/` and clean
     `review/frames_raw`, `review/sheet_raw`, `renders/`, `data/*.wav`, and
     `data/tts_cache/`.

## 4. Episode 1 (`ep1/`) Reference Crop Map (`19` Plates from Chapter 1 `9b2e73`)
- Tall full-bleed plates: `p002`–`p019` (all 900px wide, heights 7,775–15,246px)
- Landscape cover plate: `p001` (900x598px — rendered inside framed viewport, NOT stretched)
- All plates converted webp→jpg, lanczos+unsharp sharpened

## 5. Rendered Outputs & Handoff Verification
- **Episode 1 V1.0.0:**
  `/sdcard/Download/solo-farming-tower-series/SoloFarming_Ep1_Ch1_V1.0.0_20261209.mp4`
  (`64.51 s`, `30.73 MB`, `1080x1920`, `30 fps`, H.264 Main@4.0 `yuv420p tv` +
  AAC LC `192k` `48 kHz`, verified via `ffprobe` + post-encode MP4 QA)
- **All QA frames:** `review/qa_02s.jpg`, `review/qa_16s.jpg`, `review/qa_32s.jpg`,
  `review/qa_48s.jpg` — sharp, no blur, correct framed viewports, clean caption
  placement above `y = 1310`.

## 6. Series Status
- **Chapter 1:** ✅ Complete, verified, offloaded
- **Chapter 2+:** ⏸️ Waiting for user to provide `.cbz` files or panel images
  (not yet available offline in Aqua Manga directory)
