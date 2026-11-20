// ============================================================================
// THE RABBIT HOLE: MORE OF THEM. Seventeen new kinds of enemy, each with its own way of fighting and its own way to
// beat it (game.js: aiCharger, aiBomber, aiSupport, aiBlinker, and the shield, radio, layer and spread traits).
//   POLICE AND SECURITY  riot police (a shield: go round it, or hit it while it recovers from a swing), taser officers
//                        (a fan of three darts), police dogs (a straight run: step aside, or let it hit a wall),
//                        security with a radio (calls two guards unless you hit them mid-call), marksmen (a long slow
//                        aim, then a fast shot from far off)
//   OTHER HUMANS         debt collectors (big, slow, and they charge)
//   DRONES AND ROBOTS    kamikaze drones (beep, then blow up: back off), medic drones (patch up whoever is hurt: put
//                        them down first), riot units (a shielded robot), sweeper units (leave mines behind them),
//                        proximity mines
//   LIZARDS, REPTILIANS  spitting lizards (a fan of spit), reptilian brutes (a charge that dents walls), chameleons
//                        (gone, then behind you)
//   ALIENS               flickering greys (gone, then behind you), tall greys (they heal the others), scout probes
//                        (they dive at you and go off)
// They do not replace anybody by name. In built levels, and in the places you reach in the middle of the game, about one
// ordinary enemy in three is swapped for a relative from its own family (a guard for a radio guard or a marksman, an
// officer for riot police, a taser or a dog, a drone for a kamikaze or a medic...), the same way every time.
// Loaded after endgame.js. Every force and firm here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA, C = root.CONFIG;
  const brawl = o => Object.assign({ ai: 'brawler', r: 2.3, speed: 28, sight: 76, reach: 9, windup: 0.42, lunge: 94, lungeT: 0.19, dmg: 1, recover: 0.55, cd: [0.35, 0.9], weight: 1.1, coins: [2, 5] }, o);
  const shoot = o => Object.assign({ ai: 'shooter', r: 2.4, speed: 22, sight: 80, near: 24, far: 44, windup: 0.7, dart: 98, dartR: 1.1, dmg: 1, cd: [1.3, 2.1], range: 62, reach: 8, weight: 1.2, coins: [2, 5] }, o);
  const charge = o => Object.assign(brawl({ ai: 'charger' }), o);
  const bomb = o => Object.assign({ ai: 'bomber', r: 2.0, speed: 32, sight: 80, dmg: 1, weight: 0.5, coins: [1, 2], cd: [0.5, 1] }, o);
  const support = o => Object.assign({ ai: 'support', r: 2.0, speed: 20, sight: 80, near: 24, dmg: 0, weight: 0.6, coins: [1, 3], cd: [1, 2] }, o);
  const blink = o => Object.assign(brawl({ ai: 'blinker' }), o);
  Object.assign(C.foes, {
    // ---- police and security
    riotcop: brawl({ name: 'RIOT POLICE', hp: 5, speed: 22, shield: 1.15, windup: 0.5, lunge: 100, recover: 0.85, weight: 2, drops: [['ammo', 0.1]] }),
    taser: shoot({ name: 'A TASER OFFICER', hp: 4, spread: [3, 0.24], dart: 88, range: 50, far: 36, near: 18, windup: 0.6, cd: [1.6, 2.4], drops: [['ammo', 0.15]] }),
    k9: charge({ name: 'A POLICE DOG', hp: 3, r: 1.8, speed: 38, sight: 85, reach: 7, windup: 0.3, lunge: 110, lungeT: 0.15, recover: 0.5, cd: [0.6, 1.2], weight: 0.8, coins: [0, 2],
      charge: { range: 70, windup: 0.45, speed: 150, time: 0.55, daze: 1.1 } }),
    radioguard: brawl({ name: 'SECURITY (WITH A RADIO)', hp: 4, radio: { type: 'guard', n: 2, t: 2.4 }, drops: [['ammo', 0.1]] }),
    marksman: shoot({ name: 'A MARKSMAN', hp: 3, speed: 16, sight: 110, windup: 1.25, dart: 200, dartR: 1.0, range: 120, far: 90, near: 44, cd: [2.2, 3.0], drops: [['ammo', 0.3]] }),
    // ---- other humans
    collector: charge({ name: 'A DEBT COLLECTOR', hp: 7, r: 2.7, speed: 22, weight: 2.4, windup: 0.5, lunge: 110, lungeT: 0.22, recover: 0.7, coins: [3, 7],
      charge: { range: 60, windup: 0.6, speed: 120, time: 0.6, daze: 1.4, kb: 1.6 } }),
    // ---- drones and robots
    kamidrone: bomb({ name: 'A KAMIKAZE DRONE', hp: 1, speed: 34, fly: true, robot: true, bomb: { trigger: 13, fuse: 0.75, r: 15, dmg: 1, foeDmg: 2 } }),
    medidrone: support({ name: 'A MEDIC DRONE', hp: 2, fly: true, robot: true, heal: { every: 2.6, r: 24, n: 1 } }),
    riotbot: brawl({ name: 'A RIOT UNIT', hp: 7, r: 2.6, speed: 20, robot: true, shield: 1.2, windup: 0.55, lunge: 108, lungeT: 0.21, recover: 0.9, weight: 2.6, coins: [3, 6] }),
    minelayer: shoot({ name: 'A SWEEPER UNIT', hp: 5, speed: 18, robot: true, cd: [2.6, 3.6], weight: 1.8, coins: [3, 6], layer: { type: 'mine', every: 3.2, max: 3 } }),
    mine: bomb({ name: 'A PROXIMITY MINE', hp: 1, r: 1.6, speed: 0, sight: 40, weight: 99, coins: [0, 0], robot: true, noClear: true, bomb: { trigger: 11, fuse: 0.9, r: 14, dmg: 1, foeDmg: 1 } }),
    // ---- lizards and reptilians
    spitter: shoot({ name: 'A SPITTING LIZARD', hp: 4, r: 2.5, speed: 24, spread: [3, 0.3], dart: 80, range: 54, far: 40, near: 20, windup: 0.65, cd: [1.5, 2.3], weight: 1.5, coins: [2, 4] }),
    brute: charge({ name: 'A REPTILIAN BRUTE', hp: 9, r: 2.9, speed: 21, weight: 3, reach: 10, windup: 0.55, lunge: 112, lungeT: 0.22, recover: 0.75, coins: [3, 7],
      charge: { range: 64, windup: 0.7, speed: 125, time: 0.6, daze: 1.6, kb: 1.7 } }),
    chameleon: blink({ name: 'A CHAMELEON', hp: 4, r: 2.4, speed: 26, windup: 0.5, weight: 1.3, coins: [2, 4], blink: { every: 3.4, range: 70, dist: 15 } }),
    // ---- aliens
    blinkgrey: blink({ name: 'A FLICKERING GREY', hp: 3, r: 2.2, speed: 24, windup: 0.5, lunge: 96, coins: [1, 3], blink: { every: 2.8, range: 76, dist: 14 } }),
    tallgrey: support({ name: 'A TALL GREY', hp: 4, r: 2.4, speed: 16, heal: { every: 3, r: 26, n: 1 }, talkHeal: 'eg_hum' }),
    scout: bomb({ name: 'A SCOUT PROBE', hp: 1, fly: true, speed: 30, bomb: { trigger: 13, fuse: 0.8, r: 15, dmg: 1, foeDmg: 2 } }),
  });
  Object.assign(D.text, {
    eg_shield: ['STAY BEHIND THE LINE.', 'SHIELD.', 'NOT TODAY.', 'MOVE ALONG.'],
    eg_radio: ['CONTROL, I HAVE ONE.', 'BACKUP TO MY LOCATION.', 'ALL UNITS. ALL UNITS.'],
    eg_radiook: ['UNITS INBOUND.', 'COPY THAT.', '...THEY ARE ON THEIR WAY.'],
    eg_radiocut: ['MY RADIO!', '...CONTROL? CONTROL?', 'HELLO? HELLO?'],
    eg_beep: ['BEEP.', 'BEEP BEEP.', 'TARGET ACQUIRED.', '(A SMALL RED LIGHT.)'],
    eg_heal: ['PATCHED.', 'VITALS RESTORED.', 'BACK ON YOUR FEET, COLLEAGUE.'],
    eg_hum: ['(IT HUMS. THEY STAND BACK UP.)', '(A LONG, LOW NOTE.)'],
  });

  // ---- one in three ordinary enemies, in built levels and in the middle of the game, is one of their relatives instead
  const FAMILY = {
    guard: ['radioguard', 'marksman'], rangeguard: ['radioguard', 'marksman'],
    officer: ['riotcop', 'taser', 'k9'], armedcop: ['taser', 'marksman'], lizcop: ['riotcop', 'k9'],
    mib: ['marksman', 'radioguard'], agent: ['radioguard', 'marksman'],
    mobster: ['collector'], enforcer: ['collector'], knifer: ['collector'], gunner: ['collector'], bodyguard: ['collector'],
    drone: ['kamidrone', 'medidrone'], huntdrone: ['kamidrone', 'medidrone'], sparkdrone: ['kamidrone', 'medidrone'], birddrone: ['kamidrone', 'medidrone'], frostdrone: ['kamidrone', 'medidrone'],
    pacifier: ['riotbot', 'minelayer'], gunbot: ['riotbot', 'minelayer'], orderbot: ['riotbot', 'minelayer'], rover: ['riotbot', 'minelayer'],
    lizard: ['spitter', 'brute', 'chameleon'], draco: ['spitter', 'brute', 'chameleon'],
    grey: ['blinkgrey', 'tallgrey', 'scout'], orb: ['scout'],
  };
  const OPEN = ['district', 'concourse', 'gridsewers', 'deep_grid', 'airbase', 'zone51', 'flats', 'greymoor', 'harrow', 'hallam', 'moonset', 'bramwick', 'acres', 'lowebay', 'sewers2', 'metro2', 'midsewers'];
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const plain = o => Object.keys(o).every(k => k === 'k' || k === 'type' || k === 'x' || k === 'y' || k === 'z');   // (no id, patrol, look or condition: nobody in particular)
  let swapped = 0;
  for (const [id, M] of Object.entries(D.maps)) {
    if (!M.objs || M.peaceful || !(M.rooms || OPEN.includes(id))) continue;
    M.objs.forEach((o, i) => {
      const fam = o.k === 'foe' && plain(o) && FAMILY[o.type], F = fam && C.foes[o.type];
      if (!fam || !F || F.boss || F.calm || F.mask) return;
      const h = hash(id + '/' + i + '/' + o.type);
      if (h % 3) return;
      o.type = fam[hash(id + '#' + i) % fam.length]; swapped++;
    });
  }
  D.foeMix = { swapped, family: FAMILY, open: OPEN };
})(typeof window !== 'undefined' ? window : globalThis);
