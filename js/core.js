// Small shared helpers, the save, and input that reads the same from fingers, mouse and keys.
(() => {
window.RH = window.RH || {};
RH.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v; RH.lerp = (a, b, k) => a + (b - a) * k; RH.damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
RH.rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
RH.ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
RH.$ = (s) => document.querySelector(s);
RH.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

Math.hypot = (a, b = 0, c = 0, d = 0) => Math.sqrt(a * a + b * b + c * c + d * d); // the browser's own is very careful, very slow, and leaves something to throw away every time
const KEY = 'rabbithole207';
RH.fresh = () => ({ v: 2, f: {}, nodes: {}, cur: null, nn: 0, salt: 1 + Math.floor(Math.random() * 1e6), clues: {}, area: 'home', spawn: 'bed', ob: 8, t: 0, read: {}, opt: { sound: true, shake: true } });
RH.S = RH.fresh();
// the language: index.html picks js/ or fr/, so changing it means saving and starting again
RH.french = document.documentElement.lang === 'fr';
RH.speak = (l) => { let h = ''; try { localStorage.setItem('rh207lang', l); } catch (e) { h = l; } if (RH.ui.open !== 'title') RH.save(); if (location.hash || h) location.hash = h; location.reload(); };
// there's no bottom, but there is a limit to what a browser keeps: when it's full, the oldest photographs fade to a plain card
const FADED = 'data:image/gif;base64,R0lGODlhAQABAIAAALOYcAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
RH.save = () => { for (let i = 0; i < 40; i++) { try { return localStorage.setItem(KEY + (RH.slot || ''), JSON.stringify(RH.S)); } catch (e) { const l = Object.keys(RH.S.clues).filter(k => RH.S.clues[k].length > 200), q = (k) => +k.split(':')[0].slice(1); if (l.length < 7) return; for (const k of l.sort((a, b) => q(a) - q(b)).slice(0, Math.max(6, Math.min(l.length - 6, l.length >> 2)))) RH.S.clues[k] = FADED; } } };
RH.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY + (RH.slot || ''))); if (s && s.v === 2) { RH.S = Object.assign(RH.fresh(), s); return true; } } catch (e) { } return false; };
RH.wipe = () => { const o = RH.S.opt; RH.S = RH.fresh(); RH.S.opt = o; RH.begin(); try { localStorage.removeItem(KEY + (RH.slot || '')); } catch (e) { } };

