// The picture is painted: smooth light, drawn edges.
//   1. scene   lit colour + depth; alpha carries which way a surface faces (for the drawn lines) and how wet it is
//   2. corners where light doesn't get to, worked out from depth at half size
//   3. plate   reflections, glow, corners and lines, all the way to the colours you see
//   4. press   smooths the edges, turns the picture inside out while you LOOK, darkens the rim
(() => {
const T = THREE, G = RH.gfx = {};
const GROUPS = 24, PH = RH.in.touch, LIGHTS = PH ? 6 : 9;
G.lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b].map(v => Math.pow(v, 2.2)); };

const U = G.u = { uNz: { value: (() => { const n = 256, a = new Uint8Array(n * n); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 256; const t = new T.DataTexture(a, n, n, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })() },
  uTor: { value: new T.Vector3() }, uTorD: { value: new T.Vector3(0, 0, 1) }, uTorK: { value: new T.Vector4(0, .84, .95, 17) }, uTorS: { value: new Array(9).fill(17) }, uNite: { value: 0 }, uTime: { value: 0 }, uGroup: { value: new Array(GROUPS).fill(1) }, uEye: { value: new T.Vector3() }, uMe: { value: new T.Vector3() },
  uFogCol: { value: new T.Vector3(.02, .03, .05) }, uFog: { value: new T.Vector4(20, .03, 0, 0) }, uCut: { value: 1 },
  uBelief: { value: 0 }, uWet: { value: 1 }, uKey: { value: 9 }, uR: { value: 0 }, uCutR: { value: new T.Vector2(1.7, 2.9) }, uCutH: { value: new T.Vector2(0, 1) }, uSh: { value: new T.Vector3(0, 0, .475) }
};
// A ring is written flat (x along the wall, z towards the hole) and rolled up into a circle of radius R on its way to the screen.
G.R = 0;
G.at = (x, y, z, o = new T.Vector3()) => { if (!G.R) return o.set(x, y, z); const a = x / G.R, r = G.R - z; return o.set(Math.sin(a) * r, y, G.R - Math.cos(a) * r); };
G.flat = (v, o = new T.Vector3()) => { if (!G.R) return o.copy(v); const s = Math.sign(G.R); let x = Math.atan2(s * v.x, s * (G.R - v.z)) * G.R; if (x < -.4) x += Math.PI * 2 * Math.abs(G.R); return o.set(x, v.y, G.R - s * Math.hypot(v.x, G.R - v.z)); };
const Fa = new T.Matrix4(), Fb = new T.Matrix4(), Fv = new T.Vector3();
// the stiff frame at x: carries whole things (people, trains, the camera) round without bending them
G.frame = (x, o = new T.Matrix4()) => { if (!G.R) return o.identity(); G.at(x, 0, 0, Fv); return o.makeRotationY(-x / G.R).setPosition(Fv).multiply(Fb.makeTranslation(-x, 0, 0)); };

const PATTERN = `
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
uniform sampler2D uNz;
// cloudy noise, read from a small picture of it, which costs a phone a sixth of what working it out does
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
float vh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
// worked out, not looked up: a phone keeps a table in main memory
float bayer(vec2 p){ivec2 q=ivec2(mod(p,4.)),a=q&1,b=q>>1;return (float(((a.x*2)^(a.y*3))*4+((b.x*2)^(b.y*3)))+.5)/16.;}
`;

// the same light as three.js works out, but a lamp that doesn't reach this far, or a wall with its back to the moon, costs next to nothing
const LIT = T.ShaderChunk.lights_fragment_begin.replace(/\t#pragma unroll_loop_start\s+for \( int i = 0; i < NUM_POINT_LIGHTS[\s\S]*?#pragma unroll_loop_end/, `#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		{ vec3 l=pointLights[ i ].position-geometry.position; float d2=dot(l,l),R=pointLights[ i ].distance,n=dot(geometry.normal,l); if(n>0.&&d2<R*R){ float d=sqrt(d2); reflectedLight.directDiffuse+=n/d*pow(1.-d/R,pointLights[ i ].decay)*pointLights[ i ].color*BRDF_Lambert(material.diffuseColor); } }
	}
	#pragma unroll_loop_end`).replace(/directLight\.visible && receiveShadow \) \? getShadow\( dir/, 'dot(geometry.normal,directLight.direction)>0. && receiveShadow && all(lessThan(abs(vDirectionalShadowCoord[ i ].xy-.5-uSh.xy),vec2(uSh.z))) ) ? getShadow( dir'); // .475: 19 metres round you, wherever the kept map has got to
function worldPatch(sh, veil, flat) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 fx; varying vec4 vFx; varying vec3 vWp; varying vec3 vWn; varying vec3 vLp; varying vec3 vLn;`)
    .replace('#include <skinning_vertex>', `#include <skinning_vertex>
vFx=fx; vLp=position; vWp=(modelMatrix*vec4(transformed,1.)).xyz; vWn=mat3(modelMatrix)*objectNormal; vLn=normal;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vFx; varying vec3 vWp; varying vec3 vWn; varying vec3 vLp; varying vec3 vLn;
uniform vec2 uCutR,uCutH; uniform vec3 uSh; uniform float uTime,uCut,uBelief,uWet,uKey,uR; uniform float uGroup[${GROUPS}]; uniform vec3 uEye,uMe,uFogCol; uniform vec4 uFog;
uniform vec3 uTor,uTorD; uniform vec4 uTorK; uniform float uTorS[9],uNite;
${PATTERN}
float gWet,gE; vec3 gGlow,fp,fn,fpw;
// a cut line: distance d to its middle, w its half width, both in metres; it melts to an even tone far away
// (f: how much of the wall one dot of the picture covers. Worked out once, outside, or the card has to draw every pattern to show one)
float ln(float d,float w,float f){float q=max(w,f*.8);return (1.-smoothstep(q-f*.6,q+f*.6,abs(d)))*min(1.,w/q*1.25)*(1.-smoothstep(.05,.22,f));}
float rep(float x,float p){return (fract(x/p+.5)-.5)*p;}
void pat(inout vec3 c,vec3 n){
  int id=int(vFx.w+.1); if(id==0) return; if((id<8||(id>9&&id!=11&&id!=12))&&distance(vWp,uEye)>62.){ gWet*=.5; return; } // a long way off nobody can see the bricks
  vec3 an=abs(n); vec2 s=an.y>.6?fp.xz:(an.x>an.z?vec2(fp.z,fp.y):fp.xy); vec2 fs=an.y>.6?fpw.xz:(an.x>an.z?fpw.zy:fpw.xy); float big=vn(s*.42+7.);
  if(id==1){ float row=floor(s.y/.3); float l=max(ln(rep(s.y,.3),.014,fs.y),ln(rep(s.x+mod(row,2.)*.36,.72),.014,fs.x)*step(.03,abs(rep(s.y,.3)))); float on=smoothstep(.50,.56,vn(s*vec2(.55,.9)+3.)+.14*(h21(vec2(floor((s.x+mod(row,2.)*.36)/.72),row))-.5)); c*=1.-(.18+.44*on)*l; c*=.86+.28*h21(vec2(floor((s.x+mod(row,2.)*.36)/.72),row)); }
  else if(id==2){ float b=floor(s.y/.42); c*=.90+.2*h21(vec2(b,3.)); c*=1.-.8*max(ln(rep(s.y,.42),.014,fs.y),ln(rep(s.x+h21(vec2(b,1.))*9.,3.1),.014,fs.x)); }
  else if(id==3){ c*=1.-.55*max(ln(rep(s.x,.62),.011,fs.x),ln(rep(s.y,.62),.011,fs.y)); }
  else if(id==4){ float r=vn(s*vec2(.35,.8)+11.); c*=.84+.28*smoothstep(.3,.8,r); c*=1.-.3*ln((vh(s*.7+4.)-.5)*.6,.008,.6*max(fs.x,fs.y))*step(.6,vn(s*.21+2.)); }
  else if(id==5){ float w=vn(s*.30+9.)+.10*vn(s*1.4); gWet=max(gWet*smoothstep(.50,.53,w),vFx.y*.10); c*=.88+.22*smoothstep(.35,.65,vn(s*.22)); c*=.94+.12*vn(s*9.)*(1.-smoothstep(10.,34.,length(vWp-uEye))); c*=1.-.16*ln((vh(s*.9+4.)-.5)*.6,.006,.6*max(fs.x,fs.y))*step(.72,vn(s*.17+2.)); }
  else if(id==6){ c*=1.-.5*ln(rep(s.y,.30),.016,fs.y); }
  else if(id==7){ vec2 q=s/.95; vec2 i=floor(q),f=fract(q)-.5; if(mod(i.x+i.y,2.)<.5) f=vec2(f.y,-f.x); float d=min(abs(length(f-.5)-.5),abs(length(f+.5)-.5)); c*=mix(.42,1.25,smoothstep(.13,.15,d)); }
  else if(id==8){ c*=mix(.72,1.12,smoothstep(-.01,.01,abs(rep(s.x,.62))-.155)); }
  else if(id==9){ vec2 f=floor(s/.9); c*=mod(f.x+f.y,2.)>.5?.16:1.12; }
  else if(id==10){ c*=.94+.12*h21(floor(s/vec2(1.9,1.3))); c*=1.-.65*max(ln(rep(s.x,1.9),.014,fs.x),ln(rep(s.y,1.3),.014,fs.y)); gWet=vFx.y*(.12+.88*smoothstep(.50,.53,vn(s*.34+2.)+.08*vn(s*1.7))); }
  else if(id==11||id==12){ vec2 q=s/vec2(1.7,2.3); vec2 f=fract(q),i=floor(q); if(f.x>.24&&f.x<.76&&f.y>.24&&f.y<.80&&an.y<.5){ float k=h21(i+floor(fp.xz.yx*.02)); float on=step(id==11?.76:.58,k)*uGroup[0];
      if(k>.965) on*=.3+.7*step(.5,h21(vec2(floor(uTime*7.),i.x))); if(abs(f.x-.5)<.035||abs(f.y-.52)<.022) on*=.0; float bl=step(f.y,.42+.5*h21(i+5.)); c=mix(c*.35,vec3(.8),on*bl); gGlow+=vec3(1.)*on*bl*.75; } }
  else if(id==13){ float a=vn(s*3.1),b=vn(s*vec2(31.,15.)+a*1.5),q=vn(s*.55+5.); c*=.66+.30*smoothstep(.25,.75,a)+.26*smoothstep(.35,.85,b)*(1.-smoothstep(10.,30.,length(vWp-uEye)))+.16*q; }
  else if(id==14){ c*=1.-.6*ln(rep(s.x,.34),.014,fs.x); }
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
gWet=${flat ? '0.' : 'vFx.y'}; gGlow=vec3(0.); vec3 wn=normalize(vWn); fp=vWp; fn=wn; if(abs(uR)>.5){ float sg=sign(uR),a=atan(sg*vWp.x,sg*(uR-vWp.z)); a+=step(a*sg,-.02)*6.28318*sg; float c=cos(a),s=sin(a); fp=vec3(a*uR,vWp.y,uR-sg*length(vec2(vWp.x,uR-vWp.z))); fn=vec3(c*wn.x+s*wn.z,wn.y,c*wn.z-s*wn.x); } fpw=min(fwidth(fp),vec3(1.)); pat(diffuseColor.rgb,fn);
${veil ? 'float vv=uBelief*1.25-.1; if(vv<bayer(floor(vLp.xy*14.)+floor(vLp.z*14.))) discard;' : ''}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
int gi=int(vFx.z+.5); totalEmissiveRadiance+=vColor.rgb*vFx.x*uGroup[gi]+gGlow*uGroup[0];`)
    .replace('#include <lights_fragment_begin>', LIT)
    .replace('#include <output_fragment>', `
// your torch: a cone out of your hand that stops at the first wall, and just enough round your feet to see them
if(uTorK.x>0.){ vec3 a=fp-uTor; float L=length(a),c=dot(a/max(L,.01),uTorD); if(c>uTorK.y&&L<uTorK.w){ float h=length(a.xz),w=clamp(atan(uTorD.x*a.z-uTorD.z*a.x,dot(uTorD.xz,a.xz))/.62*4.+4.,0.,7.999); int i=int(w); float lim=mix(uTorS[i],uTorS[i+1],fract(w));
  outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.82)*uTorK.x*smoothstep(uTorK.y,uTorK.z,c)*smoothstep(uTorK.w,uTorK.w*.45,L)*(.45+.55*max(0.,dot(fn,-a/max(L,.01))))*smoothstep(lim+1.1,lim+.5,h)/(1.+L*L*.006); } }
if(uNite>0.) outgoingLight+=diffuseColor.rgb*vec3(.62,.72,1.)*uNite*.10*exp(-dot(fp-uTor,fp-uTor)*.09);
// light has a ceiling, so what a thing is made of still shows under a lamp
{ vec3 q=vec3(.32,.46,.22),li=outgoingLight-totalEmissiveRadiance; float E=dot(li,q)/max(.004,dot(diffuseColor.rgb,q)),m=8.5/uKey; vec3 al=diffuseColor.rgb+.002; float ll=E*dot(al,q)*m*(1.-exp(-E/m))/max(E,1e-4); outgoingLight=totalEmissiveRadiance+ll*mix(al/dot(al,q),li/max(dot(li,q),1e-4),.58); gE=E; }
float fd=length(vWp-uEye); float ff=1.-exp(-max(0.,fd-uFog.x)*uFog.y); ff=max(ff,clamp((uFog.z-vWp.y)*uFog.w,0.,1.));
outgoingLight=mix(outgoingLight,uFogCol,clamp(ff,0.,.97));
float rnd_=length(fwidth(fn)); float hot=step(.49,vFx.x)*step(vColor.g*3.2,vColor.r)*step(vColor.b*3.2,vColor.r); if(hot>.5) outgoingLight=vec3(max(outgoingLight.r,.8),0.,0.);
${flat ? `// people are drawn in flat colour, one shade darker where they turn from the light and another where there isn't any
{ float nl=dot(fn,normalize(vec3(-.5,.62,.6))),am=1.-exp(-gE*uKey*.5); if(hot<.5) { float rim=pow(1.-clamp(dot(wn,normalize(uEye-vWp)),0.,1.),3.); outgoingLight=((vColor.rgb+.004)*mix(.58,1.06,smoothstep(-.20,.12,nl))*mix(.72,1.06,smoothstep(.04,.34,am))*(1.+vFx.x)+(vColor.rgb*.5+vec3(.10,.13,.20))*rim*smoothstep(-.2,.7,wn.y+.35)*.9)/uKey; } }` : ''}
${flat ? 'float code=33.+floor(vFx.y+.5);' : 'vec3 qn=floor(fn*1.35+1.5); float code=1.+qn.x+qn.y*3.+qn.z*9.; if(rnd_>.0012) code=28.;'} if(vFx.w>14.5){ outgoingLight=vec3(0.); code=60.; }
gl_FragColor=vec4(outgoingLight,code+.9*clamp(gWet*uWet*step(.7,wn.y)*(1.-ff),0.,1.));`)
    .replace('#include <tonemapping_fragment>', '').replace('#include <encodings_fragment>', '').replace('#include <fog_fragment>', '');
}
const mk = (veil, flat) => { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => worldPatch(s, veil, flat); m.customProgramCacheKey = () => 'w' + veil + flat; return m; };
G.mat = mk(false, false); G.matVeil = mk(true, false); G.matFlat = mk(false, true); G.matGlow = mk(true, true); [G.mat, G.matVeil, G.matFlat, G.matGlow].forEach((m, i) => { m.wk = i; });

// soft light shafts: cones that never write the wetness channel
G.coneMat = (col, k = 1, group = 0) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  uniforms: { col: { value: new T.Vector3(...G.lin(col)) }, k: { value: k }, uTime: U.uTime, uGroup: U.uGroup, uNz: U.uNz, gi: { value: group } },
  vertexShader: 'varying vec2 vu;varying vec3 nn,vv,vw;void main(){vu=uv;vec4 p=modelViewMatrix*vec4(position,1.);nn=normalize(normalMatrix*normal);vv=normalize(-p.xyz);vw=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: `varying vec2 vu;varying vec3 nn,vv,vw;uniform vec3 col;uniform float k,uTime;uniform float uGroup[${GROUPS}];uniform float gi;${PATTERN}
void main(){float f=pow(abs(dot(nn,vv)),1.6);float a=f*pow(vu.y,1.7)*k*uGroup[int(gi+.5)];a*=.75+.5*vn_(vw);gl_FragColor=vec4(col*a,0.);}`.replace('void main', 'float vn_(vec3 p){return vn(p.xz*.9+vec2(uTime*.25,p.y*.7-uTime*.12));}\nvoid main')
});

// where somebody's standing: a patch of dark that keeps their feet on the floor
{ let geo, mat; G.shade = (r = .42) => { geo ||= new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2); mat ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;void main(){float s=smoothstep(1.,.3,length(q));gl_FragColor=vec4(vec3(1.-.72*s),1.);}' }); const m = new T.Mesh(geo, mat); m.scale.set(r, 1, r); m.position.y = .03; m.renderOrder = 1; m.traverse = () => { }; return m; }; } // nobody repainting a person should repaint their shadow

// the ones who aren't there any more: all edge and no middle, and they don't quite reach the floor
G.ghostMat = (col = 0x9fd8ff, k = 1) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  uniforms: { col: { value: new T.Vector3(...G.lin(col)) }, k: { value: k }, uTime: U.uTime, foot: { value: 0 }, b: U.uBelief },
  vertexShader: '#include <skinning_pars_vertex>\nvarying vec3 nn,vv,vw;uniform float uTime;void main(){vec3 transformed=position,objectNormal=normal;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nvec4 w=modelMatrix*vec4(transformed,1.);w.x+=sin(w.y*3.+uTime*2.1)*.035;vw=w.xyz;vec4 p=viewMatrix*w;nn=normalize(normalMatrix*objectNormal);vv=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 nn,vv,vw;uniform vec3 col;uniform float k,uTime,foot,b;void main(){float f=1.-abs(dot(nn,vv));float a=(.10+.9*pow(f,1.8))*k*(1.+b*.8)*smoothstep(-.05,1.0,vw.y-foot)*(.82+.18*sin(vw.y*26.-uTime*5.));gl_FragColor=vec4(col*a*.34,0.);}'
});
G.ghost = (J, col, k) => { const m = G.ghostMat(col, k); if (J.sh) { J.root.remove(J.sh); J.sh = null; } J.root.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); J.gm = m; return J; };

// a bare bulb
G.glowMat = (col) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Vector3(...G.lin(col)).multiplyScalar(3) } }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,0.);}' });

// only as much of a list as there's something in
const send = (g, n, l) => { g.instanceCount = n; if (n) for (const k of l) { const a = g.attributes[k]; a.updateRange.count = n * 4; a.needsUpdate = true; } };

// red string: every strand is made of short instanced rods, never thinner than a pixel and a half
class Strands {
  constructor(max = 900) {
    const g = new T.CylinderGeometry(.5, .5, 1, 5, 1, true); g.translate(0, .5, 0);
    this.mat = new T.ShaderMaterial({ uniforms: { uTime: U.uTime },
      vertexShader: 'attribute vec4 a,b,tint;uniform float uTime;varying vec4 vt;varying float vh;void main(){vt=tint;vec3 d=b.xyz-a.xyz;float L=length(d);vec3 y=d/max(L,1e-4);vec3 x=normalize(cross(y,abs(y.y)>.9?vec3(1,0,0):vec3(0,1,0)));vec3 z=cross(x,y);vec3 m=mix(a.xyz,b.xyz,position.y);float w=max(a.w,-(viewMatrix*vec4(m,1.)).z*b.w);vh=dot(normal,vec3(.4,.6,.5));gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+x*position.x*w+z*position.z*w+y*position.y*L,1.);}',
      fragmentShader: 'varying vec4 vt;varying float vh;void main(){gl_FragColor=vec4(vt.r*max(1.,vt.a*.7)+0.*vh,vt.g>.2?vt.a*.06:0.,0.,29.);}' });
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
    p = G.at(p.x, p.y, p.z); q = G.at(q.x, q.y, q.z);
    const L = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z), n = Math.max(3, Math.min(26, Math.ceil(L * 1.6))), sag = o.sag ?? .03 * L, am = o.amp || 0, t = U.uTime.value;
    const nx = -(q.z - p.z) / (L || 1), nz = (q.x - p.x) / (L || 1), w = o.w || .045, c = o.col || [1, .045, .03], k = o.glow ?? 1.5; let X, Y, Z;
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = Math.sin(u * Math.PI), v = am * s * Math.sin(u * 9 + t * 46), x = p.x + (q.x - p.x) * u + nx * v, y = p.y + (q.y - p.y) * u - sag * 4 * u * (1 - u) + v * .6, z = p.z + (q.z - p.z) * u + nz * v;
      if (i) { let g = k; if (o.live) g += 3.2 * Math.max(0, Math.sin(u * L * 1.4 - t * 16) - .55); this.seg(X, Y, Z, x, y, z, w, o.live ? 1 : c[0], o.live ? .28 : c[1], o.live ? .08 : c[2], g); }
      X = x; Y = y; Z = z;
    }
  }
  end() { send(this.geo, this.n, ['a', 'b', 'tint']); }
}
G.Strands = Strands;

// small lit squares for sparks, paper, dust and drips
class Bits {
  constructor(max = 700) {
    const g = new T.PlaneGeometry(1, 1); this.geo = new T.InstancedBufferGeometry(); this.geo.index = g.index; this.geo.attributes.position = g.attributes.position; this.max = max; this.l = [];
    for (const k of ['a', 'tint']) this.geo.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage));
    this.mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec4 a,tint;varying vec4 vt;void main(){vt=tint;vec4 p=viewMatrix*vec4(a.xyz,1.);float r=tint.a;float c=cos(r),s=sin(r);vec2 q=vec2(position.x*c-position.y*s,position.x*s+position.y*c);q.y*=.55+.45*cos(r*1.7);p.xy+=q*max(a.w,-p.z*.0032);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 vt;void main(){gl_FragColor=vec4(vt.r>3.*max(vt.g,vt.b)?vec3(1.,0.,0.):vt.rgb*1.6,0.);}' });
    this.mesh = new T.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false;
  }
  add(o) { if (this.l.length < this.max) this.l.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 9, drag: .6, s: .07, t: 0, life: 1, c: [1, 1, 1], r: Math.random() * 6, vr: 6 }, o)); }
  burst(p, n, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random(), sp = (o.sp || 4) * (.35 + Math.random()); this.add({ x: p.x, y: p.y, z: p.z, ...o, vx: Math.cos(a) * sp * e + (o.vx || 0), vz: Math.sin(a) * sp * e + (o.vz || 0), vy: (o.up ?? 3) * Math.random() + (o.vy || 0), life: (o.life || .8) * (.5 + Math.random() * .7), s: (o.s || .07) * (.6 + Math.random() * .8), vr: (Math.random() - .5) * 14 }); } }
  tick(dt) {
    const A = this.geo.attributes.a.array, C = this.geo.attributes.tint.array; let n = 0;
    this.l = this.l.filter(p => { p.t += dt; if (p.t > p.life) return false; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; if (p.flut) { p.vy = Math.max(p.vy - p.g * dt, -1.1 + .5 * Math.sin(p.t * 5 + p.r)); p.vx += Math.sin(p.t * 4 + p.r * 3) * dt * 3; } else p.vy -= p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor + .03) { p.y = p.floor + .03; p.vy *= -.3; p.vx *= .6; p.vz *= .6; p.vr *= .5; } p.r += p.vr * dt;
      const i = n++ * 4, k = Math.min(1, (p.life - p.t) * 4), w = G.at(p.x, p.y, p.z, Fv); A[i] = w.x; A[i + 1] = w.y; A[i + 2] = w.z; A[i + 3] = p.s * (.4 + .6 * k); C[i] = p.c[0]; C[i + 1] = p.c[1]; C[i + 2] = p.c[2]; C[i + 3] = p.r; return true; });
    send(this.geo, n, ['a', 'tint']);
  }
}
G.Bits = Bits;

// rain or falling dust that wraps round the camera's focus
G.weather = (n) => {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 6), e = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (let j = 0; j < 2; j++) { p.set([x, y, z], (i * 2 + j) * 3); e[i * 2 + j] = j; } }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uTime: U.uTime, c: U.uMe, k: { value: 1 }, dry: { value: new T.Vector4(0, 0, 0, 0) }, key: U.uKey },
    vertexShader: 'attribute float e;uniform float uTime;uniform vec3 c;uniform vec4 dry;varying float ve;void main(){ve=e;vec3 box=vec3(34.,18.,30.);vec3 v=vec3(-1.6,-21.,.6);vec3 p=position*box+v*uTime*(.85+.3*position.x);p=mod(p-c+box*.5,box)-box*.5+c+vec3(0.,5.,0.);p-=v*e*.028;if(p.x>dry.x&&p.x<dry.y&&p.z>dry.z&&p.z<dry.w)p.y=-999.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying float ve;uniform float k,key;void main(){gl_FragColor=vec4(vec3(1.5/key)*k*(1.-ve*.7),0.);}' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; return l;
};

const FS = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const pass = (fs, u) => { const m = new T.Mesh(tri, new T.ShaderMaterial({ vertexShader: FS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); return { s, u, m: m.material }; };

// a lamp only costs something where it reaches
{ const C = T.ShaderChunk, k = 'lights_fragment_begin', a = '\t\tgetPointLightInfo( pointLight, geometry, directLight );'; const i = C[k].indexOf(a), e = '\t\tRE_Direct( directLight, geometry, material, reflectedLight );', j = C[k].indexOf(e, i); if (i > 0 && j > i) C[k] = C[k].slice(0, i) + '{ vec3 lv=pointLight.position-geometry.position; if(dot(lv,lv)<pointLight.distance*pointLight.distance&&pointLight.color.r+pointLight.color.g+pointLight.color.b>0.){\n' + C[k].slice(i, j) + e + '\n} }' + C[k].slice(j + e.length); }
// four taps for a shadow's edge where three.js takes seventeen
{ const C = T.ShaderChunk, k = 'shadowmap_pars_fragment', a = C[k].indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = C[k].indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a); if (a > 0 && b > a) C[k] = C[k].slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
vec2 q=shadowCoord.xy*shadowMapSize-.5,i=floor(q),g=q-i,e=1./shadowMapSize;i=(i+.5)*e;
shadow=mix(mix(texture2DCompare(shadowMap,i,shadowCoord.z),texture2DCompare(shadowMap,i+vec2(e.x,0.),shadowCoord.z),g.x),mix(texture2DCompare(shadowMap,i+vec2(0.,e.y),shadowCoord.z),texture2DCompare(shadowMap,i+e,shadowCoord.z),g.x),g.y);
` + C[k].slice(b); }

