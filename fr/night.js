// The dark. Bring a torch.
// An area is dark with `env.night` (0 to 1), or it's dark because somebody's switched it off. RH.dark says how dark it is where you're stood.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, damp, rnd } = RH, PI = Math.PI, S = () => RH.S, hyp = Math.hypot, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const st = () => (S().ph ||= {}), REACH = 17, HALF = .62; RH.dark = 0; let cut = 0, cone = null, conm = null, k = 0, aim = 0, flick = 0, n = 0;
const N = RH.torch = {
  get on() { return !!(st().torch && S().f.phone); },
  up: 0,
  flip(v) { const p = st(), o = p.torch; p.torch = v ?? (o ? 0 : 1); if (!!p.torch !== !!o) RH.audio.fx('tick'); if (p.torch) S().f.torch1 = 1; },
  // how far off they can see you, with it on and with it off
  seen: () => N.on ? 1 + .3 * RH.dark : 1 - .42 * RH.dark,
  // is this in the beam?
  lit(x, y, z, W = RH.W) { const m = RH.me; if (k < .4) return false; const dx = x - m.x, dz = z - m.z, d = hyp(dx, dz); return d < REACH * .8 && Math.abs(y - m.y) < 4 && (d < .8 || Math.abs(wrap(Math.atan2(dx, dz) - aim)) < .52) && W.sees({ x: m.x, y: m.y + 1.3, z: m.z }, { x, y, z }); }
};
// how much of a lamp you're stood in. It's only worked out a few times a second
let lt = 0, lx = 1e9, lz = 0, lw = null; const lamplight = (W, m) => { if (W === lw && hyp(m.x - lx, m.z - lz) < .5) return lt; lw = W; lx = m.x; lz = m.z; lt = 0; for (const l of W.L) if (!l.off) lt = Math.max(lt, clamp((l.range * 1.5 - hyp(l.x - m.x, (l.y - m.y) * .7, l.z - m.z)) / (l.range * .9))); return lt; };
// out in the country, and in the woods between town and Pleasant Hill, there's only the lamps. A street's a street. A district can say for itself with `night`
const COUNTRY = { farm: .7, off: .7 }, wild = (m) => { if (m.x < -97 && m.x > -134 && m.z > -115 && m.z < 110) return clamp(Math.min(-97 - m.x, m.x + 134) / 8) * .85; const t = RH.townAt && RH.townAt(m.x, m.z); if (t) return t.night === undefined ? COUNTRY[t.id] || 0 : typeof t.night === 'function' ? t.night(m) : t.night; return m.x > -97 && m.z < -97 && m.z > -118 ? .4 : 0; };
// places that have always been dark, and by how much
const ALWAYS = { city: (m) => { const w = wild(m); return w && w * (1 - .9 * lamplight(RH.W, m)); }, sewer: () => .72, under: (m) => { const t = RH.underAt && RH.underAt(m.x, m.z); return t && t.night !== undefined ? (typeof t.night === 'function' ? t.night(m) : t.night) : .55; } };
// about one hole in three hasn't paid its bill
const hole = (W) => { if (!W.nodeId || W.def.fly) return 0; const i = [...W.nodeId].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, S().salt | 0); return RH.truths() > 0 && Math.abs(i) % 3 === 1 ? .8 : 0; };
const want = (W) => { if (W.id === 'home' || W.id === 'title' || W.def.fly) return W.env.night || 0; if (W.nt === undefined) W.nt = Math.max(W.env.night || 0, hole(W)); const a = ALWAYS[W.id]; return Math.max(W.nt, cut, a ? a(RH.me) : 0); };

const pad = () => { let e = document.querySelector('#tor'); if (e) return e; const p = document.querySelector('#pads'); if (!p) return null; e = document.createElement('button'); e.id = 'tor'; e.setAttribute('aria-label', 'Lampe'); e.innerHTML = '<svg viewBox="0 0 50 50"><path d="M15 8h20l-5 13v21H20V21z" fill="#f6eeda" stroke="#17130f" stroke-width="3" stroke-linejoin="round"/><path d="M25 27v5" stroke="#17130f" stroke-width="4"/></svg>'; e.onpointerdown = (v) => { v.preventDefault(); RH.audio.wake(); if (!RH.busy()) N.flip(); }; p.append(e); return e; };
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && RH.S && RH.W && !RH.busy() && S().f.phone) N.flip(); });

