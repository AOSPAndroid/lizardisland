// The projector. Short films, twenty to forty-five seconds, each on a small stage of its own that's thrown away afterwards.
// While one's running the game isn't: nothing out there takes a step, so when the lights come up it's all exactly where you left it.
//   RH.FILMS.gone = { t: 'THE LAST BROADCAST', n: 1, when: (s) => s.f.vx_tv && s.f.out, music: 'gone', hit: 15, wall: '…', sets: {…}, lines: [[5.6, 'IRIS VOX', '…']], shots: [{ s: 5, set: 'studio', cam: […], init(st, f) {}, tick(st, t, dt, f) {} }] }
//   RH.film.play('gone')
// The films themselves are in films1.js, films2.js and films3.js.
(() => {
const T = THREE, G = RH.gfx, ui = RH.ui, { clamp, lerp, damp, ang, el, $ } = RH, PI = Math.PI, V3 = T.Vector3, Q4 = T.Quaternion, hyp = Math.hypot, sm = RH.sm, S = () => RH.S, isF = (f) => typeof f === 'function', esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FILMS = RH.FILMS ||= {}, SETS = {}, F = RH.film = { auto: true, SETS };
let cur = null, K = null;

// ---- numbers that go from one thing to another
const EASE = { lin: (u) => u, io: (u) => u * u * (3 - 2 * u), in: (u) => u * u, out: (u) => 1 - (1 - u) * (1 - u), back: (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, hold: (u) => u < 1 ? 0 : 1 };
const mixv = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u);
// key([[0, 1], [2, 5, 'out']], t): the way of getting there is written on where it's going. 'io' if you don't say
const key = F.key = (l, t) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) { const a = l[i - 1], b = l[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return mixv(a[1], b[1], (EASE[b[2]] || EASE.io)(u)); } return l[l.length - 1][1]; };
// one smooth line through all of them. go: it's already moving when you join it, and still is when you leave
const glide = (l, t, go) => {
  const n = l.length; if (n === 1 || t <= l[0][0] && !go) return l[0][1]; if (t >= l[n - 1][0] && !go) return l[n - 1][1]; let i = 0; while (i < n - 2 && t >= l[i + 1][0]) i++;
  const A = l[i], B = l[i + 1], d = Math.max(1e-6, B[0] - A[0]), u = clamp((t - A[0]) / d), o = []; for (let j = 0; j < A[1].length; j++) { const sec = (B[1][j] - A[1][j]) / d, m = (q) => l[q][2] === 'stop' ? 0 : !q || q === n - 1 ? (go ? sec : 0) : (l[q + 1][1][j] - l[q - 1][1][j]) / (l[q + 1][0] - l[q - 1][0]), a = m(i) * d, b = m(i + 1) * d, u2 = u * u, u3 = u2 * u; o.push((2 * u3 - 3 * u2 + 1) * A[1][j] + (u3 - 2 * u2 + u) * a + (3 * u2 - 2 * u3) * B[1][j] + (u3 - u2) * b); } return o;
};
// wherever that is: a list of three, somebody's face, a thing, or a function that says
const w3 = new V3(), spot = (o, out = w3) => { if (isF(o)) o = o(); if (!o) return out.set(0, 0, 0); if (Array.isArray(o)) return out.set(o[0], o[1], o[2]); if (o.eyes) return o.eyes(out); if (o.isObject3D) return o.getWorldPosition(out); return out.set(o.x || 0, o.y || 0, o.z || 0); };

// ---- what the light's doing. A stage starts from one of these: is: 'night'
const ENV = F.ENV = {
  night: { rain: 1, sky: 1, wet: 1, ssr: 1, near: 24, den: .0125, deep: -99, deepK: 0, inks: [0x0b0a12, 0x3f4fae, 0xf7edd6, 8.6, .13], hemi: [0x6a7ae0, 0x241a34, .16], moon: [0x90a8ff, .24], dir: [-14, 24, 13], bed: { rain: .05 } },
  day: { rain: 0, sky: 1, dawn: 1, wet: 0, ssr: 0, near: 40, den: .008, deep: -99, deepK: 0, inks: [0x2a2030, 0xd8a060, 0xfff4da, 6.4, .4], hemi: [0xc8dcf4, 0x9a7a58, .62], moon: [0xffe0a0, 1.5], dir: [-7, 15, 10], bed: {} },
  room: { rain: 0, sky: 0, wet: 0, ssr: 0, near: 36, den: .02, deep: -99, deepK: 0, inks: [0x16141e, 0xe8944a, 0xf7edd9, 8, .24], hemi: [0xa0a8e0, 0x5a3a40, .22], moon: [0x9fb4ff, .16], dir: [-7, 15, 9], bed: { room: .04 } },
  real: { rain: 0, sky: 0, wet: .15, ssr: 0, near: 30, den: .02, deep: -99, deepK: 0, inks: [0x0a1014, 0x6a8a96, 0xeef2ee, 8, .16], hemi: [0xb8d0dc, 0x20282c, .2], moon: [0xd0e8f4, .14], dir: [-6, 18, 9], bed: { hum: .012, room: .03 } }
};
// how the picture itself looks: colour, contrast, how much lighter, grain, lines, flicker, weave, dark corners, and what it's tinted
const LOOKS = F.LOOKS = {
  now: [1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  1999: [1.12, .94, .035, .035, .16, .02, 0, .25, 1.09, 1.0, .84],
  1961: [0, 1.12, .015, .13, 0, .10, .0035, .7, 1, .985, .95],
  real: [.62, 1.04, -.01, .012, 0, 0, 0, .3, .93, 1.0, 1.05]
};
const LK = { fA: { value: new T.Vector4(1, 1, 0, 0) }, fB: { value: new T.Vector4(0, 0, 0, 0) }, fT: { value: new V3(1, 1, 1) }, fL: { value: 200 } };
let press0 = null, press1 = null; const SOBER = (u) => u.ca ? { ca: { value: new T.Vector4(0, 0, 0, 0) }, cb: { value: new T.Vector4(0, 0, 0, 0) }, cc: { value: new T.Vector4(1, 1, 1, 1) }, cd: { value: new T.Vector4(0, 0, 0, 0) } } : {}; // whatever you've had (js/chem.js), the film hasn't
// the same press the game's printed on, with one more plate on it
const press = () => {
  const m = G.pOut.m, s = m.fragmentShader; if (press0 === s) return press1; press0 = s; press1 = null; const a = /vec2 u=v([,;])/, b = 'gl_FragColor=vec4(c*fade,1.);'; if (!a.test(s) || s.split(b).length !== 2) { console.warn('film', 'the press has changed, so films will look like the game does'); return null; }
  const fs = s.replace('void main(){', 'uniform vec4 fA,fB;uniform vec3 fT;uniform float fL;\nvoid main(){ float f18=floor(uTime*18.);').replace(a, 'vec2 u=v+fB.z*(vec2(h21(vec2(f18,3.)),h21(vec2(f18,5.)))-.5)$1')
    .replace(b, `{ float g=lm(c); c=mix(vec3(g),c,fA.x)*fT; c=(c-.5)*fA.y+.5+fA.z; c*=1.+fB.y*(h21(vec2(floor(uTime*13.),1.))-.5); c*=1.-fB.x*(.5+.5*sin(v.y*fL*6.2832)); c+=(h21(floor(gl_FragCoord.xy/max(1.,dot_*.45))+f18*7.1)-.5)*fA.w;
  if(fB.z>0.) c+=step(.86,h21(vec2(floor(uTime*9.),9.)))*step(abs(v.x-h21(vec2(floor(uTime*9.),7.))),.0008)*.2; c*=1.-fB.w*smoothstep(.22,.78,length(v-.5)); }
  gl_FragColor=vec4(max(c,0.)*fade,1.);`);
  const sc = new T.Scene(), u = { ...G.pOut.u, ...SOBER(G.pOut.u), ...LK }, q = new T.Mesh(G.pOut.s.children[0].geometry, new T.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false })); q.frustumCulled = false; sc.add(q); return press1 = { s: sc, u, m: q.material };
};
const setLook = (k) => { const l = Array.isArray(k) ? k : LOOKS[k] || LOOKS.now; LK.fA.value.set(l[0], l[1], l[2], l[3]); LK.fB.value.set(l[4], l[5], l[6], l[7]); LK.fT.value.set(l[8], l[9], l[10]); LK.fL.value = Math.min(240, G.ch / 3.4); };

// ---- the room the stages stand in: its own sky, its own moon, its own lamps, as many as the game's got so nothing has to be made ready twice
const kit = () => {
  if (K) return K; const s = new T.Scene(), h = new T.HemisphereLight(0xffffff, 0x222222, .3), m = new T.DirectionalLight(0xffffff, .5); m.castShadow = true; m.shadow.mapSize.copy(G.moon.shadow.mapSize); Object.assign(m.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 80 }); m.shadow.bias = G.moon.shadow.bias; m.shadow.normalBias = G.moon.shadow.normalBias; s.add(h, m, m.target); const pts = G.points.map(() => { const l = new T.PointLight(0xffffff, 0, 10, 1.6); s.add(l); return l; });
  const sm0 = RH.sky.material, sk = new T.Mesh(RH.sky.geometry, sm0.clone()); for (const k of ['top', 'low', 'key', 'b', 'uTime']) sk.material.uniforms[k] = sm0.uniforms[k]; sk.frustumCulled = false; sk.renderOrder = -1; const bits = new G.Bits(), rain = G.weather(420); s.add(sk, bits.mesh, rain); return K = { scene: s, hemi: h, moon: m, points: pts, sky: sk, bits, rain };
};
const unkit = () => { if (!K) return; const k = K; K = null; k.moon.shadow.dispose(); k.bits.mesh.geometry.dispose(); k.bits.mat.dispose(); k.rain.geometry.dispose(); k.rain.material.dispose(); k.sky.material.dispose(); };

