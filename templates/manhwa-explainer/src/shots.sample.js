// Declarative shot sequencer template: lists plates dynamically so main.js requires zero edits per episode.
import { ctx, C, W, H, clamp, seg, eo, eio, eob, lerp, glow, pill, drawPlate, drawSpeedLines } from './core/lib.js';
import { L, Le } from './core/timing.js';

// Declare asset filenames (loads `assets/<name>.jpg`)
export const ASSETS = ['p01_intro', 'p02_victory', 'p03_rule'];

export function buildShots(imgs) {
  const shots = [], cues = [];
  const add = (o) => (shots.push(o), o);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.05);

  const mkPlate = (id, lineIdx, imgKey, {
    z0 = 1.05, z1 = 1.00, px0 = 0, px1 = 0, py0 = 0, py1 = 0,
    ember = C.amber, dust = 22, vig = 0.72, speed = 0, shakeDur = 0, shakeAmp = 8,
    trans = 'dark', badge = null, badgeY = 140, badgeBg = '#0D0F18', badgeFg = C.gold, badgeBd = C.gold,
    frameColor = null, extra = null,
  } = {}) => {
    const st = cut(lineIdx);
    add({
      id, at: st, trans,
      shake: shakeDur > 0 ? (lt) => lt < shakeDur ? [Math.sin(lt * 82) * shakeAmp, Math.cos(lt * 64) * shakeAmp * 0.7] : [0, 0] : null,
      note: `${id} -> ${imgKey} [${trans}]`,
      draw(lt, d, t) {
        const p = eio(clamp(lt / d));
        drawPlate(imgs[imgKey], t, {
          zoom: lerp(z0, z1, p), panX: lerp(px0, px1, p), panY: lerp(py0, py1, p),
          emberCol: ember, dustCount: dust, vignette: vig, frameColor,
        });
        if (speed > 0) drawSpeedLines(t, speed * (1 - 0.45 * p), C.white);
        if (extra) extra(lt, d, t, p);
        if (badge) pill(badge, 540, badgeY, 28, badgeBg, badgeFg, badgeBd, eob(seg(lt, 0.08, 0.4)));
      },
    });
    return st;
  };

  // Example context-matched cuts (vary trans & SFX cues—never repeat generic whoosh!)
  const s01 = mkPlate('S01', 0, 'p01_intro', { z0: 1.07, z1: 1.01, ember: C.amber, shakeDur: 0.25, trans: 'dark', badge: 'CHAPTER 1' });
  cue(s01 + 0.05, 'slam'); cue(s01 + 1.0, 'gun');

  const s02 = mkPlate('S02', 1, 'p02_victory', { z0: 1.05, z1: 1.00, ember: C.gold, trans: 'white' });
  cue(s02, 'riser');

  const s03 = mkPlate('S03', 2, 'p03_rule', { z0: 1.01, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: C.amber });
  cue(s03, 'shutter');

  return { shots, cues, meta: { endAt: +cut(2).toFixed(3) } };
}
