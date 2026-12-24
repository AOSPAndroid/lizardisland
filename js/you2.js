// The mirror. It's you, near enough. Change what you like: it'll still be 2:07, and nobody will say anything until you've gone.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, damp, lerp, $, el } = RH, PI = Math.PI, ui = RH.ui, V3 = T.Vector3, S = () => RH.S, Y = () => RH.you, fx = (n) => RH.audio.fx(n), hyp = Math.hypot;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), copy = (o) => JSON.parse(JSON.stringify(o)), css = (c) => '#' + c.toString(16).padStart(6, '0'), pick = (l) => l[Math.floor(Math.random() * l.length)];
const M = { on: 0 }, MIR = RH.mirror = { M, FIND: {}, changed: () => { } }, FIND = MIR.FIND;

// ================= what there is to change, and where you look while you do it. z: how much of you, y: how high, t: which way round, g: what you do about it
const SL = {
  hair: { n: 'HAIR', z: .86, y: 1.60, g: 'hat', p: '<path d="M12 27C8 12 17 6 26 6s18 6 13 21c-1-6-4-10-8-12-5 4-13 5-16 4-2 2-3 5-3 8Z" fill="F"/><path d="M15 24c0 13 4 19 10.500 19S36 37 36 24" fill="none" stroke="F" stroke-width="3.500" stroke-linecap="round"/>' },
  hat: { n: 'HAT', z: .92, y: 1.64, g: 'hat', p: '<path d="M10 28C10 14 17 9 25 9s15 5 15 19Z" fill="F"/><rect x="7" y="29" width="36" height="8" rx="4" fill="F"/>' },
  skin: { n: 'SKIN', z: 1.25, y: 1.36, g: 'arm', p: '<path d="M17 43V29l-5-9c-1-3 2-4 4-2l4 5V10c0-3 4-3 4 0v9-12c0-3 4-3 4 0v12-10c0-3 4-3 4 0v12-6c0-3 4-3 4 0v14c0 6-3 9-4 14Z" fill="F"/>' },
  face: { n: 'FACE', z: .74, y: 1.58, g: 'face', p: '<path d="M25 7C14 7 12 16 13 25s6 18 12 18 11-9 12-18S36 7 25 7Z" fill="F"/><circle cx="20" cy="24" r="2" fill="B"/><circle cx="30" cy="24" r="2" fill="B"/><path d="M21 33q4 3 8 0" stroke="B" stroke-width="2.200" fill="none" stroke-linecap="round"/>' },
  eyes: { n: 'EYES', z: .56, y: 1.63, g: 'face', p: '<path d="M5 25Q25 7 45 25 25 43 5 25Z" fill="F"/><circle cx="25" cy="25" r="7" fill="B"/>' },
  brows: { n: 'EYEBROWS', z: .56, y: 1.65, g: 'face', p: '<path d="M6 21Q13 13 22 18M28 18Q37 13 44 21" stroke="F" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="14" cy="30" r="3.500" fill="F"/><circle cx="36" cy="30" r="3.500" fill="F"/>' },
  marks: { n: 'MARKS', z: .58, y: 1.60, g: 'face', p: '<g transform="rotate(-24 25 25)"><rect x="6" y="17" width="38" height="16" rx="8" fill="F"/><rect x="18" y="17" width="14" height="16" fill="B" opacity=".3"/><circle cx="22.500" cy="22.500" r="1.500" fill="B"/><circle cx="27.500" cy="22.500" r="1.500" fill="B"/><circle cx="22.500" cy="27.500" r="1.500" fill="B"/><circle cx="27.500" cy="27.500" r="1.500" fill="B"/></g>' },
  beard: { n: 'BEARD', z: .66, y: 1.52, g: 'chin', p: '<path d="M25 24c-3-5-9-4-11 0-3 4-6 4-8 2 1 6 7 9 12 7 3-1 5-2 7-4 2 2 4 3 7 4 5 2 11-1 12-7-2 2-5 2-8-2-2-4-8-5-11 0Z" fill="F"/>' },
  specs: { n: 'GLASSES', z: .6, y: 1.62, g: 'face', p: '<circle cx="14.500" cy="27" r="8" fill="none" stroke="F" stroke-width="3.500"/><circle cx="35.500" cy="27" r="8" fill="none" stroke="F" stroke-width="3.500"/><path d="M22 25q3-3 6 0M7 23l-3-5M43 23l3-5" stroke="F" stroke-width="3.500" fill="none" stroke-linecap="round"/>' },
  build: { n: 'BUILD', z: 2.02, y: .93, g: 'stand', p: '<circle cx="25" cy="10" r="5.500" fill="F"/><path d="M15 19h20l-3 14h-2v11H20V33h-2Z" fill="F"/>' },
  top: { n: 'TOP', z: 1.42, y: 1.14, g: 'arm', p: '<path d="M18 8l7 5 7-5 11 8-4 10-5-2v19H16V24l-5 2-4-10Z" fill="F"/>' },
  legs: { n: 'LEGS', z: 1.34, y: .60, g: 'down', p: '<path d="M14 7h22l3 36h-9l-5-23-5 23h-9Z" fill="F"/>' },
  shoes: { n: 'SHOES', z: .84, y: .24, g: 'foot', p: '<path d="M7 14h11c1 7 6 9 14 11 8 1 11 4 11 9H7Z" fill="F"/><rect x="6" y="35" width="38" height="5" rx="2.500" fill="F"/>' },
  neck: { n: 'NECK', z: .98, y: 1.43, g: 'neck', p: '<path d="M10 13q15 9 30 0l1 8q-16 9-32 0Z" fill="F"/><path d="M27 25l9-3 3 19-9 2Z" fill="F"/>' },
  bag: { n: 'BAG', z: 1.42, y: 1.10, t: 2.45, g: 'back', p: '<path d="M18 13c0-9 14-9 14 0" stroke="F" stroke-width="3.500" fill="none"/><rect x="11" y="13" width="28" height="30" rx="7" fill="F"/><rect x="16" y="26" width="18" height="11" rx="2.500" fill="B" opacity=".45"/>' },
  extra: { n: 'BITS', z: 1.42, y: 1.22, g: 'arm', p: '<path d="M25 6l5.500 12.500L44 20 34 29l3 14-12-7-12 7 3-14L6 20l13.500-1.500Z" fill="F"/>' }
};
// the small things you have to lean in for
const XC = { lobes: { z: .60, y: 1.60, t: .72, g: 'side' }, aid: { z: .60, y: 1.64, t: 1.15, g: 'side' }, ears: { z: .86, y: 1.62, g: 'face' }, nose: { z: .44, y: 1.57, t: .30, g: 'face' }, flower: { z: .74, y: 1.66, t: .3, g: 'face' }, chest: { z: .74, y: 1.26 }, neck: { z: .84, y: 1.42, g: 'neck' }, wrist: { z: .52, y: 1.16, h: 'wrist' }, hands: { z: .74, y: 1.14, h: 'hands' }, elbow: { z: 1.0, y: 1.16, t: .9 }, armp: { z: 1.0, y: 1.12, t: .5 }, legp: { z: 1.2, y: .52, t: .3, g: 'foot' }, sash: { z: 1.12, y: 1.18 }, pass: { z: .9, y: 1.16 } };
const near = () => { if (M.slot !== 'extra' || !M.last) return null; const q = part(M.last, 'extra'); return q && XC[q.on] || null; };
const HC = [0x17131a, 0x3a2318, 0x5a3420, 0x7a4a2a, 0x9a4a24, 0xc88a3a, 0xe0c07a, 0x9a9490, 0xe4e0da, 0x8a2f3a, 0x2f6a8a, 0x3f7a52, 0x7a4a8a, 0xd87a9a], CC = [0x27304a, 0x17151c, 0x55585f, 0x8d8f96, 0xe8e0d0, 0xc8b48a, 0x7a4a30, 0x8a2f2f, 0xc4622a, 0xd8a030, 0x5a6a3a, 0x2f6a4a, 0x2a7a80, 0x3a62a0, 0x5a4a8a, 0xb8607a];
const PAL = { hair: HC, beard: HC, brows: HC, eyes: [0x17151c, 0x3f2a1c, 0x6a4526, 0x7a6a30, 0x3f6a48, 0x37658a, 0x6f8796, 0x5a5a62], neck: [0xf2c230, 0xc0402a, 0x2f6a9a, 0x3a8a5a, 0xe07a2a, 0x7a4a9a, 0xd87a9a, 0x17151c, 0x8d8f96, 0xf0e8d8], specs: [0x17151c, 0x7a4a30, 0xc89a4a, 0xb8bcc4, 0x8a2f2f, 0x2f6a9a] };
const slots = () => Object.keys(SL).filter(s => Y().parts.some(p => p.slot === s)), parts = (s) => Y().parts.filter(p => p.slot === s), part = MIR.part = (id, s) => Y().parts.find(p => p.id === id && (!s || p.slot === s));
const pal = (s, q) => (q && q.pal) || (Y().colours ? Y().colours(s).map(c => c[0]) : PAL[s] || CC);
// one of most things, a few of some
const list = (s, L = M.L) => [].concat(L[s] ?? []), on = (q, L = M.L) => list(q.slot, L).includes(q.id), many = (s) => !!(Y().many && Y().many[s]), of = (L, q) => (L[q.slot + 'C'] && (many(q.slot) ? L[q.slot + 'C'][q.id] : L[q.slot + 'C'])) || null, norm = (l) => Y().full ? Y().full(l) : l;
const cur = () => { const s = M.slot; return many(s) ? part(M.last && list(s).includes(M.last) ? M.last : list(s)[list(s).length - 1], s) : part(M.L[s], s); };

// ================= a bathroom, about the size of yours
let room;
const build = () => {
  if (room) return; room = new T.Group(); const B = new RH.Builder(), tile = 0x3a6266, wall = 0xa8987c, trim = 0xc9bda2;
  B.box(0, -.12, 0, 7.4, .12, 5.4, 0xb9b09a, { pat: 'tile' }); B.box(0, 0, -1.75, 7.4, 1.32, .1, tile, { pat: 'tile' }); B.box(0, 1.32, -1.73, 7.4, .07, .14, trim); B.box(0, 1.39, -1.75, 7.4, 1.9, .1, wall);
  for (const q of [-1, 1]) { B.box(q * 3.5, 0, 0, .1, 1.32, 5.4, tile, { pat: 'tile' }); B.box(q * 3.5, 1.39, 0, .1, 1.9, 5.4, wall); }
  // the door, not quite shut, and the light left on in the other room
  B.box(-1.62, 0, -1.70, 1.02, 2.2, .06, 0x2a2026); B.box(-1.94, 0, -1.665, .3, 2.12, .02, 0xffc070, { emi: 1.1 }); B.box(-1.44, 0, -1.62, .74, 2.12, .05, 0x8a5a3c, { pat: 'plank' }); B.blob(-1.74, 1.0, -1.57, .07, .07, .07, 0xd8b060, { e: 1, u: 8, v: 5 }); for (const x of [-2.16, -1.04]) B.box(x, 0, -1.66, .08, 2.26, .12, trim); B.box(-1.6, 2.2, -1.66, 1.2, .08, .12, trim);
  // a towel on a rail, and a curtain that's been like that for a while
  B.rod([.72, 1.18, -1.6], [1.56, 1.18, -1.6], .018, 0xb8bcc4); B.box(1.12, .56, -1.575, .52, .64, .05, 0xc4573c); B.box(1.12, .66, -1.545, .52, .06, .01, 0xf0dcb8);
  B.rod([1.9, 2.24, -.5], [3.5, 2.24, -.5], .02, 0xb8bcc4); for (let i = 0; i < 9; i++) B.cyl(1.98 + i * .175, .34, -.5 + (i % 2) * .07, .11, 1.88, i % 2 ? 0xe4dcc8 : 0xd4cab2, { n: 9 }); B.box(2.75, 0, -1.05, 1.5, .56, 1.0, 0xf2ece0, { top: 0xffffff });
  // the basin, the glass, and one toothbrush more than there ought to be
  B.box(-2.55, .74, -.3, .9, .14, .62, 0xf4efe6); B.cyl(-2.55, 0, -.4, .11, .76, 0xe8e2d6, { n: 10 }); B.cyl(-2.3, .88, -.4, .05, .13, 0x9ac4c8, { n: 9 }); B.rod([-2.31, .92, -.4], [-2.36, 1.12, -.38], .011, 0xe0503a); B.rod([-2.29, .92, -.4], [-2.22, 1.11, -.43], .011, 0xf2c230);
  B.cyl(0, 0, .1, .78, .02, 0x9a4a44, { n: 26 }); B.cyl(0, 0, .1, .60, .024, 0xd8a86a, { n: 26 });
  const m = B.one(G.mat); m.receiveShadow = true; m.castShadow = false; room.add(m); room.visible = false; room.userData.mir = 1; G.scene.add(room);
};

// ================= drawing it: the same press, a different room
const cam = new T.PerspectiveCamera(30, 1, .1, 40), VC = (h) => { const c = new T.Color(h); return new V3(c.r, c.g, c.b); }, INV = [0x16141e, 0xf0b060, 0xf5ecd9].map(VC), KEY = 7.4, F4 = new T.Vector4(30, 0, -99, .1), FC = new V3(.004, .004, .006);
const LT = [[-1.0, 2.35, 2.1, 0xffe2b4, 1.75, 6.5], [1.5, 2.1, 1.5, 0xffc890, .7, 6], [-1.9, 1.5, -1.2, 0xff9a48, 1.1, 3.2], [1.6, 1.9, -1.0, 0x9ac0e0, .8, 4]].map(l => ({ p: new V3(l[0], l[1], l[2]), c: G.lin(l[3]), i: l[4], r: l[5] }));
const draw0 = G.draw, hid = [];
const draw = () => {
  const back = [], o = G.pOut.u, q = G.pPlate.u, sw = (u, v) => { if (!u) return; const w = u.value; if (typeof w === 'number') { back.push(() => { u.value = w; }); u.value = v; } else { const c = w.clone(); back.push(() => { w.copy(c); }); w.copy(v); } }; hid.length = 0;
  for (const c of G.scene.children) if (!c.isLight && !c.userData.mir && c.visible && c !== G.moon.target) { hid.push(c); c.visible = false; }
  room.visible = true; if (M.J) M.J.root.visible = true;
  sw(U.uKey, KEY); sw(o.expo, KEY); sw(o.ink, INV[0]); sw(o.spot, INV[1]); sw(o.paper, INV[2]); sw(U.uFogCol, FC); sw(U.uFog, F4); sw(U.uR, 0); sw(U.uNite, 0); sw(U.uWet, 0); sw(q.ssr, 0); sw(o.dr, 0); sw(o.ob, .04); sw(o.shock, 0); sw(o.glt, 0); sw(U.uBelief, 0); sw(o.bel, M.bel); if (M.first0) sw(o.wake, o.wake.value); { const x = U.uTorK.value.x; U.uTorK.value.x = 0; back.push(() => { U.uTorK.value.x = x; }); }
  const g0 = U.uGroup.value[0]; U.uGroup.value[0] = 1; const pts = G.points.map(p => [p.position.clone(), p.color.clone(), p.intensity, p.distance]); G.points.forEach((p, i) => { const l = LT[i]; if (!l) { p.intensity = 0; return; } p.position.copy(l.p); p.color.setRGB(...l.c); p.intensity = l.i; p.distance = l.r; });
  const h = G.hemi, m = G.moon, hs = [h.color.clone(), h.groundColor.clone(), h.intensity], ms = [m.color.clone(), m.intensity, m.position.clone(), m.target.position.clone()]; h.color.set(0xb8bcd8); h.groundColor.set(0x6a5048); h.intensity = .36; m.color.set(0xffe8c8); m.intensity = .34; m.position.set(-5, 11, 9); m.target.position.set(0, 0, 0); m.target.updateMatrixWorld();
  const cm = G.cam, fo = G.focus; G.cam = cam; G.focus = null;
  try { draw0(); } finally { G.cam = cm; G.focus = fo; for (const f of back) f(); U.uGroup.value[0] = g0; G.points.forEach((p, i) => { p.position.copy(pts[i][0]); p.color.copy(pts[i][1]); p.intensity = pts[i][2]; p.distance = pts[i][3]; }); h.color.copy(hs[0]); h.groundColor.copy(hs[1]); h.intensity = hs[2]; m.color.copy(ms[0]); m.intensity = ms[1]; m.position.copy(ms[2]); m.target.position.copy(ms[3]); m.target.updateMatrixWorld(); room.visible = false; if (M.J) M.J.root.visible = false; for (const c of hid) c.visible = true; }
};
G.draw = () => { if (M.on) { step(); draw(); } else draw0(); };

