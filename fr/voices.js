// What everybody says, and how it turns. The guide's at the end of rh/VOICES.md. Nobody's lines are in here but the ones anybody might say; the rest are in js/voices/
//   RH.known()               0..4, how much of it you've learned
//   RH.voice(who, sets)      gives somebody lines, by name
//   RH.duet(a, b, sets)      two people who talk to each other while you go past
(() => {
const S = () => RH.S, F = () => RH.S.f, hyp = Math.hypot, me = RH.me, A = RH.Area.prototype, PI = Math.PI, NIL = [], { rnd } = RH, one = (l) => Array.isArray(l) ? l : l === undefined ? NIL : [l], ang = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// ---- how far along you are: theories proved, and one step more if the story's ahead of them
const AT = [3, 8, 16, 30]; let kn = 0, kt = -1, ks = null;
RH.known = () => {
  if (RH.known.force !== undefined) return RH.known.force; const s = S(); if (!s || !s.nodes) return 0; const now = performance.now(); if (s === ks && now - kt < 700) return kn; ks = s; kt = now;
  const t = RH.truths(), f = s.f, a = AT.filter(n => t >= n).length, b = f.irisfound || f.awake && f.takeover ? 4 : f.update || f.awake ? 3 : f.again || f.sigoff || f.hall ? 2 : f.signs || f.no ? 1 : 0; return kn = Math.min(4, Math.max(a, Math.min(a + 1, b)));
};

// ---- who says what
const BY = new Map(), ALL = {}, DU = [], ST = [0, 1, 2, 3, 4, 5];
const V = RH.voice = (who, sets) => {
  const l = one(who), id = sets.id || l[0], old = ALL[id]; if (old) { for (const k of [...ST, 'meet', 'again', 'if', 'hit', 'look', 'long', 'sore']) if (sets[k]) old[k] = [...one(old[k]), ...one(sets[k])]; return old; }
  const v = ALL[id] = { ...sets, id, who: l, in: sets.in ? one(sets.in) : null }; for (const n of l) { BY.set(n, [...(BY.get(n) || NIL), v]); if (n[0] === '*') ALL[n] = v; } return v;
};
RH.duet = (a, b, sets) => { DU.push({ a: one(a), b: one(b), ...sets, in: sets.in ? one(sets.in) : null }); };
// where are they? 'cap' (a district), 'old' (the old town), 'city' (all of it), 'under', 'in_cafe', or the set a place was made from
const spots = (n) => { const W = RH.W, l = [W.id]; if (n && n.tw) l.push(n.tw); else if (W.id === 'city') l.push('old'); if (W.def && W.def.set) l.push(W.def.set); return l; };
const fits = (v, l) => !v.in || v.in.some(q => l.includes(q));
const of = V.of = (n) => { if (n.vo !== undefined) return n.vo; const c = BY.get(n.name); if (!c) return n.vo = null; const l = spots(n); return n.vo = c.find(v => v.in && fits(v, l)) || c.find(v => !v.in) || null; };
// lines for anybody who's got none: what they say round here ('*cap') and what anybody says ('*')
const pool = (n, k) => { const sp = spots(n), l = []; for (const q of [...sp, '']) { const v = ALL['*' + q]; if (v) l.push(...(lines(v, k) || NIL)); } return l.length ? ['*' + (n.tw || sp[sp.length - 1]) + k, l] : null; };
// people who can join in with that, though they weren't made with C.folk. Nobody who's fibreglass, on nights (they've got a card to read off) or a bird
const AL = new Set(); V.also = (l) => { for (const n of l) AL.add(n); }; const odd = (n) => /^(dummy|penguin|_|rb|you$|higoat)/.test(n.who || '');
// 5: what's only said out loud once you've been to the real place
const lines = (v, k, own) => { if (k === 4 && v[5] && F().awake) return [...(v[4] ? one(v[4]) : NIL), ...one(v[5])]; for (let i = k; i >= (own ? k : 0); i--) if (v[i]) return one(v[i]); return null; };

// ---- what's remembered: [times met, times hit, how far through, at which stage, what's been said, still sore]
const mem = (id) => ((S().vo ||= {})[id] ||= [0, 0, 0, 0, 0, 0]);
V.met = (id) => ((S().vo || {})[id] || NIL)[0] || 0;
// the next of a list, in an order of its own, without saying the same thing twice till it's been all the way round
const gcd = (a, b) => b ? gcd(b, a % b) : a, hop = (n) => { let q = Math.max(1, Math.round(n * .38)); while (gcd(q, n) > 1) q++; return q; };
const deal = V.deal = (id, l) => { if (!l || !l.length) return null; const s = mem('~' + id); return l[(S().salt + s[0]++ * hop(l.length)) % l.length]; };

// ---- if: [when, line, from stage, to stage]
const armed = () => !!(me.J && me.J.held && !/^(fist|phone|specs|torch|cam)/.test(me.J.held));
const IS = {
  f: (a) => !!F()[a], no: (a) => !F()[a], job: (a) => !!(RH.jobs && RH.jobs.done(a)), true: (a) => !!RH.proved(a), been: (a) => !!((F().towns || {})[a] || F()['seen_' + a]), met: (a) => V.met(a) > 0, pol: (a) => !!(RH.pol && RH.pol.on && RH.pol.on() && RH.pol.now() === a), law: (a) => !!(RH.pol && RH.pol.law && RH.pol.law(a)),
  died: (a) => (F().black || 0) >= (+a || 1), nicked: (a) => (F().nicked || 0) >= (+a || 1), jobs: (a) => (F().jobs || 0) >= (+a || 1), rich: (a) => (S().btn || 0) >= (+a || 40), skint: () => !(S().btn > 0), armed, hurt: () => (S().hp || 9) < 3, rain: () => RH.raining && RH.raining() > .35, dry: () => !RH.raining || RH.raining() < .05,
  hour: (a) => { const [p, q] = a.split('-').map(Number), h = new Date().getHours(); return p <= q ? h >= p && h < q : h >= p || h < q; }, times: (a, s) => s[0] >= +a, hit: (a, s) => s[1] >= (+a || 1)
};
const is = V.is = (c, s = NIL) => { if (typeof c === 'function') return !!c(s); return String(c).split(' ').every(q => { const [k, a] = q.split(':'); return IS[k] ? !!IS[k](a, s) : false; }); };

// ---- saying it. 'What they say|YOU: what you say|*what happens|SOMEBODY ELSE: what they say'
const cut = V.cut = (l, who = '') => String(l).split('|').map(s => { const m = s.match(/^([^a-z:*]{2,30}): ([^]*)$/); return s[0] === '*' ? ['', s.slice(1)] : m ? [m[1], m[2]] : [who, s]; });
// a line can be a string, a function that gives one, or { l: line, a: [[what you say, what they say back, fn], …] }
const speak = V.speak = async (q, who) => {
  if (typeof q === 'function') q = q(); if (!q) return; if (typeof q === 'string') return RH.chat(cut(q, who)); const l = cut(typeof q.l === 'function' ? q.l() : q.l, who), last = l.pop(); await RH.chat(l);
  const i = await RH.ui.ask(last[0], last[1], q.a.slice(0, 2).map(a => a[0])), a = q.a[i]; RH.ui.say(null); if (a[1]) await speak(a[1], who); if (a[2]) a[2]();
};

// nothing's to be got in the way of: a chase, a fight, a call, and whoever a job's sent you to
const hot = () => { const W = RH.W; return !!(RH.police && RH.police.hunting() || RH.phone && RH.phone.ringing && RH.phone.ringing() || me.calmT < 3 || me.threat(W)); };
const wanted = (n) => { const J = RH.jobs; if (!J || !J.active()) return false; const g = J.goal(RH.W); return !!(g && hyp(g.x - n.x, g.z - n.z) < 4.5); };
const errand = () => { const J = RH.jobs, k = J && J.active(); if (!k || !J.task(RH.W)) return 0; const d = RH.JOBS[k], s = d.steps[S().jobs[k].i]; return s && s.tick ? 2 : 1; };

// what they say this time. Gives nothing back when it's their own words' turn
const next = (n, v, k, own) => {
  const s = mem(v.id), W = RH.W, fresh = n.vt === undefined || W.t - n.vt > 70 || W.t < n.vt; n.vt = W.t; if (fresh) { s[0]++; n.vk = 0; } else n.vk++;
  if (s[3] !== k) { s[3] = k; s[2] = 0; }
  if (fresh) {
    if (s[5]) { s[5] = 0; return deal('sore' + k, lines(v.sore ? { 0: v.sore } : SORE, k)); }
    const m = one(v.meet)[s[0] - 1]; if (m && s[0] < 2 && k < 2) return m;
    for (const [i, c] of one(v.if).entries()) if (!(s[4] >> i & 1) && k >= (c[2] || 0) && k <= (c[3] ?? 4) && is(c[0], s)) { s[4] |= 1 << i; return c[1]; }
    if (m && k < 2) return m;
  }
  if (!own && (k > 3 ? 0 : k === 3 ? n.vk % 3 === 2 : n.vk % 2)) return null;
  const l = lines(v, k); if (!l) return null; const i = s[2]++; if (i < l.length) return l[i]; if (!own && l.length < 3 && !v.again && (i - l.length) % 2 === 0) return null; const g = one(v.again && !Array.isArray(v.again) && typeof v.again === 'object' && !v.again.l ? lines(v.again, k) || NIL : v.again), a = [...g, ...l]; return a[(!own && l.length < 3 && !v.again ? (i - l.length) >> 1 : i - l.length) % a.length];
};
const line = (n) => {
  if (hot() || wanted(n)) return null; const J = RH.jobs; if (n.job && J && !J.done(n.job)) return null; if (typeof n.fresh === 'function' && n.fresh()) return null; const k = RH.known(), v = of(n);
  // got a voice, but nothing for this stage and nothing below it: they talk like everybody else round here
  if (v && !(n.plain && !v.act && !(k < 2 && v.meet) && !lines(v, k))) { const act = v.act || errand(); if (act && n.vt !== undefined && RH.W.t - n.vt < 70 && RH.W.t >= n.vt) { n.vt = RH.W.t; return null; } const q = next(n, v, k, act); return q ? [q, act] : null; }
  if (!n.plain && !AL.has(n.name) || n.quiet || odd(n)) return null; const p = pool(n, k); if (!p) return null; n.vk = (n.vk ?? -1) + 1; if (k < 4 ? n.vk % 2 === (k ? 1 : 0) : n.vk % 3 === 2) return null; if (n.J.mask && !n.J.want && n.vk < 3) return null; const q = deal(p[0], p[1]); return q ? [q, errand()] : null;
};

// ---- the tap. Same camera, same box, same everything: only the words are ours
const hook = () => { const t0 = RH.talk; RH.talk = async (n) => {
  if (RH.locked || !n || !n.talk || n.cop) return t0(n); let q = null; try { q = line(n); } catch (e) { console.warn('voice', n.name, e); } if (!q) return t0(n); run = null;
  const o = n.talk, w = async (...a) => { n.talk = o; await speak(q[0], n.name); if (q[1]) return o.apply(n, a); }; n.talk = w; try { return await t0(n); } finally { if (n.talk === w) n.talk = o; }
}; };
// somebody out for a walk (js/signal.js). hol: there's nobody in there
V.pass = (p) => { if (RH.police.hunting()) return null; const k = RH.known(), who = p.hol ? 'hollow' : 'pass', l = [...(lines(ALL['*' + who] || NIL, k, 1) || NIL)]; if (!l.length) return null; const q = deal(who + k, l); return q && { q, who: p.hol ? 'QUELQU’UN' : 'QUELQU’UN' }; };

// ---- things said out loud, over their heads
const bub = V.bubble = (n, t, secs) => { if (!RH.pol || !RH.pol.say || !t) return; n.h ??= Math.max(1.5, (n.hgt || 1.4) * 1.75) + (n.pose === 'sit' ? -.3 : 0); return RH.pol.say(t, n, secs ?? 1.5 + t.length * .025); };
const word = (n, key, P) => { const v = of(n), k = RH.known(), own = v && v[key]; return own ? deal(v.id + key, Array.isArray(own) ? own : lines(own, k) || NIL) : deal(key + k, lines(P, k)); };
const SORE = {
  0: ['Vous m’avez frappé.|YOU: C’était un accident.|Vous l’avez fait, vous avez regardé ce que ça donnait, et vous l’avez refait.', 'Ah, c’est vous. Attendez, je recule un peu.'],
  1: ['J’ai mis de la glace dessus.|YOU: Sur quoi ?|Là où vous taperez la prochaine fois.', 'J’ai parlé de vous à ma mère. Elle m’a dit de vous le rendre. J’ai dit que ce n’était pas prévu dans la brochure.'],
  2: ['On a parlé de votre coup. Tous ensemble. Ça a pris une minute : on l’a tous dit en même temps.', 'Ce n’est rien. On m’a expliqué que ça m’avait plu.'],
  3: ['Ça ne fait pas mal.|*Un doigt appuie dessus.|Ça dit à tout le monde que ça ne fait pas mal.', 'Vous avez toujours eu la main lourde, mon pauvre. C’est une des choses que les gens ont dites.'],
  4: ['Recommencez.|YOU: Quoi ?|Je l’ai senti. Je n’avais rien senti depuis le vendredi. Recommencez.', 'Merci pour tout à l’heure.|YOU: Je vous ai frappé.|Oui. Pendant une seconde, j’étais ailleurs, et c’était le matin.']
};
const HIT = {
  0: ['AÏE. Et pourquoi ça ?', 'J’ai des sandwichs là-dedans !', 'Non mais DITES DONC.', 'C’est mon bon bras !', 'Mais je ne faisais rien, moi !'], 1: ['Aïe. Hier soir aussi, vous l’avez fait.', 'L’autre côté. J’aime quand c’est symétrique.', 'Oh, ça, je le mets sur la fiche.', 'Je SAVAIS que ce serait à gauche.'],
  2: ['On l’a senti.', 'Tout le monde a vu. Tout le monde aura toujours vu.', 'Aïe. Je l’ai dit à temps ?', 'Et d’un. D’habitude, c’est trois.'], 3: ['Il n’a jamais été violent, pourtant.', 'Aïe, je crois.', 'Là, là. Ça va faire du bien.', 'Je leur dirai que vous êtes tombé.'],
  4: ['Plus fort. J’ai failli me réveiller.', 'Impossible. Je ne suis pas là où ça tape.', 'On me frappe ? Il fait beau, dehors ?', 'Merci. Au suivant.']
};
const LOOK = {
  0: ['J’ai quelque chose sur le visage ?', 'Quoi ? Qu’est-ce qu’il y a ? Une guêpe ?', 'Vous me fixez, mon chou.', 'Je vous dois de l’argent ?'], 1: ['Prenez une photo. Ah oui. C’est votre truc.', 'C’est quel morceau que vous regardez ?', 'C’est malpoli, ça. C’est malpoli, et ça chauffe.', 'Je n’ai qu’un visage sur moi, promis.'],
  2: ['Pas trop longtemps. Ils comptent.', 'Vous refaites le truc avec vos yeux.', 'Ça se décolle ? Dites-le-moi, si ça se décolle.', 'Arrêtez. Je sens l’endroit où ça s’arrête.'], 3: ['Regardez ailleurs, maintenant. Voilà, c’est bien.', 'Si vous le voyez, ne me le dites pas.', 'Ils savent quand vous faites ça. Ça s’allume.', 'Je venais juste de le remettre droit.'],
  4: ['Il y a quelqu’un, là-dedans ? Je n’ose jamais vérifier.', 'Allez-y. Je suis quoi ?', 'Trois secondes, ça va. À quatre, ils viennent.', 'Vous avez trouvé la couture. D’habitude, personne n’en parle.']
};
const LONG = {
  0: ['Vous attendez quelque chose ?', 'Vous êtes vraiment très près, c’est tout.', 'On fait la queue ? Je veux bien faire la queue. Ça ne me dérange pas.', 'Je n’ai rien d’autre, vous savez. C’était tout.'], 1: ['Vous recommencez. À rester planté.', 'Vous pouvez partir. On vous laissera.', 'D’habitude, les gens sont déjà partis. Ça dure onze secondes, à peu près.', 'Vous voulez que je dise l’autre chose ?'],
  2: ['Je ne peux pas m’arrêter tant que vous êtes là, vous savez.', 'Je ne sens plus mon bras. Je n’ai pas le droit de le bouger devant vous.', 'Si vous êtes coincé, il y a un monsieur pour ça.', 'Je vais cligner des yeux. Ça ne veut rien dire.'], 3: ['Il se mettait juste là.', 'Rentrez. Je ne vais pas tenir comme ça longtemps.', 'Vous ne respirez pas en mesure.', 'Vous allez attraper la mort. Encore.'],
  4: ['Restez. Il fait noir, quand vous partez.', 'Quand vous partez, je m’arrête. Ça ne me gêne pas. C’est comme un clignement.', 'Ne partez pas encore. J’étais presque quelqu’un.', 'J’ai compté. Personne n’est resté là aussi longtemps que vous. Rentrez votre bras.']
};

// ---- two of them talking, and what they do when you turn up
const HUSH = ['Enfin bref.', 'Quel beau temps.', 'Et voilà comment on fait un quatre-quarts.', 'Chut. Bonsoir !', 'Les petits pois. On parlait de petits pois.'];
let run = null, dt0 = 0, amb = 9, pw = null, pn = -1, pairs = NIL, stand = null, sx = 0, sz = 0, lc = 0; const seen = new WeakMap();
const talker = (n) => n && n.on !== false && !n.gone && n.J && n.J.body && n.J.root.visible && n.talk, gap = (n) => hyp(n.x - me.x, n.z - me.z);
const couples = (W) => {
  if (W === pw && W.npcs.length === pn) return pairs; pw = W; pn = W.npcs.length; pairs = []; const used = new Set(), l = W.npcs.filter(n => n.talk && n.name);
  for (const d of DU) for (const a of l) if (d.a.includes(a.name) && fits(d, spots(a)) && !used.has(a)) { const b = l.find(q => q !== a && !used.has(q) && d.b.includes(q.name) && hyp(q.x - a.x, q.z - a.z) < 13 && Math.abs(q.y - a.y) < 2); if (b) { used.add(a); used.add(b); pairs.push({ a, b, d }); } }
  for (const a of l) if (a.plain && !odd(a) && !used.has(a)) { const b = l.find(q => q !== a && q.plain && !odd(q) && !used.has(q) && hyp(q.x - a.x, q.z - a.z) < 5 && Math.abs(q.y - a.y) < 1); if (b) { used.add(a); used.add(b); pairs.push({ a, b, d: null }); } } return pairs;
};
const turn = (n) => { if (n.stay || n.pose !== 'idle' && n.pose !== 'talk' || n.vb) return; n.vb = [n.base, n.pose]; n.base = Math.atan2(me.x - n.x, me.z - n.z); n.pose = 'watch'; setTimeout(() => { if (n.vb) { [n.base, n.pose] = n.vb; n.vb = null; } }, 4200); };
const talkOf = (p, k, after) => { const sp = spots(p.a), own = p.d && lines(p.d, k), src = own ? [p.d] : DU.filter(d => d.any && fits(d, sp)); const l = src.flatMap(d => after ? one((d.after || NIL)[k]) : one(lines(d, k))); return deal('du' + (after ? 'a' : '') + (own ? p.d.id || p.d.a[0] : sp[sp.length - 1]) + k, l); };
const duet = (dt, W, k) => {
  const r = run; if (r) {
    if (r.W !== W) { run = null; return; } const d = Math.min(gap(r.a), gap(r.b)); if (d > 19) { run = null; return; }
    // the more you know, the sooner they stop
    if (!r.hush && d < [0, 0, 4.6, 8.4, 8.4][k]) { r.hush = 1; r.t = k > 2 ? 3 : 2.4; r.i = 99; turn(r.a); turn(r.b); if (k === 2) bub(rnd(W.t) < .5 ? r.a : r.b, deal('hush', HUSH)); return; }
    if (r.hush) { if (r.t > 0) r.t -= dt; else if (d > 6 && k > 2 && !r.said) { const l = talkOf(r.p, k, 1); r.said = 1; if (l) { bub(r.b, l); } run = null; } else if (k < 3) run = null; return; }
    if ((r.t -= dt) > 0) return; const l = r.l[r.i]; if (l === undefined) { run = null; return; } const n = r.i++ % 2 ? r.b : r.a; bub(n, l); r.t = 1.5 + l.length * .045; return;
  }
  if (amb > 0) return; let b = null, bd = 15; for (const p of couples(W)) { if (!talker(p.a) || !talker(p.b) || W.t - (seen.get(p.a) ?? -99) < 45) continue; const d = Math.min(gap(p.a), gap(p.b)); if (d < bd && d > [2, 2, 4.8, 8.6, 8.6][k] && Math.abs(p.a.y - me.y) < 3) { const o = RH.project(p.a.x, p.a.y + 1.6, p.a.z); if (o.ok) { bd = d; b = p; } } }
  if (!b) { amb = 1.2; return; } seen.set(b.a, W.t); const l = talkOf(b, k); amb = 13 + rnd(W.t * 3) * 9; if (l) run = { W, p: b, a: b.a, b: b.b, l: l.split('|'), i: 0, t: 0 };
};
// a few times a second, and only when there's nothing going on
const tick = (W, dt) => {
  if ((dt0 += dt) < .3) return; dt = dt0; dt0 = 0; if (!S() || !F().start || !W.npcs.length || RH.busy() || RH.shot) return; if (hot()) { run = null; stand = null; amb = Math.max(amb, 8); return; }
  const k = RH.known(), er = errand(); amb -= dt; lc -= dt; let b = null, bd = 6.5; for (const n of W.npcs) { const d = gap(n); if (d < bd && talker(n) && Math.abs(n.y - me.y) < 1.6 && !n.quiet) { bd = d; b = n; } }
  if (er === 2 || b && wanted(b)) { run = null; return; }
  if (b && RH.belief > .6 && Math.abs(ang(me.face, Math.atan2(b.x - me.x, b.z - me.z))) < .75 && !(b.vq > W.t)) { b.vs = (b.vs || 0) + dt; if (b.vs > 1.5 && lc < 0) { b.vs = 0; b.vq = W.t + 45; lc = 12; run = null; bub(b, word(b, 'look', LOOK)); return; } } else if (b) b.vs = 0;
  if (b && bd < 2.4 && b === stand && hyp(me.x - sx, me.z - sz) < .5) { b.vl = (b.vl || 0) + dt; if (b.vt !== undefined && W.t - b.vt < 9) b.vl = Math.min(b.vl, 5); if (b.vl > 14) { b.vl = -50; run = null; bub(b, word(b, 'long', LONG)); return; } } else { stand = b; sx = me.x; sz = me.z; if (b && b.vl > 0) b.vl = 0; }
  duet(dt, W, k);
  if (!run && amb < .6 && W.id === 'city') { const p = RH.signal.ps().find(p => p.W === W && !p.gone && gap(p) < 9 && !(p.vm > W.t)); if (p) { p.vm = W.t + 60; amb = 15 + rnd(W.t) * 12; bub(p, deal('mut' + k, lines(ALL['*mutter'] || NIL, k))); } }
};
const step0 = A.step; A.step = function (dt) { const r = step0.call(this, dt); if (this === RH.W) try { tick(this, dt); } catch (e) { if (!V.err) { V.err = e; console.warn('voices', e); } } return r; };
// hit somebody who's only stood there
const knock0 = A.knock; A.knock = function (m, a) { if (knock0) knock0.call(this, m, a); if (m !== me || me.threat(this) || RH.busy()) return; for (const n of this.npcs) { const d = gap(n); if (d > (a.r || 1.6) + .3 || !talker(n) || n.quiet || Math.abs(n.y - me.y) > 1.6 || d > .5 && Math.abs(ang(me.face, Math.atan2(n.x - me.x, n.z - me.z))) > .9 || n.vh > this.t) continue; n.vh = this.t + 1.6; run = null; const v = of(n); if (v) { const s = mem(v.id); s[1]++; s[5] = 1; } RH.audio.fx('huh'); turn(n); bub(n, word(n, 'hit', HIT)); break; } };
V.all = ALL; V.duets = DU; V.line = line; V.hot = hot; V.pairs = () => couples(RH.W); V.tick = tick; hook();
})();
