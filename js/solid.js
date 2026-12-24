// What you see is what stops you. Every solid fits the thing it belongs to: turned ones are turned, round ones are round, sloping ones slope.
// Anything big enough to walk into and stood where you'd walk into it is solid without anybody saying so. {solid:0} says it isn't.
(() => {
const T = THREE, A = RH.Area.prototype, B = RH.Builder.prototype, { clamp } = RH, hyp = Math.hypot, R0 = .27, STEP = .42;

// ---- the shape of a thing, once it's been put in its place. o: turned or sloping. rd: round
const shape = (e, x0, y0, z0, x1, y1, z1) => {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2, h = [Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, Math.abs(z1 - z0) / 2], a = [0, 4, 8].map((k, i) => { const l = hyp(e[k], e[k + 1], e[k + 2]) || 1; h[i] *= l; return [e[k] / l, e[k + 1] / l, e[k + 2] / l]; });
  const cx = e[0] * mx + e[4] * my + e[8] * mz + e[12], cy = e[1] * mx + e[5] * my + e[9] * mz + e[13], cz = e[2] * mx + e[6] * my + e[10] * mz + e[14], w = [0, 1, 2].map(k => Math.abs(a[0][k]) * h[0] + Math.abs(a[1][k]) * h[1] + Math.abs(a[2][k]) * h[2]);
  const s = { x0: cx - w[0], x1: cx + w[0], y0: cy - w[1], y1: cy + w[1], z0: cz - w[2], z1: cz + w[2] }; if (Math.max(...h) > 400) return s;
  let u = 0; for (let i = 1; i < 3; i++) if (Math.abs(a[i][1]) > Math.abs(a[u][1])) u = i; const n = Math.abs(a[u][1]), p = (u + 1) % 3, q = (u + 2) % 3, fl = (i) => hyp(a[i][0], a[i][2]); s.lean = n;
  if (n < .8) return s; const P = fl(p) >= fl(q) ? p : q, Q = P === p ? q : p, l = fl(P), ux = a[P][0] / l, uz = a[P][2] / l; if (n > .9995 && (Math.abs(ux) > .9995 || Math.abs(uz) > .9995)) return s;
  const o = s.o = { cx, cz, ux, uz, hw: h[P] * l, hd: Math.abs(-a[Q][0] * uz + a[Q][2] * ux) * h[Q], X: s.x0, Z: s.z1 };
  if (n <= .9995) { const g = a[u][1] > 0 ? 1 : -1, nx = a[u][0] * g, ny = a[u][1] * g, nz = a[u][2] * g; o.sx = -nx / ny; o.sz = -nz / ny; o.t = cy + h[u] / ny; o.th = 2 * h[u] / ny; } return s;
};
// somebody may have moved it since: then it's a plain box again
const fits = (s) => s.o && s.o.X === s.x0 && s.o.Z === s.z1;
const top = (s, x, z) => { const o = s.o; if (!o || o.sx === undefined || !fits(s)) return s.y1; const dx = x - o.cx, dz = z - o.cz, a = clamp(dx * o.ux + dz * o.uz, -o.hw, o.hw), b = clamp(-dx * o.uz + dz * o.ux, -o.hd, o.hd); return o.t + (a * o.ux - b * o.uz) * o.sx + (a * o.uz + b * o.ux) * o.sz; };
const under = (s, x, z) => s.o && s.o.sx !== undefined && fits(s) ? top(s, x, z) - s.o.th : s.y0;
const over = (s, x, z, r) => { if (x <= s.x0 - r || x >= s.x1 + r || z <= s.z0 - r || z >= s.z1 + r) return false; if (s.rd) { const w = s.rd + r; x -= (s.x0 + s.x1) / 2; z -= (s.z0 + s.z1) / 2; return x * x + z * z < w * w; } const o = s.o; if (!o || !fits(s)) return true; x -= o.cx; z -= o.cz; return Math.abs(x * o.ux + z * o.uz) < o.hw + r && Math.abs(-x * o.uz + z * o.ux) < o.hd + r; };
RH.solid = { shape, fits, top, under, over };

// ---- building them
B.solid = function (x0, y0, z0, x1, y1, z1, tag) { const s = shape(this.m.elements, x0, y0, z0, x1, y1, z1); s.tag = tag; this.solids.push(s); return s; };
B.round = function (x, y, z, r, h, tag) { const e = this.m.elements, k = this.size(1), s = this.solid(x - r, y, z - r, x + r, y + h, z + r, tag); if (e[5] / k > .995) { delete s.o; s.rd = r * k; const cx = e[0] * x + e[4] * y + e[8] * z + e[12], cz = e[2] * x + e[6] * y + e[10] * z + e[14]; s.x0 = cx - s.rd; s.x1 = cx + s.rd; s.z0 = cz - s.rd; s.z1 = cz + s.rd; } return s; };
// what might turn out to be in the way. Only the world itself, and only while it's being put up
let L = null; RH.solid.note = (l) => { const o = L; L = l; return o; };
const note = (b, k, x0, y0, z0, x1, y1, z1, o) => { if (!L || !b.lod || o.solid !== undefined || (o.emi || 0) >= 1 || o.pat === 'ink') return; const s = shape(b.m.elements, x0, y0, z0, x1, y1, z1); if (s.y1 - s.y0 < .1 || (s.lean < .8 && s.lean !== undefined)) return; const w = s.o ? Math.min(s.o.hw, s.o.hd) * 2 : Math.min(s.x1 - s.x0, s.z1 - s.z0); if (w < .25 && !(k === 'box' && w > .09 && s.y1 - s.y0 > 1.1 && Math.max(s.x1 - s.x0, s.z1 - s.z0) > .6)) return; s.au = k; s.w = w; s.col = o.no; L.push(s); return s; };
{ const box = B.box, cyl = B.cyl, blob = B.blob;
  B.box = function (x, y, z, w, h, d, c, o = {}) { const t = o.taper ?? 1, k = t < 1 ? .5 + t / 2 : 1; if (L && !(o.no && w > 3 && d > 3 && /[nsew]/.test(o.no))) note(this, 'box', x - w / 2 * k, y, z - d / 2 * k, x + w / 2 * k, y + h, z + d / 2 * k, o); return box.call(this, x, y, z, w, h, d, c, o); };
  B.cyl = function (x, y, z, r, h, c, o = {}) {
    const t = o.taper ?? 1, q = t < 1 ? r * (.4 + t * .6) : r * t; if (o.solid) { cyl.call(this, x, y, z, r, h, c, { ...o, solid: 0 }); this.round(x, y, z, Math.max(r, r * t) * .96, h); return this; }
    if (L && r > .13 && o.pat !== 'leaf' && !(o.open && r > .9)) { const s = note(this, 'cyl', x - q, y, z - q, x + q, y + h, z + q, o); if (s && this.m.elements[5] / this.size(1) > .995) { delete s.o; s.rd = q * this.size(1); const X = (s.x0 + s.x1) / 2, Z = (s.z0 + s.z1) / 2; s.x0 = X - s.rd; s.x1 = X + s.rd; s.z0 = Z - s.rd; s.z1 = Z + s.rd; } } return cyl.call(this, x, y, z, r, h, c, o);
  };
  B.blob = function (x, y, z, w, h, d, c, o = {}) { if (L && o.pat !== 'leaf' && h * this.size(1) > .3) { const e = o.e ?? .55, k = 1 - .2 * e, v = 1 - .16 * e, s = note(this, 'blob', x - w / 2 * k, y - h / 2 * v, z - d / 2 * k, x + w / 2 * k, y + h / 2 * v, z + d / 2 * k, o); if (s && e > .7 && w < d * 1.35 && d < w * 1.35 && this.m.elements[5] / this.size(1) > .97) { const X = (s.x0 + s.x1) / 2, Z = (s.z0 + s.z1) / 2; delete s.o; s.rd = (w + d) / 4 * .92 * this.size(1); s.x0 = X - s.rd; s.x1 = X + s.rd; s.z0 = Z - s.rd; s.z1 = Z + s.rd; } } return blob.call(this, x, y, z, w, h, d, c, o); };
}
const put = (W, s) => { W.solids.push(s); s.big = s.y1 - s.y0 > 2.4 && Math.min(s.x1 - s.x0, s.z1 - s.z0) > 1; if (W.grid) for (let i = Math.floor((s.x0 - 1) / 10); i <= Math.floor((s.x1 + 1) / 10); i++) for (let j = Math.floor((s.z0 - 1) / 10); j <= Math.floor((s.z1 + 1) / 10); j++) { const k = i * 1000 + j, l = W.grid.get(k); if (l) l.push(s); else W.grid.set(k, [s]); } };
// of everything that was put up, what you could walk into and nobody thought of
RH.solid.fill = (W, list, tw) => {
  if (!list || RH.noFill) return []; const got = [], own = W.grid ? null : new Map(), key = (x, z) => Math.floor(x / 4) * 1000 + Math.floor(z / 4), add = (s) => { for (let i = Math.floor((s.x0 - 1) / 4); i <= Math.floor((s.x1 + 1) / 4); i++) for (let j = Math.floor((s.z0 - 1) / 4); j <= Math.floor((s.z1 + 1) / 4); j++) { const k = i * 1000 + j, l = own.get(k); if (l) l.push(s); else own.set(k, [s]); } }; if (own) for (const s of W.solids) if (s.x1 - s.x0 < 600) add(s);
  const near = own ? (x, z) => own.get(key(x, z)) || [] : (x, z) => W.around(x, z), F = W.env.floor, ground = (x, y, z) => { let g = typeof F === 'function' ? F(x, z) : F ?? -999; for (const s of near(x, z)) if (!s.off && s.y1 > g && over(s, x, z, .02)) { const t = top(s, x, z); if (t <= y && t > g) g = t; } return g; };
  // where somebody has to be able to get to
  const pts = []; for (const d of W.doors) pts.push([d.x, d.y ?? 0, d.z, (d.r || 1.7) - .5]); for (const n of W.npcs) pts.push([n.x, n.y, n.z, (n.r || 2.1) - .6]); for (const p of W.pins) if (p.kind === 'clue') pts.push([p.x, p.y - .8, p.z, 1.6]); for (const k in W.spawns) { const s = W.spawns[k]; pts.push([s.x, s.y, s.z, .9]); } for (const l of W.lads || []) pts.push([l.x, l.y0, l.z, -.3], [l.to[0], l.to[1], l.to[2], -.3]); for (const h of W.haunts || []) pts.push([h.x ?? h[0], h.y ?? h[1] ?? 0, h.z ?? h[2], 1]); for (const h of W.hitl || []) pts.push([h.x, h.y, h.z, .5]);
  const deep = (s, x, z) => { if (!over(s, x, z, .3)) return -1; if (s.rd) return s.rd + .3 - hyp(x - (s.x0 + s.x1) / 2, z - (s.z0 + s.z1) / 2); const o = fits(s) && s.o; if (o) { const dx = x - o.cx, dz = z - o.cz; return .3 + Math.min(o.hw - Math.abs(dx * o.ux + dz * o.uz), o.hd - Math.abs(-dx * o.uz + dz * o.ux)); } return .3 + Math.min(x - s.x0, s.x1 - x, z - s.z0, s.z1 - z); };
  const lim = 40, PG = new Map(); for (const p of pts) { const k = Math.floor(p[0] / lim) * 1000 + Math.floor(p[2] / lim), l = PG.get(k); if (l) l.push(p); else PG.set(k, [p]); }
  list.sort((a, b) => a.y0 - b.y0); for (const s of list) {
    const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, hx = (s.x1 - s.x0) / 2, hz = (s.z1 - s.z0) / 2, w = s.w; let ok = 0, g0 = -999; const nx = Math.min(5, 2 + Math.floor(hx / 3)), nz = Math.min(5, 2 + Math.floor(hz / 3)), P = []; for (let i = 0; i <= nx; i++) for (const q of [-1, 1]) P.push([cx + (i / nx * 2 - 1) * (hx + .3), cz + q * (hz + .3)]); for (let i = 1; i < nz; i++) for (const q of [-1, 1]) P.push([cx + q * (hx + .3), cz + (i / nz * 2 - 1) * (hz + .3)]);
    for (const [x, z] of P) { const g = ground(x, Math.max(s.y0 + .5, Math.min(s.y0 + 1.6, s.y1 - .1)), z); if (g < -90) continue; const lo = s.y1 <= g + .47; if (s.y1 > g + .12 && s.y0 < g + 1.4 && !(lo && (w < .45 || s.au === 'blob' || s.y0 > g + .2))) { ok++; g0 = Math.max(g0, g); } } if (!ok) continue;
    // there's one there already
    let c = 0; const yq = Math.max(s.y0 + .02, Math.min(s.y1 - Math.min(.3, (s.y1 - s.y0) / 2), g0 + 1)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const o = fits(s) && s.o, a = i * .92, b = j * .92, x = o ? o.cx + a * o.hw * o.ux - b * o.hd * o.uz : cx + a * hx * (s.rd ? .7 : 1), z = o ? o.cz + a * o.hw * o.uz + b * o.hd * o.ux : cz + b * hz * (s.rd ? .7 : 1); for (const q of near(x, z)) if (!q.off && q.y0 <= yq + .1 && q.y1 >= yq - .02 && over(q, x, z, .06)) { c++; break; } } if (c > 7) continue;
    const big = Math.min(hx, hz) > 1.3; let no = 0; for (let i = Math.floor((s.x0 - 1) / lim); i <= Math.floor((s.x1 + 1) / lim) && !no; i++) for (let j = Math.floor((s.z0 - 1) / lim); j <= Math.floor((s.z1 + 1) / lim) && !no; j++) for (const [x, y, z, r] of PG.get(i * 1000 + j) || []) if (y > s.y0 - 1.5 && y < s.y1 - .2) { const d = deep(s, x, z); if (d > (big ? Math.min(r, .9) : r)) { no = 1; break; } } if (no) { (W.hollow ||= []).push(s); continue; }
    if (tw) s.tw = tw; put(W, s); if (own) add(s); got.push(s);
  } W.filled = (W.filled || 0) + got.length; return got;
};

// ---- what's under you, over you, and in your way
A.ground = function (x, y, z, r = .16, step = STEP) { const f = this.env.floor; let g = typeof f === 'function' ? f(x, z) : f ?? -999; const l = this.around(x, z); for (let i = 0; i < l.length; i++) { const s = l[i]; if (s.off || x <= s.x0 - r || x >= s.x1 + r || z <= s.z0 - r || z >= s.z1 + r || s.y1 <= g || s.y0 > y + step) continue; if (s.o || s.rd) { if (!over(s, x, z, r)) continue; const t = top(s, x, z); if (t <= y + step && t > g) g = t; } else if (s.y1 <= y + step) g = s.y1; } return g; };
A.ceil = function (x, y, z, r = .16) { let c = 999; for (const s of this.around(x, z)) if (!s.off && s.y1 > y && s.y0 < c && over(s, x, z, r)) { const b = under(s, x, z); if (b >= y && b < c) c = b; } return c; };
// out of whatever you're in, by the shortest way
const shove = (p, s, r, h, step) => {
  if (s.off || p.y + step >= s.y1 || p.y + h <= s.y0) return 0; if (p.x <= s.x0 - r || p.x >= s.x1 + r || p.z <= s.z0 - r || p.z >= s.z1 + r) return 0; let x0 = s.x0, x1 = s.x1, z0 = s.z0, z1 = s.z1, X = p.x, Z = p.z, o = s.o; if (o && !fits(s)) o = null;
  if (o && o.sx !== undefined) { const t = top(s, X, Z); if (p.y + step >= t || p.y + h <= t - o.th) return 0; } if (o) { const dx = X - o.cx, dz = Z - o.cz; X = dx * o.ux + dz * o.uz; Z = -dx * o.uz + dz * o.ux; x0 = -o.hw; x1 = o.hw; z0 = -o.hd; z1 = o.hd; }
  let mx = 0, mz = 0; const w = x1 - x0, d = z1 - z0, rd = s.rd || (w < .7 && d < .7 && w < d * 1.5 && d < w * 1.5 ? Math.max(w, d) / 2 : 0);
  if (rd) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = X - cx, b = (Z - cz) || .01, l = hyp(a, b), q = rd + r; if (l >= q) return 0; mx = a / l * (q - l); mz = b / l * (q - l); }
  else { const a = X - x0 + r, b = x1 + r - X, c = Z - z0 + r, e = z1 + r - Z; if (a <= 0 || b <= 0 || c <= 0 || e <= 0) return 0; const ex = X - clamp(X, x0, x1), ez = Z - clamp(Z, z0, z1); if (ex && ez) { const l = hyp(ex, ez); if (l >= r) return 0; mx = ex / l * (r - l); mz = ez / l * (r - l); } else { const m = Math.min(a, b, c, e); if (m === a) mx = -a; else if (m === b) mx = b; else if (m === c) mz = -c; else mz = e; } }
  if (o) { p.x += mx * o.ux - mz * o.uz; p.z += mx * o.uz + mz * o.ux; } else { p.x += mx; p.z += mz; } p.hit = true; return hyp(mx, mz);
};
A.push = function (p, r, h = 1.3, step = STEP) { const l = this.around(p.x, p.z), n = l.length; for (let k = 0; k < 4; k++) { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, shove(p, l[i], r, h, step)); if (m < .002) break; } };
// how far into something you still are
A.into = function (x, y, z, r = R0, h = 1.3, step = STEP) { let m = 0; const p = { x, y, z }; for (const s of this.around(x, z)) { p.x = x; p.z = z; const d = shove(p, s, r, h, step); if (d > m) m = d; } return m; };
// moving: in steps too short to get through anything, and if there's no room for you, you stay where you were
A.slide = function (p, dx, dz, r = .3, h = 1.8, step = STEP) { const n = Math.max(1, Math.ceil(hyp(dx, dz) / (r * .6))); for (let i = 0; i < n; i++) { const x = p.x, z = p.z; p.x += dx / n; p.z += dz / n; this.push(p, r, h, step); if (this.into(p.x, p.y, p.z, r - .04, h, step) > .01 && this.into(x, p.y, z, r - .04, h, step) < .01) { p.x = x; p.z = z; p.hit = true; } } return p; };
const cut = (s, a, d, pad, py) => { let ax = a.x, az = a.z, dx = d[0], dz = d[2], x0 = s.x0, x1 = s.x1, z0 = s.z0, z1 = s.z1; const o = s.o; if (o && fits(s)) { const x = ax - o.cx, z = az - o.cz; ax = x * o.ux + z * o.uz; az = -x * o.uz + z * o.ux; dx = d[0] * o.ux + d[2] * o.uz; dz = -d[0] * o.uz + d[2] * o.ux; x0 = -o.hw; x1 = o.hw; z0 = -o.hd; z1 = o.hd; }
  let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { const q = k === 0 ? ax : k === 1 ? a.y : az, v = k === 0 ? dx : k === 1 ? d[1] : dz, l = k === 0 ? x0 - pad : k === 1 ? s.y0 : z0 - pad, h = k === 0 ? x1 + pad : k === 1 ? s.y1 + py : z1 + pad; if (Math.abs(v) < 1e-6) { if (q < l || q > h) return null; continue; } let p = (l - q) / v, w = (h - q) / v; if (p > w) { const c = p; p = w; w = c; } if (p > t0) t0 = p; if (w < t1) t1 = w; if (t0 > t1) return null; } HIT[0] = t0; HIT[1] = t1; return HIT; }, HIT = [0, 0];
