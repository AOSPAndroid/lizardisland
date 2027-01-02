// The town, a bit at a time. It only does it when you're not looking, and only ever one thing. If you say anything it was always like that.
(() => {
const T = THREE, G = RH.gfx, ST = RH.stash, { rnd, clamp } = RH, { known, stage, at, shade } = ST, PI = Math.PI, Q = PI / 2, K = 0x17151c, WH = 0xf5ecd9, Y = 0xf2c230, R = 0xd0503c, IR = 0x20242c, WD = 0x6a4630, hyp = Math.hypot, S = () => RH.S, fx = (n) => RH.audio.fx(n), toast = (s, t = 3) => RH.ui.toast(s, t), tell = (l, w) => RH.IN.tell(l, w);
const E = () => { const e = S().eg ||= {}; e.f ||= {}; e.t ||= {}; e.n ||= {}; return e; }, got = (id) => { const f = E().f; if (f[id]) return false; f[id] = 1; RH.save(); return true; }, count = (id) => { const n = E().n; return n[id] = (n[id] || 0) + 1; };
const EG = RH.eggs = { E, got, count, turns: [], waits: [] };
const seen = (x, y, z, d = 70) => { const m = RH.me; if (hyp(x - m.x, z - m.z) > d) return false; const p = RH.project(x, y, z); return p.ok && p.x > -40 && p.x < innerWidth + 40 && p.y > -60 && p.y < innerHeight + 60; };
// k: how much you know, looked up once a second. It takes a while to work out
let kn = 0, kt = 0; const K4 = () => kn;

// ================= signs. Whose they are, and what they say when you know a bit, a bit more, too much, and all of it
// [where, x, z, [one, two, three, four]]. A nought: it stays as it was
const SIGN = [
  ['core', 60, -7.6, [0, 'PERMANENT PERMANENTS', 0, 'STILL HIRING YOU']],
  ['core', 12, 39.1, ['PETS, MOSTLY', 0, 'WHAT’S LEFT OF PETS']],
  ['core', -13, 68.9, [0, 'WE ACT FOR BOTH OF YOU', 0, 'WE ACTED FOR YOU']],
  ['core', 24.5, 39.1, [0, 'ALL NITE. ALL OF THEM', 0, 'STILL THE SAME NITE']],
  ['core', 35.7, 39.1, [0, 'IT COMES OUT THE SAME', 0, 'IT DIDN’T COME OUT']],
  ['core', 32, 68.9, [0, 'WE KEPT ONE', 0, 'YOU GAVE US ONE']],
  ['core', 106, 14.9, ['FISH (SOME)', 'FEWER FISH', 'ONE FISH', 'HIS NAME WAS ALAN']],
  ['core', 6, 88.6, [0, 0, 'ARRIVALS (1)', 'ARRIVALS (YOU)']],
  ['core', -8, 88.6, [0, 'DEPARTURES (0)', 0, 'DEPARTURES (STILL 0)']],
  ['core', -87, -127.9, ['DEPT. OF SOME DEPARTMENTS', 0, 'DEPT.']],
  ['core', -87, -151.9, [0, 'YOURS IS READY', 0, 'WE’VE RUN OUT OF NAMES']],
  ['core', -87, -175.9, ['IT WAS A BALLOON', 0, 'IT WASN’T A BALLOON', 'SORRY ABOUT THE BALLOON']],
  ['core', -60, -127.9, [0, 'STILL HOLDING', 0, 'YOU CAN LET GO NOW']],
  ['core', -4, -151.9, [0, 'WEDNESDAY WAS THE LAST ONE', 0, 'FRIDAY FUTURES (1)']],
  ['core', -4, -199.9, ['GREYER & ASSOCIATES', 0, 'GREY & GREY & GREY']],
  ['core', -4, -175.9, [0, 'WE’D ALREADY THOUGHT OF YOU']],
  ['core', -32, -123.8, ['HAVE A NICE TIME OF IT', 'HAVE THE SAME DAY', 0, 'YOU HAD A NICE DAY']],
  ['core', -4, -171.8, [0, 'YOU LOOK ASLEEP', 'YOU LOOK PEACEFUL', 'YOU LOOK JUST LIKE YOUR PICTURE']],
  ['core', -88, -147.8, ['SMILE. WIDER', 0, 'THAT’S IT. HOLD IT', 'HOLD IT']],
  ['core', 20, -123.8, [0, 0, 'IT WAS FOR YOUR SAFETY', 'YOU WERE SAFE']],
  ['core', -21.5, -206, ['BUY ANOTHER ONE', 0, 'YOU’VE BOUGHT ENOUGH', 'YOU CAN’T TAKE IT WITH YOU']],
  ['core', -46, -157.9, [0, 'BACK', 0, 'THEY’RE NOT COMING BACK']],
  ['core', -60, -147.8, ['WE’RE LISTENING. GO ON', 0, 'WE HEARD', 'SAY IT AGAIN, SLOWLY']],
  ['core', -34.1, 38.5, [0, 'MOTHER’S. WASH YOUR HANDS', 0, 'MOTHER’S. SHE WAITED UP']],
  ['core', 5, 43.2, ['OPEN, SADLY', 0, 'STILL OPEN. SORRY']],
  ['core', 4, 66.4, [0, 'WISH YOU WERE HERE LONGER', 0, 'YOU WERE HERE']],
  ['core', 41, 61, [0, 'MIND THE WIRES', 0, '207 IS TAKEN']],
  ['core', 41, 46, ['BAKED EARLIER', 0, 'BAKED MUCH EARLIER']],
  ['core', 68.9, -47.6, [0, 0, 'AVALON PLAZA. DO STAY', 'AVALON PLAZA. YOU STAYED']],
  ['west', -156.6, 40.1, [0, 'FOREVER HOMES. ONE EXIT', 0, 'FOREVER']],
  ['west', -190, -85.9, ['PLEASANT HILL PRIMARILY', 0, 'SOMEBODY WASN’T AT REGISTER', 'YOU WEREN’T AT REGISTER']],
  ['west', -172.9, 39.6, [0, 'THE SAME AGAIN, AGAIN']],
  ['south', -128.2, 116.8, [0, 'NO BOATS TODAY', 0, 'NO BOATS SINCE 1999']],
  ['south', -233, 116.6, ['DAMP GOODS', 0, 'GOODS, UNDER WATER']],
  ['south', -167.5, 156.6, [0, 0, 'ALL WELCOMED', 'ALL SAT DOWN']],
  ['south', -166.6, 116.6, ['ICE (WARM)', 0, 'WATER']],
  ['north', 103, -130.4, [0, 'THEY’RE VIEWING YOU', 0, 'YOU’VE BEEN SEEN']],
  ['north', 60, -223, ['FOR SALE. ONE CAREFUL OWNER', 0, 'SOLD. YOU’LL LIKE IT HERE']],
  ['north', 115.2, -155.2, [0, 'NO DIVING. AGAIN', 0, 'NO SURFACING']],
  ['cap', -108.7, -198.6, ['NOW SERVING 4', 'NOW SERVING 3, STILL', 'NOW SERVING 206', 'NOW SERVING 207']],
  ['nt', -172.4, -269.6, [0, 'BREAKFAST AT 2:07', 0, 'BREAKFAST WAS LOVELY']],
  ['nt', -100.4, -294, ['PLANTS (MOVING)', 0, 'PLANTS (WATCHING)']],
  ['nt', -187.6, -272.5, [0, 'THE SAME COAT, WARM', 0, 'YOUR COAT']],
  ['nt', -119.4, -313.7, ['SIX SHIRTS', 'FIVE SHIRTS', 'TWO SHIRTS', 'ONE SHIRT']],
  ['nt', -104, -316.9, [0, 'ONE STILL UP', 0, 'EVERYBODY’S GONE UP']],
  ['nt', -91, -329.4, ['NOODLES, SITTING', 0, 'NOODLES, LYING DOWN']],
  ['nt', -160, -283.6, [0, 'SOMEBODY’S FOUND YOURS']],
  ['eb', -43.4, -338.1, ['PIE', 0, 'NO PIE', 'THERE WERE NEVER ANY PIES']],
  ['eb', 7.4, -295.5, ['BUTTONS. TWO SHORT', 0, 'BUTTONS. IT WAS YOU']],
  ['eb', 10.6, -344.4, ['WARM TEA', 'COLD TEA', 0, 'YOUR TEA’S GONE COLD']],
  ['eb', -40.2, -385.8, [0, 'VISITING: SOON', 'NO VISITORS TODAY', 'VISITING’S OVER']],
  ['eb', 7.4, -283.5, [0, 'UNDERTAKER. NO RUSH', 0, 'UNDERTAKER. WHEN YOU’RE READY']],
  ['eb', 16.9, -344.4, ['RECORDS. MOSTLY YOURS']],
  ['east', 192.1, 30, [0, 'GO HOME, SAFELY OR NOT', 0, 'YOU ARE HOME']],
  ['east', 183.3, 45, ['SIX GHOSTS', 'EIGHT GHOSTS', 0, 'EIGHT GHOSTS AND YOU']],
  ['east', 215.6, 44, [0, 'ROCK. IT SAYS YOUR NAME']],
  ['air', -43.5, 126.8, [0, 'NEW AVALON INTERVALS', 0, 'NEW AVALON INTERNAL']],
  ['sky', -40, 290, ['TERMINAL 2, NEARLY', 0, 'TERMINAL']],
  ['mall', -333.4, 138.9, [0, 'WAY ROUND', 0, 'WAY IN']],
  ['mall', -280.4, 236, ['ORDER HERE AGAIN', 0, 'YOUR USUAL’S READY', 'YOU’VE HAD YOURS']],
  ['off', -327.5, -146, [0, 'COUNCIL. IT WAS UNANIMOUS']],
  ['off', -345.6, -171.2, ['LIBRARY. THEY’RE ON CHAPTER 2', 0, 'LIBRARY. LAST PAGE NOW']]
];
const ORIG = {}, key = (s) => s[0] + Math.round(s[1]) + '_' + Math.round(s[2]);
const signs = (W, town) => { for (const s of SIGN) if (s[0] === town) { const g = W.signs.find(q => !q.eg && Math.abs(q.x - s[1]) < .3 && Math.abs(q.z - s[2]) < .3); if (!g) continue; g.eg = 1; const id = key(s), o = ORIG[id] ||= g.texts[0]; reg(W, { id, town, x: g.x, y: g.y, z: g.z, n: s[3].length, set(k) { let t = o; for (let i = 0; i < Math.min(k, 4); i++) if (s[3][i]) t = s[3][i]; if (g.texts[0] === t) return; g.texts[0] = t; const m = g.m[0]; g.m[0] = undefined; if (m) W.lose(m); if (!g.i) g.set(0); }, has: (k) => !!s[3][k - 1] }); } };

// ================= things. [id, where, x, z, r, [as it was, one, two, three, four], how high up]. Each stage is a bit of drawing, and only one of them's ever there. A nought: the same as before
const box = (B, ...a) => B.box(...a), lines = (B, l, y, s, w, c = K, o) => l.forEach((t, i) => B.text(t, 0, y - i * s * 9, .02, Math.min(s, w / B.measure(t)), c, { emi: 0, th: .006, ...o }));
// paper on a wall or a post
const bill = (t, o = {}) => (B) => { const w = o.w || .7, h = o.h || .95; B.box(0, -h / 2, .004, w, h, .008, o.c ?? 0xf0e6c8, { no: 'n' }); const l = t.split('|'); lines(B, l, h * (o.up ?? .3), o.s || .022, w * .86, o.ink ?? K); if (o.f) o.f(B, w, h); };
const cat = (B, w, h, c = K) => { B.blob(0, -h * .2, .03, w * .34, h * .2, .02, c, { e: .8, u: 8, v: 5 }); B.blob(w * .14, -h * .06, .034, w * .19, h * .13, .02, c, { e: .9, u: 8, v: 5 }); for (const s of [.09, .19]) B.box(w * s, -h * .02, .034, w * .05, h * .06, .012, c, { taper: .1 }); B.rod([-w * .15, -h * .22, .03], [-w * .26, -h * .06, .03], .012, c, { n: 4 }); };
const man = (B, w, h, c) => { B.blob(0, -h * .28, .026, w * .44, h * .24, .02, c, { e: .7, u: 8, v: 5 }); B.blob(0, -h * .08, .03, w * .22, h * .2, .02, c, { e: 1, u: 8, v: 5 }); };
const flowers = (n) => (B) => { for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * 2.4 - 1.2, z = .16 + rnd(i * 1.7) * Math.min(.9, n * .09), c = [0xf07a8c, Y, WH, 0xb08ae8][i % 4]; B.push(a * Math.min(1, .25 + n * .1), 0, z, rnd(i) * 6, 1, -1.35); B.box(0, 0, 0, .15, .4, .015, 0xd8e4ec, { taper: 1.8 }); for (let j = 0; j < 4; j++) B.blob((j - 1.5) * .07, .42 + j % 2 * .05, .02, .09, .09, .07, c, { e: 1, u: 6, v: 4 }); B.pop(); } if (n > 4) for (let i = 0; i < 5; i++) { const x = (i - 2) * .42; B.cyl(x, 0, 1.05 + i % 2 * .1, .045, .09 + rnd(i) * .06, 0xf0e4c4, { n: 7 }); B.blob(x, .19 + rnd(i) * .05, 1.05 + i % 2 * .1, .03, .06, .03, 0xffc060, { e: 1, emi: 2.6, u: 5, v: 4 }); } };
const bottles = (n) => (B) => { for (let i = 0; i < n; i++) { const x = (i % 6 - Math.min(5, n - 1) / 2) * .13, z = .1 + Math.floor(i / 6) * .13; B.cyl(x, 0, z, .042, .19, 0xf2f0e6, { n: 7 }); B.cyl(x, .19, z, .03, .05, 0xf2f0e6, { n: 7 }); B.cyl(x, .24, z, .032, .012, i % 5 === 3 ? R : 0xb8c0c8, { n: 7 }); } };
const chair = (B, c = 0xa84a3a) => { B.box(0, .42, 0, .46, .06, .44, c); B.box(0, .48, -.2, .46, .46, .05, c); for (const x of [-.19, .19]) for (const z of [-.18, .18]) B.box(x, 0, z, .045, .42, .045, IR); };
const board = (t, c = WH) => (B) => { for (const s of [-1, 1]) { B.push(0, 0, s * .2, 0, 1, s * -.2); B.box(0, 0, 0, .72, 1.05, .04, 0x2a2622); B.pop(); } B.push(0, 0, .2, 0, 1, -.2); const l = t.split('|'); l.forEach((q, i) => B.text(q, 0, .84 - i * .19, .03, Math.min(i ? .018 : .02, .6 / B.measure(q)), c, { emi: .25, th: .006 })); B.pop(); };
// a tin box with a light in it that sells things. It's got opinions
const vend = (l, o = {}) => (B) => { const c = o.c ?? 0xb83a34; B.box(0, 0, 0, 1, 1.95, .8, c); B.box(-.12, .62, .402, .62, 1.12, .01, 0x15181c, { no: 'n' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = o.f ? o.f(i, j) : 1; if (q) B.cyl(-.34 + j * .15, .68 + i * .27, .425, .045, .15, [R, Y, 0x3a8a9a, 0x6a9a4a][(i + j * (o.same ? 0 : 1)) % 4], { n: 7, emi: .35 }); } B.box(-.12, 1.78, .405, .8, .12, .01, 0xfff0c8, { no: 'n', emi: 1.5 }); B.text(l, -.12, 1.8, .42, Math.min(.0115, .74 / B.measure(l)), K, { emi: 0, th: .004 }); B.box(.34, .9, .403, .2, .5, .01, IR, { no: 'n' }); for (let i = 0; i < 4; i++) B.box(.34, 1.22 - i * .09, .41, .1, .05, .01, 0xd8dce0, { no: 'n' }); B.box(-.12, .2, .403, .6, .24, .01, 0x0c0c10, { no: 'n' }); };
const THING = [
  // the bottom of your fire escape
  ['flow', 'core', -21.6, 39.05, PI, [null, null, flowers(1), flowers(4), flowers(12)]],
  ['milk', 'core', -28.6, 39.0, PI, [bottles(1), bottles(2), bottles(7), bottles(18), bottles(42)]],
  ['cat1', 'core', -14.6, 39.18, PI, [bill('LOST: CAT|ANSWERS TO NOTHING', { f: cat, up: .4 }), 0, bill('FOUND: CAT|STILL NOT ANSWERING', { f: cat, up: .4 }), bill('LOST: OWNER|SIGNED, CAT', { f: (B, w, h) => man(B, w, h, K), up: .4 }), bill('STOP LOOKING|IT’S COMFORTABLE', { f: cat, up: .4 })], 1.75],
  ['guit', 'core', 15.4, 39.18, PI, [bill('GUITAR LESSONS|PATIENT TEACHER', { h: .7 }), bill('GUITAR LESSONS|LESS PATIENT', { h: .7 }), bill('GUITAR FOR SALE', { h: .7 }), bill('WHO’S PLAYING|MY GUITAR', { h: .7 }), bill('WE CAN ALL|HEAR IT', { h: .7 })], 1.7],
  ['days', 'core', -8.6, 64.6, .3, [board('SAFETY|DAYS SINCE LAST|INCIDENT: 4'), board('SAFETY|DAYS SINCE LAST|INCIDENT: 0'), board('SAFETY|DAYS SINCE|SAFETY: 9,144'), board('INCIDENTS|STILL TO COME: 1'), board('INCIDENT|DAYS SINCE YOU:|IT’S 2:07')]],
  ['seat', 'core', -16.4, 36.9, PI, [null, null, (B) => chair(B), (B) => { chair(B); B.box(0, .5, -.24, .5, .5, .03, 0x3a4a78, { thru: 1 }); }, (B) => { chair(B); B.box(0, .5, -.24, .5, .5, .03, 0x3a4a78, { thru: 1 }); B.box(0, .485, .02, .3, .01, .2, WH); B.push(0, .5, .03, 0, 1, -Q); B.text('RESERVED', 0, 0, 0, .006, K, { emi: 0, th: .002 }); B.pop(); }]],
  ['vend1', 'core', 52, 39.8, 0, [vend('COLD ONES'), vend('COLD ONES. ONE’S NOT', { f: (i, j) => i + j < 6 }), vend('YOU ALWAYS HAVE THE RED', { same: 1 }), vend('LAST ONE’S YOURS', { f: (i, j) => i === 1 && j === 2 }), vend('YOU HAD IT', { f: () => 0 })]],
  ['vend2', 'nt', -187.58, -263.2, Q, [vend('HOT ONES', { c: 0x2f5a7a }), vend('HOT ONES. BLOW ON THEM', { c: 0x2f5a7a }), vend('NO CHANGE GIVEN. NONE FOUND', { c: 0x2f5a7a, f: (i) => i > 1 }), vend('SOMEBODY’S PAID FOR YOU', { c: 0x2f5a7a }), vend('PUSH GENTLY. HE’S ASLEEP', { c: 0x2f5a7a, f: () => 0 })]],
  ['vend3', 'eb', 6.18, -347.4, -Q, [vend('UMBRELLAS, TINNED', { c: 0x3f7a54 }), 0, vend('RAIN, TINNED', { c: 0x3f7a54 }), vend('TINS, RAINED', { c: 0x3f7a54, same: 1 }), vend('WE SAVED YOU ONE', { c: 0x3f7a54, f: (i, j) => i === 2 && j === 0 })]],
  ['fence', 'west', -160.8, 33.4, 0, [board('LEMONADE|ONE BUTTON'), board('LEMONADE|STILL WARM'), board('LEMON|ONE BUTTON'), board('SHE WAITED|ALL SUMMER'), board('ONE BUTTON')]],
  ['pram', 'west', -196.4, 27.8, .6, [null, (B) => pram(B, 0), (B) => pram(B, 1), (B) => pram(B, 2), (B) => pram(B, 3)]],
  ['tide', 'south', -133.27, 115.4, Q, [bill('HIGH TIDE 2:07|LOW TIDE 2:07'), bill('HIGH TIDE 2:07|HIGHER TIDE 2:08'), bill('TIDE: YES'), bill('TIDE’S IN.|ALL OF IT'), bill('WE DID SAY')], 1.7],
  ['luck', 'nt', -172.3, -286.8, -Q, [bill('YOUR LUCK TODAY|QUITE GOOD', { c: 0xf2c8a0 }), bill('YOUR LUCK TODAY|AS YESTERDAY', { c: 0xf2c8a0 }), bill('YOUR LUCK TODAY|SOMEBODY ELSE’S', { c: 0xf2c8a0 }), bill('YOUR LUCK|WAS QUITE GOOD', { c: 0xf2c8a0 }), bill('ALL OUT|OF LUCK', { c: 0xf2c8a0 })], 1.7],
  ['choir', 'eb', 37.6, -304.08, 0, [bill('CHOIR NEEDS|ONE TENOR'), bill('CHOIR HAS|A TENOR'), bill('TENOR NEEDS|A CHOIR'), bill('PLEASE STOP|SINGING'), bill('THAT WASN’T|THE CHOIR')], 1.75],
  ['lost', 'north', 101.18, -146.4, -Q, [bill('LOST: PEACOCK|REWARD: ANOTHER PEACOCK'), bill('FOUND: PEACOCK|REWARD WITHDRAWN'), bill('LOST:|SENSE OF PROPORTION'), bill('LOST: GUEST|LAST SEEN ARRIVING'), bill('WE’VE STOPPED|LOOKING FOR YOU')], 10.4],
  ['vote', 'cap', -110.4, -150.2, Q, [board('POLLING STATION|MIND THE STEP'), board('POLLING STATION|MIND THE DOG'), board('YOU’VE VOTED|THANK YOU'), board('YOU VOTED FOR|THIS'), board('IT WAS CLOSE|IT WAS 412 TO YOU')]],
  ['crab', 'east', 205.6, 34.8, -.5, [board('CRAB|£2'), board('CRAB|£3. HE’S LEARNING'), board('CRAB|NOT FOR SALE'), board('CRAB|HAS BOUGHT US'), board('PLEASE KNOCK|(CRAB)')]],
  ['bag', 'air', 4.6, 113.2, .4, [bag(1), bag(1), bag(2), bag(3), bag(4)]],
  ['shoe', 'mall', -331.4, 145.2, 0, [board('SALE|ENDS SOON'), board('SALE|ENDED SOON'), board('EVERYTHING|HAS GONE'), board('PLEASE LEAVE|QUIETLY'), board('ONE CUSTOMER|REMAINING')]],
  ['scar', 'farm', -282.4, 38.4, 0, [bill('EGGS. HONESTY BOX', { w: .8, h: .5 }), bill('EGGS. DISHONESTY BOX', { w: .8, h: .5 }), bill('NO EGGS. SOMEBODY LIED', { w: .8, h: .5 }), bill('THE HENS KNOW', { w: .8, h: .5 }), bill('THE HENS KNEW', { w: .8, h: .5 })], 1.2, 1]
];
function pram(B, k) { const c = 0x24304a; B.push(0, .62, 0, 0, 1, -Q * 0); B.blob(0, 0, 0, .5, .4, .8, c, { e: .6 }); B.pop(); B.blob(0, .86, -.24, .52, .42, .4, c, { e: .8 }); for (const s of [-1, 1]) for (const z of [-.28, .28]) { B.push(s * .27, .17, z, 0, 1, 0, Q); B.cyl(0, -.012, 0, .17, .025, IR, { n: 12, open: 1 }); B.pop(); } B.rod([-.2, .8, .4], [-.2, 1.02, .72], .016, 0xb8bcc4); B.rod([.2, .8, .4], [.2, 1.02, .72], .016, 0xb8bcc4); B.rod([-.2, 1.02, .72], [.2, 1.02, .72], .022, K); if (k === 1) B.blob(0, .82, .06, .3, .16, .3, WH, { e: .6 }); if (k === 2) { B.blob(0, .82, .06, .3, .16, .3, WH, { e: .6 }); B.blob(.02, .94, -.08, .2, .2, .18, 0x5a4a3a, { e: .8 }); } if (k === 3) { B.box(0, .84, .06, .34, .02, .24, 0xf0e8c8); B.push(0, .866, .06, 0, 1, -Q); B.text('GROWN UP', 0, 0, 0, .0062, K, { emi: 0, th: .002 }); B.pop(); } }
function bag(n) { return (B) => { for (let i = 0; i < n; i++) { const c = [0x7a3f2a, 0x2f5a6a, 0x5a4a6a, 0x3a4a3a][i]; B.push((i - (n - 1) / 2) * .62, 0, i % 2 * .16, rnd(i * 3) * .6); B.box(0, 0, 0, .5, .62, .22, c, { pat: 'carpet' }); B.box(0, .62, 0, .2, .04, .04, K); B.box(.12, .3, .115, .12, .08, .008, WH, { no: 'n' }); B.pop(); } }; }
// it's got to be stuck to something
const stand1 = (W, x, y, z, r, h) => { const m = W.part(B => { for (const s of [-1, 1]) B.box(s * .3, 0, -.045, .06, h + .5, .05, 0x3a2f2a); B.box(0, h - .52, -.014, .78, 1.04, .024, 0x6a5238, { pat: 'plank' }); B.box(0, h + .5, -.02, .86, .05, .09, 0x3a2f2a); }); m.position.set(x, y, z); m.rotation.y = r; };
const thing = (W, q, y0) => { const [id, town, x, z, r, st, h = 0] = q, y = y0 + h, parts = []; let on = -1; if (town && h > 1.2 && h < 3) stand1(W, x, y0, z, r, h); reg(W, { id, town, x, y: y + .4, z, n: 4, has: (k) => st[k] !== 0, set(k) { let i = k; while (i > 0 && st[i] === 0) i--; if (i === on) return; if (parts[on]) W.lose(parts[on]); parts[on] = null; on = i; if (st[i]) { const m = parts[i] = W.part(B => { B.push(0, 0, 0, 0); st[i](B); B.pop(); }); m.position.set(x, y, z); m.rotation.y = r; } } }); };

// ---- who's had what done to them. Saved, so it's the same when you come back
const reg = (W, t) => { const e = E().t, k = K4(); t.k = e[t.id] ?? Math.max(0, k - 1); if (t.k > k) t.k = k; t.off = 0; t.set(t.k); (W.turns ||= []).push(t); return t; };
let next = 14; const turnTick = (W, dt) => {
  W.tuT = (W.tuT || 0) + dt; next -= dt; if (W.tuT < .5) return; const step = W.tuT; W.tuT = 0; if (!W.turns) return; const m = RH.me, k = K4(); let b = null;
  for (let i = W.turns.length - 1; i >= 0; i--) { const t = W.turns[i]; if (t.town && t.town !== 'core' && W.towns && !(W.towns[t.town] && W.towns[t.town].st === 2)) { W.turns.splice(i, 1); continue; } const d = hyp(t.x - m.x, t.z - m.z); if (d > 130) continue; if (seen(t.x, t.y, t.z)) { t.off = 0; t.met = 1; } else t.off += step; if (t.k < k && t.off > 1.6 && (!b || !!t.met > !!b.met || t.met === b.met && d < b.d)) { b = t; t.d = d; } }
  if (next > 0 || !b || RH.shot) return; next = 20 + Math.random() * 18; do b.k++; while (b.k < k && !b.has(b.k)); b.set(b.k); b.off = 0; E().t[b.id] = b.k; RH.save();
};

// ================= the flat. It's yours. You'd know
const HOME = [
  // two mugs on the side
  ['hmug', -4.55, .905, .25, 0, [null, (B) => mug(B, 0, R), (B) => { mug(B, 0, R); mug(B, .2, R); }, (B) => { mug(B, 0, R); mug(B, .2, R); B.box(.1, .001, .24, .34, .004, .1, WH); }, (B) => mug(B, .1, WH)]],
  // the hat stand
  ['hstand', 1.35, 0, -2.6, 0, [(B) => stand(B, 0), (B) => stand(B, 1), (B) => stand(B, 1), (B) => stand(B, 2), (B) => stand(B, 3)]],
  // the milk
  ['hmilk', -4.965, 1.42, -.05 - .0, Q, [bill('BUY MILK', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: 0 }), bill('BOUGHT MILK', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: 0 }), bill('WHO BOUGHT|THE MILK', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 }), bill('DON’T DRINK|THE MILK', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 }), bill('THERE WAS|NEVER ANY MILK', { w: .26, h: .2, s: .007, c: 0xf2e08a, up: .12 })]],
  // the post
  ['hpost', 3.6, .004, 1.5 + RH.flatD, 0, [post(1), post(3), post(9), post(20), (B) => { post(1)(B); }]],
  // the plant on the sill
  ['hplant', .62, 1.15, -2.86, 0, [(B) => plant(B, .1, 0x7a6a3a), (B) => plant(B, .16, 0x5a8a4a), (B) => plant(B, .3, 0x4a9a5a), (B) => plant(B, .42, 0x3a8a4a, 1), (B) => plant(B, .02, 0x7a6a3a)]],
  // a chair by the bed. In case anybody wants to sit with you
  ['hchair', 1.9, 0, -.5, 0, [null, null, (B) => { B.push(-.1, 0, .5, 1.9); chair(B, 0x6a7a8a); B.pop(); }, (B) => { B.push(.22, 0, .3, 1.6); chair(B, 0x6a7a8a); B.pop(); }, (B) => { B.push(.34, 0, .1, 1.57); chair(B, 0x6a7a8a); B.box(0, .5, -.245, .5, .44, .04, 0xb87a8a); B.blob(.02, .53, .04, .22, .1, .16, 0xb87a8a, { e: .7 }); B.pop(); }]],
  // the calendar
  ['hcal', -4.965, 1.72, -1.98, Q, [cal('19', 0), cal('19', 1), cal('19', 2), cal('19', 3), cal('19', 4)]],
  // slippers. You haven't got any
  ['hslip', 2.36, .004, .55, -.6, [null, (B) => slip(B, 0), (B) => slip(B, .0), (B) => slip(B, PI), (B) => { slip(B, PI); B.push(.55, 0, .1, .2); slip(B, 0); B.pop(); }]]
];
function mug(B, x, c) { B.cyl(x, 0, 0, .05, .11, c, { n: 9 }); B.cyl(x, .111, 0, .042, .002, 0x3a2418, { n: 9 }); B.box(x + .062, .03, 0, .03, .055, .014, c); }
// it's a hat stand. It's got a hat on
function stand(B, k) { const c = k > 1 ? 0xb8c0c8 : 0x5a3a26; B.cyl(0, .03, 0, .024, 1.72, c, { n: 7 }); for (let i = 0; i < (k > 1 ? 5 : 3); i++) { const a = i / (k > 1 ? 5 : 3) * PI * 2 + .4; B.rod([0, .09, 0], [Math.sin(a) * .27, .03, Math.cos(a) * .27], .018, c, { n: 5 }); if (k > 1) B.blob(Math.sin(a) * .27, .03, Math.cos(a) * .27, .05, .06, .05, IR, { e: 1, u: 6, v: 4 }); } for (const s of [-1, 1]) B.rod([0, 1.7, 0], [s * .16, 1.8, 0], .014, c, { n: 5 }); if (k < 3) { B.cyl(.0, 1.76, 0, .17, .016, 0x3a3430, { n: 14 }); B.cyl(0, 1.776, 0, .1, .11, 0x3a3430, { n: 12, taper: .9 }); } if (k === 1) B.box(-.16, 1.0, .02, .2, .7, .06, 0x8a7a5a, { taper: .5 }); if (k > 1) { B.blob(.16, 1.56, 0, .14, .24, .05, 0xd8e8f0, { e: .5 }); B.rod([.16, 1.44, 0], [.16, 1.05, .03], .006, 0xd8e8f0, { n: 4 }); } if (k > 2) B.rod([.16, 1.05, .03], [.5, .62, .4], .006, 0xd8e8f0, { n: 4 }); }
function post(n) { return (B) => { for (let i = 0; i < n; i++) { B.push((rnd(i * 2.3) - .5) * Math.min(.9, n * .12), i * .004, (rnd(i * 4.7) - .5) * Math.min(.6, n * .09), rnd(i) * 6); B.box(0, 0, 0, .24, .003, .16, [WH, 0xe8dcc0, 0xd8e0e8][i % 3], { no: 'd' }); B.box(.08, .004, -.05, .03, .001, .035, i % 4 ? 0x3a6a9a : R, { no: 'd' }); B.pop(); } }; }
function plant(B, h, c, lean = 0) { B.cyl(0, 0, 0, .06, .11, 0xb0603a, { n: 9, taper: 1.25 }); B.cyl(0, .111, 0, .066, .003, 0x3a2a20, { n: 9 }); if (h < .05) { B.cyl(0, .11, 0, .012, .03, c, { n: 5 }); return; } for (let i = 0; i < 6; i++) { B.push(0, .11, 0, lean ? 1.2 + (i - 3) * .16 : i * 1.05, 1, lean ? .7 + i * .06 : .25 + i % 3 * .16); B.box(0, 0, 0, .04, h * (.8 + rnd(i) * .5), .008, c, { taper: .15 }); B.pop(); } }
function slip(B, r) { B.push(0, 0, 0, r); for (const s of [-1, 1]) { B.blob(s * .09, .03, 0, .11, .06, .26, 0x7a5a7a, { e: .7 }); B.blob(s * .09, .06, .05, .11, .07, .13, 0x8a6a8a, { e: .8 }); } B.pop(); }
function cal(d, k) { return (B) => { B.box(0, -.24, .004, .36, .5, .008, WH, { no: 'n' }); B.box(0, .13, .01, .36, .13, .006, R, { no: 'n' }); B.text('NOVEMBER', 0, .185, .018, Math.min(.0058, .3 / B.measure('NOVEMBER')), WH, { emi: 0, th: .003 }); for (let i = 0; i < 30; i++) { const x = (i % 7 - 3) * .046, y = .085 - Math.floor(i / 7) * .058, g = i === 18; B.box(x, y - .02, .012, .034, .04, .002, g ? R : 0xd8d0bc, { no: 'n' }); if (!g && (k > 0 && i < 18 && k < 3 || k === 3)) { B.push(x, y, .016, 0, 1, 0, .8); B.box(0, -.022, 0, .006, .044, .001, K, { no: 'n' }); B.pop(); } if (!g && k === 4) B.box(x, y - .02, .015, .034, .04, .002, R, { no: 'n' }); } void d; }; }

