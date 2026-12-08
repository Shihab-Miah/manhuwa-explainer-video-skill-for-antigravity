// Dungeon Odyssey — Episode 2 (Conversational Hinglish Audio + English Subtitles, Anti-Blur Framed Plates)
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
    const st = typeof startAt === 'number' && startAt < 100 && Number.isInteger(startAt) && startAt <= 32 ? cut(startAt) : startAt;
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

  // L0: Jin-Woo wakes up in darkness despite spreading poison
  const s01 = mkPlate('S01', 0, 'p01_wake', { z0: 1.05, z1: 1.01, ember: '#9A6FE8', trans: 'dark', frameColor: '#7250B5' });
  cue(s01 + 0.06, 'celloLow');
  const s01b = mkPlate('S01B', L(0) + 2.7, 'p02_cave', { z0: 1.01, z1: 1.06, py0: 25, py1: -20, ember: '#8F6AD4', trans: 'dark' });
  cue(s01b, 'heartbeat');

  // L1: Broken arm & body healed
  const s02 = mkPlate('S02', 1, 'p03_fist', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'white', frameColor: C.cyan });
  cue(s02, 'zap');

  // L2: Near Floor 1 exit, Yoon-Joo bleeding on stone
  const s03 = mkPlate('S03', 2, 'p04_yoon', { z0: 1.05, z1: 1.01, py0: -25, py1: 20, ember: C.redBright, trans: 'crimson' });
  cue(s03, 'thud');

  // L3: No footprints, carries Yoon-Joo out
  const s04 = mkPlate('S04', 3, 'p05_carry', { z0: 1.00, z1: 1.06, py0: 18, py1: -18, ember: C.white, trans: 'dark', frameColor: '#6D6594' });
  cue(s04, 'footsteps');

  // L4: Escape & Episode 2 Title Lockup
  const s05 = mkPlate('S05', 4, 'p06_title', {
    z0: 1.02, z1: 1.06, ember: C.amber, dust: 28, trans: 'white',
    badge: 'EPISODE 2 · DUNGEON ODYSSEY',
  });
  cue(s05, 'nagaBell');

  // L5: Home watching Breaking News on TV
  const s06 = mkPlate('S06', 5, 'p07_tv', { z0: 1.00, z1: 1.04, ember: '#5280B8', trans: 'shutter', frameColor: '#4A6890' });
  cue(s06, 'shutter');

  // L6: 7 of 9 died, camera recording saved him from penalty
  const s07 = mkPlate('S07', 6, 'p08_cash', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'shutter', frameColor: '#736544' });
  cue(s07, 'shutter');

  // L7: Happy payment ready for Hyunji's wedding
  const s08 = mkPlate('S08', 7, 'p34_reach_pocket', { z0: 1.01, z1: 1.05, ember: C.gold, trans: 'dark', frameColor: '#8B794B' });
  cue(s08, 'swishDeep');

  // L8: Finds Hyunji in tears holding previous envelope
  const s09 = mkPlate('S09', 8, 'p09_hyun_fear', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: '#7A5442' });
  cue(s09, 'celloLow');

  // L9: Angry adoptive father arrives after finding out he went to a dungeon
  const s10 = mkPlate('S10', 9, 'p10_jin_tense', { z0: 1.00, z1: 1.06, shakeDur: 0.2, trans: 'crimson', frameColor: C.crimson });
  cue(s10, 'slam');

  // L10: Argues & father shuts him down
  const s11 = mkPlate('S11', 10, 'p11_dad_walk', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'dark', frameColor: '#8A4848' });
  cue(s11, 'thud');

  // L11: "You are part of this family — never go back!"
  const s12 = mkPlate('S12', 11, 'p12_hallway', { z0: 1.01, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: '#665E70' });
  cue(s12, 'celloLow');

  // L12: Government compensation abuses vs Dungeon Babies
  const s13 = mkPlate('S13', 12, 'p31_kid_past', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'dark', frameColor: '#6A4E66' });
  cue(s13, 'heartbeat');

  // L13: Jin-Woo lucky to find genuine love
  const s14 = mkPlate('S14', 13, 'p32_dark_peace', { z0: 1.01, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: '#415575' });
  cue(s14, 'celloLow');

  // L14: Back in bedroom -> sees mysterious snake tattoo
  const s15 = mkPlate('S15', 14, 'p13_tattoo_top', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'shutter', frameColor: '#56647E' });
  cue(s15, 'shutter');
  const s15b = mkPlate('S15B', L(14) + 2.4, 'p14_tattoo_snake', { z0: 1.00, z1: 1.06, ember: '#3FE8B0', trans: 'cyan', frameColor: '#3FE8B0' });
  cue(s15b, 'zap');

  // L15: Touches it -> glowing green HUD opens
  const s16 = mkPlate('S16', 15, 'p15_hud_naga', {
    z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'cyan', frameColor: '#3FE8B0',
    extra: (lt) => glow(540, 775, 420, '#3FE8B0', 0.14 + 0.08 * Math.sin(lt * 7)),
  });
  cue(s16, 'nagaBell');

  // L16: Rank 1 Naga Labyrinth, Durability 41/1050
  const s17 = mkPlate('S17', 16, 'p17_hud_portal', {
    z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0',
    badge: 'NAGA LABYRINTH · RANK 1', badgeBg: '#091E1A', badgeFg: '#5FF5C0', badgeBd: '#3FE8B0',
  });
  cue(s17, 'zap');

  // L17: Googling online -> Portal red dot Standby 1/1
  const s18 = mkPlate('S18', 17, 'p16_pc_game', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'shutter', frameColor: '#3FE8B0' });
  cue(s18, 'riser');

  // L18: Finger taps Portal -> CRACK!! Space shatters in room!
  const s19 = mkPlate('S19', 18, 'p18_tap_slip', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'dark', frameColor: '#3FE8B0' });
  cue(s19, 'zap');
  const s19b = mkPlate('S19B', L(18) + 2.2, 'p19_crack', { z0: 1.07, z1: 1.01, shakeDur: 0.35, shakeAmp: 15, ember: '#3FE8B0', speed: 0.42, trans: 'white' });
  cue(s19b, 'crack'); cue(s19b + 0.25, 'slam');

  // L19: Pulled inside & slammed below stone snake statue
  const s20 = mkPlate('S20', 19, 'p20_thud', { z0: 1.05, z1: 1.01, py0: -25, py1: 25, shakeDur: 0.22, ember: '#8A6AD4', trans: 'dark' });
  cue(s20, 'thud');
  const s20b = mkPlate('S20B', L(19) + 2.3, 'p21_statue', { z0: 1.01, z1: 1.07, py0: 35, py1: -30, ember: C.cyan, trans: 'dark' });
  cue(s20b, 'stoneGrind');

  // L20: Fast stone snake attacks from darkness!
  const s21 = mkPlate('S21', 20, 'p22_snake_eye', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'cyan', frameColor: C.cyan });
  cue(s21, 'roar');
  const s21b = mkPlate('S21B', L(20) + 2.3, 'p23_lunge', { z0: 1.07, z1: 1.02, shakeDur: 0.28, shakeAmp: 14, ember: C.cyan, speed: 0.45, trans: 'white' });
  cue(s21b, 'bloodSlash');

  // L21: Wraps coat around snake head & jumps back, needs weapon
  const s22 = mkPlate('S22', 21, 'p24_coat', { z0: 1.06, z1: 1.01, py0: -20, py1: 20, shakeDur: 0.2, ember: C.cyan, trans: 'crimson' });
  cue(s22, 'swishDeep');
  const s22b = mkPlate('S22B', L(21) + 2.8, 'p25_blue_eyes', { z0: 1.00, z1: 1.05, ember: C.cyan, trans: 'dark', frameColor: C.cyan });
  cue(s22b, 'zap');

  // L22: Herald crowns him "New King of the Naga" (18,230 snakes!)
  const s23 = mkPlate('S23', 22, 'p26_herald', {
    z0: 1.00, z1: 1.06, ember: C.cyan, trans: 'cyan', frameColor: C.cyan,
    badge: 'KING OF THE NAGA', badgeBg: '#091826', badgeFg: C.cyan, badgeBd: C.cyan,
  });
  cue(s23, 'nagaBell');

  // L23: Herald vanishes ("Think of this as fate, good luck!")
  const s24 = mkPlate('S24', 23, 'p21_statue', { z0: 1.04, z1: 1.00, ember: C.cyan, trans: 'dark' });
  cue(s24, 'celloLow');

  // L24: Jin-Woo yells "I hate labyrinths!!"
  const s25 = mkPlate('S25', 24, 'p27_jin_angry', { z0: 1.00, z1: 1.06, shakeDur: 0.22, shakeAmp: 12, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s25, 'slam');

  // L25: Hyunji's voice echoes through the bedroom rift!
  const s26 = mkPlate('S26', 25, 'p28_crack_voice', { z0: 1.00, z1: 1.05, ember: '#B491E8', trans: 'shutter', frameColor: '#8B74B8' });
  cue(s26, 'shutter');

  // L26: "Wait I'm changing!" Leaps cleanly back through rift!
  const s27 = mkPlate('S27', 26, 'p29_leap', { z0: 1.01, z1: 1.06, px0: 16, px1: -16, speed: 0.32, ember: C.white, trans: 'white', frameColor: C.white });
  cue(s27, 'swishDeep'); cue(s27 + 0.55, 'thud');

  // L27: Sweating comedic excuse — "I was just watching a gaming video!"
  const s28 = mkPlate('S28', 27, 'p30_gag', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: '#72809A' });
  cue(s28, 'shutter');

  // L28: Months after being freed fighting the labyrinth whispers
  const s29 = mkPlate('S29', 28, 'p31_kid_past', { z0: 1.00, z1: 1.05, ember: '#7A6AD4', trans: 'dark', frameColor: '#5B4EA6' });
  cue(s29, 'heartbeat');

  // L29: Hyunji bows apologizing, Jin-Woo smiles & reaches into pocket...
  const s30 = mkPlate('S30', 29, 'p33_hyun_cry', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'dark', frameColor: '#75664B' });
  cue(s30, 'celloLow');
  const s30b = mkPlate('S30B', L(29) + 2.5, 'p34_reach_pocket', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: C.amber });
  cue(s30b, 'shutter');

  // L30: Left his coat inside the labyrinth!
  const s31 = mkPlate('S31', 30, 'p24_coat', { z0: 1.04, z1: 1.00, ember: C.redBright, trans: 'crimson' });
  cue(s31, 'riser');

  // L31: Winged Goblin giggling inside rift looting his wallet!!
  const s32 = mkPlate('S32', 31, 'p35_goblin', { z0: 1.00, z1: 1.06, ember: C.gold, trans: 'white', frameColor: C.redBright });
  cue(s32, 'crack');
  const s32b = mkPlate('S32B', L(31) + 2.4, 'p36_goblin_room', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: C.amber });
  cue(s32b, 'zap');

  // L32: Deadpan horror cliffhanger -> Episode 2 Ends!
  const s33 = mkPlate('S33', 32, 'p37_shock', { z0: 1.01, z1: 1.06, shakeDur: 0.18, ember: C.redBright, trans: 'crimson' });
  cue(s33, 'slam');
  const s34 = mkPlate('S34', L(32) + 2.5, 'p38_end', {
    z0: 1.02, z1: 1.00, dust: 16, vig: 0.85, ember: C.amber, trans: 'dark', frameColor: '#252B3D',
  });
  cue(s34, 'nagaBell');

  return {
    shots, cues,
    meta: {
      episode: 2, shots: shots.length, version: '2.1.0',
      gunAt: +L(18).toFixed(2), apeAt: +L(20).toFixed(2), fightAt: +L(22).toFixed(2),
      calmAt: +L(27).toFixed(2), fallAt: +L(30).toFixed(2), endAt: +(L(32) + 2.5).toFixed(2),
    },
  };
}
