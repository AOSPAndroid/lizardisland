// How often there's a picture. As often as the screen changes, if it can be kept up; if not, every second time (or third), so it's always even. Never a bit of one and a bit of the other
// The screen's own rate can't be asked for, only watched: when nothing was drawn, the next call comes exactly one screen later
(() => {
const P = RH.pace = { ms: 1000 / 60, d: 1, s: 0, T: 1000 / 60, k: 1, L: [1], chase: 0, fps: 0, cost: 0, hz: 60 }, KEY = 'rh207rate'; RH.room = 1; RH.dt = 1 / 60; RH.b1 = RH.b2 = 1;
let prev = 0, at = 0, drew = 0, seen = false, all = [], clean = [], n = 0, slow = 0, quick = 0, probe = 0, pn = 0, pt = 0, pw = 20e3, err = 0, bad = 0, good = 0, up = 90, rest = 0, trying = 0, low = 0, cg = 0, was = '', W0 = null; const place = {}, DR = [];
// the shortest gaps, averaged: a late one's no news, and some browsers only tell the time to the nearest thousandth
const beat = (l) => { const s = [...l].sort((a, b) => a - b), m = s[Math.floor(s.length * .2)]; let a = 0, c = 0; for (const v of s) if (v > m * .8 && v < m * 1.25) { a += v; c++; } return a / c; };
// which ones to draw, best first: 1's all of them. The last is the nearest there is to sixty
const steps = () => { const hz = P.hz = 1000 / P.ms, l = []; for (let d = 1; d < 9; d++) { if (hz / d > 172) continue; l.push(d); if (hz / d < 76) break; } P.L = l; };
const set = (s) => { P.s = Math.min(s, P.L.length - 1); P.d = P.L[P.s]; P.T = P.d * P.ms; P.k = P.T / (1000 / 60); P.chase = P.s < P.L.length - 1; RH.room = Math.min(1, P.k); bad = good = 0; all = []; };
const saving = () => RH.S.opt.slow || low;
const know = (ms) => { P.ms = ms; const o = Math.round(P.hz); steps(); if (!seen || Math.abs(o - P.hz) > 4) { seen = true; let s = 0; try { const [h, v] = (localStorage.getItem(KEY) || '').split('|'); if (Math.abs(h - P.hz) < 5) s = +v || 0; } catch (e) { } rest = s ? 60 : 0; for (const k in place) delete place[k]; set(saving() ? 9 : s); } else set(P.s); };
const keep = () => { try { localStorage.setItem(KEY, Math.round(P.hz) + '|' + P.s); } catch (e) { } if (RH.W) place[RH.W.id] = P.s; };
if (navigator.getBattery) navigator.getBattery().then(b => { const f = () => { low = !b.charging && b.level <= .2 ? 1 : 0; }; b.onlevelchange = b.onchargingchange = f; f(); }).catch(() => { });
P.saving = saving; const near = (v) => { P.ms += (v - P.ms) * .1; P.T = P.d * P.ms; P.hz = 1000 / P.ms; };
const look = (now) => { if (now - pt < pw && pt || probe) return false; slow = 0; pt = now; probe = 16; clean = []; return true; };
// asked every time the screen comes round. True: it's time for one
P.due = (now) => {
  const g = now - prev; prev = now; if (g > 2 && g < 60) { all.push(g); if (all.length > 60) all.shift(); if (!drew) { cg++; clean.push(g); if (clean.length > 40) clean.shift(); } } drew = 0;
  if (++n % 30 === 0) {
    if (!seen) { if (clean.length > 11) know(beat(clean)); else if (!probe) probe = 30; } else if (all.length > 29) {
      const a = beat(all); if (P.d > 1 && cg > 5 && clean.length > 11) { const c = beat(clean); if (Math.abs(c - P.ms) > P.ms * .15) { if (++quick > 1) { quick = 0; know(c); } } else { quick = 0; near(c); } }
      else if (a < P.ms * .85) { if (++quick > 1) { quick = 0; know(a); } } else { quick = 0; if (a < P.ms * 1.1) near(a); slow = a > P.ms * 1.3 ? slow + 1 : 0; if (slow > 1) look(now); }
    } cg = 0;
  }
  if ((saving() ? 1 : 0) !== was) { was = saving() ? 1 : 0; set(was ? 9 : 0); }
  // is it us, or is it the screen? (It's another one now, or the phone's saving itself.) Leave every other one out for a moment, and see how long nothing takes
  if (probe) { if (--probe === 0 && clean.length > 4) { const c = beat(clean); if (c > P.ms * 1.2) { pw = 20e3; know(c); } else pw = Math.min(6e5, pw * 2); } if (probe & 1) return false; }
  return P.d === 1 || now - at >= (P.d - .5) * P.ms || now < at;
};
// how long it's been, for the game. Whole screens, as that's when it'll be seen; what's lost by that is given back a little at a time
P.took = (now) => {
  const raw = now - at; at = now; drew = 1; DR.push(now); while (DR.length > 400 || now - DR[0] > 1000) DR.shift(); P.fps = DR.length > 1 ? (DR.length - 1) * 1000 / (now - DR[0]) : 0; if (raw > 250) { err = 0; return raw; }
  const q = Math.max(1, Math.round(raw / P.ms)) * P.ms; if (!seen || Math.abs(q - raw) > P.ms * .22) return raw; err += raw - q; const e = Math.max(-P.ms * .1, Math.min(P.ms * .1, err * .1)); err -= e; return q + e;
};
// how the last second or so went. l: how long each took. True: something's been changed, so there's nothing more to do about it for now
P.judge = (l, sec) => {
  if (RH.W !== W0) { W0 = RH.W; const s = place[W0.id]; if (s !== undefined && s !== P.s && !saving()) { set(s); return true; } if (P.s && rest > 20 && !saving()) rest = 20; }
  let m = 0, all1 = 0; for (const v of l) { all1 += v; if (v > P.T + P.ms * .5) m += v - P.T; } m /= all1; // m: how much of the time was spent waiting for a late one
  if (saving()) return false; rest -= sec;
  if (P.chase) {
    if (m > (1000 / (P.L[P.s + 1] * P.ms) < 50 ? .2 : .1)) { if (good > 60) up = Math.max(90, up / 3); good = 0; if (++bad < 3 && !(trying && m > .3)) return true; if (all.length > 20 && beat(all) > P.ms * 1.3 && look(prev)) return true; // the picture's never made any worse to get there: it's the same one, half as often
      rest = up; up = Math.min(1800, up * 3); trying = 0; set(P.s + 1); keep(); return true; }
    bad = 0; if (m < .05 && (good += sec) > 8) { if (trying) { trying = 0; keep(); } if (good > 600) up = 90; }
  }
  if (P.s && rest <= 0 && m < .04 && !trying && P.cost < P.L[P.s - 1] * P.ms * .7) { trying = 1; set(P.s - 1); return true; } return false;
};
P.spent = (ms) => { P.cost += (ms - P.cost) * .05; };
// what needn't be done for every picture is done every other one, once there are more than about eighty a second: b1 and b2 take turns. At sixty it's always both
let a1 = .012, a2 = .012; P.tick = (dt) => { RH.dt = dt; a1 += dt; a2 += dt; RH.b1 = a1 > .0115 ? 1 : 0; if (RH.b1) a1 = 0; RH.b2 = a2 > .0115 && !(RH.b1 && dt < .0115) ? 1 : 0; if (RH.b2) a2 = 0; };
// k of the way there each sixtieth of a second, whatever a picture takes
RH.per = (k, dt = RH.dt) => 1 - Math.pow(1 - k, dt * 60);
})();