// ================= the one in the glass
const drop = MIR.drop = (J) => { if (!J) return; if (J.root.parent) J.root.parent.remove(J.root); J.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); }); };
// a hat's in the way of what's under it, so it comes off in the glass while you're looking there. Only in the glass
const under = () => { const l = M.L, h = l.hat, s = M.slot, q = M.last && part(M.last, 'extra'); if (!h || h === 'none' || M.wide || M.first) return l; return s === 'hair' || h === 'hornmask' && /^(skin|face|eyes|brows|marks|beard|specs)$/.test(s) || s === 'extra' && q && (/lobes|aid/.test(q.on) && /^(hood|hijab|headscarf|turban|hornmask|souwester)$/.test(h) || q.on === 'nose' && h === 'hornmask') ? { ...l, hat: 'none' } : l; };
const wear = () => { const l = under(), k = JSON.stringify(l); if (M.J && M.gl === k) return; M.gl = k; if (M.J && M.J.you && Y().dress) { Y().dress(M.J, l); if (M.J.mesh) M.J.mesh.castShadow = true; return; } const J = Y().build(l); J.root.userData.mir = 1; J.root.visible = false; G.scene.add(J.root); drop(M.J); M.J = J; M.warm = 1; };
const bump = (u, a = .22, b = .7) => clamp(u / a) * clamp((1 - u) / (1 - b)), ease = (x) => x * x * (3 - 2 * x), both = (f) => { f('L', -1); f('R', 1); };
const ACT = {
  arm: (J, k) => { J.aL.rotation.x -= .95 * k; J.aL.rotation.z -= .25 * k; J.fL.rotation.x -= 1.05 * k; J.fL.rotation.y += .5 * k; J.neck.rotation.x += .30 * k; J.neck.rotation.y -= .42 * k; },
  hat: (J, k) => { both((s, q) => { J['a' + s].rotation.x -= 2.05 * k; J['a' + s].rotation.z += q * .10 * k; J['f' + s].rotation.x -= 1.05 * k; J['f' + s].rotation.z -= q * .47 * k; }); J.neck.rotation.x += .10 * k; J.neck.rotation.z += .10 * k; },
  face: (J, k, u) => { J.neck.rotation.y += Math.sin(u * PI * 2) * .5 * k; J.neck.rotation.x -= .06 * k; J.chest.rotation.x += .05 * k; },
  chin: (J, k, u) => { J.aR.rotation.x -= 1.25 * k; J.aR.rotation.z -= .28 * k; J.fR.rotation.x -= 1.65 * k; J.neck.rotation.x -= .16 * k; J.neck.rotation.y += Math.sin(u * PI * 2) * .3 * k; },
  stand: (J, k) => { J.chest.rotation.x -= .09 * k; J.neck.rotation.x -= .05 * k; both((s, q) => { J['a' + s].rotation.z += q * .3 * k; }); },
  down: (J, k, u) => { J.neck.rotation.x += .46 * k; J.chest.rotation.x += .10 * k; J.chest.rotation.y += Math.sin(u * PI * 2) * .22 * k; },
  foot: (J, k, u) => { J.lR.rotation.x -= .62 * k; J.sR.rotation.x += .42 * k; J.tR.rotation.x -= .25 * k; J.tR.rotation.y += Math.sin(u * PI * 3) * .4 * k; J.neck.rotation.x += .5 * k; J.chest.rotation.x += .14 * k; },
  neck: (J, k) => { both((s, q) => { J['a' + s].rotation.x -= .55 * k; J['a' + s].rotation.z -= q * .16 * k; J['f' + s].rotation.x -= 1.70 * k; J['f' + s].rotation.z -= q * .02 * k; }); J.neck.rotation.x += .16 * k; },
  side: (J, k, u) => { J.neck.rotation.z += Math.sin(u * PI * 2) * .10 * k; J.neck.rotation.x -= .04 * k; },
  wrist: (J, k) => { J.aL.rotation.x -= .62 * k; J.aL.rotation.z += .34 * k; J.fL.rotation.x -= 1.42 * k; J.fL.rotation.y += .6 * k; J.neck.rotation.x += .30 * k; J.neck.rotation.y -= .16 * k; },
  hands: (J, k) => { both((s, q) => { J['a' + s].rotation.x -= .55 * k; J['a' + s].rotation.z -= q * .06 * k; J['f' + s].rotation.x -= 1.5 * k; }); J.neck.rotation.x += .28 * k; },
  back: (J, k) => { J.neck.rotation.y -= .75 * k; J.chest.rotation.y -= .28 * k; }
};
let pt = 0; const HIST = [], JB = ['chest', 'neck', 'aL', 'aR', 'fL', 'fR', 'lR', 'sR', 'tR'];
const step = () => {
  const now = performance.now(), dt = clamp((now - pt) / 1000, .001, .05); pt = now; M.t += dt; pad(dt); const J = M.J; if (!J || !M.on) return;
  if (!M.drag) { M.yaw += M.spin * dt; M.spin *= Math.exp(-4.5 * dt); if (Math.abs(M.spin) < .05 && M.to !== null) M.yaw = damp(M.yaw, M.to, 6, dt); }
  M.bel = damp(M.bel, M.look ? 1 : 0, 9, dt); M.lookT = M.look ? M.lookT + dt : 0;
  // hold LOOK, and it's a moment behind you
  HIST.push([M.t, M.yaw, M.act]); while (HIST.length > 2 && HIST[1][0] < M.t - .8) HIST.shift(); M.late = damp(M.late, M.look ? 1 : 0, 14, dt); const h = M.late > .5 ? HIST[0] : HIST[HIST.length - 1], a = h[2]; M.sy = M.late > .02 ? damp(M.sy, h[1], 16, dt) : M.yaw;
  J.root.position.set(0, .02, 0); J.root.rotation.y = M.sy; if (J.rs) JB.forEach((b, i) => J[b].rotation.copy(J.rs[i])); RH.pose(J, { k: 'idle', v: 0 }, h[0], dt); J.rs ||= JB.map(() => new T.Euler()); JB.forEach((b, i) => J.rs[i].copy(J[b].rotation)); { const n = near(), hd = n && n.h && !M.wide ? n.h : ''; if (hd) M.hd = hd; M.hk = damp(M.hk, hd ? 1 : 0, 8, dt); if (M.hk > .004 && M.hd) ACT[M.hd](J, M.hk, 0); } if (a) { const u = (h[0] - a.t) / a.d; if (u > 0 && u < 1 && ACT[a.k]) ACT[a.k](J, ease(bump(u)), u); }
  // and if you keep it held, it looks round, because you haven't
  if (M.lookT > 3.2) { const k = ease(clamp((M.lookT - 3.2) / 1.6)); J.neck.rotation.y -= .95 * k; J.chest.rotation.y -= .3 * k; if (!M.saw && M.lookT > 4.6) { M.saw = 1; fx('whisper'); } }
  if (MIR.rope) MIR.rope(J, dt); view(dt);
};
const view = (dt) => {
  const f = near() || SL[M.slot], one = M.first === 1, all = !one && M.wide, z = one ? 1.05 : all ? SL.build.z : f.z, y = one ? 1.42 : all ? SL.build.y : f.y, w = innerWidth, hh = innerHeight, r = M.box || { x: 0, y: 0, w, h: hh }, k = M.snap ? 1 : 1 - Math.exp(-7 * dt); M.snap = 0; M.cz = lerp(M.cz ?? z, z, k); M.cy = lerp(M.cy ?? y, y, k); M.zk = lerp(M.zk, M.zoom, k);
  // keep the whole width of somebody in what's left of the glass
  const d = M.cz * M.zk * Math.max(1, .8 * r.h / r.w) * hh / Math.max(60, r.h) * .51 / Math.tan(cam.fov * PI / 360); cam.aspect = w / hh; cam.position.set(0, M.cy + d * .035, d + .12); cam.lookAt(0, M.cy, 0); cam.setViewOffset(w, hh, w / 2 - (r.x + r.w / 2), hh / 2 - (r.y + r.h / 2), w, hh); cam.updateMatrixWorld();
};

// ================= pictures of things, drawn when somebody wants to see them
const TH = new Map(), TW = 132, HEADS = ['skin', 'face', 'eyes', 'brows', 'marks', 'hair', 'beard', 'specs', 'build', 'hat'], FR = { hair: [1.62, .84], hat: [1.68, .86], skin: [1.63, .74], face: [1.62, .66], eyes: [1.68, .40], brows: [1.70, .40], marks: [1.62, .50], beard: [1.55, .54], specs: [1.67, .48], build: [.92, 2.0], top: [1.02, 1.12], legs: [.50, 1.14], shoes: [.12, .46], neck: [1.24, .66], bag: [1.08, .86], extra: [1.24, 1.0] }, XF = { hands: [.86, .98], ears: [1.64, .72], lobes: [1.58, .42], aid: [1.64, .42], nose: [1.60, .34], flower: [1.68, .62], chest: [1.22, .56], neck: [1.34, .62], wrist: [.84, .98], elbow: [1.06, .9], armp: [1.0, .98], legp: [.42, 1.0], sash: [1.10, .92], pass: [1.12, .8] };
let ts, tc, rt, px, job = null;
const none = (s) => { const q = parts(s).find(p => /none|^no|nothing/i.test(p.id) || /^nothing$/i.test(p.n)); return q ? q.id : undefined; };
const shot = MIR.shot = (q, L = M.L || Y().get()) => {
  const s = q.slot, R = G.r, l = Y().fresh(), old = q.id === '_old', hd = HEADS.includes(s), off = (x) => { const n = none(x); if (n) l[x] = n; }; if (!old) for (const k of ['skin', ...(hd ? ['hair', 'hairC', 'face', 'brows', 'eyes', 'eyesC'] : [])]) if (L[k] !== undefined) l[k] = L[k];
  if (hd && !old || s === 'extra' || s === 'bag' || s === 'top') off('neck'); if (s !== 'bag' && !old) off('bag'); if (['neck', 'extra', 'bag'].includes(s)) { const j = parts('top').find(p => /jumper/.test(p.id)); if (j) { l.top = j.id; l.topC = [0x4a5468]; } } if (!old) l[s] = many(s) ? [q.id] : q.id; if (s === 'build' && !old) { off('neck'); l.top = 'tee'; l.topC = [0xb4bac4, 0x5f6a80]; l.legs = 'trousers'; } if (!['hair', 'eyes', 'beard'].includes(s)) delete l[s + 'C']; if (q.id === 'hood') l.top = 'hoodie'; if (s === 'extra') { l.extraC = {}; if (['lobes', 'aid', 'ears', 'flower'].includes(q.on)) l.hair = 'short'; } if (q.c && on(q, L) && L[s + 'C']) l[s + 'C'] = L[s + 'C']; if (s === 'beard' && L.hairC) l.beardC ??= L.hairC;
  if (!ts) { ts = new T.Scene(); ts.add(new T.HemisphereLight(0xf4f0ff, 0x6a5a68, .8)); const d = new T.DirectionalLight(0xfff0d8, .75); d.position.set(-3, 5, 7); ts.add(d); tc = new T.PerspectiveCamera(22, 1, .1, 30); ts.overrideMaterial = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); rt = new T.WebGLRenderTarget(TW, TW, { samples: 4 }); px = new Uint8Array(TW * TW * 4); }
  const J = Y().build(l); RH.pose(J, { k: 'idle', v: 0 }, 1, .016); if (J.sh) J.sh.visible = false; J.root.visible = true; J.root.rotation.y = s === 'bag' ? 2.6 : q.id === 'feather' ? -.9 : .42; ts.add(J.root); J.root.updateMatrixWorld(true); const [y, w] = q.id === 'party99' ? [1.78, .98] : q.on && XF[q.on] || FR[s] || [1, 1.6], z = w / 2 / Math.tan(11 * PI / 180); tc.position.set(0, y + z * .06, z); tc.lookAt(0, y, 0);
  const a0 = R.getClearAlpha(), c0 = R.getClearColor(new T.Color()).clone(), sm = R.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate; sm.autoUpdate = sm.needsUpdate = false; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(ts, tc); R.readRenderTargetPixels(rt, 0, 0, TW, TW, px); R.setRenderTarget(null); R.setClearColor(c0, a0); sm.autoUpdate = au; sm.needsUpdate = nu; drop(J);
  const cv = document.createElement('canvas'); cv.width = cv.height = TW; const x = cv.getContext('2d'), im = x.createImageData(TW, TW), D = im.data; for (let a = 0; a < TW; a++) for (let b = 0; b < TW; b++) { const i = ((TW - 1 - a) * TW + b) * 4, g = (a * TW + b) * 4, al = px[i + 3]; for (let e = 0; e < 3; e++) D[g + e] = al ? Math.pow(Math.min(1, px[i + e] / al), .4545) * 255 : 0; D[g + 3] = al; } x.putImageData(im, 0, 0); return cv;
};
const OLD = { id: '_old', slot: 'build', n: 'Who you were' }, key = (q) => { const L = M.L, s = q.slot; if (q === OLD) return '_old'; return s + q.id + '|' + L.skin + (HEADS.includes(s) ? [s === 'skin' ? '' : L.hairC, s === 'hair' ? '' : L.hair, L.face, L.brows].join() : '') + (on(q) ? JSON.stringify(of(L, q)) : ''); };
// one a frame, so opening a drawer never makes you wait
const fill = () => { clearTimeout(job); const go = () => { if (!M.on || M.first === 1) return; const c = M.el.querySelector('.pt[data-w]'); if (!c) return; const q = c.dataset.id === '_old' ? OLD : part(c.dataset.id, M.slot); delete c.dataset.w; if (q) { const k = key(q); let u = TH.get(k); if (!u) { u = shot(q); if (TH.size > 260) TH.delete(TH.keys().next().value); TH.set(k, u); } const v = document.createElement('canvas'); v.width = v.height = TW; v.getContext('2d').drawImage(u, 0, 0); const old = c.querySelector('canvas'); if (old) old.remove(); c.prepend(v); c.classList.add('in'); } job = setTimeout(go, 8); }; job = setTimeout(go, 0); };

