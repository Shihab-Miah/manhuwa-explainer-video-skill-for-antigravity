// Dungeon Odyssey — Episode 3 (Conversational Hinglish Audio + English Subtitles)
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
    const st = typeof startAt === 'number' && Number.isInteger(startAt) && startAt <= 25 ? cut(startAt) : startAt;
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

  // L0: Shocked recognizing Hyunji's cash stolen
  const s01 = mkPlate('S01', 0, 'p01_shock', { z0: 1.00, z1: 1.06, shakeDur: 0.22, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s01 + 0.05, 'slam');

  // L1: Asks sister for alone time & closes door
  const s02 = mkPlate('S02', 1, 'p02_alone', { z0: 1.00, z1: 1.04, ember: C.amber, trans: 'shutter', frameColor: '#6E748C' });
  cue(s02, 'shutter');
  const s02b = mkPlate('S02B', L(1) + 2.4, 'p03_door', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: '#8B6D52' });
  cue(s02b, 'thud');

  // L2: Sorry Hyunji -> jumps into portal dashing to coat
  const s03 = mkPlate('S03', 2, 'p05_leap_in', { z0: 1.05, z1: 1.00, speed: 0.28, ember: C.cyan, trans: 'white' });
  cue(s03, 'swishDeep');
  const s03b = mkPlate('S03B', L(2) + 2.4, 'p06_dash_coat', { z0: 1.01, z1: 1.07, py0: -25, py1: 20, ember: '#8A6AD4', trans: 'dark' });
  cue(s03b, 'footsteps');

  // L3: Phone/wallet still there, cash missing
  const s04 = mkPlate('S04', 3, 'p07_check_wallet', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: '#73644B' });
  cue(s04, 'shutter');

  // L4: DING! Sync Labyrinth prompt
  const s05 = mkPlate('S05', 4, 'p08_imp_msg', {
    z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'cyan', frameColor: '#3FE8B0',
    extra: (lt) => glow(540, 775, 420, '#3FE8B0', 0.14 + 0.08 * Math.sin(lt * 7)),
  });
  cue(s05, 'nagaBell');

  // L5: Why steal paper instead of jewels?!
  const s06 = mkPlate('S06', 5, 'p09_angry_why', { z0: 1.00, z1: 1.05, shakeDur: 0.2, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s06, 'slam');

  // L6: Flops on throne -> touches glowing crystal orbs
  const s07 = mkPlate('S07', 6, 'p10_throne_plop', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: '#695C88' });
  cue(s07, 'thud');
  const s07b = mkPlate('S07B', L(6) + 2.5, 'p11_orb_rumble', { z0: 1.01, z1: 1.06, ember: C.cyan, trans: 'cyan', frameColor: C.cyan });
  cue(s07b, 'stoneGrind');

  // L7: Map opens -> presses Yes reluctantly
  const s08 = mkPlate('S08', 7, 'p12_sync_menu', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'shutter', frameColor: '#3FE8B0' });
  cue(s08, 'zap');
  const s08b = mkPlate('S08B', L(7) + 2.5, 'p13_yes_press', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0' });
  cue(s08b, 'shutter');

  // L8: Episode 3 Title -> Confirmed Naga King
  const s09 = mkPlate('S09', 8, 'p14_title', { z0: 1.02, z1: 1.06, ember: C.amber, dust: 28, trans: 'white', badge: 'EPISODE 3 · DUNGEON ODYSSEY' });
  cue(s09, 'nagaBell');
  const s09b = mkPlate('S09B', L(8) + 2.5, 'p15_confirmed', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'cyan', frameColor: '#3FE8B0' });
  cue(s09b, 'zap');

  // L9: Massive blinding white blast -> ruins shaking
  const s10 = mkPlate('S10', 9, 'p16_explosion', { z0: 1.00, z1: 1.07, shakeDur: 0.35, shakeAmp: 15, speed: 0.5, ember: C.white, trans: 'white', frameColor: C.white });
  cue(s10, 'riser'); cue(s10 + 0.35, 'crack');
  const s10b = mkPlate('S10B', L(9) + 2.2, 'p18_hall_rebuild', { z0: 1.06, z1: 1.01, shakeDur: 0.3, shakeAmp: 12, ember: C.cyan, trans: 'white' });
  cue(s10b, 'stoneGrind');

  // L10: Grand rebuilt imperial Naga Throne Room
  const s11 = mkPlate('S11', 10, 'p19_sync_done', {
    z0: 1.01, z1: 1.07, py0: 30, py1: -30, ember: '#3FE8B0', trans: 'dark',
    badge: 'SYNCHRONIZATION COMPLETE', badgeBg: '#091E1A', badgeFg: '#5FF5C0', badgeBd: '#3FE8B0',
  });
  cue(s11, 'nagaBell');

  // L11: 4x4 Rank 1 HUD + Gate opened
  const s12 = mkPlate('S12', 11, 'p20_stats_hud', { z0: 1.00, z1: 1.04, ember: '#3FE8B0', trans: 'shutter', frameColor: '#3FE8B0' });
  cue(s12, 'zap');

  // L12: Imp creeps back in through Gate!
  const s13 = mkPlate('S13', 12, 'p21_gate_arch', { z0: 1.01, z1: 1.05, ember: '#9A6FE8', trans: 'dark', frameColor: '#7A56B8' });
  cue(s13, 'footsteps');

  // L13: Dungeon Baby senses spot invisible imp!
  const s14 = mkPlate('S14', 13, 'p22_sense_aura', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'cyan', frameColor: C.cyan });
  cue(s14, 'heartbeat');

  // L14: Grabs imp by scruff ("Give cash or die!")
  const s15 = mkPlate('S15', 14, 'p23_grab', { z0: 1.00, z1: 1.06, shakeDur: 0.25, shakeAmp: 12, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s15, 'slam');
  const s15b = mkPlate('S15B', L(14) + 2.4, 'p24_interrogate', { z0: 1.01, z1: 1.06, ember: C.redBright, trans: 'crimson', frameColor: C.crimson });
  cue(s15b, 'celloLow');

  // L15: Corners imp against wall — cash is gone!
  const s16 = mkPlate('S16', 15, 'p25_no_cash', { z0: 1.00, z1: 1.06, shakeDur: 0.2, ember: C.amber, trans: 'white', frameColor: C.amber });
  cue(s16, 'crunch');

  // L16: Imp frantically pulls out glowing red crystal
  const s17 = mkPlate('S17', 16, 'p26_fumble', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'shutter', frameColor: C.redBright });
  cue(s17, 'shutter');

  // L17: Shocked Jin-Woo — A DOWN GEM?!
  const s18 = mkPlate('S18', 17, 'p27_red_gem_shock', { z0: 1.00, z1: 1.07, ember: C.redBright, trans: 'crimson' });
  cue(s18, 'zap');
  const s18b = mkPlate('S18B', L(17) + 2.5, 'p28_gem_hand', {
    z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'white', frameColor: C.redBright,
    badge: 'DOWN GEM · RARE CRYSTAL', badgeBg: '#24080C', badgeFg: '#FF6B7B', badgeBd: C.redBright,
  });
  cue(s18b, 'nagaBell');

  // L18: Underground treasure hunted from beasts
  const s19 = mkPlate('S19', 18, 'p29_gems_lore', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: C.cyan });
  cue(s19, 'celloLow');

  // L19: Thumb-sized gem worth tens of millions!
  const s20 = mkPlate('S20', 19, 'p30_yeti_slayer', { z0: 1.01, z1: 1.06, ember: C.redBright, trans: 'crimson', frameColor: C.crimson });
  cue(s20, 'riser');

  // L20: Wait — Imp actually holds TWO Down Gems (Red + Blue)!!
  const s21 = mkPlate('S21', 20, 'p31_two_gems', { z0: 1.00, z1: 1.06, ember: C.cyan, trans: 'white', frameColor: C.cyan });
  cue(s21, 'zap');

  // L21: Punches imp sky-high & snatches BOTH gems!
  const s22 = mkPlate('S22', 21, 'p32_punch_imp', { z0: 1.07, z1: 1.01, shakeDur: 0.25, shakeAmp: 14, speed: 0.4, ember: C.gold, trans: 'crimson', frameColor: C.gold });
  cue(s22, 'slam');
  const s22b = mkPlate('S22B', L(21) + 2.4, 'p33_snatch', { z0: 1.06, z1: 1.01, speed: 0.35, ember: C.redBright, trans: 'white', frameColor: C.gold });
  cue(s22b, 'blade');

  // L22: Imp flees through Gate
  const s23 = mkPlate('S23', 22, 'p34_imp_flee', { z0: 1.00, z1: 1.06, ember: '#9A6FE8', trans: 'dark', frameColor: '#695C88' });
  cue(s23, 'swishDeep');

  // L23: Thrilled holding priceless treasure
  const s24 = mkPlate('S24', 23, 'p28_gem_hand', { z0: 1.04, z1: 1.00, ember: C.gold, trans: 'dark', frameColor: C.gold });
  cue(s24, 'heartbeat');

  // L24: Blue Gem drops on floor -> CRACK!! FLASH!!
  const s25 = mkPlate('S25', 24, 'p35_gem_drop_crack', { z0: 1.00, z1: 1.07, shakeDur: 0.3, shakeAmp: 13, ember: C.white, trans: 'white', frameColor: C.cyan });
  cue(s25, 'crack'); cue(s25 + 0.35, 'riser');

  // L25: Blinding glow cliffhanger -> Episode 3 Ends!
  const s26 = mkPlate('S26', 25, 'p36_flash_shock', { z0: 1.01, z1: 1.06, ember: C.white, trans: 'white', frameColor: C.white });
  cue(s26, 'slam');
  const s27 = mkPlate('S27', L(25) + 2.2, 'p37_end', { z0: 1.02, z1: 1.00, dust: 16, vig: 0.85, ember: C.amber, trans: 'dark', frameColor: '#252B3D' });
  cue(s27, 'nagaBell');

  return {
    shots, cues,
    meta: {
      episode: 3, shots: shots.length, version: '2.1.0',
      gunAt: +L(9).toFixed(2), apeAt: +L(14).toFixed(2), fightAt: +L(21).toFixed(2),
      calmAt: +L(18).toFixed(2), fallAt: +L(24).toFixed(2), endAt: +(L(25) + 2.2).toFixed(2),
    },
  };
}
