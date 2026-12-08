# Episode 2 — *The Naga King & The Missing Wedding Cash*

- **Source:** Tapas Official `episode/2766767` (`87` vertical strips)
- **Rendered Video File:** `DungeonOdyssey_Ep2_Manhwa_Hindi_V2.1.0_20261208_0126.mp4` (`199.77 s` / `5,993 frames`, `53.77 MB`, `1080x1920`, `30 fps`, H.264 + AAC)
- **Voice & Format:** `hi-IN-MadhurNeural` (`+7%`, `+2Hz`) conversational Hinglish + English subtitles (`44` cues, `42` shots, `38` sharpened plates)
- **Google Drive Backup:** `<!-- Paste Drive Share Link -->` *Pending upload from `/sdcard/Download/DungeonOdyssey_Videos/DungeonOdyssey_Ep2_Manhwa_Hindi_V2.1.0_20261208_0126.mp4`*
- **Included Files:** [`index.html`](index.html), [`script.json`](script.json), [`crops.json`](crops.json), [`src/main.js`](src/main.js), [`src/shots.js`](src/shots.js)

## Story Summary
1. **Healed & News Broadcast:** Jin-Woo wakes up fully healed from the snake venom, carries injured Yoon-Joo out of Floor 1, and watches breaking news clear him of penalty fees via the crew's camera footage.
2. **Adoptive Family Bonds:** Returning with wedding cash for sister Hyunji, Jin-Woo clashes with his stepfather—who bans him from risking his life because *"you ARE part of this family."*
3. **`[Naga Labyrinth]` Awakening:** In his bedroom, a glowing snake tattoo opens a green game window (`Rank 1, Durability 41/1,050`). Touching `Portal (On standby 1/1)` shatters space, pulling him back beneath the stone serpent statue.
4. **Crowned & Robbed:** After blinding the snake with his coat, the ancient Herald crowns him **New King of the Naga** and leaves. Jin-Woo dives back through his bedroom portal just before Hyunji walks in—only to realize he left the wedding cash in his coat pocket while a winged **Imp** inside the rift steals it (`KEHEHE`)!

## Production & QA Notes
- Verified strip panel Y-bounds via `ffmpeg scale=40:-1` before setting [`crops.json`](crops.json) (preventing top white padding bleed on `p09_hyun_fear`, `p10_jin_tense`, `p27_jin_angry`).
- Fixed `main.js` bootstrap to pass `script.json` directly into `buildCaptions()` so gold-and-white English subtitles display across Hindi narration.
- Added `img._amb` offscreen ambient blur caching in `lib.js` and 4-way HTTP pipelining.
