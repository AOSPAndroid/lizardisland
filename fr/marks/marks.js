// Places everybody's seen the picture of. There's a travel agent's in the lane by the Cabinet. It's got the pictures.
// RH.MARK(key, { n, t, sub, env, map(k), card(B), … }) makes one: a set with its own map, an area of the same name, and a poster you can walk into.
(() => {
const T = THREE, G = RH.gfx, P = RH.props, { clamp, rnd } = RH, PI = Math.PI, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, R = 0xc0402c, IR = 0x23262e, WD = 0x8a6440, hyp = Math.hypot, at = RH.CITY.at;
const F = () => RH.S.f, fx = (n) => RH.audio.fx(n), wait = (ms) => RH.wait(ms);

// ================= tools
const word = (B, s, x, y, z, w, c = K, k = 1, emi = 0) => { const q = Math.min(k, w / B.measure(s)); return B.text(s, x, y - q * 2.24, z, q, c, { emi, th: .02 }); };
// NAME: words|NAME: words|*something happens
const talk = (l, who) => RH.chat(l.split('|').map(q => { const m = q.match(/^([A-ZÀ-Ý][A-ZÀ-ÝŒ .,’0-9\u00a0-]*): ([^]*)$/); return m ? [m[1], m[2]] : q[0] === '*' ? ['', q.slice(1)] : [who || '', q]; }));
const back = (x, z, k = .2) => { const v = G.cam, d = new T.Vector3(); v.getWorldDirection(d); const dx = x - v.position.x, dz = z - v.position.z, l = hyp(dx, dz) || 1; return (d.x * dx + d.z * dz) / l / (hyp(d.x, d.z) || 1) < k; };
const node = (key) => { const S = RH.S, th = RH.story.T; let n = Object.values(S.nodes).find(q => th[q.k] && th[q.k].set === key); if (!n) { const k = Object.keys(th).find(q => th[q].set === key); n = RH.addNode({ k, d: 1 + Math.min(6, RH.truths() >> 1), how: 'found' }); } return n; };
const M = RH.MARKS = { l: [], word, talk, back, node, F, fx, wait,
  // the last thing in a job's often telling the one who asked. Just go and talk to them
  tell: (id, t, act, o = {}) => ({ t, goal: (W) => { const n = W.npcs.find(q => q.job === id); return n && [n.x, n.y, n.z]; }, setup(W, J) { const n = W.npcs.find(q => q.job === id); if (!n) return; const was = n.talk; n.fresh0 = n.fresh; n.fresh = () => 1; n.talk = async () => { if (await act(W, J) !== false) { n.talk = was; n.fresh = n.fresh0; await RH.jobs.next(id); } }; RH.jobs.clean(W, () => { n.talk = was; n.fresh = n.fresh0; }); }, ...o }), col: { K, WH, Y, R, IR, WD },
  // can you see it? What matters is where you're looking, not where your feet are
  seen(x, y, z, k = .5) { if (back(x, z, k)) return false; const c = G.cam.position; return RH.W.sees({ x: c.x, y: c.y, z: c.z }, { x, y, z }); },
  go(key, sp = 'in') { const n = node(key); RH.S.cur = n.id; RH.S.read[n.id] = 1; F()['mk_' + key] = 1; RH.save(); return RH.go(n.id, sp); } };

class Kit {
  constructor(s, o) { const top = o.top || (() => 0); Object.assign(this, { s, o, B: s.B, V: s.V, W: s.W, S: s.S, n: s.n, top, C: s.city(top) }); s.W.k = this; s.W.nt = o.env.night || 0; s.W.mk = o.key;
    // something big that's just gone still is made solid a bit at a time, from the feet up, not all in the one frame
    const W = s.W, p0 = W.part; W.part = function (...a) { const m = p0.apply(this, a), p = (this.parts || []).at(-1); if (!p || p.m !== m || p.l.length <= 40) return m; const l = p.l.sort((a, b) => a[1] - b[1]); this.parts.pop(); for (let i = 0; i * 40 < l.length; i++) { const w = i * .2 + (i && .01); let t = -w; this.parts.push(Object.defineProperty({ ...p, l: l.slice(i * 40, i * 40 + 40), mv: i ? 0 : p.mv }, 't', { get: () => t, set: (v) => { t = v === 0 ? -w : v; }, enumerable: true })); } return m; }; }
  L(x, y, z, c = 0xffc070, i = 2, r = 10, o) { return this.W.light({ x, y, z, col: c, int: i, range: r, ...o }); }
  // the ground, and ground you can walk under
  // cols can be (x, z) => colour
  grass(x0, z0, x1, z1, st, cols, o) { if (typeof cols === 'function') { const C = Object.create(this.C), B = this.B; C.B = { quad: (a, b, c, d, q, p) => B.quad(a, b, c, d, cols((a[0] + c[0]) / 2, (a[2] + c[2]) / 2), p) }; C.terrain(x0, z0, x1, z1, st, [0], o); return this; } this.C.terrain(x0, z0, x1, z1, st, cols, o); return this; }
  lid(x0, z0, x1, z1, y = 0, h = .5) { return this.B.solid(x0, y - h, z0, x1, y, z1); }
  slab(x0, z0, x1, z1, y, c, o = {}) { const h = o.h ?? .4; this.B.box((x0 + x1) / 2, y - h, (z0 + z1) / 2, x1 - x0, h, z1 - z0, c, { pat: 'slab', solid: 1, ...o }); return this; }
  // a wall along x or z with ways through it: gaps [from, to, height]
  wall(x0, z0, x1, z1, y, h, c, o = {}) {
    const B = this.B, ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), a = ax ? Math.min(x0, x1) : Math.min(z0, z1), b = ax ? Math.max(x0, x1) : Math.max(z0, z1), t = o.t || .5, m = ax ? z0 : x0, put = (p, q, y0, y1) => { if (q - p < .03 || y1 - y0 < .03) return; if (ax) B.box((p + q) / 2, y0, m, q - p, y1 - y0, t, c, { pat: o.pat || 'slab', solid: 1, top: o.top }); else B.box(m, y0, (p + q) / 2, t, y1 - y0, q - p, c, { pat: o.pat || 'slab', solid: 1, top: o.top }); };
    let p = a; for (const [g0, g1, gh = 2.8] of (o.gaps || []).slice().sort((i, j) => i[0] - j[0])) { put(p, g0, y, y + h); put(g0, g1, y + gh, y + h); p = g1; } put(p, b, y, y + h); return this;
  }
  // steps going along r (0 south, PI north) from x, y, z. Says how far it went
  steps(x, y, z, r, w, h, c, o = {}) {
    const B = this.B, n = Math.max(1, Math.ceil(Math.abs(h) / .32)), dy = h / n, d = o.d || .5, s = Math.round(Math.sin(r)), k = Math.round(Math.cos(r)); for (let i = 0; i < n; i++) { const q = (i + .5) * d, X = x + s * q, Z = z + k * q, a = s ? d + .02 : w, b = s ? w : d + .02, U = y + (i + (h > 0 ? 1 : 0)) * dy, t = o.open ? .14 : Math.max(.3, h > 0 ? U - y : U - y - h); B.box(X, U - t, Z, a, t, b, c, { pat: o.pat || 'slab', top: o.top }); B.solid(X - a / 2, U - Math.max(t, .3), Z - b / 2, X + a / 2, U, Z + b / 2); }
    if (o.rail !== undefined) for (const q of o.side ? [o.side] : [-1, 1]) { const ox = k * q * w / 2, oz = -s * q * w / 2, l = n * d; B.rod([x + ox, y + .95, z + oz], [x + s * l + ox, y + h + .95, z + k * l + oz], .04, o.rail, { n: 4 }); for (let i = 0; i <= 4; i++) { const u = i / 4; B.rod([x + s * l * u + ox, y + h * u, z + k * l * u + oz], [x + s * l * u + ox, y + h * u + .95, z + k * l * u + oz], .03, o.rail, { n: 4 }); } const m = Math.ceil(l / 1.4); for (let i = 0; i < m; i++) { const u = i / m, v = (i + 1) / m, X0 = x + s * l * u + ox, X1 = x + s * l * v + ox, Z0 = z + k * l * u + oz, Z1 = z + k * l * v + oz; B.solid(Math.min(X0, X1) - .05, y + Math.min(h * u, h * v), Math.min(Z0, Z1) - .05, Math.max(X0, X1) + .05, y + Math.max(h * u, h * v) + .95, Math.max(Z0, Z1) + .05); } }
    return n * d;
  }
  rail(x0, z0, x1, z1, y, c = IR, h = 1) { const B = this.B, l = hyp(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.8)); for (let i = 0; i <= n; i++) B.box(x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n, .06, h, .06, c); for (const q of [.5, .97]) B.rod([x0, y + h * q, z0], [x1, y + h * q, z1], .035, c, { n: 4 }); const a = Math.atan2(x1 - x0, z1 - z0); B.push((x0 + x1) / 2, y, (z0 + z1) / 2, a); B.solid(-.07, 0, -l / 2, .07, h, l / 2); B.pop(); return this; }
  // four walls, a floor and a lid. gaps: { n: [[from, to, height]], s, e, w }. 0 leaves that side open
  room(x0, z0, x1, z1, y, h, c, o = {}) { const g = o.gaps || {}, f = { t: o.t || .6, pat: o.pat }; this.slab(x0 - .3, z0 - .3, x1 + .3, z1 + .3, y, o.fc ?? c, { pat: o.fp || 'slab' }); if (o.lid !== 0) this.B.box((x0 + x1) / 2, y + h, (z0 + z1) / 2, x1 - x0 + .6, .5, z1 - z0 + .6, o.cc ?? c, { pat: o.cp || 'conc', solid: 1 }); for (const [k, a, b, p, q] of [['n', x0 - .3, z0, x1 + .3, z0], ['s', x0 - .3, z1, x1 + .3, z1], ['w', x0, z0, x0, z1], ['e', x1, z0, x1, z1]]) if (g[k] !== 0) this.wall(a, b, p, q, y, h, c, { ...f, gaps: g[k] }); return this; }
  // a way in, and the same way out, with the dark in between. a, b: [x, y, z, the way you're facing when you come out]
  hole(a, b, la, lb, o = {}) { const go = (q) => () => RH.scene(async () => { fx(o.fx || 'door'); await RH.lids(0, 240); RH.me.place({ x: q[0], y: q[1], z: q[2], face: q[3] || 0 }); RH.cut(); await wait(160); await RH.lids(1, 320); }), d = o.d ?? .7, p = (q) => [q[0] - Math.sin(q[3] || 0) * d, q[2] - Math.cos(q[3] || 0) * d], [ax, az] = p(a), [bx, bz] = p(b); this.W.door({ x: ax, y: a[1], z: az, r: 1.7, label: la, when: o.when, fn: go(b) }); (this.W.holes ||= []).push([a, b]); this.W.door({ x: bx, y: b[1], z: bz, r: 1.7, label: lb, fn: go(a) }); return this; }
  // a lump of rock, not quite square, with something solid in it that fits
  rock(x, y, z, w, h, d, c, r = 0, o = {}) { const B = this.B; B.push(x, y, z, r, 1, o.rx || 0, o.rz || 0); B.blob(0, h / 2, 0, w, h, d, c, { e: o.e ?? .34, u: o.u || 9, v: o.v || 6, pat: o.pat ?? 'conc', pinch: o.pinch ?? .12 }); B.solid(-w * .47, 0, -d * .47, w * .47, h * .74, d * .47); B.solid(-w * .34, 0, -d * .34, w * .34, h * .97, d * .34); B.pop(); return this; }
  lamp(x, y, z, c = 0xff9a4a, o = {}) { const B = this.B, h = o.h || 1.5; B.cyl(x, y, z, .05, h, IR, { n: 5, solid: 0 }); B.box(x, y + h, z, .3, .05, .3, IR); B.blob(x, y + h + .22, z, .22, .3, .22, c, { e: .7, emi: 2.8, u: 7, v: 5 }); B.box(x, y + h + .4, z, .34, .06, .34, IR); if (o.i !== 0) this.L(x, y + h + .4, z, c, o.i || 2.2, o.r || 9, { flick: o.flick }); return this; }
  // it lies about in the low places
  mist(l, c = 0x9ac0e0, a = .1) { for (const [x, z, r, h = 1.5] of l) { const m = this.W.cone(x, this.top(x, z) - .2, z, h, r, c, a); m.scale.set(1, 1, .8); this.W.tick((dt, t) => { m.position.x = x + Math.sin(t * .13 + z) * 2; m.position.z = z + Math.cos(t * .1 + x) * 1.6; }); } return this; }
  // what's there until you LOOK, and what's there when you do
  swap(a, b, o = {}) { const W = this.W, m = a && W.part(a), v = b && W.part(b, o.veil ? G.matVeil : G.matGlow); if (v) v.castShadow = false; const q = { m, v, on: 1 }; let was = -1; W.tick(() => { const u = RH.belief > (o.k || .5) ? 1 : 0; if (m) m.visible = q.on && !u; if (v) v.visible = q.on && RH.belief > .06; if (u !== was) { if (u && was === 0 && o.fn) o.fn(); was = u; } }); return q; }
  who(cast, name, x, y, z, f, lines, o = {}) { let i = 0; const [c, v] = cast.split('/'), n = this.W.npc(c, x, y, z, f, { i: +v || 0, name, ...o, talk: async () => { if (o.fn && await o.fn(n)) return; const l = typeof lines === 'function' ? lines() : lines; await talk(l[i++ % l.length], name); } }); return n; }
  // once each
  loot(id, x, y, z, label, n, msg, o = {}) { const k = 'mk_' + id, W = this.W; if (o.g !== 0 && !F()[k]) { const m = W.part(b => b.blob(0, 0, 0, .15, .15, .15, Y, { e: 1, emi: 1.8, u: 6, v: 4 })); m.position.set(x, y + (o.gy ?? .95), z); if (o.gz) m.position.z += o.gz; W.tick((dt, t) => { m.visible = !F()[k] && (!o.when || o.when()) && Math.sin(t * 3 + x) > -.6; }); } return W.door({ x, y, z, r: o.r || 1.5, label, when: () => !F()[k] && (!o.when || o.when()), fn: () => RH.scene(async () => { F()[k] = 1; fx('take'); if (o.w) RH.take(o.w); if (msg) await talk(msg); if (n) RH.coins(n); if (o.fn) await o.fn(); RH.save(); }) }); }
  // a few of the same sort of thing, a long way apart, and something when you've got them all.
  // o: at [[x, z, y?, r?]], label, make(b, i, x, y, z), done, look: the same, abs: they're drawn where they are, rd, h: how much of it's solid (late: only once it's done), up: how high it's stood, move(a, d, u, t, i): u goes 0 to 1 when you've done it, lines, end, n: buttons
  hunt(id, o) {
    const W = this.W, key = 'mk_h_' + id, got = () => F()[key] || [], P = o.at.map(([x, z, y, r]) => [x, y ?? this.top(x, z), z, r || 0]), put = (b, f, i) => { const [x, y, z, r] = P[i]; if (o.abs) return f(b, i, x, y, z); b.push(x, y, z, r); f(b, i); b.pop(); };
    P.forEach(([x, y, z, r], i) => {
      const one = (f, m) => { const q = W.part(b => o.abs ? f(b, i, x, y, z) : f(b, i), m); if (!o.abs) { q.position.set(x, y, z); q.rotation.y = r; } return q; }, a = one(o.make), d = o.done && one(o.done); let u = got().includes(i) ? 1 : 0; const s = o.rd && this.B.round(x, y, z, o.rd, o.h);
      W.tick((dt, t) => { const g = got().includes(i); if (s && o.late) s.off = !g; const near = hyp(RH.me.x - x, RH.me.z - z) < 95; if (g && u < 1) u = Math.min(1, u + dt * (o.k || 1.5)); a.visible = near && (!g || !!o.keep); if (d) d.visible = near && u > 0; if (near && o.move) o.move(a, d, u, t, i, y); });
      W.door({ x, y: y - (o.up || 0), z, r: o.r || 1.9, label: o.label, when: () => !got().includes(i), fn: () => RH.scene(async () => { (F()[key] ||= []).push(i); const n = got().length, all = n === P.length; RH.save(); fx(o.fx || 'take'); await wait(o.wait || 500); await talk(o.lines[i]); if (!all) return RH.ui.toast(`${n} sur ${P.length}`, 2); await wait(300); fx(o.efx || 'groan'); RH.shake(.2); await talk(o.end); RH.coins(o.n || 12); F()[key + 'x'] = 1; RH.save(); }) });
    });
    if (o.look) { const l = W.part(b => P.forEach((_, i) => put(b, o.look, i)), G.matGlow); l.castShadow = false; W.tick(() => { l.visible = RH.belief > .06; }); }
    return this;
  }
  read(x, y, z, label, lines, o = {}) { let i = 0; const l = [lines].flat(); return this.W.door({ x, y, z, r: o.r || 1.5, label, when: o.when, fn: () => RH.scene(async () => { if (o.look) RH.shot = { k: 2, fov: 40, ...o.look }; await talk(l[i++ % l.length]); if (o.fn) await o.fn(); }) }); }
  // a big postcard of home, stood up on end. It's how you got here
  card(x, y, z, r = 0) {
    const { B, W, s } = this, c = Math.cos(r), n = Math.sin(r), p = (lx, lz) => [x + lx * c + lz * n, z - lx * n + lz * c]; B.push(x, y, z, r); frame(B); home(B); B.solid(-1.6, 0, -.14, 1.6, 3.9, .14); B.push(0, 0, -.1, PI); B.box(0, .1, 0, 2.9, 3.6, .02, 0xe8dcc0); word(B, 'BONS BAISERS D’ICI', 0, 3.1, .03, 2.4, 0x3a4a7a, .09); for (let i = 0; i < 4; i++) B.box(.7, 1.2 + i * .4, .03, 1.1, .03, .01, 0x8a8478); B.box(-.05, .5, .03, .03, 2.2, .01, 0x8a8478); B.box(1, 2.4, .03, .5, .6, .01, 0xb0503a); word(B, '2:07', 1, 2.7, .05, .4, WH, .05); B.pop(); B.pop();
    const [sx, sz] = p(0, 2.6), [dx, dz] = p(0, 1.1), [lx, lz] = p(0, 1.6); s.spawn(sx, y, sz, r); this.L(lx, y + 2.6, lz, 0xc8d0ff, 1.8, 7); W.door({ x: dx, y, z: dz, r: 1.5, label: 'RETOUR DANS L’IMAGE', fn: () => { fx('hop'); RH.go('in_marks', 'p_' + W.mk); } }); s.wayOut(x, y + 4.4, z); return this;
  }
}
M.Kit = Kit;
const frame = (B, w = 3.2, h = 3.9, c = WH) => { B.box(0, 0, 0, w, h, .1, c); };
// New Avalon, by night, from the good side
const home = (B) => { B.box(0, .22, .06, 2.8, 3.46, .02, 0x2a2f6a, { emi: .35 }); B.blob(.7, 3, .08, .5, .5, .03, 0xfff2d0, { e: 1, emi: 1.2 }); for (const [x, w, h, q] of [[-1.1, .5, 1.7, 0], [-.55, .5, 2.3, 1], [0, .46, 1.5, 2], [.5, .5, 2.0, 0], [1.05, .55, 1.4, 1]]) { B.box(x, .9, .09, w, h, .03, [0x17162a, 0x201c38, 0x1b2140][q]); for (let i = 0; i < 9; i++) if (rnd(i * 3 + x * 7) > .45) B.box(x - w * .28 + (i % 3) * w * .28, 1.2 + Math.floor(i / 3) * h * .26, .11, .07, .11, .01, 0xffd070, { emi: 1.6 }); } B.box(0, .22, .1, 2.8, .72, .03, 0x3a3f6a); B.blob(0, .55, .125, 1.5, .42, .02, 0x05050a, { e: 1 }); };

