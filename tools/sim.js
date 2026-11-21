// Checks for The Rabbit Hole: node tools/sim.js   (N=k scales the samples, STATS=1 prints more)
// 1. the content holds together (every exit, script, clue, theory and item resolves)
// 2. the rules are deterministic
// 3. the autopilot can finish Chapter 1 (decent and first-timer thumbs)
// 4. fights: skill matters, the miniboss and the boss are beatable but not free, the camera matters
// 5. investigation: theories, false links only when paranoid, the HUM gate, obsession over a run
'use strict';
require('../js/config.js'); require('../js/data/world.js'); require('../js/data/story.js'); require('../js/data/city.js'); require('../js/data/opening.js'); require('../js/data/levels.js'); require('../js/data/builder.js'); require('../js/data/branches.js'); require('../js/data/branches2.js'); require('../js/data/story2.js'); require('../js/data/story3.js'); require('../js/data/layers.js'); require('../js/data/stacks.js'); require('../js/data/midtown.js'); require('../js/data/ambient.js'); require('../js/data/hq.js'); require('../js/data/country.js'); require('../js/data/societies.js'); require('../js/data/govexp.js'); require('../js/data/chemtrails.js'); require('../js/data/cryptids.js'); require('../js/data/links.js'); require('../js/data/exchange.js'); require('../js/data/grim.js'); require('../js/data/maze.js'); require('../js/data/ufo.js'); require('../js/data/tech.js'); require('../js/data/deeper.js'); require('../js/data/alive.js'); require('../js/data/online.js'); require('../js/data/grid.js'); require('../js/data/clones.js'); require('../js/data/phone.js'); require('../js/data/rails.js');
require('../js/data/lostproperty.js'); require('../js/data/receipt.js');
require('../js/data/observation.js'); require('../js/data/observation-story.js');
require('../js/data/cinder.js'); require('../js/data/cinder-story.js'); require('../js/data/casework.js'); require('../js/data/bosstalk.js'); require('../js/data/deaddrop.js'); require('../js/data/bars.js'); require('../js/data/undercity.js'); require('../js/data/outskirts.js'); require('../js/data/heat.js'); require('../js/data/mourning.js'); require('../js/data/texts.js'); require('../js/data/cases2.js'); require('../js/data/arms.js'); require('../js/data/police.js'); require('../js/data/worlds.js'); require('../js/data/worlds2.js'); require('../js/data/airbase.js'); require('../js/data/zone51.js'); require('../js/data/missions.js'); require('../js/data/tricks.js'); require('../js/data/primer.js'); require('../js/data/moon.js'); require('../js/data/bramwick.js'); require('../js/data/leylines.js'); require('../js/data/wintershot.js'); require('../js/data/alltrue.js'); require('../js/data/successor.js'); require('../js/data/capers.js'); require('../js/data/below.js'); require('../js/data/endgame.js'); require('../js/data/foes2.js'); require('../js/data/count.js'); require('../js/data/spray.js'); require('../js/data/acid.js'); require('../js/data/flyover.js'); require('../js/data/hush.js'); require('../js/data/transfer.js'); require('../js/data/blueline.js'); require('../js/data/doubles.js'); require('../js/data/anons.js'); require('../js/data/westend.js'); require('../js/data/westend2.js'); require('../js/data/arcade.js'); require('../js/data/mirrors.js'); require('../js/data/furnish.js'); require('../js/data/atlas.js');
require('../js/game.js'); require('../js/bots.js');
const C = globalThis.CONFIG, D = globalThis.DATA, G = globalThis.Game, B = globalThis.Bots, T = C.T;
const SCALE = +(process.env.N || 1), STATS = !!process.env.STATS;
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  (' + detail + ')' : '')); };
const pc = x => Math.round(x * 100) + '%';
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];

// ------------------------------------------------------------------ 1. content
{
  const errs = [];
  const scripts = new Set(Object.keys(D.scripts)), clueSrc = new Set(), itemSrc = new Set(['key', 'heartc']);
  const scanDo = (d, where) => { if (!d) return; for (const c of arr(d.clue)) { if (!D.clues[c]) errs.push(where + ': unknown clue ' + c); clueSrc.add(c); } for (const it of arr(d.give).concat(arr(d.buy))) { if (!D.items[it]) errs.push(where + ': unknown item ' + it); itemSrc.add(it); } };
  for (const [name, nodes] of Object.entries(D.scripts)) for (const n of nodes) { scanDo(n.do, name); if (n.pick) scanDo(n.pick.do, name); if (n.ok) scanDo(n.ok, name);   /* (a keypad's prize) */ for (const c of n.choices || []) { scanDo(c.do, name); if (c.do && c.do.buy2) itemSrc.add(c.do.buy2); } if (n.read && !D.reads[n.read]) errs.push(name + ': unknown read ' + n.read); }
  for (const [k, r] of Object.entries(D.reads)) { scanDo(r.do, 'read ' + k); if (!r.pages || !r.pages.length) errs.push('read ' + k + ': no pages'); }
  for (const [k, K] of Object.entries(D.kindReads)) if (K && !D.pools[K.pool]) errs.push('kind read ' + k + ': unknown pool');
  for (const [id, I] of Object.entries(D.items)) if (I.onGet) scanDo(I.onGet, 'item ' + id);   // a found item can carry evidence
  for (const t of D.texts || []) { scanDo(t.do, 'text ' + t.id); for (const d of Object.values(t.replyDo || {})) scanDo(d, 'text ' + t.id); }   // so can a text (texts.js)
  for (const t of D.forum.threads) { if (t.op.clue) clueSrc.add(t.op.clue); for (const p of t.posts) if (p.clue) clueSrc.add(p.clue); if (!D.forum.boards.some(b => b.id === t.board)) errs.push('thread ' + t.id + ': unknown board'); }
  for (const id in D.maps) {
    const M = D.maps[id], mc = G.compiled(id);
    for (const o of M.objs) {
      const where = id + '/' + (o.id || o.kind || o.k);
      if (o.k === 'exit') { if (!D.maps[o.to]) errs.push(where + ': exit to unknown map ' + o.to); else if (!G.compiled(o.to).spawns[o.at]) errs.push(where + ': unknown spawn ' + o.at + ' in ' + o.to); if (o.deny && !scripts.has(o.deny)) errs.push(where + ': unknown deny script'); if (o.walk && !o.show && G.SOLID[mc.grid[o.y * mc.w + o.x]]) errs.push(where + ': walk-in exit on a wall'); }
      if (o.k === 'prop' && o.act && !scripts.has(o.act)) errs.push(where + ': unknown script ' + o.act);
      if (o.read && !D.reads[o.read]) errs.push(where + ': unknown read ' + o.read);
      if ((o.k === 'push' || o.k === 'plate') && G.SOLID[mc.grid[o.y * mc.w + o.x]]) errs.push(where + ': ' + o.k + ' inside a wall');
      if (o.k === 'weak' && !G.SOLID[mc.grid[o.y * mc.w + o.x]]) errs.push(where + ': weak wall on an open tile');
      if (o.k === 'prop' && !D.props[o.kind]) errs.push(where + ': unknown prop ' + o.kind);
      if (o.k === 'npc' && !scripts.has(o.dlg)) errs.push(where + ': unknown dialogue ' + o.dlg);
      if (o.k === 'foe' && !C.foes[o.type]) errs.push(where + ': unknown foe ' + o.type);
      if (o.k === 'chest') { const gv = o.give; if (!gv.startsWith('coins:') && !D.items[gv]) errs.push(where + ': unknown chest item ' + gv); itemSrc.add(gv); }
      if (o.k === 'spawn') { const si = Math.floor(o.y + 0.5) * mc.w + Math.floor(o.x + 0.5), ch = mc.grid[si]; if (G.SOLID[ch] && !(mc.elev.zhi[si] === mc.elev.zhi[si])) errs.push(where + ': spawn inside a wall'); }   // a spawn on a walkable roof is fine
    }
  }
  for (const [id, H] of Object.entries(D.hyps)) { for (const c of [H.a, H.b]) if (!D.clues[c]) errs.push('hyp ' + id + ': unknown clue ' + c); else if (!clueSrc.has(c)) errs.push('hyp ' + id + ': clue ' + c + ' can never be found'); }
  for (const c in D.clues) if (!clueSrc.has(c)) errs.push('clue ' + c + ' can never be found');
  for (const q of D.quests) for (const s of q.steps) { for (const c of arr(s.done.clue)) if (!D.clues[c]) errs.push('quest ' + q.id + ': unknown clue ' + c); for (const h of arr(s.done.hyp)) if (!D.hyps[h]) errs.push('quest ' + q.id + ': unknown hyp ' + h); }
  for (const p of D.places) if (!G.compiled(p.map).spawns[p.at]) errs.push('place ' + p.id + ': unknown spawn');
  { const A = D.atlas; check('content: the open-air maps stitch into one world (atlas.js), none on top of another', !!A && !A.overlaps.length && !A.unplaced.length,
    A ? (A.overlaps.length ? 'overlap: ' + A.overlaps.join(', ') : A.unplaced.length ? 'not placed: ' + A.unplaced.join(', ') : Object.keys(A.pos).length + ' maps, ' + (A.bounds[2] - A.bounds[0]) + ' x ' + (A.bounds[3] - A.bounds[1]) + ' tiles') : 'no atlas'); }
  check('content: every exit, script, clue, theory and item resolves', !errs.length, errs.length ? errs.slice(0, 6).join('; ') : Object.keys(D.maps).length + ' maps, ' + Object.keys(D.scripts).length + ' scripts, ' + Object.keys(D.clues).length + ' clues, ' + Object.keys(D.hyps).length + ' theories');
}

// ------------------------------------------------------------------ helpers
function play(skill, seed, limit) {
  const g = G.newGame(seed), b = B.make(skill, seed * 7 + 1);
  let downs = 0, steps = 0, maxObs = 0, obsBeforeEnd = 0;
  const L = (limit || 30 * 60) * 60;
  while (steps < L) {
    G.step(g, B.think(g, b)); steps++;
    while (g.ui.length) { const u = g.ui.shift(); if (u.type === 'ending') obsBeforeEnd = g.st.obs; B.ui(g, b, u); }
    if (g.p.down) { downs++; G.revive(g, false); }
    maxObs = Math.max(maxObs, g.st.obs);
    if (g.st.hyps.h_relay) break;
  }
  return { done: !!g.st.hyps.h_relay, rescued: !!g.st.flags.rescued, t: g.t, downs, maxObs, obsBeforeEnd, g };
}
const FULL = { flags: { read_dana: 1, met_pruitt: 1, in_dana: 1, know_station: 1, know_code: 1, gate_open: 1, service_open: 1, station_in: 1 }, items: { bat: true, flashlight: true, hat: true, lockpicks: true }, coins: 20, obs: 40 };
const clone = o => JSON.parse(JSON.stringify(o));
// one fight: drop the hero into a room of the station with a given kit
function fight(skill, seed, setup, opts) {
  const st = clone(FULL); setup(st);
  const g = G.newGame(seed, { map: 'station', at: opts.at, st, hp: opts.hp || st.maxHp || C.player.hp });
  const b = B.make(skill, seed * 13 + 5, opts.noCam ? { S: Object.assign({}, B.SKILL[skill], { camera: false }) } : null);
  b.plan = [{ map: 'station', room: opts.room, done: g2 => false }];
  let steps = 0, phases = 1;
  while (steps < (opts.limit || 150) * 60) {
    G.step(g, B.think(g, b)); steps++;
    while (g.ui.length) B.ui(g, b, g.ui.shift());
    for (const e of g.events) if (e.type === 'phase') phases = Math.max(phases, e.n);
    if (g.p.down) return { win: false, t: g.t, phases, hp: 0 };
    if (opts.win(g)) return { win: true, t: g.t, phases, hp: g.p.hp };
  }
  return { win: false, t: g.t, phases, timeout: true, hp: g.p.hp };
}
const at = (tx, ty) => ({ x: (tx + 0.5) * T, y: (ty + 0.5) * T });
function rate(skill, n, setup, opts) {
  const rs = []; for (let i = 0; i < n; i++) rs.push(fight(skill, 1000 + i * 97, setup, opts));
  return { win: rs.filter(r => r.win).length / n, t: med(rs.filter(r => r.win).map(r => r.t)), phases: Math.max(...rs.map(r => r.phases)), timeouts: rs.filter(r => r.timeout).length, rs };
}