// ================= putting them out
RH.CITY.D.push(function eggs(C) { const W = C.W; kn = known(); for (const q of THING) if (q[1] === 'core') thing(W, q, C.fl(q[2], q[3])); signs(W, 'core'); W.tick((dt) => turnTick(W, dt)); for (const f of EG.city) f(C, W); });
for (const id of Object.keys(RH.TOWNS)) if (THING.some(q => q[1] === id) || SIGN.some(q => q[0] === id)) RH.piece(id, (C, W) => { for (const q of THING) if (q[1] === id) thing(W, q, q[7] ? C.fl(q[2], q[3]) : q[6] > 6 ? 0 : C.fl(q[2], q[3])); signs(W, id); });
EG.city = []; EG.thing = thing; EG.reg = reg; EG.bill = bill; EG.board = board; EG.chair = chair; EG.seen = seen; EG.K4 = K4;
{ const b0 = RH.areas.home.build; RH.areas.home.build = function (B, W, s) { b0.call(this, B, W, s); kn = known(); for (const [id, x, y, z, r, st] of HOME) thing(W, [id, 0, x, z, r, st, y], 0); for (const t of W.turns) { t.k = Math.max(t.k, E().t[t.id] ?? Math.max(0, kn - 1)); } W.tick((dt) => turnTick(W, dt)); if (EG.home) EG.home(W, B); }; }