// ================= what's on the glass
const svg = (p) => `<svg viewBox="0 0 50 50">${p.replace(/"F"/g, '"currentColor"').replace(/"B"/g, '"var(--mb)"')}</svg>`;
const IC = { dice: '<rect x="8" y="8" width="34" height="34" rx="7" fill="none" stroke="F" stroke-width="3.500"/><circle cx="17.500" cy="17.500" r="3.200" fill="F"/><circle cx="32.500" cy="17.500" r="3.200" fill="F"/><circle cx="25" cy="25" r="3.200" fill="F"/><circle cx="17.500" cy="32.500" r="3.200" fill="F"/><circle cx="32.500" cy="32.500" r="3.200" fill="F"/>', back: '<path d="M20 9L8 21l12 12M9 21h20c9 0 13 5 13 11s-4 10-11 10h-6" fill="none" stroke="F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' };
const CSS = `
#mir { position: absolute; inset: 0; --mb: #1d1a22; --mp: #f6eeda; color: var(--mp); touch-action: none; overflow: hidden; animation: mirin .18s both; }
@keyframes mirin { from { opacity: 0; } to { opacity: 1; } }
#mir .stage { position: absolute; inset: 0; touch-action: none; cursor: grab; } #mir .stage:active { cursor: grabbing; }
#mir button { font-family: Cut, sans-serif; } #mir button:focus-visible { outline: 2.5px solid #f2b417; outline-offset: 1px; }
#mir .sl { position: absolute; left: var(--sl); top: var(--st); bottom: var(--sb); display: grid; grid-template-rows: repeat(8, minmax(0, 46px)); grid-auto-flow: column; grid-auto-columns: 46px; align-content: center; isolation: isolate; } #mir.lo .sl { grid-template-rows: repeat(6, minmax(0, 46px)); grid-auto-columns: 44px; }
#mir .sl button { display: grid; place-items: center; color: rgba(246, 238, 218, .62); position: relative; min-height: 0; isolation: isolate; } #mir .sl svg { width: 26px; height: 26px; } #mir .sl button.on { color: #1d1a22; --mb: #f6eeda; } #mir .sl button.on::before { content: ''; position: absolute; inset: 3px; background: #f6eeda; border-radius: 9px; z-index: -1; }
#mir .rt { position: absolute; right: var(--sr); top: var(--st); bottom: var(--sb); width: 318px; display: flex; flex-direction: column; gap: 8px; } #mir.lo .rt { width: 262px; }
#mir .nm { height: 26px; flex: none; display: flex; align-items: baseline; gap: 9px; white-space: nowrap; overflow: hidden; } #mir .nm b { font: 400 22px/26px Cut, sans-serif; text-transform: uppercase; } #mir .nm i { font: 400 15px/26px Cut, sans-serif; color: rgba(246, 238, 218, .6); }
#mir .gw { flex: 1; min-height: 0; position: relative; margin: 0 -3px; } #mir .gr { height: 100%; overflow-y: auto; display: grid; grid-template-columns: repeat(5, 1fr); grid-auto-rows: 60px; gap: 6px; align-content: start; touch-action: pan-y; scrollbar-width: none; padding: 3px; -webkit-mask-image: linear-gradient(180deg, transparent, #000 var(--fa, 0px), #000 calc(100% - var(--fb, 0px)), transparent); mask-image: linear-gradient(180deg, transparent, #000 var(--fa, 0px), #000 calc(100% - var(--fb, 0px)), transparent); } #mir .gr::-webkit-scrollbar { display: none; } #mir.lo .gr { grid-template-columns: repeat(4, 1fr); }
#mir .hn { position: absolute; left: 3px; right: 3px; bottom: 3px; padding: 8px 11px 9px; border-radius: 9px; background: #f6eeda; color: #1d1a22; font-size: 15px; line-height: 1.2; pointer-events: none; opacity: 0; } #mir .hn.tp { bottom: auto; top: 3px; } #mir .hn.on { animation: mirhn 4.4s both; } @keyframes mirhn { 0% { opacity: 0; transform: translateY(4px); } 4%, 92% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
#mir .pt { position: relative; background: rgba(246, 238, 218, .10); border-radius: 9px; overflow: hidden; display: grid; place-items: center; } #mir .pt canvas { width: 62px; height: 62px; display: block; } #mir .pt.in canvas { animation: mirin .16s both; } #mir .pt.on { background: rgba(246, 238, 218, .24); box-shadow: 0 0 0 2.5px #f6eeda; } #mir .pt.at { outline: 2.5px solid #f2b417; outline-offset: -5px; } #mir .pt.bye { animation: mirbye .5s; } @keyframes mirbye { 0%, 100% { transform: none; } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
#mir .pt.un canvas { filter: brightness(0); opacity: .42; } #mir .pt.un::after { content: '?'; position: absolute; font: 24px/1 Cut; color: #f6eeda; opacity: .85; } #mir .pt.nw::before { content: ''; position: absolute; right: 6px; top: 6px; width: 9px; height: 9px; border-radius: 50%; background: #f2b417; z-index: 1; }
#mir .sw { display: flex; flex: none; height: 44px; margin: 0 -5px; } #mir .sw button { flex: 0 0 44px; height: 44px; display: grid; place-items: center; } #mir .two { display: flex; flex: none; } #mir .two:not(:empty) { margin-right: 5px; padding-right: 5px; box-shadow: inset -1.5px 0 0 -0px rgba(246, 238, 218, .22); } #mir .two i { width: 26px; height: 26px; border-radius: 7px; box-shadow: inset 0 0 0 1.5px rgba(246, 238, 218, .28); opacity: .8; } #mir .two .on i { opacity: 1; box-shadow: 0 0 0 2.5px #1d1a22, 0 0 0 5px #f6eeda; }
#mir .sc { display: flex; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; touch-action: pan-x; -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--fa, 0px), #000 calc(100% - var(--fb, 0px)), transparent); mask-image: linear-gradient(90deg, transparent, #000 var(--fa, 0px), #000 calc(100% - var(--fb, 0px)), transparent); } #mir .sc::-webkit-scrollbar { display: none; } #mir .sc i { width: 29px; height: 29px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(246, 238, 218, .28); } #mir .sc .on i { width: 25px; height: 25px; box-shadow: 0 0 0 2.5px #1d1a22, 0 0 0 5px #f6eeda; }
#mir .br { display: grid; grid-template-columns: 48px 48px 1fr 1.05fr; gap: 7px; flex: none; } #mir .br button { height: 46px; border-radius: 9px; background: rgba(246, 238, 218, .13); display: grid; place-items: center; font-size: 18px; line-height: 1; padding: 3px 2px 0; text-align: center; text-transform: uppercase; } #mir .br svg { width: 27px; height: 27px; margin-top: -3px; } #mir .br .ok { background: #f6eeda; color: #1d1a22; font-size: 21px; position: relative; } #mir.pad .br .ok { padding-bottom: 12px; } #mir.pad .br .ok::after { content: 'START'; position: absolute; left: 0; right: 0; bottom: 5px; font: 11px/1 Cut, sans-serif; opacity: .6; } #mir .br button:active { background: rgba(246, 238, 218, .32); } #mir .br .ok:active { background: #f2b417; } #mir .br button[disabled] { opacity: .38; }
#mir .lk { position: absolute; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: rgba(246, 238, 218, .13); touch-action: none; font: 15px/1 Cut, sans-serif; padding: 2px 0 0; text-align: center; } #mir .lk.on { background: #f6eeda; color: #1d1a22; --mb: #f6eeda; }
#mir .shd { position: absolute; pointer-events: none; } #mir .shd.l { left: 0; top: 0; bottom: 0; width: 260px; background: linear-gradient(90deg, rgba(20, 17, 24, .84) 30%, rgba(20, 17, 24, .5) 58%, rgba(20, 17, 24, 0)); } #mir .shd.r { right: 0; top: 0; bottom: 0; width: 540px; background: linear-gradient(270deg, rgba(20, 17, 24, .88) 50%, rgba(20, 17, 24, .6) 72%, rgba(20, 17, 24, 0)); }
#mir.up { --rh: min(334px, 42vh); } #mir.up .sl { left: 0; right: 0; top: auto; bottom: calc(var(--sb) + var(--rh) + 6px); grid-template-rows: 46px 46px; grid-auto-columns: 12.5%; padding: 0 8px; } #mir.up .rt { left: 14px; right: 14px; width: auto; top: auto; height: var(--rh); gap: 7px; } #mir.up .gr { grid-auto-rows: 62px; } #mir.up .shd.l { display: none; } #mir.up .shd.r { left: 0; width: auto; top: auto; height: calc(var(--rh) + 176px); background: linear-gradient(0deg, rgba(20, 17, 24, .92) 80%, rgba(20, 17, 24, 0)); }
#mir.big .rt { width: 372px; } #mir.big .gr { grid-auto-rows: 70px; } #mir.big .pt canvas { width: 70px; height: 70px; } #mir.big .sl { grid-auto-columns: 54px; grid-template-rows: repeat(8, minmax(0, 54px)); } #mir.big .shd.r { width: 560px; }
#mir .ste { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
#mir .ask { position: absolute; left: 0; right: 0; bottom: calc(var(--sb) + 4px); display: flex; flex-direction: column; align-items: center; gap: 12px; pointer-events: none; } #mir .ask p { font: 28px/1 Cut, sans-serif; text-transform: uppercase; color: #1d1a22; background: rgba(222, 230, 231, .92); border-radius: 9px; padding: 8px 16px 4px; } #mir .ask div { display: flex; gap: 12px; } #mir .ask button { pointer-events: auto; height: 52px; min-width: 150px; padding: 4px 22px 0; border-radius: 10px; font-size: 23px; line-height: 1; text-align: center; text-transform: uppercase; background: #1d1a22; color: #f6eeda; } #mir .ask button + button { background: rgba(246, 238, 218, .5); color: #1d1a22; box-shadow: inset 0 0 0 2px #1d1a22; }
#mir.hold .sl, #mir.hold .rt, #mir.hold .lk { pointer-events: none; }
#mir.first .sl, #mir.first .rt, #mir.first .lk, #mir.first .shd { opacity: 0; visibility: hidden; } #mir .sl, #mir .rt, #mir .lk, #mir .shd { transition: opacity .25s; }
#ui:has(#mir) > :not(#mir) { visibility: hidden !important; }
@media (orientation: landscape) and (max-height: 520px) { #phone .ap:has(> :nth-child(13)) { grid-template-columns: repeat(7, 1fr); } }
.touch #mir button:focus-visible { outline: none; }
`;
const style = MIR.style = () => { if ($('#mirst')) return; const s = el('style'); s.id = 'mirst'; s.textContent = CSS; document.head.append(s); };
const has = MIR.has = (q) => !q.get || !!Y().has(q.id), seen = () => S().yous ||= {};
const lay = () => {
  const e = M.el; if (!e) return; const w = innerWidth, h = innerHeight, up = h > w; e.classList.toggle('up', up); e.classList.toggle('big', !up && h > 560 && w > 1000); e.classList.remove('lo'); e.classList.toggle('lo', !up && e.querySelector('.sl').getBoundingClientRect().height < 350); setTimeout(edges, 0); const a = e.querySelector('.sl').getBoundingClientRect(), b = e.querySelector('.rt').getBoundingClientRect(), k = e.querySelector('.lk');
  M.box = M.first === 1 ? { x: 0, y: 0, w, h: up ? h * .82 : h * .94 } : up ? { x: 0, y: 14, w, h: a.top - 22 } : { x: a.right, y: 0, w: b.left - a.right, h }; k.style.left = (up ? w - 62 : b.left - 66) + 'px'; k.style.top = (up ? a.top - 58 : h - 66) + 'px';
};
// a soft edge wherever there's more
const fade = (o, v) => { if (!o) return; const p = v ? o.scrollTop : o.scrollLeft, m = v ? o.scrollHeight - o.clientHeight : o.scrollWidth - o.clientWidth; o.style.setProperty('--fa', clamp(p, 0, 26) + 'px'); o.style.setProperty('--fb', clamp(m - p, 0, v ? 34 : 40) + 'px'); };
const edges = () => { if (M.el) { fade(M.el.querySelector('.gr'), 1); fade(M.el.querySelector('.sc'), 0); } };
const hint = (t) => { const n = M.el && M.el.querySelector('.hn'); if (!n) return; n.classList.remove('on'); if (!t) return; n.textContent = t; const b = M.el.querySelector('.pt[data-id="' + ((M.peek || cur() || {}).id) + '"]'), g = n.parentNode.getBoundingClientRect(); n.classList.toggle('tp', !!b && b.getBoundingClientRect().bottom > g.top + g.height * .62); void n.offsetWidth; n.classList.add('on'); };
const say = () => { const q = M.peek || (M.at && part(M.at, M.slot)) || cur(), n = M.el.querySelector('.nm'); n.innerHTML = '<i></i><b></b>'; n.firstChild.textContent = SL[M.slot].n; const b = n.lastChild; b.textContent = !q ? '' : has(q) ? q.n : '?'; b.style.fontSize = ''; for (let f = 21; f > 13 && n.scrollWidth > n.clientWidth; f--) b.style.fontSize = f + 'px'; };
const swat = () => {
  const o = M.el.querySelector('.sw'), two = o.querySelector('.two'), c0 = o.querySelector('.sc'), s = M.slot, q = cur(), at = c0.scrollLeft, any = parts(s).some(p => p.c), has2 = !!(q && q.c); two.innerHTML = c0.innerHTML = ''; o.style.display = any ? '' : 'none'; if (!has2) return; if (M.ch >= q.c) M.ch = 0; const P = pal(s, q), full = () => Y().cols ? Y().cols(M.L, s, q.id) : (of(M.L, q) || q.def || []).slice(0, q.c), all = full(), now = all[M.ch];
  // two colours, two dots, and they stay put
  if (q.c > 1) for (let i = 0; i < q.c; i++) { const b = el('button', i === M.ch ? 'on' : '', `<i style="background:${css(all[i])}"></i>`); b.setAttribute('aria-label', i ? 'Second colour' : 'First colour'); b.onclick = () => { if (M.ch === i) return; fx('tap'); M.ch = i; c0.scrollLeft = 0; swat(); }; two.append(b); }
  const put1 = (c, on) => { const b = el('button', on ? 'on' : '', `<i style="background:${css(c)}"></i>`); b.onclick = () => { const l = full(); l[M.ch] = c; change({ [s + 'C']: many(s) ? { ...M.L[s + 'C'], [q.id]: l } : l }); }; c0.append(b); };
  if (!P.includes(now) && now !== undefined) put1(now, 1); for (const c of P) put1(c, c === now);
  const e = c0.querySelector('.on'); c0.scrollLeft = at; if (e) { const x = e.offsetLeft - c0.offsetLeft; if (x < at + 30 || x + 44 > at + c0.clientWidth - 30) c0.scrollLeft = x - c0.clientWidth / 2 + 22; } fade(c0, 0);
};
const grid = () => {
  const g = M.el.querySelector('.gr'), l = parts(M.slot).filter(q => !Y().fits || Y().fits(M.slot, q.id, M.L)); g.innerHTML = ''; l.sort((a, b) => has(b) - has(a)); if (M.slot === 'build') l.push(OLD); for (const q of l) { const h = has(q), b = el('button', 'pt' + (h ? '' : ' un') + (q.get && h && !seen()[q.id] ? ' nw' : '')); b.dataset.id = q.id; b.dataset.w = 1; b.setAttribute('aria-label', h ? q.n : '?'); b.onclick = () => { M.at = null; M.run = null; if (q === OLD) first0(); else take(q); }; g.append(b); if (h && q.get) seen()[q.id] = 1; }
  const e = g.querySelector('.on') || (marks(), g.querySelector('.on')); marks(); g.scrollTop = e ? Math.max(0, e.offsetTop - 80) : 0; swat(); say(); hint(''); fill(); edges();
};
const marks = () => { const f = M.slot === 'build' && same(M.L, norm(Y().fresh())); for (const b of M.el.querySelectorAll('.pt')) { const i = b.dataset.id; b.classList.toggle('on', i === '_old' ? f : list(M.slot).includes(i) || i === 'none' && many(M.slot) && !list(M.slot).length); b.classList.toggle('at', i === M.at); } M.el.querySelector('.bk').disabled = !M.old.length; M.el.querySelector('.ws').disabled = same(M.L, M.was); };
const take = (q, run) => {
  if (!has(q)) { M.peek = q; fx('slack'); say(); return hint((FIND[q.id] || {}).w || 'Not yet. It’s out there somewhere.'); } M.peek = null; const s = M.slot; M.ch = 0; let bye = null;
  if (many(s)) { const l = list(s), i = l.includes(q.id); if (q.id === 'none' && !l.length) return act(); M.last = q.id === 'none' ? null : q.id; const nx = q.id === 'none' ? [] : i ? l.filter(x => x !== q.id) : [...l.filter(x => !q.on || (part(x, s) || {}).on !== q.on), q.id]; if (nx.length > Y().many[s]) bye = part(nx.shift(), s); const c = near(); if (c) { M.yaw = wrap(M.yaw); M.to = c.t ?? 0; } change({ [s]: nx }); if (c) act(c.g || 'stand'); }
  else if (on(q)) { M.wide = 0; wear(); act(); say(); } else change({ [s]: q.id }, run);
  if (bye) { const b = M.el.querySelector('.pt[data-id="' + bye.id + '"]'); if (b) b.classList.add('bye'); hint('That’s too many. Back in the drawer: ' + bye.n); } else hint(on(q) && FIND[q.id] ? FIND[q.id].d : '');
};
const act = (k) => { M.act = { k: k || SL[M.slot].g, t: M.t, d: 1.5 }; };
const keep = () => { M.old.push(copy(M.L)); if (M.old.length > 80) M.old.shift(); };
// run: you're only going along the row, so the row is one step
const change = (p, run) => { if (!run || M.run !== M.slot) keep(); M.run = run ? M.slot : null; M.wide = 0; const l = { ...M.L, ...p }; for (const s in p) if (SL[s] && !many(s) && p[s] !== M.L[s] && p[s + 'C'] === undefined && !['hair', 'eyes', 'beard'].includes(s)) delete l[s + 'C']; if (Y().fits && l.hat && !Y().fits('hat', l.hat, l)) { l.hat = 'none'; delete l.hatC; } put(norm(l)); act(); };
const put = (l) => { M.L = l; M.peek = null; fx('tap'); wear(); marks(); swat(); say(); };
const slot = (s) => { if (!SL[s]) return; if (M.slot === s) { if (M.wide) { M.wide = 0; wear(); } return; } M.slot = s; M.wide = 0; M.ch = 0; M.last = M.at = M.run = null; M.peek = null; M.spin = 0; M.yaw = wrap(M.yaw); M.to = SL[s].t ?? 0; wear(); for (const b of M.el.querySelectorAll('.sl button')) b.classList.toggle('on', b.dataset.s === s); grid(); };
const wrap = (a) => { while (a > PI) a -= PI * 2; while (a < -PI) a += PI * 2; return a; };
// somebody else altogether: stand back, and stay back until you've picked something
const whole = (l, a) => { M.last = M.at = M.run = null; M.wide = Object.keys(SL).filter(s => !same(l[s], M.L[s]) || !same(l[s + 'C'], M.L[s + 'C'])).length > 1 ? 1 : 0; if (M.wide) { M.yaw = wrap(M.yaw); M.to = 0; } put(l); grid(); act(a); };
const dice = () => { keep(); whole(Y().random(), pick(['hat', 'arm', 'neck', 'stand'])); fx('snap'); };
const back = () => { if (M.old.length) whole(M.old.pop()); };
const was = () => { if (same(M.L, M.was)) return; keep(); whole(copy(M.was), 'stand'); };
const first0 = () => { const l = norm(Y().fresh()); if (!same(l, M.L)) { keep(); whole(l, 'stand'); M.wide = 1; } M.peek = OLD; say(); };