// ---- somebody in a film. They do what's on their list, when it says
const E1 = new T.Euler(), q1 = new Q4(), q2 = new Q4(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3(), a5 = new V3(), a6 = new V3();
const xz = (p, y) => p.length > 2 ? { x: p[0], y: p[1], z: p[2] } : { x: p[0], y, z: p[1] };
class Actor {
  constructor(st, who, o = {}) {
    if (typeof who === 'string' && !RH.cast[who]) throw Error('nobody called ' + who); const J = typeof who === 'string' ? RH.cast[who](o.i) : who; Object.assign(this, { st, J, n: o.n || '', o, p0: o.at ? xz(o.at, 0) : { x: 0, y: 0, z: 0 }, f0: o.face || 0, pose: o.pose || 'idle', steps: [], legs: [], face: o.face || 0, x: 0, y: 0, z: 0, clean: [], talk: 0, w: { R: 0, L: 0, look: 0 } });
    if (o.s) J.root.scale.setScalar(o.s); st.root.add(J.root); st.cast.push(this); this.put(0);
  }
  // a new list. Times are seconds into the shot; where they are now is where they start, unless it says
  do(list) {
    this.p0 = { x: this.x, y: this.y, z: this.z }; this.f0 = this.face; return this.plan(list);
  }
  plan(list) {
    let p = this.p0; this.legs = []; this.steps = list.map(([t0, k, o]) => ({ ...(o === null || o === undefined || Array.isArray(o) || typeof o !== 'object' || o.eyes || o.isObject3D ? { to: o } : o), t0, k })).sort((a, b) => a.t0 - b.t0);
    for (const s of this.steps) {
      if (s.k === 'at') { const a = xz(s.at || s.to, p.y); this.legs.push({ t0: s.t0, t1: s.t0, l: [a, a], d: [0, 0], v: 0 }); p = a; }
      else if (s.k === 'walk' || s.k === 'run') { const e0 = this.where(s.t0); p = { x: e0.x, y: e0.y, z: e0.z }; const l = [p, ...(Array.isArray(s.to[0]) ? s.to : [s.to]).map(q => p = xz(q, p.y))], d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + hyp(l[i].x - l[i - 1].x, l[i].z - l[i - 1].z)); const L = d[d.length - 1], v = s.by ? L / Math.max(.05, s.by - s.t0) : s.v || (s.k === 'run' ? 4.6 : 1.25); this.legs.push({ t0: s.t0, t1: s.t0 + L / v, l, d, v }); }
    } return this;
  }
  // more for the list they've got
  add(...list) { return this.plan([...this.steps.map(s => [s.t0, s.k, s]), ...list]); }
  where(t) { let g = null; for (const l of this.legs) if (l.t0 <= t) g = l; if (!g) return { ...this.p0, v: 0 }; const L = g.d[g.d.length - 1], u = g.v ? Math.min(L, (t - g.t0) * g.v) : L; let i = 1; while (i < g.d.length - 1 && u > g.d[i]) i++; const A = g.l[i - 1], B = g.l[i], q = clamp((u - g.d[i - 1]) / Math.max(1e-6, g.d[i] - g.d[i - 1])), on = t < g.t1 && L > 1e-4; return { x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q), z: lerp(A.z, B.z, q), v: on ? g.v : 0, a: L > 1e-4 ? Math.atan2(B.x - A.x, B.z - A.z) : undefined, t0: g.t0 }; }
  put(t) { const p = this.where(t); this.x = p.x; this.y = p.y; this.z = p.z; this.J.root.position.set(p.x, p.y, p.z); this.J.root.rotation.y = this.face; return p; }
  eyes(out = new V3()) { const h = this.J.head; h.updateWorldMatrix(true, false); return out.set(0, (this.J.d ? this.J.d.headS : .34) * .5, .04).applyMatrix4(h.matrixWorld); }
  hand(k = 'R', out = new V3()) { const h = this.J['h' + k]; h.updateWorldMatrix(true, false); return out.set(0, -.06, .02).applyMatrix4(h.matrixWorld); }
  // put a thing in their hand, or on any bone of them: give(thing, 'R', [0, -.1, .05], [0, 0, 0])
  give(o, k = 'R', p = [0, -.08, .03], r = [0, 0, 0]) { const b = this.J[k.length > 1 ? k : 'h' + k]; o.position.set(...p); o.rotation.set(...r); b.add(o); return o; }
  tick(t, dt, snap) {
    const J = this.J; for (const [b, q, y, z] of this.clean) { b.quaternion.copy(q); if (y !== undefined) { b.position.y = y; b.position.z = z; } } this.clean.length = 0;
    let po = this.pose, ex = null, turn, tT = -1, tr = 7, lk, rR = null, rL = null, lie = null, vis = true, nod = null; for (const s of this.steps) {
      if (s.t0 > t) break; const u = t - s.t0; switch (s.k) {
        case 'walk': case 'run': po = 'idle'; ex = lie = null; break;
        case 'at': if (s.face !== undefined) { turn = s.face; tr = 99; tT = s.t0; } break;
        case 'turn': turn = s.to; tr = s.s ? 4 / s.s : 7; tT = s.t0; break;
        case 'pose': po = s.to || s.p; ex = s; lie = null; break;
        case 'sit': po = s.work ? 'work' : s.type ? 'type' : 'sit'; ex = { ...s, h: (s.h ?? .5) / .5 }; lie = null; break;
        case 'up': po = 'idle'; ex = lie = null; break;
        case 'lie': po = 'watch'; ex = null; lie = s; break;
        case 'reach': { const q = { ...s, w: sm(0, s.s || .5, u), at: s.at || s.to }; if ((s.hand || 'R') !== 'L') rR = q; if (s.hand === 'L' || s.hand === 'B') rL = { ...q, at: s.at2 || q.at }; break; }
        case 'let': { const f = 1 - sm(0, s.s || .45, u), h = s.hand || s.to || 'B'; if (rR && h !== 'L') rR.w *= f; if (rL && h !== 'R') rL.w *= f; break; }
        case 'look': lk = s.at !== undefined ? s.at : s.to; break;
        case 'hold': if (J.held !== (s.to || null)) RH.hold(J, s.to || null); break;
        case 'nod': case 'shake': if (u < (s.s || .9)) nod = [s.k, u / (s.s || .9)]; break;
        case 'hide': vis = false; break; case 'show': vis = true; break;
        default: if (!this.odd) { this.odd = 1; console.warn('film', 'nobody knows how to ' + s.k); }
      }
    }
    const p = this.put(t); J.root.visible = vis && !this.off; if (!J.root.visible) return;
    // which way: the way they're going, unless they've been told since
    let wn = p.a !== undefined && !(tT >= p.t0) ? p.a : turn; if (wn === undefined) wn = p.a ?? this.f0; if (typeof wn !== 'number') { const q = Array.isArray(wn) && wn.length === 2 ? a1.set(wn[0], 0, wn[1]) : spot(wn, a1); wn = Math.atan2(q.x - p.x, q.z - p.z); }
    this.face = snap ? wn : this.face + ang(this.face, wn) * (1 - Math.exp(-tr * dt)); J.root.rotation.y = this.face;
    const sc = J.root.scale.x || 1, mv = p.v ? [Math.sin(p.a - this.face) * p.v / sc, Math.cos(p.a - this.face) * p.v / sc] : [0, 0], h = this.talk > 0 && po === 'idle' && !rR && !rL && this.o.hands !== 0 ? 'talk' : po, st = { ...(ex || {}), k: p.v ? 'walk' : h, mv, v: 0, look: undefined };
    if (st.tool === undefined && J.held && RH.HOLD && RH.HOLD[J.held]) st.tool = J.held; if (snap) for (let i = 0; i < 4; i++) RH.pose(J, st, t, .5); else RH.pose(J, st, t, dt);
    const keep = (b, pos) => this.clean.push([b, b.quaternion.clone(), ...(pos ? [b.position.y, b.position.z] : [])]);
    if (lie) { keep(J.body, 1); J.body.rotation.set(-PI / 2, 0, 0); J.body.position.y = (lie.h ?? .5) / sc + .13; J.body.position.z = J.hipY || .9; for (const [k, e] of [['L', -.1], ['R', .1]]) { keep(J['a' + k]); keep(J['f' + k]); J['a' + k].rotation.set(0, 0, e); J['f' + k].rotation.set(-.08, 0, 0); } if (J.sh) J.sh.visible = false; }
    J.root.updateMatrixWorld(true);
    // eyes first, then the head after them
    const L = this.w; L.look = snap ? (lk ? 1 : 0) : damp(L.look, lk ? 1 : 0, 6, dt); if (lk) this.lkp = spot(lk, this.lkp || new V3()).clone(); if (L.look > .01 && this.lkp || nod || this.talk > 0) {
      keep(J.neck); keep(J.head); if (this.lkp && L.look > .01) { J.neck.getWorldPosition(a1); a2.copy(this.lkp).sub(a1); a2.y -= .14 * sc; const d = a2.length(); a2.transformDirection(m1.copy(J.rib.matrixWorld).invert()); void d; const yw = clamp(Math.atan2(a2.x, a2.z), -1.25, 1.25), pt = clamp(-Math.atan2(a2.y, hyp(a2.x, a2.z)), -.8, .8); this.yw = snap || this.yw === undefined ? yw : damp(this.yw, yw, 8, dt); this.pt = snap || this.pt === undefined ? pt : damp(this.pt, pt, 8, dt); for (const [b, k] of [[J.neck, .4], [J.head, .6]]) b.quaternion.slerp(q1.setFromEuler(E1.set(this.pt * k, this.yw * k, 0, 'YXZ')), L.look); }
      if (nod) { const u = nod[1], a = Math.sin(u * PI * 4) * Math.sin(u * PI) * .22, n = nod[0] === 'nod'; J.head.quaternion.multiply(q1.setFromEuler(E1.set(n ? a : 0, n ? 0 : a, 0, 'XYZ'))); } if (this.talk > 0) J.head.quaternion.multiply(q1.setFromEuler(E1.set(Math.sin(t * 13) * .035 + Math.sin(t * 7.3) * .03, Math.sin(t * 3.1) * .04, 0, 'XYZ')));
    }
    if (rR) this.arm('R', spot(rR.at, a6), rR.w, keep, rR); if (rL) this.arm('L', spot(rL.at, a6), rL.w, keep, rL);
  }
  // shoulder to elbow to hand, so the hand's on it. As far as an arm goes, and no further
  arm(s, to, w, keep, o) {
    const J = this.J, c = J['c' + s], a = J['a' + s], f = J['f' + s], h = J['h' + s], l = J.d.arm, k = s === 'R' ? 1 : -1; if (w < .002) return; keep(a); keep(f); keep(h); c.updateWorldMatrix(true, false); m1.copy(c.matrixWorld).invert(); a1.copy(to).applyMatrix4(m1).sub(a.position); if (o.elbow) a3.set(...o.elbow); else a3.set(.35 * k, -1, -.35);
    let d = a1.length(); a1.divideScalar(d || 1); d = clamp(d - .07, l * .35, l * 1.985); const b = -2 * Math.acos(clamp(d / (2 * l), -1, 1)), cb = Math.cos(b / 2), sb = Math.sin(-b / 2); a2.copy(a3).addScaledVector(a1, -a3.dot(a1)); if (a2.lengthSq() < 1e-5) a2.set(0, 0, -1).addScaledVector(a1, a1.z); a2.normalize(); a4.crossVectors(a1, a2);
    m1.makeBasis(a4, a1, a2); m2.makeBasis(a5.set(1, 0, 0), a4.set(0, -cb, sb), a3.set(0, -sb, -cb)); q1.setFromRotationMatrix(m1).multiply(q2.setFromRotationMatrix(m2).invert()); a.quaternion.slerp(q1, w); f.quaternion.slerp(q2.setFromEuler(E1.set(b, 0, 0, 'XYZ')), w); if (o.wrist) h.quaternion.slerp(q2.setFromEuler(E1.set(o.wrist[0], o.wrist[1], o.wrist[2], 'XYZ')), w); J.root.updateMatrixWorld(true);
  }
}

