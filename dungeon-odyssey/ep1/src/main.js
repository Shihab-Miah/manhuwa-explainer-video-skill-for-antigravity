import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

const ASSET_NAMES = [
  'p01_war', 'p02_victory', 'p03_freed', 'p04_milk', 'p05_baby',
  'p06_jin_top', 'p07_rec_jin', 'p08_crew', 'p09_warn', 'p10_beasteye',
  'p11_dontshoot', 'p12_gunfire', 'p13_corpse', 'p14_roar', 'p15_jin_calm',
  'p16_run_exit', 'p17_chaos', 'p18_ape_rec', 'p19_ape_bite', 'p20_eye_glow',
  'p21_ape_tall', 'p22_weakness', 'p23_slash', 'p24_pierce', 'p24b_roar_out',
  'p25_glare', 'p26_after', 'p27_cold', 'p28_flare_cut', 'p29_flare',
  'p30_emblem', 'p31_crack', 'p32_fall', 'p33_step', 'p34_altar',
  'p35_serp_eye', 'p36_chomp', 'p37_shock', 'p38_end',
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
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);

    const pairs = await Promise.all(ASSET_NAMES.map(loadImg));
    const imgs = Object.fromEntries(pairs);

    const { shots, cues, meta } = buildShots(imgs);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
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
    OP.ready = true;
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