// ================= making one
RH.MARK = (key, o) => {
  o.key = key; M.l.push(o); const e = o.env, SET = RH.SET;
  SET[key] = { name: o.n, sign: o.n, set: [], fl: [0x4a4e58, 'slab', .2], wl: [0x5a5a68, 'slab'], lamp: 0xffc070, arm: IR, foe: o.foe || 'watcher', obs: [], folk: [], inside: 0, big: o.big || 150, env: { rain: 0, sky: 1, wet: .1, ssr: 0, near: 30, den: .009, music: 'hollow', kill: -40, ...e }, enter: o.enter, intro: o.intro, map(s) { o.map(new Kit(s, o)); } };
  RH.VIA[key] = 'in_marks';
  // the same place by its own name, for whoever's asking for it like that
  const A = RH.areas[key] = { name: o.n, env() { const n = node(key), D = RH.place(n.id); RH.S.cur = n.id; RH.S.read[n.id] = 1; for (const [q, v] of Object.entries(Object.getOwnPropertyDescriptors(D))) if (q !== 'env' && q !== 'name') Object.defineProperty(A, q, { ...v, configurable: true }); return D.env; } };
};

// ================= WISH YOU WERE HERE
RH.IN.add('marks', { n: 'Bons Baisers d’Ici', in: 'l’agence de voyages, dans la ruelle du Cabinet', s: ['Voyages. Personne n’est revenu se plaindre', 'Tout le monde a vu la photo'], at: [3.62, 66.4, -PI / 2, .88], label: 'ENTRER', sign: 1, front: { t: 'BONS BAISERS D’ICI', c: 0x2f6a78, d: 0x7a2a30, lit: 0xffd890, aw: 0xc0503a, s: .11, w: 4.2, sc: 0xffe0a0 }, sky: 0xffe0c0, env: { sky: 0xffd8b0, gr: 0x3a2030, hem: .2, ink: [0x6a4a5a, 0xf7ead0], music: 'station' },
  task: 'Choisis une image. Entre dedans.', lc: 0xffd090 }, (k, B, W, S) => {
  const X = 9.2, Z = 5.4; k.wc = 0xd8c09a; k.wp = 'paper'; k.fc = 0x7a3a34; k.fp = 'carpet'; k.slab(-X, -Z, X, Z); k.wx(-Z, -X, X, 0, 4.6, [], { dado: 0x5a3a2a }); k.wx(Z, -X, X, 0, 4.6, [], { dado: 0x5a3a2a }); k.wz(-X, -Z, Z, 0, 4.6, [], { dado: 0x5a3a2a }); k.wz(X, -Z, Z, 0, 4.6, [], { dado: 0x5a3a2a }); B.box(0, 4.6, 0, 2 * X + .4, .2, 2 * Z + .4, 0x3a2a34); B.solid(-X, 4.6, -Z, X, 5, Z);
  k.out(-6.4, 0, Z - .14, PI);
  // the posters. The far wall first, then the ends
  const SP = [[-5.7, -Z + .16, 0], [-1.9, -Z + .16, 0], [1.9, -Z + .16, 0], [5.7, -Z + .16, 0], [X - .16, 0, -PI / 2], [-X + .16, -.6, PI / 2]];
  SP.forEach(([x, z, r], i) => { const o = M.l[i], p = at(x, z, r); B.push(x, .1, z, r); frame(B, 3.2, 3.9, 0x5a3a2a); B.push(0, .1, .06); frame(B, 3, 3.7); if (o) { B.push(0, .5, .07); o.card(B); B.pop(); word(B, o.t, 0, .32, .08, 2.7, o.tc ?? 0x3a2a3a, .05); } else { B.box(0, .5, .06, 2.7, 3, .02, 0xcfc4ac); word(B, 'JE REVIENS', 0, 2.2, .1, 2.2, 0x8a8070, .1); } B.pop(); B.pop();
    if (!o) return; const [lx, lz] = p(0, 1.5), [dx, dz] = p(0, .95), [sx, sz] = p(0, 1.9); B.push(x, 4.25, z, r); B.box(0, 0, .35, 1.6, .08, .16, IR); B.box(0, -.04, .37, 1.5, .05, .1, 0xffe0b0, { emi: 2.6 }); B.pop(); k.light(lx, 3, lz, 0xffe0b0, 1.5, 5.5); W.spawn('p_' + o.key, sx, 0, sz, r);
    W.door({ x: dx, y: 0, z: dz, r: 1.3, label: () => { const c = RH.cur(); return c && RH.theory(c).set === o.key ? 'ENTRER DEDANS. C’EST CELLE-CI' : 'ENTRER DEDANS'; }, fn: async () => { if (!S.f['mk_' + o.key]) await RH.scene(async () => { RH.shot = { pos: [...p(0, 3.4)].reduce((a, v, j) => (j ? [a[0], 2.3, v] : [v]), []), look: [x, 2.1, z], k: 2, fov: 44 }; await talk(o.go); RH.shot = { pos: [p(0, .7)[0], 2, p(0, .7)[1]], look: [x, 2, z], k: 2.4, fov: 40 }; await wait(700); }); fx('zip'); M.go(o.key); } }); });
  // a desk, a globe, and somebody behind it who's never been anywhere
  k.box(2.4, 0, 2.6, 5.8, 1, 3.5, 0x6a4430, { pat: 'plank' }); B.box(4.1, 1, 3.05, 3.6, .06, 1.1, 0x2f6a78); B.box(3, 1.06, 3.1, .5, .03, .36, WH); B.box(5.2, 1.06, 3.05, .34, .5, .3, 0x3a3a48); B.push(4.4, 1.06, 2.96); B.cyl(0, 0, 0, .14, .06, WD, { n: 10 }); B.cyl(0, .06, 0, .02, .1, Y, { n: 5 }); B.blob(0, .34, 0, .4, .4, .4, 0x3a7ab0, { e: 1, u: 10, v: 7 }); B.blob(.1, .4, .1, .22, .16, .26, 0x5a9a5a, { e: 1 }); B.pop(); k.rug(0, 0, 9, 5, 0x3a5a6a, .01, Y); for (const x of [-2.2, -.8]) k.chair(x, 0, 3.4, PI, 0x2f6a78); P.plant(B, 8.2, 0, 4.4, 1.7); P.plant(B, -8.2, 0, -4.4, 1.7); k.pend(-3, 0, 1, { h: 3 }); k.pend(3.4, 0, 1.6, { h: 3 });
  B.push(1, 0, Z - .3, PI); B.box(0, 0, 0, 1.5, 2.1, .3, WD, { solid: 1 }); for (let i = 0; i < 12; i++) B.box(-.5 + (i % 4) * .33, .3 + Math.floor(i / 4) * .6, .17, .28, .4, .03, [0xc0503a, 0x3a7ab0, Y, 0x5a9a5a][(i * 5) % 4]); B.pop();
  k.read(1, 0, 4.2, 'LIRE UNE CARTE', ['*« Beau temps. On mange bien. On voit notre chambre d’ici. »', '*« Chers tous, c’est bien plus grand que ça n’en a l’air et ça connaît mon nom. »', '*« On aimerait que tu sois là. On aimerait y être. »', '*Elle t’est adressée. C’est ton écriture. Le timbre date de 1999.|*« Ne compte pas les pierres. »']);
  B.push(-6.4, 3.7, Z - .16, PI); B.pop(); k.board(['TOUS NOS VACANCIERS', 'Y SONT ENCORE'], 4.1, 2, Z - .2, 3, 1, { r: PI, bg: 0x2a2030, c: 0xffe0a0 });
  const n = RH.IN && k.folk('marg/0', 'MLLE BRADSHAW', 4.1, 0, 4.2, PI, ['Vous partez loin ?|YOU: C’est comment ?|Je ne saurais pas vous dire. Je n’ai vu que la photo.', 'Tout le monde a vu la photo, mon chou. C’est fait pour ça. Vous seriez surpris du peu de gens qui viennent.|YOU: Combien ?|Vous.', 'On entre, tout simplement. Attention au cadre. M. Bradshaw s’est pris le pied dedans en 1999.|YOU: Il va bien ?|*Elle montre l’affiche près de la porte. Il y a un tout petit monsieur dedans. Il fait signe.', 'On me demande souvent si elles sont vraies.|YOU: Et vous répondez quoi ?|Je réponds : vous avez mieux ?']); n.stay = 0;
  // LOOK: there's somebody in every one of them, very small, looking out
  const V = k.V; SP.forEach(([x, z, r], i) => { if (!M.l[i]) return; V.push(x, .1, z, r); for (let j = 0; j < 7; j++) { const a = -1.1 + j * .37, h = .22 + rnd(j * 3 + i) * .1; V.blob(a, .78 + h / 2, .24, .1, h, .03, K, { e: .8, u: 6, v: 5 }); V.blob(a, .8 + h + .05, .24, .1, .11, .03, 0xf0c6a0, { e: 1, u: 6, v: 5, emi: .3 }); V.box(a + .07, .74 + h, .25, .02, .16, .01, 0xf0c6a0, { emi: .3 }); } V.pop(); });
});
})();
