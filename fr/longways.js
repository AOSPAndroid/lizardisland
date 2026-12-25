// The long way round. Twenty of the old jobs go on a bit further than they did: to another map, and another, and home.
//   RH.LW.longer(id, { steps: [...], end, done, after, pay })     what used to be the end happens in the middle, and these come after it
//   Every step's an ordinary one from jobs.js. The kinds below make them: ride, prints, still, carry, lead, tail, pick, order, pump, knock, say.
//   way: { city: [x, y, z] } says where to point when you're somewhere else. Without it, it's the street door, or the way out.
//   RH.LW.home(id, job, f)     something that's in your room from then on.   RH.LW.stays(area, job, f)     and anywhere else
// What you ride in and the new places are in longrides.js. The missions are in longways2.js and longways3.js.
(() => {
const T = THREE, G = RH.gfx, RI = RH.IN, { clamp, damp, lerp, ang } = RH, { tell, toast } = RI, PI = Math.PI, hyp = Math.hypot, me = RH.me, S = () => RH.S, F = () => RH.S.f, PV = .14, Y = 0xf2c230;
const fx = (n) => RH.audio.fx(n), looking = () => RH.belief > .5, pace = () => hyp(me.vx || 0, me.vz || 0), dist = (x, z) => hyp(me.x - x, me.z - z), LW = RH.LW = {};
const off = (W, f) => RH.jobs.clean(W, f), fine = (W, x, y, z) => W.ground(x, y + .6, z), last = async (o, W, J, n) => { if (o.last) await (typeof o.last === 'function' ? o.last(W, J, n) : tell(o.last)); await J.next(); };

// jobs.js makes a new J every time it's asked for the words. This is the one the step's really using
const now = {}, on = (J) => J && now[J.id] && now[J.id].i === J.i && now[J.id].J || J, start = (W, J) => { now[J.id] = { i: J.i, J }; return kit(W); };

// ================= for as long as a step lasts
const kit = LW.kit = (W) => {
  const k = {
    tick(f) { W.tick(f); off(W, () => { W.ticks = W.ticks.filter(q => q !== f); }); return f; },
    door(o) { const d = W.door(o); off(W, () => { W.doors = W.doors.filter(q => q !== d); }); return d; },
    part(f, x = 0, y = 0, z = 0, r = 0, mat) { const m = W.part(f, mat); m.position.set(x, y, z); m.rotation.y = r; off(W, () => { W.root.remove(m); if (m.geometry) m.geometry.dispose(); }); return m; },
    light(o) { const l = W.light(o); off(W, () => { l.off = true; }); return l; },
    // somebody. k: what they're doing, v: how fast
    body(who, x, y, z, f = 0, pose = 'idle', o = {}) { const J = typeof who === 'string' ? RH.cast[who](o.i) : who; J.root.position.set(x, y, z); J.root.rotation.y = f; W.root.add(J.root); const q = { J, x, y, z, f, k: pose, v: 0, h: o.h, on: 1 }; k.tick((dt, t) => { J.root.visible = !!q.on; if (!q.on) return; J.root.position.set(q.x, q.y, q.z); J.root.rotation.y = q.f; RH.pose(J, { k: q.k, v: q.v, h: q.h, sitH: q.h }, t, dt); }); off(W, () => W.root.remove(J.root)); return q; },
    npc(who, name, x, y, z, f, talk, o = {}) { const n = W.npc(who, x, y, z, f, { name, talk: talk ? () => tell(talk) : null, stay: 1, ...o }); off(W, () => { W.root.remove(n.J.root); W.npcs = W.npcs.filter(q => q !== n); }); return n; },
    // feet. You'd never see them if you weren't looking
    prints(pts, y, o = {}) {
      const c = o.c || 0x7af8e8, m = k.part(b => { let s = 0; for (let i = 1; i < pts.length; i++) { const [a, q] = pts[i - 1], [d, e] = pts[i], l = hyp(d - a, e - q), n = Math.max(1, Math.round(l / .72)), r = Math.atan2(d - a, e - q); for (let j = 0; j < n; j++) { const u = j / n, w = s++ % 2 ? .15 : -.15, X = lerp(a, d, u) + Math.cos(r) * w, Z = lerp(q, e, u) - Math.sin(r) * w; b.push(X, fine(W, X, pts[i][2] ?? y, Z) + .035, Z, r); b.blob(0, 0, -.03, .15, .02, .3, c, { e: .9, u: 7, v: 3, emi: 1.5 }); for (let t = 0; t < 4; t++) b.blob(-.05 + t * .034, 0, .15, .032, .02, .045, c, { e: 1, u: 4, v: 3, emi: 1.5 }); b.pop(); } } }, 0, 0, 0, 0, G.matVeil);
      k.tick(() => { m.visible = RH.belief > .03; }); return m;
    },
    ring(x, y, z, r = 1.3, c = Y) { return k.part(b => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.blob(Math.sin(a) * r, .05, Math.cos(a) * r, .1, .05, .1, c, { e: 1, emi: .9, u: 6, v: 3 }); } }, x, y, z); }
  }; return k;
};