// ================= the forum. It's the same thread. It's always been the same thread
const th = (id, g, l) => { const cur = () => l[Math.min(l.length - 1, kn)]; RH.THREADS && RH.THREADS.push({ id, nu: 1, g, who: 'a', when: () => S().f.city, get s() { return cur()[0]; }, get op() { return cur()[1]; }, get r() { return cur()[2].map(q => q[0] === '#' ? ['r', q.slice(1)] : ['a', q]); } }); };
th('egf1', 'foot', [
  ['noise from the flat upstairs', 'somebody’s moving furniture. it’s 2 in the morning', ['it’s always 2 in the morning', 'have you tried a broom', '>>2\nthey’ve got a broom too. they knocked back', 'I live in a bungalow and I have this']],
  ['noise from the flat upstairs', 'it’s not furniture. it’s one chair\nit goes from the window to the bed and back', ['that’s just walking with extra steps', 'which floor', 'third', 'I’m on the fourth. I haven’t got a chair']],
  ['noise from the flat upstairs', 'I went up. there’s nobody up there. there’s a chair', ['is it by the bed', 'how did you know it was by the bed', 'it’s always by the bed', '#that’s my flat']],
  ['noise from the flat upstairs', 'it’s stopped', ['good', 'is it good', 'I miss it a bit', 'somebody should go up']],
  ['noise from the flat upstairs', 'they came up. they were so careful with the door\nthey said they’d only be a minute and they sat down in the chair', ['who', '>>1\nwho do you think', 'did it hear them', 'keep talking. it helps. that’s what the leaflet says']]
]);
th('egf2', 'clock', [
  ['post the last thing you ate', 'soup', ['toast', 'soup', 'toast, but in soup', 'I had half a sandwich in 1999', '>>4\nwhat was in it', '>>5\nit was the good half']],
  ['post the last thing you ate', 'soup', ['soup', 'also soup', 'did we all have soup', 'I don’t remember going to a shop']],
  ['post the last thing you ate', 'soup. it was lukewarm. somebody blew on it first', ['mine too', 'who blew on it', 'I thought that was me', 'has anybody seen a spoon. ever']],
  ['post the last thing you ate', 'I can’t taste it any more. I can hear the spoon', ['>>1\nstop', 'I can hear it now', 'ty now we can all hear it']],
  ['post the last thing you ate', 'they’ve moved it to a tube. it’s very convenient', ['nice', 'saves on washing up', '#what tube', '>>3\nnever mind love. eat something']]
]);
th('egf3', 'pigeon', [
  ['counted the pigeons again', 'eleven', ['eleven here', 'eleven', 'I got twelve but one of them was a glove', '>>3\ncount the glove']],
  ['counted the pigeons again', 'still eleven. it’s been eleven since I started\nI’ve seen two of them die', ['they rotate', 'like tyres', 'mine take it in turns to look at me']],
  ['counted the pigeons again', 'eleven. they’ve all got the same leg missing', ['which leg', 'the left', 'that’s how you can tell which side the bed’s on', 'which side the WHAT']],
  ['counted the pigeons again', 'ten', ['ten here', 'ten', 'oh no', 'who had the window open']],
  ['counted the pigeons again', 'it isn’t a wire. they’re not pigeons\nit goes along and then one of them goes up', ['as long as it keeps going up', 'count it for us', '#eleven', 'good. again']]
]);
th('egf4', 'you', [
  ['does anybody know white_rabbit in real life', 'I feel like I do', ['nobody knows anybody in real life', 'they owe me a ladder', 'nice person. smells of string']],
  ['does anybody know white_rabbit in real life', 'they walked past me on elm street. they said nothing. I said “nothing” back', ['same thing happened to me tomorrow', 'they always look like they’ve just remembered something']],
  ['does anybody know white_rabbit in real life', 'I used to. they took sugar in everything', ['took?', 'takes. I meant takes', 'let’s all just say takes']],
  ['white_rabbit appreciation thread', 'didn’t they make you laugh though', ['they did', 'remember the horse', 'they’d have loved this thread', '#I’m right here', 'it’s like they’re still with us']],
  ['anyone who’d like to say something to white_rabbit', 'one at a time. they said it’s fine to touch the hand', ['your ladder’s still in my hall. no hurry', 'I kept your seat', '#hello?', 'did you see that. its finger went', 'type something else. quick. again']]
]);

