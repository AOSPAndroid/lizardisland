// ============================================================================
// THE RABBIT HOLE: every tuning number. game.js, bots.js, render.js, main.js and
// tools/sim.js read from here; nothing else hard-codes balance.
// World units: a tile is 8 units; the hero is ~4.4 units wide. Angles: 0 = right, +y = down.
// Content (maps, quests, clues, forum, dialogue) lives in js/data/. Rerun `node tools/sim.js`.
// ============================================================================
(function (root) {
  'use strict';
  root.CONFIG = {
    dt: 1 / 60,                   // fixed logic step
    T: 8,                         // tile size (world units)
    view: { w: 160 },             // world units across a landscape screen (~20 tiles)

    // ---- the hero -----------------------------------------------------------------
    player: {
      r: 2.2, speed: 37, hp: 6,                 // hp in half hearts (6 = 3 hearts)
      iframes: 0.85, hurtKb: 70, friction: 10,  // after a hit: invulnerable, pushed back
      roll: { time: 0.32, speed: 76, cd: 0.4 }, // i-frames for the whole roll
      swim: { speed: 0.42 },                     // in water: a slow paddle; no swinging, rolling or flashing, and foes won't follow
      // bat: tap = swing (hits in an arc), keep holding after the swing = charge, release = spin
      bat: { reach: 10.5, arc: 2.5, time: 0.22, hitFrom: 0.03, hitTo: 0.15, rest: 0.14, dmg: 1, kb: 66, stun: 0.24, assist: 17, assistArc: 1.25 },
      spin: { charge: 0.55, r: 13, time: 0.34, dmg: 2, kb: 100, stun: 0.55 },
      // the camera (dungeon item): ITEM = flash. Charges reload one at a time.
      camera: { charges: 3, recharge: 2.4, paranoidK: 0.6, range: 52, half: 0.62, stun: 1.8 },
      actR: 11, actArc: 1.7,                    // how close/in front a thing must be to talk / open / read it
      drinkHeal: 4,                             // an energy drink saves you once when you black out
    },
    // ---- a little kinder past the opening (game.js: foeTable): foes wind up a bit longer and wait longer between attacks, bosses
    // have less to give, you stay safe a little longer after a hit, and hearts drop more often. The opening keeps its tuned fights.
    ease: { windup: 1.08, cd: 1.2, bossHp: 0.85, iframes: 1.25, hearts: 1.5, skip: ['station', 'avalon', 'home'] },

    // ---- weapons you find: each overrides the bat's numbers (see player.bat) --------
    // block: hold the button to stop shots from the front. reflect: hits send shots back. dig: digs up X marks.
    weapons: {
      bat:       { dmg: 1, reach: 10.5, arc: 2.5, time: 0.22, rest: 0.14, kb: 66, stun: 0.24, spin: { dmg: 2, r: 13 } },
      paper:     { dmg: 1, reach: 8.6, arc: 2.3, time: 0.15, rest: 0.12, kb: 34, stun: 0.5, spin: { dmg: 1, r: 10 } },
      club:      { dmg: 1, reach: 13.5, arc: 2.0, time: 0.3, rest: 0.22, kb: 120, stun: 0.3, spin: { dmg: 2, r: 15.5 } },
      umbrella:  { dmg: 1, reach: 10, arc: 2.4, time: 0.22, rest: 0.14, kb: 58, stun: 0.24, spin: { dmg: 1, r: 12 }, block: true },
      whip:      { dmg: 1, reach: 18, arc: 0.9, time: 0.26, rest: 0.16, kb: 46, stun: 0.3, spin: { dmg: 1, r: 17 } },
      foilsword: { dmg: 2, reach: 11, arc: 2.5, time: 0.22, rest: 0.14, kb: 70, stun: 0.24, spin: { dmg: 3, r: 13 }, reflect: true },
      trowel:    { dmg: 1, reach: 8, arc: 2.0, time: 0.18, rest: 0.1, kb: 52, stun: 0.3, spin: { dmg: 2, r: 11 }, dig: true },
      bronze:    { dmg: 2, reach: 12, arc: 2.6, time: 0.22, rest: 0.12, kb: 80, stun: 0.28, spin: { dmg: 3, r: 14.5 } },
    },
    weaponOrder: ['bat', 'paper', 'club', 'umbrella', 'whip', 'trowel', 'foilsword', 'bronze'],

    // ---- guards and creeps (hp in bat hits; dmg in half hearts) --------------------
    foes: {
      suit:    { name: 'SUIT', ai: 'brawler', hp: 3, r: 2.3, speed: 26, sight: 64, reach: 9, windup: 0.42, lunge: 88, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [1, 3] },
      intern:  { name: 'INTERN', ai: 'lurker', hp: 4, r: 2.2, speed: 33, sight: 60, reach: 9, windup: 0.3, lunge: 100, lungeT: 0.18, dmg: 1, recover: 0.5, cd: [0.4, 0.9], weight: 0.9, coins: [1, 3],
        creep: 15, revealR: 13, behind: 1.75 },  // disguised: walks up smiling, strikes when your back is turned
      guard:   { name: 'GUARD', ai: 'shooter', hp: 4, r: 2.4, speed: 21, sight: 70, near: 24, far: 44, windup: 0.72, dart: 95, dartR: 1.1, dmg: 1, cd: [1.4, 2.2], range: 62,
        reach: 8, weight: 1.1, coins: [2, 4] },
      rat:     { name: 'RAT', ai: 'brawler', hp: 1, r: 1.4, speed: 44, sight: 50, reach: 6, windup: 0.22, lunge: 90, lungeT: 0.14, dmg: 1, recover: 0.45, cd: [0.3, 0.7], weight: 0.5, coins: [0, 1] },
      tvhead:  { name: 'TV HEAD', ai: 'floater', hp: 2, r: 2.2, speed: 15, sight: 70, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 2] },
      phantom: { name: '???', ai: 'phantom', hp: 1, r: 2.3, speed: 26, sight: 99, reach: 9, windup: 0.5, lunge: 70, lungeT: 0.18, dmg: 0, recover: 0.6, cd: [0.6, 1.2], weight: 1, life: 7, coins: [0, 0] },
      relay:   { name: 'RELAY', ai: 'relay', hp: 3, r: 3, speed: 0, weight: 99, coins: [0, 0] },
      // the reptilians (Warehouse 9)
      lizard:   { name: 'LIZARD SOLDIER', ai: 'brawler', hp: 5, r: 2.5, speed: 27, sight: 80, reach: 10, windup: 0.45, lunge: 95, lungeT: 0.2, dmg: 1, recover: 0.6, cd: [0.4, 0.9], weight: 1.5, coins: [2, 4] },
      shifter:  { name: 'SHAPESHIFTER', ai: 'lurker', hp: 3, r: 2.2, speed: 33, sight: 60, reach: 9, windup: 0.3, lunge: 100, lungeT: 0.18, dmg: 1, recover: 0.5, cd: [0.4, 0.9], weight: 0.9, coins: [1, 3], creep: 15, revealR: 13, behind: 1.75 },
      assassin: { name: 'LIZARD ASSASSIN', ai: 'brawler', hp: 2, r: 2.0, speed: 50, sight: 90, reach: 8, windup: 0.24, lunge: 120, lungeT: 0.14, dmg: 1, recover: 0.4, cd: [0.25, 0.6], weight: 0.7, coins: [1, 3] },
      lizardking: { name: 'THE REPTILIAN KING', ai: 'brawler', boss: true, hp: 30, r: 3.8, speed: 26, sight: 99, reach: 12, windup: 0.55, lunge: 130, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4,
        summon: { type: 'assassin', n: 3 }, enrage: { at: 0.3, speed: 36, cd: [0.15, 0.45], windup: 0.42 }, coins: [0, 0] },
      // the Owl Grove
      cultist:  { name: 'GROVE MEMBER', ai: 'brawler', hp: 3, r: 2.3, speed: 25, sight: 70, reach: 9, windup: 0.42, lunge: 88, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1, coins: [2, 4] },
      owl:      { name: 'THE GREAT OWL', ai: 'floater', boss: true, hp: 18, r: 4.2, speed: 16, sight: 99, orbit: 28, windup: 0.85, ring: { vr: 32, max: 40, th: 2.2, gap: 1.3 }, dmg: 1, cd: [1.9, 2.7], weight: 5, fly: true,
        summon: { type: 'cultist', n: 2 }, coins: [0, 0] },
      // the NutriMax factory
      worker:   { name: 'LINE WORKER', ai: 'brawler', hp: 3, r: 2.3, speed: 24, sight: 70, reach: 9, windup: 0.45, lunge: 85, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [1, 3] },
      qc:       { name: 'THE QUALITY CONTROLLER', ai: 'brawler', boss: true, hp: 28, r: 4.0, speed: 22, sight: 99, reach: 13, windup: 0.6, lunge: 120, lungeT: 0.25, dmg: 1, recover: 0.65, cd: [0.3, 0.8], weight: 4.5,
        summon: { type: 'worker', n: 3 }, enrage: { at: 0.3, speed: 30, cd: [0.2, 0.5] }, coins: [0, 0] },
      // Site 9
      mib:      { name: 'MAN IN BLACK', ai: 'shooter', hp: 4, r: 2.4, speed: 22, sight: 75, near: 24, far: 44, windup: 0.7, dart: 95, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.1, coins: [2, 4] },
      mibboss:  { name: 'THE MAN IN BLACK', ai: 'brawler', boss: true, hp: 24, r: 3.4, speed: 30, sight: 99, reach: 12, windup: 0.5, lunge: 125, lungeT: 0.22, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 3,
        summon: { type: 'mib', n: 2 }, enrage: { at: 0.3, speed: 38, cd: [0.2, 0.5] }, coins: [0, 0] },
      // the Cloud Station
      drone:    { name: 'CLOUD DRONE', ai: 'floater', hp: 2, r: 2.2, speed: 16, sight: 70, orbit: 26, windup: 0.75, ring: { vr: 34, max: 30, th: 2.2 }, dmg: 1, cd: [2.2, 3.0], weight: 0.6, fly: true, coins: [1, 2] },
      cloudmaker: { name: 'THE CLOUDMAKER', ai: 'floater', boss: true, hp: 24, r: 4.4, speed: 17, sight: 99, orbit: 32, windup: 0.8, ring: { vr: 36, max: 46, th: 2.4, gap: 1.1 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true,
        summon: { type: 'drone', n: 3 }, coins: [0, 0] },
      // Lunar Pictures
      rover:    { name: 'ROVER', ai: 'shooter', hp: 4, r: 2.6, speed: 18, sight: 75, near: 22, far: 44, windup: 0.7, dart: 90, dartR: 1.1, dmg: 1, cd: [1.4, 2.2], range: 60, reach: 8, weight: 1.6, coins: [1, 3] },
      director: { name: 'THE DIRECTOR', ai: 'shooter', boss: true, hp: 22, r: 3.2, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 100, dartR: 1.3, dmg: 1, cd: [0.8, 1.4], range: 70, reach: 9, weight: 3,
        summon: { type: 'rover', n: 2 }, coins: [0, 0] },
      // Atlantis
      crab:     { name: 'CRAB', ai: 'brawler', hp: 3, r: 2.2, speed: 30, sight: 70, reach: 8, windup: 0.35, lunge: 90, lungeT: 0.16, dmg: 1, recover: 0.5, cd: [0.3, 0.8], weight: 1.2, coins: [1, 2] },
      keeper:   { name: 'THE KEEPER OF ATLANTIS', ai: 'brawler', boss: true, hp: 26, r: 4.4, speed: 22, sight: 99, reach: 13, windup: 0.6, lunge: 120, lungeT: 0.24, dmg: 1, recover: 0.65, cd: [0.3, 0.8], weight: 5,
        summon: { type: 'crab', n: 3 }, enrage: { at: 0.3, speed: 30, cd: [0.2, 0.5] }, coins: [0, 0] },
      // batch 2: the Draco Depths, the 33rd floor, the Bellwether, the time lab, the SS Glimmer, the buried city, the sky projector
      draco:    { name: 'DRACO GUARD', ai: 'brawler', hp: 6, r: 2.6, speed: 28, sight: 90, reach: 10, windup: 0.45, lunge: 100, lungeT: 0.2, dmg: 1, recover: 0.6, cd: [0.35, 0.85], weight: 1.7, coins: [2, 5] },
      empress:  { name: 'THE DRACO EMPRESS', ai: 'brawler', boss: true, hp: 29, r: 4.0, speed: 27, sight: 99, reach: 13, windup: 0.55, lunge: 135, lungeT: 0.25, dmg: 1, recover: 0.6, cd: [0.3, 0.75], weight: 4.5,
        summon: { type: 'draco', n: 2 }, enrage: { at: 0.3, speed: 36, cd: [0.15, 0.4], windup: 0.4 }, coins: [0, 0] },
      acolyte:  { name: 'ACOLYTE', ai: 'brawler', hp: 3, r: 2.3, speed: 27, sight: 80, reach: 9, windup: 0.4, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.85], weight: 1, coins: [2, 4] },
      architect: { name: 'THE GRAND ARCHITECT', ai: 'shooter', boss: true, hp: 26, r: 3.4, speed: 22, sight: 99, near: 26, far: 48, windup: 0.6, dart: 105, dartR: 1.3, dmg: 1, cd: [0.7, 1.2], range: 72, reach: 9, weight: 3,
        summon: { type: 'acolyte', n: 3 }, coins: [0, 0] },
      butler:   { name: 'BUTLER', ai: 'brawler', hp: 3, r: 2.3, speed: 30, sight: 80, reach: 9, windup: 0.38, lunge: 95, lungeT: 0.18, dmg: 1, recover: 0.5, cd: [0.35, 0.85], weight: 1, coins: [3, 6] },
      bodyguard: { name: 'BODYGUARD', ai: 'shooter', hp: 4, r: 2.5, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 95, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.3, coins: [2, 4] },
      chairman: { name: 'THE CHAIRMAN', ai: 'brawler', boss: true, hp: 26, r: 3.4, speed: 28, sight: 99, reach: 12, windup: 0.5, lunge: 125, lungeT: 0.22, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 3,
        summon: { type: 'bodyguard', n: 2 }, enrage: { at: 0.3, speed: 36, cd: [0.2, 0.5] }, coins: [0, 0] },
      echo:     { name: 'ECHO', ai: 'brawler', hp: 2, r: 2.2, speed: 36, sight: 90, reach: 9, windup: 0.32, lunge: 100, lungeT: 0.17, dmg: 1, recover: 0.5, cd: [0.3, 0.8], weight: 0.8, coins: [1, 2] },
      chrono:   { name: 'THE TIMEKEEPER', ai: 'floater', boss: true, hp: 24, r: 4.2, speed: 17, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 34, max: 44, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.6, 2.4], weight: 5, fly: true,
        summon: { type: 'echo', n: 3 }, coins: [0, 0] },
      sailorghost: { name: 'GHOST SAILOR', ai: 'brawler', hp: 3, r: 2.3, speed: 25, sight: 80, reach: 9, windup: 0.42, lunge: 90, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 0.9, coins: [1, 3] },
      captain:  { name: 'THE CAPTAIN', ai: 'brawler', boss: true, hp: 28, r: 3.6, speed: 24, sight: 99, reach: 13, windup: 0.55, lunge: 125, lungeT: 0.24, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 4,
        summon: { type: 'sailorghost', n: 3 }, enrage: { at: 0.3, speed: 32, cd: [0.2, 0.5] }, coins: [0, 0] },
      mudman:   { name: 'MUD MAN', ai: 'brawler', hp: 5, r: 2.5, speed: 18, sight: 80, reach: 10, windup: 0.55, lunge: 85, lungeT: 0.22, dmg: 1, recover: 0.7, cd: [0.5, 1.1], weight: 2, coins: [1, 3] },
      giant:    { name: 'THE GIANT', ai: 'brawler', boss: true, hp: 32, r: 4.6, speed: 20, sight: 99, reach: 14, windup: 0.65, lunge: 120, lungeT: 0.26, dmg: 1, recover: 0.7, cd: [0.35, 0.85], weight: 6,
        summon: { type: 'mudman', n: 2 }, enrage: { at: 0.3, speed: 28, cd: [0.2, 0.5] }, coins: [0, 0] },
      projectionist: { name: 'THE PROJECTIONIST', ai: 'floater', boss: true, hp: 21, r: 4.4, speed: 17, sight: 99, orbit: 32, windup: 0.8, ring: { vr: 36, max: 46, th: 2.4, gap: 1.1 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true,
        summon: { type: 'drone', n: 3 }, coins: [0, 0] },
      // the finale: the board that bought the HUM
      board:    { name: 'THE BOARD', ai: 'floater', boss: true, hp: 36, r: 4.6, speed: 16, sight: 99, orbit: 30, windup: 0.75, ring: { vr: 34, max: 48, th: 2.4, gap: 1.1 }, dmg: 1, cd: [1.4, 2.1], weight: 6, fly: true,
        summon: { type: 'suit', n: 3 }, enrage: { at: 0.3, cd: [0.9, 1.4], speed: 20 }, hpLess: { item: 'seat', per: 4, max: 5 }, coins: [0, 0] },
      // the story levels: the Library Beneath, Project Nightcap, Terminal Zero
      pagegolem: { name: 'PAGE GOLEM', ai: 'brawler', hp: 3, r: 2.3, speed: 22, sight: 80, reach: 9, windup: 0.45, lunge: 85, lungeT: 0.2, dmg: 1, recover: 0.6, cd: [0.4, 0.9], weight: 0.8, coins: [1, 3] },
      latefee:  { name: 'THE LATE FEE', ai: 'floater', boss: true, hp: 17, r: 4.0, speed: 16, sight: 99, orbit: 28, windup: 0.8, ring: { vr: 32, max: 42, th: 2.2, gap: 1.2 }, dmg: 1, cd: [1.6, 2.4], weight: 4, fly: true,
        summon: { type: 'pagegolem', n: 2 }, coins: [0, 0] },
      orderbot: { name: 'ORDERLY-BOT', ai: 'brawler', hp: 4, r: 2.4, speed: 26, sight: 80, reach: 9, windup: 0.42, lunge: 92, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.85], weight: 1.6, coins: [1, 3] },
      sandman:  { name: 'THE SANDMAN', ai: 'floater', boss: true, hp: 19, r: 4.2, speed: 16, sight: 99, orbit: 30, windup: 0.8, ring: { vr: 30, max: 46, th: 2.4, gap: 1.2 }, dmg: 1, cd: [1.5, 2.3], weight: 5, fly: true,
        summon: { type: 'orderbot', n: 2 }, enrage: { at: 0.3, cd: [1.0, 1.6] }, coins: [0, 0] },
      luggage:  { name: 'THE LOST LUGGAGE', ai: 'brawler', boss: true, hp: 23, r: 4.2, speed: 22, sight: 99, reach: 13, windup: 0.6, lunge: 130, lungeT: 0.25, dmg: 1, recover: 0.65, cd: [0.3, 0.8], weight: 5,
        summon: { type: 'rat', n: 3 }, enrage: { at: 0.3, speed: 30, cd: [0.2, 0.5] }, coins: [0, 0] },
      // the Pyramid of Avalon
      mummy:   { name: 'MUMMY', ai: 'brawler', hp: 4, r: 2.4, speed: 17, sight: 80, reach: 10, windup: 0.55, lunge: 80, lungeT: 0.22, dmg: 1, recover: 0.7, cd: [0.5, 1.1], weight: 1.4, coins: [1, 3] },
      scarab:  { name: 'SCARAB', ai: 'brawler', hp: 1, r: 1.5, speed: 48, sight: 60, reach: 6, windup: 0.2, lunge: 95, lungeT: 0.13, dmg: 1, recover: 0.4, cd: [0.25, 0.6], weight: 0.4, coins: [0, 1] },
      founder: { name: 'THE FOUNDER', ai: 'brawler', boss: true, hp: 20, r: 3.4, speed: 24, sight: 99, reach: 12, windup: 0.6, lunge: 125, lungeT: 0.25, dmg: 1, recover: 0.65, cd: [0.3, 0.8], weight: 3.5,
        summon: { type: 'scarab', n: 4 }, coins: [0, 0] },
      // the Dead Mall: mannequins only move while you're not looking at them
      mannequin: { name: 'MANNEQUIN', ai: 'statue', hp: 3, r: 2.3, speed: 40, sight: 99, reach: 9, windup: 0.3, lunge: 110, lungeT: 0.18, dmg: 1, recover: 0.45, cd: [0.2, 0.6], weight: 1, coins: [1, 2], gaze: 1.05 },
      // miniboss of the Blackout Archives: a guard who never clocked out. Calls the rats at half health.
      nightshift: { name: 'THE NIGHT SHIFT', ai: 'brawler', boss: true, hp: 16, r: 3.2, speed: 30, sight: 99, reach: 11, windup: 0.5, lunge: 115, lungeT: 0.22, dmg: 1, recover: 0.6, cd: [0.3, 0.8], weight: 3,
        summon: { type: 'rat', n: 3 }, coins: [0, 0] },
      // boss of the Dead Mall: hard plastic while you watch it. In the dark, or with your back turned, it comes.
      galleria: { name: 'MR. GALLERIA', ai: 'galleria', boss: true, hp: 22, r: 3.6, speed: 44, sight: 99, reach: 11, windup: 0.42, lunge: 130, lungeT: 0.22, dmg: 1, recover: 0.55, cd: [0.2, 0.5], weight: 4,
        gaze: 1.05, dark: { every: 6.0, time: 2.4 }, summon: { type: 'mannequin', n: 2 }, coins: [0, 0] },
      // miniboss: a riot shield blocks hits from the front. Bait the charge into a wall, or flash him.
      dale:    { name: 'BIG DALE', ai: 'dale', boss: true, hp: 13, r: 3.6, speed: 19, turn: 2.6, weight: 4, guard: 1.25,
        charge: { windup: 0.8, speed: 80, time: 1.45, dmg: 1, daze: 1.8 }, taser: { windup: 0.6, n: 3, spread: 0.26, speed: 92, dmg: 1 },
        flashStun: 2.0, shades: 7, recover: 0.6, cd: [0.6, 1.2], poise: 4, coins: [0, 0] },
      // boss: three phases (hp thresholds). Phase 3 hides in the transmitter core: break the 3 relays.
      rex:     { name: 'REX VARNISH', ai: 'rex', boss: true, hp: 34, r: 3.4, speed: 27, weight: 4, phases: [23, 12], poise: 4, breakT: 0.7,
        cards: { windup: 0.6, n: 5, spread: 0.95, speed: 72, dmg: 1 }, beam: { windup: 0.95, sweep: 1.15, time: 1.0, len: 70, w: 2.6, dmg: 1 },
        slide: { windup: 0.5, speed: 96, time: 0.36, dmg: 1 }, lunge: { windup: 0.4, speed: 105, time: 0.2, dmg: 1, n: 2 },
        tail: { windup: 0.75, r: 15, dmg: 2 }, summon: { every: 12, max: 2 }, transform: 1.4, flashStun: 1.1,
        core: { pulse: 3.0, ring: { vr: 30, max: 56, th: 2.2, gap: 1.1 }, dmg: 1, stunned: 3.6, fight: 7 }, coins: [0, 0] },
    },
    knock: { friction: 8, maxSlide: 90 },        // enemies slide after a hit (kb / weight)
    world: { activeR: 92, sep: 1.0, wake: 0.9 },            // outdoors, foes wake up within this distance

    // ---- obsession (0-100): rises as you dig, falls when you sleep or debunk -------
    obsession: {
      mid: 34, high: 67,                         // 'OBSESSED' / 'PARANOID'
      read: 1, clue: 2, wrong: 2, falseLink: 10, reveal: 2, hum: 3,
      sleepTo: 12,
      hallucinate: { every: [9, 16], max: 2, minR: 34, maxR: 60 },
    },
    hum: { msgEvery: 1.6 },

    // ---- money ----------------------------------------------------------------------
    economy: {
      startCoins: 6,
      prices: { drink: 5, lockpicks: 10, foil: 5 },
      dropHeart: 0.2,                            // chance a foe / pot drops a heart (only when hurt)
      can: [1, 3], crate: [1, 4], pot: [0, 1],
    },

    // ---- sensors (light sensors you flash with the camera) --------------------------
    sensors: { ctrl: { hold: 6 }, onair: { hold: 99 }, film: { hold: 6 } },   // seconds a flashed sensor stays lit (was 3.6 / 4.5: too tight with a thumb stick)

    // ---- input ------------------------------------------------------------------------
    input: { stickR: 52, dead: 8 },
  };
})(typeof window !== 'undefined' ? window : globalThis);