// ================= the kinds of thing there is to do
// go somewhere and say something, or have something said
LW.say = (area, at, label, t, lines, o = {}) => ({ area, at, r: 1.9, label, t, act: async (W, J) => { if (typeof lines === 'function') return lines(W, J); if (lines) await tell(lines); if (o.fn) await o.fn(W, J); }, ...o, setup: (W, J) => { if (o.set) o.set(W, J, kit(W)); } });
// walk where they walked. path: [[x, z, y?], ...]
LW.prints = (o) => ({ ...o, at: undefined, goal: (W, J0) => { const J = on(J0), p = o.path, i = Math.min(J.fi || 0, p.length - 1); return (J.ft || 0) > 9 || !J.fl ? [p[i][0], p[i][2] ?? o.y, p[i][1]] : null; }, setup(W, J) {
  const k = start(W, J), p = o.path; J.fi = 0; J.fl = 0; J.ft = 0; k.prints(p, o.y, o); if (o.set) o.set(W, J, k);
  k.tick((dt) => { if (RH.busy() || J.fo) return; J.ft += dt; if (looking() && dist(p[J.fi][0], p[J.fi][1]) < 9) J.fl = 1; let n = J.fi; while (n < p.length && J.fl && dist(p[n][0], p[n][1]) < 2.6 && Math.abs(me.y - (p[n][2] ?? o.y)) < 2.4) n++; if (n > J.fi) { J.fi = n; J.ft = 0; const s = o.on && o.on[n - 1]; if (s) toast(s, 3); if (n >= p.length) { J.fo = 1; if (o.last) RH.scene(() => last(o, W, J)); else J.next(); } } });
} });
// don't move. It's harder than it sounds
LW.still = (o) => ({ ...o, t: (J0) => { const J = on(J0); return J.on ? `${o.t2 || 'Ne bouge plus.'} ${Math.min(99, Math.floor((J.u || 0) / o.secs * 100))}%` : o.t; }, at: undefined, goal: () => o.at, setup(W, J) {
  const k = start(W, J), [x, y, z] = o.at; J.u = 0; J.k = 0; k.ring(x, y, z, o.r || 1.3, o.c); if (o.set) o.set(W, J, k);
  k.tick((dt, t) => { if (RH.busy() || J.fo) return; const h = dist(x, z) < (o.r || 1.3) && Math.abs(me.y - y) < 1.6, s = h && pace() < .5; if (J.on && !s && J.u > .8) { J.u = Math.max(0, J.u - o.secs * .3); fx('locked'); if (o.moved) toast(o.moved, 2.4); } J.on = s; if (!s) return; J.u += dt; const b = o.beats && o.beats[J.k]; if (b && J.u > b[0]) { J.k++; if (b[2]) fx(b[2]); toast(b[1], 3.2); } if (o.during) o.during(dt, t, J, W); if (J.u >= o.secs) { J.fo = 1; J.on = 0; RH.scene(() => last(o, W, J)); } });
} });
// it's in your hands, and it's full. Run and you'll have it over
LW.carry = (o) => ({ r: 1.8, ...o, t: (J) => `${typeof o.t === 'function' ? o.t(J) : o.t}${J.data.sp ? ` ${o.oops || 'Renversé'} : ${J.data.sp} sur 3.` : ''}`, setup(W, J) {
  const k = start(W, J), m = k.part(o.mesh, 0, 0, 0), from = { x: me.x, y: me.y, z: me.z, face: me.face }; let bad = 0, cool = 0; J.data.sp ||= 0; if (o.set) o.set(W, J, k);
  k.tick((dt, t) => { const v = pace(), w = clamp((v - 2.6) / 2.6, 0, 1); m.visible = !me.swim && !me.bike; m.position.set(me.x + Math.sin(me.face) * .44, me.y + (o.up || .95) + Math.sin(t * 7) * .012 * v, me.z + Math.cos(me.face) * .44); m.rotation.set(Math.sin(t * 11) * .16 * w, me.face, Math.cos(t * 9) * .16 * w); if (RH.busy()) return; cool -= dt; bad = v > (o.fast || 4) || me.air > .25 ? bad + dt : Math.max(0, bad - dt * 2);
    if (bad > .5 && cool < 0) { bad = 0; cool = 2.2; J.data.sp++; fx('splash'); me.addOb(2); if (J.data.sp > 3) { J.data.sp = 0; toast(o.lost || 'Il n’en reste plus. Tu retournes en chercher.', 3.2); RH.scene(async () => { await RH.lids(0, 260); me.place(from); if (RH.cut) RH.cut(); await RH.lids(1, 300); }); } else toast(o.spill[(J.data.sp - 1) % o.spill.length], 2.6); } });
} });
// they come with you, the way you went. Get too far in front and they stop and look at something
LW.lead = (o) => ({ ...o, at: undefined, goal: (W, J0) => { const n = on(J0).n; return n && dist(n.x, n.z) > 14 ? [n.x, n.y, n.z] : o.to; }, setup(W, J) {
  const k = start(W, J), [x, y, z] = o.from, n = k.npc(o.who, o.name, x, y, z, o.face || 0, o.talk, { i: o.i }), crumbs = []; let li = 0, far = 0, lost = 0; J.gone = 0; J.n = n; if (o.set) o.set(W, J, k);
  k.tick((dt) => {
    if (RH.busy()) { n.pose = 'idle'; return; } const l = crumbs[crumbs.length - 1], d = hyp(me.x - n.x, me.z - n.z); if (me.air < .1 && (d < 13 || crumbs.length) && (!l || hyp(me.x - l[0], me.z - l[2]) > .6)) crumbs.push([me.x, me.y, me.z]); while (crumbs.length > 1 && hyp(crumbs[0][0] - n.x, crumbs[0][2] - n.z) < .45) crumbs.shift(); far = d > 15 ? far + dt : 0;
    if (d > 15) { n.pose = 'idle'; if (far > 1.5 && !lost) { lost = 1; toast(o.lost || 'Ils se sont arrêtés. Ils regardent un mur.', 2.8); } } else { lost = 0;
      if (d < 1.9 || !crumbs.length) { n.pose = 'idle'; n.base = Math.atan2(me.x - n.x, me.z - n.z); } else { const c = crumbs[0], a = Math.atan2(c[0] - n.x, c[2] - n.z), v = Math.min(5.2, 1.5 + d * .55), s = Math.min(v * dt, hyp(c[0] - n.x, c[2] - n.z)); n.x += Math.sin(a) * s; n.z += Math.cos(a) * s; n.y = damp(n.y, c[1], 10, dt); n.base = a; n.pose = v > 3.4 ? 'run' : 'walk'; J.gone += s; const w = (o.lines || [])[li]; if (w && J.gone > w[0]) { li++; toast(w[1], 3.6); } } }
    n.face += ang(n.face, n.base) * Math.min(1, dt * 8); n.J.root.position.set(n.x, n.y, n.z);
    if (!J.fo && dist(o.to[0], o.to[2]) < (o.r || 2.6) && Math.abs(me.y - o.to[1]) < 2.4 && d < 6) { J.fo = 1; RH.scene(async () => { n.pose = 'idle'; await last(o, W, J, n); }); } });
} });
// walk when they walk, stop when they stop. They do look round
LW.tail = (o) => ({ ...o, at: undefined, goal: (W, J0) => { const n = on(J0).n; return n ? [n.x, n.y, n.z] : [o.path[0][0], o.y, o.path[0][1]]; }, setup(W, J) {
  const k = start(W, J), p = o.path, n = J.n = k.body(o.who, p[0][0], o.y, p[0][1], 0, 'idle', { i: o.i }); let i = 1, st = 'go', t = 3.5, bad = 0, saw = 0; if (o.set) o.set(W, J, k);
  k.tick((dt) => {
    if (RH.busy() || J.fo) { n.k = 'idle'; n.v = 0; return; } const d = dist(n.x, n.z);
    if (st === 'go') { if (d > 13) { n.k = 'idle'; n.v = 0; return; } const [x, z] = p[i], a = Math.atan2(x - n.x, z - n.z), l = hyp(x - n.x, z - n.z), s = Math.min(l, dt * (o.v || 1.7)); n.f += ang(n.f, a) * Math.min(1, dt * 6); n.x += Math.sin(a) * s; n.z += Math.cos(a) * s; n.y = damp(n.y, fine(W, n.x, n.y, n.z), 10, dt); n.k = 'walk'; n.v = .8; if (l < .15 && ++i >= p.length) { J.fo = 1; n.k = 'idle'; RH.scene(() => last(o, W, J, n)); return; } if ((t -= dt) < 0) { st = 'stop'; t = .9; n.k = 'idle'; fx('tick'); toast(o.stop || 'Il ralentit.', 1.1); } }
    else if (st === 'stop') { n.k = 'idle'; n.v = 0; if ((t -= dt) < 0) { st = 'look'; t = 1.7; saw = 0; } }
    else { n.f += ang(n.f, Math.atan2(me.x - n.x, me.z - n.z)) * Math.min(1, dt * 7); if (pace() > .7 && !saw) { saw = 1; bad++; me.addOb(3); fx('gasp'); toast(o.saw[(bad - 1) % o.saw.length], 2.6); if (bad > 2) { bad = 0; i = 1; n.x = p[0][0]; n.z = p[0][1]; n.y = o.y; toast(o.back || 'Il est revenu au début. Toi aussi, du coup.', 3); } } if ((t -= dt) < 0) { st = 'go'; t = 3 + Math.random() * 2.4; } }
  });
} });
// one of these is right. spots: { at, label, ok, say, fn }
LW.pick = (o) => ({ ...o, goal: (W, J) => { const l = o.spots.filter((s, i) => !(J.data.no || {})[i]).sort((a, b) => dist(a.at[0], a.at[2]) - dist(b.at[0], b.at[2])); return o.hide || !l[0] ? null : l[0].at; }, setup(W, J) {
  const k = start(W, J), no = J.data.no ||= {}; if (o.set) o.set(W, J, k);
  o.spots.forEach((s, i) => { const [x, y, z] = s.at; k.door({ x, y, z, r: s.r || 1.3, label: s.label, when: () => !no[i] && !J.fo && (!s.when || s.when(W, J)), fn: () => RH.scene(async () => { me.face = Math.atan2(x - me.x, z - me.z); if (s.say) await tell(s.say); if (s.fn && await s.fn(W, J, k) === false) return; if (s.ok) { J.fo = 1; J.data.no = undefined; await J.next(); } else { no[i] = 1; fx('locked'); } }) }); });
} });
// all of these, and in the right order if there is one
LW.order = (o) => ({ ...o, t: (J) => `${o.t} ${J.data.k || 0} sur ${(o.seq || o.spots).length}.`, goal: (W, J) => { if (o.seq) return o.hide ? null : (o.spots[o.seq[J.data.k || 0]] || {}).at; const s = o.spots.find((q, i) => !(J.data.g || {})[i]); return s ? s.at : null; }, setup(W, J) {
  const k = start(W, J), g = J.data.g ||= {}; J.data.k ||= 0; if (o.set) o.set(W, J, k);
  o.spots.forEach((s, i) => { const [x, y, z] = s.at; k.door({ x, y, z, r: s.r || 1.4, label: s.label, when: () => !J.fo && (!g[i] || !!o.seq && o.seq[J.data.k - 1] !== i && o.seq.includes(i, J.data.k)), fn: () => RH.scene(async () => {
    me.face = Math.atan2(x - me.x, z - me.z); if (o.seq && o.seq[J.data.k] !== i) { fx('buzz'); await tell(o.wrong); J.data.k = 0; for (const q in g) delete g[q]; if (o.reset) o.reset(W, J); return; }
    g[i] = 1; J.data.k++; fx(o.fx || 'tap'); if (s.fn) await s.fn(W, J, k); if (s.say) await tell(s.say); RH.save(); if (J.data.k >= (o.seq || o.spots).length) { J.fo = 1; J.data.g = undefined; J.data.k = 0; await last(o, W, J); } }) }); });
} });
// keep at it. It slips back if you stop
LW.pump = (o) => ({ ...o, at: undefined, goal: () => o.at, t: (J) => `${o.t} ${Math.round(clamp(on(J).u || 0, 0, 1) * 100)}%`, setup(W, J) {
  const k = start(W, J), [x, y, z] = o.at; let c = 0, idle = 0; J.u = 0; if (o.set) o.set(W, J, k);
  k.door({ x, y, z, r: 1.7, label: o.label, when: () => !J.fo, fn: () => { if (c > 0 || J.fo) return; c = .24; idle = 0; J.u += 1 / (o.n || 8); fx(o.fx || 'reel'); RH.shake(.05); if (o.on) o.on(J.u, W, J); if (J.u >= .999) { J.fo = 1; RH.scene(() => last(o, W, J)); } } });
  k.tick((dt) => { c -= dt; if (RH.busy() || J.fo) return; if ((idle += dt) > 1.3 && J.u > 0) { J.u = Math.max(0, J.u - dt * .16); if (o.on) o.on(J.u, W, J); } });
} });
// it knocks. You knock back. It's manners
LW.knock = (o) => ({ ...o, at: undefined, goal: () => o.at, t: (J) => on(J).go ? `${o.t2 || 'Réponds.'} ${on(J).n || 0}` : o.t, setup(W, J) {
  const k = start(W, J), [x, y, z] = o.at; J.data.r ||= 0; let q = 1.5, left = o.rounds[J.data.r], quiet = 0; J.go = 0; J.n = 0; if (o.set) o.set(W, J, k); k.door({ x, y, z, r: 1.9, label: o.label || 'FRAPPER', when: () => J.go && !J.fo, fn: () => { J.n++; quiet = 0; fx('tap'); RH.shake(.03); } });
  k.tick((dt) => { if (RH.busy() || J.fo || dist(x, z) > 6) return; if (!J.go) { if ((q -= dt) < 0) { if (left > 0) { left--; q = .52; fx('thump'); RH.pow('FRAPPER', x, y + 1.6 + (left % 2) * .3, z, 0); } else { J.go = 1; J.n = 0; quiet = 0; } } return; } if (J.n) quiet += dt; if (quiet < 1.5) return;
    const ok = J.n === o.rounds[J.data.r]; J.go = 0; J.n = 0; quiet = 0; if (ok) { fx('ping'); const s = o.says && o.says[J.data.r]; J.data.r++; if (J.data.r >= o.rounds.length) { J.fo = 1; J.data.r = 0; RH.scene(() => last(o, W, J)); return; } if (s) toast(s, 3); } else { fx('locked'); toast(o.wrong || 'Ça réfléchit. Ça recommence, plus lentement.', 2.6); } left = o.rounds[J.data.r]; q = 2.2; });
} });