let HOME = null; // the world itself. A film puts its own in G.scene for a moment
G.init = (canvas) => {
  const R = G.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false });
  R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.autoClear = true; R.setPixelRatio(1);
  // nearest first (the town has its own way: order(), below)
  const near = (o) => { if (o.nf !== G.nf) { o.nf = G.nf; const b = o.geometry.boundingSphere; if (!b) o.nd = 0; else { N0.copy(b.center).applyMatrix4(o.matrixWorld); o.nd = Math.max(0, N0.distanceTo(G.cam.position) - b.radius); } } return o.nd; };
  G.nf = 0; R.setOpaqueSort((a, b) => G.scene === HOME ? a.id - b.id : a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || near(a.object) - near(b.object) || a.id - b.id);
  HOME = G.scene = new T.Scene(); G.cam = new T.PerspectiveCamera(34, 1, .14, 260); G.dummy = new T.Camera();
  G.hemi = new T.HemisphereLight(0x8899cc, 0x221a22, .3); G.scene.add(G.hemi);
  const m = G.moon = new T.DirectionalLight(0x9fb8ff, .5); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); m.shadow.bias = -.0016; m.shadow.normalBias = .035; G.scene.add(m, m.target);
  G.points = []; for (let i = 0; i < LIGHTS; i++) { const l = new T.PointLight(0xffffff, 0, 10, 1.6); G.points.push(l); G.scene.add(l); }
  G.strands = new Strands(); G.bits = new Bits(); G.rain = G.weather(420); G.scene.add(G.strands.mesh, G.bits.mesh, G.rain);
  const opt = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false };
  G.rt = new T.WebGLRenderTarget(4, 4, opt); G.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); G.rt.depthTexture.minFilter = G.rt.depthTexture.magFilter = T.NearestFilter;
  const lo = { ...opt, depthBuffer: false }; G.pl = new T.WebGLRenderTarget(4, 4, { ...lo, type: T.UnsignedByteType }); G.b1 = new T.WebGLRenderTarget(4, 4, lo); G.ao = new T.WebGLRenderTarget(4, 4, { ...lo, type: T.UnsignedByteType, format: T.RedFormat }); G.b2 = new T.WebGLRenderTarget(4, 4, lo);
  G.pBright = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);c+=min(texture2D(t,v+o*px).rgb,vec3(4.));}c*=.25;c.r=min(c.r,max(c.g,c.b)*1.4);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.6,1.5,l),1.);}`, { t: { value: null }, px: { value: new T.Vector2() } });
  G.pBlur = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.22;c+=(texture2D(t,v+d*3.4).rgb+texture2D(t,v-d*3.4).rgb)*.13;c+=(texture2D(t,v+d*6.).rgb+texture2D(t,v-d*6.).rgb)*.05;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: new T.Vector2() } });
  const PR = { expo: { value: 1 }, dr: { value: 0 }, ink: { value: new T.Vector3(.08, .07, .10) }, spot: { value: new T.Vector3(.2, .4, .8) }, paper: { value: new T.Vector3(.95, .92, .84) }, redc: { value: new T.Vector3(.90, .13, .10) } };
  // corners: how much of the sky each point can see, from its neighbours' depth
  G.pAo = pass(`varying vec2 v;uniform sampler2D z;uniform vec2 px;uniform mat4 pi;uniform float asp;
