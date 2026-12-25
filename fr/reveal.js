// Hold LOOK. What the posters say, the doors that aren't there, and the men who've been stood next to you the whole time.
// Walls are found once a place is built, so everywhere has some: a flat bit of wall with a floor in front of it is a poster, a hatch, or a way through.
(() => {
const T = THREE, G = RH.gfx, { clamp, damp, rnd, ang } = RH, PI = Math.PI, K = 0x0b0a10, WH = 0xf5ecd9, GR = 0x4aff9a, S = () => RH.S, pick = (l) => l[Math.floor(Math.random() * l.length)], hyp = Math.hypot, wait = (ms) => RH.wait(ms);
const V = RH.reveal, ray = new T.Raycaster(), o3 = new T.Vector3(), d3 = new T.Vector3();

// what it says, and what it says
const PO = V.PO = [
  ['BUVEZ DU LAIT', 'CE N’EST PAS DU LAIT', 'cup'], ['VOTEZ', 'C’EST LE MÊME HOMME', 'face'], ['SOURIEZ', 'MONTRE-LEUR QUE ÇA VA', 'face'], ['DORMEZ BIEN', 'RESTEZ ENDORMIS', 'moon'], ['SOLDES', 'TU L’AS DÉJÀ', 'tag'], ['APPARTS NEUFS', 'RIEN DERRIÈRE', 'house'], ['CHAT PERDU', 'PERDU : TOI', 'cat'], ['COURSE POUR RIRE', 'COURS', 'man'],
  ['HEUREUX ?', 'QUI LE DEMANDE', 'eye'], ['REJOINS-NOUS', 'C’EST DÉJÀ FAIT', 'hand'], ['AIR PUR', 'NE RESPIRE PAS', 'sun'], ['IL EST 2:07', 'IL EST TOUJOURS 2:07', 'clock'], ['MANGEZ BIEN', 'EUX, OUI', 'cup'], ['FAITES UNE PAUSE', 'ON NE SORT PAS', 'sun'], ['ON VEILLE', 'ON SURVEILLE', 'hand'], ['SERREZ À GAUCHE', 'PAS DE DROITE', 'man'],
  ['APPELLE MAMAN', 'CE N’EST PAS MAMAN', 'phone'], ['BON CHIEN', 'IL SAIT', 'cat'], ['VACANCES !', 'IL N’Y A QU’ICI', 'sun'], ['DIRE BONJOUR', 'NE TE RETOURNE PAS', 'eye'], ['COURS DU SOIR', 'OUBLIE TOUT', 'moon'], ['ARRÊT DE BUS', 'PAS DE BUS. ARRÊTE', 'man'], ['À VOIR', 'ÇA TE VOIT', 'eye'], ['DISPARU', 'REMPLACÉ', 'face'],
  ['FOYER DOUX FOYER', 'CELLULE 4B', 'house'], ['CROYEZ LE DOCTEUR', 'COMPTE SES DENTS', 'face'], ['ATTENTION À LA MARCHE', 'LA MARCHE TE VOIT', 'eye'], ['DEMAIN !', 'ANNULÉ', 'clock']
];
const SC = ['RÉVEILLE-TOI', 'CE MUR EST NEUF', 'J’ÉTAIS LÀ. J’Y SUIS ENCORE', 'ILS NE CLIGNENT PAS', 'ÇA BOUCLE', 'PAS UNE FENÊTRE', 'COMPTE LES PORTES', 'ON L’A DÉJÀ FAIT', 'QUI A DESSINÉ LA LUNE', 'IL N’Y A QUE TOI', 'NE MANGE PAS ICI', 'DEMANDE-LEUR L’ANNÉE', 'LE CIEL EST BAS', 'ÇA T’ENTEND LIRE'];
const CO = [0xc0503a, 0x2f7a72, 0xe0a83a, 0x3a5a9a, 0x7a3a6a, 0x4a7a4a];
const art = {
  cup: (b, c, l) => { b.cyl(0, .3, .05, .2, .42, WH, { n: 10, taper: 1.2 }); if (l) for (let i = 0; i < 3; i++) b.box(-.14 + i * .14, .06, .06, .04, .24, .03, GR, { emi: 1.6 }); else b.box(0, .5, .2, .26, .06, .02, c); },
  face: (b, c, l) => { b.blob(0, .5, .03, .62, .74, .05, l ? 0x4f9a4a : 0xf0c6a0, { e: 1, u: 12, v: 8 }); for (const s of [-1, 1]) { b.blob(s * .14, .58, .06, .13, .1, .03, l ? 0xf2d23a : WH, { e: 1, u: 8, v: 5, emi: l ? 1.4 : 0 }); b.box(s * .14, .53, .08, l ? .03 : .05, .1, .02, K); } b.box(0, .3, .06, l ? .5 : .28, .04, .03, K); if (l) for (let i = 0; i < 6; i++) b.box(-.2 + i * .08, .26, .07, .03, .06, .02, WH); },
  moon: (b, c, l) => { b.blob(0, .5, .03, .66, .66, .05, 0xf2e2a0, { e: 1, u: 14, v: 8 }); if (l) { b.blob(0, .5, .06, .34, .34, .03, 0xb0402a, { e: 1, u: 12, v: 7 }); b.blob(0, .5, .08, .1, .26, .03, K, { e: 1 }); } else b.blob(.16, .56, .05, .5, .5, .05, c, { e: 1, u: 12, v: 7 }); },
  tag: (b, c, l) => { b.box(0, .24, .03, .56, .56, .04, 0xf2d23a); b.text(l ? '0' : '50', 0, .72, .06, .045, K, { emi: 0 }); },
  house: (b, c, l) => { b.box(0, .2, .03, .56, .42, .04, l ? K : WH); b.quad([-.38, .6, .06], [.38, .6, .06], [0, .92, .06], [0, .92, .06], l ? GR : 0xb0402a, { emi: l ? .8 : 0 }); if (l) for (let i = 0; i < 4; i++) b.box(-.2 + i * .13, .2, .06, .03, .42, .02, GR, { emi: 1.4 }); else b.box(0, .2, .06, .14, .26, .02, c); },
  cat: (b, c, l) => { b.blob(0, .44, .03, .6, .5, .05, l ? K : 0x3a3440, { e: .9, u: 12, v: 7 }); for (const s of [-1, 1]) { b.quad([s * .28, .56, .05], [s * .08, .66, .05], [s * .24, .86, .05], [s * .24, .86, .05], l ? K : 0x3a3440); b.quad([s * .08, .66, .05], [s * .28, .56, .05], [s * .24, .86, .05], [s * .24, .86, .05], l ? K : 0x3a3440); b.blob(s * .12, .48, .07, .13, l ? .2 : .1, .03, l ? GR : 0xf2d23a, { e: 1, u: 8, v: 5, emi: l ? 2 : .3 }); } },
  man: (b, c, l) => { b.blob(0, .84, .04, .18, .18, .04, l ? GR : K, { e: 1, emi: l ? 1 : 0 }); b.rod([0, .74, .05], [.05, .44, .05], .06, l ? GR : K, { n: 4 }); for (const [x, y] of [[-.2, .16], [.3, .2]]) b.rod([.05, .44, .05], [x, y, .05], .05, l ? GR : K, { n: 4 }); for (const [x, y] of [[-.24, .56], [.28, .7]]) b.rod([.02, .68, .05], [x, y, .05], .045, l ? GR : K, { n: 4 }); if (l) for (let i = 0; i < 4; i++) b.box(-.3 + i * .2, .1, .08, .03, .86, .02, WH, { emi: .8 }); },
  eye: (b, c, l) => { b.blob(0, .5, .03, .86, .46, .05, WH, { e: 1, u: 14, v: 8 }); b.blob(l ? 0 : .1, .5, .06, .34, .34, .03, l ? 0xd0301a : 0x3a7ab0, { e: 1, u: 10, v: 6, emi: l ? 1.2 : 0 }); b.blob(l ? 0 : .12, .5, .08, l ? .07 : .15, l ? .3 : .15, .03, K, { e: 1 }); },
  hand: (b, c, l) => { b.box(0, .2, .03, .34, .36, .05, l ? GR : 0xf0c6a0, { emi: l ? .6 : 0 }); for (let i = 0; i < 4; i++) b.box(-.13 + i * .087, .54, .03, .07, .24 + (i === 1 ? .07 : 0), .05, l ? GR : 0xf0c6a0, { emi: l ? .6 : 0 }); if (l) b.box(0, .26, .06, .22, .22, .02, K); },
  sun: (b, c, l) => { b.blob(0, .5, .04, .4, .4, .05, l ? K : 0xf2c230, { e: 1, u: 12, v: 7 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.rod([Math.sin(a) * .26, .5 + Math.cos(a) * .26, .05], [Math.sin(a) * .4, .5 + Math.cos(a) * .4, .05], .03, l ? GR : 0xf2c230, { n: 3, emi: l ? 1.6 : 0 }); } },
  clock: (b, c, l) => { b.blob(0, .5, .03, .68, .68, .05, WH, { e: 1, u: 16, v: 8 }); for (const [r, n] of l ? [[1.09, .26], [.73, .18], [2.4, .24], [4, .2], [5.2, .26]] : [[1.09, .18], [.73, .26]]) b.rod([0, .5, .07], [Math.sin(r) * n, .5 + Math.cos(r) * n, .07], .025, K, { n: 4 }); },
  phone: (b, c, l) => { b.blob(0, .62, .04, .7, .18, .06, l ? 0xd0301a : K, { e: .6 }); for (const s of [-1, 1]) b.blob(s * .28, .5, .04, .2, .26, .06, l ? 0xd0301a : K, { e: .6 }); if (l) b.blob(0, .3, .05, .3, .3, .04, WH, { e: 1, emi: 1 }); }
};
const fit = (b, str, w, h) => Math.min(w / b.measure(str), h / 8);
// words, over as many lines as it takes
const words = (b, str, y, z, w, h, c, o) => { const l = ['']; for (const q of str.split(' ')) { const t = l[l.length - 1]; if (t && (t + ' ' + q).length > 10) l.push(q); else l[l.length - 1] = t ? t + ' ' + q : q; } const s = Math.min(h / l.length / 8.6, ...l.map(q => w / b.measure(q))); l.forEach((q, i) => b.text(q, 0, y - i * s * 8.8, z, s, c, { ...o, th: .02, top: 1 })); };
const paper = (b, p, c) => { b.box(0, 0, .01, 1.3, 1.8, .03, c); b.box(0, .06, .035, 1.18, 1.68, .012, WH); b.push(0, .04, .03); art[p[2]](b, c, 0); b.pop(); words(b, p[0], 1.62, .05, 1.06, .46, K, { emi: 0 }); };
const truth = (b, p) => { b.box(0, 0, .13, 1.34, 1.84, .02, K); b.box(0, .05, .146, 1.24, 1.74, .01, 0x16261f, { emi: .2 }); b.push(0, .02, .15); art[p[2]](b, K, 1); b.pop(); words(b, p[1], 1.66, .19, 1.1, .58, GR, { emi: 1.7 }); };
const hole = (b) => { b.box(0, 0, .03, 1.5, 2.6, .02, 0x020303); for (const s of [-1, 1]) b.box(s * .78, 0, .04, .07, 2.66, .05, GR, { emi: 2.4 }); b.box(0, 2.6, .04, 1.62, .07, .05, GR, { emi: 2.4 }); for (let i = 1; i < 5; i++) { const k = 1 - i * .17; for (const s of [-1, 1]) b.box(s * .72 * k, .5 * (1 - k), .05 - i * .003, .025, 2.5 * k, .01, GR, { emi: 1.6 - i * .3 }); b.box(0, .5 * (1 - k) + 2.5 * k, .05 - i * .003, 1.44 * k, .025, .01, GR, { emi: 1.6 - i * .3 }); } };
const hatch = (b) => { b.box(0, .5, .03, .9, .8, .04, 0x0d1a16); for (const s of [-1, 1]) { b.box(s * .45, .48, .05, .05, .86, .05, GR, { emi: 1.8 }); b.box(0, .9 + s * .42, .05, .94, .05, .05, GR, { emi: 1.8 }); } b.box(.26, .84, .08, .1, .16, .06, 0xf2c230, { emi: 1 }); for (let i = 0; i < 3; i++) b.box(-.22, .7 + i * .16, .07, .28, .04, .02, GR, { emi: 1 }); };

// ---- finding somewhere to put things
const still = (W) => W.root.children.filter(g => g.userData.still);
// is it flat, and is there anywhere to stand? hands back where the wall really is
const flat = (W, c) => { for (const o of [0, 1, -1, 2, -2]) { const f = flat1(W, c.f ? { ...c, z: c.z + o } : { ...c, x: c.x + o }); if (f) return f; } return null; };
// A block of street is ten thousand triangles and asking a ray to try every one of them takes longer than drawing them, so each block is sorted into two metre squares the first time a wall in it's asked about.
// Nothing that lies flat goes in: these rays run level, and can't touch it. The answers are to the last digit the ones three.js gave
const CL = 2, va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), hp = new T.Vector3(), cen = new T.Vector3();
const sorted = (m) => {
  const g = m.geometry; if (g.sq) return g.sq; const P = g.attributes.position.array, I = g.index && g.index.array, n = (I ? I.length : P.length / 3) / 3, s = g.boundingSphere, x0 = Math.floor((s.center.x - s.radius) / CL), z0 = Math.floor((s.center.z - s.radius) / CL), w = Math.floor((s.center.x + s.radius) / CL) - x0 + 1, d = Math.floor((s.center.z + s.radius) / CL) - z0 + 1, ct = new Uint32Array(w * d + 1); let out = null;
  for (let go = 0; go < 2; go++) {
    for (let t = 0; t < n; t++) { const a = I ? I[t * 3] : t * 3, b = I ? I[t * 3 + 1] : t * 3 + 1, c = I ? I[t * 3 + 2] : t * 3 + 2, A = a * 3, B = b * 3, C = c * 3, ax = P[A], ay = P[A + 1], az = P[A + 2], bx = P[B], by = P[B + 1], bz = P[B + 2], cx = P[C], cy = P[C + 1], cz = P[C + 2]; if (ay === by && by === cy) continue;
      const i0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) / CL - .001) - x0), i1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) / CL + .001) - x0), j0 = Math.max(0, Math.floor(Math.min(az, bz, cz) / CL - .001) - z0), j1 = Math.min(d - 1, Math.floor(Math.max(az, bz, cz) / CL + .001) - z0);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * d + j; if (go) { const q = --ct[k] * 3; out[q] = a; out[q + 1] = b; out[q + 2] = c; } else ct[k]++; } }
    if (!go) { for (let i = 1; i <= w * d; i++) ct[i] += ct[i - 1]; out = new (P.length > 196605 ? Uint32Array : Uint16Array)(ct[w * d] * 3); }
  }
  return g.sq = { x0, z0, w, d, ct, out };
};
// how far along the ray the first solid thing is
const hit = (l) => {
  const r = ray.ray, o = r.origin, e = r.direction, ex = o.x + e.x * 2, ez = o.z + e.z * 2; let best = 1 / 0;
  for (const top of l) for (const m of top.isMesh ? [top] : top.children) {
    if (m.material === G.matVeil || m.material === G.matGlow || !m.isMesh) continue; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); cen.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); const R = g.boundingSphere.radius + 2.1; if (cen.distanceToSquared(o) > R * R) continue;
    const M = m.matrixWorld.elements; if (m.children.length || !P1(g.attributes.position) || M[0] !== 1 || M[5] !== 1 || M[10] !== 1 || M[12] || M[13] || M[14]) { const t = ray.intersectObject(m, true).find(i => i.object.material !== G.matVeil && i.object.material !== G.matGlow); if (t && t.distance < best) best = t.distance; continue; }
    const s = sorted(m), P = g.attributes.position.array, i0 = Math.max(0, Math.floor(Math.min(o.x, ex) / CL) - s.x0), i1 = Math.min(s.w - 1, Math.floor(Math.max(o.x, ex) / CL) - s.x0), j0 = Math.max(0, Math.floor(Math.min(o.z, ez) / CL) - s.z0), j1 = Math.min(s.d - 1, Math.floor(Math.max(o.z, ez) / CL) - s.z0);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = s.ct[i * s.d + j] * 3, z = s.ct[i * s.d + j + 1] * 3; k < z; k += 3) { if (r.intersectTriangle(va.fromArray(P, s.out[k] * 3), vb.fromArray(P, s.out[k + 1] * 3), vc.fromArray(P, s.out[k + 2] * 3), true, hp)) { const D = o.distanceTo(hp); if (D <= ray.far && D < best) best = D; } }
  } return best;
};
const P1 = (a) => a.isBufferAttribute && a.itemSize === 3;
const flat1 = (W, c) => {
  const { x, z, y0, y1, w, h, f } = c, nx = f || 0, nz = f ? 0 : 1, tx = nz, tz = -nx, g = W.ground(x + nx * .9, y0 + 1, z + nz * .9, .2); if (g < -50 || Math.abs(g - y0) > 1.3 || y1 - g < h + .05) return null; for (const s of [-1, 1]) if (Math.abs(W.ground(x + nx * 1.3 + tx * s * w / 2, g + .3, z + nz * 1.3 + tz * s * w / 2, .1) - g) > .1) return null;
  const a0 = x + (f ? Math.min(nx * .12, nx * 1.3) : -w / 2), a1 = x + (f ? Math.max(nx * .12, nx * 1.3) : w / 2), b0 = z + (f ? -w / 2 : .12), b1 = z + (f ? w / 2 : 1.3); for (const s of W.around(x + nx * .6, z + nz * .6)) if (!s.off && s.x0 < a1 && s.x1 > a0 && s.z0 < b1 && s.z1 > b0 && s.y1 > g + .35 && s.y0 < g + h) return null; for (const d of W.doors) if (hyp(d.x - x, d.z - z) < 2.2 && Math.abs((d.y || 0) - g) < 2) return null;
  const b = c.b, l = W.stills ||= still(W); let q = null, lo = 0; for (const [a, u] of [[0, .5], [-.5, .1], [.5, .1], [-.5, .95], [.5, .95], [0, .35], [0, .75]]) { ray.set(o3.set(x + nx * 1.5 + tx * a * w, g + b + u * (h - b), z + nz * 1.5 + tz * a * w), d3.set(-nx, 0, -nz)); ray.near = 0; ray.far = 2; const t = hit(l); if (t > 2) return null; const D = 1.5 - t; if (q === null) q = lo = D; q = Math.max(q, D); lo = Math.min(lo, D); if (q - lo > c.tol) return null; }
  return q < -.2 || q > .6 ? null : { x: x + nx * q, y: g, z: z + nz * q };
};
// can you get to it? A flat bit of wall inside a hill, or a gap nobody can climb into, isn't a way through. Walks out from in front of it: enough floor, a door, a drop or a hop out of there will do
const shut = (W, c) => {
  const s = .7, q = [[c.x, c.at.y, c.at.z + 1]], seen = new Set(['0,0']), I = [[0, 0]], ds = W.doors.filter(d => hyp(d.x - c.x, d.z - c.z) < 14 && d.label !== 'PASSER À TRAVERS LE MUR' && d.label !== 'L’OUVRIR');
  for (let i = 0; i < q.length; i++) { if (q.length > 240) return false; const [a, b, e] = q[i]; if (ds.some(d => hyp(d.x - a, d.z - e) < 1.1 && Math.abs((d.y || 0) - b) < 2)) return false;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = I[i][0] + u, r = I[i][1] + v, k = p + ',' + r; if (seen.has(k)) continue; const x = q[0][0] + p * s, z = q[0][2] + r * s, g = W.ground(x, b, z); if (g < b - .6 && g > -70 && W.into(x, b, z, .26) < .05) return false; if (g > b + .41 || g < b - .6 || W.into(x, g, z, .26) > .12) { if (W.into(x, Math.max(b, g) + 1, z, .26) < .05) return false; continue; } seen.add(k); q.push([x, g, z]); I.push([p, r]); } }
  return true;
};
const kit = (W) => { const n = W.cells; return n ? (x, z, y) => n.some(c => x > c.x0 && x < c.x1 && z > c.z0 - 1 && z < c.z1 + 7 && Math.abs(c.y - y) < 3) : () => true; };
const cand = (solids, l, ok, big) => {
  for (const q of solids) { const w = q.x1 - q.x0, h = q.y1 - q.y0; if (q.move || q.tag || h < 2.4 || w < 1.8 || q.y0 < -70) continue; const n = Math.max(1, Math.floor(w / 5)); for (let i = 0; i < n; i++) { const x = q.x0 + w * (i + .5) / n + (rnd(q.x0 + i * 7.7 + q.z1) - .5) * Math.min(3, w / n * .5), y0 = Math.max(q.y0, big && q.y0 < 1 ? 0 : -70); if (!ok(x, q.z1, y0)) continue; l.push({ x, z: q.z1, y0, y1: q.y1, tw: q.tw, tn: q.tw, r: rnd(x * 3.17 + q.z1 * 1.31 + y0 * .7) }); }
    // and round the sides, for paper only
    const d = q.z1 - q.z0; if (d < 1.8) continue; const m = Math.max(1, Math.floor(d / 6)); for (const f of [-1, 1]) for (let i = 0; i < m; i++) { const z = q.z0 + d * (i + .5) / m, x = f > 0 ? q.x1 : q.x0, y0 = Math.max(q.y0, big && q.y0 < 1 ? 0 : -70); if (ok(x, z, y0)) l.push({ x, z, y0, y1: q.y1, f, tw: q.tw, tn: q.tw, r: rnd(x * 2.17 + z * 1.71 + y0 * .7) }); } }
};
// a district's gone up, or come down
V.more = (W, solids) => { const R = W.rev; if (!R) return; W.stills = null; const l = []; cand(solids, l, () => true, W.id === 'city'); for (const c of l) { c.tw = 1; R.l.push(c); if (c.tn && !c.f && c.r < .4) R.seek.push(c); } };
V.less = (W, id) => { const R = W.rev; if (!R) return; W.stills = null; const t = RH.townOf(id).b, gone = (c) => c.tw && c.x > t[0] && c.x < t[2] && c.z > t[1] && c.z < t[3]; for (const c of R.on) if (gone(c)) for (const q of c.m || []) { W.root.remove(q); q.geometry.dispose(); } R.on = R.on.filter(c => !gone(c)); R.l = R.l.filter(c => !gone(c)); R.seek = R.seek.filter(c => !gone(c)); R.doors = R.doors.filter(c => !c.tn || c.tn !== id); if (W.ink) W.ink = W.ink.filter(c => { if (c.x < t[0] || c.x > t[2] || c.z < t[1] || c.z > t[3]) return true; if (c.m) { W.root.remove(c.m); c.m.geometry.dispose(); } return false; }); };
V.into = (W, s) => {
  if (W.def.fly || !W.solids || G.R || ['title', 'home', 'cell', 'yellow', 'behind'].includes(W.id)) return; const l = [], ok = kit(W), big = W.id === 'city', deep = !!W.nodeId || !!(W.def && W.def.plan);
  cand(W.solids, l, ok, big);
  l.sort((a, b) => a.r - b.r); W.rev = { l, doors: [], seek: [...l.filter(c => !c.f && !c.tn).slice(0, 260), ...l.filter(c => !c.f && c.tn && c.r < .4)], want: big ? 12 : deep ? 4 : W.def.inside ? 1 : 4, on: [], t: 0, n: 0 }; void s;
  if (s.hid && s.hid.a === W.id) W.spawn('hid', s.hid.x, s.hid.y, s.hid.z, 0); W.tick((dt, t) => tick(W, dt, t));
};
const put = (W, c, fn, veil, y = 0) => { const m = W.part(b => { b.push(c.x, c.at.y + y, c.at.z, (c.f || 0) * PI / 2); fn(b); b.pop(); }, veil ? G.matGlow : undefined); m.castShadow = false; if (veil && V.fresh) V.fresh(m); return m; };
const key = (W, c) => (W.nodeId ? 'n' + W.nodeId : W.id) + ':' + Math.round(c.x) + ',' + Math.round(c.z);
const LOOKING = () => RH.belief > .42;
// it's part of a district, so it goes when the district does
const ours = (W, c, fn) => { const r = W.root.children.length, k = ['L', 'doors', 'ticks'], n = k.map(q => W[q].length); fn(W, c); if (c.tn) { for (const o of W.root.children.slice(r)) o.userData.tw = c.tn; k.forEach((q, i) => { for (const o of W[q].slice(n[i])) o.tw = c.tn; }); } };