// ================= going there. Two steps: getting on, and being on
//   LW.ride('bus', { area, at, label, t, act }, ['city', 'in_telly'], { t, secs, beats: [[seconds, words, label, what happens if you press it, and if you don't], ...], last })
//   city: [x, y, z]     where to get on if you've left the place it goes from, because there's no telling when you'd get back in there
const ride0 = (k, from, to, o = {}) => [
  { r: 2.2, ...from, setup: (W, J) => { const k = kit(W); if (from.set) from.set(W, J, k); if (!from.at) k.door({ x: me.x, y: me.y, z: me.z, r: 3, label: from.label, fn: () => RH.scene(async () => { if (await J.step.act(W, J) !== false) await J.next(); }) }); }, act: async (W, J) => { if (from.act && await from.act(W, J) === false) return false; F().lwr = { k, to }; await RH.lids(0, 300); RH.locked = false; await RH.go('lw_ride', 'in'); await RH.lids(1, 400); } },
  { area: 'lw_ride', aboard: 1, t: o.t || 'Laisse-toi porter. Il connaît le chemin.', goal: () => null, setup(W, J) { const R = W.lwr; if (!R) return; R.secs = o.secs || 25; R.beats = (o.beats || []).map(b => ({ at: b[0], t: b[1], label: b[2], yes: b[3], no: b[4] })); R.end = async () => { await RH.lids(0, 420); if (o.last) await tell(o.last); await J.next(); RH.locked = false; await RH.go(...to); await RH.lids(1, 500); }; } }
];
LW.ride = (k, from, to, o) => { const l = ride0(k, from, to, o), q = l[0]; if (from.city) { const up = () => RH.W && RH.W.id === 'city'; Object.defineProperty(q, 'area', { get: () => up() ? 'city' : from.area }); Object.defineProperty(q, 'at', { get: () => up() ? from.city : from.at }); } return l; };
// if you were on it, and then you weren't, you'll have to get on it again
{ const i0 = RH.jobs.into; RH.jobs.into = function (W) { if (W.id !== 'lw_ride') document.body.classList.remove('riding'); const L = (S() || {}).jobs || {}; if (W.id !== 'lw_ride' && W.id !== 'title') for (const id in L) { const j = L[id], d = RH.JOBS[id]; if (d && d.lw && j.i > d.lw && d.steps[j.i] && d.steps[j.i].aboard) j.i--; } return i0.call(this, W); }; }