vec3 vp(vec2 u){float d=textureLod(z,u,0.).r*2.-1.;return vec3((u*2.-1.)*vec2(pi[0].x,pi[1].y),pi[3].z)/(pi[2].w*d+pi[3].w);}
void main(){ vec3 P=vp(v); if(-P.z>70.){gl_FragColor=vec4(1.);return;}
  vec3 a=vp(v+vec2(px.x,0.))-P,b=P-vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y))-P,d=P-vp(v-vec2(0.,px.y)); vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float R=.95*pi[1][1]; float r=min(.16,.5/(-P.z*pi[1][1])*.95),n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,o=0.;
  for(int i=0;i<${PH ? 7 : 11};i++){ float k=(float(i)+.6)/${PH ? '7.' : '11.'},t=n+float(i)*2.3999; vec3 q=vp(v+vec2(cos(t)/asp,sin(t))*r*k)-P; float l=dot(q,q); o+=max(0.,dot(q,N)-.02-.002*-P.z)/(l+.06)*smoothstep(1.3,.3,l); }
  gl_FragColor=vec4(vec3(clamp(1.-o*${PH ? '.155' : '.10'},0.,1.)),1.); }`, { z: { value: null }, px: { value: new T.Vector2() }, pi: { value: new T.Matrix4() }, asp: { value: 1 } });
  // the plate: rgb = the colour you see, a = somebody (1), string (.6) or the rest of the world (0)
  G.pPlate = pass(`varying vec2 v;uniform sampler2D t,z,b,ao;uniform vec2 px,apx;uniform mat4 pi,pj;uniform vec3 up,sky,ink,spot,paper,redc;uniform float ssr,uTime,expo,dr;uniform int lw;