// ================= in and out
MIR.open = (o = {}) => new Promise(res => {
  if (M.on || !Y() || !Y().parts || ui.open) return res(false); style(); build(); const t0 = performance.now();
  Object.assign(M, { on: 1, L: copy(Y().worn ? Y().worn() : { ...Y().fresh(), ...Y().get() }), old: [], act: null, yaw: 0, sy: 0, spin: 0, to: 0, drag: 0, t: 1, look: 0, late: 0, bel: 0, lookT: 0, saw: 0, ch: 0, hk: 0, hd: '', gl: '', last: null, at: null, run: null, raw: S().look ? copy(S().look) : null, coat: S().coat, sv: 0, snap: 1, zoom: 1, zk: 1, cz: null, cy: null, first: o.first ? 1 : 0, peek: null, hush: RH.paused, res, pa: 1 }); M.was = copy(M.L); M.wide = 0; HIST.length = 0; pt = t0; RH.paused = true; RH.in.mx = RH.in.my = 0;
  const e = M.el = el('div', o.first ? 'first' : '', `<div class="stage"></div><div class="shd l"></div><div class="shd r"></div><div class="sl"></div><div class="rt"><div class="nm"></div><div class="gw"><div class="gr"></div><div class="hn"></div></div><div class="sw"><div class="two"></div><div class="sc"></div></div><div class="br"><button class="di" aria-label="Dice">${svg(IC.dice)}</button><button class="bk" aria-label="Back one step">${svg(IC.back)}</button><button class="ws">AS I WAS</button><button class="ok">DONE</button></div></div><button class="lk">LOOK</button>`), q = (s) => e.querySelector(s); e.id = 'mir'; $('#ui').append(e); ui.open = 'you'; ui.hush();
  for (const s of slots()) { const b = el('button', '', svg(SL[s].p)); b.dataset.s = s; b.setAttribute('aria-label', SL[s].n); b.onclick = () => { fx('tap'); slot(s); }; q('.sl').append(b); }
  q('.di').onclick = dice; q('.bk').onclick = back; q('.ws').onclick = was; q('.ok').onclick = () => ui.close && ui.close(); const lk = q('.lk'); M.lo = (v) => { if (M.look === v) return; M.look = v; lk.classList.toggle('on', !!v); if (v) fx('eye'); }; lk.onpointerdown = (ev) => { ev.preventDefault(); M.lo(1); try { lk.setPointerCapture(ev.pointerId); } catch (_) { } }; lk.onpointerup = lk.onpointercancel = () => { if (M.look && M.lookT < .35) hint('Hold it. It’s a moment behind you.'); M.lo(0); }; q('.gr').onscroll = q('.sc').onscroll = edges;
  const st = q('.stage'), two = new Map(), gap = () => { const [a, b] = [...two.values()]; return Math.max(30, hyp(a[0] - b[0], a[1] - b[1])); }; let d = null, g0 = 0;
  st.onpointerdown = (ev) => { ev.preventDefault(); two.set(ev.pointerId, [ev.clientX, ev.clientY]); try { st.setPointerCapture(ev.pointerId); } catch (_) { } if (two.size === 2) { g0 = gap() * M.zoom; d = null; M.drag = 0; return; } d = { id: ev.pointerId, x: ev.clientX, t: performance.now() }; if (M.wipe) return M.wipe(ev.clientX, ev.clientY, 1); M.drag = 1; M.to = null; M.spin = 0; };
  st.onpointermove = (ev) => { if (!two.has(ev.pointerId)) return; two.set(ev.pointerId, [ev.clientX, ev.clientY]); if (two.size === 2) { M.zoom = clamp(g0 / gap(), .6, 1.6); return; } if (!d || ev.pointerId !== d.id) return; if (M.wipe) return M.wipe(ev.clientX, ev.clientY); const n = performance.now(), a = (ev.clientX - d.x) * .0105; M.yaw += a; M.spin = lerp(M.spin, clamp(a / Math.max(.008, (n - d.t) / 1000), -9, 9), .5); d.x = ev.clientX; d.t = n; };
  st.onpointerup = st.onpointercancel = (ev) => { two.delete(ev.pointerId); if (d && ev.pointerId === d.id) { if (performance.now() - d.t > 90) M.spin = 0; d = null; M.drag = 0; } }; st.onwheel = (ev) => { M.zoom = clamp(M.zoom * (1 + Math.sign(ev.deltaY) * .08), .6, 1.6); }; e.addEventListener('contextmenu', ev => ev.preventDefault());
  let ok = 0; ui.close = () => { if (!ok) { ok = 1; shut(); } };
  M.slot = ''; slot(o.slot && SL[o.slot] ? o.slot : 'hair'); lay(); if (o.first) steam(e); M.ms = performance.now() - t0;
});
// into the save. A coat off the police's rail stays on top, and your own stays yours, unless it's the coat you changed
const store = () => {
  const s = S(), L = M.L, bk = same(L, M.was), co = M.coat !== undefined && same([L.top, L.topC], [M.was.top, M.was.topC]); if (bk) { if (M.raw) s.look = copy(M.raw); else delete s.look; } else { const l = norm(copy(L)); if (co) l.topC = copy(norm(M.raw ? copy(M.raw) : Y().fresh()).topC || part(L.top, 'top').def); s.look = l; }
  if (co) s.coat = M.coat; else delete s.coat; Y().sync(); };
const shut = () => {
  const L = M.L, w = M.was, ch = !same(L, w); clearTimeout(job); M.el.remove(); M.el = null; drop(M.J); M.J = null; M.on = 0; M.wipe = M.fog = null; RH.paused = M.hush; ui.open = null; ui.close = null; fx('tap'); G.r.shadowMap.needsUpdate = true; S().you1 = 1; if (ch || M.sv) store(); RH.save(); ui.refresh(); if (ch) MIR.changed(w, L); M.res(ch);
};
addEventListener('resize', () => { if (M.on) { M.snap = 1; lay(); setTimeout(() => { if (M.on) { M.snap = 1; lay(); if (M.fog) M.fog(); say(); } }, 80); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden || !M.on) return; M.lo(0); if (M.sv || !same(M.L, M.was)) { M.sv = 1; store(); RH.save(); } });
addEventListener('blur', () => { if (M.on) M.lo(0); });

// keys, before the game gets them
addEventListener('keydown', (e) => {
  if (!M.on) return; e.stopImmediatePropagation(); const k = e.code; if (/Arrow|Space|Tab|Enter|Backspace/.test(k)) e.preventDefault(); if (e.repeat && !/Arrow|Key[AD]/.test(k)) return;
  if (M.first === 1) { if (/Enter|Space|KeyE|Escape/.test(k)) M.yes(); else if (/Arrow|Tab/.test(k)) M.more(); return; } const n = wide();
  if (k === 'KeyA' || k === 'KeyD') { M.to = null; M.yaw += k === 'KeyA' ? -.22 : .22; return; } if (/^Shift/.test(k)) return e.repeat || M.lo(1);
  ({ Escape: () => ui.close(), Enter: () => ui.close(), Space: choose, Backspace: back, KeyZ: back, KeyR: dice, KeyX: was, KeyC: () => shade(1), KeyV: () => shade(-1), KeyQ: () => hop(-1), KeyE: () => hop(1), Tab: () => hop(e.shiftKey ? -1 : 1), ArrowLeft: () => along(-1), ArrowRight: () => along(1), ArrowUp: () => along(-n), ArrowDown: () => along(n) }[k] || (() => { }))();
}, true);
addEventListener('keyup', (e) => { if (M.on && /^Shift/.test(e.code)) M.lo(0); }, true);
const hop = (n) => { const l = slots(); fx('tap'); slot(l[(l.indexOf(M.slot) + n + l.length) % l.length]); };
const wide = () => getComputedStyle(M.el.querySelector('.gr')).gridTemplateColumns.split(' ').length;
// along the row. One of a kind goes on as you pass it; where you can have several, you point, and choose
const along = (n) => {
  const g = M.el.querySelector('.gr'), l = [...g.querySelectorAll('.pt:not(.un)')].map(b => b.dataset.id), m = many(M.slot), i = l.indexOf(M.at || (m ? list(M.slot)[0] : M.L[M.slot])), j = i < 0 ? 0 : clamp(i + n, 0, l.length - 1); if (j === i) return; const id = l[j], q = part(id, M.slot);
  if (m || id === '_old') { M.at = id; M.peek = id === '_old' ? OLD : null; if (m && on(q)) M.last = id; fx('tap'); marks(); swat(); say(); } else { M.at = null; take(q, 1); } const b = g.querySelector('.pt[data-id="' + id + '"]'), y = b.offsetTop; if (y < g.scrollTop + 30) g.scrollTop = y - 34; else if (y + b.offsetHeight > g.scrollTop + g.clientHeight - 34) g.scrollTop = y + b.offsetHeight - g.clientHeight + 38;
};
const choose = () => { if (M.at === '_old') return first0(); const q = M.at && part(M.at, M.slot); if (q) take(q); else act(); };
const shade = (n) => { const l = [...M.el.querySelectorAll('.sc button')]; if (l.length) l[(l.findIndex(b => b.classList.contains('on')) + n + l.length) % l.length].click(); };
// a pad, if there's one plugged in: sticks, shoulders, and the four on the right
let pw = [], pr = 0;
const pad = (dt) => {
  let g = null; try { g = [...navigator.getGamepads()].find(p => p && p.connected); } catch (e) { } if (!g) { pw = []; return; } const b = g.buttons.map(q => q.pressed || q.value > .5), hit = (i) => b[i] && !pw[i], [lx = 0, ly = 0, rx = 0, ry = 0] = g.axes, was0 = pw; pr -= dt; if (!was0.length) { pw = b; return; }
  if (M.first === 1) { if (hit(0) || hit(9)) M.yes(); else if (hit(2) || hit(3)) M.more(); pw = b; return; }
  if (Math.abs(rx) > .18) { M.to = null; M.yaw += rx * 3.2 * dt; } if (Math.abs(ry) > .3) M.zoom = clamp(M.zoom + ry * dt, .6, 1.6);
  const n = wide(), w = b[14] || lx < -.6 ? -1 : b[15] || lx > .6 ? 1 : b[12] || ly < -.6 ? -n : b[13] || ly > .6 ? n : 0; if (!w) pr = 0; else if (pr <= 0) { pr = .19; along(w); }
  if (hit(4)) hop(-1); if (hit(5)) hop(1); if (hit(3)) dice(); if (hit(1)) back(); if (hit(2)) shade(1); if (hit(8)) was(); const l = b[6] || b[7] ? 1 : 0, l0 = was0[6] || was0[7] ? 1 : 0; if (l !== l0) M.lo(l); const ok = hit(9); if (b.some((v, i) => v && !was0[i])) M.el.classList.add('pad'); if (hit(0)) choose(); pw = b; if (ok) ui.close();
};

// ================= the first time: steam, and a sleeve
const steam = (e) => {
  const c = el('canvas', 'ste'), x = c.getContext('2d'), rn = Math.random, P = [], RUB = []; let k = 1, w = 1, h = 1, R = 1, was = -1; const A = { x: null, y: 0 }, F = { x: null, y: 0 }; e.querySelector('.stage').after(c);
  const rub = (o, a, b) => { x.globalCompositeOperation = 'destination-out'; x.lineCap = x.lineJoin = 'round'; for (const [r, al] of [[1.25, .28], [1, .6], [.82, 1]]) { x.strokeStyle = `rgba(0,0,0,${al})`; x.lineWidth = R * 2 * r; x.beginPath(); x.moveTo(o.x ?? a, o.x === null ? b : o.y); x.lineTo(a, b + .01); x.stroke(); } o.x = a; o.y = b; };
  // one go of the sleeve, side to side, and there's somebody there
  const go = (to) => { for (let s = Math.max(0, was); s <= to; s += .08) { const i = Math.min(3, Math.floor(s)), f = ease(s - i); rub(A, lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)); } was = to; };
  const fog = () => {
    k = Math.min(1.5, devicePixelRatio || 1); const up = innerHeight > innerWidth; w = c.width = innerWidth * k; h = c.height = innerHeight * k; R = Math.min(innerWidth, innerHeight) * .15 * k; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(205,212,214,.93)'); g.addColorStop(1, 'rgba(178,188,193,.93)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = rn() < .5 ? 'rgba(236,241,241,.35)' : 'rgba(110,122,132,.20)'; x.beginPath(); x.arc(rn() * w, rn() * h, (rn() ** 3 * 3.2 + .5) * k, 0, 7); x.fill(); } for (let i = 0; i < 16; i++) { const a = rn() * w, b = rn() * h * .6, l = (40 + rn() * 160) * k, q = x.createLinearGradient(0, b, 0, b + l); q.addColorStop(0, 'rgba(90,104,114,0)'); q.addColorStop(1, 'rgba(90,104,114,.28)'); x.strokeStyle = q; x.lineWidth = 2.4 * k; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 2, b + l); x.stroke(); }
    const cx = w / 2, cy = h * (up ? .40 : .41), W2 = Math.min(w * .30, h * .40), H2 = h * (up ? .17 : .25); P.length = 0; for (let i = 0; i < 5; i++) P.push([cx + (i % 2 ? 1 : -1) * W2 * (.86 + .14 * RH.rnd(i)), cy - H2 + i * H2 / 2]);
    // turned the phone: the same wiping, on the new glass
    const to = was; A.x = null; if (to > 0) { was = -1; go(to); } for (const [a, b, s] of RUB) { if (s) F.x = null; rub(F, a * w, b * h); }
  }; fog(); M.fog = fog;
  const t0 = performance.now() + (RH.going ? 900 : 420), run = () => { if (!M.on || !c.isConnected) return; const u = clamp((performance.now() - t0) / 880) * 4; if (u > 0) { if (was < 0) fx('whoosh2'); go(u); } if (u < 4) requestAnimationFrame(run); else act('face'); }; requestAnimationFrame(run);
  M.wipe = (a, b, s) => { if (s) { F.x = null; fx('whoosh'); } rub(F, a * k, b * k); RUB.push([a * k / w, b * k / h, s]); };
  const q = el('div', 'ask', '<p>Who’s that?</p><div><button class="y">ME</button><button class="n">HANG ON</button></div>'); e.append(q); M.yes = () => { M.yes = () => { }; ui.close && ui.close(); }; M.more = () => { M.more = () => { }; fx('tap'); M.first = 0; M.wipe = M.fog = null; e.classList.remove('first'); e.classList.add('hold'); setTimeout(() => e.classList.remove('hold'), 420); q.remove(); c.style.transition = 'opacity .35s'; c.style.opacity = 0; setTimeout(() => c.remove(), 380); lay(); fill(); act('face'); }; q.querySelector('.y').onclick = () => M.yes(); q.querySelector('.n').onclick = () => M.more();
};
})();

// ================= everywhere else there's a mirror
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, $, el } = RH, PI = Math.PI, ui = RH.ui, V3 = T.Vector3, S = () => RH.S, Y = () => RH.you, MIR = RH.mirror, M = MIR.M, hyp = Math.hypot, toast = (s, t = 3.4) => ui.toast(s, t);