// ================= making it longer
LW.longer = (id, o) => {
  const d = RH.JOBS[id]; if (!d) return console.warn('longways', id); if (d.lw) return; d.lw = d.steps.length; d.then = { at: d.lw, f: d.end }; for (const q of o.steps.flat()) d.steps.push(q);
  d.end = async (W, J) => { F()['lw_' + id] = 1; if (o.end) await o.end(W, J); }; if (o.done) d.done = o.done; if (o.after) d.after = o.after; d.pay = (d.pay || 0) + (o.pay ?? 8);
};
// where to point, when it's somewhere else
// the way to the places that aren't a door in a street
const SP = { home: [-30, PV, 37.4], under: [57.5, PV, 40.5], in_pzmeter: [54, PV, -70.4] };
// two of the rooms haven't got a front door in a street. If you walk out half way, there's a way back in
const BACK = { in_nt13: { at: [-4.6, PV, -45.4], label: 'MONTER DANS LA NACELLE' }, lw_plat: { at: [-13.6, .95, -87.4], label: 'MONTER DANS LE 8:52' } };
const back = (a) => { const id = RH.jobs.active(), d = id && RH.JOBS[id], i = d && S().jobs[id].i; return !!(d && d.lw && i >= d.lw && d.steps[i] && d.steps[i].area === a); };
{ const i0 = RH.jobs.into; RH.jobs.into = function (W) { if (W.id === 'in_nt13' && !W.lwback) { W.lwback = 1; W.door({ x: -.9, y: 0, z: 3.9, r: 1.3, label: 'MONTER DANS LA NACELLE', when: () => { const j = S().jobs && S().jobs.cwsleep, d = RH.JOBS.cwsleep; return !!(j && j.i === d.steps.length - 1); }, fn: async () => { await RH.lids(0, 420); await RH.go('city', 'home'); me.place({ x: -13.4, y: PV, z: -30.8, face: PI }); RH.cut(); await RH.lids(1, 500); } }); } if (W.id === 'city' && !W.lwback) { W.lwback = 1; for (const a in BACK) { const [x, y, z] = BACK[a].at; W.door({ x, y, z, r: 2, label: BACK[a].label, when: () => back(a), fn: () => RH.go(a, 'in') }); } } return i0.call(this, W); }; }
const outs = (W) => { let b = null, bd = 1e9; for (const d of W.doors) { let l = ''; try { l = typeof d.label === 'function' ? d.label(S()) : d.label || ''; } catch (e) { } if (!/^(LEAVE|EXIT|OUT|BACK|GO OUT|GO UP|GO HOME|GO BACK|HOME|FLY HOME|DEHORS|PARTIR|REMONTER|RENTRER|RETOUR|SORT|QUITTER|REPART)/i.test(l) || d.when && !d.when(S())) continue; const q = dist(d.x, d.z) + Math.abs((d.y || 0) - me.y) * 2; if (q < bd) { bd = q; b = [d.x, d.y || 0, d.z]; } } return b; };
const route = LW.route = (W) => {
  const id = W && S() && RH.jobs.active(); if (!id) return null; const d = RH.JOBS[id], i = S().jobs[id].i, q = d.steps[i]; if (!q) return null; const a = q.area || d.area;
  // somebody underground can text you while you're up here. So: which way's down, and then where they are
  if (!d.lw || i < d.lw) { if (a !== 'under') return null; if (W.id === 'city') return SP.under; return W.id === a && !i && d.at && dist(d.at[0], d.at[2]) + Math.abs(d.at[1] - me.y) > 26 ? d.at : null; } if (W.id === a || (W.def && W.def.set === a) || /^(title|lw_ride)$/.test(W.id)) return null;
  const w = q.way && q.way[W.id]; if (w) return typeof w === 'function' ? w(W) : w; if (W.id === 'city') { const s = RH.CITY.SPOT[a], p = W.spawns && W.spawns[a]; if (BACK[a]) return BACK[a].at; if (p && p.y !== undefined) return [p.x, p.y, p.z]; return s ? [s.x, s.y ?? PV, s.z] : SP[a] || null; } return outs(W);
};
{ const g0 = RH.jobs.goal, t0 = RH.jobs.task; let c = null, ct = 0, cw = null; RH.jobs.goal = function (W) { const g = g0.call(this, W); if (g) return g; const n = performance.now(); if (n - ct > 300 || cw !== W) { ct = n; cw = W; try { c = route(W); } catch (e) { c = null; } } return c ? { x: c[0], y: c[1], z: c[2], quiet: 1 } : null; };
  RH.jobs.task = function (W) { const t = t0.call(this, W); if (t) return t; let r = null; try { r = route(W); } catch (e) { r = null; } return r ? RH.jobs.text(RH.jobs.active()) : ''; }; }

// ================= and it's like that now
const over = (s, job) => { const j = s && s.jobs && s.jobs[job]; return !!j && j.i === -1 && !!s.f['lw_' + job]; };
LW.home = (id, job, f) => RH.homely({ id: 'lw_' + id, from: 0, to: 99, when: (s) => over(s, job), f });
const ST = {}; LW.stays = (a, job, f) => { (ST[a] ||= []).push([job, f]); };
{ const d0 = RH.dress; RH.dress = Object.assign((B, W, s) => { if (d0) d0(B, W, s); for (const [j, f] of ST[W.id] || []) if (over(s, j)) try { f(B, W, s); } catch (e) { console.warn('stays', j, e); } }, d0); }
void T;
})();
