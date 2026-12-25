// Scenery: the skies, the outlines of the places you can't get to from here, and sitting down to look at them.
// How to use it: rh/w/scenery/API.md. The save is S.sc, and only in here is it written.
//   RH.scenery.SKY[name]                       an hour: sky, haze, light, ink and fog together
//   RH.scenery.hour(name | null, secs)         go to it, or back to whatever this place would have
//   RH.scenery.toward(name, k, secs)          and part of the way on to another: the sun going down
//   RH.scenery.zone({ sky, area, when(m, W), secs })     somewhere it's always that hour
//   RH.scenery.seat({ id, area, x, y, z, f, how, cam, sky, prop, start, stay, tick, late, away })   one place to sit. views1.js and views2.js call this
//   RH.scenery.mirror(W, { rect, y, calm, mud, boxes, lights })   water that knows what's behind it
//   RH.scenery.paper(W, fn, { y })             a far off thing cut out of dark paper, and itself again upside down in the water
//   RH.scenery.lights                          the far lights: power(town, 0..1)
//   RH.scenery.sat                             the seat you're in, or null
// Loaded before views1.js and views2.js.
(() => {
const T = THREE, G = RH.gfx, U = G.u, { clamp, rnd, lerp } = RH, V3 = T.Vector3, V4 = T.Vector4, PI = Math.PI, hyp = Math.hypot, ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, still = matchMedia('(prefers-reduced-motion: reduce)');
const SC = RH.scenery = { SKY: {}, SEATS: {}, sat: null };

// ================= the hours. Light, ink, fog and sky go together, or it looks like a bit of coloured glass
// tone: horizon, middle, top, how high the haze goes. at: which way the sun is, how high, how big. glow: how light it is round it, how wide, how one-sided, the sun itself.
// cloud: how much, how light, how low it starts, how fast. flash: k, x, z, how narrow. lamp and dir: what lights you. inks as G.inks. fog: where from, how thick
Object.assign(SC.SKY, {
  rain: { top: 0x24408a, mid: 0x6a78c0, low: 0xbfe0cc, sun: 0xe8f4e0, at: [2.83, .02, .05], tone: [.74, .5, .17, .1], glow: [.8, .34, .35, 0], cloud: [.45, .36, .12, .012], stars: .25, hemi: [0x7a90e8, 0x2a2840, .17], lamp: [0xb0c4ff, .24], inks: [0x0b0c18, 0x5a70b8, 0xf4f4e8, 8.6, .17], fog: [34, .0085] },
  dawn: { top: 0x4058b8, mid: 0xe88a98, low: 0xffc070, sun: 0xffd080, at: [2.74, .17, .075], tone: [.93, .7, .36, .1], glow: [.95, .3, .45, .97], cloud: [.4, .62, .1, .01], moon: 0, dry: 1, hemi: [0x7a84d8, 0x7a4a48, .26], lamp: [0xffa060, .9], dir: [8, 9, -26], inks: [0x141232, 0x7a6498, 0xffe8cc, 7, .27], fog: [30, .0075] },
  fence: { top: 0x1e2468, mid: 0xb83a72, low: 0xff7a30, sun: 0xffb040, at: [0, .06, .078], tone: [.88, .5, .13, .1], glow: [.94, .26, .72, .985], cloud: [.55, .3, .07, .006], moon: 0, dry: 1, hemi: [0x5a50b0, 0x5a2a30, .3], lamp: [0xff8038, .95], dir: [-3, 7, 28], inks: [0x120c24, 0xa8485c, 0xffe0bc, 8, .32], fog: [30, .009] },
  stars: { top: 0x0c1238, mid: 0x20386a, low: 0x4a7a8a, tone: [.3, .16, .05, .1], glow: [0, .2, 0, 0], stars: 1, moon: 0, hemi: [0x4a68c0, 0x101420, .08], lamp: [0x90b0ff, .1], inks: [0x05070f, 0x1c3050, 0xeaf0f4, 9, .07], fog: [30, .011] },
  storm: { top: 0x1c2040, mid: 0x3a4470, low: 0x7a9ab0, tone: [.46, .26, .1, .07], glow: [0, .2, 0, 0], cloud: [.95, .13, .035, .02], flash: [.9, 1, .05, 16], moon: 0, hemi: [0x5a78b0, 0x181c2c, .12], lamp: [0x90a8d0, .14], inks: [0x080a12, 0x44587c, 0xeef0ea, 8.6, .17], fog: [28, .01] },
  glow: { top: 0x2c2444, mid: 0x80485c, low: 0xf0a058, tone: [.62, .44, .24, .13], glow: [0, .2, 0, 0], cloud: [.7, .34, .05, .008], moon: 0, hemi: [0x8a6aa0, 0x3a2424, .15], lamp: [0xc8a0a0, .16], inks: [0x0e0a14, 0x9a5c58, 0xffe8cc, 8.6, .22], fog: [30, .0085] },
  desert: { top: 0x0a0e34, mid: 0x3a2c78, low: 0xd8685a, tone: [.5, .2, .05, .06], glow: [0, .2, 0, 0], stars: 1, moon: 0, hemi: [0x5a5ac8, 0x401c28, .16], lamp: [0xa8a8ff, .24], inks: [0x0a0614, 0x583468, 0xfaeacc, 8, .14], fog: [40, .005] },
  ship: { top: 0x2a6a98, mid: 0xf0908a, low: 0xffc858, sun: 0xffe090, at: [-1, .045, .085], tone: [.94, .74, .34, .1], glow: [.96, .34, .6, .975], cloud: [.4, .62, .1, .02], moon: 0, dry: 1, hemi: [0x7a90d0, 0x7a4a40, .34], lamp: [0xff9850, 1.1], dir: [-24, 9, 15], inks: [0x141a30, 0xc07870, 0xfff0d0, 7, .36], fog: [40, .005] },
  egypt: { top: 0x34206c, mid: 0xc83a5a, low: 0xff9038, sun: 0xff7a30, at: [5.12, .1, .17], tone: [.84, .52, .2, .1], glow: [.86, .26, .5, .9], moon: 0, dry: 1, hemi: [0x6a48b8, 0x5a2420, .22], lamp: [0xff7030, 1], dir: [-26, 9, 10], inks: [0x140a1e, 0xa84850, 0xffe4c0, 8, .3], fog: [44, .006] }
});

// ---- the town's own sky, with more in it. One mesh, one go, as it always was
const NZ = `uniform sampler2D uNz;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}`;
const HOUR = `uniform vec3 qt,qm,ql,qs,bd;uniform float st;uniform vec4 tn,sd,gl,cl,fl;
// clouds are flat things a long way up, seen edge on: so they lie down and get thinner the further off they are
float cld(vec2 p){return vn(p)*.56+vn(p*2.7+17.)*.29+vn(p*6.1+5.)*.15;}
void hour(vec3 n,float y,inout float t,inout vec3 c,float star,float rough){vec2 fw=normalize(n.xz+1e-5),sh=normalize(sd.xz);float Y=max(y,0.),az=dot(fw,sh),sn=mix(1.,.5+.5*az,gl.z);sn*=sn;float a=1.-exp(-Y/tn.w),b=1.-exp(-Y/(tn.w*3.4));
float q=mix(mix(tn.x,tn.y,a),tn.z,b);q=mix(mix(tn.z,q,.45),q,sn);vec3 k=mix(mix(mix(ql,qm,.6),ql,sn),qm,a);k=mix(k,qt,b);
if(st>.01&&rough<.5){float mb=dot(n,normalize(bd)),mw=exp(-mb*mb*26.)*(.35+.9*vn(vec2(atan(n.x,-n.z)*5.+9.,n.y*9.)))*smoothstep(.02,.22,y);vec2 sc=vec2(atan(n.x,-n.z)*64.,y*76.),si=floor(sc),sf=fract(sc)-.5;sf-=(vec2(h(si+2.),h(si+9.))-.5)*.7;float sm=step(1.-.16-.5*mw,h(si+31.))*step(length(sf),.07+.13*h(si+5.))*(.35+.65*h(si+17.))*smoothstep(.03,.12,y);q=mix(q,q+.13,mw*st);k=mix(k,vec3(1.05,.98,1.1),mw*st*.45);float sx=max(star,sm)*st*(1.-smoothstep(.42,.75,q));q=mix(q,.97,sx);k=mix(k,vec3(1.),sx);}
float s=dot(n,normalize(sd.xyz)),r=acos(clamp(s,-1.,1.)),g=exp(-r/gl.y)*step(.01,gl.x);q=mix(q,gl.x,g*.85);k=mix(k,qs,min(1.,g*1.2));
if(gl.w>0.){float e=1.-smoothstep(sd.w,sd.w*1.04,r);e*=1.-smoothstep(0.,.004,-y);q=mix(q,gl.w,e);k=mix(k,mix(qs,vec3(1.),.34*smoothstep(-.6,.9,(n.y-sd.y)/sd.w)),e);}
if(cl.x>.01){float up=1./(Y+.085);vec2 e=vec2(dot(fw,sh),fw.x*sh.y-fw.y*sh.x)*up;vec2 p=vec2(e.x*1.5,e.y*.62)+vec2(0.,uTime*cl.w)+3.;float far=smoothstep(.0,.12,Y);
float v=mix(vn(p*vec2(1.,.6)),cld(p),.35+.65*far),th=.64-.34*cl.x,h0=smoothstep(th,th+.2,v)*smoothstep(cl.z,cl.z+.05,Y)*(1.-smoothstep(.45,.85,Y)*.75);
float edge=clamp((v-vn(p+vec2(.42,0.))*.56-.2)*2.6,0.,1.),lit=exp(-r/(gl.y*2.3+.01))*step(.01,gl.x);float up1=lit*(.35+.75*edge)*(1.-smoothstep(.3,1.,h0)*.45);
q=mix(q,mix(cl.y,gl.x,clamp(up1*1.25,0.,1.)),h0*.94);k=mix(k,mix(mix(qt,qm,.35),mix(qs,ql,.35),clamp(up1*1.7,0.,1.)),h0*.94);
// long bars low down, across the front of it
float bz=vn(vec2(atan(e.y,e.x)*2.6+uTime*cl.w*.5+40.,Y*62.)),bar=smoothstep(.60,.72,bz-.10*(1.-cl.x))*smoothstep(.006,.02,Y)*(1.-smoothstep(.07,.19,Y))*step(.01,gl.x)*(1.-.45*rough);q=mix(q,mix(cl.y*1.1,gl.x*.72,lit),bar*.8);k=mix(k,mix(qm,mix(ql,qs,.3),lit),bar*.8);}
if(fl.x>.001){float d=dot(fw,normalize(fl.yz)),w=exp(-(1.-d)*fl.w)*exp(-Y*4.)*(.55+.45*vn(vec2(dot(n.xz,vec2(fl.z,-fl.y))*9.+20.,Y*30.)));q=mix(q,.93,w*fl.x);k=mix(k,vec3(.95,1.,1.2),w*fl.x);}
t=q;c=k;}`;
const own = () => ({ fgc: U.uFogCol, uNz: U.uNz, und: { value: 1 }, on: { value: 0 }, nm: { value: 0 }, qt: { value: new V3() }, qm: { value: new V3() }, ql: { value: new V3() }, qs: { value: new V3() }, tn: { value: new V4(.5, .4, .2, .1) }, sd: { value: new V4(0, 0, 1, .06) }, gl: { value: new V4(0, .2, 0, 0) }, cl: { value: new V4() }, st: { value: 0 }, bd: { value: new V3(.55, .42, .72) }, fl: { value: new V4(0, 0, 1, 9) } });
let SU = null; const patch = (sky) => {
  const m = sky.material, u = m.uniforms; let f = m.fragmentShader, bad = null; if (u.fgc) return; const put = (a, b) => { if (!(a instanceof RegExp ? a.test(f) : f.includes(a))) { bad = a; return; } f = f.replace(a, b); };
  put('void main(){', () => `uniform vec3 fgc;uniform float und,on,nm;${NZ}\n${HOUR}\nvoid main(){float starry=0.;`);
  put('t*=smoothstep(-.12,-.09,y);', 't*=mix(smoothstep(-.12,-.09,y),1.,und);'); put('if(s>.80-stars*.45&&', 'if(s>.80-.42*st&&y>.02)starry=star;if(s>.80-stars*.45&&');
  put(/gl_FragColor=vec4\((-log[\s\S]*?),0\.\);/, (_, e) => `vec3 col=${e};if(on>.001){float t2=t;vec3 c2=vec3(1.);hour(n,y,t2,c2,starry,0.);col=mix(col,mix(-log(1.-min(t2,.99))/key*c2,col,max(step(l,1.),ray)*front*(1.-dawn)*(1.-nm)),on);}
// what's under the edge of the world is more weather, and not a hole. The higher up you are the more of it there is
col=mix(col,fgc,und*smoothstep(.004,-.035-.0024*clamp(cameraPosition.y-8.,0.,70.),y));gl_FragColor=vec4(col,0.);`);
  if (bad) return console.warn('sky', String(bad).slice(0, 60)); Object.assign(u, SU = own()); m.fragmentShader = f; m.needsUpdate = true;
  // a film takes a copy, and wants the plain one
  const c0 = m.clone; m.clone = function () { const c = c0.call(this); c.uniforms.uNz = U.uNz; c.uniforms.fgc = U.uFogCol; c.uniforms.on = { value: 0 }; c.uniforms.und = { value: 0 }; return c; };
};
if (RH.sky) patch(RH.sky); else { const mk = RH.makeSky; RH.makeSky = function () { const r = mk.apply(this, arguments); patch(RH.sky); return r; }; }

// ---- going from one to another. Everything's a number, and they all go together
const tint = (c, v) => { const l = G.lin(c), q = l[0] * .3 + l[1] * .55 + l[2] * .15 + 1e-4; v.set(...l.map(a => Math.min(5, a / q))); }, rgb = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const SN = ['qt', 'qm', 'ql', 'qs', 'tn', 'sd', 'gl', 'cl', 'fl'], pack = (p) => { // the sky's half, then the light's
  const a = new V3(), q = [p.top, p.mid, p.low, p.sun ?? p.low].flatMap(c => { tint(c, a); return a.toArray(); }), [az, el, r] = p.at || [0, 0, .06];
  const k = p.inks, e = k[3], s = rgb(k[1]).map(v => Math.pow(v, 2.2)), l = -Math.log(1 - k[4]) / e, w = s[0] * .32 + s[1] * .46 + s[2] * .22;
  return { p, sky: [...q, ...p.tone, Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el), r, ...(p.glow || [0, .2, 0, 0]), ...(p.cloud || [0, 0, 0, 0]), ...(p.flash ? [0, ...p.flash.slice(1)] : [0, 0, 1, 9]), p.stars || 0, p.moon === 0 ? 1 : 0],
    lit: [...rgb(p.hemi[0]), ...rgb(p.hemi[1]), p.hemi[2], ...rgb(p.lamp[0]), p.lamp[1], ...rgb(k[0]), ...rgb(k[1]), ...rgb(k[2]), e, ...s.map(v => l * v / w), ...p.fog] }; };
const PK = {}, packed = (n) => PK[n] ||= pack(SC.SKY[n]), H = SC.H = { n: null, want: null, u: 1, secs: 6, k: 0, sky: null, lit: null, f0: null, f1: null };
const skySet = (l) => { let i = 0; for (const n of SN) { const v = SU[n].value, c = v.isVector4 ? 4 : 3; for (let j = 0; j < c; j++) v.setComponent(j, l[i++]); } SU.st.value = l[i++]; SU.nm.value = l[i]; };
let ask = null; SC.hour = (n, secs = 6) => { ask = n ? { n, secs } : null; }; SC.now = () => H.want;
// part of the way from the hour you're in to another one, as the crow flies: toward('gone', 0..1, how many seconds to get there)
const TO = { n: null, k: 0, w: 0, s: 1 }; SC.toward = (n, k, secs = 1) => { if (n) TO.n = n; TO.w = n ? clamp(k) : 0; TO.s = Math.max(.05, secs); };
const step = (dt, n, secs) => {
  if (!SU) return; if (n !== H.want) { H.want = n; H.secs = Math.max(.01, secs); if (n) { const to = packed(n); if (H.k > .02 && H.sky && H.n !== n) { H.f0 = { sky: H.sky.slice(), lit: H.lit.slice() }; H.u = 0; } else { H.f0 = null; H.u = 1; } H.f1 = to; H.n = n; } }
  if (!H.f1) return; const d = dt / H.secs; H.k = clamp(H.k + (H.want ? d : -d)); if (H.k <= 0 && !H.want) { SU.on.value = 0; TO.n = null; TO.k = 0; H.f1 = H.sky = H.lit = null; H.n = null; return; } H.u = clamp(H.u + d); const u = ease(H.u), mix = (a, b) => b.map((v, i) => lerp(a[i], v, u));
  H.sky = H.f0 && H.u < 1 ? mix(H.f0.sky, H.f1.sky) : H.f1.sky.slice(); H.lit = H.f0 && H.u < 1 ? mix(H.f0.lit, H.f1.lit) : H.f1.lit.slice(); if (H.f1.p.flash) H.sky[28] = flash(dt, H.f1.p.flash[0]); if (TO.n) { TO.k += clamp(TO.w - TO.k, -dt / TO.s, dt / TO.s); const q = packed(TO.n), k = TO.k; if (k > 0) { H.sky = H.sky.map((v, i) => i === 28 ? v : lerp(v, q.sky[i], k)); H.lit = H.lit.map((v, i) => lerp(v, q.lit[i], k)); } } skySet(H.sky); SU.bd.value.set(...(H.f1.p.band || [.55, .42, .72])); SU.on.value = ease(H.k); // band: which way up the Milky Way is
};
SC.I = { sun: 16, glow: 20, cloud: 24, flash: 28, hemi: 6, lamp: 10, expo: 20, fogc: 21, fog: 24 }; // where things are in H.sky (sun to flash) and H.lit (hemi's how much, to fog)
// never brighter, never faster, and none if you've asked things not to move
let ft = 9, fk = 0; const flash = (dt, top) => { if (still.matches) return 0; ft -= dt; if (ft < 0) { ft = 7 + Math.random() * 12; fk = .001; } if (fk) { fk += dt; const t = fk; if (t > .65) fk = 0; return top * (t < .07 ? 1 : t < .13 ? 0 : t < .25 ? .56 : Math.max(0, .56 * (1 - (t - .25) / .4))); } return 0; };
// the light's half is only there while the picture's being taken, and then it's all put back, so nobody else ever knows
const D0 = new V3(), D1 = new V3(), cols = () => { const o = G.pOut.u; return [G.hemi.color, G.hemi.groundColor, G.moon.color, o.ink.value, o.spot.value, o.paper.value, U.uFogCol.value, U.uFog.value, G.moon.position]; }; let HOME = null;
const lend = () => {
  if (!H.f1 || !H.lit || G.scene !== HOME || H.W !== RH.W) return null; const k = ease(H.k), l = H.lit, o = G.pOut.u, C = cols(), was = C.map(c => c.toArray()), W0 = [G.hemi.intensity, G.moon.intensity, U.uKey.value, o.expo.value, G.rain.visible]; let i = 0;
  const col = (c) => { const a = c.toArray(), b = [0, 1, 2].map(j => lerp(a[j], l[i + j], k)); i += 3; c.fromArray(b); }, num = (v) => lerp(v, l[i++], k); col(C[0]); col(C[1]); G.hemi.intensity = num(G.hemi.intensity); col(C[2]); let li = num(G.moon.intensity); col(C[3]); col(C[4]); col(C[5]); U.uKey.value = o.expo.value = num(U.uKey.value); col(C[6]); C[7].x = num(C[7].x); C[7].y = num(C[7].y);
  const d = H.f1.p.dir; if (d) { // the lamp goes down, goes round, and comes up again
    li *= Math.abs(2 * H.k - 1) ** .7; if (H.k > .5) { D0.copy(G.moon.position).sub(G.moon.target.position); D1.set(...d).setLength(D0.length()); G.moon.position.copy(G.moon.target.position).add(D1); } } G.moon.intensity = li; if (H.f1.p.dry && H.k > .4) G.rain.visible = false;
  return () => { C.forEach((c, j) => c.fromArray(was[j])); [G.hemi.intensity, G.moon.intensity, U.uKey.value, o.expo.value, G.rain.visible] = W0; };
};
const wrapDraw = () => { const d0 = G.draw; G.draw = function () { const back = lend(); try { return d0.apply(this, arguments); } finally { if (back) back(); } }; };

// ---- where it's what hour
const Z = []; SC.zone = (z) => { Z.push(z); return z; }; const place = (W) => W.def && W.def.set || W.id;
SC.zone({ sky: 'dawn', area: 'city', secs: 7, top: 1, when: (m) => (RH.dread && RH.dread.lie || {}).clock === '3:33 ' && m.y > -3 }); // the only morning they've had
SC.zone({ sky: 'rain', area: 'city', secs: 9, when: (m) => { const x = RH.S.wx; return m.y > -3 && x && !x.on && x.k < .35 && x.p > .22 && x.p < .98 && x.t < 1e5; } }); // the hour after. It lasts about a minute
let zt = 0, zn = null; const zone = (W, dt) => { if ((zt -= dt) > 0) return zn; zt = .4; zn = null; const m = RH.me, p = place(W); for (const z of Z) if ((z.area === p || z.area === W.id) && (!z.when || z.when(m, W)) && (!zn || z.top)) zn = z; return zn; };

// ================= far lights. A window's too small to see from across the water, so past a certain distance there's one of these instead. All of them, everywhere, are one thing to draw
const LM = 1500, LV = `attribute vec3 c;attribute vec4 b;varying vec3 vc;uniform float uOn[16],px,uTime,uPow;uniform vec4 uFog;
void main(){vec4 p=viewMatrix*vec4(position,1.);float d=length(p.xyz),k=uOn[int(b.x+.5)];
// b: whose, what sort (0 a window, 1 a lamp, 2 the red ones on top), how big, its own number
if(b.y<.5){k*=smoothstep(105.,190.,d);k*=step(.06,fract(b.w*7.3+uTime*.0045*(.4+b.w)));}else if(b.y>1.5)k*=.25+.75*smoothstep(-.2,.5,sin(uTime*1.5+b.w*6.));
float ff=1.-exp(-max(0.,d-uFog.x)*uFog.y);k*=(1.-.42*ff)*(.12+.88*uPow);vc=c*k;gl_Position=k<.02?vec4(9.,9.,9.,1.):projectionMatrix*p;gl_PointSize=px*b.z*(1.+.5*smoothstep(260.,110.,d));}`,
LF = `varying vec3 vc;uniform float key;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.16,length(q));gl_FragColor=vec4(vc*a*2.3/key,0.);}`;
const TW = {}, twn = (id) => { if (id in TW) return TW[id]; const n = Object.keys(TW).length; return TW[id] = n < 16 ? n : 15; }; twn('city');
const COLD = [[.95, .97, 1], [.84, .92, 1], [1, .98, .9]], WARM = [[1, .72, .34], [1, .58, .22]], HUE = { nt: 1, west: 1, south: 1, farm: 1, eb: 1, north: 1, cap: 1, isle: 1 };
const L = SC.lights = { on: new Array(16).fill(1), pow: { value: 1 }, pw: {}, mesh: null, l: [], add: [], power(t, k) { L.pw[t] = k; } };
// anybody can hang one up: L.add.push([x, y, z, colour, size, town, kind])
const lamps = (W, tris) => {
  const l = [], put = (x, y, z, c, s, t, k) => { if (l.length < LM) l.push({ x, y, z, c, s, t, k }); };
  for (const a of L.add) put(a[0], a[1], a[2], typeof a[3] === 'number' ? rgb(a[3]) : a[3], a[4] || 1, a[5] || 'city', a[6] ?? 1); // first, or the windows use up all the room
  // the old town and the Grid: out of the walls they were built with, on the windows they've got
  const glass = (a, b, c) => { const x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3, y = Math.max(a.y, b.y, c.y); return RH.GRID.blocks.some(q => q.h && Math.abs(x - q.x) < q.w / 2 + 1.5 && Math.abs(z - q.z) < q.d / 2 + 1.5 && y < q.h + 9); }; // the ones round the edge are glass, and not there from outside
  const wl = []; let sum = 0; for (const t of tris) { const f = t[7]; if (!f || f[3] !== 11 && f[3] !== 12) continue; const [a, b, c, n] = t, N = n[0]; if (Math.abs(N.y) > .4) continue; const y0 = Math.min(a.y, b.y, c.y), y1 = Math.max(a.y, b.y, c.y), w = hyp(b.x - a.x, b.y - a.y, b.z - a.z) * hyp(c.x - b.x, c.y - b.y, c.z - b.z) / 2; if (y1 < 9 || w < 8) continue; if (a.z < -114 && !glass(a, b, c)) continue; const q = w * clamp((y1 - 6) / 26); sum += q; wl.push([t, sum, N]); }
  const NG = 760; for (let i = 0; i < NG && wl.length; i++) { const r = (i + rnd(i * 1.7)) / NG * sum; let lo = 0, hi = wl.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (wl[m][1] < r) lo = m + 1; else hi = m; } const [t, , N] = wl[lo], [a, b, c] = t; let u = rnd(i * 3.1 + 2), v = rnd(i * 5.3 + 7); if (u + v > 1) { u = 1 - u; v = 1 - v; } let x = a.x + (b.x - a.x) * u + (c.x - a.x) * v, y = a.y + (b.y - a.y) * u + (c.y - a.y) * v, z = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
    const sn = (q, p) => (Math.floor(q / p) + .5) * p; y = sn(y, 2.3); if (Math.abs(N.x) > .7) z = sn(z, 1.7); else x = sn(x, 1.7); if (y < 4) continue; const h = rnd(i * 7.7); put(x + N.x * .3, y, z + N.z * .3, h > .86 ? WARM[i % 2] : h > .845 ? [1, .35, .5] : COLD[i % 3], .8 + .5 * rnd(i * 2.3) ** 3, 'city', 0); }
  // a red one on top of the tall ones, so nobody flies into them
  { const g = (RH.GRID && RH.GRID.blocks || []).filter(b => b.h > 39); for (const b of g) put(b.x + 3, b.h + 1.6, b.z - 2, [1, .1, .05], 1.9, 'city', 2); }
  for (const id in RH.TOWNS) { const t = RH.TOWNS[id], bs = t.plan && t.plan.b || []; if (!bs.length) continue; const n = Math.round(clamp(bs.reduce((a, b) => a + (b[2] + b[3]) * b[4], 0) / 90, 14, id === 'nt' ? 340 : 80)), W2 = []; let s = 0; for (const b of bs) { s += (b[2] + b[3]) * Math.max(2, b[4]); W2.push(s); }
    for (let i = 0; i < n; i++) { const r = (i + rnd(i * 2.9 + s)) / n * s; let j = 0; while (j < W2.length - 1 && W2[j] < r) j++; const [x, z, w, d, h] = bs[j], g = Math.max(0, t.floor(x, z)), side = Math.floor(rnd(i * 4.1 + j) * 4), a = rnd(i * 6.3 + j) - .5, y = g + Math.min(h - .8, 1.6 + (h - 2) * Math.sqrt(rnd(i * 1.3 + j * 7))), q = rnd(i * 9.1 + j); put(x + (side < 2 ? (side ? 1 : -1) * (w / 2 + .3) : a * w * .9), y, z + (side > 1 ? (side > 2 ? 1 : -1) * (d / 2 + .3) : a * d * .9), HUE[id] ? q > .2 ? WARM[i % 2] : COLD[i % 3] : q > .6 ? WARM[0] : COLD[i % 3], .8 + .5 * rnd(i * 2.7) ** 3, id, 0); }
    if (id === 'nt') { const b = bs.reduce((a, q) => q[4] > a[4] ? q : a); put(b[0], b[4] + 3, b[1], [1, .1, .05], 2.6, id, 2); } }
  // and along the edge of the water, so there's somewhere for it all to stand
  for (let i = 0; i < 15; i++) put(118.8, 3.6, -84 - i * 11, WARM[0], 1.25, i < 3 ? 'city' : 'north', 1); for (const [z0, z1, y] of [[-131, -152, 9.6], [-162, -188, 14.6], [-198, -238, 20.6]]) for (let z = z0; z > z1; z -= 8.5) put(118.4, y, z, WARM[0], 1, 'north', 1);
  const n = l.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), B = new Float32Array(n * 4); l.forEach((q, i) => { P.set([q.x, q.y, q.z], i * 3); C.set(q.c, i * 3); B.set([twn(q.t), q.k, q.s, rnd(i * 3.7)], i * 4); q.i = twn(q.t); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('c', new T.BufferAttribute(C, 3)); g.setAttribute('b', new T.BufferAttribute(B, 4));
  const m = L.mesh = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uOn: { value: L.on }, px: { value: 2 }, uPow: L.pow, uTime: U.uTime, uFog: U.uFog, key: U.uKey }, vertexShader: LV, fragmentShader: LF })); m.frustumCulled = false; m.renderOrder = 2; m.onBeforeRender = () => { m.material.uniforms.px.value = Math.max(1.5, G.h / 390 * 2.1) * Math.min(1.7, .48 / Math.tan(G.cam.fov * PI / 360)); }; W.root.add(m); L.l = l; L.W = W;
};
const lampsTick = (W, dt) => { if (L.W !== W || W.id !== 'city') return; L.pow.value = U.uGroup.value[0]; for (const id in TW) { const q = W.towns && W.towns[id], up = q && q.st === 2 ? 0 : 1, w = up * (L.pw[id] ?? 1), i = TW[id]; L.on[i] += clamp(w - L.on[i], -dt * 1.5, dt * 1.5); } };