// it's in your left hand, and it points where you're going. Gives back where the glass is
const tip = new T.Vector3(), tq = new T.Quaternion(), tp = new T.Quaternion(), te = new T.Euler(0, 0, 0, 'YXZ');
const held = (m, on, p) => {
  const J = m.J, h = J && J.hL; if (!h || !RH.toolModel) return null; const hands = m.lad || m.swim || m.mant || m.leap || m.pose || m.roll || m.flip !== undefined; N.up = on && !hands ? 1 : 0;
  let t = J.torch; if (!t && !N.up) return null; if (!t) { t = J.torch = RH.toolModel('torch'); t.traverse(o => { o.frustumCulled = false; }); } if (t.parent !== h) { h.add(t); t.position.set(0, -.06, .02); } t.visible = !!N.up; if (!N.up || !J.root.visible) return null;
  h.updateWorldMatrix(true, false); h.getWorldQuaternion(tp).invert(); t.quaternion.copy(tp).multiply(tq.setFromEuler(te.set(-p, aim, 0))); t.updateMatrix(); return t.localToWorld(tip.set(0, 0, .2));
};
// the light starts at the glass, or as near it as there's room for before the wall
const light = (m, H, y, side) => { const f = H ? clamp((H.x - m.x) * Math.sin(aim) + (H.z - m.z) * Math.cos(aim), 0, Math.max(0, Math.min(.8, U.uTorS.value[4] - .45))) : 0; U.uTor.value.set(m.x + Math.cos(aim) * side + Math.sin(aim) * f, y, m.z - Math.sin(aim) * side + Math.cos(aim) * f); };
// you've moved since: the light comes along
{ const show = RH.me.show; RH.me.show = function (...a) { const r = show.apply(this, a); if (N.up && cone && cone.visible) { const H = held(this, 1, -.15); if (H) { light(this, H, clamp(H.y, this.y + .7, this.y + 1.7), clamp((H.x - this.x) * Math.cos(aim) - (H.z - this.z) * Math.sin(aim), -.35, .35)); } } return r; }; }
const beam = (dt, W) => {
  const m = RH.me, on = N.on && !m.hidden && !(m.swim && m.under) && W.id !== 'title' && !W.def.fly; flick = Math.max(0, flick - dt); k = damp(k, on ? (flick > 0 && Math.sin(U.uTime.value * 47) + Math.sin(U.uTime.value * 31) > .2 ? .12 : 1) : 0, on ? 22 : 16, dt); if (k < .02) k = 0;
  aim += wrap(m.face - aim) * Math.min(1, dt * 11); const p = -.15, H = held(m, on && k > .1, p), y = H ? clamp(H.y, m.y + .7, m.y + 1.7) : m.y + 1.25, side = H ? clamp((H.x - m.x) * Math.cos(aim) - (H.z - m.z) * Math.sin(aim), -.35, .35) : 0, D = U.uTorD.value; light(m, H, y, side); D.set(Math.sin(aim) * Math.cos(p), Math.sin(p), Math.cos(aim) * Math.cos(p)); U.uTorK.value.x = k * (W.id === 'home' ? 1.6 : 3.4) * (1 - .45 * RH.belief); U.uTorK.value.w = REACH;
  if (k && (n += dt) > .028) { n = 0; const s = U.uTorS.value, a = { x: m.x, y, z: m.z }; for (let i = 0; i < 9; i++) { const q = aim + (4 - i) * HALF / 4; s[i] = REACH * W.ray(a, { x: m.x + Math.sin(q) * REACH, y: y - .6, z: m.z + Math.cos(q) * REACH }, 0, true); } }
  if (!cone) { const g = new T.CylinderGeometry(1, .05, 1, 18, 1, true); g.rotateX(PI / 2).translate(0, 0, .5); conm = G.coneMat(0xffeec8, .3, 23); { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } cone = new T.Mesh(g, conm); cone.frustumCulled = false; }
  const on3 = H ? m.J.torch : W.root; if (cone.parent !== on3) on3.add(cone); cone.visible = k > .03; if (cone.visible) { const L = Math.min(9, U.uTorS.value[4] + .3); if (H) cone.position.set(0, 0, .2); else cone.position.set(m.x + Math.sin(aim) * .35, y, m.z + Math.cos(aim) * .35); if (H) cone.rotation.set(0, 0, 0); else cone.rotation.set(-p, aim, 0, 'YXZ'); cone.scale.set(L * .5, L * .42, L); conm.uniforms.k.value = .3 * k * (.35 + .65 * RH.dark); }
};