// ---- is now a good time?
const why = () => {
  const m = RH.me, W = RH.W; if (!W || W.id === 'title' || RH.going || RH.locked || W.def.fly) return 'Not just now.'; if (m.swim || m.under) return 'It’s all mirror down here. It’s just not a very good one.'; if (m.bike && Math.abs(m.bike.v ?? hyp(m.vx, m.vz)) > .6) return 'Both hands on the handlebars.'; if (m.lad || m.leap || m.air > .12 || m.roll) return 'You need your hands for this.';
  if (!m.hidden && W.foes.some(f => f.state === 'walk' && !f.dead && Math.abs(f.y - m.y) < 2.5 && hyp(f.x - m.x, f.z - m.z) < 5)) return 'Not in front of somebody who’s trying to hit you.'; return '';
};
MIR.go = async (o = {}) => { const w = why(); if (w) { toast(w, 2.6); return false; } return MIR.open(o); };

// ---- on the phone, and in the menu. Neither of them minds being asked
const FACE = '<path d="M14 6h22v32H14z" fill="#d8eef0"/><path d="M14 6h22v32H14z" fill="none" stroke="#17130f" stroke-width="3"/><path d="M19 38l-3 7M31 38l3 7" stroke="#17130f" stroke-width="3"/><circle cx="25" cy="18" r="5" fill="#17130f"/><path d="M17.500 36c0-7 3-10.500 7.500-10.500s7.500 3.500 7.500 10.500Z" fill="#17130f"/><path d="M29 10l4 4" stroke="#fff" stroke-width="2.600"/>';
const app = () => { const g = $('#phone .ap'); if (!g || g.querySelector('.mirap')) return; const b = el('button', 'app mirap', `<span style="background:#4f8f92"><svg viewBox="0 0 50 50">${FACE}</svg></span>MIRROR`); b.onclick = () => { RH.audio.fx('tap'); ui.close(); MIR.go(); }; const l = [...g.children]; g.insertBefore(b, l[l.length - 1] || null); };
const opt = () => { const i = $('#menu .in'); if (!i || i.querySelector('.mirap')) return; const b = el('button', 'opt mirap', 'Change how you look'); b.onclick = () => { ui.close(); MIR.go(); }; i.insertBefore(b, i.firstChild); };
const init0 = ui.init; ui.init = (...a) => { const r = init0(...a); MIR.style(); new MutationObserver(() => { if (ui.open === 'phone') app(); else if (ui.open === 'menu') opt(); if ((ui.open === 'phone' || ui.open === 'burrow') && MIR.read) MIR.read($('#ui')); }).observe($('#ui'), { childList: true, subtree: true }); return r; };

// ---- the first thing there is, before the first thing there is
const H = RH.areas.home, enter0 = H.enter; H.enter = async function (W, s) { if (s.f.start && !s.f.up && !s.you1 && Y() && Y().parts) { await MIR.open({ first: 1, slot: 'hair' }); if (RH.W !== W) return; } return enter0.call(this, W, s); };
// and if you've been about for a while already, somebody asks. Once
RH.text('you1', 'YOUR MIRROR', () => false, 'You haven’t looked at me in years. I’m on the phone now. Come and see who it is.', { reply: { 'ALL RIGHT': { t: '', do: () => { if (ui.open === 'phone') ui.close(); setTimeout(() => MIR.go(), 60); } }, 'LATER': 'I’m not going anywhere. I’m a mirror.' } });

// ---- glass. x, y, z: the middle of the bottom edge of it, r: the way it faces. o: { w, h, c, label, slot, stand: 1 (on its own feet), use: 0 }
const VS = 'varying vec4 q;varying vec2 u;uniform mat4 tm;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);q=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}';
const FS = 'varying vec4 q;varying vec2 u;uniform sampler2D t;uniform float on,key;uniform vec3 c;void main(){vec4 s=on>.5?texture2DProj(t,q):vec4(0.);float g=smoothstep(.02,.0,abs(fract(u.x*.8+u.y*.7)-.5)-.055)+.6*smoothstep(.02,.0,abs(fract(u.x*.8+u.y*.7+.16)-.5)-.015);vec3 b=c*(.55+.75*u.y)+c*g*.30;gl_FragColor=s.a>.5?vec4(s.rgb*.86+c*(.05+g*.22),33.):vec4(b,1.);}';
let RT = null, vc, tick = 0; const L5 = 5, REF = new T.Matrix4(), PM = new T.Matrix4(), BI = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), n = new V3(), p0 = new V3(), a = new V3(), b = new V3(), up = new V3();
const glass = (W, x, y, z, r, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { tm: { value: new T.Matrix4() }, t: { value: null }, on: { value: 0 }, key: U.uKey, c: { value: new V3() } } })); G.at ? G.at(x + Math.sin(r) * .035, y + h / 2, z + Math.cos(r) * .035, m.position) : m.position.set(x, y + h / 2, z); m.rotation.y = r; m.userData.r = r; W.root.add(m); (W.glass ||= []).push(m); return m; };
MIR.hang = (k, x, y, z, r = 0, o = {}) => {
  const W = k.W || k, B = k.B || W.B, w = o.w ?? .74, h = o.h ?? 1.16, c = o.c ?? k.tr ?? 0x6a4630, s = Math.sin(r), q = Math.cos(r); B.push(x, y, z, r); for (const e of [-1, 1]) B.box(e * (w / 2 + .03), -.06, 0, .06, h + .12, .07, c); for (const e of [-.06, h]) B.box(0, e, 0, w + .12, .06, .07, c); B.box(0, 0, -.01, w, h, .03, 0x23262c); if (o.stand) for (const e of [-1, 1]) B.rod([e * (w / 2), 0, 0], [e * (w / 2 + .05), -y, .22], .022, c, { n: 5 }); if (o.shelf) { B.box(0, -.10, .07, w + .1, .035, .16, c); B.cyl(w * .3, -.065, .07, .035, .1, 0x9ac4c8, { n: 8 }); } B.pop(); glass(W, x, y, z, r, w, h);
  if (o.use !== 0) W.door({ x: x + s * (o.d ?? .72), y: o.fy ?? Math.max(0, y - .95), z: z + q * (o.d ?? .72), r: 1.05, label: o.label || 'LOOK IN THE MIRROR', fn: () => MIR.go({ slot: o.slot }) }); return x;
};
// what you've been doing for the last second, a bone at a time
const past = []; let who = null;
const note = (J, t) => { if (who !== J) { who = J; past.length = 0; } const l = J.mesh ? J.mesh.skeleton.bones : [], f = past.length > 48 ? past.shift() : { q: new Float32Array(l.length * 4), p: new V3(), h: new V3() }; if (f.q.length !== l.length * 4) f.q = new Float32Array(l.length * 4); l.forEach((o, i) => o.quaternion.toArray(f.q, i * 4)); f.t = t; f.p.copy(J.root.position); f.r = J.root.rotation.y; f.h.copy(J.hips.position); past.push(f); };
const then = (J, t) => { let f = past[0]; for (const e of past) if (e.t <= t) f = e; if (!f) return null; const l = J.mesh ? J.mesh.skeleton.bones : [], k = l.map(o => o.quaternion.clone()), p = J.root.position.clone(), r = J.root.rotation.y, h = J.hips.position.clone(); l.forEach((o, i) => o.quaternion.fromArray(f.q, i * 4)); J.root.position.copy(f.p); J.root.rotation.y = f.r; J.hips.position.copy(f.h); J.root.updateMatrixWorld(true); return () => { l.forEach((o, i) => o.quaternion.copy(k[i])); J.root.position.copy(p); J.root.rotation.y = r; J.hips.position.copy(h); J.root.updateMatrixWorld(true); }; };
const reflect = () => {
  const W = RH.W, l = W && W.glass; if (!l || M.on || !RH.me.J) return; const m = RH.me, J = m.J; let g = null, bd = 4.6; for (const e of l) { e.material.uniforms.on.value = 0; const x = m.x - e.position.x, z = m.z - e.position.z, d = hyp(x, z), f = x * Math.sin(e.userData.r) + z * Math.cos(e.userData.r); if (f > .05 && d < bd && Math.abs(e.position.y - m.y) < 2.6) { bd = d; g = e; } const q = U.uFogCol.value; e.material.uniforms.c.value.set(.13 + q.x, .17 + q.y, .18 + q.z).multiplyScalar(3.2 / U.uKey.value * .3); }
  if (!g) { past.length = 0; return; } const now = performance.now() / 1000; note(J, now); n.set(Math.sin(g.userData.r), 0, Math.cos(g.userData.r)); p0.copy(g.position); const cam = G.cam; cam.updateMatrixWorld(); a.copy(cam.position).sub(p0); if (a.dot(n) < .05) return;
  if (!RT) { RT = new T.WebGLRenderTarget(384, 384, { type: T.HalfFloatType, format: T.RGBAFormat }); vc = new T.PerspectiveCamera(); vc.layers.set(L5); } const px = Math.round(clamp(G.h * .62, 256, 560)), pw = Math.round(px * cam.aspect); if (RT.height !== px || RT.width !== pw) RT.setSize(pw, px);
  // the camera, folded over the wall
  const D = n.dot(p0); REF.set(1 - 2 * n.x * n.x, 0, -2 * n.x * n.z, 2 * D * n.x, 0, 1, 0, 0, -2 * n.x * n.z, 0, 1 - 2 * n.z * n.z, 2 * D * n.z, 0, 0, 0, 1); vc.position.copy(cam.position).applyMatrix4(REF); b.set(0, 0, -1).transformDirection(cam.matrixWorld).add(cam.position).applyMatrix4(REF); up.set(0, 1, 0).transformDirection(cam.matrixWorld).add(cam.position).applyMatrix4(REF).sub(vc.position); vc.up.copy(up); vc.lookAt(b); vc.near = cam.near; vc.far = 14; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); PM.copy(BI).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); g.material.uniforms.tm.value.copy(PM); g.material.uniforms.t.value = RT.texture; g.material.uniforms.on.value = 1;
  if (RH.in.touch && (tick = !tick)) return; const R = G.r, back = RH.belief > .4 ? then(J, now - .65) : null, nu = R.shadowMap.needsUpdate, au = R.shadowMap.autoUpdate, eye = U.uEye.value.clone(), vis = J.root.visible; J.root.visible = !m.hidden || vis; J.root.traverse(o => o.layers.enable(L5)); if (m.scarf && m.scarf.g && m.scarf.g.traverse) m.scarf.g.traverse(o => o.layers.enable(L5)); for (const o of G.scene.children) if (o.isLight) o.layers.enable(L5);
  U.uEye.value.copy(vc.position); R.shadowMap.needsUpdate = R.shadowMap.autoUpdate = false; R.setRenderTarget(RT); const c0 = R.getClearColor(new T.Color()).clone(), a0 = R.getClearAlpha(); R.setClearColor(0, 0); R.clear(); R.render(G.scene, vc); R.setRenderTarget(null); R.setClearColor(c0, a0); R.shadowMap.needsUpdate = nu; R.shadowMap.autoUpdate = au; U.uEye.value.copy(eye); J.root.visible = vis; if (back) back();
};
const draw1 = G.draw; G.draw = () => { if (!M.on) { try { reflect(); } catch (e) { if (!MIR.bad) { MIR.bad = 1; console.warn('mirror', e); } } if (MIR.late) MIR.late(); } draw1(); };
const hook = () => { if (Y() && !Y().mirror) Y().mirror = (...q) => MIR.hang(...q); }; hook();

// ---- at home: a mirror you walk past, and a wardrobe that's bigger than it was
const build0 = H.build; H.build = function (B, W, s) {
  const r = build0.call(this, B, W, s); B.box(-2.975, 0, 3.06, 3.95, 3.2, .1, 0x4f8a86, { pat: 'paper' }); B.box(-2.975, 0, 2.985, 3.95, .16, .05, 0x284543); MIR.hang({ W, B, tr: 0x5a3426 }, -1.55, .42, 2.93, PI, { w: .78, h: 1.62, fy: 0, d: .8 });
  const wd = 0x8a5434, x = -3.05, z = 2.56; B.box(x, 0, z, 1.1, 2.1, .72, wd, { pat: 'plank', solid: 1 }); B.box(x, 2.1, z, 1.2, .09, .8, 0x5a3426); for (const q of [-1, 1]) { B.box(x + q * .26, .14, z - .37, .49, 1.86, .03, 0xa0683f, { pat: 'plank' }); B.blob(x + q * .06, 1.05, z - .40, .05, .05, .05, 0xf2c230, { e: 1, u: 6, v: 4 }); } B.box(x + .1, 2.19, z, .62, .24, .5, 0x4a6ab0, { pat: 'plank' }); B.box(x + .1, 2.19, z - .26, .06, .24, .02, 0xf5ecd9);
  W.door({ x, z: z - .95, r: .95, label: 'THE WARDROBE', fn: () => MIR.go({ slot: 'top' }) }); return r;
};

// ---- the police. They're looking for what you had on
const PO = RH.police, tick0 = PO.tick, spot0 = PO.spot; PO.tick = (dt, W) => { if (!M.on) tick0(dt, W); };
const LOUD = ['hat', 'top', 'neck', 'hair', 'legs', 'bag'];
const watched = (W) => { const m = RH.me; return !m.hidden && (W.foes.some(f => f.cop && f.state !== 'down' && hyp(f.x - m.x, f.z - m.z) < 19 && Math.abs(f.y - m.y) < 5 && W.sees({ x: f.x, y: f.y + 1.6, z: f.z }, { x: m.x, y: m.y + 1, z: m.z })) || !!(W.heli && W.heli.in)); };
PO.spot = (W, f) => { const on = PO.hunting(); spot0(W, f); if (!on && W.hunt) W.hunt.yo = 0; };
MIR.changed = (w, l) => {
  const W = RH.W, h = W && W.hunt; if (!PO.hunting() || !LOUD.some(s => JSON.stringify([w[s], w[s + 'C']]) !== JSON.stringify([l[s], l[s + 'C']]))) return; if (watched(W)) return toast('They watched you do it. One of them’s writing it down.'); if (h.yo) return toast('They’ve been told about you and changing.');
  h.yo = 1; h.lost = Math.max(h.lost, 5.2); for (const c of W.foes) if (c.cop) { c.sus = 0; c.keep = 0; } MIR.plain(MIR.old(w, l), 3.4);
};
})();

