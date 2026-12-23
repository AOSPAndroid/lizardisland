// The picture: a small HDR frame (lit scene + depth), then one composite pass that adds wet-ground
// reflections, bloom, pixel outlines and the obsession grade, shown at a whole number of screen pixels.
(() => {
const T = THREE, G = RH.gfx = {};
const GROUPS = 24, LIGHTS = 9;
G.lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b].map(v => Math.pow(v, 2.2)); };

const U = G.u = {
  uTime: { value: 0 }, uGroup: { value: new Array(GROUPS).fill(1) }, uEye: { value: new T.Vector3() }, uMe: { value: new T.Vector3() },
  uFogCol: { value: new T.Vector3(.02, .03, .05) }, uFog: { value: new T.Vector4(20, .03, 0, 0) }, uCut: { value: 1 },
  uBelief: { value: 0 }, uWet: { value: 1 }, uFlash: { value: 0 }
};

const PATTERN = `
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float bayer(vec2 p){ivec2 q=ivec2(mod(p,4.));int i=q.x+q.y*4;float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (b[i]+.5)/16.;}
`;

function worldPatch(sh, veil) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 fx; varying vec4 vFx; varying vec3 vWp; varying vec3 vWn; varying vec3 vLp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
vFx=fx; vLp=position; vWp=(modelMatrix*vec4(transformed,1.)).xyz; vWn=mat3(modelMatrix)*normal;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vFx; varying vec3 vWp; varying vec3 vWn; varying vec3 vLp;
uniform float uTime,uCut,uBelief,uWet; uniform float uGroup[${GROUPS}]; uniform vec3 uEye,uMe,uFogCol; uniform vec4 uFog;
${PATTERN}
float gWet; vec3 gGlow;
void pat(inout vec3 c,vec3 n){
  int id=int(vFx.w+.5); if(id==0) return;
  vec3 an=abs(n); vec2 s=an.y>.6?vWp.xz:(an.x>an.z?vec2(vWp.z,vWp.y):vWp.xy);
  vec2 px=floor(s*14.+.001); float r=h21(px+17.); float big=vn(s*.55);
  if(id==1){ float row=floor(s.y*4.); vec2 b=vec2(s.x*1.9+mod(row,2.)*.5,s.y*4.); vec2 f=fract(b); float k=h21(floor(b)+3.);
    c*=.72+.42*k; if(f.x<.075||f.y<.16) c*=.5; c*=.88+.2*r; c*=.75+.4*big; }
  else if(id==2){ float b=floor(s.y*3.6); float k=h21(vec2(b,floor(s.x*.4+h21(vec2(b,1.))*7.))); c*=.74+.4*k; if(fract(s.y*3.6)<.12) c*=.45; c*=.9+.16*vn(vec2(s.x*1.6,s.y*22.)); }
  else if(id==3){ vec2 f=fract(s*2.); float k=h21(floor(s*2.)); c*=.88+.18*k; if(f.x<.07||f.y<.07) c*=.55; c*=.94+.1*r; }
  else if(id==4){ c*=.78+.3*big+.12*r; c*=.86+.22*vn(s*vec2(3.,.5)); }
  else if(id==5){ c*=.72+.34*r+.2*big; float cr=abs(vn(s*.8+4.)-.5); if(cr<.012) c*=.5; gWet=gWet*smoothstep(.36,.62,vn(s*.42+9.)+.12*vn(s*2.3)); gWet=max(gWet,vFx.y*.22); }
  else if(id==6){ c*=.62+.5*abs(fract(s.y*4.)-.5)*2.; c*=.9+.14*r; }
  else if(id==7){ vec2 q=s*1.5; float k=h21(floor(q)); vec2 f=fract(q)-.5; float d=k>.5?abs(f.x)+abs(f.y):length(f); if(d<.24&&d>.13) c=mix(c,k>.75?vec3(.30,.10,.32):vec3(.06,.26,.30),.75); c*=.85+.2*r; }
  else if(id==8){ float k=fract(s.x*2.2); c*=k<.5?1.:.84; vec2 f=fract(s*vec2(2.2,2.2))-vec2(.25,.5); if(abs(f.x)+abs(f.y)<.13) c*=1.35; c*=.8+.3*big+.06*r; }
  else if(id==9){ vec2 f=floor(s*1.25); if(mod(f.x+f.y,2.)>.5) c*=.3; vec2 g=fract(s*1.25); if(g.x<.04||g.y<.04) c*=.7; c*=.9+.12*r; }
  else if(id==10){ vec2 q=s/vec2(1.5,1.); vec2 f=fract(q); c*=.82+.24*h21(floor(q)); if(f.x<.035||f.y<.05) c*=.5; c*=.84+.2*r+.12*big; gWet=vFx.y*(.35+.65*smoothstep(.42,.7,vn(s*.6+2.))); }
  else if(id==11||id==12){ vec2 q=s/vec2(1.7,2.3); vec2 f=fract(q),i=floor(q); c*=.8+.24*r; if(f.x>.24&&f.x<.76&&f.y>.26&&f.y<.78&&an.y<.5){ float k=h21(i+floor(vWp.xz.yx*.02)); vec3 w=k>.93?vec3(.35,.75,.8):vec3(1.,.62,.25); float on=step(id==11?.8:.62,k)*uGroup[0];
      if(k>.965) on*=.55+.45*step(.5,h21(vec2(floor(uTime*7.),i.x))); if(abs(f.x-.5)<.03) on*=.3; c=mix(vec3(.012,.018,.03),w,on*.9); gGlow+=w*on*(id==11?.42:.8)*(f.y<.4?.7:1.); } }
  else if(id==13){ c*=.6+.6*vn(s*5.)*r+.3*big; }
  else if(id==14){ float b=fract(s.x*2.); c*=b<.1?.5:1.; c*=.86+.18*r+.1*big; }
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
gWet=vFx.y; gGlow=vec3(0.); vec3 wn=normalize(vWn); pat(diffuseColor.rgb,wn);
{ vec3 ab=uMe-uEye; float L=length(ab); vec3 d=ab/L; float t=dot(vWp-uEye,d); vec3 q=uEye+d*t; float rad=length(vWp-q);
  float k=smoothstep(2.9,1.7,rad)*step(t,L-1.1)*step(uMe.y-.55,vWp.y)*uCut; if(k>bayer(gl_FragCoord.xy)) discard; }
${veil ? 'float vv=uBelief*1.25-.1; if(vv<bayer(floor(vLp.xy*20.)+floor(vLp.z*20.))) discard;' : ''}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
int gi=int(vFx.z+.5); totalEmissiveRadiance+=vColor.rgb*vFx.x*uGroup[gi]+gGlow;`)
    .replace('#include <output_fragment>', `
float fd=length(vWp-uEye); float ff=1.-exp(-max(0.,fd-uFog.x)*uFog.y); ff=max(ff,clamp((uFog.z-vWp.y)*uFog.w,0.,1.));
outgoingLight=mix(outgoingLight,uFogCol,clamp(ff,0.,.97));
gl_FragColor=vec4(outgoingLight,gWet*uWet*step(.7,wn.y)*(1.-ff));`)
    .replace('#include <tonemapping_fragment>', '').replace('#include <encodings_fragment>', '').replace('#include <fog_fragment>', '');
}
const mk = (veil) => { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => worldPatch(s, veil); m.customProgramCacheKey = () => 'w' + veil; return m; };
G.mat = mk(false); G.matVeil = mk(true);

// soft light shafts: cones that never write the wetness channel
G.coneMat = (col, k = 1, group = 0) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  uniforms: { col: { value: new T.Vector3(...G.lin(col)) }, k: { value: k }, uTime: U.uTime, uGroup: U.uGroup, gi: { value: group } },
  vertexShader: 'varying vec2 vu;varying vec3 nn,vv,vw;void main(){vu=uv;vec4 p=modelViewMatrix*vec4(position,1.);nn=normalize(normalMatrix*normal);vv=normalize(-p.xyz);vw=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: `varying vec2 vu;varying vec3 nn,vv,vw;uniform vec3 col;uniform float k,uTime;uniform float uGroup[${GROUPS}];uniform float gi;${PATTERN}
void main(){float f=pow(abs(dot(nn,vv)),1.6);float a=f*pow(vu.y,1.7)*k*uGroup[int(gi+.5)];a*=.75+.5*vn_(vw);gl_FragColor=vec4(col*a,0.);}`.replace('void main', 'float vn_(vec3 p){return vn(p.xz*.9+vec2(uTime*.25,p.y*.7-uTime*.12));}\nvoid main')
});

// red string: every strand is made of short instanced rods, never thinner than a pixel and a half
class Strands {
  constructor(max = 900) {
    const g = new T.CylinderGeometry(.5, .5, 1, 5, 1, true); g.translate(0, .5, 0);
    this.mat = new T.ShaderMaterial({ uniforms: { uTime: U.uTime },
      vertexShader: 'attribute vec4 a,b,tint;uniform float uTime;varying vec4 vt;varying float vh;void main(){vt=tint;vec3 d=b.xyz-a.xyz;float L=length(d);vec3 y=d/max(L,1e-4);vec3 x=normalize(cross(y,abs(y.y)>.9?vec3(1,0,0):vec3(0,1,0)));vec3 z=cross(x,y);vec3 m=mix(a.xyz,b.xyz,position.y);float w=max(a.w,-(viewMatrix*vec4(m,1.)).z*b.w);vh=dot(normal,vec3(.4,.6,.5));gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+x*position.x*w+z*position.z*w+y*position.y*L,1.);}',
      fragmentShader: 'varying vec4 vt;varying float vh;void main(){gl_FragColor=vec4(vt.rgb*(.8+.35*vh)*vt.a,0.);}' });
    this.geo = new T.InstancedBufferGeometry(); this.geo.index = g.index; this.geo.attributes.position = g.attributes.position; this.geo.attributes.normal = g.attributes.normal;
    this.max = max; for (const k of ['a', 'b', 'tint']) this.geo.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage));
    this.mesh = new T.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.n = 0; this.px = .002;
  }
  begin() { this.n = 0; }
  seg(ax, ay, az, bx, by, bz, w, r, g, b, k) {
    if (this.n >= this.max) return; const i = this.n++ * 4, A = this.geo.attributes.a.array, B = this.geo.attributes.b.array, C = this.geo.attributes.tint.array;
    A[i] = ax; A[i + 1] = ay; A[i + 2] = az; A[i + 3] = w; B[i] = bx; B[i + 1] = by; B[i + 2] = bz; B[i + 3] = this.px; C[i] = r; C[i + 1] = g; C[i + 2] = b; C[i + 3] = k;
  }
  // a hanging, plucked string from p to q
  line(p, q, o = {}) {
    const L = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z), n = Math.max(3, Math.min(26, Math.ceil(L * 1.6))), sag = o.sag ?? .03 * L, am = o.amp || 0, t = U.uTime.value;
    const nx = -(q.z - p.z) / (L || 1), nz = (q.x - p.x) / (L || 1), w = o.w || .035, c = o.col || [1, .045, .03], k = o.glow ?? 1.5; let X, Y, Z;
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = Math.sin(u * Math.PI), v = am * s * Math.sin(u * 9 + t * 46), x = p.x + (q.x - p.x) * u + nx * v, y = p.y + (q.y - p.y) * u - sag * 4 * u * (1 - u) + v * .6, z = p.z + (q.z - p.z) * u + nz * v;
      if (i) { let g = k; if (o.live) g += 3.2 * Math.max(0, Math.sin(u * L * 1.4 - t * 16) - .55); this.seg(X, Y, Z, x, y, z, w, o.live ? 1 : c[0], o.live ? .28 : c[1], o.live ? .08 : c[2], g); }
      X = x; Y = y; Z = z;
    }
  }
  end() { this.geo.instanceCount = this.n; for (const k of ['a', 'b', 'tint']) this.geo.attributes[k].needsUpdate = true; }
}
G.Strands = Strands;

// small lit squares for sparks, paper, dust and drips
class Bits {
  constructor(max = 700) {
    const g = new T.PlaneGeometry(1, 1); this.geo = new T.InstancedBufferGeometry(); this.geo.index = g.index; this.geo.attributes.position = g.attributes.position; this.max = max; this.l = [];
    for (const k of ['a', 'tint']) this.geo.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage));
    this.mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec4 a,tint;varying vec4 vt;void main(){vt=tint;vec4 p=viewMatrix*vec4(a.xyz,1.);float r=tint.a;float c=cos(r),s=sin(r);vec2 q=vec2(position.x*c-position.y*s,position.x*s+position.y*c);q.y*=.55+.45*cos(r*1.7);p.xy+=q*max(a.w,-p.z*.0032);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 vt;void main(){gl_FragColor=vec4(vt.rgb,0.);}' });
    this.mesh = new T.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false;
  }
  add(o) { if (this.l.length < this.max) this.l.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 9, drag: .6, s: .07, t: 0, life: 1, c: [1, 1, 1], r: Math.random() * 6, vr: 6 }, o)); }
  burst(p, n, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random(), sp = (o.sp || 4) * (.35 + Math.random()); this.add({ x: p.x, y: p.y, z: p.z, ...o, vx: Math.cos(a) * sp * e + (o.vx || 0), vz: Math.sin(a) * sp * e + (o.vz || 0), vy: (o.up ?? 3) * Math.random() + (o.vy || 0), life: (o.life || .8) * (.5 + Math.random() * .7), s: (o.s || .07) * (.6 + Math.random() * .8), vr: (Math.random() - .5) * 14 }); } }
  tick(dt) {
    const A = this.geo.attributes.a.array, C = this.geo.attributes.tint.array; let n = 0;
    this.l = this.l.filter(p => { p.t += dt; if (p.t > p.life) return false; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; if (p.flut) { p.vy = Math.max(p.vy - p.g * dt, -1.1 + .5 * Math.sin(p.t * 5 + p.r)); p.vx += Math.sin(p.t * 4 + p.r * 3) * dt * 3; } else p.vy -= p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor + .03) { p.y = p.floor + .03; p.vy *= -.3; p.vx *= .6; p.vz *= .6; p.vr *= .5; } p.r += p.vr * dt;
      const i = n++ * 4, k = Math.min(1, (p.life - p.t) * 4); A[i] = p.x; A[i + 1] = p.y; A[i + 2] = p.z; A[i + 3] = p.s * (.4 + .6 * k); C[i] = p.c[0]; C[i + 1] = p.c[1]; C[i + 2] = p.c[2]; C[i + 3] = p.r; return true; });
    this.geo.instanceCount = n; this.geo.attributes.a.needsUpdate = this.geo.attributes.tint.needsUpdate = true;
  }
}
G.Bits = Bits;

// rain or falling dust that wraps round the camera's focus
G.weather = (n) => {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 6), e = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (let j = 0; j < 2; j++) { p.set([x, y, z], (i * 2 + j) * 3); e[i * 2 + j] = j; } }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uTime: U.uTime, c: U.uMe, k: { value: 1 }, dry: { value: new T.Vector4(0, 0, 0, 0) }, col: { value: new T.Vector3(.10, .14, .19) } },
    vertexShader: 'attribute float e;uniform float uTime;uniform vec3 c;uniform vec4 dry;varying float ve;void main(){ve=e;vec3 box=vec3(34.,18.,30.);vec3 v=vec3(-1.6,-21.,.6);vec3 p=position*box+v*uTime*(.85+.3*position.x);p=mod(p-c+box*.5,box)-box*.5+c+vec3(0.,5.,0.);p-=v*e*.028;if(p.x>dry.x&&p.x<dry.y&&p.z>dry.z&&p.z<dry.w)p.y=-999.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying float ve;uniform float k;uniform vec3 col;void main(){gl_FragColor=vec4(col*k*(1.-ve*.7),0.);}' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; return l;
};

const FS = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const pass = (fs, u) => { const m = new T.Mesh(tri, new T.ShaderMaterial({ vertexShader: FS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); return { s, u, m: m.material }; };

G.init = (canvas) => {
  const R = G.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false });
  R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.autoClear = true; R.setPixelRatio(1);
  G.scene = new T.Scene(); G.cam = new T.PerspectiveCamera(34, 1, .5, 260); G.dummy = new T.Camera();
  G.hemi = new T.HemisphereLight(0x8899cc, 0x221a22, .3); G.scene.add(G.hemi);
  const m = G.moon = new T.DirectionalLight(0x9fb8ff, .5); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 80 }); m.shadow.bias = -.0016; m.shadow.normalBias = .035; G.scene.add(m, m.target);
  G.points = []; for (let i = 0; i < LIGHTS; i++) { const l = new T.PointLight(0xffffff, 0, 10, 1.6); G.points.push(l); G.scene.add(l); }
  G.strands = new Strands(); G.bits = new Bits(); G.rain = G.weather(420); G.scene.add(G.strands.mesh, G.bits.mesh, G.rain);
  const opt = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
  G.rt = new T.WebGLRenderTarget(4, 4, opt); G.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); G.rt.depthTexture.minFilter = G.rt.depthTexture.magFilter = T.NearestFilter;
  const lo = { ...opt, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; G.b1 = new T.WebGLRenderTarget(4, 4, lo); G.b2 = new T.WebGLRenderTarget(4, 4, lo);
  G.pBright = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(5.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.42,1.25,l),1.);}`, { t: { value: null }, px: { value: new T.Vector2() } });
  G.pBlur = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.22;c+=(texture2D(t,v+d*3.4).rgb+texture2D(t,v-d*3.4).rgb)*.13;c+=(texture2D(t,v+d*6.).rgb+texture2D(t,v-d*6.).rgb)*.05;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: new T.Vector2() } });
  G.pOut = pass(`varying vec2 v;uniform sampler2D t,z,b;uniform vec2 px;uniform mat4 pi,pj;uniform vec3 up;uniform float uTime,ob,bel,fade,dawn,shock,ssr,wake;uniform vec3 sky,tone;
${PATTERN}
vec3 vp(vec2 u){float d=texture2D(z,u).r;vec4 p=pi*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){
  vec2 u=v; float wob=shock*.02+max(0.,ob-.7)*.010; u.x+=sin(v.y*38.+uTime*5.)*wob*.35+(h21(vec2(floor(v.y*90.),floor(uTime*14.)))-.5)*shock*.05; u.y+=sin(v.x*21.+uTime*3.1)*wob*.25;
  if(wake<1.){ float e=abs(v.y-.5)*2.; if(e>wake*1.25+.02*sin(v.x*9.)) { gl_FragColor=vec4(0.,0.,0.,1.); return; } }
  vec4 s=texture2D(t,u); vec3 c=s.rgb; vec3 P=vp(u); float w=clamp(s.a,0.,1.);
  if(w>.02&&ssr>.5&&-P.z<120.){
    vec3 wp=P; vec2 rp=floor(u/px*.5)*px; vec3 N=normalize(up+.018*vec3(vn(rp*170.+uTime*1.3)-.5,0.,vn(rp*150.-uTime)-.5)); vec3 V=normalize(P); vec3 R=reflect(V,N); float st=.22,tt=.12; vec3 hit=sky; float ok=0.;
    for(int i=0;i<22;i++){ tt+=st; st*=1.17; vec3 q=P+R*tt; vec4 h=pj*vec4(q,1.); vec2 uv=h.xy/h.w*.5+.5; if(uv.x<0.||uv.x>1.||uv.y>1.||uv.y<0.) break; float zz=vp(uv).z; float df=zz-q.z; if(df>0.&&df<st*1.6+.35){ hit=min(texture2D(t,uv).rgb,vec3(3.)); ok=1.; hit*=smoothstep(0.,.1,min(uv.x,min(1.-uv.x,1.-uv.y))); break; } }
    float fr=mix(.30,1.,pow(1.-max(0.,dot(-V,N)),2.6)); c=mix(c,c*.55+hit*(ok>.5?1.15:1.),w*fr);
  }
  float d0=-P.z,dl=-vp(u-vec2(px.x,0.)).z,dr=-vp(u+vec2(px.x,0.)).z,du=-vp(u+vec2(0.,px.y)).z,dd=-vp(u-vec2(0.,px.y)).z;
  float near=min(min(dl,dr),min(du,dd)); float ed=smoothstep(.35,.9,(d0-near)/(1.+d0*.02)); float cv=(dl+dr+du+dd-4.*d0)/(d0*.05); float hi=smoothstep(.10,.30,cv)*(1.-ed);
  c*=1.-.62*ed*step(d0,110.); c*=1.+.42*hi;
  vec3 bl=texture2D(b,u).rgb; c+=bl*(.85+.5*bel);
  c*=tone; float l=dot(c,vec3(.25,.6,.15)); float red=clamp((c.r-max(c.g,c.b)*1.9)*5.,0.,1.);
  float drain=clamp(ob*.55+bel*.72,0.,.86); vec3 ink=mix(vec3(.010,.016,.034),vec3(.62,.80,.86),clamp(l*1.35,0.,1.3)); c=mix(c,mix(vec3(l),ink,bel),drain*(1.-red)); c=mix(c,c*vec3(1.5,.5,.4),red*bel*.4);
  vec2 q=v-.5; c*=1.-dot(q,q)*(.72+ob*.7+bel*.7);
  c=c/(1.+max(max(c.r,c.g),c.b)*.24); c=pow(max(c,0.),vec3(1./2.2));
  float lv=26.; c=floor(c*lv+bayer(gl_FragCoord.xy))/lv; c=mix(c,vec3(.93,.88,.80),dawn); gl_FragColor=vec4(c*fade,1.);
}`, { t: { value: null }, z: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, pi: { value: new T.Matrix4() }, pj: { value: new T.Matrix4() }, up: { value: new T.Vector3() }, uTime: U.uTime, ob: { value: 0 }, bel: { value: 0 }, fade: { value: 1 }, dawn: { value: 0 }, shock: { value: 0 }, ssr: { value: 1 }, wake: { value: 1 }, sky: { value: new T.Vector3(.02, .03, .05) }, tone: { value: new T.Vector3(1, 1, 1) } });
  G.canvas = canvas; G.q = 1; G.resize();
};
G.resize = () => {
  const W = innerWidth, H = innerHeight, dpr = Math.min(4, devicePixelRatio || 1), want = 372 * G.q, k = Math.max(1, Math.round(Math.min(W, H) * dpr / want));
  G.w = Math.max(64, Math.ceil(W * dpr / k)); G.h = Math.max(64, Math.ceil(H * dpr / k)); G.scale = k / dpr;
  G.r.setSize(G.w, G.h, false); G.canvas.style.width = G.w * G.scale + 'px'; G.canvas.style.height = G.h * G.scale + 'px';
  G.rt.setSize(G.w, G.h); const w2 = Math.ceil(G.w / 3), h2 = Math.ceil(G.h / 3); G.b1.setSize(w2, h2); G.b2.setSize(w2, h2);
  G.cam.aspect = G.w / G.h; G.cam.updateProjectionMatrix();
};
G.draw = () => {
  const R = G.r, c = G.cam, o = G.pOut.u; c.updateMatrixWorld(); G.strands.px = .0021 * 372 / G.h * Math.tan(c.fov * Math.PI / 360) / .3;
  U.uEye.value.copy(c.position); R.setRenderTarget(G.rt); R.setClearColor(new T.Color(...U.uFogCol.value.toArray()), 0); R.clear(); R.render(G.scene, c);
  const p = (P, t) => { R.setRenderTarget(t); R.render(P.s, G.dummy); };
  G.pBright.u.t.value = G.rt.texture; G.pBright.u.px.value.set(1 / G.w, 1 / G.h); p(G.pBright, G.b1);
  for (const [a, b, x, y] of [[G.b1, G.b2, 1, 0], [G.b2, G.b1, 0, 1], [G.b1, G.b2, 2.2, 0], [G.b2, G.b1, 0, 2.2]]) { G.pBlur.u.t.value = a.texture; G.pBlur.u.d.value.set(x / a.width, y / a.height); p(G.pBlur, b); }
  o.t.value = G.rt.texture; o.z.value = G.rt.depthTexture; o.b.value = G.b1.texture; o.px.value.set(1 / G.w, 1 / G.h); o.pi.value.copy(c.projectionMatrixInverse); o.pj.value.copy(c.projectionMatrix); o.up.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); o.sky.value.copy(U.uFogCol.value).multiplyScalar(1.6);
  p(G.pOut, null);
};
// light the nearest lamps with a fixed pool, fading as they change hands
G.lights = (list, at, dt) => {
  for (const l of list) l.d = Math.hypot(l.x - at.x, (l.y - at.y) * .7, l.z - at.z) - l.range * .5; const near = [...list].filter(l => l.now !== 0 || l.lvl > .01 || l.on !== 0).sort((a, b) => a.d - b.d).slice(0, LIGHTS);
  for (const l of list) if (l.slot >= 0 && !near.includes(l)) { G.points[l.slot].intensity = 0; l.slot = -1; }
  const used = new Set(near.filter(l => l.slot >= 0).map(l => l.slot));
  for (const l of near) { if (!(l.slot >= 0)) { let i = 0; while (used.has(i)) i++; used.add(i); l.slot = i; l.fade = 0; } l.fade = Math.min(1, l.fade + dt * 3); const p = G.points[l.slot], g = U.uGroup.value[l.group || 0]; p.position.set(l.x, l.y, l.z); p.color.setRGB(...l.rgb); p.distance = l.range; let f = 1; if (l.flick) f = Math.sin(U.uTime.value * 31 + l.x * 7) + Math.sin(U.uTime.value * 17.3 + l.x) > 1.15 - l.flick ? .25 : 1; p.intensity = l.int * l.fade * g * f; }
};
})();
