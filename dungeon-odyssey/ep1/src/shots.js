// Dungeon Odyssey — Episode 1 (Hindi Audio + English Subtitles, Anti-Blur Framed Plates & Context-Specific Transitions)
import { ctx, C, W, H, clamp, seg, eo, eio, eob, lerp, glow, pill, drawPlate, drawSpeedLines } from './core/lib.js';
import { L, Le } from './core/timing.js';

export function buildShots(imgs) {
  const shots = [], cues = [];
  const add = (o) => (shots.push(o), o);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.05);

  // Helper keeping zoom caps crisp (1.00..1.07) & specifying distinct visual transition shaders per scene mood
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

  // L0: Underground War
  const s01 = mkPlate('S01', 0, 'p01_war', { z0: 1.07, z1: 1.01, py0: -45, py1: 25, ember: C.amber, shakeDur: 0.25, trans: 'dark', badge: 'EPISODE 1 · DUNGEON ODYSSEY' });
  cue(s01 + 0.05, 'slam'); cue(s01 + 1.1, 'gun');

  // L1: Surface Troops Victory
  const s02 = mkPlate('S02', 1, 'p02_victory', { z0: 1.05, z1: 1.00, px0: 18, px1: -14, ember: C.gold, trans: 'dark' });
  cue(s02, 'riser');

  // L2: Freed Captives walking toward daylight
  const s03 = mkPlate('S03', 2, 'p03_freed', { z0: 1.01, z1: 1.07, ember: C.white, trans: 'white' });
  cue(s03, 'swishDeep');

  // L3: Orphaned Babies on Monster Milk (crimson halo)
  const s04 = mkPlate('S04', 3, 'p04_milk', {
    z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'crimson', frameColor: C.crimson,
    extra: (lt) => glow(540, 740, 380, C.redBright, 0.16 + 0.1 * Math.sin(lt * 8)),
  });
  cue(s04, 'thud'); cue(s04 + 0.35, 'heartbeat');

  // L4: Mankind called them Dungeon Babies (electric eyes inside crisp framed panel!)
  const s05 = mkPlate('S05', 4, 'p05_baby', { z0: 1.01, z1: 1.05, ember: C.cyan, trans: 'cyan', frameColor: C.cyan, badge: 'DUNGEON BABIES', badgeBg: '#0E1C28', badgeFg: C.cyan, badgeBd: C.cyan });
  cue(s05, 'zap');

  // L5: Kim Jin-Woo stayed far away
  const s06 = mkPlate('S06', 5, 'p06_jin_top', { z0: 1.01, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: '#3B4A68' });
  cue(s06, 'celloLow');

  // L6: Nobody measured his true power (REC camera shutter!)
  const s07 = mkPlate('S07', 6, 'p07_rec_jin', { z0: 1.01, z1: 1.05, ember: C.redBright, trans: 'shutter', frameColor: '#4A556E' });
  cue(s07, 'shutter');

  // L7: Rookie filming crew Floor One
  const s08 = mkPlate('S08', 7, 'p08_crew', { z0: 1.01, z1: 1.05, px0: -12, px1: 14, ember: C.amber, trans: 'shutter', frameColor: '#56647E' });
  cue(s08, 'footsteps');

  // L8: Never pull a trigger
  const s09 = mkPlate('S09', 8, 'p09_warn', { z0: 1.01, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: C.amber });
  cue(s09, 'thud');

  // L9: Injured Under-Beast from the dark
  const s10 = mkPlate('S10', 9, 'p10_beasteye', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s10, 'roar');

  // L10: Don't shoot!
  const s11 = mkPlate('S11', 10, 'p11_dontshoot', { z0: 1.00, z1: 1.06, ember: C.redBright, shakeDur: 0.25, shakeAmp: 9, speed: 0.25, trans: 'crimson', frameColor: C.redBright });
  cue(s11, 'slam');

  // L11: Arrogant guards unloaded rifle fire!
  const s12 = mkPlate('S12', 11, 'p12_gunfire', { z0: 1.07, z1: 1.01, ember: C.amber, shakeDur: 0.45, shakeAmp: 11, speed: 0.3, trans: 'white' });
  cue(s12 + 0.05, 'gun'); cue(s12 + 0.55, 'gun'); cue(s12 + 1.05, 'gun');

  // L12: Laughed off danger
  const s13 = mkPlate('S13', 12, 'p13_corpse', { z0: 1.01, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: '#5A554A' });
  cue(s13, 'thud');

  // L13: Bone-rattling roar
  const s14 = mkPlate('S14', 13, 'p14_roar', { z0: 1.02, z1: 1.07, ember: C.redBright, shakeDur: 0.5, shakeAmp: 12, trans: 'crimson' });
  cue(s14 + 0.05, 'roar');

  // L14: Greedy guards stayed -> Jin-Woo walked out
  const s15 = mkPlate('S15', 14, 'p15_jin_calm', { z0: 1.01, z1: 1.06, ember: C.white, trans: 'dark' });
  cue(s15, 'footsteps');

  // L15: Rushed crew toward exit
  const s16 = mkPlate('S16', 15, 'p16_run_exit', { z0: 1.01, z1: 1.06, px0: -12, px1: 12, speed: 0.22, ember: C.cyan, trans: 'shutter', frameColor: '#4D5C78' });
  cue(s16, 'footsteps');

  // L16: Gunshots shattered into screams
  const s17 = mkPlate('S17', 16, 'p17_chaos', { z0: 1.01, z1: 1.07, ember: C.redBright, shakeDur: 0.4, shakeAmp: 10, trans: 'crimson' });
  cue(s17 + 0.1, 'gun'); cue(s17 + 0.9, 'crunch');

  // L17: Wolf-Monkey ambush in camera REC!
  const s18 = mkPlate('S18', 17, 'p18_ape_rec', { z0: 1.00, z1: 1.05, ember: C.redBright, shakeDur: 0.35, shakeAmp: 10, trans: 'shutter', frameColor: C.redBright });
  cue(s18, 'shutter'); cue(s18 + 0.2, 'roar');

  // L18: Crushed teammate on camera
  const s19 = mkPlate('S19', 18, 'p19_ape_bite', { z0: 1.00, z1: 1.05, ember: C.redBright, shakeDur: 0.3, shakeAmp: 11, trans: 'crimson', frameColor: C.redBright });
  cue(s19 + 0.1, 'crunch');

  // L19: Cornered -> eyes ignited cold blue!
  const s20 = mkPlate('S20', 19, 'p20_eye_glow', { z0: 1.00, z1: 1.05, ember: C.cyan, speed: 0.32, trans: 'cyan', frameColor: C.cyan });
  cue(s20, 'zap');

  // L20: Drew blunt jungle blade
  const s21 = mkPlate('S21', 20, 'p21_ape_tall', { z0: 1.07, z1: 1.01, py0: -25, py1: 18, ember: C.cyan, trans: 'cyan' });
  cue(s21 + 0.15, 'blade');

  // L21: Weakness Detected!
  const s22 = mkPlate('S22', 21, 'p22_weakness', {
    z0: 1.02, z1: 1.07, ember: C.redBright, shakeDur: 0.2, shakeAmp: 8, trans: 'crimson',
    extra: (lt) => glow(540, 420, 360, C.redBright, 0.2 + 0.15 * Math.sin(lt * 16)),
  });
  cue(s22 + 0.05, 'riser');

  // L22: Sliced clean through giant beast!
  const s23 = mkPlate('S23', 22, 'p23_slash', { z0: 1.01, z1: 1.07, ember: C.amber, speed: 0.45, shakeDur: 0.3, shakeAmp: 12, trans: 'white' });
  cue(s23 + 0.1, 'bloodSlash');

  // L23: Steel straight through skull!
  const s24 = mkPlate('S24', 23, 'p24_pierce', { z0: 1.07, z1: 1.01, ember: C.redBright, shakeDur: 0.35, shakeAmp: 13, speed: 0.38, trans: 'crimson' });
  cue(s24 + 0.1, 'slam');

  // L24: Vanished at monstrous speed
  const s25 = mkPlate('S25', 24, 'p25_glare', { z0: 1.01, z1: 1.06, ember: C.cyan, speed: 0.3, trans: 'swishDeep' });
  cue(s25, 'swishDeep');

  // L25: Sobbing why left guards to die (silent emotional pause + mournful cello!)
  const s26 = mkPlate('S26', 25, 'p26_after', { z0: 1.01, z1: 1.05, ember: C.white, trans: 'dark' });
  cue(s26 + 0.15, 'celloLow');

  // L26: Hired as a guide, not a guard
  const s27 = mkPlate('S27', 26, 'p27_cold', { z0: 1.00, z1: 1.05, ember: C.white, trans: 'dark', frameColor: '#3D485F' });
  cue(s27, 'heartbeat');

  // L27: Only saved you for remaining pay
  const s28 = mkPlate('S28', 27, 'p29_flare', { z0: 1.06, z1: 1.00, py0: -20, py1: 12, ember: C.amber, trans: 'dark' });
  cue(s28 + 0.1, 'celloLow');

  // L28: Froze beside serpent emblem!
  const s29 = mkPlate('S29', 28, 'p30_emblem', { z0: 1.01, z1: 1.07, ember: C.gold, trans: 'cyan', badge: 'HIDDEN LABYRINTH EMBLEM', badgeBg: '#23160A', badgeFg: C.gold, badgeBd: C.amber });
  cue(s29 + 0.05, 'nagaBell');

  // L29: Uncharted labyrinth -> floor collapsed!
  const s30 = mkPlate('S30', 29, 'p32_fall', { z0: 1.01, z1: 1.07, ember: C.redBright, shakeDur: 0.55, shakeAmp: 14, speed: 0.4, trans: 'crimson' });
  cue(s30 + 0.05, 'crack'); cue(s30 + 0.65, 'roar');

  // L30: Broken arm before ancient serpent altar
  const s31 = mkPlate('S31', 30, 'p34_altar', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: '#56416E' });
  cue(s31, 'stoneGrind');

  // L31: Massive stone snake awakened -> colossal fangs!
  const s32 = mkPlate('S32', 31, 'p36_chomp', { z0: 1.01, z1: 1.07, ember: C.redBright, shakeDur: 0.5, shakeAmp: 14, speed: 0.42, trans: 'crimson' });
  cue(s32 + 0.05, 'stoneGrind'); cue(s32 + 1.15, 'crunch');

  // L32: Facing Death -> Throne of Naga Title Lockup (NO unrequested Follow CTA)
  {
    const st = cut(32), durL = Le(32) - st, switchAt = Math.min(durL - 1.6, durL * 0.48);
    add({
      id: 'S33', at: st, trans: 'dark',
      note: 'Final cliffhanger: shocked eye -> Throne of Naga title card',
      draw(lt, d, t) {
        if (lt < switchAt) {
          const p = eio(clamp(lt / Math.max(0.4, switchAt)));
          drawPlate(imgs.p37_shock, t, { zoom: lerp(1.00, 1.05, p), emberCol: C.cyan, dustCount: 24, vignette: 0.8, frameColor: C.cyan });
        } else {
          ctx.fillStyle = '#000000'; ctx.fillRect(-100, -100, W + 200, H + 200);
          const p = eo(seg(lt, switchAt, d));
          drawPlate(imgs.p38_end, t, { zoom: lerp(0.47, 0.43, p), panY: -70, emberCol: C.amber, dustCount: 36, vignette: 0.0, forceFull: true });
          glow(540, 880, 420, C.amber, 0.22 * Math.sin(t * 6));
          pill('THE THRONE OF NAGA · TO BE CONTINUED', 540, 340, 30, '#0D131D', C.cyan, C.cyan, eob(seg(lt, switchAt + 0.05, switchAt + 0.55)));
        }
      },
    });
    cue(st, 'heartbeat');
    cue(st + switchAt - 0.05, 'nagaBell');
    cue(st + switchAt, 'slam');
  }

  return {
    shots, cues,
    meta: {
      gunAt: +cut(11).toFixed(3),
      apeAt: +cut(17).toFixed(3),
      fightAt: +cut(19).toFixed(3),
      calmAt: +cut(25).toFixed(3),
      fallAt: +cut(29).toFixed(3),
      endAt: +cut(32).toFixed(3),
    },
  };
}
