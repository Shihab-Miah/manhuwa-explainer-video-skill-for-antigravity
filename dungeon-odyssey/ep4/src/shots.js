// Dungeon Odyssey — Episode 4 (Conversational Hinglish Audio + English Subtitles)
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
    const st = typeof startAt === 'number' && Number.isInteger(startAt) && startAt <= 20 ? cut(startAt) : startAt;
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

  // L0: Blue Gem vanished -> DING system alert
  const s01 = mkPlate('S01', 0, 'p01_shock', { z0: 1.00, z1: 1.05, ember: C.white, trans: 'white', frameColor: C.cyan });
  cue(s01 + 0.05, 'zap');

  // L1: Offered to altar -> 24h restore, 72h upgrade
  const s02 = mkPlate('S02', 1, 'p02_offered', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'shutter', frameColor: '#3FE8B0' });
  cue(s02, 'nagaBell');
  const s02b = mkPlate('S02B', L(1) + 3.0, 'p04_timer_ring', { z0: 1.00, z1: 1.04, ember: '#3FE8B0', trans: 'dark', frameColor: '#3FE8B0' });
  cue(s02b, 'zap');

  // L2: Clenches fist -> Lost car's worth -> Episode 4 Title
  const s03 = mkPlate('S03', 2, 'p05_lost_car', { z0: 1.00, z1: 1.06, shakeDur: 0.22, ember: C.redBright, trans: 'crimson', frameColor: C.crimson });
  cue(s03, 'slam');
  const s03b = mkPlate('S03B', L(2) + 2.4, 'p00_title', { z0: 1.02, z1: 1.06, dust: 28, ember: C.amber, trans: 'dark', badge: 'EPISODE 4 · DUNGEON ODYSSEY' });
  cue(s03b, 'nagaBell');

  // L3: Three days later -> Sold red gem (18M won) -> Hyunji wedding happy!
  const s04 = mkPlate('S04', 3, 'p07_appraiser_sold', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'shutter', frameColor: C.gold });
  cue(s04, 'shutter');
  const s04b = mkPlate('S04B', L(3) + 2.8, 'p06_wedding', { z0: 1.00, z1: 1.05, ember: C.gold, trans: 'white', frameColor: C.gold });
  cue(s04b, 'swishDeep');

  // L4: Waiting in room -> 72h complete -> OPEN GATE CRACK!
  const s05 = mkPlate('S05', 4, 'p08_room_wait', { z0: 1.00, z1: 1.04, ember: '#3FE8B0', trans: 'dark', frameColor: '#56647E' });
  cue(s05, 'celloLow');
  const s05b = mkPlate('S05B', L(4) + 2.5, 'p10_open_gate', { z0: 1.00, z1: 1.06, shakeDur: 0.22, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0' });
  cue(s05b, 'crack');

  // L5: Steps inside -> Rank 2 upgrade + Enemy warning
  const s06 = mkPlate('S06', 5, 'p11_step_in', { z0: 1.04, z1: 1.00, ember: '#3FE8B0', trans: 'dark' });
  cue(s06, 'footsteps');
  const s06b = mkPlate('S06B', L(5) + 2.6, 'p12_rank2_hud', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'cyan', frameColor: C.redBright });
  cue(s06b, 'riser');

  // L6: Naga Nest unlocked behind wall -> RUMBLE + monster screeches
  const s07 = mkPlate('S07', 6, 'p13_naga_nest_hud', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'shutter', frameColor: '#3FE8B0' });
  cue(s07, 'zap');
  const s07b = mkPlate('S07B', L(6) + 2.5, 'p14_rumble_dust', { z0: 1.05, z1: 1.01, shakeDur: 0.3, shakeAmp: 12, ember: C.amber, trans: 'dark' });
  cue(s07b, 'stoneGrind');

  // L7: Braced for terrifying monsters -> OUT POP 6 TINY BABY NAGAS!!
  const s08 = mkPlate('S08', 7, 'p16_burst_shadow', { z0: 1.00, z1: 1.07, speed: 0.35, ember: C.redBright, trans: 'crimson' });
  cue(s08, 'roar');
  const s08b = mkPlate('S08B', L(7) + 2.7, 'p18_cute_workers', {
    z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0',
    badge: '6 BABY NAGA WORKERS', badgeBg: '#091E1A', badgeFg: '#5FF5C0', badgeBd: '#3FE8B0',
  });
  cue(s08b, 'shutter');

  // L8: Sends 3 scouts out to map & collect loot safely
  const s09 = mkPlate('S09', 8, 'p19_three_scouts', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'dark', frameColor: '#3FE8B0' });
  cue(s09, 'celloLow');

  // L9: Assigns remaining 3 to dig Storage Room
  const s10 = mkPlate('S10', 9, 'p21_digger_cute', { z0: 1.00, z1: 1.06, ember: C.gold, trans: 'shutter', frameColor: C.amber });
  cue(s10, 'thud');

  // L10: Dug entire Storage Room in under an hour!
  const s11 = mkPlate('S11', 10, 'p22_storage_built', { z0: 1.01, z1: 1.06, speed: 0.25, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0' });
  cue(s11, 'crunch'); cue(s11 + 0.5, 'zap');

  // L11: Only ONE loaded scout returns -> Jin-Woo panics "Where are the others?!"
  const s12 = mkPlate('S12', 11, 'p23_one_returned', { z0: 1.00, z1: 1.05, shakeDur: 0.2, ember: C.redBright, trans: 'crimson', frameColor: C.amber });
  cue(s12, 'slam');
  const s12b = mkPlate('S12B', L(11) + 2.8, 'p25_jin_worried', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'shutter', frameColor: C.redBright });
  cue(s12b, 'heartbeat');

  // L12: Turns out everyone is safe -> His worry boosts worker morale!
  const s13 = mkPlate('S13', 12, 'p26_morale_boost', {
    z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0',
    badge: 'MORALE INCREASED!', badgeBg: '#091E1A', badgeFg: '#5FF5C0', badgeBd: '#3FE8B0',
  });
  cue(s13, 'nagaBell');

  // L13: Hands over handmade map -> System Labyrinth Map Updated!
  const s14 = mkPlate('S14', 13, 'p27_hands_map', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: C.amber });
  cue(s14, 'swishDeep');
  const s14b = mkPlate('S14B', L(13) + 2.3, 'p28_map_update', { z0: 1.01, z1: 1.07, ember: '#3FE8B0', trans: 'cyan' });
  cue(s14b, 'zap');

  // L14: Ancient war scrap pile + 3 TINY DOWN GEMS!!
  const s15 = mkPlate('S15', 14, 'p29_pile_stuff', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'shutter', frameColor: '#7A6848' });
  cue(s15, 'crunch');
  const s15b = mkPlate('S15B', L(14) + 2.7, 'p31_tiny_gems', { z0: 1.00, z1: 1.06, ember: C.gold, trans: 'white', frameColor: C.gold });
  cue(s15b, 'nagaBell');

  // L15: Orders them to fetch all -> pauses at exit portal
  const s16 = mkPlate('S16', 15, 'p32_bring_all', { z0: 1.00, z1: 1.05, ember: '#3FE8B0', trans: 'dark', frameColor: '#3FE8B0' });
  cue(s16, 'shutter');
  const s16b = mkPlate('S16B', L(15) + 3.0, 'p33_freeze_turn', { z0: 1.00, z1: 1.04, ember: C.cyan, trans: 'dark', frameColor: C.cyan });
  cue(s16b, 'celloLow');

  // L16: What happens to these tiny kids if attacked?!
  const s17 = mkPlate('S17', 16, 'p34_happy_trio', { z0: 1.00, z1: 1.05, ember: C.amber, trans: 'dark', frameColor: C.amber });
  cue(s17, 'heartbeat');

  // L17: Gives up tens of millions -> Tosses ALL gems onto altar (+4 Energy)!
  const s18 = mkPlate('S18', 17, 'p35_toss_altar', { z0: 1.00, z1: 1.06, ember: '#3FE8B0', trans: 'cyan' });
  cue(s18, 'swishDeep');
  const s18b = mkPlate('S18B', L(17) + 2.2, 'p36_energy_flash', { z0: 1.01, z1: 1.07, shakeDur: 0.22, ember: C.white, trans: 'white', frameColor: C.cyan });
  cue(s18b, 'zap');

  // L18: Realizes why he felt restless for 5 years above ground
  const s19 = mkPlate('S19', 18, 'p30_old_war_junk', { z0: 1.00, z1: 1.04, ember: '#697294', trans: 'dark', frameColor: '#56647E' });
  cue(s19, 'celloLow');

  // L19: "It was just so boring up there!"
  const s20 = mkPlate('S20', 19, 'p37_bored_past', { z0: 1.00, z1: 1.05, ember: C.redBright, trans: 'white', frameColor: C.crimson });
  cue(s20, 'riser');

  // L20: Evil grin: "I wish to summon MORE Naga!!" -> To be continued
  const s21 = mkPlate('S21', 20, 'p38_evil_grin', { z0: 1.00, z1: 1.06, ember: C.redBright, trans: 'crimson', frameColor: C.redBright });
  cue(s21, 'slam');
  const s21b = mkPlate('S21B', L(20) + 1.8, 'p39_summon_more', { z0: 1.00, z1: 1.06, ember: '#3FE8B0', trans: 'white', frameColor: '#3FE8B0' });
  cue(s21b, 'nagaBell');
  const s22 = mkPlate('S22', L(20) + 3.8, 'p40_end', { z0: 1.02, z1: 1.00, dust: 16, vig: 0.85, ember: C.amber, trans: 'dark', frameColor: '#252B3D' });
  cue(s22, 'thud');

  return {
    shots, cues,
    meta: {
      episode: 4, shots: shots.length, version: '2.1.0',
      gunAt: +L(6).toFixed(2), apeAt: +L(7).toFixed(2), fightAt: +L(11).toFixed(2),
      calmAt: +L(13).toFixed(2), fallAt: +L(17).toFixed(2), endAt: +(L(20) + 3.8).toFixed(2),
    },
  };
}