A.ray = function (a, b, pad = .25, all = false) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; let best = 1; for (const s of this.along(a, b)) { if (s.off || !(s.big || all && s.y1 - s.y0 > 2)) continue; const t = cut(s, a, d, pad, pad); if (t && t[0] > .01) best = Math.min(best, t[0]); } return best; };
A.sees = function (a, b) { const d = [b.x - a.x, b.y - a.y, b.z - a.z]; for (const s of this.along(a, b)) { if (s.off) continue; const t = cut(s, a, d, 0, 0); if (t && t[0] < .97 && t[1] > .03) return false; } return true; };
A.ledge = function (x, y, z, dx, dz, up, near = .5) {
  for (const r of [near, near + .3, near + .6]) { const px = x + dx * r, pz = z + dz * r, g = this.ground(px, y + up, pz, .06, 0); if (g < y + .5) continue; const X = x + dx * (r + .22), Z = z + dz * (r + .22); if (Math.abs(this.ground(X, y + up, Z, .06, 0) - g) > .3) continue; let ok = true; for (const s of this.around(X, Z)) if (!s.off && s.y1 > g + .1 && s.y0 < g + 1.4 && over(s, X, Z, .12) && top(s, X, Z) > g + .1) { ok = false; break; } if (ok) return { x: X, y: g, z: Z }; } return null;
};