// ------------------------------------------------------------------ 2. determinism
{
  const a = G.newGame(42), b = G.newGame(42), ba = B.make('decent', 9), bb = B.make('decent', 9);
  for (let i = 0; i < 60 * 90; i++) { G.step(a, B.think(a, ba)); while (a.ui.length) B.ui(a, ba, a.ui.shift()); G.step(b, B.think(b, bb)); while (b.ui.length) B.ui(b, bb, b.ui.shift()); }
  check('same seed + same inputs = same game', G.hash(a) === G.hash(b) && a.mapId === b.mapId, a.mapId + ' after 90 s');
}

// ------------------------------------------------------------------ 3. the whole chapter
const runsD = [], runsS = [];
for (let i = 0; i < 4 * SCALE; i++) runsD.push(play('decent', 11 + i * 31));
for (let i = 0; i < 4 * SCALE; i++) runsS.push(play('sloppy', 211 + i * 31, 45 * 60));
{
  const done = runsD.filter(r => r.done).length;
  check('a decent thumb finishes Chapter 1', done === runsD.length, done + '/' + runsD.length + ', median ' + Math.round(med(runsD.map(r => r.t)) / 60 * 10) / 10 + ' min of play');
  check('...with a few black-outs at most (median <= 3, mostly the boss)', med(runsD.map(r => r.downs)) <= 3, 'black-outs ' + runsD.map(r => r.downs).join(','));
  const doneS = runsS.filter(r => r.done).length;
  check('a first-timer also gets there (>= 3/4, black-outs allowed)', doneS >= Math.ceil(runsS.length * 0.75), doneS + '/' + runsS.length + ', black-outs ' + runsS.map(r => r.downs).join(','));
  check('first-timers black out more than decent thumbs', runsS.reduce((s, r) => s + r.downs, 0) > runsD.reduce((s, r) => s + r.downs, 0), runsS.reduce((s, r) => s + r.downs, 0) + ' vs ' + runsD.reduce((s, r) => s + r.downs, 0));
  const obs = runsD.map(r => Math.round(r.obsBeforeEnd));
  check('obsession climbs as you dig (40-85 by the end of the case)', obs.every(o => o >= 40 && o <= 85), 'at the rescue: ' + obs.join(','));
}

// ------------------------------------------------------------------ 4. fights
const NF = 8 * SCALE;
{
  // the generator room in the dark: suits + rats
  const setup = st => { Object.assign(st.flags, { news_clear: 1, onair_open: 1, dale_dead: 1, ctrl_open: 1 }); st.items.camera = true; };
  const opts = { at: at(10.5, 23.4), room: 'gen', win: g => !g.foes.some(f => f.alive && f.room === 'gen'), limit: 90 };
  const d = rate('decent', NF, setup, opts), s = rate('sloppy', NF, setup, opts), i = rate('idle', 4, setup, opts);
  const lost = r => r.rs.reduce((a, x) => a + (C.player.hp - x.hp), 0) / r.rs.length;
  check('generator room: decent clears it without blacking out (>= 80%)', d.win >= 0.8, pc(d.win) + ', ' + Math.round(d.t) + ' s');
  check('generator room: a first-timer gets through too (>= 70%)', s.win >= 0.7, pc(s.win) + ', half-hearts lost ' + lost(d).toFixed(1) + ' vs ' + lost(s).toFixed(1));
  check('generator room: standing still gets you knocked out', i.win === 0 && i.rs.every(r => !r.timeout), i.rs.map(r => Math.round(r.t) + 's').join(','));
}
{
  // Big Dale (miniboss)
  const setup = st => { Object.assign(st.flags, { news_clear: 1, onair_open: 1 }); st.items.camera = true; st.persist = { 'station/keychest': 'open', 'station/archdoor': 'open', 'station/camchest': 'open' }; };
  const opts = { at: at(40, 16.5), room: 'studio', win: g => !!g.st.flags.dale_dead, limit: 120 };
  const d = rate('decent', NF, setup, opts), s = rate('sloppy', NF, setup, opts), nc = rate('decent', NF, setup, Object.assign({ noCam: true }, opts));
  check('Big Dale: decent wins (>= 70%)', d.win >= 0.7, pc(d.win) + ', ' + Math.round(d.t) + ' s');
  check('Big Dale: a first-timer can win but not always (20-85%)', s.win >= 0.2 && s.win <= 0.85, pc(s.win));
  check('Big Dale: a real fight (15-75 s)', d.t >= 15 && d.t <= 75, Math.round(d.t) + ' s');
  check('Big Dale: the camera helps (wins more or faster)', d.win > nc.win || (d.win >= nc.win && d.t < nc.t * 0.95), 'with ' + pc(d.win) + ' ' + Math.round(d.t) + ' s, without ' + pc(nc.win) + ' ' + Math.round(nc.t) + ' s');
}
{
  // Rex Varnish (boss) with 4 hearts (the lobby's secret heart is optional)
  const setup = st => { Object.assign(st.flags, { news_clear: 1, onair_open: 1, dale_dead: 1, ctrl_open: 1 }); Object.assign(st.items, { camera: true, masterkey: true }); st.persist = { 'station/bigdoor': 'open', 'station/dale': 'dead' }; };
  const opts = { at: at(23, 38.5), room: 'hall', win: g => !!g.st.flags.rex_dead, limit: 220 };
  const d = rate('decent', NF * 2, setup, opts), s = rate('sloppy', NF * 2, setup, opts);
  check('Rex Varnish: decent wins without blacking out (45-90%)', d.win >= 0.45 && d.win <= 0.9, pc(d.win) + ', ' + Math.round(d.t) + ' s');
  check('Rex Varnish: first-timers mostly black out (5-50%)', s.win >= 0.05 && s.win <= 0.5, pc(s.win));
  check('Rex Varnish: a long fight (45-160 s)', d.t >= 45 && d.t <= 160, Math.round(d.t) + ' s');
  check('Rex Varnish: all three phases show up', d.phases === 3, 'max phase ' + d.phases);
}

// ------------------------------------------------------------------ 5. investigation
{
  const g = G.newGame(5, { st: { clues: { van_photo: { n: 0 }, ufo_lights: { n: 1 }, parking_stub: { n: 2 } }, obs: 30 } });
  const r1 = G.connect(g, 'van_photo', 'ufo_lights'), r2 = G.connect(g, 'van_photo', 'parking_stub');
  g.st.obs = 70; const r3 = G.connect(g, 'van_photo', 'ufo_lights');
  check('a calm mind rejects a false link, a paranoid one buys it', !r1.ok && r2.ok && r3.ok && r3.false, [r1.ok, r2.ok, r3.ok].join('/'));
  G.runScript(g, 'bed', null); while (g.ui.length) g.ui.shift();
  check('sleeping calms you down and casts doubt on paranoid theories', g.st.obs <= C.obsession.sleepTo && g.st.hyps.f_vanufo.doubt, 'obs ' + Math.round(g.st.obs));
}
{
  // the HUM: without the hat you can't cross the tunnel; with it you can
  const cross = hat => {
    const st = clone(FULL); if (!hat) delete st.items.hat;
    const g = G.newGame(3, { map: 'station', at: at(10.5, 13), st });
    for (let i = 0; i < 60 * 3; i++) G.step(g, { mx: 0, my: 1 });
    return g.p.y > 18 * T;
  };
  check('the HUM blocks you without a tinfoil hat', !cross(false) && cross(true));
}
{
  const g = G.newGame(1); let ok = true;
  for (const q of D.quests.filter(q => !q.side)) for (const s of q.steps) if (!s.hint) ok = false;
  check('every main step has a hint (for the hint ad)', ok);
}
// ------------------------------------------------------------------ 6. one world, places with no fights, things to read
{
  // every place can be reached from your bedroom through physical doors, ladders, stairs and manholes
  const seen = new Set(['home']), q = ['home'];
  while (q.length) { const m = q.shift(); for (const o of D.maps[m].objs) if (o.k === 'exit' && !seen.has(o.to)) { seen.add(o.to); q.push(o.to); } }
  const lost = Object.keys(D.maps).filter(m => !seen.has(m));
  check('one connected world: every place has a way in', !lost.length, lost.length ? 'unreachable: ' + lost.join(',') : Object.keys(D.maps).length + ' places, overworld ' + D.maps.avalon.size.join('x') + ' tiles');
  const peaceful = Object.keys(D.maps).filter(m => D.maps[m].peaceful), fights = peaceful.filter(m => D.maps[m].objs.some(o => o.k === 'foe'));
  check('peaceful places really have no fights', peaceful.length >= 8 && !fights.length, peaceful.length + ' peaceful: ' + peaceful.join(',') + (fights.length ? ' | fights in ' + fights.join(',') : ''));
  let n = 0; for (const id in D.maps) for (const o of D.maps[id].objs) { const K = D.kindReads[o.kind]; if (o.k === 'prop' && (o.read || (!o.act && K && (!K.only || K.only === id)))) n++; }
  check('the world is dense with things to read (>= 150)', n >= 150, n + ' examinable things, ' + Object.keys(D.reads).length + ' written texts, ' + Object.values(D.pools).reduce((a, p) => a + p.length, 0) + ' pooled');
}
{
  // the Stolen Ledger: a whole investigation, start to finish, without a single fight inside its places
  const rs = [];
  for (let i = 0; i < 3 * SCALE; i++) {
    const g = G.newGame(31 + i * 17), b = B.make('decent', 99 + i); b.plan = B.LEDGER;
    let hurtInside = 0, steps = 0;
    while (steps < 25 * 60 * 60 && !g.st.flags.ledger_returned) {
      G.step(g, B.think(g, b)); steps++;
      for (const e of g.events) if (e.type === 'hurt' && D.maps[g.mapId].peaceful) hurtInside++;
      while (g.ui.length) B.ui(g, b, g.ui.shift());
      if (g.p.down) G.revive(g, false);
    }
    rs.push({ done: !!g.st.flags.ledger_returned, t: g.t, hurt: hurtInside, debunk: !!g.st.hyps.h_smear });
  }
  check('the Stolen Ledger can be solved (talk, read, pry, connect, return)', rs.every(r => r.done && r.debunk), rs.map(r => (r.done ? Math.round(r.t) + 's' : 'STUCK')).join(','));
  check('...and its places never hurt you', rs.every(r => r.hurt === 0), 'hits taken inside: ' + rs.map(r => r.hurt).join(','));
}
{
  // the museum's guardian: push the statue onto the sun, and stairs appear
  const g = G.newGame(4, { map: 'museum', at: { x: 26.5 * T, y: 17.5 * T, face: -Math.PI / 2 }, st: { items: { bat: true, flashlight: true } } });
  let steps = 0; while (steps < 60 * 12 && !g.st.flags.mus_plate) { const b = g.objs.find(o => o.id === 'guardian'); G.step(g, { mx: (b.x - g.p.x) * 0.2, my: -1 }); steps++; }
  const stairs = g.objs.find(o => o.id === 'vaultstairs');
  check('push puzzle: the guardian slides onto the sun and the stairs appear', !!g.st.flags.mus_plate && stairs.live, Math.round(steps / 60) + ' s of pushing');
  // the hidden grove: a bush blocks a gap in the trees until you push it
  const h = G.newGame(4, { map: 'avalon', at: { x: 46.5 * T, y: 74.6 * T, face: -Math.PI / 2 }, st: { items: { bat: true, flashlight: true }, flags: { day: true } } });
  let k = 0; while (k < 60 * 8 && h.p.y > 70 * T) { G.step(h, { mx: (46.5 * T - h.p.x) * 0.2, my: -1 }); k++; }
  check('the hidden grove opens when you push the bush', h.p.y < 71 * T, Math.round(k / 60) + ' s');
}
{
  // you change as you sink: the bedroom at stage 0 vs stage 2
  const a = G.newGame(1), b2 = G.newGame(1, { st: { flags: { station_in: 1 } } });
  const has = (g, kind) => g.objs.some(o => o.kind === kind);
  check('your bedroom changes as you go deeper', !has(a, 'foilwindow') && has(b2, 'foilwindow') && has(b2, 'bedmessy') && !has(a, 'wallnotes') && has(b2, 'wallnotes'));
  const c2 = G.newGame(1, { st: { obs: 80 } }), r = D.reads.home_window;
  G.openRead(c2, 'home_window', r); const u = c2.ui.pop();
  check('your inner voice gets less reliable when paranoid', u && u.think === r.think[2], u && u.think);
}

