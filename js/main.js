// The loop: read input, move the world, place the camera, draw the picture, then draw the marks on top of it.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, lerp, damp, ang, $ } = RH, I = RH.in, V = new T.Vector3();
let hud, H, last = 0, sh = 0, acc = 0, frames = 0, ema = 16, tune = 0; RH.belief = 0; RH.shock = 0; RH.ready = false; RH.paused = false;
RH.shake = (v) => { if (RH.S.opt.shake) sh = Math.min(1, sh + v); };
RH.busy = () => !!(RH.locked || RH.ui.open || RH.going);

RH.go = async (area, spawn, o = {}) => {
  if (RH.going) return; RH.going = true; RH.audio.fx('door'); await lids(0, o.slow ? 900 : 260); const bt = RH.el('div', '', '<b>2:07</b><i></i><i></i><i></i>'); bt.id = 'dig'; document.body.append(bt); await wait(34); const W = RH.W; RH.carry = null; RH.me.hidden = 0; if (W) W.drop(); RH.ui.hush(); RH.S.area = area; RH.S.spawn = spawn; RH.S.ob = Math.max(4, RH.S.ob - 6); RH.shot = null; RH.me.pose = null; RH.me.J.root.visible = true; RH.me.lookA = undefined;
  try { RH.W = new RH.Area(area, spawn); } catch (e) { console.warn('go', area, e); if (area === 'city') throw e; RH.S.area = 'city'; RH.S.spawn = undefined; RH.W = new RH.Area('city'); } finally { bt.remove(); RH.going = false; } RH.going = true; ema = 16; tune = 0; RH.audio.scene(RH.W.env.music); RH.save(); G.pOut.u.dawn.value = 0; await wait(80); RH.going = false; try { if (RH.W.def.enter) RH.W.def.enter(RH.W, RH.S); } catch (e) { console.warn('enter', area, e); } if (!o.mute && RH.W.def.name) RH.ui.place(RH.W.def.name, RH.W.def.sub); await lids(1, o.slow ? 1400 : 380);
};
const wait = RH.wait = (ms) => new Promise(r => setTimeout(r, ms));
const lids = RH.lids = (to, ms) => new Promise(r => { const u = G.pOut.u.wake, a = u.value, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); u.value = lerp(a, to, to ? 1 - (1 - k) ** 2 : k * k); if (k < 1) requestAnimationFrame(f); else r(); }; f(); });
// eyes shut and nothing going on: open them
let shut = 0; setInterval(() => { shut = RH.ready && !RH.paused && !RH.busy() && G.pOut.u.wake.value < .05 ? shut + 1 : 0; if (shut > 4) { shut = 0; lids(1, 500); } }, 500);
RH.fade = (key, to, ms) => new Promise(r => { const u = G.pOut.u[key], a = u.value, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); u.value = lerp(a, to, k); if (k < 1) requestAnimationFrame(f); else r(); }; f(); });

// flat on your back. What happens next depends who put you there
RH.downed = (f, o) => { if (o.foe && o.foe.cop) return RH.police.nick(o.foe); return RH.blackout(1); };
// whatever goes wrong while you're out, you come round again
RH.blackout = async (hurt) => { try { await out1(hurt); } catch (e) { console.warn('blackout', e); const W = RH.W; RH.S.hp = RH.hpMax(); if (W && W.safe) RH.me.place(W.safe); RH.shock = 0; RH.shot = null; await lids(1, 600); RH.locked = false; RH.save(); } };
const out1 = async (hurt) => {
  if (RH.locked) return; if (!hurt && RH.dread.black(RH.W)) return; RH.locked = true; RH.audio.fx('black'); RH.shock = 1.4; const W = RH.W; await wait(500); await lids(0, 700); const m0 = RH.me, s = W.wakeAt || (W.grid ? (l => l.length ? l : Object.values(W.spawns))(Object.values(W.spawns).filter(q => q.y < 3)).sort((a, b) => Math.hypot(a.x - m0.x, a.z - m0.z) - Math.hypot(b.x - m0.x, b.z - m0.z))[0] : Object.values(W.spawns)[0]); const took = hurt ? Math.ceil((RH.S.btn || 0) / 3) : 0; if (took) RH.S.btn -= took; for (const f of [...W.foes]) if (hurt && !f.custom && f.J.body && !W.grid && Math.hypot(f.home.x - s.x, f.home.z - s.z) > 9) Object.assign(f, { x: f.home.x, z: f.home.z, y: f.home.y ?? f.y, hp: f.max, state: 'wait', stun: 0, wind: 0, fell: 0, up: 0, tip: 0, kx: 0, kz: 0, v: 0, sv: 0, cool: 1 }); else if (!f.keep) { W.root.remove(f.J.root); W.pins = W.pins.filter(p => p !== f.pin); W.foes = W.foes.filter(q => q !== f); } RH.carry = null; RH.S.hp = RH.hpMax(); RH.police.calm(W); W.def.onBlackout && W.def.onBlackout(W); RH.me.place(s); RH.S.ob = 34; RH.S.f.black = (RH.S.f.black || 0) + 1; RH.shock = 0;
  await RH.ui.card('2:07 AM', ['Somebody’s put a blanket over you and a leaflet in your hand. It’s called “So You’ve Been Right About Something”.', 'You wake up. It was all a dream. Then you notice that everyone around you is pretending to be asleep.', 'You’ve been out for no time at all. There’s a sticky note on your forehead: “BALLOON.”', 'Two nice men helped you sit down. You’ve still got one of their sunglasses.', 'You come round to a voice saying, “Swamp gas.” There’s no swamp.', 'It’s 2:07. Your shoes are on the wrong feet. They’re not your feet, either. No, wait. They are.'][RH.S.f.black % 6] + (took ? ` Somebody’s been through your pockets. ${took} button${took > 1 ? 's' : ''} gone.` : '')); await lids(1, 900); RH.locked = false; RH.save();
};