// ---- a stage. It's got everything a place in the game has that hasn't to do with being walked about in: part, light, cone, tick, power
const Stage = function (name, d, f) {
  this.env = { floor: 0, cam: {}, ...ENV[d.is || 'night'], ...(isF(d.env) ? d.env(S()) : d.env || {}) }; Object.assign(this, { id: 'film', name, def: { set: 'film' }, film: f, t: 0, ts: 0, L: [], pins: [], npcs: [], doors: [], triggers: [], foes: [], ticks: [], zones: [], spawns: {}, haunts: [], cams: [], calm: [], group: new Array(24).fill(1), root: new T.Group(), cast: [], belief: 0 }); this.root.visible = false;
  this.B = new RH.Builder(); this.V = new RH.Builder(); inside(this, () => d.build(this.B, this, f)); const still = (m) => { m.userData.still = 1; this.root.add(m); }; if (this.B.tris.length) still(this.B.mesh(undefined, 26)); if (this.V.tris.length) still(this.V.mesh(G.matVeil)); this.solids = this.B.solids; this.B = this.V = null;
};
Stage.prototype = Object.create(RH.Area.prototype, { constructor: { value: Stage } });
Object.assign(Stage.prototype, {
  actor(who, o) { return new Actor(this, who, o); },
  // move something about: move(thing, t, { p: [[0, [x, y, z]], …], r: […], s: […] })
  move(o, t, k) { if (k.p) o.position.set(...key(k.p, t)); if (k.r) o.rotation.set(...key(k.r, t)); if (k.s) { const v = key(k.s, t); Array.isArray(v) ? o.scale.set(...v) : o.scale.setScalar(Math.max(1e-4, v)); } return o; },
  // a lot of people, a long way off: shapes with nothing on them, all one thing to draw. [[x, z, face, size], …]
  crowd(l, o = {}) { return this.part((B) => { B.flat = 1; l.forEach(([x, z, f = 0, s = 1], i) => { const h = (.94 + RH.rnd(i * 7 + 3) * .14) * s, c = Array.isArray(o.col) ? o.col[i % o.col.length] : o.col ?? 0x15131c; B.push(x, o.y || 0, z, f, h); B.box(0, .02, 0, .34, .82, .22, c, { taper: 1.15 }); B.box(0, .78, 0, .46, .64, .26, c, { taper: .86 }); if (o.arms) for (const q of [-1, 1]) B.rod([q * .22, 1.36, 0], [q * .34, o.arms === 'up' ? 1.95 : .86, .06], .055, c); B.blob(0, 1.6, .01, .27, .32, .28, c, { e: 1, u: 7, v: 5 }); B.pop(); }); }, G.matFlat); },
  // windows, all drawn at once: [[x, y, z, w, h, turn], …]. on(i, 0..1), all(0..1), tint(i, colour)
  windows(l, o = {}) {
    const g0 = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = g0.index; g.setAttribute('position', g0.attributes.position); const n = l.length, A = new Float32Array(n * 4), D = new Float32Array(n * 4), C = new Float32Array(n * 4), c0 = G.lin(o.col ?? 0x8fb8ff); l.forEach(([x, y, z, w = 1, h = 1.3, r = 0], i) => { A.set([x, y, z, r], i * 4); D.set([w, h, 0, 0], i * 4); C.set([...c0, o.lit ?? 0], i * 4); });
    const at = (k, a) => { const q = new T.InstancedBufferAttribute(a, 4); g.setAttribute(k, q); return q; }; at('a', A); at('b', D); const cc = at('c', C); cc.setUsage(T.DynamicDrawUsage); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { k: { value: o.k ?? .8 }, f: { value: new V3(...G.lin(o.off ?? 0x0c0e18)) }, uFog: G.u.uFog, uFogCol: G.u.uFogCol, uEye: G.u.uEye }, vertexShader: 'attribute vec4 a,b,c;varying vec4 vc;varying vec2 q;varying vec3 w;void main(){vc=c;q=position.xy;float s=sin(a.w),o=cos(a.w);vec3 p=vec3(position.x*b.x,position.y*b.y,0.);p=vec3(p.x*o,p.y,-p.x*s)+a.xyz;vec4 z=modelMatrix*vec4(p,1.);w=z.xyz;gl_Position=projectionMatrix*viewMatrix*z;}', fragmentShader: 'varying vec4 vc;varying vec2 q;varying vec3 w;uniform float k;uniform vec3 f,uFogCol,uEye;uniform vec4 uFog;void main(){vec3 c=mix(f,vc.rgb*k*(.8+.4*(q.y+.5)),vc.a);float b=step(abs(q.x),.028)+step(abs(q.y-.04),.022);c*=1.-.8*min(1.,b);float d=1.-exp(-max(0.,length(w-uEye)-uFog.x)*uFog.y);gl_FragColor=vec4(mix(c,uFogCol,clamp(d,0.,.97)),0.);}' })); m.frustumCulled = false; m.userData.mine = 1; this.root.add(m); g0.dispose();
    return { mesh: m, n, on: (i, v) => { if (C[i * 4 + 3] !== v) { C[i * 4 + 3] = v; cc.needsUpdate = true; } }, all(v) { for (let i = 0; i < n; i++) this.on(i, v); }, tint(i, col) { C.set(G.lin(col), i * 4); cc.needsUpdate = true; } };
  },
  // the light, changed until the next shot. Only what's in there
  set(e) { Object.assign(this.env, e); this.dirty = 1; return this; },
  ends() { this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); if (o.userData.mine) o.material.dispose(); }); for (const l of this.L) l.slot = -1; }
});
F.set = (n, d) => SETS[n] = d;
const inside = (st, f) => { const w = RH.W; if (st) RH.W = st; try { return f(); } finally { RH.W = w; } };

const tint = (c, v) => { const l = G.lin(c), q = l[0] * .3 + l[1] * .55 + l[2] * .15 + 1e-4; v.set(...l.map(a => Math.min(5, a / q))); };
const light = (e, st) => { // the same as when you walk into a place, on the stage's own lamps
  const U = G.u, k = kit(), u = k.sky.material.uniforms; U.uFog.value.set(e.near, e.den, e.deep ?? -99, e.deepK || 0); U.uWet.value = e.wet; k.hemi.color.set(e.hemi[0]); k.hemi.groundColor.set(e.hemi[1]); k.hemi.intensity = e.hemi[2]; k.moon.color.set(e.moon[0]); k.moon.intensity = e.moon[1]; k.rain.visible = e.rain > 0; k.rain.geometry.setDrawRange(0, Math.round(420 * Math.min(1, e.rain)) * 2); k.rain.material.uniforms.dry.value.set(...(e.dry || [0, 0, 0, 0])); G.pPlate.u.ssr.value = G.noWet ? 0 : e.ssr; G.inks(e.inks); tint(e.skyc ?? 0x4a5aa8, U.uSkyTop.value); tint(e.skyl ?? e.skyc ?? 0x8a6aa0, U.uSkyLow.value); k.sky.visible = !!e.sky; u.dawn.value = e.dawn || 0; u.stars.value = e.stars || 0; u.eyeo.value = u.grd.value = 0; U.uGroup.value = st.group; U.uCut.value = 0; st.dirty = 0;
};