// ---- never left inside anything
const holds = (W, x, y, z) => { let l = null; for (const s of W.around(x, z)) if (!s.off && !s.move && s.y0 < y + 1.2 && s.y1 > y + STEP + .03 && over(s, x, z, -.03) && top(s, x, z) > y + STEP + .03 && under(s, x, z) < y + 1.2) (l ||= []).push(s); return l; };
// is there room there, and is it somewhere, or just a hole between two walls?
const room = (W, x, y, z, want = 40) => { const st = .55, K = (a, b) => a * 512 + b, seen = new Set([K(0, 0)]), Q = [[0, 0, x, y, z]]; for (let h = 0; h < Q.length && Q.length < want; h++) { const [i, j, X, Y, Z] = Q[h]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(i + a, j + b); if (seen.has(k)) continue; const p = { x: X + a * st, y: Y, z: Z + b * st }; const ox = p.x, oz = p.z; W.push(p, R0); if (hyp(p.x - ox, p.z - oz) > st * .6) continue; const g = W.ground(p.x, Y, p.z); if (g < Y - 3 || g < -90) continue; seen.add(k); Q.push([i + a, j + b, p.x, g, p.z]); } } return Q.length; };
// the nearest place you could be stood instead. Not through a wall into somewhere that's shut
A.free = function (x, y, z, o = {}) {
  const inn = new Set(holds(this, x, y, z) || []), F = this.env.kill ?? -30; let b = null, bs = 1e9; const eye = { x, y: y + 1, z };
  for (let r = o.from || 0; r < (o.far || 26); r += r < 3 ? .3 : r < 8 ? .6 : 1.4) {
    if (r > bs) break; const n = r ? Math.min(40, Math.max(8, Math.round(r * 9))) : 1; for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + r, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, g = this.ground(X, y + .6, Z); if (g < F || g < y - 2.5 || this.into(X, g, Z, R0 - .01) > 0) continue; const wt = this.wet && this.wet(X, Z); if (typeof wt === 'number' && wt > g + 1) continue;
      let c = 0; const t = { x: X, y: g + 1, z: Z }, d = [t.x - eye.x, t.y - eye.y, t.z - eye.z]; for (const s of this.along(eye, t)) if (!s.off && !inn.has(s) && s.y1 - s.y0 > .9) { const q = cut(s, eye, d, 0, 0); if (q && q[0] < .98) { c = 9; break; } }
      let v = r + c + Math.abs(g - y) * .7; if (v >= bs) continue; const m = room(this, X, g, Z); if (m < 40) v += 14 - m * .3; if (v < bs) { bs = v; b = { x: X, y: g, z: Z }; }
    }
  } return b;
};
A.stuck = function (m) { return !!holds(this, m.x, m.y, m.z); };
RH.solid.settle = (W, m, o = {}) => { if (W.R || RH.gfx.R || !W.solids || !holds(W, m.x, m.y, m.z)) return false; const p = W.free(m.x, m.y, m.z) || (W.safe && !holds(W, W.safe.x, W.safe.y, W.safe.z) ? W.safe : null); if (!p) return false; (W.moved ||= []).push([+m.x.toFixed(1), +m.y.toFixed(1), +m.z.toFixed(1), +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]); if (W.safe && holds(W, W.safe.x, W.safe.y, W.safe.z)) W.safe = { x: p.x, y: p.y, z: p.z, face: m.face || 0 }; m.x = p.x; m.y = p.y; m.z = p.z; m.vx = m.vy = m.vz = 0; m.air = 0; m.top = p.y; if (m.J && !o.quiet) m.J.root.position.set(p.x, p.y, p.z); return true; };
})();
