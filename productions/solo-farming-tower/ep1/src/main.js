// Solo Farming In The Tower — main.js
// Canvas renderer: loads assets, builds shots, draws frames for browser_mcp capture.
import { W, H, FPS, C, clamp, lerp, eo, eio, seg, drawPlate, drawSpeedLines, pill, glow } from './core/lib.js';
import { buildShots, ASSET_NAMES } from './shots.js';
import { buildCaptions, drawCaption } from './core/captions.js';
import { L, Le, loadTiming } from './core/timing.js';

const canvas = document.getElementById('cv');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

let imgs = {};          // name -> HTMLImageElement
let shots = [];         // shot specs
let captions = [];      // caption lines
let wordsLoaded = false;
let ready = false;

let duration = 0;

// ---------- asset loading ----------
function loadImage(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = path;
  });
}

async function loadAssets() {
  const assets = {};
  await Promise.all(ASSET_NAMES.map(async (name) => {
    try {
      assets[name] = await loadImage(`assets/${name}.jpg`);
    } catch (e) {
      console.warn('failed to load', name, e);
    }
  }));
  imgs = assets;
}

// ---------- timing / shots ----------
let shotStartTimes = []; // cumulative start time per shot

function computeShotTimeline() {
  shotStartTimes = [];
  let t = 0;
  for (const s of shots) {
    shotStartTimes.push(t);
    t += s.pre + s.hold + s.post;
  }
  duration = t;
}

// shot index active at time t
function shotIndexAt(t) {
  for (let i = shots.length - 1; i >= 0; i--) {
    if (t >= shotStartTimes[i]) return i;
  }
  return 0;
}

// local time within current shot (0..pre+hold+post)
function localTime(t, si) {
  const start = shotStartTimes[si];
  return clamp(t - start, 0, shots[si].pre + shots[si].hold + shots[si].post);
}

// ---------- transition overlays ----------
function drawTransitionOverlay(ctx, trans, lt) {
  // lt: local time within transition phase [0, pre]
  const p = clamp(lt / 0.25, 0, 1);
  const ease = 1 - Math.pow(1 - p, 3);
  ctx.save();
  switch (trans) {
    case 'shutter': {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W * ease, H);
      ctx.fillRect(W - W * ease, 0, W, H);
      break;
    }
    case 'crimson': {
      ctx.fillStyle = `rgba(120, 0, 0, ${ease * 0.85})`;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'cyan': {
      ctx.fillStyle = `rgba(0, 40, 60, ${ease * 0.8})`;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'dark': {
      ctx.fillStyle = `rgba(0, 0, 0, ${ease})`;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'white': {
      ctx.fillStyle = `rgba(255, 255, 255, ${ease * 0.9})`;
      ctx.fillRect(0, 0, W, H);
      break;
    }
  }
  ctx.restore();
}

// ---------- draw ----------
function draw(t) {
  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, W, H);

  const si = shotIndexAt(t);
  const s = shots[si];
  const lt = localTime(t, si);
  const phase = clamp(lt / (s.pre + s.hold), 0, 1); // 0..1 across pre+hold

  // transition in
  if (lt < s.pre) {
    drawTransitionOverlay(ctx, s.trans, lt);
  }

  // draw plate with motion
  const img = s.img;
  if (img && img.complete && img.naturalWidth > 0) {
    const z = lerp(s.z0, s.z1, eo(phase));
    const panX = s.px * (1 - eo(phase)) * 120;
    const panY = s.py * (1 - eo(phase)) * 120;
    drawPlate(ctx, img, t, { zoom: z, panX, panY, forceFull: s.forceFull });

    // subtle speed lines on high-energy shots
    if (s.trans === 'crimson' || s.trans === 'shutter') {
      drawSpeedLines(ctx, t, 10, 'rgba(79, 206, 232, 0.10)');
    }
  }

  // transition out
  if (lt > s.pre + s.hold) {
    const out = clamp((lt - (s.pre + s.hold)) / s.post, 0, 1);
    drawTransitionOverlay(ctx, s.trans, 1 - out);
  }

  // captions
  const lineIdx = Math.min(si, captions.length - 1);
  drawCaption(ctx, t, captions, 1);

  return { shot: si, phase, localTime: lt };
}

// ---------- OP object ----------
const OP = {
  ready: false,
  duration() { return duration; },
  draw(t) { return draw(t); },
  frame(t, q) {
    draw(t);
    return canvas.toDataURL('image/jpeg', q || 0.92);
  },
  shots() { return shots; },
  captions() { return captions; },
  cues() { return []; },
  meta() { return { W, H, FPS, duration, panelCount: shots.length }; },

  // capture all frames at given fps (used by server_render sheet/encode via browser_eval_js)
  async renderAll(onFrame, fps = 30) {
    const total = duration;
    const frameInterval = 1 / fps;
    let t = 0;
    while (t <= total + 0.02) {
      const res = draw(t);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      await onFrame(t, dataUrl, res);
      t += frameInterval;
    }
  },

  warm() { return true; } // compatibility stub
};

window.OP = OP;
window.W = W; window.H = H;

window.captureFrame = async (t, idx) => {
  draw(t);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const b64 = dataUrl.split(',')[1];
  const raw = atob(b64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  await fetch(`/api/frame/${idx}`, {
    method: 'POST',
    body: bytes,
    headers: { 'Content-Type': 'image/jpeg' },
  });
  return idx;
};

async function init() {
  await loadAssets();
  shots = buildShots(imgs).shots;
  captions = buildCaptions(scriptData || { lines: [] });
  computeShotTimeline();
  ready = true;
  OP.ready = true;
  console.log('OP_READY duration=' + duration.toFixed(2) + ' shots=' + shots.length);
}

// scriptData injected by index.html before init
let scriptData = null;
const CAPTURE = location.search.includes('capture=1');
let frameIdx = 0;

async function postFrame(idx, dataUrl) {
  try {
    const isBinary = dataUrl.startsWith('data:image/jpeg;base64,');
    let body;
    if (isBinary) {
      const b64 = dataUrl.split(',')[1];
      const raw = atob(b64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      body = bytes;
    } else {
      body = new TextEncoder().encode(dataUrl);
    }
    await fetch(`/api/frame/${idx}`, {
      method: 'POST',
      body: body,
      headers: isBinary ? { 'Content-Type': 'image/jpeg' } : {},
    });
  } catch (e) {
    console.warn('postFrame failed', idx, e);
  }
}

function captureLoop() {
  if (!CAPTURE || !OP.ready) return;
  const fps = 30;
  const interval = 1000 / fps;
  const total = OP.duration();
  let t = 0;
  const tick = () => {
    if (t > total + 0.05) {
      try { fetch('/api/progress', { method: 'POST', body: JSON.stringify({ done: true, current: frameIdx }), headers: { 'Content-Type': 'application/json' } }); } catch {}
      console.log('CAPTURE_DONE frames=' + frameIdx);
      return;
    }
    draw(t);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    postFrame(frameIdx, dataUrl);
    frameIdx++;
    t += interval;
    setTimeout(tick, interval);
  };
  tick();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    init().then(() => { if (CAPTURE) captureLoop(); });
  });
} else {
  init().then(() => { if (CAPTURE) captureLoop(); });
}