// ---- what you hear that isn't a tune: a few beds, a note, and a hiss
let bus = null, beds = {}; const loud = () => S().opt.sound ? .8 : 0;
const BED = { rain: ['bandpass', 2400, .4], wind: ['bandpass', 420, 1.1], sea: ['lowpass', 380, .5], room: ['lowpass', 150, .7], tape: ['highpass', 3800, .3], crowd: ['bandpass', 620, .9], hum: 0 };
const hear = () => { const C = RH.audio.ctx; if (!C || C.state !== 'running') return null; if (!bus || bus.context !== C) { bus = C.createGain(); bus.gain.value = 0; bus.connect(C.destination); beds = {}; } return C; };
const bedOn = (k, v, fade = .5) => { if (!(k in BED)) return; const C = hear(); if (!C || !RH.audio.noise) return; let b = beds[k]; if (!b) { if (!v) return; const g = C.createGain(), n = [], l = C.createBiquadFilter(); g.gain.value = 0; if (BED[k]) { const s = C.createBufferSource(); s.buffer = RH.audio.noise; s.loop = true; l.type = BED[k][0]; l.frequency.value = BED[k][1]; l.Q.value = BED[k][2]; s.connect(l); s.start(0, Math.random() * 2); n.push(s); } else { l.type = 'lowpass'; l.frequency.value = 260; for (const f of [50, 100.4]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(l); o.start(); n.push(o); } } l.connect(g); g.connect(bus); b = beds[k] = { g, n }; } b.g.gain.setTargetAtTime(v, C.currentTime, fade / 2.5); };
const bedsTo = (o, fade) => { for (const k in BED) if (beds[k] || o[k]) bedOn(k, o[k] || 0, fade); };
const quiet = () => { const b = bus, n = Object.values(beds).flatMap(q => q.n); beds = {}; bus = null; if (!b) return; const t = b.context.currentTime; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0, t, .08); setTimeout(() => { for (const q of n) try { q.stop(); } catch (e) { } b.disconnect(); }, 700); };
const envl = (C, s, d, o) => { const t = C.currentTime + (o.dl || 0), g = C.createGain(), a = o.a ?? .005; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v ?? .12, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(d, a + .01)); let n = s; if (o.lp || o.f) { const l = C.createBiquadFilter(); l.type = o.lp ? 'lowpass' : 'bandpass'; l.frequency.setValueAtTime(o.lp || o.f, t); if (o.fto) l.frequency.exponentialRampToValueAtTime(o.fto, t + d); l.Q.value = o.q ?? .8; s.connect(l); n = l; } n.connect(g); g.connect(bus); if (s.buffer) s.start(t, Math.random() * 2); else s.start(t); s.stop(t + d + .05); };
const tone = (f, d, o = {}) => { const C = hear(); if (!C) return; const s = C.createOscillator(), t = C.currentTime + (o.dl || 0); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + d); envl(C, s, d, o); };
const hiss = (d, f, o = {}) => { const C = hear(); if (!C || !RH.audio.noise) return; const s = C.createBufferSource(); s.buffer = RH.audio.noise; s.loop = true; envl(C, s, d, { ...o, f, fto: o.to }); };
// the rain outside, and the rest of what's going on out there. It comes back by itself, the next time the game listens
const hushed = () => { const A = RH.audio, m = RH.music, was = A.still; if (!A.ctx) return; try { RH.music = undefined; A.still = 1; A.tick(0); } finally { A.still = was; RH.music = m; } };

// ---- what's in front of the picture: the two black bars, the words, and the way out
const CSS = `body.film #ui, body.film #marks, body.film #ui * { visibility: hidden !important; }
#film { position: fixed; inset: 0; z-index: 40; overflow: hidden; touch-action: none; color: var(--ink); cursor: default; }
#film > * { position: absolute; } #film .bar { left: 0; right: 0; background: #0d0b0c; } #film .bar.a { top: 0; height: var(--ba); } #film .bar.b { bottom: 0; height: var(--bb); }
#film .blk { inset: 0; background: #0d0b0c; opacity: 0; pointer-events: none; } #film .sl { left: 0; top: 0; width: 100%; height: 100%; display: none; pointer-events: none; } #film .over { inset: 0; pointer-events: none; overflow: hidden; }
#film .sk { right: 0; top: 0; padding: calc(max(7px, env(safe-area-inset-top)) + 2px) calc(var(--sr) + 2px) 18px 28px; font: 19px/1 Cut, sans-serif; text-transform: uppercase; color: #f6eeda; } #film .sk span { display: block; background: #0d0b0c; box-shadow: 0 0 0 2px #f6eeda; padding: 6px 9px 3px; } #film .sk:active span { background: #f6eeda; color: #0d0b0c; }
#film .ttl { left: calc(var(--sl) + 6px); top: calc(var(--ba) + 14px); font: 400 clamp(38px, 11vmin, 92px)/.92 Cut, sans-serif; text-transform: uppercase; max-width: 82vw; background: var(--ink); color: var(--paper); padding: .12em .22em .02em; transform: rotate(-1.4deg); opacity: 0; pointer-events: none; } #film .ttl:empty { display: none; }
#film .tag { left: calc(var(--sl) + 12px); top: calc(var(--ba) + 14px); font: 400 clamp(21px, 5.6vmin, 46px)/1 Cut, sans-serif; text-transform: uppercase; max-width: 82vw; background: var(--paper); color: var(--ink); padding: .3em .5em .14em; transform: rotate(-1.4deg); opacity: 0; pointer-events: none; }
#film .sub { left: 50%; bottom: max(8px, env(safe-area-inset-bottom)); width: min(690px, calc(100vw - 24px)); margin-left: calc(min(690px, 100vw - 24px) / -2); pointer-events: none; display: none; }
#film .who { display: inline-block; position: relative; z-index: 1; background: var(--ink); color: var(--paper); font: 400 25px/1 Cut, sans-serif; text-transform: uppercase; padding: 7px 13px 3px; transform: rotate(-1.8deg) translate(12px, 7px); }
#film .txt { background: var(--paper); font-size: 21px; line-height: 1.32; padding: 17px 30px 16px 24px; clip-path: var(--torn); } #film .txt span { visibility: hidden; }
#film .cap { text-align: center; } #film .cap .txt { display: inline-block; text-align: left; padding: 13px 28px 13px 24px; } #film .zz { inset: 0; display: none; place-items: center; font: 400 34px/1 Cut, sans-serif; color: #f6eeda; background: rgba(13, 11, 12, .55); pointer-events: none; }
@media (orientation: portrait) { #film .sub { bottom: calc(var(--bb) * .3); } #film .txt { min-height: 88px; } #film .cap .txt { min-height: 0; } }
@media (orientation: landscape) and (max-height: 520px) { #film .txt { font-size: 19px; line-height: 1.28; padding: 13px 30px 12px 22px; } #film .who { font-size: 22px; } }
.reel { position: absolute; right: -12px; top: -12px; z-index: 5; width: 44px; height: 44px; display: grid; place-items: center; } #wall .reel svg, .reel svg { position: static; filter: none; width: 36px; height: 36px; display: block; fill: #f6eeda; background: #17130f; border-radius: 50%; padding: 3px; box-shadow: 0 0 0 2.5px #f6eeda, 2px 3px 0 3px #17130f; } #wall .reel path { fill: #f6eeda; stroke: none; filter: none; } .reel:active svg { transform: translate(2px, 2px); }
#films .fl { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 20px 18px; padding: 10px 8px 20px 4px; } #films .pol { position: relative; width: 100%; padding: 7px 7px 0; } #films .im { display: block; aspect-ratio: 16/9; background: #14110e center/cover; } #films .pol b { display: block; font: 400 20px/1 Cut, sans-serif; text-transform: uppercase; padding: 9px 2px 6px; min-height: 48px; } #films .nw .im { display: grid; place-items: center; } #films .nw svg { width: 54px; height: 54px; fill: #f6eeda; } #films .nw i { position: absolute; right: -5px; top: -7px; background: #17130f; color: #f6eeda; font: 400 18px/1 Cut, sans-serif; padding: 6px 9px 2px; transform: rotate(4deg); } #films .blank { background: rgba(20, 17, 15, .06); border: 3px dashed rgba(20, 17, 15, .4); box-shadow: none; display: grid; place-items: center; font: 400 44px/1 Cut, sans-serif; color: rgba(20, 17, 15, .4); min-height: 120px; padding: 0; } #films .pol:active:not(.blank) { transform: translate(3px, 3px); box-shadow: 2px 2px 0 var(--ink); }
@media (max-width: 520px) { #films .fl { grid-template-columns: 1fr 1fr; gap: 16px 14px; } #films .pol b { font-size: 18px; } #films header h1 { font-size: 38px; } #films header .key { font-size: 18px; padding-left: 9px; padding-right: 9px; white-space: nowrap; } }`;
const REEL = '<svg viewBox="0 0 40 40"><path fill-rule="evenodd" d="M20 2a18 18 0 1 0 0 36a18 18 0 1 0 0-36zM20 6.500a4.800 4.800 0 1 1 0 9.600a4.800 4.800 0 1 1 0-9.600zM20 23.900a4.800 4.800 0 1 1 0 9.600a4.800 4.800 0 1 1 0-9.600zM11.300 15.200a4.800 4.800 0 1 1 0 9.600a4.800 4.800 0 1 1 0-9.600zM28.700 15.200a4.800 4.800 0 1 1 0 9.600a4.800 4.800 0 1 1 0-9.600z"/></svg>';
const screen = () => { const e = el('div', '', '<canvas class="sl"></canvas><div class="over"></div><div class="bar a"></div><div class="bar b"></div><div class="ttl"></div><div class="tag"></div><div class="sub"></div><div class="blk"></div><button class="sk"><span>SKIP</span></button><div class="zz">II</div>'); e.id = 'film'; document.body.append(e); const d = { e }; for (const k of ['sl', 'over', 'ttl', 'tag', 'sub', 'blk', 'sk', 'zz']) d[k] = e.querySelector('.' + k); return d; };
const bars = (R) => { const W = innerWidth, H = innerHeight, P = H > W; if (R.bw === W && R.bh === H) return; R.bw = W; R.bh = H; R.ba = Math.round(H * (P ? .13 : .075)); R.bb = Math.round(H * (P ? .31 : .115)); R.P = P; R.d.e.style.setProperty('--ba', R.ba + 'px'); R.d.e.style.setProperty('--bb', R.bb + 'px'); setLook(R.look); };