// a way through. They come in twos, except the odd one, which goes round the back
const door = (W, c) => {
  const R = W.rev, i = c.pi = R.doors.filter(d => d.tn === c.tn).length; R.doors.push(c); c.door = 1; put(W, c, hole, 1); { const V = W.part(b => { let k = 0; for (let i = 0; i < 11; i++) { const z = c.at.z + 1.7 + i * 1.15, x = c.x + (i & 1 ? .16 : -.16) + Math.sin(i * .5) * .3, g = W.ground(x, c.at.y + .3, z, .1); if (Math.abs(g - c.at.y) > .3) break; b.push(x, g + .03, z, PI + (rnd(i) - .5) * .4); b.blob(0, 0, .1, .15, .02, .26, GR, { e: 1, u: 8, v: 4, emi: 1.8 - i * .11 }); b.blob(0, 0, -.14, .11, .02, .12, GR, { e: 1, u: 7, v: 4, emi: 1.8 - i * .11 }); b.pop(); k++; } if (!k) b.box(0, -90, 0, .01, .01, .01, K); }, G.matGlow); V.castShadow = false; }
  const li = W.light({ x: c.x, y: c.at.y + 1.6, z: c.at.z + 1.2, col: GR, int: 0, range: 6 }); W.tick(() => { li.int = 2 * RH.belief; });
  W.door({ x: c.x, z: c.at.z + .8, y: c.at.y, r: 1.7, label: 'PASSER À TRAVERS LE MUR', when: LOOKING, fn: () => RH.scene(async () => {
    const s = S(), h = s.hidn ||= {}, k = key(W, c), first = !h[k]; h[k] = 1; const q = R.doors.find(d => d.tn === c.tn && d.pi === (i ^ 1)), behind = !q || i % 5 === 4; RH.glt = 1; RH.audio.fx('zap'); await wait(260); await RH.lids(0, 300); if (first) RH.coins(2);
    if (behind) { s.hid = { a: W.id, x: c.x, y: c.at.y, z: c.at.z + 1.2 }; RH.locked = false; return RH.go('behind', 'in', { mute: 1 }); }
    h[key(W, q)] = 1; RH.me.place({ x: q.x, y: q.at.y, z: q.at.z + 1.1, face: 0 }); RH.cut(); RH.glt = .7; await RH.lids(1, 360); const n = Object.keys(h).length; if (!s.f.hid1) { s.f.hid1 = 1; await RH.say(['', 'Tu rentres dans le mur. Le mur te laisse faire.'], ['', 'Elle n’était pas là parce que personne n’avait regardé.']); } else if (first && n % 3 === 0) RH.ui.toast(`${n} portes qui n’existent pas. Pour l’instant.`, 3);
  }) });
};
const poster = (W, c) => { const i = V.which ? V.which(W, c, W.rev) : Math.floor(rnd(c.x * 1.9 + c.z * 2.3) * PO.length); if (i < 0) return; const p = PO[i], col = CO[i % CO.length]; c.m = [put(W, c, b => { b.push(0, 0, 0, 0, 1, 0, (rnd(c.x) - .5) * .07); paper(b, p, col); b.pop(); }, 0, .95), put(W, c, b => truth(b, p), 1, .93)]; c.i = i; };
const scrawl = (W, c) => { const t = V.scrawled ? V.scrawled(W, c.x, c.z, SC, c.tn) : SC[Math.floor(rnd(c.x * 2.7 + c.z) * SC.length)]; c.m = [put(W, c, b => { b.push(0, 0, 0, 0, 1, 0, (rnd(c.z) - .5) * .16); words(b, t, 1.9, .05, 2.3, 1.5, GR, { emi: 1.5 }); b.pop(); }, 1, .5)]; };
const cache = (W, c) => {
  const k = key(W, c), s = S(); if ((s.hidw ||= {})[k]) return; const m = put(W, c, hatch, 1); c.m = [m]; c.keep = 1;
  W.door({ x: c.x, z: c.at.z + .8, y: c.at.y, r: 1.5, label: 'L’OUVRIR', when: () => LOOKING() && !s.hidw[k], fn: () => { s.hidw[k] = 1; W.root.remove(m); RH.audio.fx('take'); const n = s.f.hidw = (s.f.hidw || 0) + 1, l = Object.keys(RH.WEP).filter(q => !(s.weps || {})[q] && !RH.WEP[q].cop); if (n % 5 === 0 && l.length) { const q = pick(l); (s.weps ||= {})[q] = 1; s.wep = q; RH.ui.toast(`Derrière le mur : ${RH.WEP[q].n}. Il y a ton nom dessus. De ton écriture.`, 4); } else if (n % 4 === 0) { s.hp = RH.hpMax(); RH.ui.toast('Un bocal de souffle, à quelqu’un. Ça va beaucoup mieux. Tu n’y penses pas.', 3.6); } else { RH.coins(2 + n % 3); RH.ui.toast(pick(['Quelqu’un faisait des économies, derrière le mur.', 'Des boutons. Encore tièdes.', 'C’est marqué « POUR PLUS TARD ». On est plus tard.']), 2.6); } G.bits.burst({ x: c.x, y: c.at.y + 1, z: c.at.z + .4 }, 24, { c: [.29, 1, .6], sp: 2, up: 4, s: .08, g: 3, life: 1.4 }); RH.save(); } });
};

