// THE RABBIT HOLE: follow the gold arrow and nothing else. Walk to where it points, USE it, fight it, push it, flash it,
// and see whether every level's task gets done. (It teleports instead of walking, so it tests where the arrow sends you,
// not the walking.) Used by sim.js. On its own: node tools/arrowwalk.js [level id] (a level id prints every step).
'use strict';
if (!globalThis.Game) {
  const path = require('path'), js = path.join(__dirname, '..', 'js').split(path.sep).join('/') + '/';   // (the same files sim.js loads, in the same order)
  eval(require('fs').readFileSync(path.join(__dirname, 'sim.js'), 'utf8').split('\n').filter(l => /^require\(/.test(l)).join('\n').replace(/\.\.\/js\//g, js));
}
const C = globalThis.CONFIG, D = globalThis.DATA, G = globalThis.Game, B = globalThis.Bots, T = C.T, P = C.player;
const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];

// where you can walk from where you stand: tiles and layers (0 ground or stairs, 1 a roof or deck), steps of STEP or less,
// stairs end to end (the arrow's own field is in game.js; this is kept apart on purpose, so the test does not just agree with it)
function reachable(g) {
  const w = g.w, h = g.h, N = w * h, E = g.mc.elev, Z = !!E.any, seen = new Uint8Array(2 * N), q = [];
  const z = (i, L, dx, dy) => { if (L) { const zh = E.zhi[i]; return zh === zh ? zh : null; } if (E.ramp[i] >= 0 && !g.pblock[i]) { const x = i % w, y = (i - x) / w; return G.rampZ(E.ramps[E.ramp[i]], (x + 0.5 + dx * 0.5) * T, (y + 0.5 + dy * 0.5) * T); } if (g.block[i] || g.pblock[i]) return null; return E.zb[i]; };
  const pi = G.tileOf(g, g.p.x, g.p.y); if (pi < 0) return seen;
  for (let L = 0; L < (Z ? 2 : 1); L++) { const zz = z(pi, L, 0, 0); if (zz !== null && Math.abs(zz - (g.p.el || 0)) <= G.STEP + 1) { seen[pi + L * N] = 1; q.push(pi + L * N); } }
  if (!q.length) { seen[pi] = 1; q.push(pi); }
  while (q.length) {
    const n = q.pop(), L = n >= N ? 1 : 0, i = n - L * N, x = i % w, y = (i - x) / w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const za = z(i, L, dx, dy); if (za === null) continue; const j = yy * w + xx;
      for (let L2 = 0; L2 < (Z ? 2 : 1); L2++) { const m = j + L2 * N; if (seen[m]) continue; const zb = z(j, L2, -dx, -dy); if (zb !== null && Math.abs(zb - za) <= G.STEP) { seen[m] = 1; q.push(m); } }
    }
  }
  return seen;
}
function walker(g, qid, maxIt, verbose) {
  const b = B.make('decent', 3), hist = [];
  const useful = c => c.do && (c.do.set || c.do.give || c.do.clue || c.do.to || c.do.take || c.do.travel || c.do.buy || c.do.buy2 || c.do.ui);
  const flush = () => { for (let k = 0; k < 40 && g.ui.length; k++) { const u = g.ui.shift(); if (u.type === 'talk' && u.choices) { const c = u.choices.find(c => useful(c) && !(c.do.buy && g.st.coins < 999)) || u.choices.find(useful); if (c) { G.choose(g, c); continue; } } if (u.type === 'ui' && u.ui === 'forum') { for (const t of G.threads(g)) { G.readThread(g, t.id); if (t.op.clue) G.takeClue(g, t.id, t.op.clue); for (const p of G.posts(g, t)) if (p.clue) G.takeClue(g, t.id, p.clue); } continue; } B.ui(g, b, u); } };
  const run = (cmd, n) => { for (let k = 0; k < n; k++) { G.step(g, Object.assign({ mx: 0, my: 0, atk: false, held: false, roll: false, item: false, act: false }, cmd || {})); flush(); if (g.p.down) G.revive(g, true); } };
  const place = (x, y, el) => { g.p.x = x; g.p.y = y; g.p.el = el; g.p.safeX = x; g.p.safeY = y; g.p.kvx = g.p.kvy = 0; };
  // a free tile next to a thing, at its height
  const near = o => {
    if (o.k === 'zone') { const x = (o.x0 + o.x1) / 2, y = (o.y0 + o.y1) / 2; return [[x, y, G.zPlace(g, x, y)]]; }
    if (o.k === 'exit' && o.d.walk && o.tiles) { const i = o.tiles[0]; return [[(i % g.w + 0.5) * T, ((i / g.w | 0) + 0.5) * T, o.el || 0]]; }
    const hw = (o.w || (o.r || 3) * 2) / 2, hh = (o.h || (o.r || 3) * 2) / 2, spots = [];
    for (let ty = Math.floor((o.y - hh) / T) - 2; ty <= Math.floor((o.y + hh) / T) + 2; ty++) for (let tx = Math.floor((o.x - hw) / T) - 2; tx <= Math.floor((o.x + hw) / T) + 2; tx++) {
      if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) continue; const i = ty * g.w + tx, E0 = g.mc.elev; if (g.pblock[i] || (g.block[i] && E0.ramp[i] < 0 && !(E0.zhi[i] === E0.zhi[i]))) continue;
      const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T, E = g.mc.elev, zs = [];   // (stand on the floor that is really there: the ground, the stairs, or a deck)
      if (E.ramp[i] >= 0) zs.push(G.rampZ(E.ramps[E.ramp[i]], cx, cy)); else { if (!g.block[i]) zs.push(E.zb[i]); if (E.zhi[i] === E.zhi[i]) zs.push(E.zhi[i]); }
      let z = null; for (const zz of zs) if (Math.abs(zz - (o.el || 0)) <= 8 && (z === null || Math.abs(zz - (o.el || 0)) < Math.abs(z - (o.el || 0)))) z = zz; if (z === null) continue;
      const bx = Math.max(o.x - hw, Math.min(o.x + hw, cx)), by = Math.max(o.y - hh, Math.min(o.y + hh, cy)), d = Math.hypot(bx - cx, by - cy);
      if (d < P.actR - 2) spots.push([cx, cy, z, d]);
    }
    spots.sort((a, b) => a[3] - b[3]); return spots.length ? spots : null;
  };
  let last = '', same = 0, blind = 0, walls = 0;
  for (let it = 0; it < maxIt; it++) {
    for (let k = 0; k < 400 && g.suspect && g.suspect.quest; k++) { const S = g.suspect; place(S.x - 84, S.y, g.p.el); run(null, 30); }   // (somebody to follow: well back, until they arrive)
    const j = G.journal(g).find(q => q.id === qid); if (!j) return { done: false, why: 'task not open', hist };
    if (j.done) return { done: true, it, blind, walls, hist };
    const ob = G.objective(g, qid); if (!ob) return { done: false, why: 'no arrow at step ' + j.cur, hist };
    const o = ob.obj, tag = g.mapId + ':' + (o.id || o.type || o.k) + '#' + j.cur; hist.push(tag);
    if (verbose) console.log('   ', tag, ob.why.length ? JSON.stringify(ob.why.map(w => Object.keys(w).filter(k => w[k] && typeof w[k] !== 'object').join('+'))) : '');
    if (tag === last) { if (++same > 5) return { done: false, why: 'stuck at ' + tag, step: j.cur, hist }; } else { last = tag; same = 0; }
    const wl = G.walkLeg(g, o); if (wl === null) { blind++; if (verbose) console.log('      (blind: no walk known to it from ' + Math.round(g.p.x / T) + ',' + Math.round(g.p.y / T) + ' el ' + Math.round(g.p.el || 0) + ')'); }
    const fromX = g.p.x, fromY = g.p.y, all = near(o), RS = reachable(g), N = g.w * g.h;
    const ok = all && all.filter(sp => { const i = G.tileOf(g, sp[0], sp[1]); return i >= 0 && (RS[i] || RS[i + N]); });
    if (all && !(ok && ok.length)) { walls++; if (verbose) console.log('      (can not walk to ' + tag + ' from ' + Math.round(g.p.x / T) + ',' + Math.round(g.p.y / T) + ' el ' + Math.round(g.p.el || 0) + ')'); }
    const spots = ok && ok.length ? ok : all; if (!spots) return { done: false, why: 'no spot by ' + tag, hist };
    let at = spots[0]; for (const sp of spots.slice(0, 12)) { place(sp[0], sp[1], sp[2]); G.faceTo(g.p, o.x - g.p.x, o.y - g.p.y); if (G.target(g) === o) { at = sp; break; } }   // (where USE picks this thing and not the plaque beside it)
    place(at[0], at[1], at[2]); G.faceTo(g.p, o.x - g.p.x, o.y - g.p.y); run(null, 2);
    if (o.k === 'foe') { G.killFoe(g, o); run(null, 30); continue; }
    if (o.k === 'sensor') { g.p.cam = 3; G.faceTo(g.p, o.x - g.p.x, o.y - g.p.y); run({ item: true }, 1); run(null, 10); continue; }
    if (o.k === 'push') {   // a block: in line with its plate, push it all the way there; anything else, shove it out of the way
      const pl = g.objs.filter(x => x.k === 'plate' && !x.on && (x.tx === o.tx || x.ty === o.ty)).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      const dirs = pl ? [[Math.sign(pl.tx - o.tx), Math.sign(pl.ty - o.ty)]] : [[Math.sign(o.x - fromX) || 1, 0], [0, Math.sign(o.y - fromY) || 1], [1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of dirs) {
        let moved = false;
        for (let n = 0; n < 6 && !(pl && pl.on); n++) {
          const tx = o.tx, ty = o.ty, i = (ty - dy) * g.w + (tx - dx); if (i < 0 || g.block[i] || g.pblock[i]) break;
          place((tx - dx + 0.5) * T, (ty - dy + 0.5) * T, g.p.el); run({ mx: dx, my: dy }, 36); run(null, 16);
          if (o.tx === tx && o.ty === ty) break; moved = true; if (!pl) break;
        }
        if (moved) break;
      }
      continue;
    }
    if (o.k === 'zone' || (o.k === 'exit' && o.d.walk)) { run(null, 10); continue; }
    G.faceTo(g.p, o.x - g.p.x, o.y - g.p.y); run({ act: true }, 1); run(null, 40);
  }
  return { done: false, why: 'too long', hist };
}
// every level with a task: start from the level's kit, track its task, follow the arrow
function all(only, verbose) {
  const out = [];
  for (const L of D.levels) {
    if (only && L.id !== only) continue;
    const q = D.quests.find(q => q.steps.some(s => s.done && arr(s.done.flag).some(f => f === L.id + '_in' || f === L.id + '_boss')));
    if (!q) { out.push({ id: L.id, ran: false, why: 'no task' }); continue; }
    const g = G.newGame(11, { map: L.kit.map, at: L.kit.at, st: JSON.parse(JSON.stringify(L.kit.st)) });
    g.st.track = q.id; g.st.coins = Math.max(g.st.coins || 0, 999); g.st.maxHp = Math.max(g.st.maxHp || 6, 30); g.p.hp = g.st.maxHp;
    if (!G.journal(g).find(x => x.id === q.id)) { const rq = q.req; for (const c of arr(rq && rq.any ? rq.any[0] : rq)) for (const f of arr(c && c.flag)) g.st.flags[f] = true; }
    if (!G.journal(g).find(x => x.id === q.id)) { out.push({ id: L.id, ran: false, why: 'task not open from the kit' }); continue; }
    const r = walker(g, q.id, 150, verbose);
    out.push({ id: L.id, ran: true, done: r.done, it: r.it, blind: r.blind, walls: r.walls, why: r.why });
  }
  return out;
}
// the odd jobs (capers.js): from the street with a camera and a set of lockpicks, each one done by following the arrow
const JOBS = ['flat9', 'locksmith', 'numbers', 'shredder', 'stakeout', 'courier', 'forger', 'thinwall', 'nightshift', 'lockers', 'pawn', 'socket'];
function jobs(only, verbose) {
  const out = [];
  for (const id of JOBS) {
    if (only && id !== only) continue;
    const g = G.newGame(21, { map: 'avalon', at: 'home', st: { items: { bat: true, flashlight: true, hat: true, camera: true, lockpicks: true }, flags: { day: true, capers_known: true }, coins: 60, maxHp: 12 } });
    g.st.track = id; const r = walker(g, id, 90, verbose);
    out.push({ id, ran: true, done: r.done, it: r.it, walls: r.walls, why: r.why });
  }
  return out;
}
// the middle and late stories (endgame.js): each from the street outside Elm Arms, with what that part of the game would have
const STORY = { misspelt: { eg_spell_read: true }, backs: { eg_backs_read: true }, lantern: {}, widens: { hum_solved: true }, hourguest: { hum_solved: true, near_eg_grey: true }, bottom: { hum_solved: true, $items: { eg_appt: true } },
  spike: { hum_lead: true, bal_spike_read: true }, ward: { hum_lead: true, bal_case1: true }, eighteen: { hum_lead: true, bal_case1: true, bal_case2: true }, emergency: { hum_lead: true, bal_case1: true, bal_case2: true, bal_case3: true, bal_hearing: true },
  notai: { hum_lead: true, bal_case1: true, bal_case2: true, bal_case3: true, bal_case4: true }, floodfutures: { hum_lead: true, near_bal_ebb: true },
  sprayday: { hum_lead: true, spr_thread_read: true }, skysold: { hum_lead: true, spr_case1: true }, rain: { hum_lead: true, near_spr_dowling: true }, skywriting: { hum_lead: true, near_spr_pip: true }, lastmile: { hum_lead: true, spr_case1: true }, acidrain: { hum_lead: true, acd_thread_read: true },
  flyover: { hum_lead: true, seen_remainder: true }, standup: { hum_lead: true, met_rem_standup: true }, hush: { hum_lead: true, rem_swept: true, met_rem_juno2: true }, letters: { hum_lead: true, rem_swept: true, hu_briefed: true, hu_letters: true },
  transferred: { hum_lead: true, rem_swept: true, hu_freed: true, met_rem_juno2: true, hu_briefed: true, hu_rennie: true, $items: { hushpass: true } },
  wanted: { dana_aired: true }, rollcall: { dana_aired: true, bl_pruitt: true, $items: { pruittkey: true } }, glassstair: { dana_aired: true, bl_pruitt: true, bl_proxy: true, $items: { pruittkey: true } },
  baited: { rung_city: true, sudz_open: true, $clues: { bl_listoflists: true, dana_memo: true } }, mittens: { rung_city: true, $clues: { bait_mittens: true } },
  sleeper: { rung_city: true, know_sleeper: true, in_dana: true, $clues: { dana_tape: true, dana_memo: true } }, offer: { rung_city: true, rung_agency: true, rung_scales: true, $clues: { bait_console: true } },
  mattress: { an_mattress_read: true, $clues: { dead_air: true } }, hatman: { an_hat_read: true, $clues: { dana_wall: true } }, thursday: { dana_aired: true, an_tt_read: true, $clues: { dana_tape: true } },
  npcs: { an_npc_read: true, $clues: { severance_slip: true } }, twins: { an_twins_read: true, $items: { drink: 1 } }, glowies: { rung_city: true, an_glow_read: true, $clues: { bait_console: true } },
  between: { an_between_read: true, sudz_open: true, $clues: { edit_log: true } },
  mirror: { mr_read: true }, lastbus: { westend_in: true }, removals: { we_south_in: true }, samethursday: { we_estate_in: true }, headcount: { we_market_in: true }, highscore: { ar_in: true }, edgeofmain: { mr_edge_read: true, $clues: { mr_budget: true } }, deadnet: { know_puppets: true, $clues: { bait_console: true, rem_letters: true } } };
const EARLY = ['wanted', 'rollcall', 'glassstair', 'lastbus', 'highscore', 'removals', 'samethursday', 'headcount'];   // (blueline.js: the chapters before the reveal start without it; everything else in STORY comes after it)
function story(only, verbose) {
  const out = [];
  for (const [id, fl] of Object.entries(STORY)) {
    if (only && id !== only) continue;
    const flags = Object.assign({ day: true, rescued: true }, EARLY.includes(id) ? {} : { rept_revealed: true }, fl), items = Object.assign({ bat: true, flashlight: true, hat: true, camera: true, lockpicks: true }, fl.$items || {}); delete flags.$items; delete flags.$clues;
    const g = G.newGame(21, { map: 'avalon', at: 'home', st: { items, flags, coins: 60, maxHp: 14, clues: Object.assign({}, fl.$clues || {}) } });
    g.st.track = id; const r = walker(g, id, 140, verbose);
    out.push({ id, ran: true, done: r.done, it: r.it, walls: r.walls, why: r.why });
  }
  return out;
}
module.exports = { walker, all, jobs, story, reachable, JOBS, STORY };
if (require.main === module && process.argv[2] === 'story') {
  const rs = story(process.argv[3], !!process.argv[3]);
  for (const r of rs) console.log(r.id + '  ' + (r.done ? 'DONE in ' + r.it + (r.walls ? ', ' + r.walls + ' times it pointed where you could not walk' : '') : 'FAIL ' + r.why));
  console.log(rs.filter(r => r.done).length + '/' + rs.length + ' middle and late stories done by following the arrow');
} else if (require.main === module && process.argv[2] === 'jobs') {
  const rs = jobs(process.argv[3], !!process.argv[3]);
  for (const r of rs) console.log(r.id + '  ' + (r.done ? 'DONE in ' + r.it + (r.walls ? ', ' + r.walls + ' times it pointed where you could not walk' : '') : 'FAIL ' + r.why));
  console.log(rs.filter(r => r.done).length + '/' + rs.length + ' odd jobs done by following the arrow');
} else if (require.main === module) {
  const rs = all(process.argv[2], !!process.argv[2]);
  for (const r of rs) console.log(r.id + '  ' + (!r.ran ? '(' + r.why + ')' : r.done ? 'DONE in ' + r.it + (r.walls ? ', ' + r.walls + ' times it pointed where you could not walk' : '') : 'FAIL ' + r.why));
  const ran = rs.filter(r => r.ran), done = ran.filter(r => r.done);
  console.log(done.length + '/' + ran.length + ' level tasks done by following the arrow; ' + done.filter(r => !r.walls).length + ' of them without it ever pointing where you could not walk');
}