// ---- where every pin sits on the glass
const project = (x, y, z) => { G.at(x, y, z, V).project(G.cam); return { x: (V.x * .5 + .5) * innerWidth, y: (-V.y * .5 + .5) * innerHeight, ok: V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 }; };
RH.project = project;
const seen = (p) => p.on && p.kind === 'clue' && (!p.veil || RH.belief > .45 || p.found) && !RH.S.clues[p.id];
RH.pinAt = (x, y, r) => { let best = null, bd = r; for (const p of RH.W.pins) { if (!seen(p) || !p.sc || !p.sc.ok || p.d > 5.5) continue; const d = Math.hypot(p.sc.x - x, p.sc.y - y); if (d < bd) { bd = d; best = p; } } return best; };
// a tap is a photograph if there's something to photograph, and a punch if there isn't
RH.tapWorld = (x, y, mode) => { if (RH.busy()) return; const p = RH.pinAt(x, y, I.touch ? 44 : 30); if (p) return RH.inspect(p); if (mode !== 'stick') I.hit = 1; };

RH.inspect = async (p) => {
  if (RH.S.clues[p.id]) return; const c = RH.clue(p.id), m = RH.me; RH.locked = true; m.face = Math.atan2(p.x - m.x, p.z - m.z); const a = eye, dir = new T.Vector3(a.x - p.x, 0, a.z - p.z).normalize(), w = p.size || 1; RH.shot = { pos: [p.x + dir.x * 3.6 * w + (p.ox || 0), p.y + (p.up ?? 1.2) * w, p.z + dir.z * 3.6 * w], look: [p.x, p.y - .1, p.z], k: 7 }; m.J.root.visible = Math.hypot(m.x - p.x, m.z - p.z) > 9; RH.audio.fx('focus'); await wait(520); const url = await new Promise(r => { RH.snap = { p, r }; }); RH.audio.fx('shutter'); G.pOut.u.dawn.value = .85; RH.fade('dawn', 0, 380); RH.S.clues[p.id] = url; p.found = true; await RH.ui.photo(url, c); m.J.root.visible = true; RH.shot = null; RH.locked = false; RH.save(); RH.W.def.onClue && RH.W.def.onClue(RH.W, p.id); RH.ui.refresh();
};
const snapNow = () => { const { p, r } = RH.snap; RH.snap = null; if (p.full) { const q = Math.min(G.cw / 1.25, G.ch), c = document.createElement('canvas'); c.width = 300; c.height = 240; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(G.canvas, (G.cw - q * 1.25) / 2, (G.ch - q) / 2, q * 1.25, q, 0, 0, 300, 240); return r(c.toDataURL('image/jpeg', .72)); } const s = project(p.x, p.y, p.z), k = 1 / G.scale, h = Math.round(Math.min(G.ch * .62, G.cw * .62 / 1.25)), w = Math.round(h * 1.25), c = document.createElement('canvas'); c.width = 300; c.height = 240; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(G.canvas, clamp(s.x * k - w / 2, 0, G.cw - w), clamp(s.y * k - h / 2, 0, G.ch - h), w, h, 0, 0, 300, 240); r(c.toDataURL('image/jpeg', .72)); };

// ---- what USE would do right now
const useNow = () => { const m = RH.me, W = RH.W; let b = null, bd = 9; const t = (o, x, y, z, r, label, fn) => { const d = Math.hypot(x - m.x, z - m.z); if (d < r && Math.abs(y - m.y) < 1.9 && d < bd) { bd = d; b = { o, x, y, z, label, fn }; } };
  for (const n of W.npcs) if (n.on && n.talk) t(n, n.x, n.y, n.z, n.r, n.label || 'TALK', () => RH.talk(n)); for (const d of W.doors) if (!d.when || d.when(RH.S)) t(d, d.x, d.y, d.z, d.r, typeof d.label === 'function' ? d.label() : d.label, async () => { const l = d.locked && d.locked(RH.S); if (l) { RH.audio.fx('locked'); return RH.ui.toast(l); } if (d.fn) return d.fn(W, d); RH.go(d.to[0], d.to[1]); });
  for (const p of W.pins) if (p.kind === 'clue' && seen(p)) t(p, p.x, Math.min(p.y, m.y + 1.5), p.z, 2.6, 'PHOTO', () => RH.inspect(p)); return b; };
RH.talk = async (n) => { if (RH.locked) return; RH.locked = true; RH.talking = n; const m = RH.me; m.face = Math.atan2(n.x - m.x, n.z - m.z); const mx = (n.x + m.x) / 2, mz = (n.z + m.z) / 2, hd = n.hgt * 1.28, al = Math.atan2(n.x - m.x, n.z - m.z), vy = RH.W.view.yaw, sd = [al + 1.35, al - 1.35].map(q => ang(vy, q)).sort((a, b) => Math.abs(a) - Math.abs(b))[0], yw = vy + (n.side ?? clamp(sd, -.95, .95)); if (!n.noshot) RH.shot = { pos: [mx + Math.sin(yw) * 5.4, n.y + 2.05, mz + Math.cos(yw) * 5.4], look: [mx, n.y + hd * .82, mz], k: 4 }; try { await n.talk(RH.W, RH.S, n); } finally { RH.talking = null; RH.shot = null; RH.locked = false; RH.ui.say(null); RH.save(); RH.ui.refresh(); } };
RH.scene = async (fn) => { if (RH.locked) return; RH.locked = true; try { await fn(); } finally { RH.shot = null; RH.locked = false; RH.ui.say(null); RH.save(); RH.ui.refresh(); } };