// ================= water that knows what's behind it. Not a second picture of it all: just how high the roofs come, all the way round, and how much light there is under them
const MW = 1024, MV = 'varying vec3 vw;void main(){vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', MF = `varying vec3 vw;uniform vec3 top,low,fgc,moon;uniform float key,uTime,uPow,on,nm,calm,mud,op;uniform vec4 uFog;uniform sampler2D sk;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
${NZ}
${HOUR}
void main(){vec3 e=vw-cameraPosition;float d=length(e);vec3 v=e/d;float y=-v.y,az=atan(v.x,-v.z),far=log(max(d,1.))*9.;if(y<=0.)discard;
// ripples, a row at a time, and the same size on the picture near or far
vec2 q=vec2(az*34.,far*4.2+uTime*.35);float r1=vn(q)-.5,r2=vn(q*vec2(2.6,2.2)+9.-uTime*.2)-.5,r=(r1+.6*r2);
float el=abs(y+r*mix(.075,.012,calm)*(.35+min(1.,y*7.))),za=az+(r2*mix(.022,.004,calm));
vec3 n=vec3(sin(za),0.,-cos(za))*sqrt(max(0.,1.-el*el));n.y=el;
float t=.46-.27*smoothstep(.10,.62,el);vec3 c=mix(low,top,smoothstep(-.02,.34,el));
if(on>.001){float t2=t;vec3 c2=vec3(1.);hour(n,el,t2,c2,0.,1.);t=mix(t,min(t2,.97),on);c=mix(c,c2,on);}
vec3 col=-log(1.-min(t,.975))/key*c;
// what's stood along the far side of it, and what it's left on
vec4 s=texture2D(sk,vec2(za/6.28318+.5,.5));float te=el/max(.05,sqrt(1.-el*el)),hi=s.a*1.2,in1=1.-smoothstep(hi-.004-.02*(1.-calm),hi+.004+.03*(1.-calm),te+r*.02);col=mix(col,fgc*.42,in1*step(.002,hi)*.92);
float dash=smoothstep(.02,.34,r1+.5*r2+.12),run=smoothstep(0.,.006,te)*(1.-smoothstep(hi*.7,hi*2.3+.03,te));col+=s.rgb*(dash*1.5+.18)*run*(.12+.88*uPow)*3.4/key;
// the moon, in pieces
{float a=abs(atan(sin(az-moon.x),cos(az-moon.x)))/(.035+y*.55),g=exp(-a*a*1.6)*smoothstep(.0,.03,y)*(1.-smoothstep(.45,.9,y));col+=vec3(.92,.96,1.)*g*smoothstep(.10,.26,r1+.6*r2)*(1.-in1*.8)*(1.-on*nm)*moon.y*3./key;}
if(on*gl.w>.01){float sa=atan(sd.x,-sd.z),a=abs(atan(sin(az-sa),cos(az-sa)))/(.05+y*.7),g=exp(-a*a*1.4)*smoothstep(-.05,.02,sd.y);col+=qs*g*smoothstep(.08,.26,r1+.6*r2)*on*1.5/key*(1.-.5*calm);}
float fr=mix(.05,1.,pow(1.-y,mix(4.5,2.2,calm))),a1=mix(fr*.86*(1.-smoothstep(150.,330.,d)*smoothstep(.02,.075,y)),1.,op);
// and where it isn't deep enough to be water
if(mud>.01){float b=vn(vw.xz*vec2(.035,.075)+4.)*.6+vn(vw.xz*vec2(.16,.4))*.28+vn(vw.xz*vec2(.9,1.6))*.12,g=smoothstep(.62-mud*.3,.66-mud*.3,b);float wetr=smoothstep(.60-mud*.3,.62-mud*.3,b)*(1.-g);vec3 dk=mix(fgc*.13,fgc,1.-exp(-max(0.,d-uFog.x)*uFog.y*.55));col=mix(col*mix(fr,1.,.35),dk*(.85+.3*vn(vw.xz*vec2(2.,4.))),g);col=mix(col,dk*.6,wetr*.5);}
gl_FragColor=vec4(col,a1);}`;
const MI = [], MOON = { value: new V3(-.31, 1, 0) };
SC.mirror = (W, o) => {
  const [x0, z0, x1, z1] = o.rect, g = new T.PlaneGeometry(x1 - x0, z1 - z0, o.nx || 12, o.nz || 12).rotateX(-PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), a = new Uint8Array(MW * 4), tx = new T.DataTexture(a, MW, 1, T.RGBAFormat); tx.wrapS = T.RepeatWrapping; tx.minFilter = tx.magFilter = T.LinearFilter; tx.needsUpdate = true; const su = RH.sky.material.uniforms, u = { sk: { value: tx }, calm: { value: o.calm ?? .1 }, mud: { value: o.mud || 0 }, op: { value: o.solid ? 1 : 0 }, moon: MOON, uTime: U.uTime, uPow: L.pow, uFog: U.uFog, key: U.uKey, top: su.top, low: su.low }; for (const k in SU) if (k !== 'und') u[k] = SU[k];
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: MV, fragmentShader: o.solid ? MF.replace('vec4(col,a1)', 'vec4(col,0.)') : MF, transparent: !o.solid, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, ...(o.solid ? {} : { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }) }));
  m.position.y = o.y; m.renderOrder = o.solid ? .55 : 1; m.castShadow = m.receiveShadow = false; W.root.add(m); const M = { W, m, o, a, tx, ex: 1e9, ey: 0, ez: 0, acc: new Float32Array(MW * 4) }; MI.push(M); return M;
};
const mirrorTick = () => { const e = G.cam.position; for (let i = MI.length - 1; i >= 0; i--) { const M = MI[i]; if (M.W !== RH.W || !M.m.parent) { M.tx.dispose(); MI.splice(i, 1); continue; } const on = !M.o.near || M.o.near(RH.me); M.m.visible = !!on; if (!on) continue; const g = Math.max(1.5, .012 * (M.o.span || 150)); if (hyp(e.x - M.ex, (e.y - M.ey) * 2, e.z - M.ez) > g || L.dirty !== M.dirty) { round(M, e); break; } } };
const round = (M, e) => {
  M.ex = e.x; M.ey = e.y; M.ez = e.z; M.dirty = L.dirty; const A = M.acc.fill(0), a = M.a, y0 = M.o.y, bin = (x, z) => ((Math.atan2(x - e.x, -(z - e.z)) / (PI * 2) + .5) * MW + MW) % MW;
  for (const [x0, z0, x1, z1, h] of M.o.boxes ? M.o.boxes() : []) { const dx = Math.max(x0 - e.x, 0, e.x - x1), dz = Math.max(z0 - e.z, 0, e.z - z1), d = hyp(dx, dz); if (d < 6) continue; const m = bin((x0 + x1) / 2, (z0 + z1) / 2); let l = 0, r = 0; for (let i = 0; i < 4; i++) { let q = bin(i & 1 ? x1 : x0, i & 2 ? z1 : z0) - m; if (q > MW / 2) q -= MW; if (q < -MW / 2) q += MW; if (q < l) l = q; if (q > r) r = q; } const t = (h - y0) / Math.max(d, 1); for (let i = Math.ceil(m + l - .5); i <= Math.floor(m + r + .5); i++) { const k = (i % MW + MW) % MW * 4 + 3; if (t > A[k]) A[k] = t; } }
  for (const q of M.o.lights ? M.o.lights() : L.l) { if (L.on[q.i ?? 0] < .3 || q.k === 0 && q.y < 2) continue; const d = hyp(q.x - e.x, q.z - e.z); if (d < 25) continue; const k = Math.floor(bin(q.x, q.z)) * 4, w = q.s * clamp(.9 - d / 900, .15, .8) * (q.k ? 1.4 : .5); for (let j = 0; j < 3; j++) A[k + j] += q.c[j] * w; }
  for (let i = 0; i < MW * 4; i += 4) { for (let j = 0; j < 3; j++) a[i + j] = 255 * (1 - Math.exp(-A[i + j] * .55)); a[i + 3] = Math.min(255, A[i + 3] / 1.2 * 255); } M.tx.needsUpdate = true;
};

