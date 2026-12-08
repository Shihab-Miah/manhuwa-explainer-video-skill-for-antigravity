import { W, H, setCtx, ctx, clamp, drawPlate } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

// Replace with your episode's cleaned plate filenames (without .jpg)
const ASSET_NAMES = [
  'p01_intro',
  'p02_reveal',
];

function loadImg(name) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res([name, img]);
    img.onerror = () => rej(new Error(`Failed to load ${name}.jpg`));
    img.src = `assets/${name}.jpg`;
  });
}

function drawTransitionOverlay(trans, lt) {
  if (!trans || trans === 'none') return;
  if (trans === 'shutter' && lt < 0.16) {
    const k = 1 - lt / 0.16;
    const h = 380 * k;
    ctx.fillStyle = '#05060A';
    ctx.fillRect(0, 0, W, h);
    ctx.fillRect(0, H - h, W, h);
  } else if (trans === 'crimson' && lt < 0.18) {
    ctx.fillStyle = '#B81424'; ctx.globalAlpha = 0.36 * (1 - lt / 0.18);
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  } else if (trans === 'cyan' && lt < 0.16) {
    ctx.fillStyle = '#4FD1E8'; ctx.globalAlpha = 0.28 * (1 - lt / 0.16);
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  } else if (trans === 'dark' && lt < 0.20) {
    ctx.fillStyle = '#05060A'; ctx.globalAlpha = 0.72 * (1 - lt / 0.20);
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  } else if (trans === 'white' && lt < 0.10) {
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.36 * (1 - lt / 0.10);
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#05060A'; ctx.fillRect(0, 0, W, H);

  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const shk = sh.shake ? sh.shake(lt, d) : [0, 0];

  ctx.save();
  ctx.translate(shk[0], shk[1]);
  sh.draw(lt, d, t);
  ctx.restore();

  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  if (i > 0) drawTransitionOverlay(sh.trans || 'dark', lt);

  const fade = Math.min(clamp(t / 0.22), clamp((T.dur - t) / 0.45));
  if (fade < 1) {
    ctx.fillStyle = '#05060A'; ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter');
    await document.fonts.load('800 80px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);

    const pairs = await Promise.all(ASSET_NAMES.map(loadImg));
    const imgs = Object.fromEntries(pairs);
    const { shots, cues, meta } = buildShots(imgs);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots;
    OP.script = script;
    OP._cues = cues;
    OP._meta = meta;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.shots = () => shots.map((s, i) => ({
      id: s.id, at: +s.at.toFixed(3),
      end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '',
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3), e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
    }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.meta = () => meta || {};
    OP.frame = (t, q = 0.92) => {
      draw(t);
      return cv.toDataURL('image/jpeg', q);
    };
    OP.warm = () => {
      let warmed = 0;
      for (const im of Object.values(imgs)) {
        if (!im._amb && im.width / im.height > 0.62) {
          drawPlate(im, 0, {});
          warmed++;
        }
      }
      draw(0);
      return warmed;
    };
    OP.renderAll = ({ start = 0, q = 0.92, concurrency = 4 } = {}) => {
      if (OP._rendering) return { started: false, alreadyRunning: true, progress: OP._progress };
      const total = Math.ceil(T.dur * 30);
      const t0 = performance.now();
      OP._progress = { done: false, current: start, total, error: null };
      OP._rendering = (async () => {
        try {
          OP.warm();
          const inflight = [];
          for (let i = start; i < total; i++) {
            draw(i / 30);
            const dataUrl = cv.toDataURL('image/jpeg', q);
            if (inflight.length >= concurrency) await inflight.shift();
            inflight.push(fetch('/api/frame/' + i, {
              method: 'POST',
              body: dataUrl,
            }).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status} on frame ${i}`); }));
            OP._progress.current = i + 1;
            if ((i + 1) % 8 === 0) await new Promise((r) => setTimeout(r, 0));
            if ((i + 1) % 200 === 0 && i + 1 < total) {
              fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ done: false, current: i + 1, total, elapsed_s: +((performance.now() - t0) / 1000).toFixed(1) }),
              }).catch(() => {});
            }
          }
          await Promise.all(inflight);
          const elapsed_s = +((performance.now() - t0) / 1000).toFixed(1);
          OP._progress = { done: true, current: total, total, elapsed_s, error: null };
          await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(OP._progress),
          });
        } catch (err) {
          const msg = String(err && err.stack ? err.stack : err);
          OP._progress.error = msg;
          await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ done: false, current: OP._progress.current, total, error: msg }),
          }).catch(() => {});
        } finally {
          OP._rendering = null;
        }
      })();
      return { started: true, start, total };
    };
    draw(0);
    OP.ready = true;
  } catch (err) {
    OP.error = String(err && err.stack ? err.stack : err);
    console.error(err);
  }
})();
