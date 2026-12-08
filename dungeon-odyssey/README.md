# Dungeon Odyssey — Hindi / Hinglish Manhwa Recap Series (Episodes 1–5)

This branch hosts the complete episode blueprints, scripts, crop maps, shot sequencers, and production manifests for **Episodes 1–5** of the *Dungeon Odyssey* manhwa explainer series (using the reusable engine on [`main`](https://github.com/Shihab-Miah/manhuwa-explainer-video-skill-for-antigravity)).

> **Video Backups (Google Drive + Anti-DMCA Note):** Copyrighted comic strips and full rendered `.mp4` binaries are stored externally on Google Drive rather than committed publicly into GitHub. Once uploaded from `/sdcard/Download/DungeonOdyssey_Videos/`, paste each Google Drive **"Anyone with the link -> Viewer"** URL into the table below so anyone browsing this repo can watch or download directly.

---

## Episodes Index (`1080x1920`, `30 fps`, H.264 + AAC)

| Episode | Page & Configs | Tapas Source | Version & Voice | Duration / Frames | Size | Google Drive Backup |
|---|---|---|---|---|---|---|
| **Episode 1** | [`ep1/`](ep1/README.md) | `episode/2763329` (138 strips) | `V2.0.0` Hindi (V2.1 Hinglish `script.json` included) | `160.27 s` (`4,808` frames) | `60.46 MB` | `<!-- Paste Google Drive Viewer Link for Ep 1 MP4 -->` *Pending Drive Upload* (`DungeonOdyssey_Ep1_Manhwa_Hindi_V2.0.0_20261208_0015.mp4`) |
| **Episode 2** | [`ep2/`](ep2/README.md) | `episode/2766767` (87 strips) | `V2.1.0` Hinglish + EN Subs | `199.77 s` (`5,993` frames) | `53.77 MB` | `<!-- Paste Google Drive Viewer Link for Ep 2 MP4 -->` *Pending Drive Upload* (`DungeonOdyssey_Ep2_Manhwa_Hindi_V2.1.0_20261208_0126.mp4`) |
| **Episode 3** | [`ep3/`](ep3/README.md) | `episode/2766769` (79 strips) | `V2.1.0` Hinglish + EN Subs | `148.57 s` (`4,457` frames) | `42.12 MB` | `<!-- Paste Google Drive Viewer Link for Ep 3 MP4 -->` *Pending Drive Upload* (`DungeonOdyssey_Ep3_Manhwa_Hindi_V2.1.0_20261208_0148.mp4`) |
| **Episode 4** | [`ep4/`](ep4/README.md) | `episode/2766772` (79 strips) | `V2.1.0` Hinglish + EN Subs | `126.77 s` (`3,803` frames) | `38.35 MB` | `<!-- Paste Google Drive Viewer Link for Ep 4 MP4 -->` *Pending Drive Upload* (`DungeonOdyssey_Ep4_Manhwa_Hindi_V2.1.0_20261208_0207.mp4`) |
| **Episode 5** | [`ep5/`](ep5/README.md) | `episode/2766774` (70 strips) | `V2.1.0` Hinglish + EN Subs | `152.17 s` (`4,565` frames) | `42.00 MB` | `<!-- Paste Google Drive Viewer Link for Ep 5 MP4 -->` *Pending Drive Upload* (`DungeonOdyssey_Ep5_Manhwa_Hindi_V2.1.0_20261208_0230.mp4`) |

---

## Rebuilding Locally from Any Episode Folder
1. Copy shared core templates (`src/core/`, `tools/`, `fonts/`) from `templates/manhwa-explainer/` on `main` into `dungeon-odyssey/epN/`.
2. Acquire unlocked strips into `./raw` via `python3 tools/scrape_strips.py --url "<EPISODE_URL>"`.
3. Crop clean bubble-free assets (`python3 tools/crop_plates.py ./raw crops.json`).
4. Synthesize audio (`python3 tools/tts.py .`) and mix multi-layer SFX/score (`python3 tools/mix.py .`).
5. Capture `30 fps` canvas frames (`tools/server_render.mjs serve`) and encode (`tools/server_render.mjs encode`).

For full continuity context across episodes, see [`SERIES_CONTEXT.md`](SERIES_CONTEXT.md) and [`BUILD_MANIFEST.md`](BUILD_MANIFEST.md).