// ---- things cut out of paper: flat, dark, a long way off. What's under the water line is the same thing again, in pieces
const PV1 = 'uniform float y0;attribute vec4 fx;varying vec3 vw,vc;varying float ve,vy;void main(){vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;vc=color;ve=fx.x;vec4 p=w;vy=(modelMatrix*vec4(0.,y0,0.,1.)).y;if(w.y<vy-.01&&cameraPosition.y>vy){vec3 q=w.xyz-cameraPosition;p.xyz=cameraPosition+q*((cameraPosition.y-vy)/(cameraPosition.y-w.y));}gl_Position=projectionMatrix*viewMatrix*p;}', PF1 = `varying vec3 vw,vc;varying float ve,vy;uniform vec3 fgc,amb;uniform vec4 uFog;uniform float key,uTime,thin;${NZ}
void main(){vec3 e=vw-cameraPosition;float d=length(e),ff=1.-exp(-max(0.,d-uFog.x)*uFog.y*thin);vec3 c=mix(vc*amb,fgc,min(ff,.9))+vc*ve*(1.-.4*ff)*(9./key);
if(vw.y<vy){float az=atan(e.x,-e.z),q=vn(vec2(az*34.,gl_FragCoord.y*.22+uTime*1.3))+vn(vec2(az*90.,gl_FragCoord.y*.6-uTime*.9))*.35;if(q>.92-min(.5,(vy-vw.y)*.05))discard;c*=.8;}
gl_FragColor=vec4(c,0.);}`;
SC.paper = (W, fn, o = {}) => {
  const B = new RH.Builder(); fn(B); const m = B.one(), g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, y0 = o.y ?? 0; let G2 = g;
  if (o.y !== undefined) { const n = g.attributes.position.count; G2 = new T.BufferGeometry(); for (const k of ['position', 'color', 'fx']) { const A = g.attributes[k], s = A.itemSize, l = new Float32Array(n * 2 * s); for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const v = j === 0 ? A.getX(i) : j === 1 ? A.getY(i) : j === 2 ? A.getZ(i) : A.getW(i); l[i * s + j] = v; const i2 = n + (i - i % 3) + (2 - i % 3); l[i2 * s + j] = k === 'position' && j === 1 ? 2 * y0 - v : v; } G2.setAttribute(k, new T.BufferAttribute(l, s)); } }
  const q = new T.Mesh(G2, new T.ShaderMaterial({ vertexColors: true, uniforms: { fgc: U.uFogCol, uFog: U.uFog, uNz: U.uNz, key: U.uKey, uTime: U.uTime, amb: { value: new V3(...(o.amb || [.03, .03, .04])) }, y0: { value: o.y ?? -1e4 }, thin: { value: o.thin ?? .5 } }, transparent: true, blending: T.NoBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, vertexShader: PV1, fragmentShader: PF1 })); q.renderOrder = 1.5; q.castShadow = q.receiveShadow = false; W.root.add(q); return q;
};

