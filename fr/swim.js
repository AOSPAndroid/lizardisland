// Water that's deeper than you are: wading, swimming, going under, and getting out again somewhere else.
// W.water((x, z) => surfaceY or null, { lim: [x0, z0, x1, z1] })   W.sunk('id', x, z, 'What it was.', buttons)
(() => {
const T = THREE, G = RH.gfx, { clamp, lerp, damp, ang } = RH, PI = Math.PI, UP = 1.42, STAND = 1.12, A = RH.Area.prototype, BLUE = [.55, .8, 1];
A.water = function (at, o = {}) { (this.waters ||= []).push({ at, ...o }); };
A.wet = function (x, z) { let y = null; if (this.waters) for (const w of this.waters) { const q = w.at(x, z); if (typeof q === 'number' && (y === null || q > y)) { y = q; this.wetIn = w; } } return y; };
// something on the bottom. It lets go of a bubble now and then, so you know where to go down
A.sunk = function (id, x, z, words, pay = 3, o = {}) {
  if (!this.sunks) { this.sunks = []; let k = 0; this.tick((dt) => { const m = RH.me; k += dt; const puff = k > .45; if (puff) k = 0; for (const s of this.sunks) { const d = Math.hypot(s.x - m.x, s.z - m.z); if (d > 40 || RH.S.f['sk_' + s.id]) continue; const y = this.wet(s.x, s.z); if (y === null) continue; if (puff) G.bits.burst({ x: s.x, y: y + .06, z: s.z }, 3, { c: [.8, .95, 1], sp: .5, up: 1.4, s: .09, g: 3, life: .9 }); if (m.under && d < 1.9 && !RH.busy()) { RH.S.f['sk_' + s.id] = 1; if (m.swim) m.swim.under = Math.min(m.swim.under, .15); RH.audio.fx('take'); if (s.pay) RH.coins(s.pay); RH.ui.toast(s.words, 4.4); if (s.fn) s.fn(this); RH.save(); } } }); }
  this.sunks.push({ id, x, z, words, pay, ...o });
};

// ---- rings on the top of it
const rings = [], mk = () => { const m = new T.Mesh(new T.RingGeometry(.93, 1, 30).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); m.visible = false; G.scene.add(m); return { m, t: 9, d: 1, r: 1, k: .3 }; };
let ri = 0; const ring = (x, y, z, r = 1.6, d = 1.1, k = .26) => { const q = rings[ri = (ri + 1) % 7] ||= mk(); q.t = 0; q.d = d; q.r = r; q.k = k; q.m.position.set(x, y + .03, z); };
RH.ripple = ring;
const step = (dt) => { for (const q of rings) if (q && q.t < q.d) { q.t += dt; const u = Math.min(1, q.t / q.d); q.m.visible = u < 1; q.m.scale.setScalar(.25 + q.r * (1 - (1 - u) ** 2)); q.m.material.opacity = q.k * (1 - u); } };
const splash = (x, y, z, v) => { const n = clamp(v / 10, .2, 1.3); G.bits.burst({ x, y: y + .05, z }, Math.round(8 + 22 * n), { c: BLUE, sp: 1.5 + 3 * n, up: 2 + 6 * n, s: .09, g: 15, life: .9 }); ring(x, y, z, 1 + 1.2 * n, 1, .4); if (n > .5) ring(x, y, z, .7 + .8 * n, .7, .34); RH.audio.fx(n > .45 ? 'splash' : 'stroke'); };
RH.splash = splash;

let word = null; const lab = (t) => { if (t === word) return; word = t; const e = document.querySelector('#hop'); if (e) e.textContent = t || 'SAUT'; };
const SW = RH.swim = {
  UP, tick(dt) { step(dt); const m = RH.me; if (!m.swim) lab(RH.W && RH.W.foes && RH.W.id !== 'home' && m.air < .05 && !RH.busy() && m.threat(RH.W) ? 'ROULE' : null); },
  // up to your knees, or your middle: you go slower, and everybody can hear you
  wade(m, W) { const w = W.wet(m.x, m.z); if (w === null || m.y > w - .08 || m.y < w - 3.5 || m.air > .05) return 1; const k = clamp((w - m.y) / 1.1), sp = Math.hypot(m.vx, m.vz); if (sp > .8 && (m.wadeT = (m.wadeT || 0) + sp / 60) > 1.1) { m.wadeT = 0; ring(m.x, w, m.z, 1.1 + k * .5, .9, .3); G.bits.burst({ x: m.x, y: w + .05, z: m.z }, 4, { c: BLUE, sp: 1.6, up: 2.4, s: .06, g: 12, life: .45 }); RH.audio.fx('stroke'); } return 1 - .5 * k; },
  // where you'd come down, if you jumped now: is it wet, and is there enough of it
  aim(m, W) { let { x, y, z, vy } = m; for (let t = 0; t < 2; t += .04) { x += m.vx * .04; z += m.vz * .04; y += vy * .04; vy -= .76; const w = W.wet(x, z), g = W.ground(x, y + .3, z); if (vy < 0 && y <= g) return false; if (w !== null && y <= w) return g < w - 1.9; } return false; },
  // in you go
  into(m, W, prev) {
    const w = W.wet(m.x, m.z); if (w === null || m.y < w - 5) return; if (prev > w && m.y <= w && m.vy < -2.5) splash(m.x, w, m.z, -m.vy); if (m.y > w - .85 || W.ground(m.x, m.y + .3, m.z) > w - STAND) return;
    m.swim = { t: 0, ph: m.dv ? .82 : 0, under: m.dv ? .8 : 0, wall: 0, out: 0, w }; Object.assign(m, { flip: undefined, flipT: 0, back: 0, roll: null, atk: null, hopT: 0, air: 0, sq: 0, sqv: 0, skid: 0, leap: null, dv: 0, jump: null }); { const q = m.swim.under ? .8 : .55; m.vx *= q; m.vz *= q; } m.vy = Math.max(-9, m.vy); m.top = m.y;
    if (!RH.S.f.swum) { RH.S.f.swum = 1; RH.ui.toast('Tu sais nager. Tu ne te souviens pas d’avoir appris.', 3); }
  },
  leave(m) { m.swim = null; m.under = 0; m.okT = 0; lab(null); },
  step(m, dt, W, wx, wz, il, hop) {
    const s = m.swim, w = W.wet(m.x, m.z); if (w === null) return SW.leave(m); s.t += dt; s.w = w; const down = s.under > 0, bed = W.ground(m.x, m.y + .3, m.z), sp = (down ? 3.9 : 3.4) * (RH.belief > .5 ? .6 : 1), beat = down ? 1 + .45 * Math.sin(s.ph * PI * 2 - .6) : 1 + .1 * Math.sin(s.ph * PI * 4), k = 1 - Math.exp(-2.7 * dt);
    m.vx += (wx * sp * beat - m.vx) * k; m.vz += (wz * sp * beat - m.vz) * k; const v = Math.hypot(m.vx, m.vz);
    // the sea's idea of how far out you should be
    const q = W.wetIn.lim; if (q) { const ox = m.x < q[0] ? q[0] - m.x : m.x > q[2] ? q[2] - m.x : 0, oz = m.z < q[1] ? q[1] - m.z : m.z > q[3] ? q[3] - m.z : 0, o = Math.hypot(ox, oz); if (o > .1) { m.vx += ox / o * Math.min(o, 5) * 4 * dt; m.vz += oz / o * Math.min(o, 5) * 4 * dt; if (o > 1.6 && !s.told) { s.told = 1; RH.ui.toast(W.wetIn.say || 'La mer va dans l’autre sens. Elle est très ferme là-dessus.', 3); } } }
    if (il > .1) m.face += ang(m.face, Math.atan2(wx, wz)) * Math.min(1, dt * 5);
    const n = Math.max(1, Math.ceil(v * dt / .15)), wall = (x, z) => W.ground(x, m.y + .3, z, .2) > w + .15; m.hit = false; for (let i = 0; i < n; i++) {
      const x = m.x, z = m.z; m.x += m.vx * dt / n; m.z += m.vz * dt / n; W.push(m, .32, 1.25, down ? .42 : .95);
      if (wall(m.x, m.z)) { m.hit = true; if (!wall(m.x, z)) { m.z = z; m.vz = 0; } else if (!wall(x, m.z)) { m.x = x; m.vx = 0; } else { m.x = x; m.z = z; m.vx = m.vz = 0; } }
    }
    // out: hands on the edge, if there's an edge
    s.wall = m.hit && il > .35 ? s.wall + dt : 0; const dx = il > .2 ? wx / il : Math.sin(m.face), dz = il > .2 ? wz / il : Math.cos(m.face); s.lt = (s.lt || 0) - dt; if (s.lt < 0 || hop || s.wall > .12) { s.lt = .12; s.edge = W.ledge(m.x, w - 1, m.z, dx, dz, 2.75, .36); }
    if (s.edge && s.t > .3 && (hop || s.wall > .14)) { const l = s.edge; SW.leave(m); m.y = Math.max(m.y, w - UP); m.up(l); m.mant.d = Math.max(.5, m.mant.d * 1.4); splash(m.x, w, m.z, 3); m.drip = 5; return; }
    if (hop) { if (down) s.under = 0; else if (w - bed > 2.5) { s.under = 6; splash(m.x, w, m.z, 3); } }
    if (down) { s.under -= dt; if ((s.bub = (s.bub || 0) - dt) < 0) { s.bub = .16; G.bits.burst({ x: m.x + Math.sin(m.face) * .5, y: w + .05, z: m.z + Math.cos(m.face) * .5 }, 2, { c: [.85, .97, 1], sp: .5, up: .9, s: .07, g: 3, life: .6 }); } if (s.under <= 0) { s.under = 0; RH.audio.fx('gasp'); splash(m.x, w, m.z, 2.4); } }
    // you float, whatever you think of yourself
    const ty = down ? Math.max(w - UP - 1.1, bed + .3) : w - UP + Math.sin(W.t * 1.9) * .04, h = Math.min(dt, .034); m.vy += ((ty - m.y) * 34 - m.vy * 8.5) * h; m.y += m.vy * h; m.air = 0; m.top = m.y; m.under = m.y < w - UP - .5 ? 1 : 0;
    // arms
    const go = v > .8, r = down ? .85 : go ? .95 : .5, p0 = s.ph; s.ph += dt * r; if (go && !down && Math.floor(p0 * 2) !== Math.floor(s.ph * 2)) { const e = Math.floor(s.ph * 2) % 2 ? 1 : -1, c = Math.cos(m.face), S = Math.sin(m.face), x = m.x + S * .75 + c * e * .24, z = m.z + c * .75 - S * e * .24; G.bits.burst({ x, y: w + .04, z }, 4, { c: BLUE, sp: 1.2, up: 1.8, s: .06, g: 12, life: .4 }); ring(x, w, z, .62, .8, .24); RH.audio.fx('stroke'); } else if (!go && Math.floor(p0 * 1.6) !== Math.floor(s.ph * 1.6)) ring(m.x, w, m.z, 1.5, 1.6, .22);
    if (go && !down && (s.kt = (s.kt || 0) - dt) < 0) { s.kt = .15; const e = Math.random() - .5; G.bits.burst({ x: m.x - Math.sin(m.face) * 1.0 + e * .3, y: w + .03, z: m.z - Math.cos(m.face) * 1.0 + e * .2 }, 2, { c: BLUE, sp: .7, up: 1.5, s: .055, g: 11, life: .34 }); }
    lab(down || m.under ? 'HAUT' : s.edge ? 'SORTIE' : 'PLONGE');
    // far enough in to put your feet down
    const foot = down ? bed : Math.max(bed, W.ground(m.x, w - .9, m.z)); if (!down && foot > w - STAND) { const y = foot; SW.leave(m); m.y = Math.max(m.y, y - .02); if (y > m.y) m.y = y; }
  },
  kind: (m) => m.swim.under > 0 || m.under ? 'under' : Math.hypot(m.vx, m.vz) > .75 ? 'crawl' : 'tread',
  // you can't see through the top of it, so when you're under it's the shape of you, going by
  show(m) { const r = m.J.root, s = r.scale.x; if (m.swim && m.under) { r.position.y = m.swim.w + .03; r.scale.y = s * .05; } else if (r.scale.y !== s) r.scale.y = s; }
};

// ================= New Avalon: the sea, off the end of town
const WAIT = ['ATTENDS', 'ATTENDS', 'ATTENDS', 'ATTENDEZ ENCORE', 'ATTENDEZ. MERCI'];
RH.CITY.D.push(function sea(C) {
  const { B, W } = C, P = RH.props, K = 0x17151c, WH = 0xf0ead8, Y = 0xf2c230, IR = 0x3a3e4c, S0 = -1.3; void P;
  W.water((x, z) => x > 118 && z > -440 && z < 170 ? S0 : null, { lim: [100, -426, 336, 144] }); B.solid(122.6, -6, -28, 131.4, 0, 13);
  // a traffic island. That's what it says on the map
  { const x = 158, z = -46, y = -.92; B.box(x, S0 - 2, z, 9, y - S0 + 2, 4.4, 0x8a8494, { pat: 'conc', top: 0x6e6a82, topPat: 'slab' }); B.solid(x - 4.5, -6, z - 2.2, x + 4.5, y, z + 2.2); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.box(x - 4 + i, S0, z + s * 2.2, .98, y - S0 + .06, .16, i % 2 ? K : WH);
    B.push(x - 3.6, y, z); B.cyl(0, 0, 0, .34, .5, IR, { n: 10 }); B.box(0, .5, 0, .62, 1.1, .5, Y, { emi: 1.1 }); B.cyl(0, .82, .27, .22, .02, 0x3a7ab0, { n: 14 }); B.push(0, .84, .3, 0, 1, PI / 2); B.pop(); B.pop(); B.solid(x - 4, y, z - .4, x - 3.2, y + 1.6, z + .4); C.sign(['SERREZ À GAUCHE', 'TENEZ', 'GAUCHE'], x - 3.6, y + 1.9, z + .28, 0, .09, WH, { w: 1.6 });
    C.lamp(x + 3.4, z - 1.4, 0, { y, col: 0xffc070 }); B.push(x + 1.2, y, z - 1.4); B.box(0, .42, 0, 2, .08, .5, 0x8a5a34, { pat: 'plank' }); B.box(0, .62, -.24, 2, .4, .07, 0x8a5a34, { pat: 'plank' }); for (const s of [-1, 1]) B.box(s * .85, 0, 0, .1, .44, .46, IR); B.pop(); B.solid(x + .2, y, z - 1.7, x + 2.2, y + .5, z - 1.1);
    B.cyl(x - 1.4, y, z + 1.4, .07, 2.9, IR, { n: 6, solid: 1 }); B.box(x - 1.4, y + 2.1, z + 1.46, .42, .95, .26, K); B.box(x - 1.4, y + 2.6, z + 1.6, .24, .3, .03, 0xff4a3a, { emi: 2.4 }); B.box(x - 1.4, y + 2.2, z + 1.6, .24, .3, .03, 0x24443a); B.box(x - 1.4, y + 1.1, z + 1.5, .26, .34, .16, Y); W.light({ x: x - 1.4, y: y + 2.4, z: z + 2.4, col: 0xff5a3a, int: 1.6, range: 7 });
    let n = 0; W.door({ x: x - 1.4, z: z + 1.4, y, r: 1.3, label: 'APPUYEZ', fn: () => { RH.audio.fx('tap'); RH.ui.toast(WAIT[n++ % 5], 1.8); } }); const f = C.folk('tourist', 'HOMME QUI ATTEND POUR TRAVERSER', x + .1, z + .9, .2, ['J’ai appuyé en 1983.|YOU: C’est la mer. Il n’y a rien qui arrive.|C’est ce qu’ils VEULENT te faire croire.', 'Ça va être à nous d’une minute à l’autre.|YOU: Vous pourriez nager.|Au rouge ?', '*Il regarde à droite. Il regarde à gauche. Il regarde encore à droite. Il est très prudent.'], { mask: 0 }); f.y = y; f.J.root.position.y = y;
  }
  // she goes out every night. She's never been seen coming back, but there she is
  { const n = W.npc('okafor', 140, S0 - UP, 6, 0, { i: 2, name: 'NAGEUSE DE NUIT', r: 3, stay: 1, pose: 'crawl', talk: () => RH.chat([[['NAGEUSE DE NUIT', 'Elle est bonne, une fois dedans.'], ['YOU', 'Vous êtes là depuis combien de temps ?'], ['NAGEUSE DE NUIT', 'Depuis jeudi.']], [['NAGEUSE DE NUIT', 'Ne regarde pas en bas, mon chou.'], ['YOU', 'Pourquoi ?'], ['NAGEUSE DE NUIT', 'C’est malpoli. Ça dort.']], [['NAGEUSE DE NUIT', 'Si quelque chose t’attrape le pied, dis juste « pas aujourd’hui, merci ». C’est très bien élevé.']]][(n.k = (n.k || 0) + 1) % 3]) }); let a = 0, k = 0; W.tick((dt) => { if (RH.talking === n) { n.pose = 'tread'; return; } n.pose = 'crawl'; a += dt * .19; const X = n.x, Z = n.z; n.x = 143 + Math.sin(a) * 9; n.z = 18 + Math.sin(a * 2) * 7; n.face = n.base = Math.atan2(n.x - X, n.z - Z); if ((k += dt) > .55 && Math.hypot(n.x - RH.me.x, n.z - RH.me.z) < 34) { k = 0; ring(n.x + Math.sin(n.face) * .7, S0, n.z + Math.cos(n.face) * .7, .8, 1, .28); } }); }
  for (const [x, z, c] of [[139, -62, 0xc0503a], [149, 46, 0x3a8a6a], [170, -12, 0xc0503a]]) { B.cyl(x, S0 - .5, z, .8, .9, c, { n: 10 }); B.cyl(x, S0 + .4, z, .6, 1.3, c, { n: 8, taper: .3 }); B.blob(x, S0 + 1.9, z, .3, .34, .3, 0xffd070, { e: 1, emi: 2.6 }); B.solid(x - .8, -4, z - .8, x + .8, S0 + .4, z + .8); }
  // what's been dropped, thrown in, or left there for you
  for (const l of [['watch', 123.5, -52, 'Quarante montres attachées ensemble. Elles sont toutes à l’heure. Elles disent toutes 2:07.', 4], ['case', 125, 26, 'Une mallette. Elle est pleine de mer. Tu gardes la poignée.', 3], ['trumpet', 140, 32, 'Une trompette. Il y a un poisson dedans. Tu remets le poisson par l’autre bout.', 4], ['sign', 134.5, -20, 'Un panneau : PLONGÉE INTERDITE. Tu n’as pas pu le voir. Tu plongeais.', 3], ['keys', 163.5, -49, 'Les clés de quelqu’un. L’étiquette dit LES TIENNES.', 5], ['heart', 171, 22, 'Un cœur en fer-blanc, qui tourne encore. Il te va.', 0], ['shoe', 120.4, 60, 'Une chaussure gauche. Elle attendait la droite. Lui aussi.', 3], ['tape', 152, 74, 'Une cassette. Tu la portes à ton oreille. C’est la mer, qui imite une cassette.', 4]]) W.sunk('av_' + l[0], l[1], l[2], l[3], l[4], l[0] === 'heart' ? { fn: () => { const f = RH.S.f; f.hp = (f.hp || 0) + 1; RH.S.hp = RH.hpMax(); } } : {});
  // it's only asleep
  { const V = W.V, o = { emi: .5 }, y = S0 + .02, c = 0x5ab0c8, arc = (cx, cz, rx, rz, a0, a1, w) => { let p = null; for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14, q = [cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz]; if (p) V.rod(p, q, w, c, { n: 3, ...o }); p = q; } }; for (const s of [-1, 1]) { arc(152 + s * 11, 4, 7, 3.4, 0, PI, .3); for (let i = 1; i < 7; i++) { const a = i * PI / 7, X = 152 + s * 11 + Math.cos(a) * 7, Z = 4 + Math.sin(a) * 3.4; V.rod([X, y, Z], [X + Math.cos(a) * 1.4, y, Z + 1.6], .16, c, { n: 3, ...o }); } } arc(152, 14, 2.6, 1.6, .2, PI - .2, .24); arc(152, 22, 9, 3.4, .15, PI - .15, .34); arc(152, 8, 27, 26, 0, PI * 2, .3); }
});
})();
