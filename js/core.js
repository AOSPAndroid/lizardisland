// Small shared helpers, the save, and input that reads the same from fingers, mouse and keys.
(() => {
window.RH = window.RH || {};
RH.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v; RH.lerp = (a, b, k) => a + (b - a) * k; RH.damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
RH.rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
RH.ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
RH.$ = (s) => document.querySelector(s);
RH.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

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
const ptr = {};
I.init = (el) => {
  const down = (e) => { if (e.target !== el) return; e.preventDefault(); RH.audio && RH.audio.wake(); const p = ptr[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mode: '' }; I.touch = e.pointerType !== 'mouse';
    try { el.setPointerCapture(e.pointerId); } catch (_) { }
    if (!RH.ready || RH.busy()) { p.mode = 'ui'; RH.tapUI && RH.tapUI(); return; }
    if (I.touch && p.x < innerWidth * .52 && !I.stick) { p.mode = 'stick'; I.stick = { x: p.x, y: p.y, dx: 0, dy: 0 }; }
    else p.mode = 'turn'; };
  const move = (e) => { const p = ptr[e.pointerId]; I.hx = e.clientX; I.hy = e.clientY; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.mode === 'stick') { const s = I.stick, R = 46; s.dx += dx; s.dy += dy; const l = Math.hypot(s.dx, s.dy); if (l > R) { s.x += s.dx * (1 - R / l); s.y += s.dy * (1 - R / l); s.dx *= R / l; s.dy *= R / l; } }
    else if (p.mode === 'turn') { I.turn += dx * (I.touch ? .0075 : .005); I.tilt += dy * (I.touch ? .005 : .0035); } };
  const up = (e) => { const p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId];
    if (p.mode === 'stick') I.stick = null;
    if (p.mode !== 'ui' && e.type !== 'pointercancel' && performance.now() - p.t < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 10) RH.tapWorld(p.x, p.y, p.mode); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat) return; I.keys[e.code] = 1; I.touch = false; RH.audio && RH.audio.wake(); if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault(); if (RH.keyUI && RH.keyUI(e)) return; if (e.code === 'KeyE' || e.code === 'Enter') I.use = 1; if (e.code === 'Space') I.hop = 1; if (e.code === 'KeyJ' || e.code === 'KeyX') I.hit = 1; if (e.code === 'KeyR') I.swap = 1; if (e.code === 'KeyT') RH.ui.arms(); if (e.code === 'KeyH') RH.ui.keys = !(RH.ui.keys ?? RH.S.t < 45); if (e.code === 'KeyM') RH.ui.map(); if (e.code === 'KeyB' || e.code === 'Tab') RH.ui.board(); if (e.code === 'KeyF') RH.ui.phone(); if (e.code === 'KeyP') RH.phone.open(); });
  addEventListener('keyup', e => { I.keys[e.code] = 0; }); addEventListener('blur', () => { I.keys = {}; I.stick = null; I.eyeBtn = false; });
};
I.read = () => { const k = I.keys; let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), y = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); if (I.stick) { x = I.stick.dx / 46; y = I.stick.dy / 46; } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } else if (l < .16) x = y = 0; I.mx = x; I.my = y; I.eye = !!(k.ShiftLeft || k.ShiftRight || k.KeyQ || I.eyeBtn); };
})();