{
  // weapons: every one can be found, each plays differently, and the specials work
  const src = {};
  const scan = (v, where) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(x => scan(x, where)); return; } if (v.give) [].concat(v.give).forEach(it => { src[it] = src[it] || where; }); for (const k in v) if (k !== 'give') scan(v[k], where); };
  for (const id in D.maps) for (const o of D.maps[id].objs) if (o.k === 'chest' && o.give) src[o.give] = src[o.give] || id + '/' + o.id;
  for (const s in D.scripts) scan(D.scripts[s], 'script ' + s);
  const ws = Object.keys(C.weapons), missing = ws.filter(w => w !== 'bat' && !C.weapons[w].innate && !src[w]);   // (innate: your fists)
  check('every weapon can be found in the world (' + ws.length + ')', !missing.length && ws.every(w => D.items[w] || C.weapons[w].innate), missing.length ? 'missing: ' + missing.join(',') : ws.filter(w => w !== 'bat' && !C.weapons[w].innate).map(w => w + '@' + src[w].split('/').pop()).join(' '));
  const sig = w => { const W = C.weapons[w]; return [W.dmg, W.reach, W.arc, W.time, W.kb, W.stun, !!W.block, !!W.reflect, !!W.dig].join('|'); };
  const dps = w => { const W = C.weapons[w]; return W.dmg / (W.time + W.rest); };
  const best = ws.slice().sort((a, b) => dps(b) - dps(a));
  check('...each one plays differently (no two alike, reach 8-18, the bat is never the best)', new Set(ws.map(sig)).size === ws.length && ws.every(w => C.weapons[w].reach >= 8 && C.weapons[w].reach <= 18) && best[0] !== 'bat', 'damage/s: ' + best.map(w => w + ' ' + dps(w).toFixed(1)).join(', '));
  // the umbrella stops a shot from the front; the tinfoil sword sends it back into whoever threw it
  // mode: 'none' (stand there), 'guard' (hold the button without swinging), 'swing' (swing as it arrives)
  const shotAt = (wp, mode) => {
    const g = G.newGame(3, { map: 'station', at: { x: 23.5 * T, y: 39 * T, face: 0 }, st: { items: { bat: true, [wp]: true }, weapon: wp } });
    g.foes.length = 0; g.p.face = 0;
    const F = C.foes.suit, fx = g.p.x + 40, fy = g.p.y;
    const f = { k: 'foe', id: 99, key: 'test/99', d: { type: 'suit' }, type: 'suit', F, ai: F.ai, x: fx, y: fy, hx: fx, hy: fy, r: F.r, hp: F.hp, maxHp: F.hp, face: Math.PI, kvx: 0, kvy: 0, stun: 0, st: 'idle', t: 0, cd: 9, hurtT: 0, alive: true, room: -1,
      alert: false, disguised: false, look: null, name: F.name, boss: false, phase: 1, inv: false, armed: false, patrol: null, pi: 0, walk: 0, mvx: 0, mvy: 0, life: 0, sd: 1, barkT: 9, wx: fx, wy: fy, wanderT: 0 };
    g.foes.push(f);
    g.shots.push({ id: ++g.nid, x: g.p.x + 18, y: g.p.y, vx: -70, vy: 0, r: 1.6, dmg: 1, life: 2, kind: 'card', a: Math.PI, deflect: true });
    const hp0 = g.p.hp;
    if (mode === 'guard') g.p.charging = true;
    for (let i = 0; i < 70; i++) G.step(g, { mx: 0, my: 0, atk: mode === 'swing' && i === 8, held: mode === 'guard' });
    return { hurt: g.p.hp < hp0, foeHurt: f.hp < F.hp || !f.alive };
  };
  const um = shotAt('umbrella', 'guard'), bare = shotAt('bat', 'guard'), foil = shotAt('foilsword', 'swing');
  check('the umbrella blocks a shot from the front (the bat cannot)', !um.hurt && bare.hurt, 'umbrella hurt ' + um.hurt + ', bat hurt ' + bare.hurt);
  check('the tinfoil sword sends a shot back into a guard', foil.foeHurt && !foil.hurt, 'guard hurt ' + foil.foeHurt);
  // the trowel digs up every X mark; with the bat you can't
  const digs = D.maps.avalon.objs.filter(o => o.k === 'dig'); let dug = 0, bad = [];
  for (const d of digs) {
    const g = G.newGame(5, { map: 'avalon', at: { x: (d.x - 0.6) * T, y: (d.y + 0.5) * T, face: 0 }, st: { items: { bat: true, trowel: true }, weapon: 'trowel', flags: { day: true } } });
    const o = g.objs.find(x => x.id === d.id), t = Math.floor(o.x / T) + Math.floor(o.y / T) * g.w;
    if (g.block[t]) bad.push(d.id);
    const before = JSON.stringify(g.st.items) + g.st.coins + (g.st.pieces || 0);
    for (let i = 0; i < 40; i++) G.step(g, { mx: 0, my: 0, atk: i === 2 });
    while (g.ui.length) g.ui.shift();
    if (!o.live && g.st.persist['avalon/' + d.id] === 'dug' && (JSON.stringify(g.st.items) + g.st.coins + (g.st.pieces || 0) !== before || g.pickups.some(k => k.kind === 'coin') || /^read:/.test(d.give))) dug++;
  }
  const gb = G.newGame(5, { map: 'avalon', at: { x: (digs[0].x - 0.6) * T, y: (digs[0].y + 0.5) * T, face: 0 }, st: { items: { bat: true }, flags: { day: true } } });
  for (let i = 0; i < 40; i++) G.step(gb, { mx: 0, my: 0, atk: i === 2 });
  check('the trowel digs up every X mark (and the bat does not)', dug === digs.length && !bad.length && gb.objs.find(x => x.id === digs[0].id).live, dug + '/' + digs.length + (bad.length ? ' blocked: ' + bad.join(',') : ''));
}