// ---- the camera
const eye = new T.Vector3(), look = new T.Vector3(), FR = new T.Matrix4(); let snapCam = true; const PI = Math.PI;
// it has a look round for itself: close in a passage, low under a tower, wide on a roof, and never behind a wall if it can help it
const C16 = Array.from({ length: 16 }, (_, i) => i * PI / 8);
const smart = (dt, W, v, m) => {
  const c = v.sm ||= { t: 0, yaw: v.yaw, dist: W.cam.dist, pitch: W.cam.pitch, h: W.cam.h, fov: 34, man: 0, still: 0, k: 'street' }, sp = Math.hypot(m.vx, m.vz);
  if (I.turn || I.tilt) { c.man = 5; v.yaw -= I.turn; c.yaw = v.yaw; v.tilt = clamp((v.tilt || 0) + I.tilt, -.42, .5); } c.man -= dt; if (c.man <= 0) v.tilt = damp(v.tilt || 0, 0, .8, dt); c.still = sp < .8 ? c.still + dt : 0;
  if ((c.t -= dt) <= 0 || snapCam) {
    c.t = .2; const o = { x: m.x, y: m.y + 1.3, z: m.z }, d = C16.map(a => W.ray(o, { x: m.x + Math.sin(a) * 22, y: o.y, z: m.z + Math.cos(a) * 22 }, .25, !!W.def.inside) * 22), avg = d.reduce((a, b) => a + b) / 16; let ax = 0, w = 99; for (let i = 0; i < 8; i++) { const q = d[i] + d[i + 8]; if (q < w) { w = q; ax = i; } } const al = d[(ax + 4) % 16] + d[(ax + 12) % 16];
    let drop = 0; if (m.y > 5) for (let i = 0; i < 16; i += 2) if (W.ground(m.x + Math.sin(C16[i]) * 7, m.y + .6, m.z + Math.cos(C16[i]) * 7) < m.y - 4) drop++;
    let tall = null, td = 19; if (m.y < 9 && !W.def.inside) for (const s of W.talls ||= W.solids.filter(s => s.y1 > 19 && s.big)) { const x = clamp(m.x, s.x0, s.x1) - m.x, z = clamp(m.z, s.z0, s.z1) - m.z, q = Math.hypot(x, z); if (q < td) { td = q; tall = { x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, h: s.y1 }; } }
    const up = clamp((m.y - 6) / 34), fight = W.foes.some(f => f.awake && Math.hypot(f.x - m.x, f.z - m.z) < 7); let lock = null, pref = Math.atan2(-m.x, -m.z), pw = .3, T;
    if (m.lad) { c.k = 'ladder'; T = [17, .16, 1, 42]; lock = m.lad.face + PI; }
    else if (W.def.plan) { c.k = 'plan'; T = w < 6 ? [13, .6, 1.1, 38] : [16.5, .58, 1.2, 38]; pref = 0; pw = 1.6; }
    else if (W.def.inside && w < 12 && al > w * 1.7) { c.k = 'tunnel'; T = [9, .34, 1.4, 48]; const a = C16[(ax + 4) % 16], b = a + PI, f = sp > 1 ? m.face + PI : v.yaw; lock = Math.abs(ang(f, a)) < Math.abs(ang(f, b)) ? a : b; if (c.was === 'tunnel' && Math.abs(ang(v.yaw, lock)) > 1.9 && c.still < .5 && sp < 1) lock = c.yaw; }
    else if (W.def.inside) { c.k = 'inside'; T = w < 7 ? [10, .62, .9, 42] : [12.5, .66, .9, 42]; pref = m.face + PI; pw = sp > 1 ? .5 : 0; }
    else if (m.y > 6 && drop > 1) { c.k = 'roof'; T = [16 + 6 * up, .30 - .07 * up, 1.4, 42 + 8 * up]; pref = Math.atan2(m.x, m.z); pw = .8; }
    else if (w < 7.5 && al > w * 1.8 && m.y < 4) { c.k = 'passage'; T = [9.5, .40, 1.2, 42]; const a = C16[(ax + 4) % 16], b = a + PI, f = m.face + PI; lock = Math.abs(ang(f, a)) < Math.abs(ang(f, b)) ? a : b; if (Math.abs(ang(v.yaw, lock)) > 1.9 && c.still < .5 && c.was === 'passage') lock = c.yaw; }
    else if (W.show && !fight) { c.k = 'ghost'; T = W.show.up ? [12, .02, 7, 64] : [9, .11, 1.6, 46]; pref = Math.atan2(m.x - W.show.x, m.z - W.show.z); pw = 2.4; }
    else if (tall && td < 17 && !fight) { c.k = 'tower'; T = c.still > 1 ? [15, .05, 4.6, 58] : [15.5, .27, 2, 46]; pref = Math.atan2(m.x - tall.x, m.z - tall.z); pw = 1.1; }
    else if (m.y > 2 && drop) { c.k = 'stairs'; T = [16, .32, 1.2, 40]; }
    else { c.k = avg > 17 ? 'square' : 'street'; T = avg > 17 ? [16, .31, 1.5, 39] : [13.5, .32, 1.5, 38]; } c.was = c.k;
    if (fight) { T[0] *= .84; T[1] = Math.max(T[1], .42); }
    c.sx = c.sz = 0; if (/tunnel|inside|passage/.test(c.k)) for (let i = 0; i < 16; i++) { const q = Math.min(d[i], 7) * .07; c.sx += Math.sin(C16[i]) * q; c.sz += Math.cos(C16[i]) * q; }
    [c.dist, c.pitch, c.h, c.fov] = T; const R = c.dist * Math.cos(c.pitch), H2 = m.y + c.h + c.dist * Math.sin(c.pitch), from = { x: m.x, y: m.y + 1.6, z: m.z }, free = (a) => W.ray(from, { x: m.x + Math.sin(a) * R, y: H2, z: m.z + Math.cos(a) * R }, .2);
    if (c.man <= 0) { if (lock !== null) c.yaw = lock; else { const sc = (a) => free(a) * 2.6 - Math.abs(ang(v.yaw, a)) * .42 + Math.cos(ang(a, pref)) * pw + (sp > 1 ? Math.cos(ang(a, m.face + PI)) * .16 : 0); let b = c.yaw, bs = sc(c.yaw) + .42; for (const a of C16) { if (W.def.plan && Math.abs(ang(0, a)) > .8) continue; const q = sc(a); if (q > bs) { bs = q; b = a; } } c.yaw = b; } } c.near = W.def.plan && !m.lad ? 99 : Math.max(W.def.inside ? 5 : 7.5, c.dist * free(c.man > 0 ? v.yaw : c.yaw) - .3);
  }
  const k = snapCam ? 1 : 1 - Math.exp(-1.9 * dt); if (c.man <= 0) { const a = ang(v.yaw, c.yaw) * (snapCam ? 1 : 1 - Math.exp(-2 * dt)); v.yaw += snapCam ? a : clamp(a, -1.25 * dt, 1.25 * dt); } v.off = 0; v.sx = lerp(v.sx || 0, c.sx || 0, k); v.sz = lerp(v.sz || 0, c.sz || 0, k); v.dist = lerp(v.dist, Math.min(c.dist, c.near), k); v.pitch = lerp(v.pitch, c.pitch, k); v.h = lerp(v.h, c.h, k); v.fov = lerp(v.fov ?? c.fov, c.fov, k);
};
const camera = (dt) => {
  const W = RH.W, v = W.view, m = RH.me, c = G.cam; W.camZone(); const w = W.want, P = innerHeight > innerWidth, free = W.cam.free, near = !P && innerHeight < 520 && !RH.shot ? (W.cam.out && /tower|ghost|roof/.test((v.sm || 0).k) ? .96 : .85) : 1; if (!W.cam.out) for (const k of ['dist', 'h', ...(free ? [] : ['yaw', 'pitch'])]) v[k] = damp(v[k], w[k], 2.6, dt);
  // out in the open the camera follows on behind, and stays where you put it for a while if you turn it yourself
  if (free) { v.off = 0; if (I.turn || I.tilt) v.man = 1.4; v.man = (v.man || 0) - dt; v.yaw -= I.turn; v.pitch = clamp(v.pitch + I.tilt, -.12, 1.05); const sp = Math.hypot(m.vx, m.vz); if (sp > 1.5 && v.man <= 0 && !RH.shot) { const d = ang(v.yaw, Math.atan2(-m.vx, -m.vz)); v.yaw += Math.sin(d) * 1.5 * Math.min(1, sp / 5.5) * dt; v.pitch = damp(v.pitch, w.pitch, .5, dt); } }
  else if (W.cam.out) smart(dt, W, v, m);
  else { v.off = clamp(v.off - I.turn, -1.1, 1.1); if (!I.touch || Math.hypot(m.vx, m.vz) > 1) v.off = damp(v.off, 0, RH.locked ? 0 : .12, dt); } I.turn = I.tilt = 0;
  const f = damp(c.fov, RH.shot && RH.shot.fov ? RH.shot.fov * (P ? 1.2 : 1) : v.fov ? v.fov * (P ? 1.36 : near) : W.cam.fov ? W.cam.fov * (P ? 1.24 : near) : P ? 50 : 34 * near, snapCam ? 99 : 5, dt); U.uCutR.value.set(free ? .5 : 1.7, free ? 1.1 : 2.9); U.uCutH.value.set(W.cam.cut || 0, 1); if (Math.abs(c.fov - f) > .01 || c.aspect !== G.w / G.h) { c.fov = f; c.updateProjectionMatrix(); }
  const lead = .28, sp = m.leap ? 5 : 7; const ox = W.cam.out && v.sx || 0, oz = W.cam.out && v.sz || 0; v.at.x = damp(v.at.x, m.x + ox + m.vx * lead, sp, dt); v.at.z = damp(v.at.z, m.z + oz + m.vz * lead, sp, dt); v.at.y = damp(v.at.y, m.y + v.h, m.air > .1 ? 3.4 : 6, dt); const bl = RH.belief, y = v.yaw + v.off, p = v.pitch + (v.tilt || 0) - .06 * bl; let dist = v.dist * (P ? 1.3 : 1) * (1 - .14 * bl);
  if (free) { const e = { x: v.at.x + Math.sin(y) * Math.cos(p) * dist, y: v.at.y + Math.sin(p) * dist, z: v.at.z + Math.cos(y) * Math.cos(p) * dist }, q = Math.max(1.5, dist * W.ray(v.at, e) - .2); v.near = q < (v.near ?? dist) ? damp(v.near ?? dist, q, 18, dt) : damp(v.near ?? dist, q, 2.5, dt); dist = Math.min(dist, v.near); }
  const s = RH.shot; let ex = v.at.x + Math.sin(y) * Math.cos(p) * dist, ey = v.at.y + Math.sin(p) * dist, ez = v.at.z + Math.cos(y) * Math.cos(p) * dist, lx = v.at.x, ly = v.at.y, lz = v.at.z; let k = 1; if (s) { [ex, ey, ez] = s.pos; [lx, ly, lz] = s.look; if (P && !s.fit) { const q = 1.25; ex = lx + (ex - lx) * q; ey = ly + (ey - ly) * q; ez = lz + (ez - lz) * q; } k = 1 - Math.exp(-(s.k || 3) * dt); RH.back = .5; } else if (RH.back > 0) { RH.back -= dt; k = 1 - Math.exp(-9 * dt); } if (snapCam || (s && s.cut)) { k = 1; snapCam = false; if (s) s.cut = false; }
  if ((free || W.cam.out) && !s) { const g = W.ground(ex, ey + 1, ez, .1, 0); if (g > -50 && ey < g + .35) ey = g + .35; } eye.x = lerp(eye.x, ex, k); eye.y = lerp(eye.y, ey, k); eye.z = lerp(eye.z, ez, k); look.x = lerp(look.x, lx, k); look.y = lerp(look.y, ly, k); look.z = lerp(look.z, lz, k);
  sh = damp(sh, 0, 6, dt); const t = U.uTime.value, q = sh * .22 + (RH.S.ob > 75 ? .012 : 0); const fr = G.frame(look.x, FR); c.position.set(eye.x + Math.sin(t * 57) * q, eye.y + Math.sin(t * 71) * q, eye.z).applyMatrix4(fr); c.lookAt((G.focus ||= new T.Vector3()).copy(look).applyMatrix4(fr)); if (W.tilt) c.rotateZ(W.tilt * Math.sin(t * .23 + .9)); U.uCut.value = s && !s.soft ? 0 : 1; if (W.grid) { const far = s && s.map ? 900 : 420; if (c.far !== far) { c.far = far; c.updateProjectionMatrix(); } }
  G.at(m.x, m.swim ? m.swim.w + .72 : m.y + .7, m.z, U.uMe.value); const d = W.env.dir, sx = Math.round(m.x * 2) / 2, sz = Math.round(m.z * 2) / 2, sy = Math.round(m.y); const lx2 = s ? look.x : sx, lz2 = s ? look.z : sz; G.frame(lx2, FR); G.moon.target.position.set(lx2, sy, lz2).applyMatrix4(FR); G.moon.position.set(lx2 + d[0], sy + d[1], lz2 + d[2]).applyMatrix4(FR);
};
RH.cut = () => { snapCam = true; };
// a look at something big, without taking your feet off you
RH.glance = async (x, z, h, ms = 2300) => { if (RH.shot || RH.busy() || RH.police.hunting()) return; const m = RH.me, a = Math.atan2(m.x - x, m.z - z), d = Math.max(20, h * 1.05), s = RH.shot = { pos: [x + Math.sin(a + .34) * d, m.y + Math.max(5, h * .34), z + Math.cos(a + .34) * d], look: [x * .8 + m.x * .2, m.y * .4 + h * .42, z * .8 + m.z * .2], k: 1.7, fov: 48, soft: 1 }, t0 = performance.now(); while (RH.shot === s && performance.now() - t0 < ms && !RH.police.hunting() && !(m.hurt > 0)) { const u = (performance.now() - t0) / 1000; s.pos[0] = x + Math.sin(a + .34 - u * .13) * d; s.pos[2] = z + Math.cos(a + .34 - u * .13) * d; await wait(16); } if (RH.shot === s) RH.shot = null; };