// ---- the town's own: its lights, the sea, and a hill under the Heights, which used to hang in the sky
{ const N = RH.TOWNS && RH.TOWNS.north; if (N && !N.far) N.far = (B) => { const [x0, z0, x1, z1] = N.core, zs = [z1, -124, -130, -152, -158, -161, -188, -193, -197, -220, z0], f = (z) => Math.max(0, N.floor((x0 + x1) / 2, z)) - .05, c = 0x3a4a40; for (let i = 1; i < zs.length; i++) { const a = zs[i - 1], b = zs[i], p = f(a), q = f(b); B.quad([x0, p, a], [x1, p, a], [x1, q, b], [x0, q, b], c); B.quad([x1, -2, a], [x1, -2, b], [x1, q, b], [x1, p, a], 0x2c3038); B.quad([x0, -2, b], [x0, -2, a], [x0, p, a], [x0, q, b], 0x2c3038); } B.quad([x1, -2, z0], [x0, -2, z0], [x0, f(z0), z0], [x1, f(z0), z0], 0x2c3038); }; }
const SEA = -1.3, ROOFS = (W) => { const l = [[-97, -80, 118, 110, 1.6], [-97, -239, 30, -118, 4]]; for (const b of W.blds || []) if (!b.tw && b.h > 5) l.push([b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2, (b.y || 0) + b.h]); for (const b of RH.GRID && RH.GRID.blocks || []) if (b.h) l.push([b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2, b.h]);
  for (let i = 0; i < 15; i++) l.push([26, -118 - i * 8 - 8, 36, -118 - i * 8, 18 + rnd(i * 3.3 + 30.6) * 34]);
  for (const id in RH.TOWNS) { const t = RH.TOWNS[id]; const c = t.core || t.b; if (id !== 'east' && id !== 'isle' && id !== 'north' && id !== 'sky') l.push([c[0], c[1], c[2], c[3], .8]); if (id === 'north') for (const [a, b, h] of [[-119, -152, 8], [-155, -188, 13], [-192, -240, 19]]) l.push([c[0], b, c[2], a, h]); if (id === 'east') l.push([200, -30, 300, 100, 3]); if (id === 'isle') l.push([225, -215, 305, -130, 4], [262, -198, 290, -170, 13]); for (const [x, z, w, d, h] of t.plan && t.plan.b || []) l.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, Math.max(0, t.floor(x, z)) + h]); } return l; };