// ---- input. The left of the screen walks, the right turns the camera, and a quick tap hits whatever's in front of you.
const I = RH.in = { mx: 0, my: 0, turn: 0, tilt: 0, eye: false, keys: {}, stick: null, use: 0, hop: 0, hit: 0, swap: 0, touch: matchMedia('(pointer:coarse)').matches };
let ptr = {}; I.looks = 0; I.sx = I.sy = 0;
I.init = (el) => {
  // with a mouse: click into the picture and it's yours. Move to look, left hits, right LOOKs, the wheel changes hands, Esc lets go
  const held = () => document.pointerLockElement === el, spin = (dx, dy, k) => { I.turn += dx * k; I.tilt += dy * k * (RH.S.opt.inv ? -.8 : .8); I.lookT = performance.now(); }, px = () => 3.4 / Math.max(360, Math.min(innerWidth, 900)) * (RH.S.opt.look || 1);
  // how many thumbs are on the looking side. One that's down and still is still in charge
  const count = () => { I.looks = 0; for (const k in ptr) if (ptr[k].mode === 'turn') I.looks++; }, stick = (p) => { p.mode = 'stick'; I.stick = { x: p.x, y: p.y, dx: 0, dy: 0 }; }; let mine = 0, no = 0, had = 0;
  // only a click that gets refused counts: browsers always say no to a page that asks by itself
  I.grab = (auto) => { if (I.touch || held() || !el.requestPointerLock || auto && I.nolock) return; try { const r = el.requestPointerLock(); if (r && r.catch) r.catch(() => { if (!auto && ++no > 3) I.nolock = true; }); } catch (_) { I.nolock = true; } };
  // the whole screen. Esc lets go of that too, so the next click into the picture takes it back, until it's switched off
  const D = document, R = D.documentElement; I.canFull = () => !!(R.requestFullscreen && D.fullscreenEnabled); I.isFull = () => !!(D.fullscreenElement || I.wantFull);
  I.full = (on) => { I.wantFull = on; try { const r = on ? D.fullscreenElement ? 0 : R.requestFullscreen({ navigationUI: 'hide' }) : D.fullscreenElement ? D.exitFullscreen() : 0; if (r && r.catch) r.catch(() => { I.wantFull = false; }); } catch (_) { I.wantFull = false; } };
  document.addEventListener('pointerlockchange', () => { I.lock = held(); if (I.lock) { no = 0; I.nolock = false; had = 1; return; } I.eyeBtn = false; if (!mine && RH.ready && !RH.busy() && document.hasFocus()) RH.ui.menu(); mine = 0; });
  // a page that won't lend out the mouse still turns with it
  I.poll = (dt) => { if (I.touch) return; const need = RH.busy() && (RH.ui.open || document.querySelector('#say .opts')); if (I.lock && need) { mine = 1; document.exitPointerLock(); } else if (!I.lock && had && !RH.busy() && !I.nolock && (I.gt = (I.gt || 0) - dt) < 0) { I.gt = 1.4; I.grab(1); } if (I.nolock && !RH.busy() && I.hx !== undefined) { const u = I.hx / innerWidth, e = u < .04 ? u / .04 - 1 : u > .96 ? (u - .96) / .04 : 0; if (e && I.over) I.turn += e * 2.4 * dt; } };
  document.addEventListener('mousemove', (e) => { if (I.touch || !RH.ready || RH.busy() || !(I.lock || I.nolock)) return; const j = Math.hypot(e.movementX, e.movementY), q = j > 260 && j > 6 * (I.mj || 0) + 60 ? 0 : 1; I.mj = j; I.over = e.target === el || I.lock; if (I.over) spin(e.movementX * q, e.movementY * q, .0024 * (RH.S.opt.look || 1)); });
  document.addEventListener('mouseup', (e) => { if (e.button === 2) I.eyeBtn = false; }); el.addEventListener('wheel', (e) => { e.preventDefault(); if (RH.busy() || Math.abs(e.deltaY) < 4 || performance.now() - (I.wh || 0) < 260) return; I.wh = performance.now(); I.swap = 1; }, { passive: false });
  const down = (e) => { if (e.target !== el && !held()) return; e.preventDefault(); RH.audio && RH.audio.wake(); if (e.pointerType === 'mouse') { I.touch = false; if (!RH.ready || RH.busy()) { RH.tapUI && RH.tapUI(); return; } if (!held()) { I.grab(); if (I.wantFull && !document.fullscreenElement) I.full(true); } return; } const p = ptr[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mode: '', at: e.timeStamp, vx: 0, vy: 0 }; I.touch = e.pointerType !== 'mouse';
    try { el.setPointerCapture(e.pointerId); } catch (_) { }
    if (!RH.ready || RH.busy()) { p.mode = 'ui'; RH.tapUI && RH.tapUI(); return; }
    if (I.touch && p.x < innerWidth * .52 && !I.stick) stick(p);
    else { p.mode = 'turn'; I.sx = I.sy = 0; count(); } };
  const move = (e) => { const p = ptr[e.pointerId]; I.hx = e.clientX; I.hy = e.clientY; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    // down since before somebody stopped talking: it's yours again as soon as it moves
    if (p.mode === 'ui' && RH.ready && !RH.busy() && Math.hypot(p.x - p.x0, p.y - p.y0) > 8) { if (p.x0 < innerWidth * .52 && !I.stick) stick(p); else { p.mode = 'turn'; count(); } }
    if (p.mode === 'stick') { if (!I.stick) I.stick = { x: p.x, y: p.y, dx: 0, dy: 0 }; const s = I.stick, R = 46; s.dx += dx; s.dy += dy; const l = Math.hypot(s.dx, s.dy); if (l > R) { s.x += s.dx * (1 - R / l); s.y += s.dy * (1 - R / l); s.dx *= R / l; s.dy *= R / l; } }
    else if (p.mode === 'turn') { const t = Math.max(1, e.timeStamp - p.at), u = Math.min(1, t / 40), q = Math.hypot(dx, dy) / t / Math.max(360, Math.min(innerWidth, 900)) * 1000, f = q < .9 ? 0 : Math.min(1, (q - .9) / 2.2), k = px() * (1 + .45 * f * f * (3 - 2 * f)); p.at = e.timeStamp; p.vx += (dx * k / t - p.vx) * u; p.vy += (dy * k / t - p.vy) * u; spin(dx, dy, k); } };
  const up = (e) => { const p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId]; count();
    // let go of on the move, it takes a moment to stop
    if (p.mode === 'turn' && !I.looks && e.type === 'pointerup' && e.timeStamp - p.at < 40 && !RH.busy()) { I.sx = p.vx * 1000; I.sy = p.vy * 1000 * (RH.S.opt.inv ? -.8 : .8); const l = Math.hypot(I.sx, I.sy); if (l > 3.5) { I.sx *= 3.5 / l; I.sy *= 3.5 / l; } }
    if (p.mode === 'stick') I.stick = null;
    if (p.mode !== 'ui' && e.type !== 'pointercancel' && performance.now() - p.t < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 10) RH.tapWorld(p.x, p.y, p.mode); };
  el.addEventListener('mousedown', (e) => { if (I.touch || !RH.ready || RH.busy() || !(held() || I.nolock)) return; if (e.button === 2) I.eyeBtn = true; else if (e.button === 0 && !(performance.now() - (I.lt || 0) < 120)) { if (held()) RH.tapWorld(innerWidth / 2, innerHeight / 2, 'aim'); else RH.tapWorld(e.clientX, e.clientY, 'aim'); } });
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
  // the glasses go on with the key left of Z, whatever's printed on it: A in France, Q in most other places
  I.isM = (e) => e.code === 'KeyM' || /^m$/i.test(e.key || ''); /* the M's somewhere else on a French one */ let qk = /^fr\b/i.test(navigator.language || '') ? 'A' : 'Q'; try { qk = localStorage.getItem('rh207qk') || qk; } catch (e) { } const setQ = (v) => { if (v === qk) return; qk = v; try { localStorage.setItem('rh207qk', v); } catch (e) { } }; RH.eyeKey = () => qk;
  try { navigator.keyboard.getLayoutMap().then(m => { const v = (m.get('KeyQ') || '').toUpperCase(); if (/^[A-Z]$/.test(v)) setQ(v); }).catch(() => { }); } catch (e) { } addEventListener('keydown', e => { const v = (e.key || '').toUpperCase(); if (e.code === 'KeyQ' && /^[A-Z]$/.test(v)) setQ(v); else if (e.code === 'KeyW' && v === 'Z') setQ('A'); else if (e.code === 'KeyW' && v === 'W') setQ('Q'); }, true);
  addEventListener('keydown', e => { if (e.repeat) return; I.keys[e.code] = 1; I.touch = false; RH.audio && RH.audio.wake(); if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault(); if (RH.keyUI && RH.keyUI(e)) return; if (e.code === 'KeyE' || e.code === 'Enter') I.use = 1; if (e.code === 'Space') I.hop = 1; if (e.code === 'KeyJ' || e.code === 'KeyX') I.hit = 1; if (e.code === 'KeyR') I.swap = 1; if (e.code === 'KeyT') RH.ui.arms(); if (e.code === 'KeyH') RH.ui.keys = !(RH.ui.keys ?? RH.S.t < 45); if (I.isM(e)) RH.ui.map(); if (e.code === 'KeyB' || e.code === 'Tab') RH.ui.board(); if (e.code === 'KeyF') RH.ui.phone(); if (e.code === 'KeyP') RH.phone.open(); });
  addEventListener('keyup', e => { I.keys[e.code] = 0; }); addEventListener('blur', () => { I.keys = {}; I.stick = null; I.eyeBtn = false; ptr = {}; I.looks = I.sx = I.sy = 0; });
};
I.ease = (dt) => { if (!I.sx && !I.sy) return; const q = (1 - Math.exp(-20 * dt)) / 20; I.turn += I.sx * q; I.tilt += I.sy * q; I.sx *= 1 - q * 20; I.sy *= 1 - q * 20; if (Math.abs(I.sx) + Math.abs(I.sy) < .04 || RH.busy()) I.sx = I.sy = 0; };
I.read = (dt) => { if (I.poll) I.poll(dt); I.ease(dt); const k = I.keys; let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); if (I.stick) { x = I.stick.dx / 46; y = I.stick.dy / 46; } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } else if (l < .16) x = y = 0; I.mx = x; I.my = y; I.eye = !!(k.KeyQ || I.eyeBtn); };
})();