// ---- marks over the picture
const RED = '#e0241b', BONE = '#f7efdd', INK = '#14110f';
const marks = (dt) => {
  const w = innerWidth, h = innerHeight, r = Math.min(3, devicePixelRatio || 1); if (hud.width !== Math.round(w * r) || hud.height !== Math.round(h * r)) { hud.width = Math.round(w * r); hud.height = Math.round(h * r); hud.style.width = w + 'px'; hud.style.height = h + 'px'; } H.setTransform(r, 0, 0, r, 0, 0); H.clearRect(0, 0, w, h);
  const W = RH.W, t = U.uTime.value, busy = RH.busy(); bangs(dt, w, h);
  if (busy) return; const near = useNow(), m0 = RH.me; RH.near = near;
  for (const p of W.pins) { if (!seen(p)) { p.sc = null; continue; } p.d = Math.hypot(p.x - m0.x, p.y - m0.y - 1, p.z - m0.z); const s = p.sc = project(p.x, p.y, p.z); if (!s.ok) continue; const a = clamp(1.6 - p.d / 11) * (p.d < 5.5 ? 1 : .4); if (a < .03) continue; H.globalAlpha = a; const x = Math.round(s.x), y = Math.round(s.y), b = 13 + (Math.sin(t * 4 + p.x) * .5 + .5) * 2.5; H.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { H.moveTo(x + i * b, y + j * (b - 7)); H.lineTo(x + i * b, y + j * b); H.lineTo(x + i * (b - 7), y + j * b); } H.strokeStyle = INK; H.lineWidth = 7; H.lineCap = 'square'; H.stroke(); H.strokeStyle = p.veil ? RED : BONE; H.lineWidth = 3; H.stroke(); H.lineCap = 'butt'; } H.globalAlpha = 1;
  // the bar your hands would find
  const br = !m0.leap && !m0.lad && m0.bar(W, Math.sin(m0.face), Math.cos(m0.face)); if (br) { const s = project(br.x, br.y, br.z); if (s.ok) { H.strokeStyle = INK; H.lineWidth = 7; ring(s.x, s.y, 13); H.strokeStyle = BONE; H.lineWidth = 3; ring(s.x, s.y, 13); } }
  // how much is left of them, and what they've noticed
  for (const f of W.foes) { if (!f.J.root.visible) continue; const s = project(f.x, f.y + (f.top || 2.25), f.z); if (!s.ok) continue; if (f.say) glyph(f.say, s.x, s.y - 16, f.sayT > 0 ? 1 + f.sayT : 1, f.say === '!' ? RED : '#f2c230'); else if (f.wind > 0 && f.wind / f.windup > .38) glyph('!', s.x, s.y - 14, .8, RED); if (f.awake && f.hp > 0 && f.max > 1 && f.max < 40) { const n = Math.min(12, f.max), q = 7, x0 = s.x - n * q / 2; H.fillStyle = INK; H.fillRect(x0 - 3, s.y - 3, n * q + 5, 10); for (let i = 0; i < n; i++) { H.fillStyle = i < f.hp / f.max * n ? BONE : '#5a4a48'; H.fillRect(x0 + i * q, s.y, q - 2, 4); } } }
  if (near) { const s = project(near.x, near.y + (near.o.J ? 2.2 * near.o.hgt : near.o.kind ? .5 : 2.3), near.z); if (s.ok && !near.o.kind) { H.fillStyle = BONE; H.strokeStyle = INK; H.lineWidth = 5; H.lineJoin = 'miter'; const y = s.y + Math.sin(t * 5) * 2; H.beginPath(); H.moveTo(s.x - 9, y - 10); H.lineTo(s.x + 9, y - 10); H.lineTo(s.x, y + 3); H.closePath(); H.stroke(); H.fill(); } }
  for (const n of W.npcs) if (n.on && n.talk && (!near || near.o !== n) && (typeof n.fresh === 'function' ? n.fresh(RH.S) : n.fresh)) { const s = project(n.x, n.y + 2.1 * n.hgt, n.z); if (s.ok) { H.fillStyle = BONE; H.strokeStyle = INK; H.lineWidth = 2.5; H.beginPath(); H.moveTo(s.x - 15, s.y - 14); H.lineTo(s.x + 14, s.y - 16); H.lineTo(s.x + 15, s.y + 3); H.lineTo(s.x + 1, s.y + 4); H.lineTo(s.x - 5, s.y + 12); H.lineTo(s.x - 6, s.y + 4); H.lineTo(s.x - 14, s.y + 4); H.closePath(); H.fill(); H.stroke(); H.fillStyle = INK; for (let i = -1; i < 2; i++) { H.beginPath(); H.arc(s.x + i * 7.5, s.y - 5, 2.4, 0, 7); H.fill(); } } }
  const g = RH.goal; if (g) { const s = project(g.x, (g.y || 0) + 1, g.z), m = Math.hypot(g.x - RH.me.x, g.z - RH.me.z); G.at(g.x, (g.y || 0) + 1, g.z, V).applyMatrix4(G.cam.matrixWorldInverse); const front = V.z < 0; if (!s.ok || !front) { let a = Math.atan2(-V.y, V.x); if (!front && Math.abs(V.x) < 1) a = Math.PI / 2; const rx = w / 2 - 34, ry = h / 2 - 40, k = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6)), x = w / 2 + Math.cos(a) * k, y = h / 2 + Math.sin(a) * k; ears(x, y, a); } else if (m > 12) { ears(s.x, s.y - 24, null, clamp((m - 12) / 6)); } }
  if (I.touch && !RH.busy() && !(RH.S.f.thumb > 2.2)) {
    const f = RH.S.f, m = RH.me, t = performance.now() / 1000, lx = Math.max(96, innerWidth * .15), rx = innerWidth * .6, y = innerHeight - (innerHeight > innerWidth ? 190 : 105), k = (t % 2.2) / 2.2, e = k < .7 ? Math.sin(Math.min(1, k / .5) * PI / 2) : 1 - (k - .7) / .3, tag = (s, x, y2) => { H.font = '21px Cut'; H.textAlign = 'center'; const w = H.measureText(s).width + 18; H.fillStyle = INK; H.fillRect(x - w / 2, y2 - 13, w, 27); H.fillStyle = BONE; H.fillText(s, x, y2 + 8); };
    f.thumb = (f.thumb || 0) + Math.min(.05, Math.hypot(m.vx, m.vz) * .004); const dot = (x, y2) => { H.beginPath(); H.arc(x, y2, 17, 0, 7); H.fillStyle = BONE; H.fill(); H.strokeStyle = INK; H.lineWidth = 3; H.stroke(); };
    if (!I.stick) { H.setLineDash([9, 8]); H.strokeStyle = INK; H.lineWidth = 6; ring(lx, y, 46); H.strokeStyle = BONE; H.lineWidth = 2.6; ring(lx, y, 46); H.setLineDash([]); dot(lx + e * 38, y - e * 14); tag('WALK', lx, y + 68); }
    else if (RH.W.id !== 'home') { H.strokeStyle = INK; H.lineWidth = 6; H.beginPath(); H.moveTo(rx - 50, y); H.lineTo(rx + 50, y); H.stroke(); H.strokeStyle = BONE; H.lineWidth = 2.6; H.stroke(); dot(rx - 44 + e * 88, y); tag('TURN', rx, y + 40); }
  }
  if (I.stick) { const s = I.stick; H.strokeStyle = INK; H.lineWidth = 6; H.globalAlpha = .75; ring(s.x, s.y, 46); H.strokeStyle = BONE; H.lineWidth = 2.5; ring(s.x, s.y, 46); H.fillStyle = BONE; H.globalAlpha = .95; H.beginPath(); H.arc(s.x + s.dx, s.y + s.dy, 17, 0, 7); H.fill(); H.globalAlpha = 1; }
};
const glyph = (c, x, y, k, col) => { H.save(); H.translate(x, y); H.scale(k, k); H.rotate(-.08); H.font = '34px Cut'; H.textAlign = 'center'; H.lineJoin = 'miter'; H.lineWidth = 9; H.strokeStyle = INK; H.strokeText(c, 0, 0); H.fillStyle = col; H.fillText(c, 0, 0); H.restore(); };
// POW, and so on
const bangs = (dt, w, h) => { for (let i = RH.pows.length - 1; i >= 0; i--) { const p = RH.pows[i]; p.t += dt; if (p.t > .62) { RH.pows.splice(i, 1); continue; } const s = project(p.x, p.y, p.z); if (!s.ok) continue; const u = Math.min(1, p.t / .11), k = (u < 1 ? u * 1.25 : 1.25 - .25 * Math.min(1, (p.t - .11) / .08)) * (p.big ? 1.25 : .85) * (Math.min(w, h) < 500 ? .8 : 1), a = clamp((.62 - p.t) / .16); H.save(); H.globalAlpha = a; H.translate(s.x + p.r * 40, s.y - 14 - p.t * 26); H.rotate(p.r * .5); H.scale(k, k); H.font = '38px Cut'; H.textAlign = 'center'; const W2 = H.measureText(p.w).width / 2 + 16, n = 11; H.beginPath(); for (let j = 0; j < n * 2; j++) { const an = j / n * PI, q = j % 2 ? 1 : 1.42 + .2 * RH.rnd(j + p.r * 50); H[j ? 'lineTo' : 'moveTo'](Math.cos(an) * W2 * q, -12 + Math.sin(an) * 25 * q); } H.closePath(); H.lineJoin = 'miter'; H.lineWidth = 6; H.strokeStyle = INK; H.stroke(); H.fillStyle = p.c; H.fill(); H.fillStyle = INK; H.fillText(p.w, 0, 1); H.restore(); } };
const ring = (x, y, r) => { H.beginPath(); H.arc(x, y, r, 0, 7); H.stroke(); };
// a scrap of card, a little crooked
const tag = (x, y, s, f, c, a = 0, h = s) => { H.save(); H.translate(x, y); H.rotate(a); H.fillStyle = f; H.strokeStyle = c; H.lineWidth = 2.5; H.beginPath(); H.moveTo(-s, -h * .92); H.lineTo(s * .96, -h); H.lineTo(s, h * .94); H.lineTo(-s * .97, h); H.closePath(); H.fill(); H.stroke(); H.restore(); };
const ears = (x, y, a, al = 1) => { H.globalAlpha = al; H.fillStyle = BONE; H.strokeStyle = INK; H.lineWidth = 6; H.lineJoin = 'round'; H.beginPath(); for (const [i, p] of [[-9, 0], [-9, -8], [-11, -23], [-5, -24], [-2, -9], [2, -9], [6, -24], [11, -22], [9, -8], [9, 0], [5, 9], [-5, 9]].entries()) H[i ? 'lineTo' : 'moveTo'](x + p[0], y + p[1]); H.closePath(); H.stroke(); H.fill(); H.fillStyle = INK; for (const q of [-1, 1]) { H.beginPath(); H.moveTo(x + q * 6.5, y - 4); H.lineTo(x + q * 2, y - 2); H.lineTo(x + q * 5, y + 1.5); H.fill(); } if (a !== null) { H.save(); H.translate(x + Math.cos(a) * 27, y - 6 + Math.sin(a) * 27); H.rotate(a); H.fillStyle = INK; H.beginPath(); H.moveTo(12, 0); H.lineTo(-6, -11); H.lineTo(-6, 11); H.fill(); H.fillStyle = BONE; H.beginPath(); H.moveTo(7, 0); H.lineTo(-3, -6); H.lineTo(-3, 6); H.fill(); H.restore(); } H.globalAlpha = 1; };

