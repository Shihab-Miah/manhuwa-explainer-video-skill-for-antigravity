// Dungeon Odyssey — Episode 5 (Conversational Hinglish Audio + English Subtitles)
import { ctx, C, W, H, clamp, seg, eo, eio, eob, lerp, glow, pill, drawPlate, drawSpeedLines } from './core/lib.js';
import { L, Le } from './core/timing.js';

export function buildShots(imgs) {
  const shots = [], cues = [];
  const add = (o) => (shots.push(o), o);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.05);

  const mkPlate = (id, startAt, imgKey, {
    z0 = 1.05, z1 = 1.00, px0 = 0, px1 = 0, py0 = 0, py1 = 0,
    ember = C.amber, dust = 20, vig = 0.72, speed = 0, shakeDur = 0, shakeAmp = 8,
    trans = 'dark', badge = null, badgeY = 140, badgeBg = '#0D0F18', badgeFg = C.gold, badgeBd = C.gold,
    frameColor = null, extra = null,
  } = {}) => {
    const st = typeof startAt === 'number' && Number.isInteger(startAt) && startAt <= 21 ? cut(startAt) : startAt;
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

  // L0: 4 Gem Energy -> Available Forces HUD
  const s01 = mkPlate('S01', 0, 'p01_forces', { z0: 1.01, z1: 1.06, ember: '#3FE8B0', trans: 'dark' });
  cue(s01 + 0.05, 'nagaBell');

  // L1: Rank 1 Naga Soldier vs Maid + maintenance cost
  const s02 = mkPlate('S02', 1, 'p02_think_army', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'shutter', frameColor: '#56647E' });
  cue(s02, 'shutter');

  // L2: Decides 1 Soldier + 1 Maid
  const s03 = mkPlate('S03', 2, 'p03_summon_flash', { z0: 1.00, z1: 1.06, speed: 0.35, ember: C.white, trans: 'white', frameColor: C.cyan });
  cue(s03, 'zap');

  // L3: Blinding summon -> Towering Warrior arrives!
  const s04 = mkPlate('S04', 3, 'p04_wow_door', { z0: 1.01, z1: 1.05, ember: C.gold, trans: 'white', frameColor: C.gold });
  cue(s04, 'swishDeep');

  // L4: Golden armored Naga Soldier strong enough for Floor 5!
  const s05 = mkPlate('S05', 4, 'p05_naga_soldier', {
    z0: 1.00, z1: 1.06, ember: C.gold, trans: 'dark', frameColor: C.gold,
    badge: 'NAGA SOLDIER · NORMAL', badgeBg: '#1D180A', badgeFg: C.gold, badgeBd: C.gold,
  });
  cue(s05, 'slam');

  // L5: Guarding Gate & Storage Room workers
  const s06 = mkPlate('S06', 5, 'p06_guard_order', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'shutter', frameColor: '#8A7848' });
  cue(s06, 'footsteps');

  // L6: Invests 2 Energy for Naga Maid -> Huge surprise!
  const s07 = mkPlate('S07', 6, 'p07_summon_hero_box', { z0: 1.01, z1: 1.06, ember: '#3FE8B0', trans: 'cyan' });
  cue(s07, 'riser');

  // L7: RUMBLE + FLASH -> Super Rare HERO-RANK Naga Maid!
  const s08 = mkPlate('S08', 7, 'p08_rumble_floor', { z0: 1.06, z1: 1.01, shakeDur: 0.3, shakeAmp: 13, ember: C.cyan, trans: 'white' });
  cue(s08, 'stoneGrind');
  const s08b = mkPlate('S08B', L(7) + 2.3, 'p09_flash_hero', { z0: 1.00, z1: 1.07, speed: 0.45, ember: C.white, trans: 'white', frameColor: C.cyan });
  cue(s08b, 'zap');

  // L8: Meet Hero-Rank Dominique ("Master, at your service!")
  const s09 = mkPlate('S09', 8, 'p10_dom_full', {
    z0: 1.01, z1: 1.06, ember: '#7AC4FF', trans: 'cyan',
    badge: 'HERO-RANK · DOMINIQUE', badgeBg: '#0C1829', badgeFg: '#7AC4FF', badgeBd: '#7AC4FF',
  });
  cue(s09, 'nagaBell');
  const s09b = mkPlate('S09B', L(8) + 2.8, 'p11_dom_master', { z0: 1.00, z1: 1.05, ember: '#7AC4FF', trans: 'white', frameColor: '#7AC4FF' });
  cue(s09b, 'celloLow');

  // L9: Cheerful Dominique cheering + Episode 5 Title
  const s10 = mkPlate('S10', 9, 'p12_happy_dom', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'shutter', frameColor: C.gold });
  cue(s10, 'shutter');
  const s10b = mkPlate('S10B', L(9) + 2.8, 'p13_title', { z0: 1.02, z1: 1.06, dust: 28, ember: C.amber, trans: 'dark', badge: 'EPISODE 5 · DUNGEON ODYSSEY' });
  cue(s10b, 'nagaBell');

  // L10: Scans Labyrinth Map & lays out 3-part plan
  const s11 = mkPlate('S11', 10, 'p14_map_dom', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'cyan', frameColor: '#3FE8B0' });
  cue(s11, 'zap');

  // L11: Stalactite mines -> glowing crystals & Down Gem flowers!
  const s12 = mkPlate('S12', 11, 'p15_mines', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: '#72809A' });
  cue(s12, 'shutter');
  const s12b = mkPlate('S12B', L(11) + 2.3, 'p16_crystal_mines', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: '#3FE8B0' });
  cue(s12b, 'nagaBell');
  const s12c = mkPlate('S12C', L(11) + 4.3, 'p17_gem_flowers', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'white', frameColor: C.gold });
  cue(s12c, 'zap');

  // L12: Center water lake hub + Beast territory hunting ground [!]
  const s13 = mkPlate('S13', 12, 'p18_lake_hub', { z0: 1.00, z1: 1.05, ember: '#52A8E8', trans: 'dark', frameColor: '#52A8E8' });
  cue(s13, 'swishDeep');
  const s13b = mkPlate('S13B', L(12) + 3.4, 'p19_beast_warning', { z0: 1.00, z1: 1.06, shakeDur: 0.18, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s13b, 'roar');

  // L13: Jin-Woo amazed by Dominique's brilliance
  const s14 = mkPlate('S14', 13, 'p20_dom_smile_bright', { z0: 1.00, z1: 1.05, ember: '#7AC4FF', trans: 'white', frameColor: '#7AC4FF' });
  cue(s14, 'shutter');

  // L14: Loyalty oath — Naga never betray their King!
  const s15 = mkPlate('S15', 14, 'p22_loyalty_gaze', { z0: 1.00, z1: 1.05, ember: '#8F6AD4', trans: 'dark', frameColor: '#8F6AD4' });
  cue(s15, 'celloLow');
  const s15b = mkPlate('S15B', L(14) + 3.2, 'p23_jin_trust', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: C.cyan });
  cue(s15b, 'nagaBell');

  // L15: Commences Rank 3 Labyrinth Upgrade using 3 harvested Down Gems!
  const s16 = mkPlate('S16', 15, 'p24_order_hall', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'dark', frameColor: '#695C88' });
  cue(s16, 'footsteps');
  const s16b = mkPlate('S16B', L(15) + 3.0, 'p25_upgrade3', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0' });
  cue(s16b, 'zap');

  // L16: Back in city -> Down Gem Appraisal Shop -> underground beast spike
  const s17 = mkPlate('S17', 16, 'p26_shop_sign', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: '#7A6852' });
  cue(s17, 'shutter');
  const s17b = mkPlate('S17B', L(16) + 2.8, 'p27_gem_shop_glint', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s17b, 'celloLow');

  // L17: Wolf-Monkeys creeping to Floor 1 causing gem shortage
  const s18 = mkPlate('S18', 17, 'p28_appraiser_talk', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: '#6E748C' });
  cue(s18, 'heartbeat');

  // L18: Shady appraiser pitches Hell Spiders at Paju Gate
  const s19 = mkPlate('S19', 18, 'p29_beckon', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: C.amber });
  cue(s19, 'riser');

  // L19: Refuses deal -> Appraiser drops subtle threat about Jin-Woo's family!!
  const s20 = mkPlate('S20', 19, 'p30_shock_words', { z0: 1.00, z1: 1.06, shakeDur: 0.18, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s20, 'thud');

  // L20: WHAM!! Shatters desk in blinding fury!!
  const s21 = mkPlate('S21', 20, 'p31_wham', { z0: 1.07, z1: 1.01, shakeDur: 0.35, shakeAmp: 16, speed: 0.5, ember: C.redBright, trans: 'white' });
  cue(s21, 'slam'); cue(s21 + 0.15, 'crack');
  const s21b = mkPlate('S21B', L(20) + 2.4, 'p32_old_man_terror', { z0: 1.06, z1: 1.01, shakeDur: 0.25, ember: C.redBright, trans: 'crimson' });
  cue(s21b, 'crunch');

  // L21: Chilling death glare cliffhanger -> Episode 5 Ends!
  const s22 = mkPlate('S22', 21, 'p33_death_glare', { z0: 1.00, z1: 1.07, ember: C.crimson, trans: 'crimson', frameColor: C.redBright });
  cue(s22, 'celloLow');
  const s23 = mkPlate('S23', L(21) + 3.0, 'p34_end', { z0: 1.02, z1: 1.00, dust: 16, vig: 0.85, ember: C.amber, trans: 'dark', frameColor: '#252B3D' });
  cue(s23, 'nagaBell');

  return {
    shots, cues,
    meta: {
      episode: 5, shots: shots.length, version: '2.1.0',
      gunAt: +L(7).toFixed(2), apeAt: +L(19).toFixed(2), fightAt: +L(20).toFixed(2),
      calmAt: +L(13).toFixed(2), fallAt: +L(21).toFixed(2), endAt: +(L(21) + 3.0).toFixed(2),
    },
  };
}