// ---- the ones who've been stood there all along
const AG = V.AG = { l: [], t: 6 };
const say = ['VOUS N’ÊTES PAS CENSÉ VOIR ÇA', 'IL NOUS VOIT', 'FERMEZ LES YEUX, JE VOUS PRIE', 'REGARDEZ AILLEURS, MERCI'];
const drop = (W, a) => { W.lose(a.J.root); AG.l = AG.l.filter(q => q !== a); };
const clear = (W, x, z, y) => { const g = W.ground(x, y + .5, z, .3); if (Math.abs(g - y) > .8) return null; for (const s of W.around(x, z)) if (!s.off && x > s.x0 - .5 && x < s.x1 + .5 && z > s.z0 - .5 && z < s.z1 + .5 && s.y1 > g + .4 && s.y0 < g + 1.9) return null; return g; };
const lurk = (W, d0) => { const m = RH.me, y = W.view.yaw + PI; for (let i = 0; i < 24; i++) { const a = y + (Math.random() - .5) * 2, d = d0 + Math.random() * 4, x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d, g = clear(W, x, z, m.y); if (g === null || AG.l.some(q => hyp(q.x - x, q.z - z) < 2.4)) continue; const J = RH.cast.watcher(Math.floor(Math.random() * 9)); G.ghost(J, 0x5affa8, 0); J.root.position.set(x, g, z); W.root.add(J.root); AG.l.push({ J, x, y: g, z, t: 0, k: 0, W }); return true; } return false; };
const agents = (W, dt) => {
  const m = RH.me, s = S(), tr = RH.truths(); if (AG.l.length && AG.l[0].W !== W) AG.l = []; const calm = RH.busy() || RH.police.hunting() || m.swim || m.lad || W.job && W.job.on; const b = RH.belief; AG.t -= dt * (b > .5 ? 1 : .35);
  if (!calm && b > .55 && AG.t < 0 && !AG.l.length && (tr > 0 || s.f.ag)) { AG.t = 38 - Math.min(16, tr * 1.6) + Math.random() * 20; const n = 1 + Math.min(2, Math.floor(tr / 5)); let k = 0; for (let i = 0; i < n; i++) if (lurk(W, 6.5 + i * 1.5)) k++; if (k) { RH.audio.fx('near'); if (!s.f.ag) { s.f.ag = 1; RH.ui.toast('Ils sont là depuis le début. Arrête de regarder avant qu’ils ne le remarquent.', 4.4); } } }
  let near = null, nd = 99; for (const a of [...AG.l]) {
    a.t += dt; const d = hyp(a.x - m.x, a.z - m.z); a.J.gm.uniforms.k.value = clamp(b * 1.5) * (1.1 + .5 * Math.sin(a.t * 23) * (Math.sin(a.t * 3.1) > .8 ? 1 : .1)); a.J.root.rotation.y = Math.atan2(m.x - a.x, m.z - a.z); RH.pose(a.J, { k: 'idle', v: 0 }, a.t, dt);
    // shut your eye and they come a bit closer
    if (b < .2 && !calm && d > 2.6) { const f = a.J.root.rotation.y, x = a.x + Math.sin(f) * dt * .9, z = a.z + Math.cos(f) * dt * .9, g = clear(W, x, z, a.y); if (g !== null) { a.x = x; a.z = z; a.y = g; a.J.root.position.set(x, g, z); } } if (a.t > 26 || d > 24) { drop(W, a); continue; } if (d < nd) { nd = d; near = a; } }
  if (near && !calm && b > .55) { near.k += dt * (nd < 5 ? 1.5 : 1); RH.shock = Math.max(RH.shock, .12 * near.k); if (near.k > 1.9 - Math.min(.7, tr * .05)) { const a = near; drop(W, a); RH.glt = 1; RH.audio.fx('sting'); RH.shake(.3); const f = W.foe('watcher', a.x, a.y, a.z, { state: 'walk', face: a.J.root.rotation.y, hidden: 1, arrive: false, btn: 4 }); f.say = '!'; f.sayT = 1; G.bits.burst({ x: a.x, y: a.y + 1, z: a.z }, 40, { c: [.29, 1, .6], sp: 4, up: 3, s: .1, g: 4, life: 1 }); RH.ui.toast('« ' + pick(say) + '. »', 3); for (const q of AG.l) q.t = 20; } }
};

