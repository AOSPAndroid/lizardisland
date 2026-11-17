// ============================================================================
// FLAT EARTH: every tuning number. game.js, bots.js, render.js, main.js and
// tools/sim.js read from here; nothing else hard-codes balance.
// World units: the disc is centered on (0,0), a fighter is ~2.3 units wide.
// Angles: 0 = right, +y = down. Rerun `node tools/sim.js` after any change.
// ============================================================================
(function (root) {
  'use strict';
  root.CONFIG = {
    dt: 1 / 60,                   // fixed logic step
    T: 4,                         // tile size: the ground is a grid of 4x4 tiles that crumble one by one

    view: { w: 172, ahead: 0.04 },  // world units across the (landscape) screen; camera leans toward the aim

    // ---- the match ------------------------------------------------------------------
    // Damage is a percent, not HP: the more % you have, the farther hits throw you.
    // You are only out when you fall off the edge of the world.
    modes: {
      royale: {
        players: 8, r: 118, drop: 1.2, maxTime: 175,
        spawnR: 0.66,                 // spawns sit on this share of the radius
        // the edge crumbles in steps: at time `at` (s) everything farther than r (plus edge noise) falls
        phases: [{ at: 24, r: 100 }, { at: 42, r: 84 }, { at: 60, r: 68 }, { at: 78, r: 53 }, { at: 96, r: 40 }, { at: 116, r: 28 }, { at: 138, r: 17 }, { at: 160, r: 0 }],
        blocks: 16, crates: 12,
      },
      duel: {
        players: 2, r: 60, drop: 1.0, maxTime: 110,
        spawnR: 0.6,
        phases: [{ at: 20, r: 50 }, { at: 36, r: 40 }, { at: 52, r: 30 }, { at: 68, r: 21 }, { at: 84, r: 12 }, { at: 100, r: 0 }],
        blocks: 5, crates: 3,
      },
    },
    crumble: {
      warn: 2.4,                  // s of cracking + shaking before a tile falls
      stagger: 1.6,               // tiles of one step fall over this many seconds (a cascade, not a pop)
      noise: 7,                   // the edge is ragged by up to this many units
    },
    blocks: {
      stoneHp: 46, crateHp: 14, palmHp: 70, metalHp: 90, pillarHp: 400,
      clearCenter: 12,            // no cover right in the middle
      dropChance: 0.75,           // a broken crate drops a pickup
    },
    pickups: { r: 3.6, donut: 25, battery: 45, donutW: 0.6 },   // donut: -30 %, battery: +45 super charge

    // ---- fighters ---------------------------------------------------------------------
    fighter: {
      r: 2.3,
      friction: 6.5,              // knockback slide decays at this rate (1/s); slide distance = kb distance
      kbBase: 0.35,               // knockback distance = kb * (kbBase + pct * kbPerPct) / weight
      kbPerPct: 0.037,
      kbMax: 140,                 // cap on one hit's slide distance
      stun: [0.06, 0.011],        // hitstun = a + b * slide distance (no moving or rolling)
      teeter: 0.4,                // s of cartoon running-on-air over the void: roll (or stomp) back to survive
      roll: { time: 0.3, speed: 62, cd: 1.25 },  // i-frames for the whole roll
      fireLock: 0.12,             // s after a shot before the next one
      creditTime: 5,              // a fall within this many s of a hit counts as a KO for the hitter
      superMax: 100,
    },
    // Each hero: one weapon (ammo pips that reload one at a time) and one super (charged by dealing damage).
    heroes: {
      truther: {
        name: 'TRUTHER', tag: 'Burst blaster · Tinfoil Dome', speed: 30, weight: 1.0, ammo: 3, reload: 0.95, gain: 1.5,
        shot: { kind: 'bolt', n: 3, gap: 0.075, dmg: 4, kb: 7, speed: 120, range: 64, r: 0.8, spread: 0.035 },
        super: { kind: 'dome', time: 2.2, r: 8.5, push: 17, slow: 0.7 },
      },
      agent: {
        name: 'AGENT', tag: 'Shotgun · Flashy Thing', speed: 35, weight: 1.25, ammo: 3, reload: 1.0, gain: 1.55, rollCd: 0.7,
        shot: { kind: 'pellet', n: 5, spread: 0.26, dmg: 3.5, kb: 6.6, speed: 125, range: 43, r: 0.7 },
        super: { kind: 'flash', range: 39, cone: 0.6, daze: 1.35, dmg: 6, kb: 3 },
      },
      grey: {
        name: 'GREY', tag: 'Charge ray · Gravity Well', speed: 33, weight: 0.85, ammo: 2, reload: 1.45, gain: 1.45,
        shot: { kind: 'probe', dmg: [5, 13], kb: [8.5, 19], speed: 210, range: 86, r: 0.9, charge: 0.7, chargeSlow: 0.45 },
        super: { kind: 'well', range: 62, delay: 0.35, time: 1.8, r: 24, pull: 30 },
      },
      bigfoot: {
        name: 'BIGFOOT', tag: 'Rock lob · Stomp', speed: 27, weight: 1.35, ammo: 3, reload: 1.2, gain: 1.5,
        shot: { kind: 'rock', dmg: 9, kb: 14, range: 64, min: 12, flight: [0.32, 0.6], splash: 8, blockMul: 2.5, r: 1.4 },
        super: { kind: 'stomp', range: 42, air: 0.55, r: 17, dmg: 10, kb: 20 },
      },
    },
    heroOrder: ['truther', 'agent', 'grey', 'bigfoot'],

    // ---- story: a secret island run by lizard people and aliens -----------------------
    // Each level: waves of guards drop in; knock them all into the sea. A boss every 4th level.
    // You have `hearts` falls per level (each one = parachute back in at 0 %).
    story: {
      hearts: 2,
      warn: 1.1,                  // s a landing marker shows before a guard drops in
      nextWave: 1,                // the next wave comes when this many guards (or fewer) are left...
      waveGap: 1.8,               // ...and at least this long after the last one
      maxAlive: 5,
      respawn: 1.3,               // s after a fall before the parachute
      foeDmg: 0.6, foeKb: 0.6,    // guards' damage and knockback on you (you are the hero here)
      levels: [
        { name: 'THE BEACH', zone: 'beach', mix: 'easy', par: 40, waves: [['lizard', 'lizard'], ['lizard', 'lizard']] },
        { name: 'THE DOCKS', zone: 'docks', mix: 'easy', par: 40, waves: [['lizard', 'lizard'], ['lizard', 'spitter'], ['lizard', 'lizard', 'lizard']] },
        { name: 'PALM GROVE', zone: 'beach', mix: 'easy', par: 65, waves: [['lizard', 'lizard'], ['brute', 'lizard'], ['spitter', 'spitter', 'lizard']] },
        { name: 'SERGEANT SCALES', zone: 'arena', theme: 'fort', boss: 'scales', bossSkill: 'regular', mix: 'easy', par: 55, waves: [['scales']], adds: { every: 13, types: ['lizard', 'lizard'] } },
        { name: 'THE JUNGLE', zone: 'jungle', mix: 'mid', par: 60, waves: [['lizard', 'lizard', 'lizard'], ['drone', 'lizard'], ['brute', 'spitter', 'lizard']] },
        { name: 'CROP CIRCLES', zone: 'jungle', theme: 'crop', mix: 'mid', par: 60, waves: [['drone', 'drone'], ['lizard', 'lizard', 'drone'], ['brute', 'drone', 'drone']] },
        { name: 'THE CLIFFS', zone: 'cliffs', mix: 'mid', par: 60, waves: [['spitter', 'spitter', 'lizard'], ['lizard', 'lizard', 'drone'], ['brute', 'brute', 'drone']] },
        { name: 'COMMANDER ZORP', zone: 'arena', theme: 'ufo', boss: 'zorp', bossSkill: 'veteran', mix: 'mid', par: 60, waves: [['zorp']], adds: { every: 14, types: ['drone', 'drone'] } },
        { name: 'THE BUNKER', zone: 'base', mix: 'hard', par: 75, waves: [['lizard', 'lizard', 'lizard', 'lizard'], ['brute', 'drone', 'lizard'], ['spitter', 'spitter', 'lizard', 'lizard']] },
        { name: 'THE HANGAR', zone: 'base', theme: 'hangar', mix: 'hard', par: 70, waves: [['drone', 'drone', 'drone'], ['brute', 'lizard', 'lizard', 'drone'], ['brute', 'brute', 'spitter', 'spitter']] },
        { name: 'THE LAB', zone: 'base', theme: 'lab', mix: 'hard', par: 70, waves: [['lizard', 'lizard', 'drone'], ['brute', 'spitter', 'drone'], ['brute', 'brute', 'drone', 'lizard']] },
        { name: 'THE LIZARD KING', zone: 'arena', theme: 'throne', boss: 'king', bossSkill: 'veteran', mix: 'hard', par: 75, waves: [['king']], adds: { every: 16, types: ['lizard', 'brute'] } },
      ],
      // guard skill per level (after level 12 the island loops with 'loop')
      mixes: { easy: { rookie: 0.85, regular: 0.15 }, mid: { rookie: 0.45, regular: 0.5, veteran: 0.05 }, hard: { rookie: 0.3, regular: 0.55, veteran: 0.15 }, loop: { regular: 0.5, veteran: 0.5 } },
      rewards: { clear: 20, perLevel: 3, boss: 50, ko: 2, star: 10 },
    },
    // the guards (same weapon rules as the heroes; bosses charge their super over time)
    enemies: {
      lizard:  { name: 'LIZARD GUARD', pref: 34, speed: 26, weight: 0.5, ammo: 2, reload: 1.35, gain: 0,
        shot: { kind: 'bolt', n: 1, gap: 0.1, dmg: 4, kb: 8, speed: 95, range: 58, r: 0.9, spread: 0.02 }, super: null },
      brute:   { name: 'LIZARD BRUTE', pref: 15, speed: 23, weight: 0.95, ammo: 2, reload: 1.5, gain: 0,
        shot: { kind: 'pellet', n: 4, spread: 0.24, dmg: 3.5, kb: 6.5, speed: 110, range: 32, r: 0.8 }, super: null },
      spitter: { name: 'SPITTER', pref: 40, speed: 24, weight: 0.55, ammo: 2, reload: 1.6, gain: 0,
        shot: { kind: 'rock', dmg: 6.5, kb: 11, range: 58, min: 14, flight: [0.45, 0.75], splash: 7, blockMul: 1, r: 1.2, acid: true }, super: null },
      drone:   { name: 'GREY DRONE', pref: 56, speed: 30, weight: 0.5, ammo: 1, reload: 1.8, gain: 0,
        shot: { kind: 'probe', dmg: [4, 10], kb: [7, 15], speed: 185, range: 80, r: 0.9, charge: 0.8, chargeSlow: 0.4 }, super: null },
      scales:  { name: 'SERGEANT SCALES', boss: true, pref: 30, speed: 25, weight: 1.8, ammo: 3, reload: 0.95, gain: 0, supRegen: 8,
        shot: { kind: 'bolt', n: 3, gap: 0.09, dmg: 4, kb: 7.5, speed: 105, range: 62, r: 1.0, spread: 0.09 },
        super: { kind: 'stomp', range: 40, air: 0.65, r: 18, dmg: 10, kb: 18 } },
      zorp:    { name: 'COMMANDER ZORP', boss: true, pref: 48, speed: 28, weight: 1.35, ammo: 2, reload: 1.15, gain: 0, supRegen: 7,
        shot: { kind: 'probe', dmg: [5, 12], kb: [8, 17], speed: 200, range: 86, r: 1.1, charge: 0.6, chargeSlow: 0.5 },
        super: { kind: 'well', range: 62, delay: 0.45, time: 2.0, r: 24, pull: 27 } },
      king:    { name: 'THE LIZARD KING', boss: true, pref: 16, speed: 24, weight: 1.3, ammo: 3, reload: 1.25, gain: 0, supRegen: 5,
        shot: { kind: 'pellet', n: 5, spread: 0.3, dmg: 3.2, kb: 6.5, speed: 115, range: 36, r: 0.9 },
        super: { kind: 'dome', time: 2.4, r: 11, push: 22, slow: 0.8 } },
    },

    // ---- bots -------------------------------------------------------------------------
    // react: s before the first shot at a new target; aimErr: radians of aim noise per shot;
    // lead: how much of a target's motion they lead (0 = shoot where you are); dodge: chance to roll
    // out of a shot's path; recover: chance to roll back from the edge; edge: how much they respect
    // the edge and cracking ground; strafe: sideways movement in fights; supers: how well they use supers
    skills: {
      rookie:  { react: [0.45, 0.8],  aimErr: 0.2,  lead: 0.1,  dodge: 0.06, recover: 0.3,  edge: 0.45, strafe: 0.3,  supers: 0.4, charge: 0.4, think: 0.22, burst: 0.55 },
      regular: { react: [0.28, 0.48], aimErr: 0.11, lead: 0.55, dodge: 0.28, recover: 0.72, edge: 0.8,  strafe: 0.6,  supers: 0.7, charge: 0.8, think: 0.16, burst: 0.75 },
      veteran: { react: [0.16, 0.28], aimErr: 0.055, lead: 0.92, dodge: 0.6, recover: 0.95, edge: 1.0,  strafe: 0.85, supers: 0.95, charge: 1.0, think: 0.11, burst: 0.9 },
      // a decent human thumb for tools/sim.js: human reaction, manual aim with some lead
      hero:    { react: [0.25, 0.4],  aimErr: 0.075, lead: 0.7,  dodge: 0.35, recover: 0.8,  edge: 0.85, strafe: 0.65, supers: 0.75, charge: 0.85, think: 0.14, burst: 0.8 },
    },
    // the bot mix gets tougher as your trophies climb (matchmaking against bots)
    tiers: [
      { at: 0,   mix: { rookie: 0.85, regular: 0.15, veteran: 0 } },
      { at: 60,  mix: { rookie: 0.45, regular: 0.45, veteran: 0.1 } },
      { at: 180, mix: { rookie: 0.25, regular: 0.55, veteran: 0.2 } },
      { at: 400, mix: { rookie: 0.1, regular: 0.55, veteran: 0.35 } },
      { at: 700, mix: { rookie: 0, regular: 0.45, veteran: 0.55 } },
    ],
    names: ['TruthSeeker', 'WakeUpSheeple', 'Tinfoil_Tom', 'MoonHoax', 'BirdsArentReal', 'xFileZ', 'IceWallGuard', 'Nessie4ever',
      'ReptoidRick', 'chemtrail_kev', 'UFOlogist', 'GreyMatter', 'DeepState?', 'cropcircle', 'MothmanFan', 'HollowEarth',
      'Edge_Lord', 'Area_52', 'NotAClone', 'Sasquatchy', 'StargazerX', 'MIB_Mike', 'Lizzy', 'TheFlatOne'],
    colors: ['#ff5d8f', '#4fd7e8', '#9cff7a', '#ffd23f', '#c46bff', '#ff9f5a', '#7bdcff', '#ff6b5a', '#b7a4ff', '#58e0a0'],

    // ---- touch controls (CSS px) -----------------------------------------------------
    input: {
      stickR: 46,                 // thumb travel for full deflection
      dead: 9,                    // aim drags shorter than this are a tap (= auto-aim) or, after a drag, a cancel
      cancelR: 0.22,              // releasing the aim stick back inside this share of stickR cancels
    },

    // ---- meta -------------------------------------------------------------------------
    rewards: { place: [[1, 60], [2, 35], [3, 25], [4, 16], [8, 8]], ko: 6, duelWin: 25, duelLoss: 5 },
    trophies: { place: [[1, 20], [2, 12], [3, 7], [4, 3], [5, 0], [6, -3], [8, -6]], ko: 2, freeBelow: 40 },
    unlock: { agent: 150, grey: 300, bigfoot: 450 },
    ads: { duration: 3, parachuteMinAlive: 3 },   // simulated rewarded ads
  };
})(typeof window !== 'undefined' ? window : globalThis);