// ---- what's in it with you. They don't like being looked at, so look at them
const B0 = 0x050507, sh = []; let next = 14, told = 0;
const shade = () => RH.person({ skin: B0, hair: B0, do: 'bald', top: B0, legs: B0, shoe: B0, glove: B0, leg: .6, tor: .6, arm: .62, wide: .3, s: 1.2, top2(B, d) { const h = d.headS; for (const s of [-1, 1]) B.blob(s * h * .34, h * .5, h * .74, h * .13, h * .1, h * .06, 0xfff4c0, { e: 1, u: 7, v: 5, emi: 9 }); } });
const drop = (W, q) => { W.lose(q.J.root); sh.splice(sh.indexOf(q), 1); };
const shades = (dt, W) => {
  const m = RH.me; for (const q of [...sh]) if (q.W !== W) sh.splice(sh.indexOf(q), 1);
  const calm = RH.busy() || RH.police.hunting() || m.swim || m.hidden || W.hid || W.calm.some(c => hyp(c.x - m.x, c.z - m.z) < c.r) || W.foes.some(f => f.state === 'walk');
  for (const q of [...sh]) {
    const dx = m.x - q.x, dz = m.z - q.z, d = hyp(dx, dz), l = N.lit(q.x, q.y + 1.2, q.z, W); q.t += dt; if (q.a < 1 && !q.out) q.a = Math.min(1, q.a + dt * 2);
    if (l && !q.out) { if (!q.lt) { RH.audio.fx('whisper'); if (d < 7) { RH.shock = Math.max(RH.shock, .35); RH.audio.fx('near'); } } q.lt = (q.lt || 0) + dt; if (q.lt > .55) q.out = .001; } else if (!q.out) q.lt = 0;
    if (q.out) { q.out += dt * 2.2; q.J.root.scale.set(q.s * (1 - q.out * .9), q.s * (1 + q.out * .7), q.s * (1 - q.out * .9)); if (q.out > .95) { drop(W, q); S().f.shades = (S().f.shades || 0) + 1; if (S().f.shades % 12 === 0) RH.coins(1); } continue; }
    if (RH.dark < .3 || d > 26 || q.t > 45) { q.out = .3; continue; }
    q.face = Math.atan2(dx, dz); const go = !l && !RH.busy() && q.t > 1.4 ? (N.on ? 1.15 : 1.75) : 0; if (go) { q.x += dx / d * go * dt; q.z += dz / d * go * dt; W.push(q, .3, 1.8); const g = W.ground(q.x, q.y + .3, q.z, .1); if (Math.abs(g - q.y) < 1) q.y = damp(q.y, g, 12, dt); }
    q.J.root.position.set(q.x, q.y, q.z); q.J.root.rotation.y = q.face; RH.pose(q.J, { k: go ? 'walk' : 'idle', v: go / 5.5, t: q.t }, q.t, dt);
    if (d < 4.5) { flick = Math.max(flick, .1); }
    if (d < 1.25 && !RH.busy() && Math.abs(q.y - m.y) < 1.4) { q.out = .4; RH.glt = 1; RH.audio.fx('sting'); if (!m.struck(1, q, { ob: 12, word: 'FROID', kb: 5 })) m.addOb(8); if (!S().f.shade1) { S().f.shade1 = 1; RH.ui.toast(RH.in.touch ? 'Ça t’est passé à travers. Garde la lampe braquée dessus. Ils détestent ça.' : 'Ça t’est passé à travers. Garde la lampe braquée dessus (L). Ils détestent ça.', 4.4); } }
  }
  if (RH.dark < .55 || calm || W.id === 'home') { next = Math.max(next, 5); return; }
  if ((next -= dt) > 0 || sh.length >= (RH.truths() > 5 ? 3 : 2)) return; next = 1;
  for (let i = 0; i < 10; i++) { const a = aim + (Math.random() < .3 ? 0 : PI * (Math.random() < .5 ? .5 : -.5)) + (Math.random() - .5) * 1.4, d = 8 + Math.random() * 5, x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d, g = W.ground(x, m.y + .5, z, .3); if (Math.abs(g - m.y) > .7 || N.lit(x, g + 1.2, z, W) || W.around(x, z).some(s => !s.off && x > s.x0 - .4 && x < s.x1 + .4 && z > s.z0 - .4 && z < s.z1 + .4 && s.y1 > g + .4 && s.y0 < g + 1.8) || !W.sees({ x, y: g + 1.4, z }, { x: m.x, y: m.y + 1.2, z: m.z })) continue; const J = shade(); J.root.position.set(x, g, z); W.root.add(J.root); if (J.sh) J.sh.visible = false; sh.push({ J, x, y: g, z, W, t: 0, a: 0, s: J.root.scale.x, face: 0 }); RH.audio.fx('steps'); next = (N.on ? 13 : 8) + Math.random() * 12 - Math.min(5, RH.truths() * .4); return; }
};