// ---- everything that could be different afterwards, written down before and put back after
const note = () => {
  const l = [], see = (u) => { for (const k in u) if (u[k] && 'value' in u[k] && !l.some(q => q[0] === u[k])) { const v = u[k].value; l.push([u[k], v, v && v.isTexture ? v : Array.isArray(v) ? v.map(q => q && isF(q.clone) ? q.clone() : q) : v && isF(v.clone) ? v.clone() : v]); } }; see(G.u); see(G.pOut.u); see(G.pPlate.u); see(RH.sky.material.uniforms); if (RH.seeing) see(RH.seeing);
  const c = G.cam, r = document.documentElement.style; return { u: l, cam: { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov, near: c.near, far: c.far }, css: ['--ink', '--spot', '--paper'].map(k => [k, r.getPropertyValue(k)]), R: G.R, focus: G.focus && G.focus.clone(), locked: RH.locked, open: ui.open, close: ui.close };
};
const putU = (N) => { for (const [h, v, c] of N.u) { if (Array.isArray(v)) v.forEach((q, i) => { if (q && isF(q.copy)) q.copy(c[i]); else v[i] = c[i]; }); else if (v && isF(v.copy) && !v.isTexture) v.copy(c); h.value = v; } const r = document.documentElement.style; for (const [k, v] of N.css) v ? r.setProperty(k, v) : r.removeProperty(k); G.R = N.R; };
const putBack = (N) => { const c = G.cam, I = RH.in; putU(N); c.clearViewOffset(); c.position.copy(N.cam.p); c.quaternion.copy(N.cam.q); c.fov = N.cam.fov; c.near = N.cam.near; c.far = N.cam.far; c.aspect = G.w / G.h; c.updateProjectionMatrix(); c.updateMatrixWorld(); if (N.focus) G.focus.copy(N.focus); I.use = I.hop = I.hit = I.swap = 0; I.turn = I.tilt = 0; I.eyeBtn = false; };

// ---- running one
const LEN = (s) => s.s || 4;
const load = (id, def, o) => {
  const R = { id, def, o, st: {}, t: 0, ts: 0, i: -1, at: [], total: 0, phase: 'dark', pt: 0, made: 0, warm: 0, ln: null, fxi: 0, ff: 0, shake: 0, real: 0, look: 'now' }; R.shots = def.shots.filter(s => !s.if || s.if(S())); for (const s of R.shots) { R.at.push(R.total); R.total += LEN(s); } if (!R.shots.length) throw Error('no shots'); R.sets = [...new Set(R.shots.map(s => s.set).filter(k => k && k !== 'here'))];
  // a line's up until it's been read, or the next one wants the room, and never over the last picture
  R.lines = [...(def.lines || []), ...R.shots.flatMap((s, i) => (s.lines || []).map(l => [l[0] + R.at[i], ...l.slice(1)]))].sort((x, y) => x[0] - y[0]).map((l, i, all) => { const n = all[i + 1], tx = String(l[2] ?? ''); let e = l[0] + (l[3] || clamp(1.2 + tx.length * .058, 2.1, 6.2)); if (n) e = Math.min(e, n[0] - .12); if (!l[3]) { const c = R.shots.findIndex((s, i) => s.cut && R.at[i] > l[0]); if (c > 0) e = Math.min(e, R.at[c]); } if (!def.nohold) e = Math.min(e, Math.max(R.total - (def.hold ?? 1.5), l[0] + 1.2)); return { t: l[0], who: l[1], tx, e }; });
  R.fx = [...(def.fx || []), ...R.shots.flatMap((s, i) => (s.fx || []).map(l => [l[0] + R.at[i], ...l.slice(1)])), ...(def.sting ? [[def.sting[1] || 0, () => { if (RH.music && S().opt.sound) RH.music.sting(def.sting[0]); }]] : [])].sort((x, y) => x[0] - y[0]); return R;
};
// what a film gets handed
const hand = (R) => ({
  id: R.id, key, tone, hiss, ease: EASE, again: !!R.o.again, get t() { return R.t; }, get ts() { return R.ts; }, get shot() { return R.shots[R.i]; }, get tall() { return R.P; }, get over() { return R.d.over; }, get cam() { return G.cam; }, get bits() { return kit().bits; }, stage: (k) => stage(R, k), bed: bedOn, fx: (k) => RH.audio.fx(k), shake: (v = .4) => { R.shake = Math.max(R.shake, v); }, look: (k) => { R.look = k; setLook(k); }, white: (v) => { R.white = v; },
  // where that is on the screen, in the page's own pixels
  on: (p) => { const v = spot(p, new V3()).project(G.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, ok: v.z < 1 }; }
});
const stage = (R, k) => { if (!k || k === 'here') return null; if (R.st[k]) return R.st[k]; const d = (R.def.sets || {})[k] || SETS[k]; if (!d) throw Error('no stage called ' + k); const s = R.st[k] = new Stage(k, d, R.f); kit().scene.add(s.root); return s; };
const enter = (R, i, from = 0) => {
  const s = R.shots[i]; R.i = i; const st = R.cs = stage(R, s.set); for (const k in R.st) R.st[k].root.visible = R.st[k] === st; R.look = s.look || R.def.look || 'now'; setLook(R.look); R.d.over.innerHTML = ''; R.ts = 0; R.snap = 1; R.white = 0; kit().bits.l.length = 0;
  if (st) { st.ts = 0; st.belief = 0; st.env0 ||= { ...st.env }; st.env = { ...st.env0, ...(s.env || {}) }; light(st.env, st); inside(st, () => { if (s.init) s.init(st, R.f); }); } else { putU(R.N); if (s.init) s.init(null, R.f); }
  if (!R.mute) bedsTo(s.bed || st && st.env.bed || {}, i ? .35 : .8); for (let u = 0; u < from - 1e-6; u += .1) step(R, Math.min(.1, from - u), 1);
};
// everybody on the stage gets on with it
const step = (R, dt, silent) => {
  const st = R.cs, s = R.shots[R.i], n = Math.max(1, Math.ceil(dt / .034)), h = dt / n; for (let k = 0; k < n; k++) { R.ts += h; if (!st) { if (s.tick) s.tick(null, R.ts, h, R.f); continue; } st.ts = R.ts; st.t += h; inside(st, () => { if (s.tick) s.tick(st, R.ts, h, R.f); for (const f of st.ticks) f(h, st.t); const l = silent ? null : R.ln; for (const a of st.cast) { a.talk = l && !l.done && a.n && l.who === a.n ? 1 : 0; a.tick(R.ts, h, R.snap); } }); R.snap = 0; } G.u.uTime.value += dt; kit().bits.tick(dt); R.shake = damp(R.shake, 0, 5, dt);
};
const c1 = new V3(), c2 = new V3(), c3 = new V3(), tg = (q) => { const v = spot(q, c3); return [v.x, v.y, v.z]; };
const aim = (R) => {
  const s = R.shots[R.i], c = G.cam, t = R.ts, P = R.P, W = innerWidth, H = innerHeight, ph = Math.max(40, H - R.ba - R.bb), N = R.N, go = s.creep; let k = s.cam; if (isF(k)) k = k(t, R.cs, R.f);
  if (!R.cs && !k) { // where you are, from where you were already looking
    c.clearViewOffset(); c.position.copy(N.cam.p).addScaledVector(c3.set(0, 0, -1).applyQuaternion(N.cam.q), .3 * (1 - sm(0, LEN(s), t))); c.quaternion.copy(N.cam.q); c.fov = N.cam.fov; c.near = N.cam.near; c.far = N.cam.far; c.aspect = G.w / G.h; c.updateProjectionMatrix(); return;
  }
  if (!k) k = [[0, [0, 1.6, 6], [0, 1.2, 0]]]; else if (!Array.isArray(k)) k = [[0, k.p, k.at, k.fov, k.roll]]; else if (!Array.isArray(k[0]) || typeof k[0][0] !== 'number' || !Array.isArray(k[0][1]) && !isF(k[0][1]) && typeof k[0][1] !== 'object') k = [[0, ...k]];
  let lf = 34, lr = 0; c1.set(...glide(k.map(q => [q[0], tg(q[1]), q[5]]), t, go)); c2.set(...glide(k.map(q => [q[0], tg(q[2]), q[5]]), t, go)); const [fov, roll] = glide(k.map(q => [q[0], [lf = q[3] ?? lf, lr = q[4] ?? lr], q[5]]), t, go);
  if (P) { if (s.up) c2.set(...(Array.isArray(s.up) && Array.isArray(s.up[0]) ? glide(s.up.map(q => [q[0], tg(q[1])]), t, go) : tg(s.up))); if (s.upFrom) c1.set(...tg(s.upFrom)); }
  const a = G.u.uTime.value; if (s.hand) { const w = .004 * s.hand * c1.distanceTo(c2); c1.x += Math.sin(a * 1.1) * w; c1.y += Math.sin(a * 1.7 + 1) * w; c2.x += Math.sin(a * .9 + 2) * w; c2.y += Math.sin(a * 1.3 + 4) * w * .7; } if (R.shake > .01) { const q = R.shake * .05; c1.x += Math.sin(a * 57) * q; c1.y += Math.sin(a * 71) * q; }
  // the angle you ask for is the height of the picture between the bars. On a narrow screen it's opened out, so what's across it still fits
  let tn = Math.tan(fov * PI / 360); if (P) tn *= s.wide || 1.4; else tn *= Math.max(1, 1.6 / (W / ph)); c.position.copy(c1); if (hyp(c2.x - c1.x, c2.z - c1.z) < 1e-3) c.up.set(0, 0, -1); c.lookAt(c2); c.up.set(0, 1, 0); if (roll) c.rotateZ(roll); c.near = s.near || .07; c.far = 260; c.fov = Math.atan(tn * H / ph) * 360 / PI; c.aspect = W / H; c.setViewOffset(W, H, 0, (R.bb - R.ba) / 2, W, H);
  if (R.cs) { const e = R.cs.env, k = kit(), fo = e.focus || [Math.round(c2.x), 0, Math.round(c2.z)]; k.moon.target.position.set(...fo); k.moon.position.set(fo[0] + e.dir[0], fo[1] + e.dir[1], fo[2] + e.dir[2]); G.u.uMe.value.set(c1.x + (c2.x - c1.x) * .3, Math.max(1, c1.y - 1), c1.z + (c2.z - c1.z) * .3); } (G.focus ||= new V3()).copy(c2);
};
const draw = (R, dt) => {
  const st = R.cs, k = kit(), was = [G.scene, G.points, G.pOut, RH.thrift && RH.thrift.on], o = G.pOut.u; try {
    o.bel.value = o.shock.value = o.glt.value = 0; o.wake.value = o.fade.value = 1; o.dawn.value = R.white || 0; if (st) {
      if (st.dirty) light(st.env, st); G.scene = k.scene; G.points = k.points; G.R = 0; G.u.uR.value = 0; if (RH.thrift) RH.thrift.on = 0; o.ob.value = o.dr.value = 0; o.bel.value = G.u.uBelief.value = st.belief; const v = RH.seeing; if (v) { v.uCk.value.set(0, 0, 0, 0); v.uCv.value.set(0, 0, 0, 0); for (const q of v.uCn.value) q.set(0, 0, 0, 1); }
      if (R.lit !== st) { R.lit = st; for (const s of Object.values(R.st)) for (const l of s.L) l.slot = -1; for (const p of k.points) p.intensity = 0; R.lcut = 1; } if (R.lcut) { R.lcut = 0; G.lights(st.L, G.focus, 9); } G.lights(st.L, G.focus, dt);
    } G.pOut = press() || G.pOut; G.draw();
  } finally { G.scene = was[0]; G.points = was[1]; G.pOut = was[2]; if (RH.thrift) RH.thrift.on = was[3]; }
};