${PATTERN}
vec3 vp(vec2 u){float d=textureLod(z,u,0.).r*2.-1.;return vec3((u*2.-1.)*vec2(pi[0].x,pi[1].y),pi[3].z)/(pi[2].w*d+pi[3].w);}
float vd(vec2 u){float d=textureLod(z,u,0.).r*2.-1.;return pi[3].z/(pi[2].w*d+pi[3].w);}
float vz(ivec2 q){float d=texelFetch(z,q,0).r;return -pi[3].z/(pi[2].w*(d*2.-1.)+pi[3].w);}
float lum(vec3 c){return dot(c,vec3(.32,.46,.22));}
void main(){
  ivec2 q=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1; vec4 s=texelFetch(t,q,0); float code=floor(s.a+.02),w=fract(s.a+.02)/.9,cut=step(31.5,code); vec3 c=s.rgb; vec3 P=vp(v);
  float red=code==29.?1.:step(.3,c.r)*step(max(c.g,c.b),c.r*.012);
  float A=(texture2D(ao,v+apx*vec2(1.,.5)).r+texture2D(ao,v+apx*vec2(-.5,1.)).r+texture2D(ao,v+apx*vec2(-1.,-.5)).r+texture2D(ao,v+apx*vec2(.5,-1.)).r)*.25;
  if(cut<.5&&red<.5) c*=mix(1.,A*A,.88*(1.-smoothstep(.9,3.,lum(c)*expo)));
  if(w>.05&&ssr>.5&&-P.z<90.){
    vec3 N=normalize(up+.004*vec3(vn(v/px*.11+uTime)-.5,0.,vn(v/px*.13-uTime)-.5)),V=normalize(P),R=reflect(V,N); float st=${PH ? .3 : .24},tt=.10+.1*h21(gl_FragCoord.xy); vec3 hit=sky; float ok=0.,at=-1.; vec2 hu=v;
    for(int i=0;i<${PH ? 12 : 20};i++){ tt+=st; st*=${PH ? 1.32 : 1.18}; vec3 o=P+R*tt; vec2 uv=o.xy*vec2(pj[0].x,pj[1].y)/-o.z*.5+.5; if(uv.x<0.||uv.x>1.||uv.y>1.||uv.y<0.) break; float zz=vd(uv),df=zz-o.z; if(df>0.&&df<st*1.7+.3){ at=float(i); hu=uv; break; } }
    if(at>=0.){ float lo=tt-st,hi=tt; for(int j=0;j<${PH ? 3 : 4};j++){ float md=(lo+hi)*.5; vec3 a=P+R*md; vec2 w2=a.xy*vec2(pj[0].x,pj[1].y)/-a.z*.5+.5; if(vd(w2)>a.z){ hi=md; hu=w2; } else lo=md; } vec2 ed=smoothstep(vec2(0.),vec2(.06),min(hu,1.-hu)); ok=ed.x*ed.y*(1.-smoothstep(${PH ? '7.,12.' : '11.,16.'},at)); vec2 bl=px*vec2(1.5,3.5); vec3 h3=(min(textureLod(t,hu+bl,0.).rgb,vec3(3.))+min(textureLod(t,hu-bl,0.).rgb,vec3(3.))+min(textureLod(t,hu+bl*vec2(-1.,1.),0.).rgb,vec3(3.))+min(textureLod(t,hu-bl*vec2(-1.,1.),0.).rgb,vec3(3.)))*.25; hit=mix(sky,h3,ok); }
    float fr=mix(.30,1.,pow(1.-max(0.,dot(-V,N)),2.4)); c=mix(c,c*.55+hit*.85,clamp(w*fr*1.1,0.,1.));
  }
  // drawn lines: where depth breaks, and where one face meets another
  float d=vz(q),l=vz(max(q-ivec2(lw,0),ivec2(0))),r=vz(min(q+ivec2(lw,0),m)),u=vz(min(q+ivec2(0,lw),m)),n=vz(max(q-ivec2(0,lw),ivec2(0)));
  float bend=max(abs(l+r-2.*d),abs(u+n-2.*d)),far=max(0.,1.-d/70.); float e=smoothstep(.10,.30,bend/(1.+d*d*.0016))*step(min(min(l,r),min(u,n)),120.)*far;
  float cr=0.; if((code<28.5&&code>.5)||(code>32.5&&code<59.5)){ float c1=floor(texelFetch(t,min(q+ivec2(lw,0),m),0).a+.02),c2=floor(texelFetch(t,max(q-ivec2(0,lw),ivec2(0)),0).a+.02); if(code!=28.&&c1!=28.&&c2!=28.&&((c1!=code&&abs(c1-code)<28.)||(c2!=code&&abs(c2-code)<28.))) if(min(c1,c2)>.5&&(cut<.5||max(c1,c2)<59.5)) cr=1.-smoothstep(10.,34.,d); }
  // light to colour: the hue survives being bright, and the dark leans towards the place's own ink
  c+=texture2D(b,v).rgb*(.50-.42*cut); vec3 C=c*expo; float L=lum(C),D=1.-exp(-pow(L,1.22)*.92); vec3 h=C/max(L,1e-4); h=mix(h,vec3(1.),smoothstep(1.6,7.,L)*.55); vec3 o=max(h*D,0.); float mx=max(o.r,max(o.g,o.b)); if(mx>.94) o=mix(vec3(.94),o*.94/mx,mix(1.,.94/mx,.45)); o=pow(o,vec3(.4545));
  { float y=dot(o,vec3(.3,.55,.15)); o*=mix(1.,y*(3.-2.*y),.80); } if(cut>.5) o=pow(clamp(C,0.,1.),vec3(.4545));
  float g=dot(o,vec3(.3,.55,.15)); o=clamp(mix(vec3(g),o,1.16-.62*dr),0.,1.); o=mix(o,o*mix(vec3(1.),spot*1.4+.2,.30),(1.-cut)*(1.-g)); o+=ink*(1.-g)*(1.-g)*(1.-cut)*.30; o=mix(o,g*vec3(.80,1.04,.90),.16*dr)*(1.-.34*dr); if(code>59.5) o=ink*.8;
  float k=max(e,cr*.62)*(1.-red); g=dot(o,vec3(.3,.55,.15)); o=mix(o,mix(o*.18+ink*.35,o*1.5+spot*.07,smoothstep(.17,.08,g)*.75*(1.-cut)),k*.92);
  o=mix(o,redc,step(.5,red)); gl_FragColor=vec4(o,red>.5?.6:cut);
}`, { t: { value: null }, z: { value: null }, b: { value: null }, ao: { value: null }, px: { value: new T.Vector2() }, apx: { value: new T.Vector2() }, pi: { value: new T.Matrix4() }, pj: { value: new T.Matrix4() }, up: { value: new T.Vector3() }, sky: { value: new T.Vector3() }, ssr: { value: 1 }, lw: { value: 1 }, uTime: U.uTime, uNz: U.uNz, ...PR });
  // the press
  G.pOut = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px,res,scr,hole;uniform float uTime,ob,bel,fade,dawn,shock,wake,dot_,glt,dr;uniform vec3 ink,spot,paper,redc;
${PATTERN}
mediump float lm(mediump vec3 c){return dot(c,vec3(.3,.55,.15));}
// edges, smoothed along the way they run
vec3 soft(vec2 u,out float A){ mediump vec4 M=texture2D(t,u); A=M.a; vec2 h=px*.5; mediump float a=lm(texture2D(t,u-h).rgb),b=lm(texture2D(t,u+vec2(h.x,-h.y)).rgb),c=lm(texture2D(t,u+vec2(-h.x,h.y)).rgb),d=lm(texture2D(t,u+h).rgb),m=lm(M.rgb),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d))); if(hi-lo<max(.035,hi*.09)) return M.rgb;
  vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float rd=max((a+b+c+d)*.03,.008),k=1./(min(abs(D.x),abs(D.y))+rd); D=clamp(D*k,-6.,6.)*px; mediump vec3 x=.5*(texture2D(t,u-D/6.).rgb+texture2D(t,u+D/6.).rgb),y=x*.5+.25*(texture2D(t,u-D*.5).rgb+texture2D(t,u+D*.5).rgb); mediump float l=lm(y); return l<lo||l>hi?x:y; }
// what it's all made of, coming down in columns: bright at the bottom, and each letter changes its mind
float gly(vec2 p){vec2 i=floor(p),f=fract(p);float c=h21(vec2(i.x,3.)),k=fract(c*7.+uTime*(.10+.22*c)+i.y*(.03+.03*c));vec2 b=floor(f*vec2(5.,7.));return step(.5,h21(b*1.7+i*3.1+floor(uTime*(1.+3.*c)+c*9.)))*step(b.x,3.5)*step(.5,b.y)*step(b.y,5.5)*pow(1.-k,2.4);}
void main(){
  vec2 u=v,f=gl_FragCoord.xy; if(shock>0.){ float sl=floor(v.y*26.+floor(uTime*13.)*7.); u.x+=(h21(vec2(sl,floor(uTime*13.)))-.5)*shock*.10*step(.45,h21(vec2(sl,3.+floor(uTime*13.)))); }
  float gm=0.; if(glt>0.){ vec2 gb=floor(v*vec2(15.,8.)+vec2(0.,floor(uTime*9.)*.37)); gm=step(1.-glt*.62,h21(gb+floor(uTime*12.)*1.7)); u.x+=gm*(h21(gb.yx+5.)-.5)*.09; }
  float A; vec3 c=soft(u,A); float off=ob*ob*9.+shock*14.; if(off>.5){ vec2 mis=vec2(off,-off*.6)/res; c.r=texture2D(t,u+mis).r; c.b=texture2D(t,u-mis).b; }
  // LOOK turns it inside out: what was dark is bright, what was bright is only what it's made of
  float neg=bel>.08?smoothstep(-.12,.12,bel*1.5-.25-vn(f/dot_*.05)):0.,str=step(.5,A)*step(A,.7);
  if(neg>.01){ float g=lm(c),mx=max(max(c.r,c.g),max(c.b,.02)),iv=pow(1.-g,1.5); vec3 H=mix(vec3(1.),c/mx,.85),x=(1.-H.brg*.8)*vec3(.66,.86,.76)*(.10+.95*iv); float kp=step(.12,c.g-max(c.r,c.b))*step(.35,c.g); if(A>.8) x=1.-c.brg*.9; x+=vec3(.20,1.,.52)*gly(f/(dot_*vec2(1.9,2.5)))*(1.-smoothstep(.16,.44,iv))*.8*(1.-step(.8,A)); c=mix(c,mix(x,c,max(str,kp)),neg); }
  if(gm>.5) c=mix(ink*.5,vec3(.30,1.,.58),gly(f/(dot_*vec2(1.9,2.5)))*.8+.25*lm(c));
  vec2 q=v-.5; float vg=dot(q,q)*(.62+ob*.9+dr*1.4); c=mix(c,c*c*.5+ink*.12,smoothstep(.10,.62,vg)*.95); c+=(h21(f+fract(uTime)*61.)-.5)*.022;
  c=mix(c,paper,dawn);
  // sleep is a hole that closes over you
  if(wake<1.){ vec2 o=(v-hole)*res/res.y; float a=atan(o.y,o.x),R=wake*wake*(.62+.62*max(1.,res.x/res.y)),r=length(o)+.012*sin(a*7.+2.)+.008*sin(a*13.); c=mix(c,ink,smoothstep(-.002,.002,r-R)); if(wake>.001) c=mix(c,paper,(1.-smoothstep(.003,.006,abs(r-R-.022)))*.9); if(wake<=.001) c=ink; }
  gl_FragColor=vec4(c*fade,1.);
}`, { t: { value: null }, px: { value: new T.Vector2() }, res: { value: new T.Vector2() }, scr: { value: new T.Vector2() }, hole: { value: new T.Vector2(.5, .5) }, uTime: U.uTime, uNz: U.uNz, ob: { value: 0 }, bel: { value: 0 }, fade: { value: 1 }, dawn: { value: 0 }, shock: { value: 0 }, wake: { value: 1 }, dot_: { value: 7 }, glt: { value: 0 }, ...PR });
  R.shadowMap.autoUpdate = false; sheet(R); canvas.addEventListener('webglcontextrestored', () => sheet(R)); G.canvas = canvas; G.q = 1; try { const q = +localStorage.getItem('rh207res'); if (q) G.q = Math.max(.8, Math.min(1.5, q)); } catch (e) { } G.resize();
};
// scene and plate are drawn at one size, the press at the size of the screen, so dots and edges stay sharp
G.resize = () => {
  const W = innerWidth, H = innerHeight, lo = Math.min(W, H), dpr = Math.min(3, devicePixelRatio || 1), out = Math.min(lo * dpr, (PH ? 1170 : 1440) * Math.min(1, Math.max(.8, G.q))) / lo, k = Math.min(out, (PH ? 780 : 860) * G.q / lo); G.top = Math.min(1.5, out * lo / (PH ? 780 : 860)); G.pPlate.u.lw.value = lo * k > 980 ? 2 : 1;
  G.cw = Math.round(W * out); G.ch = Math.round(H * out); G.w = Math.max(64, Math.round(W * k)); G.h = Math.max(64, Math.round(H * k)); G.scale = 1 / out;
  G.r.setSize(G.cw, G.ch, false); G.canvas.style.width = W + 'px'; G.canvas.style.height = H + 'px'; G.pOut.u.dot_.value = Math.max(3.4, (lo < 520 ? 3.1 : 4.2) * out);
  G.rt.setSize(G.w, G.h); G.pl.setSize(G.w, G.h); const w2 = Math.ceil(G.w / 5), h2 = Math.ceil(G.h / 5); G.b1.setSize(w2, h2); G.ao.setSize(G.w >> 1, G.h >> 1); G.b2.setSize(w2, h2);
  G.cam.aspect = G.w / G.h; G.cam.updateProjectionMatrix();
};
// the inks of a place: [key, colour, paper, exposure, how light the distance is]
const hex = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
G.inks = (k, to, u = 0) => {
  const o = G.pOut.u, a = [k[0], k[1], k[2] ?? 0xf5ecd9].map(hex), b = to ? [to[0], to[1], to[2] ?? 0xf5ecd9].map(hex) : a, m = a.map((c, i) => c.map((v, j) => v + (b[i][j] - v) * u)), r = document.documentElement.style;
  o.ink.value.set(...m[0]); o.spot.value.set(...m[1]); o.paper.value.set(...m[2]); const mx = (i, d) => { const p = k[i] ?? d; return to ? p + ((to[i] ?? d) - p) * u : p; }, e = mx(3, 9), f = mx(4, .46); U.uKey.value = o.expo.value = e; { const l = -Math.log(1 - f) / e, s = m[1].map(v => Math.pow(v, 2.2)), q = s[0] * .32 + s[1] * .46 + s[2] * .22; U.uFogCol.value.set(...s.map(v => l * v / q)); }
  ['--ink', '--spot', '--paper'].forEach((n, i) => r.setProperty(n, `rgb(${m[i].map(v => Math.round(v * 255)).join()})`));
};
// ---- what's drawn, and in what order. Nearest first, so what's behind a wall is never painted: things, then people, then the walls and floors, and the sky last of all, in whatever's left
const CV = new T.Vector3(), byZ = (a, b) => a.groupOrder - b.groupOrder || a.ro - b.ro || a.z - b.z || a.id - b.id;
const gap = (b, M, f, e) => { const x0 = b.min.x + M[12], y0 = b.min.y + M[13] - f, z0 = b.min.z + M[14], x1 = b.max.x + M[12], y1 = b.max.y + M[13] + f, z1 = b.max.z + M[14]; return Math.hypot(Math.max(x0 - e.x, 0, e.x - x1), Math.max(y0 - e.y, 0, e.y - y1), Math.max(z0 - e.z, 0, e.z - z1)) + .1 * Math.hypot((x0 + x1) / 2 - e.x, (z0 + z1) / 2 - e.z); };
const order = (R) => {
  const sky = RH.sky, L = R.renderLists.get(HOME, 0), O = L.opaque, e = U.uEye.value, shut = U.uBelief.value < .1; let w = 0;
  for (let i = 0; i < O.length; i++) {
    const it = O[i], o = it.object, m = it.material, k = m.wk, g = it.geometry; if ((k & 1) && shut) continue; // only there if you look, and you aren't looking
    it.ro = o.renderOrder; O[w++] = it; if (o === sky && sky.back) { it.ro = .25; it.z = 0; continue; } if (it.ro <= 0 && !(m.depthWrite && m.blending === T.NormalBlending)) { it.ro = .5; continue; }
    const M = o.matrixWorld.elements, u = o.userData.still, p = o.parent; let d = 99;
    if ((u || p && p.userData.still && !o.isSkinnedMesh) && M[0] === 1 && M[5] === 1 && M[10] === 1) { if (!g.boundingBox) g.computeBoundingBox(); d = gap(g.boundingBox, M, u ? 2 : 0, e); }
    else { const s = g.boundingSphere; if (s) d = Math.max(0, CV.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(e) - s.radius * o.matrixWorld.getMaxScaleOnAxis()); }
    it.z = (k > 1 ? o.isSkinnedMesh ? 1e5 : 0 : 2e5) + d;
  }
  O.length = w; O.sort(byZ);
  // light laid on light comes out the same from either side first, so there's no need to draw it twice
  for (const it of L.transparent) { const m = it.material; if (m.side === T.DoubleSide && !m.forceSinglePass && m.blending === T.CustomBlending && m.blendDst === T.OneFactor) m.forceSinglePass = true; }
};
// ---- the moon's shadows. The world doesn't move, so it's drawn once for where you're standing and kept; only people and things are drawn again on top
const sheet = (R) => {
  const sm = R.shadowMap, draw = sm.render, key = new Float64Array(17), hub = () => ({ visible: true, layers: { test: () => false }, children: [] }), A = hub(), B = hub(); let keep = null;
  // laid down as one big triangle, colour and depth: a straight copy of the two (blitFramebuffer) took longer than what it saved
  const P = pass(`#include <packing>
varying vec2 v;uniform highp sampler2D t;void main(){highp vec4 c=texture2D(t,v);gl_FragColor=c;gl_FragDepth=unpackRGBAToDepth(c);}`, { t: { value: null } }), q = P.s.children[0]; Object.assign(P.m, { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth, blending: T.NoBlending });
  const clr = R.clear, copy = () => { clr.call(R); P.u.t.value = keep.texture; R.renderBufferDirect(G.dummy, null, tri, P.m, q, null); };
  sm.render = function (l, s, c) {
    if (s !== HOME) return draw.call(sm, l, s, c); const need = sm.enabled && (sm.autoUpdate || sm.needsUpdate); if (need && l.length && (l.length > 1 || l[0] !== G.moon)) { const q = l.filter(o => o !== G.moon); draw.call(sm, q, s, c); sm.needsUpdate = true; l = l.filter(o => o === G.moon); } // somebody else's lamp has its own way of doing it
    if (sm.enabled && l.length && G.moon.intensity > 0 && (sm.autoUpdate || sm.needsUpdate)) {
      const sh = G.moon.shadow, map = sh.map; if (!map) draw.call(sm, l, s, c); else {
        sh.updateMatrices(G.moon); const F = sh.getFrustum(); A.children.length = B.children.length = 0; let h = 7; const W = RH.W && RH.W.root;
        for (const o of s.children) if (o !== W) B.children.push(o); else if (o.visible) for (const q of o.children) if (!q.userData.still || q.isMesh || q.position.lengthSq() || !(q.children[0] && q.children[0].isMesh)) { B.children.push(q); } else if (q.visible) for (const m of q.children) if (m.visible && m.castShadow && m.layers.mask && F.intersectsObject(m)) { A.children.push(m); const g = m.geometry, n = g.drawRange.count, e = m.matrixWorld.elements; h = Math.imul(h, 31) + m.id | 0; h = Math.imul(h, 31) + g.id | 0; h = Math.imul(h, 31) + (n < 1e9 ? n : 0) + e[12] * 512 + e[13] * 256 + e[14] * 128 | 0; }
        let old = !keep || key[16] !== h; const e = sh.matrix.elements; for (let i = 0; i < 16; i++) if (key[i] !== e[i]) { key[i] = e[i]; old = true; } key[16] = h;
        if (old) { keep ||= new T.WebGLRenderTarget(map.width, map.height, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); sh.map = keep; draw.call(sm, l, A, c); sh.map = map; sm.needsUpdate = true; }
        R.clear = copy; try { draw.call(sm, l, B, c); } finally { R.clear = clr; }
      }
    } sm.needsUpdate = false; order(R);
  };
};
const N0 = new T.Vector3(), F0 = new T.Vector3(), F1 = new T.Vector3(), M0 = new T.Matrix4(), BG = new T.Color(), SHC = new T.Vector3(1e9, 0, 0);
G.draw = () => {
  if (G.r.getContext().isContextLost()) return; const R = G.r, c = G.cam, o = G.pOut.u, q = G.pPlate.u; c.updateMatrixWorld(); G.nf++; G.strands.px = .0026 * Math.tan(c.fov * Math.PI / 360) / .3;
  // the dots ride along with whatever the camera is looking at, so a moving picture doesn't swim behind its screen
  if (G.focus) { F0.copy(G.focus).applyMatrix4(M0); F1.copy(G.focus).applyMatrix4(c.matrixWorldInverse).applyMatrix4(c.projectionMatrix); const dx = (F1.x - F0.x) * .5 * G.cw, dy = (F1.y - F0.y) * .5 * G.ch; if (Math.hypot(dx, dy) < G.ch * .4) { o.scr.value.x = (o.scr.value.x + dx) % 1e5; o.scr.value.y = (o.scr.value.y + dy) % 1e5; } }
  M0.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  // the moon's frame walks in steps of two metres, so what stands still in it can be kept
  U.uSh.value.set(0, 0, G.scene === HOME ? .475 : .5); if (!G.R && G.scene === HOME) { const t = G.moon.target.position; if (Math.max(Math.abs(t.x - SHC.x), Math.abs(t.y - SHC.y), Math.abs(t.z - SHC.z)) > 1.2) SHC.set(Math.round(t.x / 2) * 2, Math.round(t.y / 2) * 2, Math.round(t.z / 2) * 2); F0.copy(G.moon.position).sub(t).normalize(); F1.set(F0.z, 0, -F0.x).normalize(); t.sub(SHC); U.uSh.value.set(t.dot(F1) / 40, t.dot(F0.cross(F1)) / 40, .475); G.moon.position.sub(t); t.copy(SHC); } // uSh: where its middle would have been, so that its edge still goes along with you and doesn't jump
  U.uEye.value.copy(c.position); if (PH ? (G.fr = (G.fr || 0) + RH.dt) > .028 : RH.b1) { G.fr = 0; R.shadowMap.needsUpdate = true; } R.setRenderTarget(G.rt); R.setClearColor(BG.setRGB(...U.uFogCol.value.toArray()), 0); R.render(G.scene, c);
  const p = (P, t) => { R.setRenderTarget(t); R.render(P.s, G.dummy); };
  G.pBright.u.t.value = G.rt.texture; G.pBright.u.px.value.set(1.5 / G.w, 1.5 / G.h); p(G.pBright, G.b1);
  for (const [a, b, x, y] of [[G.b1, G.b2, 1, 0], [G.b2, G.b1, 0, 1], [G.b1, G.b2, 2.2, 0], [G.b2, G.b1, 0, 2.2]]) { G.pBlur.u.t.value = a.texture; G.pBlur.u.d.value.set(x / a.width, y / a.height); p(G.pBlur, b); }
  { const a = G.pAo.u; a.z.value = G.rt.depthTexture; a.px.value.set(1 / G.w, 1 / G.h); a.pi.value.copy(c.projectionMatrixInverse); a.asp.value = G.w / G.h; p(G.pAo, G.ao); q.ao.value = G.ao.texture; q.apx.value.set(1 / G.ao.width, 1 / G.ao.height); }
  q.t.value = G.rt.texture; q.z.value = G.rt.depthTexture; q.b.value = G.b1.texture; q.px.value.set(1 / G.w, 1 / G.h); q.pi.value.copy(c.projectionMatrixInverse); q.pj.value.copy(c.projectionMatrix); q.up.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); q.sky.value.copy(U.uFogCol.value); p(G.pPlate, G.pl);
  o.t.value = G.pl.texture; o.px.value.set(1 / G.w, 1 / G.h); o.res.value.set(G.cw, G.ch); p(G.pOut, null);
};
// light the nearest lamps with a fixed pool, fading as they change hands
let AX = 1e9, AZ = 0, AN = 0, LD = 0;
const near = [];
G.lights = (list, at, dt) => {
  // got off a bus: the lights were on already
  const jump = Math.hypot(at.x - AX, at.z - AZ) > 12; AX = at.x; AZ = at.z; if (jump) AN = 3; LD += dt; if (!AN && !RH.b2) return; dt = LD; LD = 0; if (AN > 0 && RH.W) { AN--; RH.W.ct = 0; } // and what's stood there's looked for from where you are now
  let n = 0; for (const l of list) { const d = l.d = Math.hypot(l.x - at.x, (l.y - at.y) * .7, l.z - at.z) - l.range * .5; if (l.off || d >= 60 || (n === LIGHTS && d >= near[n - 1].d)) continue; let i = n < LIGHTS ? n++ : n - 1; while (i && near[i - 1].d > d) { near[i] = near[i - 1]; i--; } near[i] = l; } near.length = n;
  for (const l of list) if (l.slot >= 0 && !near.includes(l)) { G.points[l.slot].intensity = 0; l.slot = -1; }
  let used = 0; for (const l of near) if (l.slot >= 0) used |= 1 << l.slot;
  for (const l of near) { if (!(l.slot >= 0)) { let i = 0; while (used >> i & 1) i++; used |= 1 << i; l.slot = i; l.fade = jump ? 1 : 0; } l.fade = Math.min(1, l.fade + dt * 3); const p = G.points[l.slot], g = U.uGroup.value[l.group || 0]; G.at(l.x, l.y, l.z, p.position); p.color.setRGB(...l.rgb); p.distance = l.range; let f = 1; if (l.flick) f = Math.sin(U.uTime.value * 31 + l.x * 7) + Math.sin(U.uTime.value * 17.3 + l.x) > 1.15 - l.flick ? .25 : 1; p.intensity = l.int * l.fade * g * f; }
};
})();
