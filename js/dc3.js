// The Other End, and what it's plugged in with. Every line in the city goes in over that door, and this is where they come out: as thick as your leg, up the
// cabinets, over the aisles, down the backs and along the skirting board. Laid over js/dc1.js from outside. Nothing in here's got a word on it.
(() => {
const T = THREE, { rnd, clamp, lerp } = RH, PI = Math.PI, V = (p) => new T.Vector3(...p);
// a cable with no breaks in it: rings along a line, joined up. l: points; r: how thick
const tube = (B, l, r, col, o = {}) => {
  const n = o.n || 6, N = l.length, rg = []; let up = null;
  for (let i = 0; i < N; i++) { const d = V(l[Math.min(N - 1, i + 1)]).sub(V(l[Math.max(0, i - 1)])).normalize(); if (!up) up = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0); const s = up.clone().cross(d).normalize(), u = d.clone().cross(s).normalize(); up = u; const q = []; for (let k = 0; k < n; k++) { const a = (k + .5) / n * 2 * PI, c = Math.cos(a) * r, e = Math.sin(a) * r; q.push([l[i][0] + s.x * c + u.x * e, l[i][1] + s.y * c + u.y * e, l[i][2] + s.z * c + u.z * e]); } rg.push(q); }
  for (let i = 1; i < N; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; B.quad(rg[i - 1][k], rg[i - 1][j], rg[i][j], rg[i][k], col, { emi: o.emi ?? .03 }); }
};
// from a to b with some slack in it
const sag = (a, b, s, m = 10) => { const l = []; for (let i = 0; i <= m; i++) { const u = i / m; l.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - s * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } return l; };
// round the corners, through these
const bend = (p, m = 14) => new T.CatmullRomCurve3(p.map(V), false, 'centripetal').getPoints(m).map(q => [q.x, q.y, q.z]);
const RUB = [[0x2a3044, 0x343c54, 0x222838, 0x3c4660, 0x8a4a34, 0x2c5a62, 0xa8803a], [0x322c4c, 0x3e3660, 0x282240, 0x483e6c, 0x8a3a6a, 0x3a4a8a, 0xa87a4a]], BR = 0xb08a3a, DK = 0x10131e;
const ROW = [-33.5, -26.5, -19.5, -12.5, -5.5, 5.5, 12.5, 19.5, 26.5, 33.5];
const keep = [[11, -41, 3], [-11, -150, 3.4], [-9, -61, 4], [16, -119, 4]], free = (x, z) => keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r);