// ---- a picture from the end of each, kept for the shelf
const PK = () => 'rh207stills' + (RH.slot || ''); let PICS = null, PQ = null; const pics = () => { if (!PICS || PQ !== PK()) try { PQ = PK(); PICS = JSON.parse(localStorage.getItem(PK())) || {}; } catch (e) { PICS = {}; } return PICS; };
F.still = (id) => pics()[id] || '';
const keepStill = (R) => { if (R.synth) return; try { const c = document.createElement('canvas'), W = G.canvas.width, H = G.canvas.height, y0 = R.ba / innerHeight * H, h = H - y0 - R.bb / innerHeight * H, cw = Math.min(W, h * 16 / 9), ch = cw * 9 / 16; c.width = 320; c.height = 180; c.getContext('2d').drawImage(G.canvas, (W - cw) / 2, y0 + (h - ch) / 2, cw, ch, 0, 0, 320, 180); pics()[R.id] = c.toDataURL('image/jpeg', .72); localStorage.setItem(PK(), JSON.stringify(PICS)); } catch (e) { } };

// the words, a letter at a time, on the film's own clock
const words = (R, dt) => {
  let l = null; for (const q of R.lines) if (q.t <= R.t && R.t < q.e && !q.gone) l = q; const d = R.d.sub; if (l !== R.ln) { R.ln = l; if (!l) { d.style.display = 'none'; return; } l.u ||= 0; l.i = -1; l.done = 0; l.full = [...l.tx]; d.style.display = 'block'; d.className = 'sub' + (l.who ? '' : ' cap'); d.innerHTML = (l.who ? `<div class="who">${esc(l.who)}</div>` : '') + '<div class="txt"></div>'; } if (!l || l.done) return;
  l.u += dt / .021; const i = Math.min(l.full.length, Math.floor(l.u)); if (i === l.i) return; if (l.who && Math.floor(i / 3) !== Math.floor(l.i / 3) && /\p{L}/u.test(l.full[i - 1] || '')) RH.audio.voice(l.who); l.i = i; l.done = i >= l.full.length ? 1 : 0; d.querySelector('.txt').innerHTML = esc(l.full.slice(0, i).join('')) + (l.done ? '' : `<span>${esc(l.full.slice(i).join(''))}</span>`);
};
const tune = (R, from) => { if (R.def.music && RH.music && S().opt.sound) RH.music.play(R.def.music, { fade: from ? .15 : .6, hit: R.def.hit, ...(from ? { from } : {}) }); };
// when it was, on a slip of paper: under the title while that's up, and in its place when it isn't. tag: [[12.4, 'FRIDAY', 2.6]]
const slip = (R) => { let o = 0; for (const [t, x, d = 3] of R.def.tag || []) if (R.t >= t && R.t < t + d) { const e = R.d.tag; if (e.textContent !== x) { e.textContent = x; const h = t < 3.4 && R.d.ttl.textContent ? R.d.ttl.offsetHeight + 7 : 0; e.style.marginTop = h + 'px'; } o = clamp((R.t - t) / .25) * clamp((t + d - R.t) / .3); } if (R.go !== o) { R.go = o; R.d.tag.style.opacity = o; } };
const black = (R, v) => { v = clamp(v); if (R.bv !== v) { R.bv = v; R.d.blk.style.opacity = v; } };
const frame = (R, dt0, paint) => {
  const now = performance.now(); let dt = RH.manual ? dt0 : clamp((now - R.last) / 1000, 0, 1); R.last = now; if (RH.in.poll) RH.in.poll(dt); bars(R); if (R.pause === 1) return; if (R.pause) { R.pause = 0; if (R.phase === 'on') tune(R, R.t); } R.real += dt; R.pt += dt; if (bus) bus.gain.setTargetAtTime(loud(), bus.context.currentTime, .15);
  if (R.phase === 'dark') { // it goes dark, and the stage gets built while it is. One bit of it a frame, so nothing stops
    black(R, R.pt / .22); if (R.pt < .24) return; const late = () => { R.last = performance.now(); }; if (R.made < R.sets.length) { stage(R, R.sets[R.made++]); return late(); }
    if (R.warm < R.sets.length) { const k = R.sets[R.warm++]; R.mute = 1; enter(R, R.shots.findIndex(s => s.set === k)); step(R, .01, 1); aim(R); draw(R, .01); R.mute = 0; R.st[k].t = 0; return late(); }
    R.phase = 'on'; R.pt = R.t = dt = 0; R.lit = null; enter(R, 0, R.shots[0].from || 0); tune(R); if (hear()) bus.gain.setTargetAtTime(loud(), bus.context.currentTime, .3); if (R.def.t && !R.def.short && !R.synth) R.d.ttl.textContent = R.def.t; late();
  }
  if (R.phase === 'on') {
    let d = dt; if (R.ff) { d = dt * 5; if (R.t + d >= R.ff) { d = Math.max(0, R.ff - R.t); R.ff = 0; tune(R, R.t + d); } } let end = Math.min(R.t + d, R.total); // and across a cut, if there's one in the way
    while (R.i < R.shots.length - 1 && R.at[R.i + 1] <= end + 1e-6) {
      const nx = R.at[R.i + 1], n = R.shots[R.i + 1], c = R.d.sl, j = n.cut ? 'cut' : n.join || 'slide'; if (nx > R.t) step(R, nx - R.t); R.t = nx; if (j !== 'cut' && paint) { aim(R); draw(R, .001); c.width = Math.min(1100, G.canvas.width); c.height = Math.round(c.width * G.canvas.height / G.canvas.width); c.getContext('2d').drawImage(G.canvas, 0, 0, c.width, c.height); c.style.display = 'block'; R.sl = 0; R.j = j; } else { R.sl = null; c.style.display = 'none'; }
      enter(R, R.i + 1, n.from || 0); R.lcut = 1;
    }
    end = Math.max(end, R.t); if (end > R.t || R.snap) { step(R, end - R.t); R.t = end; } for (; R.fxi < R.fx.length && R.fx[R.fxi][0] <= R.t; R.fxi++) { const k = R.fx[R.fxi][1]; isF(k) ? inside(R.cs, () => k(R.cs, R.f)) : RH.audio.fx(k); } words(R, d);
    if (R.sl != null) { const c = R.d.sl, u = clamp((R.sl += dt) / .42); c.style.transform = R.j === 'slide' ? `translateX(${(-102 * EASE.io(u)).toFixed(2)}%)` : ''; c.style.opacity = R.j === 'slide' ? 1 : 1 - EASE.io(u); if (u >= 1) { R.sl = null; c.style.display = 'none'; } }
    { const t = R.t, o = clamp((t - .7) / .25) * clamp((3.5 - t) / .4); if (R.to !== o) { R.to = o; R.d.ttl.style.opacity = o; } slip(R); } black(R, 1 - R.pt / .4); if (paint) { aim(R); draw(R, dt); }
    if (R.t >= R.total - 1e-4) { if (paint) keepStill(R); if (!R.cs) return leave(R); R.phase = 'out'; R.pt = 0; } return;
  }
  black(R, R.pt / .2); if (R.pt > .22) leave(R);
};
// skipped, or something fell over
const end = (R, bad) => { if (R.phase === 'gone') return; if (bad) { R.bad = bad; console.warn('film', R.id, bad); return leave(R); } if (R.phase === 'out') return; R.skipped = 1; R.d.sub.style.display = 'none'; R.d.ttl.style.opacity = R.d.tag.style.opacity = 0; R.phase = 'out'; R.pt = 0; };
const leave = (R) => {
  if (R.phase === 'gone') return; R.phase = 'gone'; const tr = (f) => { try { f(); } catch (e) { console.warn('film', 'leaving', e); } };
  // skipped before it's ever been seen to the end: a look at the end for the shelf, while it's still dark
  if (R.skipped && !R.synth && !F.still(R.id) && R.made >= R.sets.length) try { R.mute = 1; R.ln = null; const i = R.shots.length - 1; black(R, 1); enter(R, i, Math.max(0, LEN(R.shots[i]) - .2)); aim(R); draw(R, .01); keepStill(R); } catch (e) { }
  cur = null; tr(() => putBack(R.N)); RH.locked = R.N.locked; ui.open = R.N.open; ui.close = R.N.close; tr(quiet); tr(() => { for (const s of Object.values(R.st)) { s.root.removeFromParent(); s.ends(); } }); tr(unkit); tr(() => { if (R.def.music && RH.music) RH.music.stop(1.2); }); tr(() => { if (R.def.done) R.def.done(); });
  tr(() => { document.body.classList.remove('film'); const e = R.d.e, k = R.d.blk; if (!R.cs && !R.bad && !R.skipped) return e.remove(); black(R, 1); for (const q of [...e.children]) if (q !== k) q.remove(); e.style.pointerEvents = 'none'; k.style.transition = 'opacity .3s'; setTimeout(() => { k.style.opacity = 0; }, 60); setTimeout(() => e.remove(), 460); });
  if (!R.synth) tr(() => { const l = S().films ||= {}, q = l[R.id] ||= { n: 0, t0: S().t }; q.n++; q.t = S().t; if (!R.o.again && !R.def.short) (S().fl ||= {}).last = S().t; (S().fl ||= {}).any = S().t; RH.save(); }); if (R.synth && R.id === 'before') (S().fl ||= {}).any = S().t; since = settle = 0; tr(() => { if (!ui.open) ui.refresh(); }); R.res({ id: R.id, skipped: !!R.skipped, bad: R.bad || null });
};
const run = (id, def, o = {}) => new Promise((res) => {
  if (cur || RH.going || !RH.W || !RH.ready) return res(false); let R; try { R = load(id, def, o); } catch (e) { console.warn('film', id, e); return res(false); } R.res = res; R.synth = !!o.synth; R.N = note(); R.f = hand(R); R.d = screen(); R.last = performance.now(); cur = R; RH.locked = true; ui.open = 'film'; ui.close = null; document.body.classList.add('film'); try { hushed(); if (def.music && RH.music) RH.music.stop(.4); } catch (e) { }
  const D = R.d; D.sk.onpointerdown = (e) => e.stopPropagation(); D.sk.onclick = (e) => { e.stopPropagation(); RH.audio.wake(); F.skip(); }; D.e.onpointerdown = (e) => { e.preventDefault(); RH.audio.wake(); if (R.pause === 1) F.pause(false); else F.tap(); }; D.e.oncontextmenu = (e) => e.preventDefault(); if (document.hidden) R.pause = 1;
});
F.play = (id, o) => FILMS[id] && FILMS[id].shots ? run(id, FILMS[id], o) : Promise.resolve(false);
F.run = (def, o = {}) => run(def.id || 'try', def, { synth: 1, ...o }); // one that isn't on the list
F.skip = () => { if (cur) end(cur); };
// once: all of the line. Again: on to the next one, quickly, but never through a hard cut
F.tap = () => { const R = cur, l = R && R.ln; if (!l || R.phase !== 'on' || R.pause || R.ff) return; if (!l.done) { l.u = 1e4; return; } l.gone = 1; const nx = R.lines.find(q => q.t > R.t), cut = R.shots.findIndex((s, i) => i > R.i && s.cut); let to = Math.min(nx ? nx.t : 1e9, R.total - 1.6); if (cut > 0) to = Math.min(to, R.at[cut] - .4); if (to > R.t + .25) R.ff = to; };
F.pause = (v = !(cur && cur.pause === 1)) => { const R = cur; if (!R) return; if (v && R.pause !== 1) { R.pause = 1; R.d.zz.style.display = 'grid'; if (bus) bus.gain.setTargetAtTime(0, bus.context.currentTime, .05); if (R.def.music && RH.music) RH.music.stop(.15); } else if (!v && R.pause === 1) { R.pause = 2; R.last = performance.now(); R.d.zz.style.display = 'none'; } };
document.addEventListener('visibilitychange', () => { if (cur) F.pause(document.hidden); });
Object.defineProperty(F, 'now', { get: () => cur && { id: cur.id, t: cur.t, i: cur.i, total: cur.total, phase: cur.phase, line: cur.ln && cur.ln.tx, st: cur.cs, f: cur.f, paused: cur.pause === 1 } });
const keys = (e) => { const k = e.code; if (k === 'Escape') F.skip(); else if (k === 'KeyP') F.pause(); else if (['Space', 'Enter', 'KeyE'].includes(k)) { if (cur.pause === 1) F.pause(false); else F.tap(); } return true; };