// ---- every step
const tick = (W, dt) => {
  const R = W.rev, m = RH.me; if (!R) return;
  // looking for doors, a wall or two at a time. Not near each other, or they'd meet
  // three to a district, wherever it is
  const t0 = performance.now(); R.sk = (R.sk || 0) + 1; for (let i = 0, n = 0; i < 60 && n < 2 && R.seek.length && performance.now() - t0 < 2; i++) { if (R.seek[0].tn && R.sk % 3) break; const c = R.seek.shift(); if (R.doors.filter(d => d.tn === c.tn).length >= (c.tn ? 3 : R.want)) continue; n++; if (R.doors.some(d => hyp(d.x - c.x, d.z - c.z) < (W.id === 'city' ? 34 : 12)) || W.id === 'city' && !c.tn && (c.y0 > .5 || c.x < -96 || c.z > 104)) continue; c.at = flat(W, { ...c, w: 1.7, h: 2.7, b: .1, tol: .03 }); if (c.at) c.x = c.at.x; if (c.at && (W.id !== 'city' || clear(W, c.x, c.at.z + 3, c.at.y) !== null) && !shut(W, c)) ours(W, c, door); else c.at = null; }
  if ((R.t -= dt) < 0) {
    R.t = .16; for (const c of R.on) if (c.m && !c.keep && hyp(c.x - m.x, c.z - m.z) > 56) { for (const q of c.m) { W.root.remove(q); q.geometry.dispose(); } c.m = null; c.gone = 1; } R.on = R.on.filter(c => c.m);
    // as many as there's time for, so you can't outrun them
    for (let k = 0; k < 4 && performance.now() - t0 < 3; k++) { let best = null, bd = 36; for (const c of R.l) { if (c.done && !c.gone && !c.re || c.door) continue; const d = hyp(c.x - m.x, c.z - m.z) + Math.abs(c.y0 - m.y) * 1.5; if (c.re && d > 13) continue; if (d < bd) { bd = d; best = c; } }
    if (!best) break; { const c = best; c.re = !c.done && bd > 13; c.done = 1; const again = c.gone; c.gone = 0; const near = R.l.some(q => q !== c && (q.m || q.door) && hyp(q.x - c.x, q.z - c.z) < (c.r < .5 ? 5 : 8) && Math.abs(q.y0 - c.y0) < 3); if (!near) { const u = rnd(c.r * 977), big = V.xray && u > .42 && u < .62; if (!again || !c.at) c.at = big && flat(W, { ...c, w: 2.6, h: 2.6, b: .3, tol: .09 }) || flat(W, { ...c, w: u < .68 ? 1.4 : 1.2, h: u < .68 ? 2.75 : 2.05, b: u < .68 ? .95 : .4, tol: u < .68 ? .1 : .04 }); if (c.at) { c.re = 0; c.x = c.at.x; c.z = c.at.z; if (big && V.xray(W, c)); else if (u < .68) poster(W, c); else if (u < .84 || c.f) scrawl(W, c); else if (!shut(W, c)) ours(W, c, cache); if (c.m) R.on.push(c); } } } }
    // read enough of them and somebody owes you
    if (RH.belief > .6) for (const c of R.on) if (c.i !== undefined && c.m && hyp(c.x - m.x, c.z - m.z) < 9) { const s = S(), p = s.post ||= {}; if (!p[c.i]) { p[c.i] = 1; const n = Object.keys(p).length; RH.audio.fx('truth'); RH.coins(1); if (n % 7 === 0) { s.f.hp = (s.f.hp || 0) + 1; s.hp = RH.hpMax(); } RH.ui.toast(n === PO.length ? 'C’étaient toutes les affiches. Ils vont devoir en imprimer d’autres.' : n % 7 === 0 ? `${n} affiches sur ${PO.length} lues pour de vrai. On te la fait moins facilement.` : `Tu l’as lue pour de vrai. ${n} sur ${PO.length}.`, 2.8); } }
  }
  // and what's on the floor. There's always something, if you look down
  if (RH.belief > .5 && !RH.busy() && !m.swim) { const F = R.fl ||= []; if ((R.ft = (R.ft ?? 0) - dt) < 0) { R.ft = .5; for (const q of [...F]) if (hyp(q.x - m.x, q.z - m.z) > 22) { W.root.remove(q.m); q.m.geometry.dispose(); F.splice(F.indexOf(q), 1); } if (F.length < 3) for (let i = 0; i < 6; i++) { const a = W.view.yaw + PI + (Math.random() - .5) * 2.2, d = 4 + Math.random() * 8, x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d, g = clear(W, x, z, m.y); if (g === null || F.some(q => hyp(q.x - x, q.z - z) < 6) || [[-1.2, 0], [1.2, 0], [0, 1], [0, -1]].some(([u, v]) => { const h = clear(W, x + u, z + v, g); return h === null || Math.abs(h - g) > .05; })) continue; const t = V.scrawled && Math.random() < .7 ? V.scrawled(W, x, z, SC) : pick(SC), ow = W.view.yaw, w = W.part(b => { b.push(x, g + .035, z, ow + (Math.random() - .5) * .4); b.push(0, 0, 1, 0, 1, -PI / 2); words(b, t, 2.6, 0, 3.8, 2.6, GR, { emi: 1.5 }); b.pop(); b.pop(); }, G.matGlow); w.castShadow = false; F.push({ x, z, m: w }); break; } } }
  agents(W, dt);
};
// the nearest thing you'd have to LOOK to see, for anybody who's asking
V.put = put; V.clear = clear; V.flat = flat; V.words = words; V.near = (W, r = 24) => { const m = RH.me; let b = null, bd = r; for (const c of W.rev ? W.rev.doors : []) { const d = hyp(c.x - m.x, c.z - m.z) + Math.abs(c.at.y - m.y) * 2; if (d < bd && !(S().hidn || {})[key(W, c)]) { bd = d; b = c; } } return b; };