function hall(B, W, yr) {
  // how high it is just there, asked of the thing itself, so moving a cabinet moves its cables
  const cabs = (W.dcCabs = B.solids.filter(q => q.x1 - q.x0 > 2.9 && q.x1 - q.x0 < 3.1 && q.z1 - q.z0 > 2 && q.y1 > 5.5 && q.z1 < -16)), top = (x, z) => { let h = 0; for (const c of cabs) if (x > c.x0 - .1 && x < c.x1 + .1 && z > c.z0 - .01 && z < c.z1 + .01) h = Math.max(h, c.y1); return h; };
  const c0 = RUB[yr], col = (i) => { const u = rnd(i * 3.71 + .3); return c0[u > .9 ? 6 : u > .8 ? 5 : u > .7 ? 4 : Math.floor(u * 5.7)]; }; let id = 0;
  W.part(b => {
    // ---- where they come in: a collar as big as a van, over the front hall, and out from it to everybody
    b.push(0, 8, -.05, 0, 1, -PI / 2); b.cyl(0, 0, 0, 2.7, .5, DK, { n: 16 }); b.cyl(0, .5, 0, 2.35, .16, BR, { n: 16 }); b.pop();
    ROW.forEach((x, i) => { const h = Math.min(10.6, top(x, -17.3) - .8), n = Math.abs(x) < 14 ? 4 : 3; if (h < 3) return; for (let k = 0; k < n; k++) { const a = (i * 4 + k) * 2.4, q = .35 + 1.7 * Math.sqrt(rnd(i * 7 + k * 3.1)), sx = Math.cos(a) * q, sy = 8 + Math.sin(a) * q, X = x + (k - (n - 1) / 2) * .66, Y = h - (k % 2) * .9 - rnd(k + i) * .5, r = .15 + rnd(i * 5 + k) * .15; tube(b, bend([[sx, sy, -.5], [sx * 1.1, sy - .1, -1.8], [lerp(sx, X, .5), Math.max(5, lerp(sy, Y, .5) - 1.5 - rnd(k * 7 + i)), -8.8], [X, Y - .3, -15.6], [X, Y, -17.02]], 16), r, col(++id)); b.push(X, Y, -16.98, 0, 1, PI / 2); b.cyl(0, -.05, 0, r + .12, .34, DK, { n: 8 }); b.pop(); } });
    // ---- over the aisles, from one roof to the next, with all the slack nobody could be bothered to cut off
    for (let i = 0; i < 9; i++) { const xa = ROW[i], xb = ROW[i + 1], mid = i === 4; for (let k = 0; k < (mid ? 21 : 9); k++) { const s = ++id, z = mid ? -19 - k * 7.7 - rnd(s) * 3 : -20 - k * 17.4 - rnd(s) * 9; if (z < -176) continue; const z2 = clamp(z + (rnd(s * 2) - .5) * 9, -176, -18), ha = top(xa, z), hb = top(xb, z2); if (!ha || !hb) continue; const lo = Math.min(ha, hb), r = .11 + rnd(s * 3) * .16, dz = (rnd(s * 9) - .5) * 1.4;
      const m = 1 + (rnd(s * 4) > .55 ? 1 : 0) + (mid ? 1 : 0); for (let j = 0; j < m; j++) { const d = Math.min(lo - 5.2, 1.2 + rnd(s * 5 + j) * 3.4 + Math.abs(ha - hb) * .12), o = j * .42, A = [xa + .9, ha + .14, z + o], C = [xb - .9, hb + .14, z2 + o + dz]; const l = sag([xa + 1.5, ha + .1, z + o], [xb - 1.5, hb + .1, z2 + o + dz], Math.max(.3, d * .8), 9); tube(b, [[xa - .6, ha + r, z + o * .6], A, ...l, C, [xb + .6, hb + r, z2 + o * .6]], r * (1 - j * .16), col(s + j * 31)); } } }
    // ---- along the roofs, in a heap
    for (const x of ROW) for (let k = 0; k < 2; k++) for (const [a, e] of [[-57, -17], [-117, -63], [-177, -123]]) { const l = []; for (let z = e - .4; z > a; z -= 3.4) { const h = top(x, z); if (h) l.push([x + (k - .5) * .9 + Math.sin(z * .3 + k * 2 + x) * .22, h + .17, z]); } if (l.length > 2) tube(b, l, .17 + rnd(x + k) * .06, col(++id), { n: 5 }); }
    // ---- down the fronts, in bunches, and off along the floor against the feet of them
    for (const x of ROW) for (const s of [-1, 1]) for (const [a, e] of [[-57, -17], [-117, -63], [-177, -123]]) { const F = x + s * 1.5, near = Math.abs(F) < 8, L = e - a; for (let g = 0; g < (near ? 3 : Math.abs(F) < 25 ? 2 : 1); g++) { const z = e - 2 - L * (g + .15 + .6 * rnd(x * 3 + s + e + g * 5)) / (near ? 3 : 2), h = top(x, z); if (!h || !free(F, z) || Math.abs(z + 90) < 4.5 || z < a + 1) continue; const n = near ? 5 : 3, w = rnd(z + x) > .5 ? 1 : -1; let far = z + w * (3 + rnd(z * 3) * 7); far = clamp(far, a + .8, e - .8); if (Math.abs(far + 90) < 5 || (z + 90) * (far + 90) < 0) far = z + Math.sign(z + 90) * 1.6;
      for (let k = 0; k < n; k++) { const r = .1 + rnd(k * 3 + z) * .1, X = F + s * (r + .02), Z = z + (k - n / 2) * .36, wob = (y) => Math.sin(y * .5 + k * 1.7 + z) * .16, ok = free(F, far) && Math.abs(far) > 1, p = [[F - s * .5, h + r, Z], [X, h - .1, Z]]; for (let y = h - 2.6; y > 1.6; y -= 2.8) p.push([X, y, Z + wob(y)]); const fx = F + s * (.13 + (k % 3) * .2), fy = r + (k > 2 ? .2 : 0); if (ok) p.push([X + s * .03, .75, Z + w * .06], [fx, fy + .06, Z + w * .8], [fx, fy, lerp(Z, far, .5)], [fx - s * .05, fy, far], [F - s * .3, fy + .1, far + w * .35]); else p.push([X, .06, Z]); tube(b, bend(p, near ? 20 : 14), r, col(++id), { n: near ? 6 : 5 }); }
      // somebody's strapped them. Once
      for (const y of [2.3, h * .62]) if (y < h - 1) b.box(F + s * .17, y, z - .16, .42, .13, n * .36 + .1, y < 3 ? BR : DK); } }
    // ---- and down the ends, which is what you see from the door
    for (const x of ROW) for (const e of [-17, -63, -123]) { const h = top(x, e - .4), n = e > -20 ? 4 : 2, w = rnd(x + e) > .5 ? 1 : -1; if (!h) continue; for (let k = 0; k < n; k++) { const r = .11 + rnd(k * 5 + x) * .1, X = x - w * .2 + (k - (n - 1) / 2) * .4 + (rnd(x * 2 + e) - .5) * .8, Z = e + r + .02, p = [[X, h + r, e - .8], [X, h - .1, Z]]; for (let y = h - 2.8; y > 1.8; y -= 3.4) p.push([X + Math.sin(y * .45 + k * 2 + x) * .14, y, Z]); const fz = e + .16 + k * .23; p.push([X, .7, Z + .03], [X + w * .5, r + .04, fz], [x + w * 1.1, r, fz], [x + w * 1.7, r, fz - .3], [x + w * 1.62, r + .06, e - 1.6], [x + w * 1.3, r + .06, e - 2.4]); tube(b, bend(p, 17), r, col(++id), { n: 5 }); } b.box(x - w * .2 + (rnd(x * 2 + e) - .5) * .8, h * .55, e + .17, n * .4 + .16, .13, .4, BR); }
    // ---- from the trays under the roof, straight down, like something growing
    for (const [t, l] of [[-16, [-19.5, -12.5]], [9, [5.5, 12.5]], [23, [19.5, 26.5]]]) { for (let k = 0; k < 4; k++) tube(b, [0, 1, 2, 3, 4, 5].map(i => [t - .6 + k * .4, 27.95 + (k % 2) * .12, -8 - i * 33]), .19, col(++id), { n: 5 }); for (const x of l) for (let k = 0; k < 6; k++) { const z = -21 - k * 27 - rnd(x + k) * 14, h = top(x, z); if (!h || h > 23) continue; for (let j = 0; j < 2; j++) tube(b, bend([[t + Math.sign(x - t) * .5, 27.95, z - 1.4], [t + Math.sign(x - t) * 1.1, 27.5, z - 1], [lerp(t, x, .5), lerp(27, h, .25), z - .5 + j * .3], [x - Math.sign(x - t) * .5, lerp(27, h, .65), z + j * .45], [x - Math.sign(x - t) * .3, h + 1, z + j * .5], [x, h + .2, z + .6 + j * .5], [x + .1, h + .16, z + 2 + j * .5]], 14), .12 + j * .05, col(++id), { n: 5 }); } }
    // ---- and both outside walls, hung on hooks
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const l = []; for (let z = -14; z > -178; z -= 14) for (let i = 0; i < 4; i++) l.push([s * (41.2 - (k % 2) * .3), 10.4 + k * .62 - Math.sin(i / 4 * PI) * (.5 + rnd(k + z) * .7), z - i * 3.5]); tube(b, l, .2 + (k % 3) * .06, col(++id), { n: 5 }); }
    // ---- through the front hall too, along the picture rail, in little brass clips. It's still somebody's house
    for (const [x, y, r, c] of [[-1.8, 2.62, .085, 0x7a5a3c], [-1.8, 2.42, .07, 0x8a3a30], [1.8, 2.6, .095, 0x3a4458], [1.78, 2.38, .07, 0x2f6a4a]]) { tube(b, bend([[x * .5, 2.85, 10.9], [x * .9, 2.8, 10.5], [x, y, 9.7], [x, y, 5], [x, y - .03, 1], [x, y, .1]], 14), r, c); for (let z = 1.4; z < 9.6; z += 2) b.box(x, y - r - .02, z, r * 2.5, r * 2 + .05, .06, BR); }
  }).castShadow = false;
}
for (const [k, yr] of [['dchall', 0], ['dchall07', 1]]) { const a = RH.areas[k], was = a && a.build; if (was) a.build = (B, W, s) => { const r = was(B, W, s); hall(B, W, yr); return r; }; }