RH.frame = (dt, draw = true) => {
  I.read(); const W = RH.W, S = RH.S; let g = dt; if (RH.stop > 0) { RH.stop -= dt; g = dt * .05; } U.uTime.value += g;
  const want = I.eye && !RH.busy() ? 1 : RH.forceEye || 0; RH.belief = damp(RH.belief, want, want ? 7 : 9, dt); if (want && !RH.forceEye && !RH.busy()) RH.me.addOb(3.4 * dt); else if (!RH.busy()) { let c = .22; for (const q of W.calm) if (Math.hypot(q.x - RH.me.x, q.z - RH.me.z) < q.r) c = q.k || 7; if (S.ob > 5) RH.me.addOb(-c * dt); }
  if (want && !RH.eyeWas) RH.audio.fx('eye'); RH.eyeWas = want; U.uBelief.value = RH.belief; RH.shock = damp(RH.shock, 0, 3, dt); const o = G.pOut.u; o.bel.value = RH.belief; o.ob.value = damp(o.ob.value, S.ob / 100, 3, dt); o.shock.value = RH.shock;
  if (!RH.paused) { const n = Math.max(1, Math.ceil(g / .034)); for (let i = 0; i < n; i++) { RH.me.step(g / n, W); W.step(g / n); } RH.swim.tick(g); } S.t += dt;
  if (I.use) { I.use = 0; if (!RH.busy() && RH.near) RH.near.fn(); } if (I.swap) { I.swap = 0; if (!RH.busy() && W.id !== 'home') RH.swap(); }
  camera(dt); G.lights(W.L, RH.shot ? look : RH.me, dt); G.bits.tick(g); W.roll(); W.drawTies(); if (draw) { G.draw(); if (RH.snap) snapNow(); marks(dt); } RH.dread.tick(g, W); RH.police.tick(g, W); RH.phone.tick(dt, W); RH.ui.tick(dt); RH.audio.tick(dt);
};
// fewer dots until it runs smoothly. If fewer dots didn't help, it wasn't the dots: put them back and leave it alone for a while
const COVER = { burrow: 1, board: 1, map: 1, menu: 1, dep: 1 }, tq = { on: 0, q: 1, ms: 0, rest: 0, n: 1 }; let cov = 0, half = false;
const fit = () => {
  if (RH.going || RH.ui.open) return; if (tq.on) { tq.on = 0; if (ema > tq.ms * .93) { G.q = tq.q; G.resize(); tq.rest = 30 * tq.n; tq.n *= 3; } try { localStorage.setItem('rh207q', G.q.toFixed(3)); } catch (e) { } return; }
  if ((tq.rest -= 2.2) > 0 || ema < 20.5) return; if (G.q <= .72 && ema > 24 && !G.noWet) { G.noWet = 1; G.pPlate.u.ssr.value = 0; return; } if (G.q > .5) { Object.assign(tq, { on: 1, q: G.q, ms: ema }); G.q = Math.max(.5, G.q * .84); G.resize(); }
};
const loop = (now) => {
  requestAnimationFrame(loop); const raw = now - last; if (I.touch && raw > 0 && raw < 9.5) return; last = now; if (document.hidden || !RH.W || RH.manual) return; const dt = clamp(raw / 1000, .001, .05); { const o = RH.ui.open; cov = o in COVER ? cov + dt : 0; if (cov > .4 || (o === 'phone' && (half = !half))) { RH.frame(dt, false); return; } } RH.frame(dt);
  ema = ema * .95 + Math.min(raw, 100) * .05; if ((tune += dt) > 2.2) { tune = 0; fit(); }
};
const backdrop = () => { RH.W = new RH.Area('title', 'in'); RH.me.J.root.visible = false; RH.locked = true; RH.shot = { pos: [34, 7, 19], look: [22, 1.4, -4], cut: true, k: 1, fit: 1 }; };
// ---- getting about. New threads are further down: you fall to the city's own floors, and fly to everywhere else
RH.travel = async (id) => {
  const S = RH.S, n = S.nodes[id], W = RH.W, m = RH.me; if (!n || RH.going || W.nodeId === id) return; S.cur = id; const th = RH.theory(n), hs = W.def.set, far = RH.FAR.includes(th.set) && !(hs && (hs === th.set || RH.VIA[hs] === th.set || RH.VIA[th.set] === hs)); RH.thin();
  if (W.exit && Math.hypot(W.exit.x - m.x, W.exit.z - m.z) < 5 && (G.R || W.exit.to)) { RH.locked = true; m.jump = { a: { x: m.x, y: m.y, z: m.z }, b: W.exit.to || { x: W.exit.x, y: -9, z: 11 }, t: 0 }; RH.audio.fx('hop'); await wait(230); RH.locked = false; }
  // somewhere new: you go out and find it. Unless you're down there already, and then you just keep going
  if (!n.seen && !W.nodeId && W.id !== 'city') { if (W.id === 'home') await RH.areas.home.leave(W); return RH.go('city', W.id === 'home' ? 'sill' : 'hole'); }
  if (!n.seen && W.id === 'city') { RH.save(); return RH.ui.toast(`It’s ${RH.spotFor(th.set).n}. Follow the rabbit.`, 3.5); }
  if (W.id === 'home') await RH.areas.home.leave(W);
  return RH.go(n.seen ? id : far ? 'plane' : 'dive', 'in', { slow: !n.seen });
};
RH.kids = (n) => Object.values(RH.S.nodes).filter(q => q.up === n.id);
RH.deeper = () => {
  const S = RH.S, n = S.nodes[RH.W.nodeId], q = RH.shots(n).length; if (!RH.proved(n)) return RH.ui.toast(q < 2 ? `You can’t go deeper until you’ve proved something. ${2 - q} more ${q ? 'photograph' : 'photographs'}.` : 'You’ve got the photographs. Join two of them up on the BOARD.');
  const l = [...RH.kids(n).reverse(), ...Object.values(S.nodes).reverse()], t = l.find(k => !k.seen) || l.find(k => k.id !== n.id && RH.proved(k) < 3) || l[0]; RH.ui.burrow(t.id);
};
// Dana always picks up
RH.dana = () => RH.scene(async () => { const S = RH.S, l = RH.story.calls, i = S.f.calls = (S.f.calls || 0) + 1, c = l[i <= l.length ? i - 1 : 2 + Math.floor(Math.random() * (l.length - 2))], m = RH.me; m.face = Math.PI; RH.audio.fx('ring'); await wait(500); await RH.chat(c.map(([w, s]) => [w, s.replace('{D}', RH.cur().d * 3 + 1)])); S.ob = 4; RH.ui.toast('You feel a bit better. The eye closes.'); });
RH.toTitle = async () => { RH.save(); await lids(0, 700); RH.W.drop(); RH.ui.say(null); RH.me.pose = null; backdrop(); RH.audio.scene('title'); RH.ui.title(true); lids(1, 1400); };
RH.boot = async () => {
  const cv = $('#view'); hud = $('#marks'); H = hud.getContext('2d'); try { G.init(cv); } catch (e) { $('#boot').textContent = 'This game needs WebGL 2, and this browser won’t give it any.'; return; }
  RH.makeSky(); RH.me.init(); I.init(hud); addEventListener('resize', () => G.resize()); const had = RH.load(); RH.begin(); RH.setsReady(); RH.ui.init(); backdrop(); G.pOut.u.wake.value = 0; RH.ready = true; try { await Promise.all([document.fonts.load('20px Cut'), document.fonts.load('20px Note')]); } catch (e) { } last = performance.now(); requestAnimationFrame(loop); $('#boot').remove(); RH.ui.title(had && RH.S.f.start); lids(1, 1800);
};
let wl = null; RH.awake = async () => { if (!I.touch || document.hidden) return; try { if (!wl || wl.released) wl = await navigator.wakeLock.request('screen'); } catch (e) { } };
RH.fill = () => { if (I.touch && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches && !navigator.standalone) try { const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); p && p.catch(() => { }); } catch (e) { } };
document.addEventListener('visibilitychange', () => { RH.awake(); last = performance.now(); if (document.hidden) RH.save(); });
})();