// ---- round the back. It's where they keep the bits they haven't put up yet
RH.areas.behind = {
  name: '', free: 1, inside: 1, env: { rain: 0, sky: 0, wet: .6, ssr: .6, floor: -999, kill: -14, near: 16, den: .03, inks: [0x040806, 0x1f9a5a, 0xd8f4e0, 9.4, .1], hemi: [0x6affb0, 0x06120c, .16], moon: [0xa0ffd0, .14], dir: [-8, 24, 10], music: 'hollow', cam: { out: 1, cut: 6, yaw: .5, pitch: .62, dist: 14, h: 1 } },
  task: () => 'Trouve par où rentrer.',
  build(B, W) {
    const s = S(), v = s.f.behind = (s.f.behind || 0) + 1, r = (i) => rnd(i * 5.3 + v * 17.1), N = 5, L = 9, id = (i, j) => i * N + j, st = [[2, 4]], seen = new Set([id(2, 4)]), open = [], D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let q = 0;
    while (st.length) { const [i, j] = st[st.length - 1], l = D.map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(id(a, b))); if (!l.length || seen.size > 17) { st.pop(); continue; } const p = l[Math.floor(r(++q) * l.length)]; seen.add(id(...p)); open.push([[i, j], p]); st.push(p); }
    const X = (i) => (i - 2) * L * 1.25, Z = (j) => (j - 4) * L, Yy = (i, j) => Math.round(r(id(i, j) + 60) * 3) * .8, grid = (x, y, z, w, d) => { B.box(x, y - .4, z, w, .4, d, 0x07110d, { solid: 1 }); for (let a = -w / 2; a <= w / 2 + .01; a += w / 6) B.box(x + a, y, z, .035, .012, d, GR, { emi: 1 }); for (let a = -d / 2; a <= d / 2 + .01; a += d / 6) B.box(x, y, z + a, w, .012, .035, GR, { emi: 1 }); };
    // floors, and planks between them. Nobody's painted any of it
    const cells = [...seen].map(k => [Math.floor(k / N), k % N]); for (const [i, j] of cells) { const x = X(i), z = Z(j), y = Yy(i, j); grid(x, y, z, 7.4, 6.4); for (let k = 0; k < 4; k++) B.box(x + (k % 2 ? 3 : -3), y - 12, z + (k > 1 ? 2.6 : -2.6), .1, 11.6, .1, 0x1a3a2a); if (r(id(i, j)) < .75) W.light({ x, y: y + 3.2, z: z + 1, col: r(id(i, j) + 9) < .3 ? 0xffc880 : GR, int: 2, range: 9, flick: r(id(i, j) + 3) < .3 ? .5 : 0 }); }
    for (const [[a, b], [c, d]] of open) { const x0 = X(a), z0 = Z(b), x1 = X(c), z1 = Z(d), y0 = Yy(a, b), y1 = Yy(c, d), n = 14, hz = a !== c; for (let k = 0; k <= n; k++) { const u = k / n, f = clamp((u - .28) / .44), x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; if (hz ? Math.abs(x - x0) < 3.5 || Math.abs(x - x1) < 3.5 : Math.abs(z - z0) < 3 || Math.abs(z - z1) < 3) continue; B.box(x, y0 + (y1 - y0) * f - .2, z, hz ? L * 1.25 / n + .05 : 2, .2, hz ? 2 : L / n + .05, k % 2 ? 0x6a5a40 : 0x5a4a34, { pat: 'plank', solid: 1 }); } }
    // the props. A bit of everywhere: they only need one of each
    const far = cells.map(c => [c, hyp(X(c[0]), Z(c[1]))]).sort((a, b) => b[1] - a[1]), end = far[0][0], P = RH.props; let t = 0;
    for (const [i, j] of cells) { if (i === 2 && j === 4 || i === end[0] && j === end[1]) continue; const x = X(i), z = Z(j), y = Yy(i, j); B.push(x, y, z - 1.6, 0); const k = (t++ + v) % 9;
      if (k === 0) { for (let a = 0; a < 4; a++) { B.box(-2.4 + a * 1.6, 0, 0, 1.3, 2.4, .12, [0x6a4a2a, 0x3a5a7a, 0x8a3a3a, 0x4a6a4a][a], { solid: 1 }); B.blob(-2 + a * 1.6, 1.1, .1, .12, .12, .1, 0xf2c230, { e: 1 }); } B.text('PORTES (RAB)', 0, 3, .1, .05, GR, { emi: 1.5 }); }
      else if (k === 1) { for (let a = 0; a < 5; a++) { B.cyl(-2.2 + a * 1.1, 0, (a % 2) * .7, .1, 2.6 + a * .3, 0x3a2e30, { n: 6, solid: 1 }); B.blob(-2.2 + a * 1.1, 3 + a * .3, (a % 2) * .7, 1.5, 1.4, 1.5, 0x2f6a4a, { e: .9, pat: 'leaf' }); } B.text('ARBRE. ARBRE. ARBRE', 0, .3, 2.1, .04, GR, { emi: 1.5 }); }
      else if (k === 2) { B.blob(0, 2.4, 0, 3.6, 3.6, .5, 0xf2e2a0, { e: 1, u: 20, v: 10, emi: .5 }); for (const e of [-1, 1]) B.rod([e * 1.4, 0, -.4], [e * .6, 2, 0], .08, 0x5a4a34, { n: 4 }); B.solid(-1.6, 0, -.4, 1.6, 3, .4); B.text('LUNE (CONGÉ)', 0, .5, .5, .045, GR, { emi: 1.5 }); }
      else if (k === 3) for (let a = 0; a < 6; a++) { const J = RH.cast.op(a % 2); J.root.position.set(x - 2.6 + a * 1.05, y, z - 1.4 + (a % 2) * .6); J.root.rotation.y = 0; W.root.add(J.root); let f = 1; W.tick((dt, tt) => { if (f || hyp(RH.me.x - x, RH.me.z - z) < 12) { f = 0; RH.pose(J, { k: 'idle', v: 0 }, 0, dt); if (hyp(RH.me.x - x, RH.me.z - z) < 4.5 && J.head) J.head.rotation.y = RH.damp(J.head.rotation.y, clamp(Math.atan2(RH.me.x - J.root.position.x, RH.me.z - J.root.position.z), -1.2, 1.2), 3, dt); void tt; } }); }
      else if (k === 4) { B.box(0, 0, 0, 4.4, 2.7, .1, 0x8a6a5a, { pat: 'paper', solid: 1 }); B.box(-1.2, 0, 1, 1.4, .5, 2, 0x5a3a4a, { solid: 1 }); B.box(-1.2, .5, .3, 1.2, .2, .5, WH); B.box(1.2, .7, .5, 1.6, .08, .8, 0x7a5a3a, { solid: 1 }); B.blob(1.2, 1.1, .4, .7, .6, .5, 0xd8ccaa, { e: .3 }); B.box(1.2, .94, .67, .5, .36, .02, GR, { emi: 1.6 }); B.text('CHEZ TOI (ANCIEN)', 0, 3.1, .1, .05, GR, { emi: 1.5 }); }
      else if (k === 5) { for (let a = 0; a < 3; a++) for (let e = 0; e < 3 - a; e++) P.crate(B, -1.4 + e * 1.3 + a * .65, a * 1.2, 0, 1.15, 0x5a4a34); B.text('ODEURS', -.1, .9, .7, .06, K, { emi: 0 }); }
      else if (k === 6) { for (let a = 0; a < 7; a++) { B.box(-2.6 + a * .86, 0, 0, .7, 1.9, .7, 0x10261c, { solid: 1 }); for (let e = 0; e < 5; e++) B.box(-2.6 + a * .86, .3 + e * .3, .36, .4, .05, .02, (a + e) % 3 ? GR : 0xf2c230, { emi: 1.8 }); } B.text('MÉTÉO · CHATS · LUNDIS', 0, 2.3, .1, .04, GR, { emi: 1.5 }); }
      else if (k === 7) { B.box(0, .02, 1, 3.4, .06, 2.4, 0x3a3440); for (let a = 0; a < 5; a++) { B.cyl(-1.6 + a * .8, 0, .2, .02, 1.6, 0x8a94a0, { n: 4 }); B.blob(-1.6 + a * .8, 1.7, .2, .5, .66, .12, [0xf0c6a0, 0x9a6a44, 0xe0b090, 0x6a4a34, 0xf4d2b4][a], { e: .9 }); for (const e of [-1, 1]) B.blob(-1.6 + a * .8 + e * .1, 1.76, .27, .1, .07, .03, K, { e: 1 }); } B.text('VISAGES A–E', 0, 2.5, .2, .05, GR, { emi: 1.5 }); }
      else { B.cyl(0, 0, 0, 1.4, .3, 0x10261c, { n: 16 }); for (let a = 0; a < 5; a++) B.rod([Math.sin(a * 1.26) * 1.3, .3, Math.cos(a * 1.26) * 1.3], [0, 3.2, 0], .035, GR, { n: 3, emi: 1.6 }); B.solid(-1, 0, -1, 1, 2, 1); B.text('QUELQUE CHOSE (À VOIR)', 0, 3.4, 0, .045, GR, { emi: 1.5 }); }
      B.pop(); }
    const top = far.slice(1).map(q => q[0]).filter(c => !(c[0] === 2 && c[1] === 4)), W0 = [X(end[0]), Yy(...end), Z(end[1])];
    // whoever's on tonight
    const n1 = top[Math.floor(r(33) * top.length)] || [2, 4], NL = [[['LE MACHINISTE', 'Vous êtes en avance. On n’a pas fait cette partie.'], ['YOU', 'C’est quoi, ça ?'], ['LE MACHINISTE', 'C’est l’arrière. Vous pensiez que l’avant tenait tout seul ?']], [['LE MACHINISTE', 'On peint un mur, et personne n’essaie jamais. Trente ans. Vous êtes le premier.'], ['YOU', 'Vous travaillez pour qui ?'], ['LE MACHINISTE', 'Pour vous, je croyais. C’est vous qui n’arrêtez pas de regarder les choses.']], [['LE MACHINISTE', 'Ne touchez pas à la lune. Peinture fraîche.']], [['YOU', 'Il y a quelque chose de vrai, là-dedans ?'], ['LE MACHINISTE', 'L’humidité est vraie. On n’arrive pas à s’en débarrasser.']], [['LE MACHINISTE', 'Ils vous ont inscrit pour une réécriture. J’ai perdu le formulaire. Je n’arrête pas de le perdre. De rien.']]]; let k = v - 1; W.npc('crew', X(n1[0]) + 2.2, Yy(...n1), Z(n1[1]) + 1.6, .2, { name: 'LE MACHINISTE', fresh: () => !W.sh1, talk: async () => { W.sh1 = 1; await RH.chat(NL[k++ % NL.length]); } });
    // something to take home
    const g = top[Math.floor(r(44) * top.length)] || [2, 4], gx = X(g[0]) - 2.4, gz = Z(g[1]) + 1.8, gy = Yy(...g), bx = W.part(b => { b.box(0, 0, 0, .9, .6, .6, 0x1a3a2a); b.box(0, .6, 0, .96, .1, .66, GR, { emi: .8 }); b.box(0, .3, .31, .16, .2, .04, 0xf2c230, { emi: 1 }); }); bx.position.set(gx, gy, gz); let got = 0; W.door({ x: gx, z: gz + .6, y: gy, r: 1.6, label: 'PRENDRE CE QUI EST À TOI', when: () => !got, fn: () => { got = 1; W.root.remove(bx); RH.audio.fx('take'); const l = Object.keys(RH.WEP).filter(q => !(s.weps || {})[q] && !RH.WEP[q].cop); if (v % 2 && l.length) { const w = l[Math.floor(r(55) * l.length)]; (s.weps ||= {})[w] = 1; s.wep = w; RH.ui.toast(`${RH.WEP[w].n}. Ce n’est pas encore censé exister.`, 4); } else { RH.coins(7); RH.ui.toast('Sept boutons. C’est avec ça que tout est fermé.', 3.4); } RH.save(); } });
    // and the way back in
    const [ex, ey, ez] = W0; B.box(ex, ey, ez - 2.6, 5, 3.6, .14, 0x5a4a5a, { pat: 'brick' }); B.box(ex, ey, ez - 2.5, 1.7, 2.7, .1, 0xffe8b0, { emi: 1.6 }); for (const e of [-1, 1]) B.rod([ex + e * 2, ey + 3, ez - 2.7], [ex + e * 2, ey, ez - 3.2], .07, 0x9a6f40, { n: 4 }); B.solid(ex - 2.5, ey, ez - 2.7, ex + 2.5, ey + 3.4, ez - 2.46); B.text('AVANT', ex, ey + 3.2, ez - 2.4, .06, GR, { emi: 2 }); W.light({ x: ex, y: ey + 2, z: ez - 1, col: 0xffe0a0, int: 3, range: 10 }); W.exit0 = { x: ex, y: ey, z: ez - 1.6 }; W.door({ x: ex, z: ez - 1.7, y: ey, r: 1.8, label: 'RENTRER', fn: () => { const h = s.hid || { a: 'city' }; RH.glt = 1; RH.go(RH.areas[h.a] || RH.place(h.a) ? h.a : 'city', h.x === undefined ? undefined : 'hid', { mute: 1 }); } });
    W.spawn('in', X(2), Yy(2, 4), Z(4) + 1.4, PI); W.beh = { ex, ey, ez };
    // it comes down behind you
    let tt = 0; W.tick((dt) => { if (RH.busy()) return; tt += dt; if ((W.gt = (W.gt ?? 5) - dt) < 0) { W.gt = 4 + Math.random() * 7; RH.glt = Math.max(RH.glt || 0, .5); RH.audio.fx(pick(['hum', 'whisper', 'zap', 'moan'])); } if (tt > 26 && !W.wd) { W.wd = 1; for (let i = 0; i < 1 + Math.min(2, v >> 1); i++) { const a = RH.me, f = W.foe('watcher', X(2) + i, Yy(2, 4), Z(4), { state: 'walk', keep: 1, btn: 4 }); f.say = '!'; f.sayT = 1; void a; } RH.ui.toast('Quelqu’un est entré derrière toi. Avec un bloc-notes et une lampe.', 3.6); } });
  },
  goal: (s, W) => W.beh ? { x: W.beh.ex, y: W.beh.ey, z: W.beh.ez - 1.6 } : null,
  enter(W, s) { if (!s.f.beh1) { s.f.beh1 = 1; RH.scene(async () => { await RH.lids(1, 500); await RH.say(['', 'C’est l’autre côté du mur. Il n’est pas censé y en avoir un.'], ['', 'Que du contreplaqué et des lignes, et ça descend très loin.'], ['YOU', 'J’en étais SÛR.'], ['', 'Il n’y a personne à qui le dire.']); }); } }
};
void ang; void damp;
})();
