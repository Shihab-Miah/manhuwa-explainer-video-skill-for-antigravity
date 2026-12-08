import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

const ASSET_NAMES = [
  'p01_wake', 'p02_cave', 'p03_fist', 'p04_yoon', 'p05_carry', 'p06_title',
  'p07_tv', 'p08_cash', 'p09_hyun_fear', 'p10_jin_tense', 'p11_dad_walk', 'p12_hallway',
  'p13_tattoo_top', 'p14_tattoo_snake', 'p15_hud_naga', 'p16_pc_game', 'p17_hud_portal',
  'p18_tap_slip', 'p19_crack', 'p20_thud', 'p21_statue', 'p22_snake_eye',
  'p23_lunge', 'p24_coat', 'p25_blue_eyes', 'p26_herald', 'p27_jin_angry',
  'p28_crack_voice', 'p29_leap', 'p30_gag', 'p31_kid_past', 'p32_dark_peace',
  'p33_hyun_cry', 'p34_reach_pocket', 'p35_goblin', 'p36_goblin_room', 'p37_shock', 'p38_end',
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
    draw(0);
    OP.ready = true;
  } catch (err) {
    OP.error = String(err && err.stack ? err.stack : err);
    console.error(err);
  }
})();
