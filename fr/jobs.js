// Jobs: things people ask you to do at seven minutes past two. A job is somebody, a few steps, and something at the end of it.
//   RH.job('milk', { n: 'The milkman', area: 'city', who: ['teddy', 'MILKMAN', 1], at: [x, y, z, face], ask: [['MILKMAN', '…'], ['YOU', '…']], yes: 'All right', no: 'Not now',
//     steps: [{ t: 'Follow the float.', at: [x, y, z], r: 2, label: 'LOOK IN IT', area: 'city', setup(W, J), tick(dt, W, J), act: async (W, J) => {}, auto: 1 }],
//     pay: 6, end: async (W, J) => {}, after: ['line', 'line'], need: (S) => bool })
// area is an area's id ('city', 'sewer', 'home') or the key of a set ('egypt', 'desert'): any place made from that set will do.
// A step with `at` puts the rabbit there. With auto it's done when you arrive, with act it wants a press. Without either, call J.next() yourself.
(() => {
const JOBS = RH.JOBS = {}, S = () => RH.S, st = () => (S().jobs ||= {}), here = (W, a) => !a || W.id === a || W.def.set === a;
RH.job = (id, d) => { JOBS[id] = { id, ...d }; };
const J = (id) => { const d = JOBS[id], s = st()[id]; return { id, d, s, get i() { return s.i; }, step: d.steps[s.i], data: s.d ||= {}, next: () => next(id), fail: (why) => fail(id, why) }; };
const live = (id) => st()[id] && st()[id].i >= 0 && st()[id].i < JOBS[id].steps.length;
const active = () => { const k = S().job; return k && JOBS[k] && live(k) ? k : null; };
const BUSY = {};
// a step's words can depend on how it's going
const tx = (id, i) => { const t = JOBS[id].steps[i].t; return typeof t === 'function' ? t(S(), J(id)) : t; };
const again = () => { for (const k in JOBS) if (live(k)) into(RH.W, k); };
const start = (id) => { st()[id] = { i: 0, d: {} }; S().job = id; RH.audio.fx('theory'); RH.ui.place(JOBS[id].n, tx(id, 0)); RH.save(); into(RH.W, id); };
const next = async (id) => { const d = JOBS[id], s = st()[id]; if (!s || s.i < 0 || BUSY[id]) return; clean(RH.W); s.i++; if (s.i >= d.steps.length) { s.i = -1; S().job = Object.keys(JOBS).find(live) || null; S().f.jobs = (S().f.jobs || 0) + 1; if (d.end) { const f = () => d.end(RH.W, { id, d, s, data: s.d }); if (RH.locked) { await f(); RH.ui.say(null); } else await RH.scene(f); } if (d.pay) RH.coins(d.pay); RH.audio.fx('truth'); RH.ui.place(d.n, d.done || 'C’est fait. Personne ne te croira.'); delete s.d; } else { RH.audio.fx('tap'); RH.ui.toast(tx(id, s.i), 3.4); } again(); RH.save(); };
const fail = (id, why) => { const s = st()[id]; if (!s) return; clean(RH.W); s.i = 0; s.d = {}; RH.ui.toast(why || 'Ça n’a pas marché. Recommence.', 3.4); again(); RH.save(); };
const clean = (W) => { for (const q of W.jobOff || []) q(); W.jobOff = []; };
// put whatever this step needs into the place you're in
const into = (W, id) => { const j = J(id), q = j.step; if (!q || !here(W, q.area || j.d.area)) return; const off = W.jobOff ||= []; if (q.at) { const [x, y, z] = q.at, r = q.r || 2; if (q.act) { let on = 1; const door = W.door({ x, y, z, r, label: q.label || 'JETER UN ŒIL', when: () => on, fn: () => RH.scene(async () => { on = 0; const s = st()[id]; BUSY[id] = 1; let ok; try { ok = await q.act(W, j); } finally { BUSY[id] = 0; } if (ok === false) { on = 1; return; } await next(id); }) }); off.push(() => { on = 0; W.doors = W.doors.filter(p => p !== door); }); } else if (q.auto) { let done = 0; const f = () => { const m = RH.me; if (!done && !RH.busy() && Math.hypot(m.x - x, m.z - z) < r && Math.abs(m.y - y) < 2.4) { done = 1; next(id); } }; W.tick(f); off.push(() => { W.ticks = W.ticks.filter(p => p !== f); }); } } if (q.setup) q.setup(W, j); if (q.tick) { const f = (dt, t) => { if (!RH.busy()) q.tick(dt, W, j, t); }; W.tick(f); off.push(() => { W.ticks = W.ticks.filter(p => p !== f); }); } };
RH.jobs = {
  drop: (id) => { clean(RH.W); delete st()[id]; if (S().job === id) S().job = null; again(); }, start, next, fail, active, live, done: (id) => st()[id] && st()[id].i === -1, clean: (W, f) => { (W.jobOff ||= []).push(f); },
  // called when anywhere is built
  into(W) {
    W.jobOff = []; for (const id in JOBS) if (!JOBS[id].town || !W.towns || (W.towns[JOBS[id].town] || {}).st === 2) this.put(W, id, JOBS[id]);
  },
  // the people with something to ask in one of the districts only turn up when it does: { area: 'city', town: 'west' }
  town(W, t) { const n = W.npcs.length; for (const id in JOBS) if (JOBS[id].town === t) this.put(W, id, { ...JOBS[id], live: 1 }); for (let i = n; i < W.npcs.length; i++) W.npcs[i].tw = t; if (Object.keys(JOBS).some(id => JOBS[id].town === t && live(id))) { clean(W); again(); } },
  put(W, id, d) { {
      if (d.who && here(W, d.area)) { const [c, name, i] = d.who, [x, y, z, f] = d.at; let k = 0; W.npc(c, x, y, z, f || 0, { i, name, ...(d.npc || {}), fresh: () => !st()[id] && (!d.need || RH.admin.on || d.need(S())), talk: async (W2, S2, n) => { if (d.need && !RH.admin.on && !st()[id] && !d.need(S())) return RH.chat([[name, d.not || 'Pas maintenant, mon chou.']]); if (!st()[id]) { await RH.chat(d.ask); const q = await RH.ui.ask(name, d.q || 'Tu veux bien ?', [d.yes || 'D’accord', d.no || 'Pas maintenant']); if (q === 0) { if (d.go) await d.go(W2, n); start(id); } return; } if (live(id)) { if (S().job !== id) { S().job = id; RH.save(); } const h = d.steps[st()[id].i].hint || tx(id, st()[id].i); return RH.chat([[name, h]]); } const a = d.after || ['Merci pour l’autre fois.']; return RH.chat([[name, a[k++ % a.length]]]); } }); }
      if (live(id) && !d.live) into(W, id);
    }
  },
  goal(W) { const k = active(); if (!k) return null; const q = J(k).step; if (!q) return null; if (!here(W, q.area || JOBS[k].area)) return null; const p = q.goal ? q.goal(W, J(k)) : q.at; return p ? { x: p[0], y: p[1], z: p[2], quiet: 1 } : null; },
  task(W) { const k = active(); if (!k) return ''; const q = J(k).step; return here(W, q.area || JOBS[k].area) ? (typeof q.t === 'function' ? q.t(J(k)) : q.t) : ''; },
  list: () => Object.keys(JOBS).filter(k => st()[k]).map(k => ({ id: k, n: JOBS[k].n, done: st()[k].i === -1, t: st()[k].i >= 0 ? JOBS[k].steps[st()[k].i].t : JOBS[k].done || 'C’est fait.', on: S().job === k }))
};
})();