{
  // the four new levels: each one can be finished by the autopilot from a fitting kit
  const runLevel = (plan, kit, done, seconds, seed, skill) => {
    const g = G.newGame(seed, { map: kit.map, at: kit.at, st: JSON.parse(JSON.stringify(kit.st)) }), b = B.make(skill || 'decent', seed * 3 + 1); b.plan = plan;
    let steps = 0, hurtPeace = 0, downs = 0;
    while (steps < seconds * 60 && !done(g)) {
      G.step(g, B.think(g, b)); steps++;
      for (const e of g.events) if (e.type === 'hurt' && D.maps[g.mapId].peaceful) hurtPeace++;
      while (g.ui.length) B.ui(g, b, g.ui.shift());
      if (g.p.down) { downs++; G.revive(g, false); }
    }
    return { done: done(g), t: Math.round(g.t), downs, hurtPeace, task: (B.currentTask(g, b) || {}).obj || (B.currentTask(g, b) || {}).room || '-' };
  };
  const base = { bat: true, flashlight: true, hat: true };
  const LV = [
    ['the Blackout Archives', B.ARCHIVES, { map: 'avalon', at: 'halldoor', st: { items: Object.assign({ camera: true }, base), flags: { day: true }, maxHp: 8 } }, g => !!g.st.hyps.h_blackout, 420],
    ['the Lodge of the Level', B.LODGE, { map: 'avalon', at: 'lodgedoor', st: { items: Object.assign({ trowel: true }, base), weapon: 'bat', flags: { day: true } } }, g => !!g.st.items.compass && !!g.st.flags.relay_lodge, 240],
    ['NOT A BUNKER', B.BUNKER, { map: 'avalon', at: 'bunkerhatch', st: { items: Object.assign({ crowbar: true }, base), flags: { day: true } } }, g => !!g.st.hyps.h_islands, 420],
    ['the Pyramid of Avalon', B.PYRAMID, { map: 'avalon', at: 'pyrdoor', st: { items: Object.assign({ trowel: true, camera: true, crowbar: true }, base), weapon: 'bat', flags: { day: true }, maxHp: 8 } }, g => !!g.st.hyps.h_builders, 600],
    ['Chapter 2: the Dead Mall', B.MALL, { map: 'avalon', at: 'malldoor', st: { items: Object.assign({ crowbar: true, camera: true }, base), flags: { day: true }, maxHp: 8 } }, g => !!g.st.hyps.h_mall, 600],
  ];
  for (const L of D.levels) LV.push([L.name, L.plan, L.kit, L.done, L.secs]);
  for (const [name, plan, kit, done, secs] of LV) {
    const rs = [0, 1, 2].map(i => runLevel(plan, kit, done, secs, 50 + i * 7));
    check(name + ': the autopilot finishes it', rs.every(r => r.done), rs.map(r => r.done ? r.t + 's/' + r.downs + ' black-outs' : 'STUCK at ' + r.task).join(', '));
    if (plan === B.LODGE) check('...the Lodge never hurts you', rs.every(r => r.hurtPeace === 0));
    else if (D.levels.some(L => L.plan === plan && L.peaceful)) check('...' + name + ' never hurts you (no fights)', rs.every(r => r.hurtPeace === 0), 'hits: ' + rs.map(r => r.hurtPeace).join(','));
  }
  // Mr. Galleria: hard plastic while you stare at him
  const gm = G.newGame(9, { map: 'mall', at: { x: 21.5 * T, y: 8.5 * T, face: -Math.PI / 2 }, st: { items: { bat: true, flashlight: true }, flags: { mall_power: true, day: true } } });
  for (let i = 0; i < 30; i++) G.step(gm, { mx: 0, my: -0.01 });
  const boss = gm.foes.find(f => f.type === 'galleria'); boss.x = gm.p.x; boss.y = gm.p.y - 10; boss.cyc = 99; const hp0 = boss.hp;
  for (let i = 0; i < 40; i++) G.step(gm, { mx: 0, my: 0, atk: i % 20 === 1 });
  check('Mr. Galleria shrugs off hits while you look at him', boss.hp === hp0 && boss.frozen, 'hp ' + boss.hp + '/' + hp0);
}
{
  // the floors dug under the hand-drawn dungeons: optional, but each one can be walked to the bottom
  const stuck = [], ids = Object.keys(D.floorPlans || {});
  for (const fid of ids) {
    const host = D.maps[fid].floorOf, last = D.maps[fid].objs.filter(o => o.k === 'chest' && o.big).pop(), key = fid + '/' + last.id;
    const ok = [11, 18].every(seed => {
      const g = G.newGame(seed, { map: host, at: fid + '_up', st: { items: { bat: true, flashlight: true, hat: true, camera: true }, weapon: 'bat', flags: { day: true }, maxHp: 10 } }), b = B.make('decent', seed * 3 + 1); b.plan = D.floorPlans[fid];
      for (let s = 0; s < 900 * 60 && g.st.persist[key] !== 'open'; s++) { G.step(g, B.think(g, b)); while (g.ui.length) B.ui(g, b, g.ui.shift()); if (g.p.down) G.revive(g, false); }
      return g.st.persist[key] === 'open';
    });
    if (!ok) stuck.push(fid);
  }
  check('every floor dug under a hand-drawn dungeon can be walked to the bottom (' + ids.length + ')', ids.length >= 6 && !stuck.length, stuck.length ? 'stuck: ' + stuck.join(',') : '');
}
{
  // the main story runs through every level: each one hides a HUM relay, and 12 open the tower
  const relays = []; for (const id in D.maps) for (const o of D.maps[id].objs) if (o.relay) relays.push(id);
  const levels = ['station', 'archives', 'bunker', 'lodge', 'pyramid'].concat(D.levels.filter(L => L.id !== 'tower' && !L.afterHum).map(L => L.id));   // (a level that opens after the HUM is off has no relay)
  const missing = levels.filter(id => !relays.includes(id));
  const scriptsGive = relays.every(id => { const sc = D.scripts[D.maps[id].objs.find(o => o.relay).act]; return sc && sc.some(n => n.do && n.do.give === 'node'); });
  check('the main story reaches every level: each hides a HUM relay (' + (relays.length + 1) + ' with the mall)', !missing.length && scriptsGive && relays.length + 1 >= D.storyNeed + 8, missing.length ? 'no relay: ' + missing.join(',') : relays.length + 1 + ' relays, ' + D.storyNeed + ' needed');
  const t0 = G.newGame(3, { map: 'station', at: 'towerhatch', st: { items: { bat: true, flashlight: true, node: D.storyNeed - 1 }, flags: { rex_dead: 1, station_in: 1, rept_revealed: 1, rung_city: 1, rung_agency: 1, rung_scales: 1, rung_family: 1, rung_top: 1 }, persist: { 'station/rex': 'dead' } } });
  const hatch = t0.objs.find(o => o.id === 'towerhatch'), shut = !G.cond(t0, hatch.d.needs); t0.st.items.node = D.storyNeed;
  check('the tower opens only with ' + D.storyNeed + ' relay cores', shut && G.cond(t0, hatch.d.needs));
  // story items: every page, memo, nameplate and keepsake sits on open floor, and every collection adds up
  const bad = [], count = {};
  for (const si of D.storyItems) {
    count[si.item] = (count[si.item] || 0) + 1;
    const gm = G.newGame(2, { map: si.map, st: { flags: { day: true } } }), o = gm.objs.find(x => x.id === si.id), t = o && G.tileOf(gm, o.x, o.y);
    if (!o || t < 0 || (gm.block[t] && gm.grid[t] !== 'G')) bad.push(si.map + '/' + si.id);
  }
  check('story items: 6 notebook pages, 8 memos, 5 nameplates, 3 lanterns, on open floor', !bad.length && count.page === 6 && count.memo === 8 && count.seat === 5 && count.lantern === 3, bad.length ? 'blocked: ' + bad.join(',') : JSON.stringify(count));
  const b5 = G.newGame(4, { map: 'tower', st: { items: { seat: 5 } } }).foes.find(f => f.type === 'board'), b0 = G.newGame(4, { map: 'tower' }).foes.find(f => f.type === 'board');
  check('every empty chair weakens the Board', b5.hp < b0.hp, 'hp ' + b0.hp + ' -> ' + b5.hp + ' with 5 nameplates');
}
{
  // swimming: slow, no swinging, and the guards stay on the shore
  const g = G.newGame(6, { map: 'avalon', at: { x: 46.5 * T, y: 25.5 * T, face: Math.PI / 2 }, st: { items: { bat: true }, flags: { day: true } } });
  let t0 = 0, y0 = 0; for (let i = 0; i < 60 * 4 && !(g.p.swim && g.p.y > 27.6 * T); i++) { G.step(g, { mx: 0, my: 1 }); if (g.p.swim && !t0) { t0 = i; y0 = g.p.y; } }
  const sy = g.p.y, swimV = (sy - y0) / Math.max(1, (60 * 4 - t0)) ;
  const land = G.newGame(6, { map: 'avalon', at: { x: 46.5 * T, y: 24.5 * T }, st: { items: { bat: true }, flags: { day: true } } });
  const ly0 = land.p.x; for (let i = 0; i < 60; i++) G.step(land, { mx: 1, my: 0 }); const landV = (land.p.x - ly0) / 60;
  const wv0 = g.p.x; for (let i = 0; i < 60; i++) G.step(g, { mx: 1, my: 0 }); const waterV = (g.p.x - wv0) / 60;
  G.step(g, { mx: 0, my: 0, atk: true }); const swung = g.p.swingT > 0;
  check('you can swim: slowly (about 40% speed) and without swinging', g.p.swim && waterV > landV * 0.3 && waterV < landV * 0.55 && !swung, 'water ' + (waterV * 60).toFixed(0) + ' vs land ' + (landV * 60).toFixed(0) + ' units/s');
  // what swimming opens up: three little secrets, and never a way around a gate
  const bfs = (gm, swim) => { const W = gm.w, seen = new Uint8Array(W * gm.h), q = [Math.floor(gm.p.y / T) * W + Math.floor(gm.p.x / T)]; seen[q[0]] = 1;
    while (q.length) { const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= gm.h) continue; const j = ny * W + nx; if (seen[j] || (gm.block[j] && !(swim && gm.grid[j] === '~'))) continue; seen[j] = 1; q.push(j); } }
    return seen; };
  let exitsOnly = [], secrets = 0;
  for (const id in D.maps) {
    const gm = G.newGame(1, { map: id, st: { flags: { day: true } } }), a = bfs(gm, false), b = bfs(gm, true);
    const only = i => b[i] && !a[i] && gm.grid[i] !== '~';
    for (const o of gm.objs) {
      const ti = Math.floor(o.y / T) * gm.w + Math.floor(o.x / T);
      if (o.k === 'exit' && only(ti) && !o.d.swimOnly) exitsOnly.push(id + '/' + o.id);
      if (o.k === 'chest' && only(ti) && !D.maps[id].swimRoute) secrets++;   // (a level with a swim room is swum through on purpose: its chests are not secrets)
    }
  }
  check('swimming reaches 3 hidden chests and never skips a door or a gate', secrets === 3 && !exitsOnly.length, secrets + ' swim-only chests' + (exitsOnly.length ? ', exits: ' + exitsOnly.join(',') : ''));
}

