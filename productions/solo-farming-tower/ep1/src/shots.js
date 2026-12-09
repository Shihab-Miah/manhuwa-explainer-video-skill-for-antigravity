// Solo Farming In The Tower — shots.js
// Builds per-panel shot specs with motion parameters.
// Hold times match narration line durations (from tools/tts.py output).
import { W, H, C, clamp, lerp, eo, eio, seg } from './core/lib.js';

const ASSET_NAMES = [
  'p001', 'p002', 'p003', 'p004', 'p005', 'p006', 'p007', 'p008', 'p009',
  'p010', 'p011', 'p012'
];

// Per-panel shot spec: [trans, zoomStart, zoomEnd, panX, panY, forceFull, holdSeconds]
// trans: 'shutter'|'crimson'|'cyan'|'dark'|'white'|'none'
// holdSeconds = narration line duration for that panel (end - start)
const specs = [
  /* p001 cover  */ ['dark',    1.00, 1.02,  0, -0.02, false, 3.854],
  /* p002 tower  */ ['shutter', 1.00, 1.04,  0,  0.03, false, 5.168],
  /* p003 cat    */ ['crimson', 1.00, 1.05,  0, -0.04, false, 5.712],
  /* p004 tomato */ ['cyan',    1.00, 1.03,  0,   0,   true,  9.810],   // wide/short -> framed
  /* p005 stats  */ ['shutter', 1.00, 1.04,  0,  0.02, false, 5.311],
  /* p006 buy    */ ['crimson', 1.00, 1.06,  0, -0.03, false, 4.486],
  /* p007 bee    */ ['cyan',    1.00, 1.03,  0,  0.02, false, 5.209],
  /* p008 rabbits*/ ['shutter', 1.00, 1.04,  0, -0.02, false, 5.775],
  /* p009 quest  */ ['crimson', 1.00, 1.05,  0,  0.03, false, 6.131],
  /* p010 return */ ['cyan',    1.00, 1.03,  0, -0.03, false, 4.316],
  /* p011 coins  */ ['shutter', 1.00, 1.04,  0,  0.02, false, 3.187]
];

function buildShots(imgs) {
  const shots = [];
  const n = ASSET_NAMES.length;

  for (let i = 0; i < n; i++) {
    const img = imgs[ASSET_NAMES[i]];
    const spec = i < specs.length ? specs[i] : ['none', 1.00, 1.03, 0, 0, false, 2.6];
    const [trans, z0, z1, px, py, forceFull, hold] = spec;
    shots.push({
      name: ASSET_NAMES[i],
      img,
      trans,
      z0, z1, px, py, forceFull,
      hold,            // seconds each panel holds (matches narration line)
      pre: 0.25,       // transition lead-in
      post: 0.25       // transition lead-out
    });
  }

  return { shots, cues: [], meta: { totalPanels: n } };
}

export { buildShots, ASSET_NAMES };
