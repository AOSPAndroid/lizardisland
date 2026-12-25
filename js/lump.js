// What stands still is drawn in one go: the little things (a sign, a crate, a bin somebody's left, the birds on the wire) are each a word with the graphics chip, and it's the talking that takes the time
// They're the same corners in the same places, and only the ones that'd have been drawn anyway. As soon as one moves, it's on its own again until it's been still for a bit. js/thrift.js says who's out there, and puts them back after
(() => {
const T = THREE, G = RH.gfx, V = 19, MAX = 90000, MOST = 1500, FEW = 700, ADD = 3000, REST = .4;
// a brick's drawn by where it is on the thing it's on, so that has to come along (lp, ln)
const like = (b) => { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => { b.onBeforeCompile.call(b, s); s.vertexShader = s.vertexShader.replace('vLp=position;', 'vLp=lp;').replace('vLn=normal;', 'vLn=ln;').replace('#include <common>', '#include <common>\nattribute vec3 lp,ln;'); }; m.customProgramCacheKey = () => b.customProgramCacheKey() + 'lump'; m.like = b; m.ver = b.version; return m; };
const KINDS = [[G.mat, 1], [G.mat, 0], [G.matFlat, 1], [G.matFlat, 0]].map(([b, r]) => ({ b, r, m: null, d: null, n: 0, at: new Map(), l: [], was: [], nw: 0, add: 0 })), mats = [G.mat, G.matFlat].map(like);
const blobM = new T.ShaderMaterial(), one = G.shade(); blobM.copy(one.material); blobM.vertexShader = 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}'; let blobs = null;
const L = RH.lump = { on: 1, mats: [...mats], blob: blobM, n: 0 };
const kindOf = (o) => { const m = o.material; return m === G.mat ? (o.receiveShadow ? 0 : 1) : m === G.matFlat ? (o.receiveShadow ? 2 : 3) : -1; };
const start = (k, i) => {
  const g = new T.BufferGeometry(), d = k.d = new Float32Array(MAX * V), ib = k.ib = new T.InterleavedBuffer(d, V); ib.usage = T.DynamicDrawUsage; ['position', 'normal', 'color', 'fx', 'lp', 'ln'].reduce((o, n) => { const z = n === 'fx' ? 4 : 3; g.setAttribute(n, new T.InterleavedBufferAttribute(ib, z, o)); return o + z; }, 0);
  g.setIndex(new T.BufferAttribute(new Uint32Array(120000), 1)); g.index.usage = T.DynamicDrawUsage; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); const m = k.m = new T.Mesh(g, mats[i >> 1]); m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = false; m.receiveShadow = !!k.r; m.visible = false; m.userData.still = 1; k.lo = 1e9; k.hi = 0;
};
const half = T.DataUtils.fromHalfFloat, P3 = new T.Vector3();
// its corners, where they are in the world
const take = (k, o, q) => {
  const g = o.geometry, a = g.attributes, n = a.position.count, e = o.matrixWorld.elements, D = k.d, F = a.fx, hf = F.array.constructor === Uint16Array, i0 = k.n; let j = i0 * V;
  for (let i = 0; i < n; i++, j += V) { const x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i), u = a.normal.getX(i), v = a.normal.getY(i), w = a.normal.getZ(i); D[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; D[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; D[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; D[j + 3] = e[0] * u + e[4] * v + e[8] * w; D[j + 4] = e[1] * u + e[5] * v + e[9] * w; D[j + 5] = e[2] * u + e[6] * v + e[10] * w; D[j + 6] = a.color.getX(i); D[j + 7] = a.color.getY(i); D[j + 8] = a.color.getZ(i); for (let s = 0; s < 4; s++) { const f = F.array[i * 4 + s]; D[j + 9 + s] = hf ? half(f) : f; } D[j + 13] = x; D[j + 14] = y; D[j + 15] = z; D[j + 16] = u; D[j + 17] = v; D[j + 18] = w; }
  q.at = i0; q.gen = k.gen; k.n += n; k.lo = Math.min(k.lo, i0); k.hi = Math.max(k.hi, k.n);
};
const FR = new T.Frustum(), M = new T.Matrix4(), S = new T.Sphere();
const fits = (o, k) => { const g = o.geometry, a = g.attributes, e = o.matrixWorld.elements; if (o.isSkinnedMesh || o.isInstancedMesh || o.renderOrder || o.children.length || !o.frustumCulled || !a.position || !a.normal || !a.color || !a.fx || a.fx.itemSize !== 4 || a.position.isInterleavedBufferAttribute || a.position.usage !== T.StaticDrawUsage || g.morphAttributes.position || a.position.count > (o.userData.still || o.parent.userData.still ? 2200 : MOST * 3) || (g.index ? g.index.count : a.position.count) > MOST * 3) return 0; const x = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], y = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], z = e[8] * e[8] + e[9] * e[9] + e[10] * e[10]; return x > 0 && Math.abs(x - y) < x * 1e-3 && Math.abs(x - z) < x * 1e-3 && o.matrixWorld.determinant() > 0 ? 1 : 0; };
const own = Object.prototype.hasOwnProperty;
let now = 0; const ask = (o, put) => {
  const i = kindOf(o); if (i < 0 || o.children.length) return; const k = KINDS[i], g0 = o.geometry, g = g0.cut || g0, q = o.lmp ||= { e: new Float64Array(16).fill(NaN), t: 0, at: -1, gen: 0, g: null, v: -1, ok: 0 }, e = o.matrixWorld.elements, c = q.e, v = g.attributes.position ? g.attributes.position.version + (g.attributes.color ? g.attributes.color.version : 0) : 0;
  if (q.g !== g || q.v !== v || q.k !== i || e[12] !== c[12] || e[13] !== c[13] || e[14] !== c[14] || e[0] !== c[0] || e[1] !== c[1] || e[2] !== c[2] || e[4] !== c[4] || e[5] !== c[5] || e[6] !== c[6] || e[8] !== c[8] || e[9] !== c[9] || e[10] !== c[10]) { c.set(e); q.g = g; q.v = v; q.k = i; q.t = now; q.at = -1; q.ok = -1; return; }
  if (now - q.t < REST) return; if (q.ok < 0) q.ok = fits(o, k) && !own.call(o, 'onBeforeRender') ? 1 : 0; if (!q.ok) return; const x = g0.index, n = Math.min(g0.drawRange.count, x ? x.count : g.attributes.position.count); if (!n || n > FEW * 3) return;
  if (!g.boundingSphere) g.computeBoundingSphere(); S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); S.radius = S.radius * 1.02 + .1; if (!FR.intersectsSphere(S)) return;
  if (q.at < 0 || q.gen !== k.gen) { const z = g.attributes.position.count; if (left < z) return; if (!k.m) { k.gen = (k.gen || 0) + 1; start(k, i); } if (k.n + z > MAX) { full = k; return; } left -= z; const g1 = o.geometry; if (g1 !== g) o.geometry = g; take(k, o, q); o.geometry = g1; }
  k.l.push(q, x ? x.array : null, n, g0.cutn || 0); put(o, o.castShadow); L.n++;
};
let left = 0, full = null;
const flat = (k) => {
  const l = k.l, w = k.was; let same = l.length === w.length && k.wg === k.gen; if (same) for (let i = 0; i < l.length; i++) if (l[i] !== w[i]) { same = false; break; }
  if (!same) { let m = 0; for (let i = 2; i < l.length; i += 4) m += l[i]; const g = k.m.geometry; if (m > g.index.count) { const o = g.index; g.setIndex(new T.BufferAttribute(new Uint32Array(m * 1.4 | 0), 1)); g.index.usage = T.DynamicDrawUsage; void o; g.dispose(); } const X = g.index.array; let j = 0; for (let i = 0; i < l.length; i += 4) { const b = l[i].at, a = l[i + 1], n = l[i + 2]; if (a) for (let q = 0; q < n; q++) X[j++] = a[q] + b; else for (let q = 0; q < n; q++) X[j++] = q + b; } g.index.updateRange.offset = 0; g.index.updateRange.count = m; g.index.needsUpdate = true; g.setDrawRange(0, m); k.was = l; k.l = w; k.wg = k.gen; }
  if (k.hi > k.lo) { const u = k.ib.updateRange; if (u.count > 0) { k.lo = Math.min(k.lo, u.offset / V); k.hi = Math.max(k.hi, (u.offset + u.count) / V); } // what was asked for last time may not have been sent yet: the ground went missing
    k.ib.updateRange.offset = k.lo * V; k.ib.updateRange.count = (k.hi - k.lo) * V; k.ib.needsUpdate = true; k.lo = 1e9; k.hi = 0; }
};
const shade = (s) => { if (!blobs || blobs.count > 119) return; s.updateMatrixWorld(); S.center.setFromMatrixPosition(s.matrixWorld); S.radius = 2.5 * s.matrixWorld.getMaxScaleOnAxis(); if (FR.intersectsSphere(S)) blobs.setMatrixAt(blobs.count++, s.matrixWorld); };
// what's in a group: the bits, and the round shadow under it. Asked again now and then, as somebody may have put something in it
const bits = (g) => { const o = g.o; if (now < (g.bt || 0)) return; g.bt = now + 1.2 + Math.random(); g.ms = []; g.bs = []; const go = (p, d) => { for (const c of p.children) { if (c.material === one.material) g.bs.push(c); else if (c.isMesh && !c.isSkinnedMesh && !c.children.length && kindOf(c) >= 0) g.ms.push(c); if (d < 6 && !c.isBone && c.children.length) go(c, d + 1); } }; go(o, 0); };
const shown = (o, r) => { for (let p = o; p; p = p.parent) { if (p === r) return true; if (!p.visible || !p.layers.mask) return false; } return false; };
L.go = (IT, GP, put, W) => {
  L.n = 0; if (!L.on) return; for (const m of mats) if (m.ver !== m.like.version) { m.ver = m.like.version; m.needsUpdate = true; } // a hole's been cut in the walls (js/main.js), or it's been closed again
  now = performance.now() / 1000; if (RH.manual) now = L.mt = (L.mt || 0) + RH.dt; const c = G.cam; c.updateMatrixWorld(); FR.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, M.copy(c.matrixWorld).invert())); left = ADD; full = null; for (const k of KINDS) k.l.length = 0;
  for (let i = 0; i < IT.length; i++) { const o = IT[i].o; if (o.visible && o.layers.mask && o.parent && o.parent.visible) ask(o, put); }
  if (!blobs) { blobs = new T.InstancedMesh(one.geometry, blobM, 128); blobs.instanceMatrix.usage = T.DynamicDrawUsage; blobs.frustumCulled = false; blobs.matrixAutoUpdate = false; blobs.renderOrder = 1; blobs.visible = false; } blobs.count = 0; const hide = [];
  for (const g of GP) { const o = g.o; if (!o.visible || !o.layers.mask) continue; bits(g); for (const m of g.ms) if (shown(m, W.root)) ask(m, put); for (const s of g.bs) if (shown(s, W.root)) { shade(s); hide.push(s); } }
  for (const l of [W.npcs, W.foes]) for (const n of l) { const J = n.J, s = J && J.sh; if (s && s.material === one.material && shown(s, W.root)) { shade(s); hide.push(s); } }
  if (blobs.count < 120) { for (const s of hide) put(s); if (blobs.count) { if (blobs.parent !== G.scene) G.scene.add(blobs); blobs.visible = true; blobs.instanceMatrix.updateRange.count = blobs.count * 16; blobs.instanceMatrix.needsUpdate = true; } }
  for (const k of KINDS) if (k.l.length) { if (k.m.parent !== G.scene) G.scene.add(k.m); const was = k.l; flat(k); k.m.visible = true; void was; }
  if (full && now - (full.ft ?? -99) > 30) { full.ft = now; full.gen++; full.n = 0; full.wg = -1; full.lo = 1e9; full.hi = 0; } // no room: begin again, next time
};
L.back = () => { for (const k of KINDS) if (k.m) k.m.visible = false; if (blobs) blobs.visible = false; };
L.leave = () => { L.back(); for (const k of KINDS) if (k.m) { G.scene.remove(k.m); k.m.geometry.dispose(); k.m = k.d = k.ib = null; k.n = 0; k.l = []; k.was = []; k.wg = -1; } if (blobs) { G.scene.remove(blobs); blobs.dispose(); blobs = null; } };
})();