{
  // the city has floors: up high (roofs, the Stacks: part of the street map), streets, sewers (-1), the old metro (-2), the Hollow (-3)
  const FLOORS = ['sewers', 'metro', 'hollow'];
  // every ladder, hatch and manhole between floors works both ways
  const oneWay = [];
  for (const id in D.maps) for (const o of D.maps[id].objs) {
    if (o.k !== 'exit' || !(FLOORS.includes(id) || FLOORS.includes(o.to))) continue;
    if (!D.maps[o.to].objs.some(b => b.k === 'exit' && b.to === id)) oneWay.push(id + '/' + o.id + '->' + o.to);
  }
  const links = []; for (const id of FLOORS) for (const o of D.maps[id].objs) if (o.k === 'exit') links.push(o);
  check('every ladder, hatch and manhole between the city\'s floors goes both ways', !oneWay.length && links.length >= 12, oneWay.length ? oneWay.join(', ') : links.length + ' ladders, stairs and doors');

  // each floor holds together: from where you arrive you can reach every ladder, chest, person and relay (swimming allowed)
  const cut = [];
  for (const id of FLOORS) {
    const spawns = Object.values(G.compiled(id).spawns), g = G.newGame(5, { map: id, at: spawns[0].id }), seen = new Uint8Array(g.w * g.h);
    const q = [Math.floor(g.p.y / T) * g.w + Math.floor(g.p.x / T)]; seen[q[0]] = 1;
    while (q.length) { const t = q.pop(), x = t % g.w, y = (t - x) / g.w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X2 = x + dx, Y2 = y + dy; if (X2 < 0 || Y2 < 0 || X2 >= g.w || Y2 >= g.h) continue; const i = Y2 * g.w + X2; if (seen[i] || (g.block[i] && g.grid[i] !== '~')) continue; seen[i] = 1; q.push(i); } }
    for (const o of D.maps[id].objs) {
      if (!['exit', 'spawn', 'chest', 'npc'].includes(o.k) && !(o.k === 'prop' && (o.relay || o.act))) continue;
      const tx = Math.floor(o.x + 0.5), ty = Math.floor(o.y + 0.5) + (o.wall ? 1 : 0), ok = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[(ty + dy) * g.w + tx + dx]);
      if (!ok) cut.push(id + '/' + (o.id || o.kind));
    }
  }
  check('every floor is one place: each ladder, chest, person and relay can be reached on foot (or swimming)', !cut.length, cut.length ? cut.slice(0, 6).join(', ') : FLOORS.join(', '));

  // ---- the guide arrow: every task step points somewhere, and Chapter 1 walks you through doors in the right order
  {
    const g = G.newGame(3); Object.assign(g.st.flags, { day: true, rescued: true, hum_lead: true, lantern_quest: true, ledger_hook: true, dead_benny: true, dead_nurse: true, dead_wren: true });   /* (by day: Socket, who the hacking tasks point at, is only on Elm Block by day) */ /* (the mourning quest only exists once they are dead) */ for (const J of D.jobs || []) g.st.flags['job_' + J.id] = true; let n = 0; const lost = [];   // a side job's task only shows once a friend has offered it
    const late = G.newGame(3); Object.assign(late.st.flags, g.st.flags, { hum_solved: true });   // (tasks that open after the HUM is off are checked with it off: their people only turn up then)
    const reqFlags = (c, out) => { if (c) for (const f of [].concat(c.flag || [])) out.push(f); return out; };   // (a task that needs a flag to open is checked with that flag: its people turn up then)
    for (const q of D.quests) { const base = /hum_solved/.test(JSON.stringify(q.req || {})) ? late : g, need = reqFlags(q.req, []).filter(f => !base.st.flags[f]); let gq = base;
      if (need.length) { gq = G.newGame(3); Object.assign(gq.st.flags, base.st.flags); for (const f of need) gq.st.flags[f] = true; }
      q.steps.forEach((st, i) => { n++; if (!G.stepRef(gq, st)) lost.push(q.id + '#' + i); }); }
    const c = G.newGame(4), at = () => { const o = G.objective(c, 'missing'); return o ? c.mapId + (o.here ? ':' : '>') + Math.round(o.x / T) + ',' + Math.round(o.y / T) : 'none'; }, route = [];
    route.push(at()); c.st.flags.read_dana = true; route.push(at()); c.st.flags.met_pruitt = true; route.push(at()); c.st.items.flashlight = true; route.push(at()); G.enter(c, 'avalon', 'home'); route.push(at());
    const want = ['home:7,1', 'home>10,12', 'home:14,1', 'home>10,12', 'avalon>36,2'];
    check('the guide arrow: ' + (n - lost.length) + '/' + n + ' task steps point somewhere; Chapter 1 goes computer, door, flashlight, door, fire escape', lost.length <= 3 && route.join() === want.join(), route.join(' ') + (lost.length ? ' | no target: ' + lost.join(',') : ''));
  }
  // ---- the gold arrow on its own (tools/arrowwalk.js): go where it points, USE it, fight it, push it, flash it, through every level's task
  {
    const rs = require('./arrowwalk.js').all(), ran = rs.filter(r => r.ran), done = ran.filter(r => r.done), clean = done.filter(r => !r.walls);
    check('the gold arrow alone gets ' + done.length + '/' + ran.length + ' level tasks done, ' + clean.length + ' of them without once pointing where you cannot walk', done.length >= 75 && clean.length >= 62, ran.filter(r => !r.done).map(r => r.id + ': ' + r.why).slice(0, 6).join('; '));
  }
  // ---- no data file replaces what an earlier one defined (tools/clash.js, in a process of its own so it can watch the files load one by one)
  {
    const out = require('child_process').execFileSync(process.execPath, [require('path').join(__dirname, 'clash.js')]).toString().trim().split(String.fromCharCode(10)).map(l => l.trim()), n = require('./clash-allow.json').length;
    check('no file swaps out an item, clue, theory, script, text, map or foe that an earlier file defined (' + n + ' old ones are on a list; a new one once deleted THE HUM HAS A ROOT)', /^no file replaces/.test(out[out.length - 1]), out.slice(0, 6).join('; '));
  }
  // ---- the odd jobs (capers.js): eleven side tasks with no fighting in them, each done by following the arrow from the street
  {
    const AW = require('./arrowwalk.js'), rs = AW.jobs(), done = rs.filter(r => r.done);
    check('the odd jobs: all ' + rs.length + ' (lock picks, floorboards, watchers, lifted keys, radios, shreddings, photographs, a tail, a locker code) get done by following the arrow', rs.length >= 11 && done.length === rs.length, rs.filter(r => !r.done).map(r => r.id + ': ' + r.why).join('; '));
    // somebody keeping watch walks you out, and nothing else: stand in the sergeant's mother's line of sight
    const f = G.newGame(8, { map: 'flat9', at: 'door', st: { items: { bat: true }, flags: { day: true, flat9_open: true, flat9_floor: true }, maxHp: 6 } });
    f.p.x = 17.5 * T; f.p.y = 10 * T; let out = -1; for (let k = 0; k < 60 * 14 && out < 0; k++) { G.step(f, null); if (f.mapId !== 'flat9') out = k / 60; } const hp = f.p.hp;
    // a crate pushed into a corner can be put back with USE, so no block puzzle is ever lost
    const r = G.newGame(9, { map: 'recordsroom', at: 'door', st: { items: { bat: true }, flags: { day: true }, maxHp: 6 } }), b = r.pushes.find(o => o.id === 'rec_block1');
    r.p.x = b.x; r.p.y = b.y + b.h / 2 + r.p.r + 0.3; for (let k = 0; k < 150; k++) { G.step(r, { mx: 0, my: -1 }); while (r.ui.length) r.ui.shift(); }
    const cornered = b.ty === 1 && b.tx === 9, can = G.actable(r, b); r.p.y = b.y + b.h / 2 + r.p.r + 0.5; G.faceTo(r.p, 0, -1); for (let k = 0; k < 3; k++) G.step(r, { mx: 0, my: 0 }); G.step(r, { mx: 0, my: 0, act: true }); while (r.ui.length) r.ui.shift();
    check('...a watcher who sees you only walks you out (' + out.toFixed(1) + ' s in her line of sight, no hearts lost); a crate shoved into a corner goes back with USE', out > 0 && f.mapId === 'avalon' && hp === f.st.maxHp && cornered && can && b.tx === 9 && b.ty === 3, 'out ' + out + ' map ' + f.mapId + ' cornered ' + cornered + ' can ' + can + ' block ' + b.tx + ',' + b.ty);
  }
  // ---- the middle and late stories (endgame.js): six of them, each done by following the arrow; and the two watched floors in them are
  // fair: somebody who waits at each corner for the cone to swing away gets through, somebody who just walks up the middle is walked out
  {
    const AW = require('./arrowwalk.js'), rs = AW.story(), done = rs.filter(r => r.done);
    check('the middle and late stories: all ' + rs.length + ' (the wrong spelling, the backs of things, LANTERN, the seam, the reserved hour, the bottom of the line) get done by following the arrow', rs.length >= 6 && done.length === rs.length, rs.filter(r => !r.done).map(r => r.id + ': ' + r.why).join('; '));
    const sneak = (map, x, goalY, careful, seed) => {
      const g = G.newGame(seed, { map, at: 'door', st: { items: { bat: true }, flags: { day: true }, maxHp: 6 } }); g.t += seed * 1.7; g.p.x = x * T;
      const W = g.objs.filter(o => o.k === 'npc' && o.d.cam), sees = (o, px, py, t) => { const cm = o.d.cam, dx = px - o.x, dy = py - o.y; let df = Math.atan2(dy, dx) - (cm.a + Math.sin(t * cm.rate + o.x * 0.013 + o.y * 0.007) * cm.sweep); while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI; return Math.hypot(dx, dy) < cm.len && Math.abs(df) < cm.half + 0.08 && G.los(g, o.x, o.y, px, py); };
      for (let k = 0; k < 60 * 90; k++) {
        if (g.mapId !== map) return 0; if (g.p.y / T < goalY) return 1;
        let go = true;
        if (careful) { for (const o of W) for (let dt = 0; dt <= 1 && go; dt += 0.1) if (sees(o, g.p.x, g.p.y - Math.min(3.2, 0.5 + dt * 5) * T, g.t + dt)) go = false;
          let safe = true; for (const o of W) for (let dt = 0; dt <= 1 && safe; dt += 0.1) if (sees(o, g.p.x, g.p.y, g.t + dt)) safe = false; if (!safe) go = true; }
        G.step(g, { mx: 0, my: go ? -1 : 0 }); while (g.ui.length) g.ui.shift();
      }
      return 0;
    };
    const tally = [['eg_cont', 12, 4], ['eg_paste', 5, 3]].map(([m, x, y]) => { let c = 0, l = 0; for (let s = 1; s <= 12; s++) { c += sneak(m, x, y, true, s); l += sneak(m, x, y, false, s); } return [m, c, l]; });
    check('...the proofing floor and the paste works: careful runs get through (' + tally.map(t => t[1] + '/12').join(', ') + '), runs straight up the middle mostly do not (' + tally.map(t => t[2] + '/12').join(', ') + ')', tally.every(t => t[1] >= 11 && t[2] <= 6), JSON.stringify(tally));
  }
  // ---- the new enemies (foes2.js): each new way of fighting does what it says, and has its way out, in a bare room
  {
    D.maps.__arena = { name: 'ARENA', size: [34, 20], theme: 'lab', wallH: 10, paint: [['fill', '#'], ['n', 1, 1, 32, 18]], objs: [{ k: 'spawn', id: 'door', x: 5, y: 10, dir: 'right' }] };
    const arena = (seed) => { const g = G.newGame(seed || 1, { map: '__arena', at: 'door', st: { items: { bat: true }, flags: { day: true }, maxHp: 10 } }); g.foes.length = 0; g.p.hp = 10; return g; };
    const add = (g, type, tx, ty) => { const f = G.mkFoe(g, { type }, 't' + (++g.nid), '__arena/t' + g.nid, tx * T, ty * T); g.foes.push(f); return f; };
    const run = (g, sec, cmd) => { for (let k = 0; k < sec * 60; k++) { G.step(g, Object.assign({ mx: 0, my: 0 }, cmd || {})); while (g.ui.length) g.ui.shift(); if (g.p.down) return; } };
    const out = [];
    // 1. shield: from the front it clanks, from behind it lands
    { const g = arena(); const f = add(g, 'riotcop', 12, 10); g.p.x = 8 * T; g.p.y = 10 * T; f.st = 'move'; f.face = Math.PI; const hp0 = f.hp;
      const front = G.hurtFoe(g, f, 1, g.p.x, g.p.y, 40, 0); f.st = 'move'; f.face = Math.PI; f.stun = 0; const back = G.hurtFoe(g, f, 1, 16 * T, 10 * T, 40, 0);
      out.push(['shield: front clanks, back lands', !front && back && f.hp === hp0 - 1]); }
    // 2. charger: a dog runs at you from across the room; one that runs into a wall stands dazed
    { const g = arena(); const f = add(g, 'k9', 16, 10); g.p.x = 8 * T; g.p.y = 10 * T; let charged = false, hp0 = g.p.hp; for (let k = 0; k < 240 && g.p.hp === hp0; k++) { run(g, 1 / 60); if (f.st === 'charge') charged = true; }
      const g2 = arena(); const f2 = add(g2, 'k9', 6, 10); g2.p.x = 12 * T; g2.p.y = 10 * T; g2.wakeT = 0; f2.st = 'windC'; f2.t = 0.01; f2.face = Math.PI; let dazed = false; for (let k = 0; k < 90; k++) { run(g2, 1 / 60); if (f2.st === 'dazed') { dazed = true; break; } }
      out.push(['charger: a dog charges (' + charged + ') and bites (' + (hp0 - g.p.hp) + ' lost); into a wall it is dazed (' + dazed + ')', charged && g.p.hp < hp0 && dazed]); }
    // 3. bomber: a kamikaze drone flies at you, beeps and goes off, and the blast hurts the officer next to you too
    { const g = arena(); const f = add(g, 'kamidrone', 18, 10), o = add(g, 'officer', 9, 11); o.stun = 99; g.p.x = 8 * T; g.p.y = 10 * T; const hp0 = g.p.hp, ohp = o.hp; run(g, 4);
      out.push(['bomber: the drone blows up by you (' + (hp0 - g.p.hp) + ' lost) and dents the officer (' + (ohp - o.hp) + ')', !f.alive && g.p.hp < hp0 && o.hp < ohp]); }
    // 4. bomber, backing off: walk away while it beeps and it misses you
    { const g = arena(); const f = add(g, 'kamidrone', 12, 10); g.p.x = 9 * T; g.p.y = 10 * T; const hp0 = g.p.hp; for (let k = 0; k < 240 && f.alive; k++) run(g, 1 / 60, f.st === 'wind' ? { mx: -1 } : null);
      const g2 = arena(); const f2 = add(g2, 'kamidrone', 12, 10); g2.p.x = 9 * T; g2.p.y = 10 * T; for (let k = 0; k < 240 && f2.alive; k++) run(g2, 1 / 60, f2.st === 'wind' ? { mx: 1 } : null);
      out.push(['bomber: walking away while it beeps gets you clear', g.p.hp === hp0 && !f.alive]); }
    // 5. support: a medic drone patches up a hurt officer
    { const g = arena(); const o = add(g, 'officer', 18, 10), m = add(g, 'medidrone', 20, 10); g.p.x = 12 * T; g.p.y = 10 * T; o.hp = 1; o.stun = 99; run(g, 6); out.push(['support: the medic drone heals the hurt officer (1 -> ' + o.hp + ')', o.hp > 1]); }
    // 6. blinker: a flickering grey ends up behind you
    { const g = arena(); const f = add(g, 'blinkgrey', 19, 10); g.p.x = 10 * T; g.p.y = 10 * T; g.p.face = 0; let blinked = false; for (let k = 0; k < 600 && !blinked; k++) { const x0 = f.x; run(g, 1 / 60); if (Math.abs(f.x - x0) > 30) blinked = true; }
      out.push(['blinker: the grey vanishes and turns up behind you (' + Math.round(f.x / T) + ',' + Math.round(f.y / T) + ')', blinked && f.x < g.p.x]); }
    // 7. radio: left alone the guard calls two more; hit mid-call and nobody comes
    { const g = arena(); const f = add(g, 'radioguard', 20, 10); g.p.x = 10 * T; g.p.y = 10 * T; f.st = 'move'; run(g, 4.5); const n1 = g.foes.filter(o => o.alive).length;
      const g2 = arena(); const f2 = add(g2, 'radioguard', 20, 10); g2.p.x = 10 * T; g2.p.y = 10 * T; f2.st = 'move'; run(g2, 2); G.hurtFoe(g2, f2, 1, 19 * T, 10 * T, 10, 0); run(g2, 4); const n2 = g2.foes.filter(o => o.alive).length;
      out.push(['radio: it calls in ' + (n1 - 1) + ' guards; hit mid-call it calls in ' + (n2 - 1), n1 === 3 && n2 === 1]); }
    // 8. spread: a taser fires three at once; a sweeper leaves mines, and mines do not keep a room from clearing
    { const g = arena(); const f = add(g, 'taser', 16, 10); g.p.x = 10 * T; g.p.y = 10 * T; let most = 0; for (let k = 0; k < 300; k++) { run(g, 1 / 60); most = Math.max(most, g.shots.filter(s => s.kind === 'dart').length); }
      const g2 = arena(); const m = add(g2, 'minelayer', 14, 8); g2.p.x = 8 * T; g2.p.y = 12 * T; run(g2, 8); const mines = g2.foes.filter(o => o.alive && o.type === 'mine').length;
      out.push(['spread: a taser fan of ' + most + '; a sweeper unit lays ' + mines + ' mines', most >= 3 && mines >= 1 && G.mkFoe && D.foeMix.swapped > 200]); }
    for (const [t, ok] of out) check('new enemies: ' + t, ok, '');
    delete D.maps.__arena;
  }
  // ---- traps (game.js hazardStep, builder.js trapRoom): each one hurts when it is up and not when it is down, hurts foes too,
  // and has its way out (a roll over a snare, USE to cut a wire); and they are in the built levels
  {
    let AN = 0; const arena = (traps, seed) => { const mid = '__tarena' + (++AN); D.maps[mid] = { name: 'TRAPS', size: [30, 16], theme: 'lab', wallH: 10, paint: [['fill', '#'], ['n', 1, 1, 28, 14]], objs: [{ k: 'spawn', id: 'door', x: 3, y: 8, dir: 'right' }].concat(traps) };
      const g = G.newGame(seed || 1, { map: mid, at: 'door', st: { items: { bat: true }, flags: { day: true }, maxHp: 10 } }); g.foes.length = 0; g.p.hp = 10; g.wakeT = 0; return g; };
    const run = (g, sec, cmd) => { for (let k = 0; k < sec * 60; k++) { G.step(g, Object.assign({ mx: 0, my: 0 }, cmd || {})); while (g.ui.length) g.ui.shift(); } };
    const at = (g, tx, ty) => { g.p.x = (tx + 0.5) * T; g.p.y = (ty + 0.5) * T; g.p.kvx = g.p.kvy = 0; };
    const out = [];
    // spikes: standing on them through a cycle hurts; standing beside them does not; a foe on them is hurt too
    { const g = arena([{ k: 'trap', id: 's', kind: 'spikes', x: 10, y: 7, tw: 2, th: 2, every: 3, up: 1, warn: 0.6 }]); at(g, 10, 7); run(g, 3.1); const on = 10 - g.p.hp;
      const g2 = arena([{ k: 'trap', id: 's', kind: 'spikes', x: 10, y: 7, tw: 2, th: 2, every: 3, up: 1, warn: 0.6 }]); at(g2, 13, 7); run(g2, 3.1); const off = 10 - g2.p.hp;
      const g3 = arena([{ k: 'trap', id: 's', kind: 'spikes', x: 10, y: 7, tw: 2, th: 2, every: 3, up: 1, warn: 0.6 }]); at(g3, 3, 3); const f = G.mkFoe(g3, { type: 'officer' }, 'f1', 'x/f1', 11 * T, 8 * T); f.stun = 99; g3.foes.push(f); const h0 = f.hp; run(g3, 3.1);
      out.push(['spikes: on them ' + on + ' lost, beside them ' + off + ', an officer on them ' + (h0 - f.hp), on > 0 && off === 0 && f.hp < h0]); }
    // flames and a laser: the same, on their own cycles
    { const g = arena([{ k: 'trap', id: 'v', kind: 'flames', x: 10, y: 7, every: 3, up: 1, warn: 0.6 }]); at(g, 10, 7); run(g, 3.1);
      const g2 = arena([{ k: 'trap', id: 'l', kind: 'laser', x: 1, y: 7, x2: 28, y2: 7, every: 2.8, up: 1.3, warn: 0.4 }]); at(g2, 14, 7); run(g2, 2.9); const g3 = arena([{ k: 'trap', id: 'l', kind: 'laser', x: 1, y: 7, x2: 28, y2: 7, every: 2.8, up: 1.3, warn: 0.4 }]); at(g3, 14, 9); run(g3, 2.9);
      out.push(['flames: ' + (10 - g.p.hp) + ' lost in the vent; laser: ' + (10 - g2.p.hp) + ' on the beam, ' + (10 - g3.p.hp) + ' two tiles off it', g.p.hp < 10 && g2.p.hp < 10 && g3.p.hp === 10]); }
    // tripwire: walk across it and darts come out of the wall; cut it with USE and nothing does
    { const tw = [{ k: 'trap', id: 'w', kind: 'tripwire', x: 1, y: 7, x2: 6, y2: 7 }]; const g = arena(tw); at(g, 4, 5); run(g, 0.3); for (let k = 0; k < 40; k++) run(g, 1 / 60, { my: 1 }); const shots = g.shots.length; run(g, 1.5);
      const g2 = arena(tw); at(g2, 4, 6); g2.p.face = Math.PI / 2; run(g2, 0.2); const tg = G.target(g2); run(g2, 1 / 60, { act: true }); const cut = g2.objs.find(o => o.k === 'trap').cut; at(g2, 4, 5); for (let k = 0; k < 40; k++) run(g2, 1 / 60, { my: 1 });
      out.push(['tripwire: crossing it fires ' + shots + ' darts; USE says ' + (tg && G.label(tg, g2)) + ' and cuts it (' + cut + '), then crossing fires ' + g2.shots.length, shots >= 3 && cut && g2.shots.length === 0]); }
    // snare: it snaps, holds you, then resets; a roll goes over it
    { const sn = [{ k: 'trap', id: 'n', kind: 'snare', x: 10, y: 7 }]; const g = arena(sn); at(g, 9, 7); for (let k = 0; k < 30; k++) run(g, 1 / 60, { mx: 1 }); const held = g.p.stun > 0.3, x0 = g.p.x; run(g, 0.3, { mx: 1 }); const stuck = Math.abs(g.p.x - x0) < 2;
      const g2 = arena(sn); at(g2, 8, 7); g2.p.face = 0; run(g2, 1 / 60, { mx: 1, roll: true }); run(g2, 0.6, { mx: 1 });
      out.push(['snare: it snaps (' + (10 - g.p.hp) + ' lost) and holds you (' + held + ', ' + stuck + '); a roll goes over it (' + (10 - g2.p.hp) + ' lost)', g.p.hp < 10 && held && stuck && g2.p.hp === 10]); }
    for (const [t, ok] of out) check('traps: ' + t, ok, '');
    let nT = 0, nM = 0; for (const M of Object.values(D.maps)) { const k = (M.objs || []).filter(o => o.k === 'trap' && G.HAZ[o.kind]).length; nT += k; if (k) nM++; }
    check('traps: ' + nT + ' of them in ' + nM + ' built levels', nT >= 150 && nM >= 30, nT + ' traps');
    for (const k of Object.keys(D.maps)) if (k.startsWith('__tarena')) delete D.maps[k];
  }
  // ---- the spray (spray.js, game.js doseStep): the mist doses you and slows you, a gas mask or the umbrella in your hand keeps it off, it wears off
  {
    const arena = (items, weapon) => { const id = '__mist' + Math.random().toString(36).slice(2, 7); D.maps[id] = { name: 'MIST', size: [30, 16], theme: 'street', wallH: 8, paint: [['fill', '#'], ['n', 1, 1, 28, 14]], objs: [{ k: 'spawn', id: 'door', x: 3, y: 8, dir: 'right' }, { k: 'trap', id: 'm', kind: 'mist', x: 15, y: 8, r: 4, drift: 0 }] };
      const g = G.newGame(1, { map: id, at: 'door', st: { items: Object.assign({ bat: true }, items), flags: { day: true }, maxHp: 10 } }); if (weapon) g.st.weapon = weapon; g.p.x = 15.5 * T; g.p.y = 8.5 * T; return [g, id]; };
    const [g1, m1] = arena({}), o0 = g1.st.obs; for (let k = 0; k < 60 * 4; k++) { G.step(g1, { mx: 0, my: 0 }); while (g1.ui.length) g1.ui.shift(); } const dose = g1.st.dose || 0, x0 = g1.p.x; for (let k = 0; k < 30; k++) G.step(g1, { mx: 1, my: 0 }); const slow = g1.p.x - x0;
    const [g2, m2] = arena({}); g2.p.x = 5 * T; const x2 = g2.p.x; for (let k = 0; k < 30; k++) G.step(g2, { mx: 1, my: 0 }); const fast = g2.p.x - x2;
    const [g3, m3] = arena({ gasmask: true }), [g4, m4] = arena({ umbrella: true }, 'umbrella'); for (let k = 0; k < 60 * 4; k++) { G.step(g3, { mx: 0, my: 0 }); G.step(g4, { mx: 0, my: 0 }); while (g3.ui.length) g3.ui.shift(); while (g4.ui.length) g4.ui.shift(); }
    g1.p.x = 3 * T; for (let k = 0; k < 60 * 6; k++) G.step(g1, { mx: 0, my: 0 }); const after = g1.st.dose || 0;
    check('the spray: 4 s in the mist doses you (' + dose.toFixed(2) + '), slows you (' + Math.round(slow / fast * 100) + '% speed) and costs a little notice; a gas mask (' + (g3.st.dose || 0).toFixed(2) + ') or the umbrella in hand (' + (g4.st.dose || 0).toFixed(2) + ') keeps it off; it wears off (' + after.toFixed(2) + ')', dose > 0.9 && slow < fast * 0.75 && g1.st.flags.spr_dosed && g1.st.obs <= o0 && !(g3.st.dose > 0) && !(g4.st.dose > 0) && after < dose - 0.3, '');
    for (const k of [m1, m2, m3, m4]) delete D.maps[k];
  }
  // ---- acid showers (acid.js): they burn you a little at a time, not with the umbrella in your hand, and they burn foes too
  {
    const arena = (items, weapon) => { const id = '__acid' + Math.random().toString(36).slice(2, 7); D.maps[id] = { name: 'ACID', size: [30, 16], theme: 'street', wallH: 8, paint: [['fill', '#'], ['n', 1, 1, 28, 14]], objs: [{ k: 'spawn', id: 'door', x: 3, y: 8, dir: 'right' }, { k: 'trap', id: 'a', kind: 'acid', x: 15, y: 8, r: 4, drift: 0 }] };
      const g = G.newGame(1, { map: id, at: 'door', st: { items: Object.assign({ bat: true }, items), flags: { day: true }, maxHp: 10 } }); if (weapon) g.st.weapon = weapon; g.p.x = 15.5 * T; g.p.y = 8.5 * T; g.p.hp = 10; return [g, id]; };
    const [g1, m1] = arena({}), [g2, m2] = arena({ umbrella: true }, 'umbrella'), f = G.mkFoe(g1, { type: 'officer' }, 'af', 'x/af', 16.5 * T, 9.5 * T); f.stun = 99; g1.foes.push(f); const fh = f.hp;
    for (let k = 0; k < 60 * 6; k++) { G.step(g1, { mx: 0, my: 0 }); G.step(g2, { mx: 0, my: 0 }); while (g1.ui.length) g1.ui.shift(); while (g2.ui.length) g2.ui.shift(); }
    check('acid showers: 6 s under one burns you (' + (10 - g1.p.hp) + ' lost) and the officer beside you (' + (fh - f.hp) + '); with the umbrella in your hand, nothing (' + (10 - g2.p.hp) + ' lost)', g1.p.hp < 10 && f.hp < fh && g2.p.hp === 10, '');
    for (const k of [m1, m2]) delete D.maps[k];
  }
  // ---- AVALON HOLDINGS HQ: staff take you for a colleague while you wear the lanyard; hit one and their whole room turns on you
  {
    const room = (lan) => { const g = G.newGame(12, { map: 'hq', at: 'door', st: { items: { bat: true, lanyard: lan }, flags: { day: true }, maxHp: 12 } }); const r = g.mc.rooms[1], staff = g.foes.filter(f => f.type === 'staff' && f.room === r.id); g.foes = staff; return { g, r, staff }; };
    const sit = ({ g, r, staff }, sec) => { let hits = 0; const a = staff[0]; for (let k = 0; k < sec * 60; k++) { g.p.x = a.x + 6; g.p.y = a.y; g.p.hp = Math.max(g.p.hp, 3); g.room = r.id; const hp = g.p.hp; G.step(g, null); while (g.ui.length) g.ui.shift(); if (g.p.hp < hp) hits++; } return hits; };
    const calm = room(true), calmHits = sit(calm, 8), rude = room(false), rudeHits = sit(rude, 8);
    const brawl = room(true), A2 = brawl.staff[0]; brawl.g.p.x = A2.x + 5; brawl.g.p.y = A2.y; brawl.g.room = brawl.r.id; G.faceTo(brawl.g.p, -1, 0);
    for (let k = 0; k < 40; k++) { G.step(brawl.g, { mx: 0, my: 0, atk: k === 2, held: false, roll: false, item: false, act: false }); while (brawl.g.ui.length) brawl.g.ui.shift(); }
    const turned = brawl.staff.length > 1 && brawl.staff.every(f => f.alarmed || !f.alive);
    const memos = D.storyItems.filter(x => x.item === 'deptmemo').length;
    check('Avalon Holdings HQ: staff leave you be with the lanyard, attack without it, and hitting one turns the whole room; 8 department memos to find', !calmHits && rudeHits > 0 && turned && memos === 8, 'lanyard ' + calmHits + ' hits, no lanyard ' + rudeHits + ', room turned ' + turned + ', memos ' + memos);
  }
  // ---- heights in one map (no loading): roofs, bridges, stairs, ladders, the Stacks
  const walkFor = (g, cmd, sec) => { for (let k = 0; k < sec * 60; k++) { G.step(g, Object.assign({ mx: 0, my: 0, atk: false, held: false, roll: false, item: false, act: false }, cmd)); while (g.ui.length) g.ui.shift(); } };
  const street = (x, y, el) => { const g = G.newGame(8, { map: 'avalon', at: 'home', st: { flags: { day: true }, maxHp: 12 } }); g.foes = []; g.p.x = x * T; g.p.y = y * T; g.p.el = el; return g; };
  { // up the SUDZ fire escape onto the roof and back down, same map the whole time
    const g = street(14.5, 9.6, 0); walkFor(g, { my: -1 }, 2.5); const up = g.p.el, onRoof = g.p.y < 8 * T, sameMap = g.mapId === 'avalon';
    walkFor(g, { my: 1 }, 2.5); const down = g.p.el, back = g.p.y > 9 * T;
    check('fire escapes: walk up a ladder onto the roof and back down to the street, with no loading', sameMap && up > 15 && onRoof && down < 1 && back, 'roof at height ' + up.toFixed(0) + ', back at ' + down.toFixed(0));
  }
  { // a roof edge holds; the street under a bridge and the bridge over the street are both walkable
    const g1 = street(8.5, 5, 24); walkFor(g1, { my: 1 }, 2); const edge = g1.p.el > 15 && g1.p.y < 9 * T;
    const g2 = street(84, 11.5, 0); walkFor(g2, { mx: 1 }, 2.5); const under = g2.p.x > 91 * T && g2.p.el < 1;
    const g3 = street(88.6, 9.3, 24); walkFor(g3, { my: 1 }, 2); const over = g3.p.y > 14.5 * T && g3.p.el > 15;
    check('roof edges hold, and Main St runs under the rope bridge while you walk over it', edge && under && over, 'edge ' + edge + ', under ' + under + ', over ' + over);
  }
  { // THE STACKS: from Old Town, every street of the hill is reachable on foot, and the 300 Steps go all the way up
    const g = G.newGame(9, { map: 'avalon', at: 'stacks', st: { flags: { day: true } } }), E = g.mc.elev, N = g.w * g.h, seen = new Uint8Array(2 * N);
    const surf = (i, Ly, dx, dy) => { if (Ly) { const z = E.zhi[i]; return z === z ? z : null; } if (E.ramp[i] >= 0) { const x = i % g.w, y = (i - x) / g.w; return G.rampZ(E.ramps[E.ramp[i]], (x + 0.5 + dx * 0.5) * T, (y + 0.5 + dy * 0.5) * T); } return (!g.block[i] || g.grid[i] === '~') ? E.zb[i] : null; };
    const s0 = Math.floor(g.p.y / T) * g.w + Math.floor(g.p.x / T), q = [s0]; seen[s0] = 1; const zs = new Set();
    while (q.length) { const n = q.pop(), Ly = n >= N ? 1 : 0, i = n - Ly * N, x = i % g.w, y = (i - x) / g.w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const za = surf(i, Ly, dx, dy); if (za === null) continue; const X2 = x + dx, Y2 = y + dy; if (X2 < 0 || Y2 < 0 || X2 >= g.w || Y2 >= g.h) continue; const j = Y2 * g.w + X2; for (const L2 of [0, 1]) { const zb2 = surf(j, L2, -dx, -dy); if (zb2 === null || Math.abs(zb2 - za) > G.STEP || seen[j + L2 * N]) continue; seen[j + L2 * N] = 1; q.push(j + L2 * N); if (X2 >= 128) zs.add(Math.round(zb2 / 16) * 16); } } }
    const miss = [];
    for (const o of g.objs) {
      if (!['chest', 'npc', 'exit'].includes(o.k) && !(o.k === 'prop' && (o.d.relay || o.d.act || o.d.read))) continue;
      if ((o.k === 'exit' && o.d.walk) || !((o.el || 0) > 0.5 || o.x >= 128 * T)) continue;     // everything up high, and everything in the Stacks
      const i = G.tileOf(g, o.x, o.y), ok = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const j = i + dy * g.w + dx; return [0, 1].some(Ly => seen[j + Ly * N] && Math.abs((surf(j, Ly, 0, 0) || 0) - (o.el || 0)) < 9); });
      if (!ok) miss.push((o.id || o.kind) + '@' + Math.round(o.x / T) + ',' + Math.round(o.y / T) + '^' + Math.round(o.el || 0));
    }
    check('one map, many heights: every roof, bridge, street of the Stacks and everything on them is reachable on foot', !miss.length && [0, 16, 32, 48, 64].every(z => zs.has(z)), miss.length ? miss.slice(0, 6).join(', ') : 'Stacks heights ' + [...zs].sort((a, b) => a - b).join('/'));
    const g2 = G.newGame(9, { map: 'avalon', at: 'stacks', st: { flags: { day: true } } }); g2.foes = []; g2.p.x = 186.5 * T; g2.p.y = 49 * T; g2.p.el = 0; walkFor(g2, { my: -1 }, 14);
    check('THE 300 STEPS: walk straight up from the lower road to the Summit, through every street, in one map', g2.p.el > 63 && g2.st.flags.stk_t1 && g2.st.flags.stk_t2 && g2.st.flags.stk_t3 && g2.st.flags.stk_top, 'height ' + g2.p.el.toFixed(0));
  }
  { // MIDTOWN: the EL train hits you on its track, never on the platform or on Central Ave under it; the skybridge joins the Stacks to the Skyline Tower
    const el = (x, y, z) => { const g = G.newGame(10, { map: 'avalon', at: 'midtown', st: { maxHp: 12 } }); g.foes = []; let hits = 0; for (let k = 0; k < 60 * 15; k++) { g.p.x = x * T; g.p.y = y * T; g.p.el = z; g.p.hp = Math.max(g.p.hp, 3); const hp = g.p.hp; G.step(g, null); while (g.ui.length) g.ui.shift(); if (g.p.hp < hp) hits++; } return hits; };
    const onTrack = el(240, 25, 24), onPlatform = el(216, 21.6, 24), below = el(240, 25, 0);
    const g = G.newGame(10, { map: 'avalon', at: 'midtown' }); g.foes = []; g.p.x = 190.5 * T; g.p.y = 10 * T; g.p.el = 64; walkFor(g, { mx: 1 }, 4);
    check('MIDTOWN: the EL train hits you on its track, not on the platform or the avenue under it; the skybridge reaches the Skyline Tower', onTrack > 0 && !onPlatform && !below && g.p.x > 202 * T && g.p.el > 63, 'track ' + onTrack + ', platform ' + onPlatform + ', below ' + below + ', skybridge to x ' + (g.p.x / T).toFixed(0));
  }
  { // other floors can't touch you: a suit on the street can't hit you on the bridge above it
    const g0 = G.newGame(8, { map: 'avalon', at: 'museum', st: { flags: { day: false }, maxHp: 12 } }), suit = g0.foes.find(x => x.type === 'suit');
    let hits = 0;
    if (suit) { g0.foes = [suit]; suit.x = 88.6 * T; suit.y = 12.6 * T; suit.el = 0; suit.alive = true; g0.p.x = 88.6 * T; g0.p.y = 11.5 * T; g0.p.el = 24; for (let k = 0; k < 6 * 60; k++) { const hp = g0.p.hp; G.step(g0, null); while (g0.ui.length) g0.ui.shift(); if (g0.p.hp < hp) hits++; g0.p.x = 88.6 * T; g0.p.y = 11.5 * T; } }
    check('someone on another level can\'t hit you (a suit on Main St, you on the bridge above)', !!suit && !hits, suit ? hits + ' hits in 6 s' : 'no suit found');
  }

  // the 11:40: it hits you on the rails, never on the platform or the service ledge
  const train = (y) => { const g = G.newGame(6, { map: 'metro', at: 'civicup', st: { maxHp: 12 } }); g.foes = []; g.p.x = 50.5 * T; g.p.y = y * T; let hits = 0, hp0 = g.p.hp; for (let k = 0; k < 60 * 16; k++) { g.p.x = 50.5 * T; g.p.y = y * T; g.p.hp = Math.max(g.p.hp, 3); const before = g.p.hp; G.step(g, null); if (g.p.hp < before) hits++; } return hits; };
  const onRails = train(25), onLedge = train(22.5), onPlatform = train(19);
  check('the old metro\'s train hits you on the rails, never on the ledge or the platform', onRails > 0 && !onLedge && !onPlatform, 'rails ' + onRails + ' hits, ledge ' + onLedge + ', platform ' + onPlatform);

  // four more relays: the roof, the Cistern, the metro, and the Root (which needs the theory first)
  const relayOf = (map, flags, id) => { const g = G.newGame(7, { map, st: { flags: Object.assign({ day: true }, flags || {}) } }), o = g.objs.find(x => x.d && x.d.relay && (!id || x.id === id)); G.runScript(g, o.d.act, o); while (g.ui.length) g.ui.shift(); return g.st.items.node || 0; };
  const got = [relayOf('avalon', null, 'roofs_relay'), relayOf('avalon', null, 'stacks_relay'), relayOf('avalon', null, 'midtown_relay'), relayOf('sewers'), relayOf('metro')], rootNo = relayOf('hollow'), rootYes = relayOf('hollow', { know_root: true });
  check('relays above and below: City Hall roof, the Stacks, the Skyline, the Cistern and the metro give a core; the Root only once you know the HUM has a root', got.every(n => n === 1) && rootNo === 0 && rootYes === 1, 'cores ' + got.join(',') + ', root ' + rootNo + '/' + rootYes);
}