// ---- when. A quiet moment: nobody after you, nothing to hang on to, and nothing's just happened
let since = 0, settle = 0, still = 0, jk = '', jt = 0, idle = 0, dryT = 0, first = 1, look = 0, tk = 0, back = 0;
// is the bit of the job you're on something that's going on now? Not if you've been a good way off it for a while and you're only stood there
const busyJob = (d) => {
  const j = RH.jobs && RH.jobs.active(), W = RH.W, m = RH.me; if (!j || d && d.during === j) return false; const J = RH.JOBS[j], q = S().jobs[j] && J.steps[S().jobs[j].i], a = q && (q.area || J.area); if (!q || !q.tick && !q.setup || a && W.id !== a && W.def.set !== a) return false;
  if (still < 3) return true; let g = null; try { g = RH.jobs.goal(W); } catch (e) { } return jt < (g && hyp(g.x - m.x, g.z - m.z) > 45 ? 150 : 300);
};
F.calm = (d) => {
  const W = RH.W, m = RH.me, s = S(); if (cur || !W || W.id === 'title' || !s.f.start || RH.busy() || RH.talking || document.hidden || W.def.fly || settle < 5 || since < 40) return false;
  if (m.air > .1 || m.lad || m.leap || m.mant || m.jump || m.swim || m.under || m.atk || m.roll || m.held || m.bike || m.horse || m.hidden || m.sat || m.hurt > 0 || (m.calmT ?? 9) < 8 || RH.belief > .05 || RH.shot || RH.halt > 0 || RH.blacking) return false; { const u = G.pOut.u; if (u.ca && u.ca.value.length() + u.cb.value.length() > .02) return false; } if (W.foes.some(f => !f.dead && f.state === 'walk' && hyp(f.x - m.x, f.z - m.z) < 26) || RH.police && RH.police.hunting() || RH.phone && RH.phone.ringing()) return false;
  return !busyJob(d);
};
const ids = () => Object.keys(FILMS).sort((a, b) => (FILMS[a].n ?? 50) - (FILMS[b].n ?? 50)), seen = F.seen = (id) => !!(S().films || {})[id]; F.ids = ids;
// is what it's about true yet? That's written down the first time it is, so the shelf knows, and so does "Where was I?"
const told = (id) => { const d = FILMS[id], s = S(); if (!d.when || !d.shots) return false; try { return !(d.need || []).some(k => FILMS[k] && !seen(k)) && !!d.when(s, RH.W); } catch (e) { if (!d.warned) { d.warned = 1; console.warn('film', id, e); } return false; } };
const earned = F.earned = (id) => !!((S().fl || {}).e || {})[id];
const earn = () => {
  const s = S(), N = s.fl ||= {}, E = N.e ||= {}; for (const id in FILMS) if (!E[id] && told(id)) E[id] = s.t || .01; if (N.v) return; N.v = 1;
  // somebody who'd been playing for a week before there were any films. They get the next one, and the rest are on the shelf for whenever they like
  const l = ids().filter(id => E[id] && !seen(id) && !FILMS[id].short); if (s.t < 240 || !l.length || l.length < 2 && RH.truths() < 2) return; N.old = {}; for (const id of [...l.slice(1), ...ids().filter(k => FILMS[k].short)]) N.old[id] = 1;
};
// the next one you've earned and haven't had. Nothing to do with whether now's a good time.
// Three minutes at least after any other, and ten between long ones, all but the ones that say they can't wait
F.due = () => {
  const s = S(), W = RH.W, N = s.fl || {}, tw = RH.townAt && W && W.id === 'city' ? (RH.townAt(RH.me.x, RH.me.z) || {}).id : null; if (N.any !== undefined && s.t - N.any < 180) return null; const ten = N.last !== undefined && s.t - N.last < 600;
  for (const p of [true, false]) for (const id of ids()) { const d = FILMS[id], free = !!(d.short || d.free); if (free !== p || seen(id) || (N.old || {})[id] || ten && !free || !told(id)) continue; try { if (d.not && W && (isF(d.not) ? d.not(W, s) : [].concat(d.not).some(k => k === W.id || k === W.def.set || k === tw))) continue; } catch (e) { continue; } return id; } return null;
};
const watch = (dt) => {
  const W = RH.W, s = S(), m = RH.me; if (!W || !s || !s.f || W.id === 'title' || !s.f.start) { settle = 0; return; } const N = s.fl ||= {}; if (first) { first = 0; if (N.d && Date.now() - N.d > 20 * 3600e3 && s.t > 240) back = 1; } N.d = Date.now(); if (RH.going || ui.open) settle = 0; else if (RH.locked || RH.talking) since = settle = 0; else { since += dt; settle += dt; } if (RH.busy()) { idle = still = 0; return; } still = hyp(m.vx, m.vz) < .5 ? still + dt : 0; { const j = RH.jobs && RH.jobs.active(), k = j ? j + s.jobs[j].i : ''; if (k !== jk) { jk = k; jt = 0; } else jt += dt; }
  // things nobody else writes down: somebody with nothing in them, seen with LOOK; and ten seconds in the dry
  if (!N.hollow) { if (RH.belief > .55 && RH.signal && RH.signal.ps) { for (const p of RH.signal.ps()) if (p.hol && hyp(p.x - m.x, p.z - m.z) < 13 && RH.project(p.x, p.y + 1.4, p.z).ok) look = 1; } else if (look && RH.belief < .05) N.hollow = 1; }
  if (!N.dry) { dryT = W.id === 'city' && W.env.rain && RH.raining && RH.raining() < .05 && m.y > -3 && !m.bike && !m.horse ? dryT + dt : 0; if (dryT > 10) N.dry = 1; }
  if (RH.admin && RH.admin.on || (tk += dt) < .4) return; const e = tk; tk = 0; earn(); if (!F.auto || RH.manual) return;
  if (back && settle > 3) { const q = since; since = 99; const ok = F.calm(); since = q; if (ok) { back = 0; F.before(); return; } }
  const id = F.due(); if (!id || !F.calm(FILMS[id])) { idle = 0; return; } idle += e; if (hyp(m.vx, m.vz) < .5 || idle > 9) { idle = 0; F.play(id).then(r => { if (r && N.old && !N.said && ids().some(k => earned(k) && !seen(k))) { N.said = 1; ui.toast('There are more of these. They’re in the menu, under Films.', 5); } }); }
};