// ================= what's been left out for you, in your size
(() => {
const T = THREE, G = RH.gfx, { rnd, clamp } = RH, PI = Math.PI, ui = RH.ui, IN = RH.IN, S = () => RH.S, Y = () => RH.you, MIR = RH.mirror, M = MIR.M, FIND = MIR.FIND, hyp = Math.hypot, fx = (n) => RH.audio.fx(n), pick = (l) => l[Math.floor(Math.random() * l.length)];
const town = (t) => (W, m) => W.id === 'city' && (RH.townAt(m.x, m.z) || {}).id === t, set = (...l) => (W) => l.includes(W.def.set) || l.includes(W.id), tr = () => RH.truths();
// what, where, what happens when you pick it up, what it says while you haven’t got it, what it says once you have. h: it's waiting at home
const F = [
  ['foil', town('off'), '*It’s been folded very carefully, by somebody who meant it.|*There’s a note. “We made you one. We made one for whoever’s behind you, as well.”', 'They all wear one, out past the pylon.', 'It’s very quiet in there.'],
  ['wellies', town('farm'), '*A pair of wellingtons, stood by themselves, facing the way you were going.|*They’re your size. They’re still warm.', 'There’s a farm. There’s mud.', 'They know the way.'],
  ['eggs', town('farm'), '*A basket of eggs. Six of them. One of them’s got your name on, in pencil.|YOU: Hello?|*It’s been told not to say anything.', 'Somebody at the farm’s got too many.', 'There were six. There are still six.'],
  ['smock', town('isle'), '*It’s a smock. There’s a peg it came off, somewhere, with your name over it.|*They’ve kept it aired.', 'They’ve got one put by for you, on the island.', 'It’s been washed every year since you were born.'],
  ['hornmask', town('isle'), '*A mask, with horns on. It’s lighter than it looks.|*You hold it up. Somebody on the hill waves.', 'Somebody on the island isn’t using theirs.', 'He’s asked them to stop making these.'],
  ['souwester', set('loch', 'grove'), '*A hat for rain. It isn’t raining.|*It’s wet, though. Only the inside.', 'By a loch. Bring a hat. Oh.', 'It rains, but only in the hat.'],
  ['wetboots', set('loch'), '*A pair of boots, by the water. The laces are done up.|*The footprints go in. They’re the only ones there are.', 'Somebody went in the loch in these.', 'They’ve never dried. They’ve had since 1933.'],
  ['seacap', set('sea', 'seship', 'ptship', 'atlantis'), '*The captain’s cap. There isn’t a captain.|*You try it on. Somewhere, very deep, a bell rings twice.', 'There’s a ship with nobody on it.', 'You’re the captain. It’s in the book.'],
  ['hardhat', set('sewer', 'under', 'dig', 'crypt', 'metro', 'c4tram'), '*A hard hat. Inside, in marker, it says THIS WAY UP.|*Under that it says SORRY.', 'Mind your head, under the city.', 'It’s got a dent in it, from the inside.'],
  ['silver', set('desert', 'nvunder'), '*It’s a silver suit, on a hanger, with the ticket still on.|*“One size. All arms.”', 'The ones upstairs all wear the same thing.', 'There were four sleeves. You’ve tucked two in.'],
  ['moonboots', set('studio'), '*A pair of boots, marked PROPS. There’s dust on them.|*It isn’t dust from round here.', 'On a stage that was never there.', 'You don’t weigh any less. You just feel it.'],
  ['radio', (W) => W.def.set === 'wave' || W.id === 'voxstudio' || RH.has('num') && W.id === 'city' && W.t > 90, '*It’s a radio, with straps. It’s on.|A LADY, READING NUMBERS: Two. Zero. Seven. That’s you, dear.', 'She’s been reading out numbers. One of them’s yours.', 'It’s only ever got the one station.'],
  ['wardpj wardpjs', set('ward', 'lull'), '*Pyjamas, folded, on their own. Top and bottoms.|*The label’s got your name in, in your mum’s writing.', 'You left these on Ward Nine.', 'You don’t remember it. The pyjamas do.'],
  ['wristband', set('ward', 'lull'), '*A plastic wristband. It’s been cut.|*NAME: YOU. ADMITTED: 1999. DISCHARGED: PLEASE SEE OVER.|*There’s nothing on the back.', 'Ward Nine likes to know who’s who.', 'Discharged: please see over.'],
  ['lullcoat', set('in_pharm', 'in_b27', 'in_b11', 'lab'), '*A white coat, folded over nothing.|*In the pocket there’s a pen, a mint, and a list of people who are awake. It’s a short list.', 'Lull’s got a lot of white coats.', 'People have started telling you where it hurts.'],
  ['party99', set('clock', 'voxhour', 'mdfair'), '*A party hat. It says 99.|*Somebody a long way off starts counting backwards, and stops at two.', 'There’s a party that didn’t end.', 'Happy new year. Any minute now.'],
  ['guardj', set('forty', 'bunker', 'point', 'nick', 'cell'), '*A guard’s jacket. The guard’s not in it.|*It’s been told to keep an eye out.', 'One of the guards has hung his up.', 'Stand still in it and nobody looks. Neither do you.'],
  ['lanyard', (W) => /^in_b\d/.test(W.id) || ['office', 'server', 'lobby'].includes(W.def.set), '*A staff pass. It’s got your photo on.|*You’re smiling. You’ve been here eleven years.', 'You must’ve dropped it at work.', 'You’ve got a lot of holiday owing.'],
  ['larry', (W, m) => town('cap')(W, m) || W.id === 'city' && !!S().f.polvoted, '*A badge. It says LARRY.|*You weren’t going to vote for Larry. You’ve just got a feeling you did.', 'Larry’s giving them away.', 'You did, in the end. Everybody did.'],
  ['blueglove', set('server', 'in_b28'), '*It’s one glove, and it’s blue, and it’s holding your hand.|YOU: Hello.|*It gives it a little squeeze.', 'One of the robots has put its hand down somewhere.', 'It’s still trying to be helpful.'],
  ['feather', () => RH.has('pig'), '*A feather, on the inside of the window. The window’s shut.|*They noticed that you noticed.', 'Prove something about the pigeons. They’ll know.', 'You’re one of theirs now. Don’t look up.', 1],
  ['crown', () => tr() >= 2, '*It was in the biscuit tin, under the biscuits. It’s made of paper.|*There’s a joke with it. “Who’s in charge?” That’s the whole joke.', 'Have you looked in the biscuit tin?', 'You’re in charge of the flat. The kettle disagrees.', 1],
  ['knit207', () => tr() >= 4, '*There’s a parcel, with your name on, and no stamp.|*It’s a jumper. It’s got the time on it. The note says, “So you don’t have to keep checking.”', 'There’s a parcel coming. She’s still knitting it.', 'Right twice a day. No, always.', 1],
  ['medal', () => tr() >= 7, '*It’s a medal. The card says, “For what you did.”|YOU: What did I do?|*You turn it over. It says, “Exactly.”', 'For something you did. They’ll say when.', 'You’ve been thanked. You’ve not been told.', 1],
  ['sash', () => !!S().f.polclap || tr() >= 10 && !!S().f.polvoted, '*It’s a sash. It says MAYOR.|*There’s a letter with it. “Congratulations, or sorry. It’s the same form.”', 'Somebody’s got to win it.', 'You’re the Mayor. Nobody’s asked you to do anything.', 1],
  ['otherscarf', () => tr() >= 12 || !!S().f.awake, '*It’s a scarf, a lot like the one you started with. It’s been washed more.|*There’s a name in it. You know the name. You had it first.', 'There was somebody before you. Same coat. Same scarf.', 'They got further than this, in it. Then they took it off.', 1],
];
const LIST = []; for (const [ids, on, t, w, d, h] of F) { const l = ids.split(' '); LIST.push({ ids: l, on, t, h }); for (const i of l) FIND[i] = { w, d }; }
const need = (q) => q.ids.some(i => Y().part(i) && !((S().f.wear || {})[i])), names = (q) => q.ids.map(i => Y().part(i)).filter(Boolean).map(p => p.n).join(', '), got = (q) => { for (const i of q.ids) Y().give(i); ui.toast(names(q) + '. It’s in the mirror, whenever you want it.', 3.6); };
const put = (l) => { const o = Y().get(), c = S().coat, k = JSON.stringify([o.top, o.topC]) === JSON.stringify([l.top, l.topC]); S().look = Y().full(l); if (!k) delete S().coat; RH.save(); Y().sync(); fx('pop'); };
const take = (q) => RH.scene(async () => { fx('take'); await IN.tell(q.t); for (const i of q.ids) Y().give(i); const o = await ui.ask('', 'It’s your size.', ['PUT IT ON', 'NOT TONIGHT']); if (o !== 0) return got(q); let l = Y().get(); for (const i of q.ids) { const x = Y().part(i); if (x && !Y().wears(l, x.slot, i)) l = Y().pick(l, x.slot, i); } put(l); });
const parcel = (W, q, x, y, z, a = .4) => {
  const g = W.part(B => { B.box(0, 0, 0, .46, .16, .34, 0xb98a56, { emi: .42 }); B.box(0, -.002, 0, .47, .168, .04, 0xb03a32, { emi: .5 }); B.box(.06, -.002, 0, .04, .168, .35, 0xb03a32, { emi: .5 }); for (const e of [-1, 1]) B.blob(.06 + e * .07, .185, 0, .13, .04, .06, 0xb03a32, { e: 1, u: 7, v: 4, emi: .5 }); B.box(-.13, .162, .08, .13, .006, .08, 0xf5ecd9, { emi: .9 }); }); G.at ? G.at(x, y, z, g.position) : g.position.set(x, y, z); g.rotation.y = a; const p = { q, g, on: 1, x, y, z };
  W.door({ x, y, z, r: 1.35, label: q.h ? 'IT’S GOT YOUR NAME ON' : 'SOMEBODY’S LEFT THIS', when: () => !!p.on, fn: () => { p.on = 0; g.visible = false; W.yoP = null; take(q); } }); return p;
};
// somewhere in front of you, on the floor, that you can walk to
const clear = (W, x, y, z) => { for (const s of W.solids) if (!s.off && s.y1 > y + .12 && s.y0 < y + 1.6 && x > s.x0 - .45 && x < s.x1 + .45 && z > s.z0 - .45 && z < s.z1 + .45) return 0; return 1; };
const spot = (W, m) => { for (const d of [4.5, 6, 3.4, 7.5]) for (const o of [.35, -.35, .8, -.8, 1.4, -1.4, 2.4]) { const a = m.face + o, x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d, y = W.ground(x, m.y + .6, z); if (Math.abs(y - m.y) > .35 || !clear(W, x, y, z) || (W.waters || []).some(w => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1)) continue; if (W.sees({ x: m.x, y: m.y + 1.2, z: m.z }, { x, y: y + .3, z })) return { x, y, z }; } return null; };
const calm = (W) => !RH.busy() && !RH.police.hunting() && !W.foes.some(f => f.state === 'walk' && !f.dead) && !RH.me.bike && !RH.me.swim && !RH.me.lad;
let gap = 25, tk = 0; Object.assign(MIR, { finds: LIST, spot, parcel, soon: () => { gap = 0; } });
const looks = (dt, W) => {
  gap -= dt; if ((tk += dt) < 1.2) return; tk = 0; const m = RH.me;
  if (!S().you1 && S().f.up && S().f.phone && !S().f.you1p && W.t > 9 && calm(W)) { S().f.you1p = 1; RH.phone.push('YOUR MIRROR', 'You haven’t looked at me in years. I’m on the phone now. Come and see who it is.', { id: 'you1' }); }
  if (W.id === 'home') { if (!W.yoH && S().f.up) { const q = LIST.find(q => q.h && need(q) && q.on(W, m)); if (q) { W.yoH = 1; parcel(W, q, -2.2, 0, 2.62, .3); } } return; }
  if (W.yoP) { const p = W.yoP; if (hyp(p.x - m.x, p.z - m.z) > 60) { p.on = 0; p.g.visible = false; W.yoP = null; } return; }
  if (gap > 0 || W.t < 12 || !calm(W)) return; const q = LIST.find(q => !q.h && need(q) && q.on(W, m)); if (!q) { gap = 4; return; } const p = spot(W, m); if (!p) { gap = 3; return; } W.yoP = parcel(W, q, p.x, p.y, p.z, m.face + .5); gap = 100;
};

// ================= what people say about it. About what you've got on, never about you
const ANY = { foil: ['Can you still hear me, with that on?', 'My brother’s got one. He’s very well.'], party99: ['Is it still going?', 'Happy new year. Which one?'], hornmask: ['Evening, your… Sorry. Evening.', 'You’re early. It’s not till the bell.'], hardhat: ['Is it safe?', 'About time somebody looked at that.'], souwester: ['Is it going to rain?', 'You’ve brought it in with you.'], seacap: ['Permission to go home?', 'Where’s your ship?'], crown: ['Your Majesty.', 'Did you get the joke as well?'], guardj: ['I was just leaving, officer.', 'I’ve got a permit. It’s at home.'], lullcoat: ['Doctor. Is it meant to do this?', 'I’ve been taking them. I have.'], wardpj: ['Does Sister know you’re out?', 'Bed, love.'], silver: ['Take me with you.', 'We come in peace. No, hang on. You do.'], smock: ['Is it that time of year?', 'You’ll be wanting the hill.'], knit207: ['Have you got the time? Oh.', 'She knitted me one. Mine’s 2:06.'], gown: ['Couldn’t sleep either?', 'Is that you up, or still up?'], strip: ['Did we win?', 'We were robbed.'], wellies: ['Which field?'], wetboots: ['You’re leaving footprints. So’s somebody behind you.'], moonboots: ['One small step, eh.'], slippers: ['Just popping out, are we?'], medal: ['Thank you. For whatever it was.'], otherscarf: ['You came back, then.', 'Didn’t I see you go?'], radio: ['Is it the numbers? What did I get?'], eggs: ['One of them’s looking at me.'], larry: ['Good old Larry.', 'You’re a Larry. I can always tell.'], sash: ['It’s about my bins.', 'I voted for you. I voted for everybody.'], lanyard: ['Is it you I see about the lift?'], blueglove: ['Your hand’s waving at me.'], feather: ['Did they give you that, or did you take it?'], straw: ['Sunny, is it?'], phones: ['WHAT ARE YOU LISTENING TO?'], cap: ['Nice hat.'], bow: ['Ooh. Who’s getting married?'], tie: ['Interview, is it?'], boiler: ['Are you here about the noise?'], mac: ['Good idea. It’s coming.'] };
// the right thing, in the right place. It gets a nod
const NODS = [['lullcoat', set('in_pharm', 'in_b27', 'in_b11', 'lab', 'ward', 'lull'), 'You’re late, Doctor. Go through.'], ['guardj', set('forty', 'bunker', 'point', 'nick'), 'All quiet? All quiet.'], ['smock', town('isle'), 'There you are. We’ve kept your place.'], ['hornmask', town('isle'), 'He’ll be ever so embarrassed.'], ['foil', town('off'), 'Lid on. Good. Now we can talk.'], ['larry', town('cap'), 'One of ours. Hold the door for one of ours.'], ['sash', town('cap'), 'They’re ready for you, Mayor. They’ve been ready since Tuesday.'], ['silver', set('desert', 'nvunder'), 'You’re not on till seven.'], ['wardpj', set('ward', 'lull'), 'That’s better. Isn’t that better?'], ['lanyard', (W) => /^in_b\d/.test(W.id) || W.def.set === 'office', 'Morning. Did you see my email?'], ['wellies', town('farm'), 'You’ll be here about the cows.'], ['hardhat', set('sewer', 'under', 'dig', 'metro'), 'You’re the one from upstairs. Good. It’s that one.'], ['party99', set('clock', 'mdfair'), 'You made it! It’s nearly midnight!'], ['strip', town('west'), 'It’s two all. It’s always two all.'], ['blueglove', set('server'), 'Hello, hand.']];
const has = (l, id) => { const p = Y().part(id); return !!p && Y().wears(l, p.slot, id); };
let bt = 14, last = '', nt = 0; MIR.chatty = () => { bt = 0; };
let bf = 0; const b0 = RH.pol && RH.pol.bubs; if (b0) RH.pol.bubs = (dt) => { bf = 1; b0(dt); };
const near = (W, m, d) => { let b = null; for (const n of W.npcs) { if (n.on === false || !n.J || !n.J.root.visible || Math.abs(n.y - m.y) > 2) continue; const e = hyp(n.x - m.x, n.z - m.z); if (e < d && e > .7) { d = e; b = n; } } return b; };
const bark = (n, t) => { RH.pol.say(t, { get x() { return n.x; }, y: n.y, get z() { return n.z; }, h: (n.hgt || 1) * 1.95 + .1 }, 2.8); fx('huh'); };
const talkers = (dt, W) => {
  if (!RH.pol || !RH.pol.say) return; if (!bf && b0) b0(dt); bf = 0; if (W.id === 'home') return; bt -= dt; if ((nt += dt) < .5) return; nt = 0; if (ui.open || RH.locked || RH.busy() || RH.police.hunting() || RH.me.hidden) return; const m = RH.me, n = near(W, m, 5.2); if (!n) return; const l = Y().worn();
  W.yoN ||= {}; for (const [id, on, t] of NODS) if (!W.yoN[id] && has(l, id) && on(W, m)) { W.yoN[id] = 1; bark(n, t); bt = Math.max(bt, 30); const f = S().f.yon ||= {}; if (!f[id]) { f[id] = 1; RH.coins(3); } return; }
  if (bt > 0 || n.yoB) return; const o = Object.keys(ANY).filter(id => id !== last && has(l, id)); if (!o.length) { bt = 6; return; } last = pick(o); n.yoB = 1; bark(n, pick(ANY[last])); bt = 45 + Math.random() * 50;
};
const f0 = RH.police.tick; RH.police.tick = (dt, W) => { f0(dt, W); if (M.on || !RH.S || !W || W.id === 'title' || W.def.fly || !Y() || !Y().worn) return; try { looks(dt, W); talkers(dt, W); } catch (e) { if (!MIR.bad2) { MIR.bad2 = 1; console.warn('you2', e.stack || e); } } };

// ================= a mirror in most places that would have one
const HANG = ['cafe', 'nite', 'pharm', 'hotel', 'drip', 'mothers', 'situp', 'phcafe', 'phgym', 'wash', 'telly', 'film', 'dells', 'ph3', 'ph5', 'ph7', 'ph11', 'lowkey', 'skin'];
const wallFor = (B, W) => {
  const all = B.solids; for (const s of Object.values(W.spawns).slice(0, 2)) {
    const a = Math.round((s.face ?? 0) / (PI / 2)) * PI / 2, ax = Math.round(Math.sin(a)), az = Math.round(Math.cos(a)), y = s.y || 0; let w = null; for (const o of all) { if (o.y1 < y + 2.1 || o.y0 > y + .6) continue; const f = ax > 0 ? o.x1 : ax < 0 ? -o.x0 : az > 0 ? o.z1 : -o.z0, p = ax ? s.x * ax : s.z * az; if (f > p + .1 || p - f > 4.5 || (ax ? s.z < o.z0 - 1 || s.z > o.z1 + 1 : s.x < o.x0 - 1 || s.x > o.x1 + 1)) continue; if (w === null || f > w) w = f; } if (w === null) continue; const wall = w * (ax || az);
    for (const u of [1.5, -1.5, 1.8, -1.8, 2.2, -2.2, 2.7, -2.7, 3.3, -3.3, 4, -4]) {
      const X = ax ? wall : s.x + u, Z = ax ? s.z + u : wall, D = (x, z) => ax ? (x - X) * ax : (z - Z) * az, E = (x, z) => ax ? z - Z : x - X, hit = (d0, d1, h0, h1, hw) => all.some(o => { const p = [D(o.x0, o.z0), D(o.x1, o.z1)], c = [E(o.x0, o.z0), E(o.x1, o.z1)]; return Math.max(...p) > d0 && Math.min(...p) < d1 && Math.max(...c) > -hw && Math.min(...c) < hw && o.y1 > y + h0 && o.y0 < y + h1; });
      if (hit(.12, 1.15, .1, 1.9, .42) || !hit(-.4, -.02, 1, 2, .2)) continue; let bad = 0; for (const t of B.tris) { const v = [t[0], t[1], t[2]], d = v.map(q => D(q.x, q.z)), c = v.map(q => E(q.x, q.z)), h = v.map(q => q.y - y); if (Math.max(...d) < .035 || Math.min(...d) > .5 || Math.max(...c) < -.42 || Math.min(...c) > .42 || Math.max(...h) < .9 || Math.min(...h) > 2.02) continue; bad = 1; break; }
      if (bad || W.doors.some(e => e.x !== undefined && hyp(e.x - X - ax * .8, e.z - Z - az * .8) < 1.05)) continue; return [X + ax * .04, y + 1.05, Z + az * .04, a];
    } } return null;
};
MIR.hung = {}; for (const id of HANG) { const A = RH.areas['in_' + id]; if (!A || !A.build) continue; const b0 = A.build; A.build = function (B, W, s) { const r = b0.call(this, B, W, s); try { const p = wallFor(B, W); MIR.hung[id] = p; if (p) MIR.hang({ W, B }, p[0], p[1], p[2], p[3], { w: .6, h: .86, c: 0x3a2a28, shelf: 1 }); } catch (e) { console.warn('mirror', id, e); } return r; }; }

// ================= “the one in the yellow scarf”. Only if you are
// how people say what you've got on, English and French, and which sort of French
const N = {}; for (const r of 'neck:snood,snood,snood,m;tie,tie,cravate,f;bandana,neckerchief,foulard,m;bow,bow tie,nœud papillon,m;medal,medal,médaille,f*|hat:beanie,beanie,bonnet,m;bobble,bobble hat,bonnet à pompon,m;cap,cap,casquette,f;capback,cap,casquette,f;bucket,bucket hat,bob,m;beret,beret,béret,m;flatcap,flat cap,casquette plate,f;headband,headband,bandeau,m;headscarf,headscarf,foulard,m;hijab,headscarf,foulard,m;turban,turban,turban,m;straw,sun hat,chapeau de paille,m;foil,tinfoil hat,chapeau en alu,m*;party99,party hat,chapeau pointu,m;hornmask,horned mask,masque à cornes,m*;hardhat,hard hat,casque de chantier,m;souwester,sou’wester,suroît,m;seacap,captain’s cap,casquette de capitaine,f*;crown,paper crown,couronne en papier,f*|top:parka,parka,parka,f;mac,raincoat,imper,m;denim,denim jacket,veste en jean,f;bomber,bomber jacket,blouson,m;hoodie,hoodie,sweat à capuche,m;jumper,jumper,pull,m;stripe,striped top,marinière,f*;blazer,blazer,blazer,m;check,checked shirt,chemise à carreaux,f;dungarees,dungaree suit,salopette,f;gown,dressing gown,robe de chambre,f;boiler,boiler suit,combinaison,f;strip,football shirt,maillot de foot,m;tee,T-shirt,t-shirt,m;cardi,cardigan,gilet,m;guardj,guard’s jacket,veste de gardien,f*;lullcoat,white coat,blouse blanche,f*;wardpj,pyjama top,haut de pyjama,m*;silver,silver suit,combinaison argentée,f*;smock,smock,blouse de lin,f*;knit207,jumper with a clock on it,pull avec une horloge,m*'.split('|')) { const [s, l] = r.split(':'); N[s] = {}; for (const q of l.split(';')) { const [id, en, f, g] = q.split(','); N[s][id] = { en, fr: f, f: g[0] === 'f', plain: g[1] === '*' }; } }
const HUE = [[0x27304a, 'navy', 'bleu marine'], [0x1c1a22, 'black', 'noir'], [0x2c2a33, 'black', 'noir'], [0x3d4152, 'charcoal', 'anthracite'], [0x5f6a80, 'grey', 'gris ardoise'], [0x8a8c92, 'grey', 'gris'], [0xb4bac4, 'pale grey', 'gris clair'], [0xf0e8da, 'cream', 'crème'], [0xb58a54, 'camel', 'camel'], [0x7a5a34, 'brown', 'marron'], [0x4a3024, 'chocolate', 'chocolat'], [0x4a4038, 'brown', 'marron'], [0x6e2436, 'burgundy', 'bordeaux'], [0xb03a32, 'red', 'rouge'], [0xb8582e, 'rust', 'rouille'], [0xd88a3a, 'orange', 'orange'], [0xf2c230, 'yellow', 'jaune'], [0xe8b53a, 'yellow', 'jaune'], [0xcf9a35, 'mustard', 'moutarde'], [0xd8b878, 'straw', 'paille'], [0x6a7048, 'olive', 'olive'], [0x3a4a3a, 'dark green', 'vert bouteille'], [0x24503f, 'dark green', 'vert bouteille'], [0x7fa07e, 'sage', 'vert sauge'], [0x2a7a7c, 'teal', 'bleu canard'], [0x5a7f86, 'teal', 'bleu canard'], [0x7aa8cc, 'sky blue', 'bleu ciel'], [0x4a6a94, 'blue', 'bleu'], [0x3f5a7a, 'blue', 'bleu'], [0x2f52a0, 'royal blue', 'bleu roi'], [0x5a3560, 'plum', 'prune'], [0x7a4a6a, 'plum', 'prune'], [0xa08ac0, 'lilac', 'lilas'], [0xd0788c, 'rose', 'rose'], [0xe8a27e, 'peach', 'pêche']];
// what sort of colour first, how light it is after
const lab = (c) => { const [r, g, b] = [16, 8, 0].map(s => { const v = (c >> s & 255) / 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + .1379, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }, HL = HUE.map(h => lab(h[0]));
const FRL = RH.french ? 1 : 0, hue = MIR.hue = (c) => { const q = lab(c); let b = 0, bd = 1e9; HL.forEach((h, i) => { const d = ((h[0] - q[0]) * .55) ** 2 + (h[1] - q[1]) ** 2 + (h[2] - q[2]) ** 2; if (d < bd) { bd = d; b = i; } }); return HUE[b][1 + FRL]; }, isS = (l) => /scarf/.test(l.neck), fem = (c) => ({ noir: 'noire', bleu: 'bleue', gris: 'grise' })[c] || c;
const SC = { en: 'scarf', fr: 'écharpe', f: 1 }, CO = { en: 'coat', fr: 'manteau' }, topN = (l) => l.top === 'coat' || l.top === 'long' ? CO : N.top[l.top] || CO, // what goes round somebody's head for a reason of their own is nobody's joke, and no use to a policeman
  QUIET = /^(hijab|turban|headscarf|hood|none)$/, thing = (l, s = '') => { s ||= l.neck !== 'none' && (isS(l) || N.neck[l.neck]) ? 'neck' : N.hat[l.hat] && !QUIET.test(l.hat) ? 'hat' : 'top'; const n = s === 'neck' ? (isS(l) ? SC : N.neck[l.neck] || SC) : s === 'hat' ? N.hat[l.hat] : topN(l); return { n, c: n.plain ? '' : hue(Y().cols(l, s, l[s])[0] ?? 0xf2c230) }; };
const caps = (a, b) => a === a.toUpperCase() && /[A-Z]{2}/.test(a) ? b.toUpperCase() : /^[A-ZÉÀ]/.test(a) ? b[0].toUpperCase() + b.slice(1) : b, vow = (w) => /^[aeiouéèêâîôûhœ]/i.test(w), an = (n, w) => /^[aeiou]/i.test(w) ? 'an ' : 'a ';

// some of them aren't about what you've got on. The half you had when you were seven; the ones before you; and the coat that goes about by itself
const KEPT = /one scarf|the same scarf|coat in it, and a scarf|same scarf\. different|half a yellow scarf|aged seven|other half of the scarf|small yellow scarf|same coat, same scarf|^(a yellow scarf|yellow scarf|une écharpe jaune|écharpe jaune)$|seule écharpe|la même écharpe|manteau, et une écharpe|même écharpe\. pas le|moitié d’une écharpe|moitié de l’écharpe|à sept ans|petite écharpe jaune|même manteau, même écharpe/i;
const COAT = /change your coat|all your coat\.|tous ton manteau|big as a church|taken my coat|my coat(s| back\?|\?$)|want my coat|in MY coat|IS your coat|>navy coat|coat bought you|coat goes out|got your coat$|grand comme une église|pris mon manteau|MES manteaux|RENDS-MOI|récupérer mon manteau|Il est ton manteau|>manteau bleu|manteau t’a acheté|manteau sort tous|c’est mon manteau\s\?$|qui ont ton manteau$/i;
// and these are about it, without saying whose it is
const ABOUT = /re the scarf\b|the scarf right|got the scarf\.|the one (in|with) the scarf|in the scarf\b|the scarf man|man with the scarf|done the scarf|on the scarf\.|colour’s the scarf|still got the scarf|about the scarf|ve the scarf|keep: the scarf|far as the scarf|the scarf on\b|a scarf on\b|by the scarf|scarf in every photo|straightens its scarf|very good scarf|a scarf’s been handed|knitted you a scarf|got a scarf\b|found the scarf|my own scarf/i;
const PLU = (n) => n === SC ? 'scarves' : n.en.replace(/ on it$/, ' on them') + (/ on /.test(n.en) ? '' : 's');
const EN = (t, l, me) => {
  if (KEPT.test(t)) return t; const { n, c } = thing(l), w = (c ? c + ' ' : '') + n.en, tc = topN(l), up = (a, s) => a === a.toUpperCase() && a.length > 1 ? s.toUpperCase() : s;
  t = t.replace(/\b[Yy]our scarf’s yellow\b/g, m => caps(m, c ? `your ${n.en}’s ${c}` : `it’s your ${n.en}`)).replace(/\b(an? )?((?:small |half a |old )*)yellow scarf\b/gi, (m, a, x) => { const r = (x || '') + w; return caps(m, (a ? an(n, r) : '') + r); });
  if (n !== SC) {
    if (/same coat, under/i.test(t)) t = n === tc ? t.replace(/ Same scarf\./, '') : t.replace(/Same scarf/, 'Same ' + n.en); if (ABOUT.test(t)) t = t.replace(/\b(the|a|its|own) scarf(?=\b)/gi, (m, a) => a.toLowerCase() === 'a' ? caps(m, an(n, n.en) + n.en) : a + ' ' + (/SCARF/.test(m) ? n.en.toUpperCase() : n.en));
    t = t.replace(/one of my scarves/, 'one of mine').replace(/wear scarves/, 'wear ' + PLU(n)).replace(/very good scarf/, 'very good ' + n.en).replace(/tied the way you tie it/, 'worn the way you wear it').replace(/\b(your|nice) scarf\b/gi, (m, a) => a + ' ' + up(a, n.en)); if (me) t = t.replace(/\b(my) scarf\b/gi, (m, a) => a + ' ' + up(a, n.en));
  }
  if (tc !== CO && !COAT.test(t)) t = t.replace(/\b(Your|Mind Your) Coat\b/g, (m, a) => a + ' ' + tc.en.split(' ').map(q => q[0].toUpperCase() + q.slice(1)).join(' ')).replace(me ? /\b(your|my)( big)? coat\b/gi : /\b(your)( big)? coat\b/gi, (m, a) => a + ' ' + up(a, tc.en));
  return COAT.test(t) ? t : t.replace(/\bSame coat, under/, 'Same ' + tc.en + ', under').replace(/\bnavy coat\b/gi, m => caps(m, (tc.plain ? '' : hue(Y().cols(l, 'top', l.top)[0]) + ' ') + tc.en));
};
const DET = { l: ['l’', 'le ', 'la '], une: ['un ', 'un ', 'une '], ton: ['ton ', 'ton ', 'ta '], mon: ['mon ', 'mon ', 'ma '], son: ['son ', 'son ', 'sa '], votre: ['votre ', 'votre ', 'votre '], cette: ['cet ', 'ce ', 'cette '], belle: ['bel ', 'beau ', 'belle '], jolie: ['joli ', 'joli ', 'jolie '], même: ['même ', 'même ', 'même '], d: ['d’', 'de ', 'de '], àl: ['à l’', 'au ', 'à la '], del: ['de l’', 'du ', 'de la '] }, det = (d, n) => { const k = d.toLowerCase().replace(/[’ ]/g, ''), r = DET[k]; return !r ? d : vow(n.fr) && !(n.f && !['l', 'ton', 'mon', 'son', 'd', 'àl', 'del', 'même'].includes(k)) ? r[0] : n.f ? r[2] : r[1]; };
const FABOUT = /avec l’écharpe|tricoté une écharpe|déjà une écharpe|écharpe à moi|par l’écharpe|L’écharpe, c’est bon|à l’écharpe|a l’écharpe et tout|sur l’écharpe|avec une écharpe\.|^Il avait une écharpe|toujours l’écharpe|couleur, l’écharpe|rapporté une écharpe|portent pas d’écharpe|Même l’écharpe|es l’écharpe|conserver\s: l’écharpe|arrange son écharpe|une écharpe sur toutes|pour l’écharpe|avez l’écharpe|retrouvé l’écharpe/i;
// il and elle, le and la, and whatever's hanging off the end of it
const HE = [[/ été pliée/, ' été plié'], [/ accrochée /, ' accroché '], [/trouvée où/, 'trouvé où'], [/Elle pend/, 'Il pend'], [/Je vous la garde/, 'Je vous le garde'], [/une autre dessous/, 'un autre dessous'], [/Elle est de quelle/g, 'Il est de quelle'], [/C’est celle-là\. On nous la/, 'C’est celui-là. On nous le'], [/est bien faite/, 'est bien fait'], [/Celle du T/, 'Celui du T'], [/Tu la portes/, 'Tu le portes']];
const SHE = [[/est accroché\./, 'est accrochée.'], [/est prêt à être retiré\. Vous/, 'est prête à être retirée. Vous'], [/Il a l’air bien fatigué, votre/, 'Elle a l’air bien fatiguée, votre'], [/pris soin\. Il est/, 'pris soin. Elle est'], [/viens le chercher/, 'viens la chercher'], [/Un peu plus vieux/, 'Un peu plus vieille']];
const FR = (t, l, me) => {
  if (KEPT.test(t)) return t; const { n, c } = thing(l), cw = n.f ? fem(c) : c, nc = n.fr + (c ? ' ' + cw : ''), tc = topN(l), t0 = t;
  t = t.replace(/(à l’|de l’)?(l’|une |ton |votre |mon |son |cette )?((?:petite |vieille )*)écharpe jaune(?!s)/gi, (m, p, d, x) => { let a = ''; if (p) a = det(p, n); else if (d) a = det(d, n); return caps(m, a + (n.f ? x : x.replace('petite', 'petit').replace('vieille', 'vieux')) + nc); }).replace(/(ton |votre )écharpe est jaune/gi, (m, d) => caps(m, det(d, n) + n.fr + ' est ' + (cw || 'là')));
  if (n !== SC) {
    if (/même manteau, sous/i.test(t)) t = n === tc ? t.replace(/ Même écharpe\./, '') : t.replace(/Même écharpe/, 'Même ' + n.fr); if (FABOUT.test(t)) t = t.replace(/(?<![a-zà-ÿ])(à l’|de l’|l’|une |son |d’)écharpe(?!s)/gi, (m, d) => caps(m, det(d, n) + n.fr));
    t = t.replace(/C’est une de mes écharpes, ça\./, 'Ça, c’est de moi.').replace(/nouée comme tu la noues/, n.f ? 'mise comme tu la mets' : 'mis comme tu le mets').replace(/une très belle écharpe/i, 'un' + (n.f ? 'e' : '') + ' très ' + det('belle', n) + n.fr).replace(/(?<![a-zà-ÿ])(ton|votre|jolie|belle) écharpe(?!s)/gi, (m, d) => caps(m, det(d, n) + n.fr)); if (me) t = t.replace(/(?<![a-zà-ÿ])(mon) écharpe(?!s)/gi, (m, d) => caps(m, det(d, n) + n.fr)); if (!n.f && t !== t0) for (const [a, b] of HE) t = t.replace(a, b);
  }
  if (tc !== CO && !COAT.test(t)) { const t1 = t; t = t.replace(me ? /(?<![a-zà-ÿ])(ton|mon|votre)( gros| grand)? manteau(?!x)/gi : /(?<![a-zà-ÿ])(ton|votre)( gros| grand)? manteau(?!x)/gi, (m, d) => caps(m, det(d, tc) + tc.fr)).replace(/Même manteau, sous/, 'Même ' + tc.fr + ', sous'); if (tc.f && t !== t1) for (const [a, b] of SHE) t = t.replace(a, b); }
  return COAT.test(t) ? t : t.replace(/manteau (?:bleu )?marine/gi, m => { const q = hue(Y().cols(l, 'top', l.top)[0]); return tc === CO && q === 'bleu marine' ? m : caps(m, tc.fr + (tc.plain ? '' : ' ' + (tc.f ? fem(q) : q))); });
};
// who: whoever's saying it. “My coat” is only yours if it's you
const PRE = FRL ? /écharpe|manteau/i : /scar(f|ves)|coat/i, YOUR = /^(YOU|TOI)$/, X = MIR.words = (t, l, who) => { if (typeof t !== 'string' || !PRE.test(t) || !Y() || !Y().worn || !RH.S) return t; try { l ||= Y().worn(); const me = YOUR.test(who || '') || /^(YOU|TOI): /.test(t); return FRL ? FR(t, l, me) : EN(t, l, me); } catch (e) { return t; } };
const ANS = /colour’s the scarf|quelle couleur, l’écharpe/i, ans = (q, l) => { if (!ANS.test(q)) return l; const w = Y().worn(), { n, c } = thing(w), d = FRL && n.f ? fem(c) : c; return l.map(a => /^(Yellow|Jaune)$/.test(a) ? c ? d[0].toUpperCase() + d.slice(1) : 'I’d have to look' : a); };
const say0 = ui.say, ask0 = ui.ask, to0 = MIR.plain = ui.toast, ca0 = ui.card, ph0 = ui.photo; ui.say = (w, t, ...r) => say0(X(w), X(t, null, w), ...r); ui.ask = (w, t, l, ...r) => ask0(X(w), X(t, null, w), Array.isArray(l) ? ans(t, l).map(q => X(q, null, 'YOU')) : l, ...r); ui.toast = (t, ...r) => to0(X(t), ...r); ui.card = (h, p, ...r) => ca0(X(h), X(p), ...r); ui.photo = (u, c) => ph0(u, c && { ...c, t: X(c.t), d: X(c.d) });
if (RH.pol && RH.pol.say) { const p0 = RH.pol.say; RH.pol.say = (t, ...r) => p0(X(t), ...r); }
// and whatever's written on a phone, or on 5chan
MIR.read = (r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (!n.yo && PRE.test(n.data)) { n.yo = 1; const t = X(n.data, null, n.parentNode.closest('.me, .rp2, .opt') ? 'YOU' : ''); if (t !== n.data) n.data = t; } };
// who they think they're after
MIR.old = (w, l) => { const s = ['neck', 'hat', 'top'].find(k => (k === 'top' || w[k] !== 'none' && !(k === 'hat' && QUIET.test(w[k])) && (N[k][w[k]] || k === 'neck')) && JSON.stringify([w[k], w[k + 'C']]) !== JSON.stringify([l[k], l[k + 'C']])); if (!s) return 'They’re still looking for the old you. You’re somebody else now.'; const { n, c } = thing(w, s), q = (c ? c + ' ' : '') + n.en; return FRL ? 'Ils cherchent encore ' + det('une', n) + n.fr + (c ? ' ' + (n.f ? fem(c) : c) : '') + '. Ce n’est plus toi.' : 'They’re still looking for ' + an(n, q) + q + '. That’s not you any more.'; };
Object.assign(MIR, { need, names, got, put, pick });
})();

// ================= two shops that can help
(() => {
const { rnd, IN, DAY } = RH, PI = Math.PI, ui = RH.ui, S = () => RH.S, Y = () => RH.you, MIR = RH.mirror, { need, names, got, put, pick } = MIR, fx = (n) => RH.audio.fx(n);

// ---- Short Back. He does one side
IN.add('barber', { n: 'Short Back', map: 'BARBER', kind: 'shop', s: ['And sides', 'He does one side'], at: [63.7, -70.9, PI, 1.9],
  shop: { w: 6.6, c: 0x24404a, c2: 0x8a2f2f, n: ['SHORT BACK', 'AND SIDES'], board: ['CUT', 'SHAVE', 'NO QUESTIONS'], people: 1, sc: 0xf5ecd9, lit: 0xffe4b8 }, label: 'IN TO THE BARBER’S', task: 'Have a sit down. He’ll do the rest.',
  pal: { wc: 0xb8c4b4, wp: 'tile', fc: 0x5a4a44, fp: 'tile', tr: 0x24404a, lc: 0xffe6c0, iron: 0x2a2c34 }, env: { hem: .34, fog: 0x101416, sky: 0xd8dcd0 } }, (k, B, W) => {
  DAY.room(k, -4.2, -3.4, 4.2, 3.4, 0, 3.2, { wall: { dado: 0x24404a }, ceil: { c: 0xb8b0a0, beams: 2, bc: 0x3a2a28 } }); DAY.panel(k, 0, 3, -1.2, 2.6, .4, 0xffe6c0, 1.8, 8); DAY.out(k, 2.6, 3.26, PI, { t: 'NEXT' });
  for (const x of [-2.2, 0, 2.2]) {
    MIR.hang(k, x, 1.02, -3.24, 0, { w: 1.1, h: 1.3, c: 0x24404a, use: 0 }); B.box(x, .84, -3.02, 1.5, .06, .5, 0xf0e8da); B.box(x, .5, -3.1, 1.3, .34, .3, 0x24404a, { pat: 'plank' }); for (let i = 0; i < 4; i++) B.cyl(x - .5 + i * .17, .9, -3.08, .035, .16 + rnd(i + x) * .1, [0x8ad0c8, 0xc0503a, 0xf2c230, 0xf5ecd9][i], { n: 7 }); B.cyl(x + .5, .9, -3.02, .06, .2, 0x9ad0e0, { n: 8 }); B.rod([x + .5, 1, -3.02], [x + .53, 1.24, -3.0], .012, 0x24282c, { n: 4 }); B.solid(x - .75, 0, -3.3, x + .75, .9, -2.78);
    const c = x === 0 ? 0x8a2f2f : 0x6a2a2a; B.cyl(x, 0, -1.7, .32, .06, 0xb8c0c8, { n: 12 }); B.cyl(x, .06, -1.7, .07, .36, 0xb8c0c8, { n: 8 }); B.box(x, .42, -1.7, .62, .14, .6, c); B.box(x, .56, -1.42, .56, .72, .12, c); B.box(x, 1.26, -1.4, .3, .2, .1, c); for (const e of [-1, 1]) { B.box(x + e * .33, .62, -1.72, .07, .06, .5, 0xb8c0c8); B.box(x + e * .33, .46, -1.9, .05, .2, .05, 0xb8c0c8); } B.box(x, .14, -2.22, .44, .04, .22, 0xb8c0c8); B.solid(x - .36, 0, -2.0, x + .36, 1.1, -1.35);
  }
  for (let i = 0; i < 26; i++) B.blob(-1.6 + rnd(i) * 3.4, .015, -1.1 + rnd(i + 40) * 1.5, .1 + rnd(i + 9) * .12, .014, .06 + rnd(i + 3) * .06, [0x2a1c1a, 0x5a3822, 0x9a4420, 0xd4aa62, 0x2f6a4a][i % 5], { e: 1, u: 6, v: 3 }); B.rod([-3.7, .02, -2.2], [-3.95, 1.5, -2.3], .02, 0xa8703f, { n: 5 }); B.box(-3.68, 0, -2.16, .34, .12, .1, 0xd8b878);
  DAY.board(k, ['PRICES', 'WHAT YOU HAD: FREE', 'WHAT YOU WANT: FREE', 'THE OTHER SIDE: ASK'], -4.06, 1.25, .2, 1.9, 1.1, { r: PI / 2, bg: 0x24404a, c: 0xf5ecd9 }); for (let i = 0; i < 3; i++) DAY.chair(k, -3.6, 1.3 + i * .66, PI / 2, { style: 'bent', c: 0x5a3426 });
  k.loot('barbtin', 3.6, .9, -1.2, 'THE SWEEPINGS', 4, '*It’s a jar of hair. It says NIGHT SHIFT on it.|*You didn’t see the buttons till you’d moved the hair.');
  const LN = ['Same as last time?|YOU: I’ve not been before.|That’s what you said last time.', 'Anywhere nice, for your holidays?|YOU: I don’t sleep.|Lovely. Hot, is it?', 'I do one side. The other fellow does the other side.|YOU: What other fellow?|*He looks at the mirror.', 'It grows back wrong, after two. I just take off what isn’t yours.']; let i = Math.floor(Math.random() * 4);
  const cut = async () => { await RH.scene(() => IN.tell(LN[i++ % LN.length], 'LEN')); if (await MIR.go({ slot: 'hair' })) RH.scene(() => IN.tell(pick(['There. You wouldn’t know you.', 'That’s taken years off. I’ll put them with the others.', '*He holds a little mirror up behind you, so you can see the back.|*In the little mirror, it’s the front.']), 'LEN')); };
  k.folk('pell', 'LEN', 1.1, 0, -.75, .3, ['Sit yourself down.'], { talk: cut, label: 'HAVE A TRIM' });
});
DAY.rumour({ l: 'He asked me what I wanted.|What did you say?|I said, somebody else. He said that’s a wash and cut.', not: 'in_barber', near: 1 });

// ---- Back Again. Everything in it's been given away by somebody who was you
IN.add('again', { n: 'Back Again', map: 'CHARITY SHOP', kind: 'shop', s: ['All proceeds go', 'It’ll come back'], at: [52.1, 52.3, -PI / 2, 1.9],
  shop: { w: 6.6, c: 0x5a3a5a, c2: 0x2a6a6a, n: ['BACK AGAIN', 'IN AID OF THE LAST ONE'], board: ['COATS', 'SCARVES', 'ALL YOURS'], people: 1, sc: 0xf5ecd9 }, label: 'IN TO THE CHARITY SHOP', task: 'Try something on. It’s all been worn.',
  pal: { wc: 0xb8a0a8, wp: 'paper', fc: 0x6a4a3a, fp: 'wood', tr: 0x5a3a5a, lc: 0xffe0b8, iron: 0x2a2c34 }, env: { hem: .34, fog: 0x141014, sky: 0xdcd0d4 } }, (k, B, W) => {
  DAY.room(k, -4.6, -3.6, 4.6, 3.6, 0, 3.2, { wall: { dado: 0x5a3a5a }, ceil: { c: 0xc0b0b0, beams: 3, bc: 0x3a2a34 } }); DAY.panel(k, -1.6, 3, 0, 1.4, .5, 0xffe0b8, 1.7, 8); DAY.panel(k, 2.4, 3, -.6, 1.4, .5, 0xffe0b8, 1.4, 7); DAY.out(k, -3, 3.46, PI, { t: 'KEEP THE BAG' });
  const C = [0x27304a, 0x27304a, 0x8a3a3a, 0x3f6a44, 0x27304a, 0xb58a54, 0x5a3560, 0x2a7a7c, 0x27304a, 0xcf9a35];
  const rail = (x, z, r, n, s0) => { const L = n * .09; B.push(x, 0, z, r); for (const e of [-1, 1]) { B.rod([e * L, 0, 0], [e * L, 1.62, 0], .02, 0xb8c0c8, { n: 6 }); B.box(e * L, 0, 0, .05, .04, .5, 0xb8c0c8); } B.rod([-L, 1.6, 0], [L, 1.6, 0], .018, 0xb8c0c8, { n: 6 }); for (let i = 0; i < n - 1; i++) { const X = -L + .16 + i * .165, c = C[(i + s0) % C.length], h = .72 + rnd(i * 7 + s0) * .3; B.box(X, 1.5 - h, 0, .085, h, .4, c); for (const e of [-1, 1]) B.box(X, 1.5 - h * .74, e * .24, .07, h * .62, .1, c); B.rod([X, 1.5, 0], [X, 1.62, 0], .01, 0xd8d0c0, { n: 4 }); if ((i + s0) % 4 === 1) B.box(X, 1.16, .205, .095, .32, .09, 0xf2c230); } B.pop(); const c = Math.abs(Math.cos(r)), q = Math.abs(Math.sin(r)); B.solid(x - L * c - .28 * q, 0, z - L * q - .28 * c, x + L * c + .28 * q, 1.5, z + L * q + .28 * c); };
  rail(-1.9, -2.9, 0, 15, 0); rail(1.4, 1, PI / 2, 11, 3); rail(-1.7, -.2, 0, 10, 6);
  B.box(3.1, 0, -2.0, 1.9, .95, .6, 0x5a3a5a, { pat: 'plank', top: 0xd8c0a8, solid: 1 }); B.box(3.7, .95, -2.0, .36, .24, .3, 0x2a2c34); B.cyl(2.5, .95, -1.95, .07, .16, 0x8ad0c8, { n: 9 });
  MIR.hang(k, 4.44, .3, 1.7, -PI / 2, { w: .8, h: 1.7, c: 0x5a3a5a, fy: 0, slot: 'top' });
  for (const y of [.22, .72]) { B.box(-4.32, y, -.9, .42, .05, 2, 0x8a5434, { pat: 'plank' }); for (let i = 0; i < 5; i++) for (const e of [0, .13]) B.box(-4.3, y + .05, -1.66 + i * .36 + e, .28, .1, .1, [0x5a3a24, 0xf0e8da, 0x8a2f2f, 0x1c1a22, 0x3f6a44][(i + (y > .5 ? 2 : 0)) % 5]); } B.solid(-4.6, 0, -1.95, -4.1, .95, .15);
  DAY.board(k, ['PLEASE DON’T LEAVE', 'BAGS OUTSIDE', 'THEY FOLLOW YOU HOME'], .2, 1.55, 3.48, 2.2, .8, { r: PI, bg: 0xf0e8da, c: 0x2a2024 });
  const ask = () => RH.scene(async () => {
    const l = MIR.finds.filter(q => !q.h && need(q)), i = await ui.ask('PAM', pick(['It’s all been worn, dear. Mostly by you.', 'We had one of these in yesterday. Same person.', 'Everything’s three buttons. I don’t make the rules. I do, but I don’t.']), ['SOMEBODY ELSE’S OUTFIT (3)', l.length ? 'WHAT’S OUT THE BACK? (9)' : 'ANYTHING OUT THE BACK?', 'JUST LOOKING']);
    if (i === 0) { if ((S().btn || 0) < 3) return IN.tell('Come back when you’ve got three, dear. It’ll still be here. It always is.', 'PAM'); RH.coins(-3); const n = Y().random(), o = Y().get(); for (const s of ['top', 'legs', 'shoes', 'neck', 'hat', 'bag']) { o[s] = n[s]; delete o[s + 'C']; if (n[s + 'C']) o[s + 'C'] = n[s + 'C']; } put(o); return IN.tell(pick(['Oh, it’s you. It’s ever so you.', 'You looked nice in that last time, too.', '*There’s a bus ticket in the pocket. It’s for tonight.']), 'PAM'); }
    if (i === 1) { if (!l.length) return IN.tell('There’s only the back, out the back.', 'PAM'); if ((S().btn || 0) < 9) return IN.tell('That’s nine, dear. They’re the good ones. They were found.', 'PAM'); RH.coins(-9); const q = pick(l); await IN.tell('Somebody handed this in. They said you’d be along.', 'PAM'); await IN.tell(q.t); got(q); }
  });
  k.folk('marg', 'PAM', 3.1, 0, -2.75, 0, ['Mind the step.'], { talk: ask, label: 'ASK PAM' });
});
DAY.rumour({ l: 'I gave my coat to that charity shop.|And?|It was on somebody. It waved.', not: 'in_again', near: 1 });
})();