// ------------------------------------------------------------------ the casework (Codex's three cases, and what was built round them)
{
  const { execFileSync } = require('child_process'), path = require('path');
  for (const [name, file] of [['THE THURSDAY RECEIPT', 'check-receipt.js'], ['CIVIC MIRROR', 'check-observation.js'], ['THE EIGHTEENTH NAME', 'check-cinder.js']]) {
    let ok = false, out = '';
    try { out = execFileSync(process.execPath, [path.join(__dirname, file)], { encoding: 'utf8' }); ok = /^PASS/m.test(out); } catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); }
    check(name + ': played through from the street to the end (tools/' + file + ')', ok, ok ? '' : out.split('\n').filter(Boolean).slice(-2).join(' | '));
  }
  // every theory the casework adds connects from its two pieces of evidence, and the rival pair settles the same question
  const pairs = { x_tworounds: 1, x_nobodyclaims: 1, x_invoice: 1, x_freechoice: 1, x_paidmissing: 1, x_same18: 1, x_reissued: 1 }, bad = [];
  for (const id in pairs) {
    const H = D.hyps[id]; if (!H) { bad.push(id + ' missing'); continue; }
    const g = G.newGame(8, { st: { clues: { [H.a]: { n: 0 }, [H.b]: { n: 1 } } } }), r = G.connect(g, H.a, H.b);
    if (!r.ok || r.id !== id) bad.push(id + ' -> ' + (r.id || r.msg));
    if ((id === 'x_same18' || id === 'x_reissued') && !g.st.flags.eighteen_decided) bad.push(id + ' does not settle the eighteen');
  }
  check('CASEWORK: the seven new theories connect, and both answers to the eighteen settle the question', !bad.length, bad.join(', '));
  // tram 6 in Civic Mirror: it hits you on Rail Street, never on the platform or in Mirror Walk where the rails end
  const tram = (x, y) => { const g = G.newGame(6, { map: 'observation', at: 'door', st: { maxHp: 12, flags: { hum_solved: true } } }); g.foes = []; let hits = 0; for (let k = 0; k < 60 * 16; k++) { g.p.x = x * T; g.p.y = y * T; g.p.el = 0; g.p.hp = Math.max(g.p.hp, 3); g.foes = g.foes.filter(f => f.type !== 'huntdrone'); const before = g.p.hp; G.step(g, null); if (g.p.hp < before) hits++; } return hits; };
  const onRail = tram(60.5, 17.9), onStop = tram(60.5, 15.4), inWalk = tram(24.5, 17.9);
  check('CIVIC MIRROR: tram 6 hits you on its rails, never on the platform, and stops before Mirror Walk', onRail > 0 && !onStop && !inWalk, 'rails ' + onRail + ', platform ' + onStop + ', Mirror Walk ' + inWalk);
  // the heat: one elite call is only a warning; two hire the Salt Family, whose squad gets out of the car well away from you
  // and leaves the mooring tag behind; once Mother Salt is down the cars stop coming
  const heatRun = (calls, flags) => {
    const g = G.newGame(8, { map: 'avalon', at: 'saltlaunch', st: { maxHp: 99, flags: Object.assign({ day: true }, flags) } }); g.st.calls = calls;
    let cars = 0, gone = 0, near = 1e9;
    for (let k = 0; k < 60 * 120; k++) {
      g.p.hp = 99; G.step(g, null);
      for (const e of g.events) {
        if (e.type === 'hitsquad') { cars++; for (const f of g.foes) if (f.hit) { near = Math.min(near, Math.hypot(f.x - g.p.x, f.y - g.p.y)); f.hp = 0; f.alive = false; } }
        if (e.type === 'hitdone') gone++;
      }
    }
    return { cars, gone, near: Math.round(near), tag: !!(g.st.items.mooringtag && g.st.flags.mob_seen && g.st.clues.hit_order) };
  };
  const warned = heatRun({ w_board: 'answered' }), hired = heatRun({ w_board: 'answered', w_cfo: 'missed' }), sunk = heatRun({ w_board: 'answered', w_cfo: 'missed' }, { saltship_boss: true });
  check('THE HEAT: one call is a warning, two send the black car (squad lands 64+ away, leaves the tag), none after the ship',
    !warned.cars && hired.cars >= 1 && hired.gone >= 1 && hired.tag && hired.near > 64 && !sunk.cars,
    'one call ' + warned.cars + ' cars; two calls ' + hired.cars + ' cars, ' + hired.gone + ' beaten, nearest ' + hired.near + ', tag ' + hired.tag + '; after the ship ' + sunk.cars);
  // mourning: nobody dies before the third call; then Benny, the Night Nurse four minutes after him, Old Wren after the ship
  const deathRun = (n, flags) => {
    const g = G.newGame(9, { map: 'avalon', at: 'saltlaunch', st: { maxHp: 99, flags: Object.assign({ day: true }, flags) } }); g.st.calls = {};
    for (let i = 0; i < n; i++) g.st.calls['w_' + i] = 'answered';
    g.hitNext = 1e9; const order = [];
    for (let k = 0; k < 60 * 300; k++) { g.p.hp = 99; G.step(g, null); for (const e of g.events) if (e.type === 'death') order.push(e.flag.slice(5) + '@' + Math.round(g.t)); }
    return order.join(' ');
  };
  const dTwo = deathRun(2, { mob_seen: true }), dThree = deathRun(3, { mob_seen: true }), dFive = deathRun(5, { mob_seen: true }), dShip = deathRun(0, { saltship_boss: true });
  const at = (s, who) => { const m = new RegExp(who + '@(\\d+)').exec(s); return m ? +m[1] : -1; };
  check('MOURNING: nobody dies before the third call; then Benny, the Night Nurse 4+ minutes later, Old Wren after the ship',
    !dTwo && /^benny@\d+$/.test(dThree) && at(dFive, 'benny') >= 0 && at(dFive, 'nurse') - at(dFive, 'benny') >= 240 && /^wren@\d+$/.test(dShip),
    'two calls [' + dTwo + '] three [' + dThree + '] five [' + dFive + '] ship [' + dShip + ']');
  // the three cases (cases2.js): no shortcuts. The winding house only from the balcony (by skiff), the old front door
  // only with the lock drained, the camera mounts only up the gantry ladder, No. 9's door only up a fire escape
  {
    const { reach } = require('./zreach.js'), can = (m, sp, x, y, z) => { const S = D.maps[m].objs.find(o => o.k === 'spawn' && o.id === sp); return reach(m, S.x, S.y, S.z).at(x, y, z); };
    const r = { roofFromRoad: can('floodline', 'fromquiet', 44, 9, 28), roofWhenFull: can('floodline_high', 'fill', 44, 9, 28), roofFromBalcony: can('floodline_high', 'balcony', 44, 9, 28),
      doorDrained: can('floodline_low', 'drain', 26, 9, 0), downFromRoof: can('floodline_high', 'balcony', 43, 11, 28),
      camEast: can('fxstudio', 'door', 34, 25, 16), hale: can('nightblock', 'fromcity', 28, 9, 24) };
    check('THE CASES: the balcony only by skiff, the old door only drained, the mounts up the gantry, No. 9 up a fire escape',
      !r.roofFromRoad && !r.roofWhenFull && r.roofFromBalcony && r.downFromRoof && r.doorDrained && r.camEast && r.hale, JSON.stringify(r));
  }
}

if (STATS) {
  console.log('\nruns (decent):', runsD.map(r => Math.round(r.t) + 's/' + r.downs).join(' '));
  console.log('runs (sloppy):', runsS.map(r => Math.round(r.t) + 's/' + r.downs + (r.done ? '' : '!')).join(' '));
}
const fails = results.filter(r => !r.ok).length;
console.log('\n' + (fails ? fails + ' FAIL' : 'ALL PASS') + ' (' + results.length + ' checks)');
process.exitCode = fails ? 1 : 0;
