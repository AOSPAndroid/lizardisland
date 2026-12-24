// A phone's got enough to do. Nothing's drawn that you couldn't have seen: what's too small for how far off it is, what's behind a building, and the insides of a district you've left
// It's all put back as it was as soon as the picture's taken, so nobody else has to know. How far off a district turns back into its outline: near + 10
(() => {
const G = RH.gfx, PI = Math.PI, hyp = Math.hypot, IN = 100, off = (b, x, z) => hyp(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]));
const NB = 180, STEP = PI * 2 / NB, SX = new Float32Array(NB + 1), SZ = new Float32Array(NB + 1), PC = new Uint8Array(NB), PT = new Float32Array(NB * 6), PE = new Float32Array(NB * 6), OFF = [], MK = [], RG = []; for (let i = 0; i <= NB; i++) { SX[i] = Math.sin(i * STEP - PI); SZ[i] = Math.cos(i * STEP - PI); }
const BX = new THREE.Box3(), GV = new THREE.Vector3(); let GP = [];
const TH = RH.thrift = { on: 1, hid: 0, small: 80, occ: () => OC }; let IT = [], OC = [], tw0 = null, tl = 0, ns = -1, nr = -1, lx = 1e9, ly = 0, lz = 0, stamp = 1, IN0 = 0, IN1 = 0;
// where a line from the eye goes into a box, seen from above, and where it comes out
const slab2 = (cx, cz, j, b) => { let a = 0, e = 1e9, s = SX[j], p, q, t; if (Math.abs(s) < 1e-6) { if (cx < b.x0 || cx > b.x1) return false; } else { p = (b.x0 - cx) / s; q = (b.x1 - cx) / s; if (p > q) { t = p; p = q; q = t; } if (p > a) a = p; if (q < e) e = q; } s = SZ[j]; if (Math.abs(s) < 1e-6) { if (cz < b.z0 || cz > b.z1) return false; } else { p = (b.z0 - cz) / s; q = (b.z1 - cz) / s; if (p > q) { t = p; p = q; q = t; } if (p > a) a = p; if (q < e) e = q; } IN0 = a; IN1 = e; return a <= e; };
// the first and last slice of the horizon a box takes up
let A0 = 0, A1 = 0; const arc = (cx, cz, b) => { const m = Math.atan2((b.x0 + b.x1) / 2 - cx, (b.z0 + b.z1) / 2 - cz); let l = 0, h = 0; for (let i = 0; i < 4; i++) { let a = Math.atan2((i & 1 ? b.x1 : b.x0) - cx, (i & 2 ? b.z1 : b.z0) - cz) - m; if (a > PI) a -= PI * 2; else if (a < -PI) a += PI * 2; if (a < l) l = a; if (a > h) h = a; } A0 = (m + l + PI) / STEP; A1 = (m + h + PI) / STEP; };
const wrap = (i) => (i % NB + NB) % NB;
// a wall that's been taken off so you can see yourself hides nothing
const cuts = (s, d) => { const S = RH.seeing, m = RH.me; if (!S || d > lead) return false; let on = 0; for (const v of S.uCn.value) if (v.x || v.y || v.z) on = 1; for (const k of ['x', 'y', 'z', 'w']) if (S.uCk.value[k] > 0) on = 1; return !!on; }; let lead = 9;
const horizon = (cx, cy, cz) => {
  PC.fill(0); for (const s of OC) { const dx = Math.max(s.x0 - cx, 0, cx - s.x1), dz = Math.max(s.z0 - cz, 0, cz - s.z1), d = hyp(dx, dz), w = Math.max(s.x1 - s.x0, s.z1 - s.z0); if (d < .3 || d > 130 || w < d * .06 || !there(s) || cuts(s, d)) continue; arc(cx, cz, s); const m = .3 / d / STEP, a = Math.ceil(A0 + m), b = Math.floor(A1 - m); let ok = false, t0 = 0, t1 = 0, t2 = 0;
    for (let i = a; i <= b; i++) { const j = wrap(i), h = slab2(cx, cz, j, s), i0 = IN0, i1 = IN1; if (h && ok) { const k = wrap(i - 1), I = Math.max(t0, i0), O = Math.max(t1, i1), y = s.y1 - .15 - cy, e = y > 0 ? y / (I + .3) : y / Math.max(.3, Math.min(t2, i1)); let n = PC[k], w = 1, z = k * 6; for (let q = 0; q < n; q++) if (PT[z + q] <= O && PE[z + q] >= e) { w = 0; break; } if (w) { for (let q = 0; q < n; q++) if (PT[z + q] >= O && PE[z + q] <= e) { n--; PT[z + q] = PT[z + n]; PE[z + q] = PE[z + n]; q--; } if (n < 6) { PT[z + n] = O; PE[z + n] = e; n++; } PC[k] = n; } } ok = h; t0 = i0; t1 = t2 = i1; } }
};
const behind = (b, cx, cy, cz, d) => {
  arc(cx, cz, b); const a = Math.floor(A0), e = Math.floor(A1), y = b.y1 - cy; if (e - a > 70) return false; for (let i = a; i <= e; i++) { const k = wrap(i), n = PC[k]; if (!n) return false; let t = 1e9, u = 0; if (slab2(cx, cz, k, b)) { t = IN0; u = IN1; } if (slab2(cx, cz, wrap(i + 1), b)) { t = Math.min(t, IN0); u = Math.max(u, IN1); } if (i === a || i === e || t > 1e8) { t = d; if (u < d) u = d + hyp(b.x1 - b.x0, b.z1 - b.z0); } const v = y > 0 ? y / t : y / u; let hid = 0; for (let q = 0, z = k * 6; q < n; q++) if (PT[z + q] <= t + .1 && PE[z + q] >= v) { hid = 1; break; } if (!hid) return false; } return true;
};
const gather = (W) => {
  IT = []; const out = new Set(Object.values(W.towns || {}).map(q => q.far)); const add = (o, still) => { if (!o.isMesh || out.has(o) || !o.frustumCulled || o.isSkinnedMesh || !o.geometry.attributes.position) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if (!isFinite(b.min.x)) return; const q = o.userData.thr ||= { o, x0: 0, z0: 0, x1: 0, z1: 0, y1: 0, st: 0, hd: 0 }; q.still = still || o.userData.still; q.r = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) / 2; q.R = hyp(Math.max(-b.min.x, b.max.x), Math.max(-b.min.y, b.max.y), Math.max(-b.min.z, b.max.z)); if (q.still) { q.x0 = b.min.x; q.x1 = b.max.x; q.z0 = b.min.z; q.z1 = b.max.z; q.y1 = b.max.y; } q.br = still && g.br; q.dt = o.material.depthTest !== false; q.tw = o.userData.tw || o.parent.userData.tw; q.fine = still && o.userData.fine; if (q.fine === 1) q.fine = 46; // 1 is an ordinary small thing, and any other number's how far off it's worth having
    IT.push(q); };
  // something made of bits, stood about: how big it is, and where the middle of it is
  const own = new Set([RH.me.J && RH.me.J.root]); for (const n of W.npcs) own.add(n.J && n.J.root); for (const n of W.foes) own.add(n.J && n.J.root); GP = [];
  for (const o of W.root.children) if (o.isGroup && !o.userData.still && !own.has(o) && !o.isBone) { let g = o.userData.thg; if (!g || g.n !== o.children.length) { BX.setFromObject(o); if (BX.isEmpty() || !isFinite(BX.min.x + BX.max.x)) continue; o.updateMatrixWorld(); g = o.userData.thg = { o, n: o.children.length, r: BX.min.distanceTo(BX.max) / 2, c: o.worldToLocal(BX.getCenter(new THREE.Vector3())) }; } GP.push(g); }
  for (const o of W.root.children) if (o.isMesh) add(o, 0); else if (o.isGroup && o.userData.still) for (const c of o.children) add(c, 1);
};
// what things can be behind: only a box that's really been drawn there, all the way round and down to the ground. One stood on another counts as one
const deep = (W, s) => { let y = 1e9; for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z0], [s.x0, s.z1], [s.x1, s.z1], [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2]]) y = Math.min(y, Math.max(W.def.env && W.def.env.water ? -9 : 0, W.floorAt(x, z))); return y; };
const occl = (W) => {
  OC = []; if (W.id !== 'city') return; const l = [], see = (m, still) => { const v = m.userData.cov; if (!v || !(still || m.userData.still) || m.position.x || m.position.y || m.position.z || m.rotation.y) return; for (const q of v) if (q.on[0] === m && q.n === q.got) l.push(q); };
  for (const g of W.root.children) if (g.isMesh) see(g, 0); else if (g.userData.still && !g.position.x && !g.position.y && !g.position.z && !g.rotation.y) for (const c of g.children) see(c, 1);
  l.sort((a, b) => a.y0 - b.y0); const by = new Map(), cell = (s, f) => { for (let i = Math.floor(s.x0 / 20); i <= Math.floor(s.x1 / 20); i++) for (let j = Math.floor(s.z0 / 20); j <= Math.floor(s.z1 / 20); j++) f(i * 9999 + j); };
  for (const s of l) { s.gr ??= s.y0 <= deep(W, s) + .06; let up = null; if (s.gr) up = { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, y0: s.y0, y1: s.y1, on: s.on }; else cell(s, k => { for (const q of by.get(k) || []) { if (q.y1 < s.y0 - .06 || q.y0 > s.y0 || q.y1 >= s.y1) continue; const x0 = Math.max(q.x0, s.x0), x1 = Math.min(q.x1, s.x1), z0 = Math.max(q.z0, s.z0), z1 = Math.min(q.z1, s.z1), a = Math.max(x1 - x0, z1 - z0); if (x1 - x0 > .02 && z1 - z0 > .02 && a > 2 && (!up || a > Math.max(up.x1 - up.x0, up.z1 - up.z0))) up = { x0, x1, z0, z1, y0: q.y0, y1: s.y1, on: [...new Set([...q.on, ...s.on])] }; } });
    if (!up) continue; cell(up, k => { const a = by.get(k); if (a) a.push(up); else by.set(k, [up]); }); if (up.y1 - up.y0 > 2.2 && Math.max(up.x1 - up.x0, up.z1 - up.z0) > 2.4) OC.push(up); }
};
const there = (s) => { for (const c of s.on) if (!c.visible || !c.layers.mask || !c.parent || !c.parent.visible) return false; return true; };
{ const B = RH.Builder.prototype, box = B.box, pack = B.pack, LV = { n: 1, s: 1, e: 1, w: 1, u: 1 };
  B.box = function (x, y, z, w, h, d, c, o = {}) {
    const e = this.m.elements; if (!this.lod || this.R || h < .5 || w < 2 && d < 2 || o.group || (o.taper ?? 1) !== 1 || o.pat === 'leaf' || o.pat === 'ink' || o.no && [...o.no].some(k => LV[k]) || Math.abs(e[5]) < .999 * this.size(1) || Math.abs(e[0]) > 1e-3 && Math.abs(e[2]) > 1e-3) return box.call(this, x, y, z, w, h, d, c, o);
    const p = (X, Z) => [e[0] * X + e[8] * Z + e[12], e[2] * X + e[10] * Z + e[14]], a = p(x - w / 2, z - d / 2), b = p(x + w / 2, z + d / 2), k = e[5], q = { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]), y0: e[13] + k * y, y1: e[13] + k * (y + h), n: 0, got: 0, on: [] }, i = this.tris.length; box.call(this, x, y, z, w, h, d, c, o); q.n = this.tris.length - i; if (q.n > 7) for (let j = i; j < this.tris.length; j++) this.tris[j].cv = q; return this;
  };
  // all of it has to have got there: somebody may have cut a hole in it since
  B.pack = function (l, mat, R) { const m = pack.call(this, l, mat, R); if (mat === G.mat) { let v = null; for (let i = 0; i < l.length; i++) { const q = l[i].cv; if (!q) continue; q.got++; if (q.on[q.on.length - 1] !== m && !q.on.includes(m)) { q.on.push(m); (v ||= []).push(q); } } if (v) m.userData.cov = v; } return m; };
}
const put = (o) => { if (o.visible) { o.visible = false; OFF.push(o); } };
let ck = ''; const cutKey = () => { const S = RH.seeing; return S ? S.uCn.value.map(v => (v.x ? 1 : 0) + (v.y ? 1 : 0) + (v.z ? 1 : 0)).join('') + (S.uCk.value.x > 0 | S.uCk.value.y > 0 | S.uCk.value.z > 0 | S.uCk.value.w > 0) : ''; };
const trim = (W) => {
  const c = G.cam.position, far = RH.shot && RH.shot.map; if (!TH.on || !W || !W.grid || !W.root || W.def.fly || far || c.y > 75) return; const cx = c.x, cy = c.y, cz = c.z, now = performance.now();
  if (W !== tw0 || W.root.children.length !== nr || now - tl > 700) { tw0 = W; tl = now; nr = W.root.children.length; gather(W); occl(W); lx = 1e9; } 
  lead = hyp(cx - RH.me.x, cz - RH.me.z) + .6; if (cutKey() !== ck) { ck = cutKey(); lx = 1e9; } if (hyp(cx - lx, cz - lz) > .22 || Math.abs(cy - ly) > .12) { lx = cx; ly = cy; lz = cz; stamp++; horizon(cx, cy, cz); }
  // a district you've come away from is only its outline again, the same as when you were on your way there
  const gone = TH.gone ||= {}; for (const k in W.towns || {}) { const q = W.towns[k], t = RH.townOf(k); gone[k] = 0; if (W.id !== 'city' || !t || q.st !== 2 || !q.far) continue; const d = off(t.core || t.b, cx, cz), l = (t.near || IN) + 8; q.out = d > l + (q.out ? -5 : 2) ? 1 : 0; if (q.out) { gone[k] = 1; const m = q.far.layers.mask; if (!m) { q.far.layers.mask = 1; MK.push(q.far); } if (!q.far.visible) { q.far.visible = true; OFF.push(q.far); } } }
  const per = Math.tan(G.cam.fov * PI / 360) / .4663 / 77, F = G.cam.matrixWorld.elements, vx = -F[8], vz = -F[10], fl = hyp(vx, vz), flat = fl > .5, hf = Math.min(2.6, Math.atan(Math.tan(G.cam.fov * PI / 360) * G.cam.aspect) / Math.max(.5, fl) + .12), cosf = Math.cos(hf);
  for (let i = 0; i < IT.length; i++) {
    const q = IT[i], o = q.o; if (!o.visible || !o.layers.mask) continue; if (q.tw && gone[q.tw]) { put(o); continue; }
    if (!q.still) { const p = o.position, s = Math.max(o.scale.x, o.scale.y, o.scale.z), b = o.geometry.boundingBox; q.s = q.r * s; if (o.rotation.x || o.rotation.y || o.rotation.z || s !== 1) { const R = q.R * s; q.x0 = p.x - R; q.x1 = p.x + R; q.z0 = p.z - R; q.z1 = p.z + R; q.y1 = p.y + R; } else { q.x0 = p.x + b.min.x; q.x1 = p.x + b.max.x; q.z0 = p.z + b.min.z; q.z1 = p.z + b.max.z; q.y1 = p.y + b.max.y; } }
    const dx = Math.max(q.x0 - cx, 0, cx - q.x1), dz = Math.max(q.z0 - cz, 0, cz - q.z1), d = hyp(dx, dz); if (!q.still && d > Math.max(46, q.s * TH.small)) { put(o); continue; }
    if (q.fine && d > q.fine) { put(o); continue; }
    // and of what's left in the lump, only what'd be more than a few dots high
    if (q.br && d > 9) { const w = d * per; let k = q.br.length - 1; while (k > 0 && q.br[k - 1][0] <= w) k--; const n = q.br[k][1]; if (!n) { put(o); continue; } if (n < q.br[q.br.length - 1][1] && o.geometry.drawRange.count === Infinity) { o.geometry.setDrawRange(0, n); RG.push(o.geometry); } }
    if (d < 5 || !q.dt || o.castShadow && d < 12 || q.y1 - cy > d * 1.6) continue; if (flat) { const X = (q.x0 + q.x1) / 2 - cx, Z = (q.z0 + q.z1) / 2 - cz, l = hyp(X, Z), r = hyp(q.x1 - q.x0, q.z1 - q.z0) / 2; if (l > r + 1 && (X * vx + Z * vz) / l / fl < cosf && (X * vx + Z * vz) / fl < l * cosf - r) continue; }
    if (q.still) { if (q.st !== stamp) { q.st = stamp; q.hd = behind(q, cx, cy, cz, d) ? 1 : 0; } if (q.hd) put(o); } else if (behind(q, cx, cy, cz, d)) put(o);
  }
  for (const g of GP) { const o = g.o; if (!o.visible) continue; if (o.userData.tw && gone[o.userData.tw]) { put(o); continue; } GV.copy(g.c).applyMatrix4(o.matrixWorld); if (hyp(GV.x - cx, GV.z - cz) - g.r > Math.max(60, g.r * TH.small)) put(o); }
  const P = TH.p ||= { x0: 0, x1: 0, z0: 0, z1: 0, y1: 0 }; for (const l of [W.npcs, W.foes]) for (const n of l) { const o = n.J && n.J.root; if (!o || !o.visible) continue; if (n.tw && gone[n.tw]) { put(o); continue; } const d = hyp(n.x - cx, n.z - cz) - .7; if (d < 9) continue; P.x0 = n.x - .7; P.x1 = n.x + .7; P.z0 = n.z - .7; P.z1 = n.z + .7; P.y1 = n.y + 2.5; if (behind(P, cx, cy, cz, d)) put(o); }
  TH.hid = OFF.length;
};
{ const d0 = G.draw; G.draw = () => { OFF.length = MK.length = RG.length = 0; try { trim(RH.W); } catch (e) { if (!TH.bad) console.warn('thrift', e.stack || e); TH.bad = 1; } try { d0(); } finally { for (const o of OFF) o.visible = !o.visible; for (const o of MK) o.layers.mask = 0; for (const g of RG) g.setDrawRange(0, Infinity); } }; }

