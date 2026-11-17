// Balance checks for Flat Earth: node tools/sim.js   (STATS=1 for more numbers, N=k to scale the sample)
// Bots play headless matches with the real rules. The point of the checks: skill must matter
// (better aim, rolls and edge play win), every hero must be viable, and matches must stay short.
'use strict';
require('../js/config.js'); require('../js/game.js'); require('../js/bots.js');
const C = globalThis.CONFIG, G = globalThis.Game, B = globalThis.Bots;
const SCALE = +(process.env.N || 1), STATS = !!process.env.STATS;
const HEROES = C.heroOrder;
const pick = (r, mix) => { let u = r(), acc = 0; for (const k in mix) { acc += mix[k]; if (u < acc) return k; } return Object.keys(mix)[0]; };

// seats: [{ hero, skill, flags, idle }]
function runMatch(seed, mode, seats) {
  const g = G.newMatch({ seed, mode, seats: seats.map((s, i) => ({ hero: s.hero, name: 'p' + i, human: i === 0 })) });
  const brains = g.fighters.map((f, i) => seats[i].idle ? null : B.makeBrain(f, seats[i].skill, seats[i].flags, seed * 31 + i * 7 + 1));
  const cmds = [];
  let steps = 0;
  while (g.phase !== 'over' && steps < 60 * 400) {
    for (const f of g.fighters) cmds[f.id] = brains[f.id] ? B.think(g, f, brains[f.id]) : G.NONE;
    G.step(g, cmds); steps++;
    for (const e of g.events) if (e.type === 'fall') falls.push(e.pct);
  }
  return g;
}
const falls = [];

function duelRate(a, b, n, seed0) {
  let wa = 0, games = 0;
  for (let i = 0; i < n; i++) {
    const r = G.rng32(seed0 + i * 977), ha = a.hero || HEROES[(r() * 4) | 0], hb = b.hero || HEROES[(r() * 4) | 0];
    for (const swap of [false, true]) {        // same heroes, both seats
      const A = { hero: swap ? hb : ha, skill: a.skill, flags: a.flags }, Bs = { hero: swap ? ha : hb, skill: b.skill, flags: b.flags };
      const g = runMatch(seed0 + i * 13 + (swap ? 5 : 0), 'duel', [A, Bs]);
      games++; if (g.winner === 0) wa++;
    }
  }
  return wa / games;
}

