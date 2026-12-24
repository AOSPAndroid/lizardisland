// Something's wrong with the world. It's been wrong the whole time: it's only got careless. Time sticks, people repeat, and somebody types to you.
(() => {
const T = THREE, G = RH.gfx, D = RH.dread, EV = D.EV, { clamp, damp } = RH, PI = Math.PI, S = () => RH.S, hyp = Math.hypot, pick = (l) => l[Math.floor(Math.random() * l.length)]; void T;
RH.glt = 0; RH.halt = 0; let sky = 0, skyT = 0;
const o = () => G.pOut.u, off = (x, y, z) => !RH.project(x, y, z).ok, face = (p) => Math.atan2(RH.me.x - p.x, RH.me.z - p.z), fight = (W) => W.foes.some(f => f.awake || f.state === 'walk');
const spot = (W, a, b, fn, fan = 0) => { const m = RH.me, y = W.view.yaw + PI; for (let i = 0; i < 40; i++) { const an = fan ? y + (Math.random() - .5) * fan : Math.random() * 6.28, d = a + Math.random() * (b - a), x = m.x + Math.sin(an) * d, z = m.z + Math.cos(an) * d, g = W.ground(x, m.y + .6, z, .3); if (Math.abs(g - m.y) > .8 || W.around(x, z).some(s => !s.off && x > s.x0 - .5 && x < s.x1 + .5 && z > s.z0 - .5 && z < s.z1 + .5 && s.y1 > g + .5 && s.y0 < g + 1.8)) continue; if (!fn || fn(x, g, z)) return { x, y: g, z }; } return null; };

// ---- somebody typing. It's small, it's green, and it's only ever right
let el = null, q = [], cur = null, ct = 0; const LN = RH.lines = [
  'il n’est pas 2:07', 'ils t’entendent lire ça', 'l’homme de gauche est déjà passé deux fois', 'ne compte pas les fenêtres', 'tu as déjà eu cette conversation', 'la pluie s’arrête là où tu ne regardes plus', 'personne ici n’a jamais éternué', 'essaie un mur', 'qui t’a appris à marcher', 'ton appart n’a pas de porte d’entrée. penses-y', 'on t’a laissé sortir pour une raison', 'l’un d’eux, c’est toi', 'méfie-toi de la lune', 'ça coûte moins cher quand tu fermes les yeux', 'cette rue ne sert que le mardi', 'ils corrigent. dépêche-toi', 'tu chauffes', 'continue de descendre'
];
const show = RH.typed = (t, k = 4.4) => { if (q.length < 2) q.push([t, k]); };
const type = (dt) => {
  if (!el) { el = RH.el('div', '', ''); el.id = 'typed'; document.body.append(el); } if (!cur) { if (q.length && !RH.busy()) { cur = { t: q[0][0], k: q.shift()[1], n: 0 }; ct = 0; el.style.display = 'block'; } return; }
  ct += dt; const n = Math.min(cur.t.length, Math.floor(ct * 21)); if (n !== cur.n) { cur.n = n; el.textContent = '> ' + cur.t.slice(0, n) + '█'; if (n % 2) RH.audio.fx('key'); } const end = cur.t.length / 21 + cur.k; el.style.opacity = RH.busy() ? 0 : clamp((end - ct) * 2); if (ct > end) { cur = null; el.style.display = 'none'; el.textContent = ''; }
};
let li = -1; D.say = () => { const W = RH.W, n = RH.reveal.near && RH.reveal.near(W); if (n && Math.random() < .7) return show(RH.in.touch ? 'il y a une porte dans le mur, tout près. maintiens VOIR' : 'il y a une porte dans le mur, tout près. maintiens MAJ', 6); if (li < 0) li = Math.floor(Math.random() * LN.length); show(LN[li = (li + 1 + Math.floor(Math.random() * 5)) % LN.length]); };

// ---- things it does when it's tired
Object.assign(EV, {
  // everything stops, except you
  halt: { l: 0, w: 3, any: 1, on: (W) => { if (fight(W) || W.npcs.length < 2) return null; let t = 0, k = 0; const l = W.npcs.filter(n => n.on && n.J.root && hyp(n.x - RH.me.x, n.z - RH.me.z) < 30), was = []; RH.halt = 3.1; RH.audio.fx('stop'); RH.audio.still = 1; return (dt) => { t += dt; if (t > 1.5 && !k) { k = 1; for (const n of l) { was.push(n.J.root.rotation.y); n.J.root.rotation.y = face(n); if (n.J.head) n.J.head.rotation.set(0, 0, 0); } RH.audio.fx('tick'); } if (t < 3.1 && RH.halt > 0) return; RH.halt = 0; RH.audio.still = 0; if (k) l.forEach((n, i) => { n.J.root.rotation.y = was[i]; }); RH.audio.fx('go'); if (!S().f.halt1) { S().f.halt1 = 1; RH.ui.toast('Personne d’autre n’a rien vu.', 3); } return true; }; } },
  // the same man, going the same way, dropping the same thing
  vu: { l: 0, w: 3, any: 1, on: (W) => { const m = RH.me; let A = null, B = null; for (let i = 0; i < 14 && !B; i++) { A = spot(W, 7, 11, null, 1.6); if (!A) return null; const y = W.view.yaw + (Math.random() < .5 ? PI / 2 : -PI / 2); for (const d of [13, 10, 8]) { const x = A.x + Math.sin(y) * d, z = A.z + Math.cos(y) * d; let ok = 1; for (let k = 1; k <= 10 && ok; k++) { const a = A.x + (x - A.x) * k / 10, b = A.z + (z - A.z) * k / 10, p = { x: a, y: A.y, z: b }; if (Math.abs(W.ground(a, A.y + .3, b) - A.y) > .35) ok = 0; W.push(p, .35, 1.8); if (hyp(p.x - a, p.z - b) > .05) ok = 0; } if (ok) { B = { x, z }; break; } } } if (!B) return null; const J = RH.cast.op(Math.floor(Math.random() * 9)), L = hyp(B.x - A.x, B.z - A.z), f = Math.atan2(B.x - A.x, B.z - A.z), N = 3; W.root.add(J.root); let t = 0, n = 0; const gone = () => { W.root.remove(J.root); return true; }; void m; return (dt) => { t += dt; const u = t * 1.9 / L; if (u >= 1) { J.root.visible = false; if (t > L / 1.9 + 1.1) { n++; if (n >= N) return gone(); t = 0; RH.glt = Math.max(RH.glt, .35); RH.audio.fx('zap'); if (n === 1) RH.ui.toast('Ça, tu l’as déjà vu.', 2.4); if (n === 2) RH.ui.toast(pick(['Encore. Le même pas, la même toux.', 'Ça fait trois fois. Ils ne font même plus d’efforts.']), 3); } return; } J.root.visible = true; J.root.position.set(A.x + (B.x - A.x) * u, A.y, A.z + (B.z - A.z) * u); J.root.rotation.y = f; RH.pose(J, { k: 'run', v: .3 }, t, dt); if (hyp(J.root.position.x - RH.me.x, J.root.position.z - RH.me.z) < 1 && !RH.busy()) { RH.glt = 1; RH.audio.fx('zap'); return gone(); } }; } },
  // the picture comes off for a second
  rip: { l: 0, w: 2, any: 1, on: () => { let t = 0; RH.audio.fx('zap'); RH.glt = 1; return (dt) => { t += dt; if (t > .5 && t - dt <= .5 && Math.random() < .5) RH.glt = 1; return t > 1.4; }; } },
  // men, at a distance, all facing you
  suits: { l: .16, w: 3, any: 1, on: (W) => { const n = 1 + (Math.random() < .5) + (RH.truths() > 6), l = []; for (let i = 0; i < n; i++) { const p = i ? { x: l[0].x + i * 1.25, y: l[0].y, z: l[0].z } : spot(W, 13, 20, null, 1.5); if (!p) return null; if (i && Math.abs(W.ground(p.x, p.y + .4, p.z) - p.y) > .2) break; p.J = RH.cast.watcher(i); p.J.root.position.set(p.x, p.y, p.z); W.root.add(p.J.root); l.push(p); } RH.audio.fx('near'); D.at = l[0]; let t = 0, sn = 0; return (dt) => { t += dt; let end = t > 20; for (const p of l) { p.J.root.rotation.y = face(p); RH.pose(p.J, { k: 'idle', v: 0 }, 0, dt); if (hyp(p.x - RH.me.x, p.z - RH.me.z) < 7.5) end = 1; if (!off(p.x, p.y + 1, p.z)) sn = 1; } if (sn && t > 4 && l.every(p => off(p.x, p.y + 1, p.z))) end = 2; if (!end) return; if (end === 1) { RH.glt = .8; RH.audio.fx('zap'); if (!S().f.suits) { S().f.suits = 1; RH.ui.toast('Il n’y a personne. Le sol est encore tiède.', 3.4); } } for (const p of l) W.root.remove(p.J.root); return true; }; } },
  // the sky's got squares on
  squares: { l: .14, w: 3, city: 1, on: () => { skyT = 9; RH.audio.fx('hum'); let t = 0; return (dt) => { t += dt; if (t > 2 && t - dt <= 2) RH.ui.toast('On voit les coutures du ciel.', 3); return t > 9; }; } },
  // the lights go, all of them, and when they come back there's somebody nearer
  out: { l: .2, w: 2, any: 1, on: (W) => { if (fight(W)) return null; const l = W.L.filter(q => !q.off); if (l.length < 4) return null; const h = G.hemi.intensity, mo = G.moon.intensity, p = spot(W, 4, 7, null, 1.4); let t = 0, J = null; for (const q of l) q.off = true; G.hemi.intensity = h * .15; G.moon.intensity = 0; RH.audio.fx('bulb'); return (dt) => { t += dt; if (t > 1.6 && t < 1.95 && !J && p) { J = RH.cast.hat(); J.root.position.set(p.x, p.y, p.z); J.root.rotation.y = face(p); W.root.add(J.root); RH.pose(J, { k: 'idle', v: 0 }, 0, .1); G.hemi.intensity = h; RH.audio.fx('sting'); } if (t >= 1.95 && J && J !== 1) { W.root.remove(J.root); J = 1; G.hemi.intensity = h * .15; } if (t < 2.7) return; for (const q of l) q.off = false; G.hemi.intensity = h; G.moon.intensity = mo; RH.audio.fx('bulb'); return true; }; } },
  // a line from whoever it is
  typed: { l: 0, w: 4, any: 1, on: () => { D.say(); return () => true; } }
});
for (const k of ['eyes', 'hat', 'lies', 'stare']) EV[k].any = 1;

// ---- far away, all the time
let ft = 9; const FAR = ['groan', 'far', 'far2', 'howl', 'drip2', 'steps'];
const L0 = D.level; D.level = () => { const W = RH.W; return W && W.id === 'home' ? L0() : clamp(L0() + .11); };
RH.wrong = (dt, W) => {
  if (RH.nite) RH.nite(dt, W); RH.glt = Math.max(0, RH.glt - dt * 1.9); const u = o(); u.glt.value = RH.S.opt.shake === false ? RH.glt * .4 : RH.glt; if (RH.halt > 0) RH.halt -= dt; type(dt);
  skyT -= dt; sky = damp(sky, skyT > 0 ? .75 : RH.belief * .55, 3, dt); if (RH.sky) RH.sky.material.uniforms.grd.value = sky; if (!W || W.id === 'title' || W.def.fly || RH.busy()) return;
  if ((ft -= dt) < 0) { ft = 9 + Math.random() * 16; if (W.id !== 'home') RH.audio.fx(pick(FAR)); } RH.audio.dread = damp(RH.audio.dread || 0, W.id === 'home' ? .25 : .5 + D.level() * .6, .5, dt);
};
})();