RH.CITY.D.push(function scenery(C) { const { W, B } = C; if (!RH.sky || !SU) return; lamps(W, B.tris);
  // what isn't built when you're this far off, stood in for by itself in outline
  const far = [0, 1].map(k => { const l = (W.blds || []).filter(b => !b.tw && b.h > 6 && (b.z < -114) == k); if (!l.length) return null; const m = W.part(b => { b.lod = b.bg = 1; for (const q of l) b.box(q.x, q.y, q.z, q.w - 1.6, q.h - 1, q.d - 1.6, k ? 0x3a4468 : 0x5a4a50, { pat: rnd(q.x + q.z) > .5 ? 'win' : 'winb', top: 0x2a2a36 }); }); m.castShadow = m.visible = false; return [m, Math.min(...l.map(b => b.x)) - 9, Math.min(...l.map(b => b.z)) - 9, Math.max(...l.map(b => b.x)) + 9, Math.max(...l.map(b => b.z)) + 9]; }).filter(Boolean);
  W.tick(() => { const e = G.cam.position; for (const [m, x0, z0, x1, z1] of far) m.visible = hyp(Math.max(x0 - e.x, 0, e.x - x1), Math.max(z0 - e.z, 0, e.z - z1)) > 60; }); let R = null; SC.mirror(W, { rect: [118.45, -900, 900, 470.4], y: SEA + .03, calm: .12, boxes: () => R ||= ROOFS(W), near: (m) => m.x > 40 && m.y > -4 || m.y > 20 }); });