// ================= outside, on the wall. By the time they get here they've stopped being wires
RH.piece('dc', (C, W) => { W.part(b => {
  const H = [-345, 6.6, -351.9]; b.push(H[0], H[1], H[2], 0, 1, PI / 2); b.cyl(0, 0, 0, 1.15, .4, DK, { n: 14 }); b.pop();
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, i = k >> 1, r = .16 + rnd(k * 3) * .16, x = 17 + i * 5.2 + rnd(k) * 3, y = 7.4 + i * 1.5; tube(b, bend([[H[0] + s * .3, H[1] + (i - 3) * .2, -351.5], [H[0] + s * 1.7, H[1] + .3 + i * .22, -351.55], [H[0] + s * 6, y - .6, -351.6], [H[0] + s * (x - 4), y - .5 + i * .3, -351.6], [H[0] + s * x, y + 3, -351.6], [H[0] + s * (x + .8), y + 16, -351.62], [H[0] + s * (x + .8), 40.1, -351.7]], 20), r, RUB[0][k % 7 > 4 && k % 3 ? 4 + k % 3 : k % 4], { n: 6 }); for (const u of [6, 11]) if (u < x - 3) b.box(H[0] + s * u, y - .9 - r, -351.75, .16, r * 2 + .5, .5, DK); }
}).castShadow = false; });
})();