// ---- the one lit window. It's what there is when there isn't anything yet
F.set('lit', { is: 'night', build(B, st) {
  const x = -6.8, y = 13.1, l = [], K1 = 0x1c1a26; B.box(0, 0, -6, 34, 19, 8, 0x2a2836, { pat: 'brick' }); B.box(0, 0, 4, 40, .1, 14, 0x1c1c26, { pat: 'asph' }); B.box(0, .1, -1.2, 40, .16, 2.4, 0x3a3844, { pat: 'slab' }); B.box(0, 18.6, -1.9, 34.6, .7, .7, K1); for (let f = 1; f < 5; f++) B.box(0, f * 3.5 + .55, -1.94, 34, .14, .14, K1); for (let f = 0; f < 5; f++) for (let i = 0; i < 9; i++) if (f !== 3 || i !== 2) { const X = (i - 4) * 3.4, Y = f * 3.5 + 2.6; l.push([X, Y, -1.96, 1.5, 1.9]); B.box(X, Y - 1.1, -1.88, 1.9, .13, .3, K1); } st.windows(l, { col: 0x5a78c8, k: .25, lit: .1, off: 0x07080f });
  for (const [a, b, w, h] of [[0, -1.1, 1.9, .13], [0, .98, 1.8, .12], [-.8, -1, .1, 2], [.8, -1, .1, 2]]) B.box(x + a, y + b, -1.86, w, h, .22, 0x17151c); st.part(b => { b.flat = 1; b.box(x, y - .98, -1.99, 1.5, 1.96, .03, 0xffa850, { emi: .55 }); b.push(x + .22, y - .98, -1.93); b.box(0, 0, 0, .56, .8, .02, 0x17120f, { taper: .8 }); b.blob(0, .97, 0, .32, .38, .03, 0x17120f, { e: 1, u: 10, v: 6 }); b.pop(); }, G.matFlat);
  st.light({ x, y, z: -.6, col: 0xffa850, int: 1.1, range: 7 }); st.light({ x: 9, y: 4.4, z: 1.4, col: 0xffb45c, int: 1.5, range: 11 }); B.cyl(9, 0, 1.4, .07, 4.4, 0x17151c, { n: 7 }); B.box(9, 4.3, 1.4, .5, .16, .3, 0xffb45c, { emi: 1.6 });
} });
// what's happened lately, and what you were doing: the last pictures of the last three, the last thing you proved, and what's next
const task = () => {
  const W = RH.W, s = S(), j = RH.jobs && RH.jobs.active(); try { if (j) { const t = RH.jobs.text(j), n = RH.JOBS[j].n; return RH.jobs.task(W) ? t : `${n}. ${t}`; } } catch (e) { }
  const n = RH.cur(), h = RH.tale && RH.tale.next(s); if (h && !W.note && W.id === 'city' && n && n.seen && RH.proved(n)) return h; try { return (W.def.task ? W.def.task(s, W) : '') || h || ''; } catch (e) { return h || ''; }
};
const proof = () => { let b = null; const N = S().nodes, no = (n) => +String(n.id).slice(1); for (const k in N) { const n = N[k], u = n.up && N[n.up]; if (u && n.how && u.l[n.how] === n.id && (!b || no(n) > no(b))) b = n; } try { return b ? RH.theory(N[b.up]).l[b.how][0] : ''; } catch (e) { return ''; } };
F.before = () => {
  const E = (S().fl || {}).e || {}, at = ([k, q]) => E[k] ?? q.t0, pf = proof();
  const l = Object.entries(S().films || {}).filter(([k]) => FILMS[k] && !FILMS[k].short && FILMS[k].shots).sort((a, b) => at(a) - at(b) || (FILMS[a[0]].n ?? 50) - (FILMS[b[0]].n ?? 50)).slice(-3).map(q => q[0]), shots = [], sets = {}; if (!RH.W || RH.W.id === 'title') return Promise.resolve(false);
  for (const id of l) { const d = FILMS[id], z = d.shots[d.shots.length - 1], s = { ...z, s: 3.5, from: Math.max(0, LEN(z) - 3.5), cut: 0, look: z.look || d.look, fx: [], lines: d.wall ? [[.35, '', d.wall, 3]] : [] }; if (z.set && z.set !== 'here') { s.set = id + ':' + z.set; sets[s.set] = (d.sets || {})[z.set] || SETS[z.set]; } shots.push(s); }
  if (!shots.length) shots.push({ s: 4.2, set: 'lit', creep: 1, cam: [[0, [-1, 5, 17], [-3.6, 9.6, -2], 40], [4.2, [-2.4, 6.6, 13], [-4.6, 10.8, -2], 40]], up: [-6.4, 11.6, -2], lines: [[.5, '', 'There’s one light still on. It’s always the same one.', 3.2]] });
  { const l = [], x = pf ? 2.9 : 0; if (pf) l.push([.3, '', `Last thing you proved: “${pf}”`, 2.7]); l.push([x + .3, '', task() || 'It’s 2:07. You’ve got all night.', 3.9]); shots.push({ s: x + 4.4, set: 'here', lines: l }); } return run('before', { shots, sets, nohold: 1 }, { synth: 1 });
};

// ---- the shelf
ui.films = () => {
  if (ui.open || RH.busy()) return; const all = RH.admin && RH.admin.on, e = ui.sheet('films', 'Films', '<button class="key wi">WHERE WAS I?</button>'), sc = el('div', 'scroll', '<div class="fl"></div>'), g = sc.firstChild; e.append(sc); e.querySelector('.wi').onclick = () => { ui.close(); F.before(); };
  for (const id of ids()) { const d = FILMS[id], nw = !seen(id) && !all && earned(id), on = seen(id) || all || nw; if (!d.shots || d.short && !on) continue; const b = el('button', 'pol' + (on ? '' : ' blank') + (nw ? ' nw' : ''), on ? `<span class="im">${nw ? REEL : ''}</span><b>${esc(d.t || id)}</b>${nw ? '<i>NEW</i>' : ''}` : '?'), pic = () => { const s = F.still(id); if (s) b.firstChild.style.backgroundImage = `url(${s})`; }; if (on) { pic(); b.onclick = () => { RH.audio.fx('tap'); F.play(id, { again: true }).then(() => { if (seen(id) && b.classList.contains('nw')) { b.classList.remove('nw'); b.firstChild.innerHTML = ''; b.querySelector('i').remove(); } pic(); }); }; } g.append(b); } return e.done;
};
// a small reel for the corner of somebody else's picture: Iris's wall has them (js/tale.js)
F.reel = (box, id) => { if (!FILMS[id] || !FILMS[id].shots || !seen(id) && !earned(id)) return null; const b = el('div', 'reel', REEL); b.setAttribute('role', 'button'); b.setAttribute('aria-label', FILMS[id].t || id); b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); RH.audio.fx('tap'); F.play(id, { again: true }); }; box.append(b); return b; };

// ---- in between the game and the picture. main.js comes last, so this waits for it
const init0 = ui.init; ui.init = (...a) => {
  const r = init0(...a), st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const f0 = RH.frame, k0 = RH.keyUI, t0 = RH.tapUI, b0 = RH.blackout; RH.frame = (dt, paint = true) => { if (!cur) { f0(dt, paint); return watch(dt); } const R = cur; try { frame(R, dt, paint); } catch (e) { end(R, e); } if (RH.music && RH.audio.ctx && S().opt.sound) RH.music.tick(dt, RH.audio.ctx); };
  RH.keyUI = (e) => cur ? keys(e) : k0(e); RH.tapUI = (...q) => cur ? F.tap() : t0 && t0(...q); RH.blackout = async (h) => { RH.blacking = 1; try { return await b0(h); } finally { RH.blacking = 0; if (h && S().f.start) (S().fl ||= {}).dead = 1; } };
  const m0 = ui.menu; ui.menu = function (...q) { const r2 = m0.apply(this, q), sc = $('#menu .scroll'); if (!sc) return r2; const add = () => { const l = sc.querySelector('.in'); if (!l || l.querySelector('.flm') || !RH.W || RH.W.id === 'title') return; const at = l.firstChild, b = (t, fn) => { const w = el('button', 'opt flm', t); w.onclick = () => { ui.close(); fn(); }; l.insertBefore(w, at); }; b('Where was I?', () => F.before()); if (Object.keys(S().films || {}).length || Object.keys((S().fl || {}).e || {}).length || RH.admin && RH.admin.on) b('Films', () => ui.films()); }; add(); new MutationObserver(add).observe(sc, { childList: true }); return r2; }; return r;
};
})();