// ================= sitting down
const css = document.createElement('style'); css.textContent = '#ui,#marks{transition:opacity .5s}body.satt #ui,body.satt #marks{opacity:0!important;pointer-events:none!important;transition:opacity .8s}body.satt #ui *{pointer-events:none!important}'; document.head.append(css);
const LABEL = { sit: 'S’ASSEOIR', lean: 'S’ACCOUDER', lie: 'S’ALLONGER' }, sv = () => { const s = RH.S.sc ||= { v: 1, n: {}, l: {} }; s.n ||= {}; s.l ||= {}; return s; }, hot = () => RH.police.hunting() || RH.me.calmT < 3 || !!RH.me.threat(RH.W);
SC.times = (id) => sv().n[id] || 0;
SC.seat = (s) => { SC.SEATS[s.id] = s; if (s.prop && s.area === 'city') { const put = (C, W, B, S) => { s.prop(B, W, C, S); }; if (s.town) RH.piece(s.town, put); else RH.CITY.D.push(C => put(C, C.W, C.B, RH.S)); } return s; };
const jobNear = (s) => { const g = RH.goal; return !!(RH.jobs && RH.jobs.active && RH.jobs.active() && g && hyp(g.x - s.x, g.z - s.z) < 12); };
const doors = (W) => { if (W.scd) return; W.scd = 1; const p = place(W); for (const id in SC.SEATS) { const s = SC.SEATS[id]; if (s.area !== p && s.area !== W.id) continue; if (s.prop && s.area !== 'city') W.part(B => s.prop(B, W, null, RH.S)); const a = s.at || [s.x, s.y, s.z]; W.door({ x: a[0], y: a[1], z: a[2], r: s.r || 1.5, label: s.label || LABEL[s.how || 'sit'], sc: id, when: () => !SC.sat && !hot() && !RH.me.swim && !RH.me.hidden && !RH.carry && !jobNear(s) && (!s.when || !!s.when(RH.S, W)), fn: () => SC.sit(id) }); if (s.found) s.found(W, SC.times(id)); } };
const frame = (s, t, X) => { // where the camera is, t seconds in
  const P = innerHeight > innerWidth, c = { back: 3.4, side: 1.15, up: 1.55, dx: 0, dy: .5, fov: 50, ...s.cam, ...(P ? s.tall : null) }, a = Math.sin(s.f), b = Math.cos(s.f), m = still.matches ? 0 : ease(t / 6), side = c.side * (P ? s.tall && s.tall.side !== undefined ? 1 : .4 : c.hold ? 1 : clamp(innerWidth / innerHeight / 2, .5, 1) ** 1.4) + Math.sin(t / 40 * PI * 2) * .24 * m, up = c.up + Math.sin(t / 31 * PI * 2) * .12 * m, back = c.back * (P && !(s.tall && s.tall.back) ? 1.25 : 1), y = s.y + (s.lift || 0), rx = -b, rz = a, sx = side + c.dx;
  const S = X.shot; S.pos[0] = s.x - a * back + rx * side; S.pos[1] = y + up; S.pos[2] = s.z - b * back + rz * side; S.look[0] = s.x + a * 14 + rx * sx; S.look[1] = y + up + c.dy; S.look[2] = s.z + b * 14 + rz * sx; S.fov = P ? s.tall && s.tall.fov || Math.max(62, c.fov * 1.2) : c.fov;
};
SC.sit = (id) => {
  const s = SC.SEATS[id], W = RH.W, m = RH.me, S = RH.S; if (!s || SC.sat || RH.busy()) return; const q = sv(), n = q.n[id] || 0, later = n > 0 && (q.l[id] ?? -1) !== (S.f.hv || 0), bits = [];
  const X = { s, W, S, t: 0, n: later ? n : 0, times: n, back: { x: m.x, y: m.y, z: m.z, face: m.face }, shot: { pos: [0, 0, 0], look: [0, 0, 0], fov: 50, k: 1.1, fit: 1 }, part: (fn, mat) => { const p = W.part(fn, mat); p.castShadow = false; bits.push(p); return p; }, paper: (fn, o) => { const p = SC.paper(W, fn, o); bits.push(p); return p; }, lose: (p) => { if (!p) return; const i = bits.indexOf(p); if (i >= 0) bits.splice(i, 1); p.removeFromParent(); if (p.geometry) p.geometry.dispose(); }, bits, i: 0, hl: 0, duck: 0 };
  SC.sat = s; SC.X = X; RH.locked = true; q.n[id] = n + 1; q.l[id] = S.f.hv || 0; m.vx = m.vz = 0; m.place({ x: s.x, y: s.y, z: s.z, face: s.f }); m.pose = s.pose !== undefined ? s.pose : s.how === 'lean' ? null : 'sit'; m.sitH = s.h ?? .9; frame(s, 0, X); RH.shot = X.shot; document.body.classList.add('satt'); RH.audio.fx(s.snd || 'step'); if (s.sky) ask = { n: s.sky, secs: s.secs || 6, seat: 1 }; try { if (s.start) s.start(X); } catch (e) { console.warn('seat', id, e); } RH.save();
};
SC.up = () => {
  const X = SC.X, s = SC.sat; if (!s) return; SC.sat = null; SC.X = null; document.body.classList.remove('satt'); const here = X.W === RH.W, m = RH.me; try { if (s.away) s.away(X); } catch (e) { console.warn('seat', s.id, e); } for (const p of X.bits.slice()) X.lose(p); if (ask && ask.seat) ask = null;
  if (RH.shot === X.shot) RH.shot = null; m.pose = null; m.sitH = undefined; RH.locked = false; if (here) { const a = s.off || s.at || [X.back.x, X.back.y, X.back.z]; m.place({ x: a[0], y: a[1], z: a[2], face: s.f }); const v = X.W.view; if (v) { v.yaw = s.f + PI; v.held = 1; } } if (RH.music) RH.music.duck(.99, 1); RH.save(); RH.ui.refresh();
};
for (const e of ['pointerdown', 'touchstart', 'keydown', 'wheel']) addEventListener(e, (v) => { if (SC.sat && SC.X.t > .6 && !(e === 'keydown' && (v.repeat || v.key === 'F12'))) SC.up(); }, { capture: true, passive: true });
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (SC.sat && hid && Date.now() - hid > 6e4) SC.up(); });
const sitTick = (dt, W) => {
  const X = SC.X, s = SC.sat; if (!s) return; if (X.W !== W || RH.going || RH.shot && RH.shot !== X.shot) { SC.up(); return; } X.t += dt; frame(s, X.t, X); RH.shot = X.shot; const m = RH.me, S = RH.S; m.x = s.x; m.z = s.z; m.y = s.y; m.vx = m.vz = 0; W.et = Math.max(W.et ?? 0, 6); // nobody pulls the plug on it while you're looking
  if ((X.duck -= dt) < 0) { X.duck = 2; if (RH.music) RH.music.duck(.35, 2600); }
  // what it's worth. Nobody mentions it
  const since = S.t - (SC.healed ?? -1e9); if (X.hl === 0 && X.t > 12 && since > 300 || X.hl === 1 && X.t > 30) { X.hl++; m.heal(1); if (X.hl === 2) SC.healed = S.t; } if (S.heat > 0) S.heat = Math.max(0, S.heat - dt / 10);
  const l = s.stay || []; try { while (X.i < l.length && X.t >= l[X.i][0]) l[X.i++][1](X); if (s.late && !X.lt && X.t >= s.late[0]) { X.lt = 1; s.late[1](X); } if (s.tick) s.tick(X, dt, X.t); } catch (e) { console.warn('seat', s.id, e); SC.up(); }
};