const results = [];
function check(name, ok, detail) { results.push({ name, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  (' + detail + ')' : '')); }
const pc = x => (x * 100).toFixed(0) + '%';
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

// 1. determinism
{
  const seats = HEROES.concat(HEROES).map((h, i) => ({ hero: h, skill: i % 3 ? 'regular' : 'veteran' }));
  const a = runMatch(42, 'royale', seats), b = runMatch(42, 'royale', seats);
  check('same seed, same match', G.hash(a) === G.hash(b) && a.tick === b.tick, a.tick + ' ticks');
}

// 2. royale matches: a decent thumb (the 'hero' bot) in seat 0 against the tier-3 mix
const royale = (n, heroSeat, tier) => {
  const out = { wins: 0, places: [], lens: [], timeouts: 0, supers: 0, fighters: 0, kos: 0, heroKos: 0 };
  for (let i = 0; i < n; i++) {
    const r = G.rng32(5000 + i * 101), mix = C.tiers[tier].mix;
    const seats = [Object.assign({ hero: HEROES[i % 4] }, heroSeat)];
    for (let k = 1; k < 8; k++) seats.push({ hero: HEROES[(r() * 4) | 0], skill: pick(r, mix) });
    const g = runMatch(7000 + i, 'royale', seats);
    if (g.t >= g.M.maxTime) out.timeouts++;
    out.lens.push(g.t); out.places.push(g.fighters[0].place); if (g.winner === 0) out.wins++;
    for (const f of g.fighters) { out.supers += f.supers; out.fighters++; out.kos += f.kos; }
    out.heroKos += g.fighters[0].kos;
  }
  return out;
};
const NR = Math.round(60 * SCALE), ND = Math.round(60 * SCALE);
falls.length = 0;
const man = royale(NR, { skill: 'hero' }, 2);
const man1 = royale(NR, { skill: 'hero' }, 1);
const koPct = med(falls);
const tap = royale(NR, { skill: 'hero', flags: { tap: true } }, 2);
const idle = royale(Math.round(30 * SCALE), { idle: true }, 2);
const rookieMe = royale(NR, { skill: 'rookie' }, 0);
check('matches end on time', man.timeouts === 0 && tap.timeouts === 0, 'median ' + med(man.lens).toFixed(0) + ' s, longest ' + Math.max(...man.lens).toFixed(0) + ' s');
check('median match 55-120 s', med(man.lens) >= 55 && med(man.lens) <= 120, med(man.lens).toFixed(0) + ' s');
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
check('a decent thumb wins 15-40% at tier 1, >= 10% at tier 2', man1.wins / NR >= 0.15 && man1.wins / NR <= 0.4 && man.wins / NR >= 0.1, 'tier 1 ' + pc(man1.wins / NR) + ' (avg place ' + avg(man1.places).toFixed(1) + '), tier 2 ' + pc(man.wins / NR) + ' (avg place ' + avg(man.places).toFixed(1) + ')');
const handVsTap = duelRate({ skill: 'hero' }, { skill: 'hero', flags: { tap: true } }, ND, 1500);
check('aiming by hand beats tap-to-aim', handVsTap >= 0.6 && avg(man.places) <= avg(tap.places) + 0.1, 'duels ' + pc(handVsTap) + ', royale avg place ' + avg(man.places).toFixed(1) + ' vs taps ' + avg(tap.places).toFixed(1));
check('a first-timer still places mid-table at tier 0', rookieMe.places.reduce((a, b) => a + b) / NR <= 5.2, 'rookie avg place ' + (rookieMe.places.reduce((a, b) => a + b) / NR).toFixed(1) + ', wins ' + pc(rookieMe.wins / NR));
check('standing still loses', idle.places.reduce((a, b) => a + b) / idle.places.length >= 5.5, 'idle avg place ' + (idle.places.reduce((a, b) => a + b) / idle.places.length).toFixed(1));
check('falls happen at 60-200% damage (median)', koPct >= 60 && koPct <= 200, koPct.toFixed(0) + '%');
check('supers get used (>= 1 per fighter per match)', man.supers / man.fighters >= 1, (man.supers / man.fighters).toFixed(1));

// 3. skill ladder in 1v1 duels (random heroes, both seats)
const vr = duelRate({ skill: 'veteran' }, { skill: 'rookie' }, ND, 100);
const gr = duelRate({ skill: 'regular' }, { skill: 'rookie' }, ND, 300);
const vg = duelRate({ skill: 'veteran' }, { skill: 'regular' }, ND, 500);
check('skill ladder: veteran > regular > rookie', vr >= 0.85 && gr >= 0.65 && vg >= 0.6, 'vet-rookie ' + pc(vr) + ', reg-rookie ' + pc(gr) + ', vet-reg ' + pc(vg));
// 4. each skill matters on its own (veteran vs a veteran missing one skill)
const noRoll = duelRate({ skill: 'veteran' }, { skill: 'veteran', flags: { noRoll: true } }, ND, 700);
const noLead = duelRate({ skill: 'veteran' }, { skill: 'veteran', flags: { noLead: true } }, ND, 900);
const noRec = duelRate({ skill: 'veteran' }, { skill: 'veteran', flags: { noRecover: true } }, Math.round(ND * 1.7), 1100);
const noSup = duelRate({ skill: 'veteran' }, { skill: 'veteran', flags: { noSuper: true } }, Math.round(ND * 1.7), 1300);
check('dodge rolls matter', noRoll >= 0.6, pc(noRoll) + ' vs no rolls');
check('leading shots matters', noLead >= 0.6, pc(noLead) + ' vs no leading');
check('edge recovery matters (small but real)', noRec >= 0.53, pc(noRec) + ' vs no recovery');
console.log('info  supers in bot hands: ' + pc(noSup) + ' vs no supers (small; not a check)');
// 5. heroes: round robin between veterans, every hero 38-62%
{
  const wins = {}, games = {};
  for (const h of HEROES) { wins[h] = 0; games[h] = 0; }
  const NH = Math.round(14 * SCALE);
  for (let i = 0; i < HEROES.length; i++) for (let j = i + 1; j < HEROES.length; j++) {
    const a = HEROES[i], b = HEROES[j], w = duelRate({ skill: 'veteran', hero: a }, { skill: 'veteran', hero: b }, NH, 2000 + i * 100 + j * 10);
    wins[a] += w; wins[b] += 1 - w; games[a]++; games[b]++;
  }
  const rates = HEROES.map(h => wins[h] / games[h]);
  check('every hero is viable (38-62% in duels)', rates.every(x => x >= 0.38 && x <= 0.62), HEROES.map((h, i) => h + ' ' + pc(rates[i])).join(', '));
}
// 5b. heroes in the 8-player mode: two of each, mixed skills; every hero's average place 3.8-5.2
{
  const st = {}; for (const h of HEROES) st[h] = [0, 0, 0];
  for (let i = 0; i < Math.round(80 * SCALE); i++) {
    const r = G.rng32(700 + i), seats = [];
    for (let k = 0; k < 8; k++) seats.push({ hero: HEROES[k % 4], skill: ['rookie', 'regular', 'regular', 'veteran'][(r() * 4) | 0] });
    const g = runMatch(900 + i, 'royale', seats);
    for (const f of g.fighters) { st[f.hero][0] += f.place; st[f.hero][1]++; if (f.place === 1) st[f.hero][2]++; }
  }
  const pl = HEROES.map(h => st[h][0] / st[h][1]);
  check('every hero is viable in the 8-player mode (avg place 3.8-5.2)', pl.every(x => x >= 3.8 && x <= 5.2), HEROES.map((h, i) => h + ' ' + pl[i].toFixed(1) + ' (' + pc(st[h][2] / st[h][1]) + ' wins)').join(', '));
}
// 6. recoveries: veterans roll back from the edge, rookies mostly don't
{
  const st = { veteran: [0, 0], rookie: [0, 0] };
  for (let i = 0; i < Math.round(30 * SCALE); i++) {
    const r = G.rng32(9000 + i);
    const seats = []; for (let k = 0; k < 8; k++) seats.push({ hero: HEROES[(r() * 4) | 0], skill: k % 2 ? 'veteran' : 'rookie' });
    const g = runMatch(9100 + i, 'royale', seats);
    for (const f of g.fighters) { const s = seats[f.id].skill; st[s][0] += f.saves; st[s][1] += f.teeters; }
  }
  const v = st.veteran[0] / Math.max(1, st.veteran[1]), k = st.rookie[0] / Math.max(1, st.rookie[1]);
  check('veterans save themselves at the edge (>= 35%), rookies less', v >= 0.35 && k < v - 0.15, 'veteran ' + pc(v) + ' of ' + st.veteran[1] + ', rookie ' + pc(k) + ' of ' + st.rookie[1]);
}
// 7. the island story: every level ends, the curve rises, skill matters
function runStory(level, hero, seed, skill, flags) {
  const g = G.newMatch({ seed, mode: 'story', level, seats: [{ hero, name: 'YOU', human: true }] });
  const br = [], cmds = [];
  let steps = 0;
  while (g.phase !== 'over' && steps < 60 * 420) {
    for (const f of g.fighters) { if (!br[f.id]) br[f.id] = B.makeBrain(f, f.team === 0 ? skill : f.skill, f.team === 0 ? flags : null, seed * 7 + f.id * 13); cmds[f.id] = f.alive ? B.think(g, f, br[f.id]) : G.NONE; }
    G.step(g, cmds); steps++;
  }
  return g;
}
{
  const a = runStory(5, 'grey', 77, 'hero'), b = runStory(5, 'grey', 77, 'hero');
  check('story: same seed, same level', G.hash(a) === G.hash(b) && a.tick === b.tick, a.tick + ' ticks');
  const NS = Math.round(16 * SCALE), nL = C.story.levels.length, rate = {}, times = {}, vet = {};
  let timeouts = 0;
  for (let L = 1; L <= nL; L++) {
    let w = 0, wv = 0; times[L] = [];
    for (let i = 0; i < NS; i++) {
      const g = runStory(L, HEROES[i % 4], 3000 + L * 101 + i, 'hero');
      if (g.story.cleared) { w++; times[L].push(g.t); }
      if (g.t >= g.M.maxTime - 0.1) timeouts++;
      if (L >= 4) { const v = runStory(L, HEROES[i % 4], 3000 + L * 101 + i, 'rookie'); if (v.story.cleared) wv++; }
    }
    rate[L] = w / NS; vet[L] = wv / NS;
  }
  const rk = []; for (let i = 0; i < NS; i++) rk.push(runStory(1, HEROES[i % 4], 9100 + i, 'rookie').story.cleared ? 1 : 0);
  const rookie1 = rk.reduce((x, y) => x + y) / NS;
  const bosses = C.story.levels.map((l, i) => l.boss ? i + 1 : 0).filter(Boolean), normal = C.story.levels.map((l, i) => i + 1).filter(L => !bosses.includes(L));
  const avgR = Ls => Ls.reduce((s, L) => s + rate[L], 0) / Ls.length, avgV = Ls => Ls.reduce((s, L) => s + vet[L], 0) / Ls.length;
  const t50 = L => times[L].length ? med(times[L]) : 0;
  console.log('  story clears (decent thumb): ' + Object.keys(rate).map(L => 'L' + L + ' ' + pc(rate[L])).join(', '));
  check('story: no level stalls (all end before the time limit)', timeouts === 0, timeouts + ' time-outs');
  check('story: the first three levels are a sure thing (>= 85%)', [1, 2, 3].every(L => rate[L] >= 0.85), [1, 2, 3].map(L => pc(rate[L])).join(' / '));
  check('story: a first-timer clears the beach (>= 70%)', rookie1 >= 0.7, pc(rookie1));
  check('story: later levels are a challenge (30-90%)', normal.filter(L => L > 4).every(L => rate[L] >= 0.3 && rate[L] <= 0.9), normal.filter(L => L > 4).map(L => 'L' + L + ' ' + pc(rate[L])).join(', '));
  check('story: bosses are beatable but hard (20-80%)', bosses.every(L => rate[L] >= 0.2 && rate[L] <= 0.8), bosses.map(L => 'L' + L + ' ' + pc(rate[L])).join(', '));
  const late = [4, 5, 6, 7, 8, 9, 10, 11, 12];
  check('story: skill matters (a first-timer clears 20+ points less of levels 4-12)', avgR(late) >= avgV(late) + 0.2, 'decent ' + pc(avgR(late)) + ' vs first-timer ' + pc(avgV(late)));
  check('story: clears take 25-100 s (median per level)', Object.keys(times).every(L => !times[L].length || (t50(L) >= 25 && t50(L) <= 100)), Object.keys(times).map(L => Math.round(t50(L))).join(' '));
}
if (STATS) {
  console.log('\nroyale (hero seat, tier 2): wins ' + pc(man.wins / NR) + ', KOs/match ' + (man.heroKos / NR).toFixed(2) + ', places ' + JSON.stringify(man.places.reduce((m, p) => (m[p] = (m[p] || 0) + 1, m), {})));
  console.log('match length p10/p50/p90: ' + [0.1, 0.5, 0.9].map(q => man.lens.slice().sort((a, b) => a - b)[Math.floor(q * NR)].toFixed(0)).join(' / ') + ' s');
  const fs = falls.slice().sort((a, b) => a - b);
  console.log('fall % p10/p50/p90: ' + [0.1, 0.5, 0.9].map(q => fs[Math.floor(q * fs.length)].toFixed(0)).join(' / '));
}
const bad = results.filter(r => !r.ok).length;
console.log(bad ? `\n${bad} FAIL` : '\nALL PASS');