// ---- putting things up without anybody feeling it. A piece says what it wants, which takes no time, and then it's made a few milliseconds' worth at a go. RH.MORE means it hasn't finished
const MORE = RH.MORE = {}, now = () => performance.now(), KINDS = ['box', 'cyl', 'blob', 'rod', 'text', 'quad', 'tri'];
class Note extends RH.Builder {
  constructor(B) { super(); this.lod = 1; this.solids = B.solids; this.ops = []; this.m = B.m.clone(); }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.stack.push(this.m); this.m = this.m.clone().multiply(NM.compose(NP.set(x, y, z), NQ.setFromEuler(NE.set(rx, ry, rz)), NS.set(s, s, s))); return this; }
  pop() { this.m = this.stack.pop(); return this; }
}
const NM = new THREE.Matrix4(), NP = new THREE.Vector3(), NS = new THREE.Vector3(), NQ = new THREE.Quaternion(), NE = new THREE.Euler();
for (const k of KINDS) Note.prototype[k] = function (...a) { this.ops.push([k, this.m, a, this.shut, this.flat, k === 'text' && RH.Builder.fitted.delete(a[0])]); return k === 'text' ? this.wide(a[0]) * a[4] : this; };
// q: { n: how many pieces to the lot, k, t }. pack(tris) hands back a list of jobs, one for each lump
RH.slowly = (q, C, W, B, S, fn, pack) => {
  const t0 = now(), late = () => now() - t0 > 3; if (!q.run) { if (q.k === 0) q.t = []; const N = new Note(B), c = C.B, w = W.B; C.B = W.B = N; try { fn(C, W, N, S); } catch (e) { console.warn('piece', e.stack || e); } finally { C.B = c; W.B = w; } q.run = { ops: N.ops, i: 0 }; if (late()) return MORE; }
  const r = q.run; if (r.ops) {
    const l = r.ops; let m = null; while (r.i < l.length) { const [k, M, a, sh, fl, fit] = l[r.i++]; if (!M) { k(); if (late()) break; continue; } if (M !== m) { m = M; B.m.copy(M); B.nm.getNormalMatrix(M); } B.shut = sh; B.flat = fl; if (fit) RH.Builder.fitted.add(a[0]); B[k](...a); if (late()) break; }
    B.shut = B.flat = undefined; for (const t of B.tris) q.t.push(t); B.tris.length = 0; if (r.i < l.length) return MORE; r.ops = null; if (++q.k < q.n) { q.run = null; return; } q.k = 0; r.l = pack(q.t); q.t = []; if (late()) return MORE;
  }
  while (r.l.length) { r.l.shift()(); if (late() && r.l.length) return MORE; } q.run = null;
};
})();
