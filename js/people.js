// Jointed figures built from rounded blobs, and the hand-written motion that moves them.
(() => {
const T = THREE, { lerp, damp, clamp } = RH, PI = Math.PI;
const part = (fn) => { const B = new RH.Builder(); fn(B); return B.tris.length ? B.one() : new T.Object3D(); };
const node = (par, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };

RH.person = (o) => {
  const d = Object.assign({ leg: .25, tor: .44, arm: .22, wide: .4, headS: .5, skin: 0xd9a887, hair: 0x2a1c18, top: 0x3a4a5a, legs: 0x20283a, shoe: 0x14141a, sleeve: null, s: 1 }, o);
  const root = new T.Group(), body = node(root, 0, 0, 0), J = { root, body }, sl = d.sleeve ?? d.top, W = d.wide;
  J.hips = node(body, 0, d.leg * 2 + .04, 0); J.chest = node(J.hips, 0, 0, 0); J.head = node(J.chest, 0, d.tor + .03, 0);
  J.chest.add(part(B => {
    if (d.coat) { B.blob(0, d.tor * .5, 0, W * 1.08, d.tor * 1.12, W * .8, d.top, { e: .5, pinch: .12 }); B.cyl(0, -d.leg * d.coat, 0, W * .66, d.leg * d.coat + .08, d.top, { n: 10, taper: .8, open: 1 }); B.box(0, d.tor * .2, W * .4, .03, d.tor * .75, .03, 0x0a0a0e); if (d.shirt) { B.box(0, d.tor * .62, W * .385, .16, d.tor * .36, .04, d.shirt); B.box(0, d.tor * .5, W * .41, .05, d.tor * .44, .03, d.tie ?? 0x1a1a22); } }
    else { B.blob(0, d.tor * .5, 0, W, d.tor * 1.1, W * .72, d.top, { e: .55, pinch: .14 }); if (d.shirt) B.box(0, d.tor * .5, W * .35, .14, d.tor * .55, .03, d.shirt); }
    if (d.stripe) B.blob(0, d.tor * .56, 0, W * 1.02, .07, W * .75, d.stripe, { e: .55, emi: d.stripeE || 0 });
    if (d.pocket) B.blob(0, d.tor * .24, W * .3, W * .56, .15, .1, d.pocket, { e: .4 });
    if (d.hood) B.blob(0, d.tor * .96, -W * .2, W * .8, .2, W * .62, d.top, { e: .7 });
    if (d.apron) B.box(0, -.14, W * .37, W * .72, d.tor * .95, .04, d.apron);
    if (d.belt) B.blob(0, .04, 0, W * 1.02, .08, W * .78, d.belt, { e: .5 });
    if (d.extra) d.extra(B, d);
  }));
  const h = d.headS;
  J.head.add(part(B => {
    if (d.head) return d.head(B, d);
    B.blob(0, h * .46, 0, h * .94, h * .92, h * .86, d.skin, { e: .72 });
    const ey = h * .43, ez = h * .425, ex = h * .19; if (!d.noface) { for (const s of [-1, 1]) { B.box(s * ex, ey - .045, ez, .05, .085, .03, d.eye ?? 0x15121a); B.box(s * ex + .008, ey + .01, ez + .012, .018, .022, .015, 0xffffff, { emi: .3 }); B.box(s * ex, ey + .07, ez, .075, .018, .03, d.brow ?? d.hair); } B.box(0, h * .235, ez - .01, .07, .016, .03, 0x6a3a34); if (d.nose !== 0) B.box(0, h * .33, ez + .02, .045, .05, .05, d.skin); }
    if (d.glasses) for (const s of [-1, 1]) { B.box(s * ex, ey - .06, ez + .025, .125, .115, .015, d.glasses, { emi: d.glassE || 0 }); B.box(0, ey, ez + .03, .1, .018, .015, 0x111116); }
    if (d.beard) { B.blob(0, h * .17, h * .2, h * .8, h * .4, h * .56, d.beard, { e: .6 }); B.box(0, h * .27, ez + .012, .17, .035, .04, d.beard); } if (d.tache) B.box(0, h * .275, ez + .02, .19, .05, .05, d.tache);
    const H = d.hair;
    if (d.do === 'short') { B.blob(0, h * .72, -h * .06, h * 1.02, h * .56, h * .92, H, { e: .62 }); B.box(-h * .08, h * .72, h * .38, h * .62, h * .16, .09, H); }
    if (d.do === 'bob') { B.blob(0, h * .6, -h * .1, h * 1.12, h * .86, h * .86, H, { e: .55 }); B.box(0, h * .74, h * .39, h * .82, h * .17, .08, H); for (const s of [-1, 1]) B.blob(s * h * .5, h * .4, h * .06, h * .2, h * .62, h * .5, H, { e: .5 }); }
    if (d.do === 'bun') { B.blob(0, h * .7, -h * .08, h * 1.02, h * .6, h * .92, H, { e: .7 }); B.blob(0, h * 1.08, -h * .16, h * .42, h * .36, h * .42, H, { e: .9 }); }
    if (d.wrap) { B.blob(0, h * .82, -h * .06, h * 1.12, h * .56, h * 1.04, d.wrap, { e: .75 }); B.blob(h * .1, h * 1.12, h * .1, h * .5, h * .3, h * .4, d.wrap, { e: .8 }); B.blob(0, h * .66, 0, h * 1.03, h * .1, h * .98, 0xe0a83a, { e: .7 }); }
    if (d.cap) { B.blob(0, h * .84, -h * .02, h * 1.06, h * .42, h * 1.02, d.cap, { e: .55 }); B.box(0, h * .68, h * .52, h * .74, .035, h * .34, d.capB ?? 0x101018); if (d.badge) B.box(0, h * .8, h * .5, .1, .07, .03, d.badge, { emi: .4 }); }
    if (d.hard) { B.blob(0, h * .82, -h * .02, h * 1.12, h * .56, h * 1.12, d.hard, { e: .8 }); B.cyl(0, h * .66, 0, h * .64, .035, d.hard, { n: 12 }); B.box(0, h * .84, h * .54, .13, .11, .06, 0xfff2c0, { emi: 2.6 }); }
    if (d.phones) { for (const s of [-1, 1]) B.blob(s * h * .54, h * .42, 0, .1, .19, .19, d.phones, { e: .6 }); B.push(0, h * .42, 0); for (let i = 0; i < 8; i++) { const a = PI * i / 8, b = PI * (i + 1) / 8, r = h * .58; B.rod([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(b) * r, Math.sin(b) * r, 0], .025, d.phones); } B.pop(); }
    if (d.up) { // hood up, with a face-shaped opening and a fringe
      B.blob(0, h * .53, -h * .13, h * 1.2, h * 1.16, h * .98, d.top, { e: .7 }); B.blob(0, h * .97, h * .08, h * .98, h * .2, h * .74, d.top, { e: .6 }); for (const s of [-1, 1]) B.blob(s * h * .52, h * .46, h * .1, h * .17, h * .9, h * .66, d.top, { e: .55 }); B.box(-h * .05, h * .68, h * .4, h * .66, h * .16, .07, d.hair); B.box(h * .22, h * .6, h * .41, h * .2, h * .14, .06, d.hair); }
  }));
  if (d.ears) J.ears = [-1, 1].map(s => { const a = node(J.head, s * h * .24, h * 1.0, -h * .1), e1 = part(B => { B.blob(0, .13, 0, .15, .3, .1, d.top, { e: .6 }); B.box(0, .02, .046, .07, .22, .02, 0xc08a86); }), b = node(a, 0, .24, 0), e2 = part(B => { B.blob(0, .13, 0, .14, .32, .09, d.top, { e: .65 }); B.box(0, 0, .04, .06, .2, .02, 0xc08a86); }); a.add(e1); b.add(e2); a.rotation.z = -s * .22; return { a, b, s, x: 0, v: 0 }; });
  const limb = (x, y, l1, l2, r1, r2, c1, c2, end) => { const a = node(J.chest === J.hips ? J.chest : (end === 'foot' ? J.hips : J.chest), x, y, 0); a.add(part(B => B.blob(0, -l1 * .5, 0, r1, l1 * 1.25, r1, c1, { e: .6, u: 8, v: 6 }))); const b = node(a, 0, -l1, 0); b.add(part(B => { B.blob(0, -l2 * .45, 0, r2, l2 * 1.2, r2, c2, { e: .6, u: 8, v: 6 }); if (end === 'foot') B.blob(0, -l2 + .01, .05, r2 * 1.1, .11, r2 * 1.9, d.shoe, { e: .45, u: 8, v: 6 }); else B.blob(0, -l2 * .98, 0, r2 * .95, r2 * .95, r2 * .95, d.glove ?? d.skin, { e: .9, u: 8, v: 6 }); })); return [a, b]; };
  [J.aL, J.fL] = limb(-W * .52, d.tor * .86, d.arm, d.arm, .135, .125, sl, sl, 'hand'); [J.aR, J.fR] = limb(W * .52, d.tor * .86, d.arm, d.arm, .135, .125, sl, sl, 'hand');
  [J.lL, J.sL] = limb(-W * .25, 0, d.leg, d.leg, .17, .15, d.legs, d.legs, 'foot'); [J.lR, J.sR] = limb(W * .25, 0, d.leg, d.leg, .17, .15, d.legs, d.legs, 'foot');
  J.hipY = d.leg * 2 + .04; J.ph = Math.random() * 9; J.d = d; root.scale.setScalar(d.s); J.q = {}; return J;
};

// ease every joint toward a target pose; st: {k: 'idle' | 'run' | 'hop' | 'zip' | 'sit' | 'talk' | 'reach' | 'work' | 'watch' | 'bound', v: speed 0..1}
const JOINTS = ['chest', 'head', 'aL', 'aR', 'fL', 'fR', 'lL', 'lR', 'sL', 'sR'];
RH.pose = (J, st, t, dt) => {
  const p = {}, z = (n, x = 0, y = 0, zz = 0) => p[n] = [x, y, zz]; let hy = 0, rate = 14, bx = 0, T_ = t + J.ph; const br = Math.sin(T_ * 1.9);
  z('chest', .02 + br * .015); z('head', -.02 + br * .02, Math.sin(T_ * .43) * .16); z('aL', .06, 0, -.16); z('aR', .06, 0, .16); z('fL', -.18); z('fR', -.18); z('lL'); z('lR'); z('sL'); z('sR'); hy = br * .006;
  if (st.k === 'run') { const w = J.run = (J.run || 0) + dt * (6 + 7.4 * st.v), s = Math.sin(w), c = Math.cos(w), a = .5 + .55 * st.v; p.lL = [-s * a, 0, 0]; p.lR = [s * a, 0, 0]; p.sL = [Math.max(0, c) * a * 1.5 + .1, 0, 0]; p.sR = [Math.max(0, -c) * a * 1.5 + .1, 0, 0]; p.aL = [s * a * .9, 0, -.2]; p.aR = [-s * a * .9, 0, .2]; p.fL = [-.5 - .5 * st.v, 0, 0]; p.fR = p.fL; p.chest = [.1 + .22 * st.v, s * .14, 0]; p.head = [-.1 - .1 * st.v, -s * .1, 0]; hy = Math.abs(c) * .07 * a - .02; rate = 30; }
  if (st.k === 'hop') { p.lL = [-1.5, 0, 0]; p.lR = [-1.2, 0, 0]; p.sL = [1.9, 0, 0]; p.sR = [1.7, 0, 0]; p.aL = [-.9, 0, -.5]; p.aR = [-.9, 0, .5]; p.chest = [.5, 0, 0]; p.head = [.2, 0, 0]; rate = 26; }
  if (st.k === 'fall') { p.lL = [-.7, 0, -.1]; p.lR = [.2, 0, .1]; p.sL = [.8, 0, 0]; p.sR = [.5, 0, 0]; p.aL = [-.4, 0, -1.7 + .15 * Math.sin(t * 17)]; p.aR = [-.4, 0, 1.7 - .15 * Math.sin(t * 17)]; p.chest = [.12, 0, 0]; }
  if (st.k === 'zip') { p.aR = [-3.0, 0, .1]; p.fR = [-.1, 0, 0]; p.aL = [.5, 0, -.5]; p.lL = [.5, 0, 0]; p.lR = [.15, 0, 0]; p.sL = [.9, 0, 0]; p.sR = [.6, 0, 0]; p.chest = [.2, 0, 0]; p.head = [-.35, 0, 0]; rate = 24; }
  if (st.k === 'throw') { p.aR = [-1.7, 0, .1]; p.fR = [-.1, 0, 0]; p.chest = [.1, .3, 0]; rate = 34; }
  if (st.k === 'sit' || st.k === 'type' || st.k === 'work') { hy = -J.hipY + .5 / J.d.s * (st.h ?? 1); p.lL = [-1.5, 0, -.08]; p.lR = [-1.5, 0, .08]; p.sL = [1.5, 0, 0]; p.sR = [1.5, 0, 0]; }
  if (st.k === 'type') { p.aL = [-.95, 0, -.05]; p.aR = [-.95, 0, .05]; p.fL = [-.55 + .1 * Math.sin(t * 19), 0, 0]; p.fR = [-.55 + .1 * Math.sin(t * 23), 0, 0]; p.head = [.12, 0, 0]; }
  if (st.k === 'work') { const c = Math.sin(t * 1.35 + (st.o || 0)); p.aL = [-1.25 + .45 * c, 0, -.1]; p.aR = [-1.25 - .45 * c, 0, .1]; p.fL = [-.5, 0, 0]; p.fR = [-.5, 0, 0]; p.chest = [.12, .14 * c, 0]; p.head = [.05, -.1 * c, 0]; }
  if (st.k === 'talk') { p.aR = [-.7 + .35 * Math.sin(t * 3.1), 0, .25]; p.fR = [-.9 + .3 * Math.sin(t * 4.3), 0, 0]; p.head = [.05 * Math.sin(t * 5), .08 * Math.sin(t * 1.7), .04 * Math.sin(t * 2.3)]; }
  if (st.k === 'use') { p.aR = [-1.4, 0, 0]; p.fR = [-.3, 0, 0]; p.chest = [.18, 0, 0]; }
  if (st.k === 'watch') { p.aL = [0, 0, -.07]; p.aR = [0, 0, .07]; p.fL = [0, 0, 0]; p.fR = [0, 0, 0]; p.head = [.1, 0, .06 * Math.sin(t * .7)]; if (st.v > .02) { const w = J.run = (J.run || 0) + dt * 5 * st.v, s = Math.sin(w); p.lL = [-s * .4, 0, 0]; p.lR = [s * .4, 0, 0]; p.chest = [.05, s * .05, s * .05]; } if (st.reach) { p.aL = [-1.5 * st.reach, 0, .15]; p.aR = [-1.5 * st.reach, 0, -.15]; p.chest = [.3 * st.reach, 0, 0]; } }
  if (st.k === 'bound') { const w = Math.sin(t * 24); p.aL = [.1, 0, .12]; p.aR = [.1, 0, -.12]; p.fL = [-.3, 0, .5]; p.fR = [-.3, 0, -.5]; p.chest = [.1 + .06 * w, .1 * w, .09 * w]; p.head = [.1, -.2 * w, 0]; }
  if (st.k === 'sleep') { hy = -.0; p.head = [.35, 0, .2]; }
  if (st.look !== undefined && st.k !== 'run') p.head[1] = clamp(st.look, -1.1, 1.1);
  const k = 1 - Math.exp(-rate * dt);
  for (const n of JOINTS) { const r = J[n].rotation, q = p[n]; r.x = lerp(r.x, q[0], k); r.y = lerp(r.y, q[1], k); r.z = lerp(r.z, q[2], k); }
  J.hips.position.y = lerp(J.hips.position.y, J.hipY + hy, st.k === 'run' ? .6 : k); if (st.flip !== undefined) { J.body.rotation.x = st.flip * PI * 2; J.body.position.y = Math.sin(st.flip * PI) * .1 + (1 - Math.cos(st.flip * PI * 2)) * .36; J.body.position.z = -Math.sin(st.flip * PI * 2) * .5; } else { J.body.rotation.x = damp(J.body.rotation.x % (PI * 2) > PI ? J.body.rotation.x - PI * 2 : J.body.rotation.x, 0, 18, dt); J.body.position.y = damp(J.body.position.y, 0, 18, dt); J.body.position.z = damp(J.body.position.z, 0, 18, dt); }
  if (J.ears) { const drive = (st.vy || 0) * .10 + (st.v || 0) * .55; for (const e of J.ears) { const target = -clamp(drive, -.9, 1.3) - .12 + .05 * Math.sin(t * 1.3 + e.s); e.v += ((target - e.x) * 130 - e.v * 9) * dt; e.x += e.v * dt; e.a.rotation.x = e.x * .6; e.b.rotation.x = e.x * .9 + (e.s > 0 && !(st.v > .1) ? .5 : 0); } }
};

// ---- the cast
const C = RH.cast = {
  you: () => RH.person({ skin: 0xe0b08e, hair: 0x2b1b16, top: 0xd8cfbf, legs: 0x26304a, shoe: 0x8a8078, up: 1, ears: 1, pocket: 0xbdb3a2, extra: (B, d) => { B.push(d.wide * .5, .06, .02, 0, 1, 0, PI / 2); B.cyl(0, -.07, 0, .1, .14, 0xe01c14, { n: 10, emi: .35 }); B.cyl(0, -.09, 0, .125, .03, 0x3a2a20, { n: 10 }); B.cyl(0, .07, 0, .125, .03, 0x3a2a20, { n: 10 }); B.pop(); } }),
  dana: () => RH.person({ skin: 0xa86f4c, hair: 0x17121a, do: 'bob', top: 0xc98a1e, legs: 0x2a2a33, shoe: 0x6a2c22, phones: 0x2a3440, shirt: 0xe8e0d0, s: 1.02 }),
  okafor: () => RH.person({ skin: 0x6a4230, hair: 0x9a958c, wrap: 0x6a2c86, top: 0x2f6a5c, legs: 0x3a2a40, shoe: 0x20181c, apron: 0xb8a888, wide: .46, s: 1.0 }),
  teddy: () => RH.person({ skin: 0xd8a080, hair: 0x7a4a24, do: 'short', tache: 0x7a4a24, top: 0xa89a7a, stripe: 0x6a4a2a, legs: 0x3a3430, phones: 0x15161c, wide: .5, s: 1.08 }),
  ines: () => RH.person({ skin: 0x8a5a3e, hair: 0x1a1418, do: 'bun', top: 0x1f3a5a, stripe: 0xd8a030, stripeE: .15, legs: 0x182236, cap: 0x1f3a5a, badge: 0xffc850, belt: 0x2a1a12, s: 1.05 }),
  gil: () => RH.person({ skin: 0xd0a07c, hair: 0xb8b0a4, do: 'short', beard: 0xb8b0a4, top: 0x3f7a44, sleeve: 0x3f7a44, legs: 0x3f7a44, shoe: 0x2d5a34, glove: 0x2d5a34, belt: 0xc8b060, wide: .54, s: 1.1, extra: (B, d) => { B.blob(0, d.tor * .42, d.wide * .22, d.wide * .7, d.tor * .9, .22, 0xc9c48a, { e: .6 }); let p = [0, .1, -.16]; for (let i = 1; i <= 7; i++) { const q = [Math.sin(i * .5) * .1, .1 - Math.min(i, 4) * .09, -.16 - i * .13]; B.rod(p, q, .15 - i * .018, 0x3f7a44); p = q; } } }),
  dad: () => RH.person({ skin: 0xc89878, hair: 0x8a8680, do: 'short', beard: 0x8a8680, hard: 0xe8b830, top: 0x33506a, stripe: 0xf0e060, stripeE: .5, legs: 0x2a3040, belt: 0x5a3a20, wide: .48, s: 1.14 }),
  pell: () => RH.person({ skin: 0xd8b8a0, hair: 0x9a9690, do: 'short', tache: 0x8a8680, glasses: 0xc8d8e0, glassE: .25, coat: .9, top: 0x5a5a66, shirt: 0xe8e4d8, tie: 0xb0281e, legs: 0x3a3a44, wide: .36, s: 1.12 }),
  marg: () => RH.person({ skin: 0xe0b498, hair: 0xd8d4cc, do: 'bun', glasses: 0xd8e0e8, top: 0x7a3a5a, shirt: 0xf0e8d8, legs: 0x3a2a40, belt: 0xd8b060, wide: .43, s: 1.0 }),
  op: (i) => RH.person({ skin: [0xc89878, 0x7a4a34, 0xe0b090, 0x9a6a4a][i % 4], hair: [0x9a9690, 0x3a2a22, 0xb8b0a8, 0x5a4a40][(i * 7) % 4], do: ['short', 'bob', 'bun', 'short'][i % 4], beard: i % 4 === 3 ? 0x8a8680 : 0, top: [0x33506a, 0x4a4a52, 0x5a3a3a, 0x3a5a4a][(i * 3) % 4], stripe: 0xf0e060, stripeE: .4, legs: 0x2a3040, s: 1.08 }),
  watcher: () => RH.person({ leg: .5, tor: .66, arm: .46, wide: .46, headS: .46, coat: 1.65, top: 0x1b1e2a, legs: 0x12141c, shoe: 0x0a0a0e, glove: 0xd8d0c0, shirt: 0xcfc8ba, tie: 0x0a0a0e, s: 1.06, head: (B, d) => { const h = d.headS; B.blob(0, h * .45, 0, h * .78, h * .96, h * .74, 0xe6dfcf, { e: .5, emi: .16 }); for (let i = 0; i < 6; i++) B.box((i % 2) * .02, h * (.72 - i * .1), h * .37, h * (.5 - (i % 3) * .08), .016, .02, 0x4a463e); B.cyl(0, h * .78, 0, h * .84, .05, 0x12141c, { n: 14 }); B.cyl(0, h * .8, 0, h * .46, h * .5, 0x161924, { n: 12, taper: .86 }); B.cyl(0, h * .83, 0, h * .475, .07, 0x3a1414, { n: 12, open: 1 }); } }),
  dummy: () => RH.person({ leg: .42, tor: .56, arm: .36, wide: .38, headS: .36, top: 0xcfc4b4, skin: 0xe8dccb, legs: 0xcfc4b4, shoe: 0xb8ad9c, glove: 0xe8dccb, noface: 1, stripe: 0xd05a8a, s: 1.05 }),
  anchor: () => RH.person({ leg: .4, tor: .62, arm: .42, wide: .62, headS: .9, top: 0x2b3a78, shirt: 0xe8e4d8, tie: 0xffc030, legs: 0x1c2650, shoe: 0x0a0a0e, glove: 0xe8d0b8, s: 1.55, head: (B, d) => { const h = .74; B.box(0, .02, 0, 1.0, h, .66, 0x4a3a30, { pat: 'plank' }); B.box(-.1, .1, .335, .7, h * .76, .03, 0x0a0c10); B.box(.39, .16, .34, .12, .12, .05, 0xb8a888); B.box(.39, .4, .34, .12, .12, .05, 0xb8a888); B.rod([0, h, 0], [-.4, h + .55, 0], .02, 0xa0a8b0); B.rod([0, h, 0], [.4, h + .55, 0], .02, 0xa0a8b0); } }),
  larry: () => RH.person({ leg: .3, tor: .7, arm: .3, wide: .86, headS: .8, top: 0xd0562a, sleeve: 0x4a9a4c, legs: 0x4a9a4c, shoe: 0x3a7a3e, glove: 0x4a9a4c, stripe: 0xf0c040, s: 1.6, extra: (B, d) => { for (let i = 0; i < 9; i++) B.blob(Math.sin(i * 2.1) * .3, .12 + (i * .37 % 1) * .5, .27, .12, .12, .1, i % 2 ? 0xf0c040 : 0x40b0a0, { e: .9 }); let p = [0, .05, -.3]; for (let i = 1; i <= 8; i++) { const q = [Math.sin(i * .55) * .16, .05 - Math.min(i, 4) * .1, -.3 - i * .17]; B.rod(p, q, .26 - i * .028, 0x4a9a4c); p = q; } }, head: (B) => { B.blob(0, .3, .04, .84, .62, .74, 0x4a9a4c, { e: .6 }); B.blob(0, .18, .42, .6, .32, .62, 0x57ab58, { e: .55 }); B.box(0, .1, .6, .5, .02, .3, 0x1a2a1a); for (const s of [-1, 1]) { B.blob(s * .25, .5, .28, .3, .22, .16, 0x0a0a10, { e: .4 }); B.box(s * .25 - .05, .52, .37, .08, .04, .02, 0xffffff, { emi: 1 }); } B.box(0, .5, .34, .2, .04, .04, 0x0a0a10); for (let i = 0; i < 5; i++) B.blob(0, .62 - i * .07, -.1 - i * .09, .07, .2, .15, 0xf0c040, { e: .7 }); } })
};
C.pigeon = (c = 0x6a7080) => { const g = new T.Group(); g.add(part(B => { B.blob(0, .1, 0, .15, .16, .26, c, { e: .8, u: 8, v: 6 }); B.box(0, .09, -.17, .09, .03, .14, 0x3a3f4a); })); const h = node(g, 0, .2, .09); h.add(part(B => { B.blob(0, .03, 0, .09, .11, .1, 0x4a6a62, { e: .9, u: 8, v: 6 }); B.box(0, .02, .065, .02, .02, .04, 0xd0a040); B.box(0, .045, .02, .096, .02, .02, 0xff7030, { emi: .6 }); })); return { root: g, head: h, ph: Math.random() * 9 }; };
C.rabbit = () => { const g = new T.Group(), W = 0xf0ece4; g.add(part(B => { B.blob(0, .17, -.03, .24, .28, .36, W, { e: .85, u: 10, v: 7, emi: .22 }); B.blob(0, .15, -.22, .1, .1, .1, W, { e: 1, emi: .3 }); B.blob(.07, .04, .12, .07, .07, .14, W, { e: .8, emi: .2 }); B.blob(-.07, .04, .12, .07, .07, .14, W, { e: .8, emi: .2 }); })); const h = node(g, 0, .3, .14); h.add(part(B => { B.blob(0, .06, .02, .18, .18, .2, W, { e: .85, emi: .25 }); for (const s of [-1, 1]) { B.blob(s * .05, .25, -.03, .06, .28, .05, W, { e: .7, emi: .25 }); B.box(s * .085, .06, .06, .02, .035, .035, 0xe02018, { emi: 2.5 }); } })); return { root: g, head: h }; };
})();