// ---- things written for people with torches
const INK = 0x9fd8ff, WR = ['ne l’éteins pas', 'ils s’arrêtent quand tu regardes', 'personne ne paie pour le noir', 'iris est passée ici', '3:33', 'il fait plus noir qu’avant', 'recompte les portes', 'l’interrupteur n’est pas à toi', 'ils montent la nuit. il fait toujours nuit', 'qui tient la tienne', 'j’ai des piles. on échange ?', 'reste dans la lumière, mon chou', 'derrière toi (je blague)', 'derrière toi', 'c’est le mât qui fait ça', 'rendors-toi']; let wt = 0;
const ink = (dt, W) => {
  const R = W.rev, V = RH.reveal; if (!R || !V.flat) return; const l = W.ink ||= []; for (const c of l) if (c.m) c.m.visible = RH.dark > .3 && k > .3 && hyp(c.x - RH.me.x, c.z - RH.me.z) < 13 && N.lit(c.x + c.nx * .5, c.y + 1.4, c.z + c.nz * .5, W);
  if (RH.dark < .5 || (wt -= dt) > 0) return; wt = .6; const m = RH.me, c = R.l.find(q => q.done && !q.m && !q.door && !q.ink && hyp(q.x - m.x, q.z - m.z) < 22 && Math.abs(q.y0 - m.y) < 2); if (!c) return; c.ink = 1; if (l.some(q => hyp(q.x - c.x, q.z - c.z) < 6)) return; const at = V.flat(W, { ...c, w: 1.7, h: 2.3, b: .5, tol: .09 }); if (!at) return;
  const t = WR[Math.floor(rnd(c.r * 331 + l.length) * WR.length)], g = V.put(W, { x: at.x, z: at.z, f: c.f, at }, b => { b.push(0, 0, .02, 0, 1, 0, (rnd(c.r * 77) - .5) * .2); V.words(b, t, 2.1, 0, 1.7, 1.3, INK, { emi: 1.5 }); b.pop(); }); g.visible = false; l.push({ x: at.x, y: at.y, z: at.z, nx: c.f || 0, nz: c.f ? 0 : 1, m: g });
};

// ---- somebody's switched it off
RH.dread.EV.cut = { l: .1, w: 3, any: 1, on: (W) => {
  if (!W || W.nodeId && (W.nt ?? Math.max(W.env.night || 0, hole(W))) > .3 || W.foes.some(f => f.state === 'walk') || RH.jobs.active() && !(W.def && W.def.free)) return null; const long = W.id === 'city' ? 80 : 40, g0 = W.group.slice(); let t = 0, a = 0; RH.audio.fx('bulb'); setTimeout(() => RH.audio.fx('power'), 260);
  const off = () => { for (let i = 0; i < 22; i++) W.group[i] = g0[i] * .03; }; return (dt) => {
    t += dt; if (t < .5) { W.group[0] = g0[0] * (Math.sin(t * 60) > 0 ? .2 : 1); return; } if (!a) { a = 1; off(); cut = 1; next = 7; RH.ui.toast(S().f.phone ? RH.in.touch ? 'Plus de courant. La lampe.' : 'Plus de courant. L pour la lampe.' : 'Plus de courant.', 3); }
    if (t < long && !RH.going) return; if (a === 1) { a = 2; for (let i = 0; i < 22; i++) W.group[i] = g0[i]; cut = 0; RH.audio.fx('go'); if (!S().f.cut1) { S().f.cut1 = 1; RH.ui.toast('C’est revenu. Il y a un réverbère de plus qu’avant.', 3.6); } } return true;
  };
} };

let was = 0, lastW = null;
RH.nite = (dt, W) => {
  if (!W || !RH.S) return; if (W !== lastW) { lastW = W; cut = 0; next = 9; const d = want(W); RH.dark = d; was = 1; if (d > .5 && W.nodeId) for (let i = 0; i < 1; i++) W.group[i] *= .4; }
  const D = want(W); RH.dark = Math.abs(D - RH.dark) < .004 ? D : damp(RH.dark, D, D > RH.dark ? 3 : 2, dt); U.uNite.value = RH.dark;
  const e = W.env; if ((RH.dark > 0 || was) && !(W.evs || []).some(q => q.k === 'out')) { G.hemi.intensity = e.hemi[2] * (1 - .86 * RH.dark); G.moon.intensity = e.moon[1] * (1 - .8 * RH.dark); was = RH.dark > 0; }
  beam(dt, W); shades(dt, W); ink(dt, W); const p = document.querySelector('#pads'), b = pad(); if (p && b) { const s = !!S().f.phone && W.id !== 'home'; p.classList.toggle('dk', s && RH.dark > .3); b.classList.toggle('on', s && N.on); }
  if (!told && RH.dark > .5 && !N.on && S().f.phone && !S().f.torch1 && !RH.busy()) { told = 1; RH.ui.toast(RH.in.touch ? 'On n’y voit rien. Il y a une lampe, au-dessus de VOIR.' : 'On n’y voit rien. L pour la lampe.', 4); }
};
RH.night = { cut: () => RH.dread.start(RH.W, 'cut'), sh, set: (v) => { next = v; } };
})();