// ================= round it goes
let inW = null, lx = 0, lz = 0; const tick = (dt, W) => {
  if (!W || !SU) return; HOME ||= RH.sky.parent; if (W !== inW) { inW = W; H.W = W; H.k = 0; H.f1 = H.sky = H.lit = null; H.want = H.n = null; SU.on.value = 0; if (SC.sat) SC.up(); TO.n = null; TO.k = 0; ask = null; zt = 0; } doors(W); sitTick(dt, W);
  const m = RH.me, far = hyp(m.x - lx, m.z - lz) > 40; lx = m.x; lz = m.z; if (far) zt = 0; // a taxi doesn't bring the sunset with it
  const z = zone(W, dt), fresh = far || W.t < 1.2; let n = ask && ask.n, s = ask && ask.secs; if (z && (z.top || !n)) { n = z.sky; s = fresh ? .01 : z.secs || 6; } step(dt, n || null, n ? s : fresh ? .01 : 5); lampsTick(W, dt); mirrorTick();
  const mu = RH.sky.material.uniforms.hmp; MOON.value.x = mu && mu.value && mu.value.isVector3 ? Math.atan2(mu.value.x, -mu.value.z) : Math.atan2(-.32, 1);
};
// it's put in with the weather, which is where it belongs
{ const w0 = RH.weather; RH.weather = (dt, W) => { if (w0) w0(dt, W); tick(dt, W); }; const p0 = RH.phone.tick; if (p0) RH.phone.tick = function (...a) { if (SC.sat) return; return p0.apply(this, a); }; wrapDraw(); }
})();