// ================= the phone. Whoever it is, they've got your number
const TX = [
  [0, 'UNKNOWN', 'is this the plumber'], [0, 'YOUR OPERATOR', 'You have used 0 minutes. You have used 0 minutes. You have used 0 minutes.'],
  [1, 'UNKNOWN', 'sorry to bother you again. are you SURE you’re not the plumber'], [1, 'YOUR OPERATOR', 'You have 1 minute left. It’s this one.'],
  [2, 'UNKNOWN', 'this is the plumber. we’ve had a message from you'], [2, 'YOU', 'don’t reply to this one. I did and look'],
  [3, 'UNKNOWN', 'it’s the drip. it’s stopped. I thought you’d want to know'], [3, 'YOUR OPERATOR', 'Thank you for having been a customer.'],
  [4, 'UNKNOWN', 'we turned it back on. somebody asked us to. they were ever so polite'], [4, 'YOU', 'I’ve warmed up your side']
];
TX.forEach(([k, f, t], i) => RH.text('eg' + i, f, (s) => s.f.city && kn >= k && (!i || s.t === undefined || !!E().n.min && E().n.min > 6 + i * 5), t));

// ================= now and then. Never twice in ten minutes, and never when you're busy
const near = (W, a, b, f) => { const m = RH.me; let o = null, d0 = b; for (const n of W.npcs) { if (!n.on || n.gone || !n.J.aR) continue; const d = hyp(n.x - m.x, n.z - m.z); if (d > a && d < d0 && Math.abs(n.y - m.y) < 2 && (!f || f(n))) { o = n; d0 = d; } } return o; };
const Eu = new T.Euler(), arm = (J, u, t) => { if (!J.aR) return; J.aR.quaternion.setFromEuler(Eu.set(-.3 * u, 0, 2.5 * u)); if (J.fR) J.fR.quaternion.setFromEuler(Eu.set(-.35 * u, 0, Math.sin(t * 9) * .42 * u)); };
const RARE = {
  // they wave. So do you. You hadn't meant to
  wave: (W) => { const n = near(W, 4, 15, (q) => seen(q.x, q.y + 1.4, q.z)); if (!n || RH.me.pose) return null; let t = 0; const b0 = n.base; return (dt) => { t += dt; n.base = n.face = Math.atan2(RH.me.x - n.x, RH.me.z - n.z); const e = (a, b) => clamp((t - a) / .35) * (1 - clamp((t - b) / .4)); arm(n.J, e(.6, 3), t); const m = RH.me, u = e(1.7, 3); if (u > 0 && hyp(m.vx, m.vz) < 1) arm(m.J, u, t); if (t < 3.6) return false; n.base = b0; return true; }; },
  // everybody stops for a second. Then nobody did
  stop: (W) => { if (W.npcs.filter(n => n.on && hyp(n.x - RH.me.x, n.z - RH.me.z) < 28).length < 3) return null; const l = W.npcs.filter(n => n.on), p = l.map(n => [n.x, n.z, n.face]); let t = 0; for (const n of l) n.J.eg0 = 1; RH.audio.still = 1; if (RH.music) RH.music.duck(0, 1300); return (dt) => { t += dt; l.forEach((n, i) => { [n.x, n.z, n.face] = p[i]; n.J.root.position.x = n.x; n.J.root.position.z = n.z; }); if (t < 1.05) return false; for (const n of l) n.J.eg0 = 0; RH.audio.still = 0; return true; }; },
  // it's for you. It's from you
  ring: (W) => { if (W.id !== 'city' || W.ringing || !W.phones) return null; const L = E().l || []; if (L.length < 3) return null; const m = RH.me, q = W.phones.filter(p => hyp(p.x - m.x, p.z - m.z) < 34 && Math.abs(p.y - m.y) < 3).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; if (!q) return null; W.ringing = q; q.eg = 1; let t = 0, r = 0; return (dt) => { if (W.ringing !== q) return true; t += dt; if (t > r) { r += 2.2; fx('ring'); } if (t > 24) { W.ringing = null; q.eg = 0; return true; } return false; }; },
  // you stop. They stop. They're a bit late
  steps: () => { const m = RH.me; if (hyp(m.vx, m.vz) < 3) return null; let t = 0, n = 0; return (dt) => { t += dt; if (!n) { if (hyp(m.vx, m.vz) < .4) { n = 1; t = 0; } else return t > 40; } if (n < 4 && t > n * .34) { n++; fx('foot'); } return n >= 4; }; },
  // from the inside
  knock: (W) => { const m = RH.me, d = W.doors.find(o => o.to && hyp(o.x - m.x, o.z - m.z) < 5) || (W.def.inside ? W.doors[0] : null); if (!d) return null; let t = 0, n = 0; return (dt) => { t += dt; if (n < 3 && t > n * .42) { n++; fx('knock'); } return n >= 3; }; },
  text: () => { if (!RH.phone || !RH.phone.push) return null; const l = ['are you coming up', 'I heard you on the stairs. it’s fine', 'you left the light on so I sat in it']; RH.phone.push('YOU', l[count('rt') % l.length]); return () => true; },
  // it all goes quiet, and you can hear one thing
  hush: () => { let t = 0; RH.audio.still = 1; if (RH.music) RH.music.duck(0, 4200); return (dt) => { const a = Math.floor(t / 1.1); t += dt; if (Math.floor(t / 1.1) !== a) fx('tick'); if (t < 4.2) return false; RH.audio.still = 0; return true; }; }
};
{ const p0 = RH.pose; RH.pose = (J, ...a) => { if (J.eg0) return; return p0(J, ...a); }; }
{ const a0 = RH.dread.answer; RH.dread.answer = (W, q) => { if (!q.eg) return a0(W, q); q.eg = 0; return RH.scene(async () => { W.ringing = null; RH.me.face = Math.atan2(q.bx - q.x, q.bz - q.z); fx('tap'); await RH.wait(500); const l = (E().l || []).splice(0, 2); for (const s of l) await tell(['A VOICE: ' + s, '*It’s your voice. You remember saying it.'].join('|')); fx('ringoff'); }); }; }
// what you've said, so somebody can say it back
{ const s0 = RH.ui.say; let last = 0; RH.ui.say = function (who, w) { if (who === 'YOU' && typeof w === 'string' && w.length > 12 && w.length < 90 && RH.S && RH.W && performance.now() - last > 9e4) { last = performance.now(); const l = E().l ||= []; if (!l.includes(w)) { l.push(w); if (l.length > 9) l.shift(); } } return s0.apply(this, arguments); }; }
let rare = null, rT = 420, gap = 0, W1 = null; const scare = EG.scare = (s) => { gap = Math.max(gap, s); }; EG.quiet = () => !rare && gap <= 0;
// one fright at a time. If something else has just had a go (the future's, the dark's, the end of a job), leave it alone for a bit
{ const A = RH.audio, f0 = A.fx; A.fx = function (n) { if (n === 'sting' || n === 'scream') scare(120); else if (n === 'whisper' || n === 'near') scare(8); return f0.apply(this, arguments); }; const F = RH.FU; if (F) { const s0 = F.set, c0 = F.cheer; F.set = function () { scare(120); return s0.apply(this, arguments); }; if (c0) F.cheer = function () { const r = c0.apply(this, arguments); if (r) scare(120); return r; }; } }
const calm = (W) => gap <= 0 && !(W.evs || []).some(q => q.k !== 'signs' && q.k !== 'lies') && !RH.busy() && !RH.shot && !(RH.jobs && RH.jobs.active()) && !W.foes.some(f => f.state !== 'down' && hyp(f.x - RH.me.x, f.z - RH.me.z) < 30) && !RH.police.hunting() && !(RH.phone && RH.phone.ringing && RH.phone.ringing()) && !W.def.fly && !RH.me.lad;
const rareTick = (dt, W) => { gap -= dt; if (W !== W1) { W1 = W; scare(60); } if (RH.jobs && RH.jobs.active()) scare(90); if (rare) { if (rare.W !== W || !RH.shot && rare.f(dt)) { if (rare.W !== W) RH.audio.still = 0; rare = null; } return; } if (kn < 3) return; rT -= dt; if (rT > 0 || !calm(W)) return; const l = Object.keys(RARE).filter(k => k !== E().r), id = l[Math.floor(Math.random() * l.length)], f = RARE[id](W); if (!f) { rT = 9; return; } E().r = id; rT = 600 + Math.random() * 420; rare = { W, f, id }; W.et = Math.max(W.et || 0, 45); };
EG.rare = (id) => { const f = RARE[id](RH.W); if (f) rare = { W: RH.W, f, id }; return !!f; }; EG.RARE = RARE; EG.THING = THING; EG.SIGN = SIGN; EG.HOME = HOME;

// ================= every frame, wherever you are
let min = 0; { const t0 = RH.dread.tick; RH.dread.tick = (dt, W) => { t0(dt, W); if (!W || !W.def || W.id === 'title' || !RH.S) return; if ((kt -= dt) <= 0) { kt = 1; kn = known(); if ((min += 1) >= 60) { min = 0; count('min'); } } rareTick(dt, W); for (const f of EG.ticks) f(dt, W); }; }
EG.ticks = [];

// the count. There's a row of them under the map already, and nobody ever finishes those either
{ const m0 = RH.ui.map; RH.ui.map = (...a) => { const r = m0(...a), f = document.querySelector('#map .foot'); if (f) { const e = document.createElement('span'), n = ST.found() + Object.keys(E().f).length; e.innerHTML = `<b>${n}/?</b> things nobody was meant to find`; if (n) f.append(e); } return r; }; }
})();
