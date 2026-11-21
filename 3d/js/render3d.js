// ============================================================================
// THE RABBIT HOLE 3D: the same game, drawn as a real 3D world (three.js, loaded from a CDN).
// A fixed three-quarter camera follows you; it drops and looks up when something huge stands over you. Buildings are
// boxes as tall as the map says; towers nobody stands on climb 40 to 60 floors of dark glass into the haze. Floors,
// roofs and fronts keep the 2D build's painted textures (render.js bakes them, this file wraps them round the boxes);
// people and props are the same voxel models, meshed in 3D. A low cold sun throws long shadows by day; at night the
// dark is a light map (lamps, windows, screens, your torch) over wet streets. Indoors a room is lit by one or two
// lamps; in a tower each room is a floor, with the city far below. Tunnels have beams overhead and run off into black.
// Effects, numbers and markers go on a pixel overlay at the 2D build's size. Nothing here changes the game.
// ?2d in the URL gives the 2D build; ?res=1..4 sets the 3D picture's sharpness.
// ============================================================================
(function (root) {
  'use strict';
  const THREE = root.THREE, R2 = root.Render;
  if (!THREE || !R2 || !R2.kit || /[?&]2d(=|&|$)/.test(root.location.search)) return;
  const C = root.CONFIG, D = root.DATA, T = C.T, TAU = Math.PI * 2, P = C.player, K = R2.kit, Gm = () => root.Game;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, deg = Math.PI / 180;
  const qs = new URLSearchParams(root.location.search);
  const COARSE = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
  const RS = clamp(+qs.get('res') || 2, 1, 4);              // 3D pixels per overlay (2D-build) pixel (the most; it drops when frames run slow)
  const FOV = 30;
  // how steeply the camera looks down. Everywhere has the Grid's low, street-level angle now (outdoors exactly the Grid's;
  // indoors and underground a little steeper, so the far wall of a room stays in view)
  const CAM = { out: 42 * deg, in: 48 * deg, under: 50 * deg, loom: 17 * deg };
  // how tall a thing over you must be before the camera dips and looks up at it, and over how much more height it dips all
  // the way: the Grid's towers, or anything clearly taller than a house elsewhere (a clock tower, a minster, a city block)
  const LOOM = { grid: [70, 80], else: [24, 60] };
  const VIEW_OUT = 172, VIEW_IN = 118;                      // world units across the screen: outdoors, indoors
  const TALL = 30;                                          // B/D walls this tall that nobody stands on are towers
  const GROUND = 14, STOREY = 9;                            // a tower: a ground storey (doors, signs), then floors of glass
  const floorsOf = ht => Math.round(40 + clamp((ht - 38) / 58, 0, 1) * 20);   // 40 to 60 floors
  const CH = 16;                                            // tiles per chunk side (the 2D build's chunk)
  const MAXL = COARSE ? 14 : 20;                            // lights per frame (fewer on a phone)
  const UNDER_T = { sewer: 1, metro: 1, hollow: 1 }, OFFICE_T = { prison: 1, office: 1, bureau: 1, hospital: 1, calm: 1, station: 1, watch: 1, server: 1, exec: 1, lab: 1, factory: 1, state: 1, studio: 1, military: 1 };
  const isUnder = g => !!UNDER_T[g.mc.M.theme] || g.mapId === 'railway';
  const R = {};
  let use2d = false;

  // ---------------------------------------------------------------- setup
  let renderer, scene, camera, glc, over, octx, bufW = 2, bufH = 2;
  R.init = function (canvas) {
    glc = canvas;
    over = document.createElement('canvas'); over.id = 'fx';
    over.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;image-rendering:pixelated;image-rendering:crisp-edges;';
    canvas.parentNode.insertBefore(over, canvas.nextSibling);
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
    } catch (e) { use2d = true; over.remove(); R2.init(canvas); return; }
    R2.init(over); octx = over.getContext('2d');           // the 2D module now draws effects and text on the overlay
    renderer.setClearColor(0x0a0b14, 1); renderer.sortObjects = true; renderer.autoClear = true;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(FOV, 2, 3, 3200); camera.layers.enable(1);
    initShared();
    R.resize();
  };
  R.resize = function () {
    if (use2d) return R2.resize();
    R2.resize();
    const W = K.W, H = K.H, dpr = Math.max(1, root.devicePixelRatio || 1), cssW = parseFloat(over.style.width) || root.innerWidth, cssH = parseFloat(over.style.height) || root.innerHeight;
    let w = Math.round(W * rsDyn), h = Math.round(H * rsDyn); const cap = Math.min(cssW * dpr, 1700);
    if (w > cap) { h = Math.round(h * cap / w); w = Math.round(cap); }
    bufW = w; bufH = h;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    glc.style.width = cssW + 'px'; glc.style.height = cssH + 'px';
    camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  R.size = () => R2.size();
  Object.defineProperty(R, 'hitstop', { get: () => R2.hitstop, set: v => { R2.hitstop = v; } });
  Object.defineProperty(R, 'onAmbient', { get: () => R2.onAmbient, set: v => { R2.onAmbient = v; } });
  R.thumb = (k, w, h) => R2.thumb(k, w, h);
  R.icon = (it, s) => R2.icon(it, s);
  R.portrait = (sh, s) => R2.portrait(sh, s);
  R.charSprite = (a, b, c) => R2.charSprite(a, b, c);
  R.propSprite = k => R2.propSprite(k);
  R.setHeroLook = lk => R2.setHeroLook(lk);
  Object.defineProperty(R, 'LOOK', { get: () => R2.LOOK });
  R.worldToScreen = (x, y) => { if (use2d) return R2.worldToScreen(x, y); const q = P3(x, y, 0), r = over.getBoundingClientRect(); return { x: r.left + q[0] / K.W * r.width, y: r.top + q[1] / K.H * r.height }; };
  R.dirty = () => { if (use2d) return R2.dirty(); gen++; };

  // ---------------------------------------------------------------- shaders
  let U = null, matPropsStatic = null, matTower = null, shadowGeo = null, shadowMat = null, backdrop = null;
  let shadowRT = null, lightCam = null, depthMat = null; const SM = COARSE ? 1024 : 2048;
  const GLSL_COMMON = `
    #include <packing>
    uniform vec3 uLightDir; uniform float uAmb; uniform vec3 uSunCol; uniform vec3 uAmbCol; uniform float uDark; uniform vec3 uDarkCol;
    uniform int uNL; uniform vec4 uL[${MAXL}]; uniform vec4 uLC[${MAXL}]; uniform vec4 uLG[${MAXL}];
    uniform vec4 uFl; uniform vec4 uFl2; uniform float uFlashT;
    uniform float uSat; uniform vec3 uMul; uniform vec4 uRoom; uniform float uRoomK; uniform float uRoomHide;
    uniform vec3 uFog; uniform vec3 uHF; uniform vec3 uFogCol;
    uniform sampler2D uShadowMap; uniform mat4 uShadowM; uniform float uShadowK; uniform float uShadowTexel;
    uniform float uWet; uniform float uTime; uniform float uReflK;
    uniform vec3 uLift; uniform vec3 uGain; uniform float uCon;
    varying vec3 vW; varying float vDist;
    float shadowAt(vec3 n) {
      if (uShadowK <= 0.0) return 0.0;
      vec4 p = uShadowM * vec4(vW + n * ${COARSE ? '1.1' : '0.7'}, 1.0); vec3 q = p.xyz / p.w * 0.5 + 0.5;
      if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 || q.z > 1.0) return 0.0;
      float b = ${COARSE ? '0.0011' : '0.0005'}, t = uShadowTexel, s = 0.0;
      s += step(unpackRGBAToDepth(texture2D(uShadowMap, q.xy + vec2(-t, -t))), q.z - b);
      s += step(unpackRGBAToDepth(texture2D(uShadowMap, q.xy + vec2(t, -t))), q.z - b);
      s += step(unpackRGBAToDepth(texture2D(uShadowMap, q.xy + vec2(-t, t))), q.z - b);
      s += step(unpackRGBAToDepth(texture2D(uShadowMap, q.xy + vec2(t, t))), q.z - b);
      return s * 0.25;
    }
    void roomClip() { if (uRoomHide > 0.5 && (vW.x < uRoom.x || vW.z < uRoom.y || vW.x > uRoom.z || vW.z > uRoom.w)) discard; }
    vec3 lightUp(vec3 base, vec3 n0, float emis, float gnd) {
      vec3 n = normalize(n0);
      float sh = shadowAt(n) * uShadowK, d = max(dot(n, uLightDir), 0.0) * (1.0 - sh);
      vec3 c = emis > 0.5 ? base : base * (uAmbCol * uAmb * (1.0 - 0.42 * sh) + uSunCol * (1.0 - uAmb) * d);
      float wet = gnd > 1.5 ? 1.0 : uWet;
      if (gnd > 0.5 && gnd < 1.5) c *= 1.0 - 0.2 * uWet;
      float litK = 0.0;
      if (uDark > 0.01) {
        float rem = 1.0, tw = 0.0; vec3 glow = vec3(0.0), refl = vec3(0.0), tint = vec3(0.0);
        for (int i = 0; i < ${MAXL}; i++) {
          if (i >= uNL) break;
          vec4 L = uL[i]; vec3 Ld = L.xyz - vW; vec3 Lq = Ld; Lq.y *= abs(n.y) > 0.5 ? 0.6 : 1.0;   // floors: the light reaches down; walls: a round patch, not a tall oval
          float dd = length(Lq) / L.w;
          if (dd < 1.0) {
            float fall = smoothstep(1.0, 0.45, dd) / (1.0 + dd * dd * 5.0);           // bright under the light, a long soft tail
            float ndl = emis > 0.5 ? 1.0 : max(dot(n, normalize(Ld)), 0.0);           // what faces the light catches it
            float f = clamp(fall * (0.35 + 0.65 * ndl) * 1.3, 0.0, 0.94), fa = f * uLC[i].a;
            rem *= 1.0 - fa; tint += uLC[i].rgb * fa; tw += fa;
            glow += uLG[i].rgb * uLG[i].a * fall * ndl;
          }
          float h = Ld.y;
          if (gnd > 0.5 && wet > 0.0 && h > 2.5) {               // a wet street mirrors the light itself, a little toward you
            vec2 q = vW.xz - vec2(L.x, L.z + h * uReflK);
            float e = exp(-(q.x * q.x + q.y * q.y * 0.55) / 7.0);   // round on screen (the ground is foreshortened), not a long streak
            float rip = 0.86 + 0.14 * sin(vW.z * 4.3 + sin(vW.x * 2.3) * 1.1 + uTime * 1.3);
            refl += uLC[i].rgb * uLC[i].a * e * rip;
          }
        }
        if (uFl.w > 0.5) {
          vec2 q = vW.xz - uFl.xz; float r = length(q); float ca = dot(q / max(r, 0.001), uFl2.xy);
          if (r < 64.0 && ca > 0.8776) rem *= 0.58;
          if (r < 44.0 && ca > 0.921) rem *= 0.62;
        }
        rem *= 1.0 - clamp(uFlashT * 2.2, 0.0, 1.0);
        float dk = min(0.985, uDark * 1.02) * rem;
        if (emis > 0.5) dk *= 0.12;
        else if (tw > 0.01) c *= mix(vec3(1.0), tint / tw * 1.12, min(1.0, tw) * 0.6 * uDark);   // lamplight is warm, screens are cold
        c = mix(c, uDarkCol, dk) + glow * 0.7 * min(1.0, uDark * 1.6 + 0.2) + refl * wet * 0.6 * uDark;
        litK = (1.0 - rem) * min(1.0, uDark * 1.3);
      }
      float L2 = dot(c, vec3(0.3, 0.59, 0.11));
      c = mix(c, vec3(L2), uSat * (1.0 - max(emis * 0.85, litK * 0.8))) * mix(uMul, vec3(1.0), max(emis, litK) * 0.7);
      if (uRoomK > 0.0 && (vW.x < uRoom.x || vW.z < uRoom.y || vW.x > uRoom.z || vW.z > uRoom.w)) c *= 1.0 - uRoomK;
      float fd = clamp((vDist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0) * uFog.z;
      float fh = clamp((vW.y - uHF.x) / (uHF.y - uHF.x), 0.0, 1.0) * uHF.z * (1.0 - emis * 0.45);
      vec3 o = mix(c, uFogCol, max(fd, fh));
      float Lo = dot(o, vec3(0.299, 0.587, 0.114));
      o *= mix(uLift, uGain, smoothstep(0.04, 0.7, Lo));                       // the grade: shadows one colour, light another
      o = mix(o, smoothstep(0.0, 1.0, o), uCon);                                // a soft S: deeper darks, cleaner lights
      return o;
    }
    float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
    float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  `;
  // in front of you, inside a circle round you on the screen, above your feet: dissolve (a dither, so nothing needs sorting)
  const GLSL_FADE = `
    #ifdef FADE
    uniform vec2 uPS; uniform float uPR; uniform float uPD; uniform float uPY; uniform vec3 uCamF; varying float vOH;
    float fadeOut() {
      if (uPR <= 0.0 || vW.y < uPY || vOH < uPY + 5.5) return 1.0;     // low things (benches, cars, kerbs) never dissolve
      float dc = dot(vW - cameraPosition, uCamF);
      if (dc > uPD) return 1.0;
      #ifdef CUT
      if (dc < uPD - 18.0 && vW.y > uPY + 13.0) discard;      // nothing tall stands between you and the camera: it is cut away above head height
      #endif
      vec2 dd = gl_FragCoord.xy - uPS; dd.y *= 0.8;
      float k = length(dd) / uPR;
      if (k < 1.0 && bayer4(gl_FragCoord.xy) > (k - 0.3) * 1.6) discard;
      #ifdef CUT
      return mix(0.6, 1.0, clamp((dc - uPD + 30.0) / 12.0, 0.0, 1.0));   // and what stands in front of you sinks back into the dark
      #else
      return 1.0;
      #endif
    }
    #else
    float fadeOut() { return 1.0; }
    #endif
  `;
  const VS_WORLD = `
    attribute float oh; varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vDist; varying float vOH;
    void main() { vUv = uv; vN = normal; vOH = oh; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_WORLD = GLSL_COMMON + GLSL_FADE + `
    uniform sampler2D map; varying vec2 vUv; varying vec3 vN;
    void main() { roomClip(); float fo = fadeOut(); vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard; float gnd = (vN.y > 0.9 && vW.y < 0.6 && !(t.g > t.r * 1.1 && t.g > t.b)) ? 1.0 : 0.0; gl_FragColor = vec4(lightUp(t.rgb, vN, 0.0, gnd) * fo, 1.0); }`;
  const VS_VOX = `
    attribute vec4 col; attribute float oh; varying vec4 vC; varying vec3 vN; varying vec3 vW; varying float vDist; varying float vOH;
    void main() { vC = col; vOH = oh; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_VOX = GLSL_COMMON + GLSL_FADE + `
    uniform vec4 uTint; uniform float uAlpha; varying vec4 vC; varying vec3 vN;
    void main() {
      roomClip(); fadeOut();
      if (uAlpha < 0.99 && bayer4(gl_FragCoord.xy) > uAlpha) discard;
      vec3 c = mix(lightUp(vC.rgb, vN, vC.a, 0.0), uTint.rgb, uTint.a);
      #ifndef FADE
      float rim = pow(1.0 - max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0), 2.5);
      c += vec3(0.42, 0.52, 0.72) * rim * (0.08 + 0.3 * uDark);
      #endif
      gl_FragColor = vec4(c, 1.0);
    }`;
  // a tower's floors: dark glass between dark slabs, a few windows lit, red lights blinking at the top, searchlights at night
  const VS_TOWER = `
    attribute vec4 tw; attribute vec3 tb; varying vec4 vT; varying vec3 vB; varying vec3 vN; varying vec3 vW; varying float vDist; varying float vOH;
    void main() { vT = tw; vB = tb; vOH = tw.w + 999.0; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_TOWER = GLSL_COMMON + GLSL_FADE + `
    uniform float uGlass; uniform float uLitK; uniform float uSearch; varying vec4 vT; varying vec3 vB; varying vec3 vN;
    float h1(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    void main() {
      roomClip(); float fo = fadeOut();
      float fl = floor(vT.y / ${STOREY.toFixed(1)}), fy = fract(vT.y / ${STOREY.toFixed(1)}), cl = floor(vT.x / 3.0), fx = fract(vT.x / 3.0);
      vec3 c; float em = 0.0;
      if (vT.z > 5.0) {                                       // storeys added on an ordinary building: masonry, not glass
        float wx = fract(vT.x / 8.0), wc = floor(vT.x / 8.0), sd = vT.z - 10.0;
        c = vB * (0.84 + 0.14 * h1(vec3(wc, fl, sd)));
        if (fy < 0.12) c = vB * 0.58;
        else if (wx > 0.26 && wx < 0.74 && fy > 0.32 && fy < 0.88) {
          if (wx < 0.32 || wx > 0.68 || fy > 0.81) c = vB * 0.42;
          else {
            c = mix(vec3(0.17, 0.2, 0.25), vec3(0.07, 0.08, 0.11), (fy - 0.32) / 0.5) * uGlass;
            float hw = h1(vec3(wc, fl, sd + 3.0));
            if (hw > uLitK && h1(vec3(wc, fl, floor(uTime * 0.2) + sd)) > 0.03) { c = vec3(0.95, 0.78, 0.5); em = 1.0; }
          }
        }
        if (vT.w - vT.y < 1.4) c = vB * 0.5;
        gl_FragColor = vec4(lightUp(c, vN, em, 0.0) * fo, 1.0); return;
      }
      if (fy < 0.2) c = vB * (fy < 0.05 ? 0.25 : 0.42);
      else if (fx < 0.12) c = vec3(0.065, 0.07, 0.085);
      else {
        float k = (fy - 0.2) / 0.8;
        c = mix(vec3(0.25, 0.29, 0.36), vec3(0.075, 0.09, 0.13), k) * uGlass + vB * 0.04;
        float h = h1(vec3(cl, fl, vT.z));
        if (h > uLitK && h1(vec3(cl, fl, floor(uTime * 0.3) + vT.z)) > 0.03) { c = h > uLitK + (1.0 - uLitK) * 0.55 ? vec3(0.92, 0.8, 0.56) : vec3(0.6, 0.74, 0.88); em = 1.0; }
      }
      if (vT.w - vT.y < 3.5 && mod(vT.x + vT.z * 37.0, 26.0) < 1.8) { float bl = step(0.8, fract(uTime * 0.4 + vT.z)); c = mix(c * 0.4, vec3(1.0, 0.1, 0.08), bl); em = max(em, bl); }
      if (uSearch > 0.0) {
        for (int k = 0; k < 2; k++) {
          float fk = float(k), seg = floor(vT.x / 180.0) * 180.0;
          vec2 sc = vec2(seg + mod(uTime * (6.0 + fk * 4.0) + vT.z * 61.0 + fk * 90.0, 180.0), 22.0 + 16.0 * sin(uTime * 0.23 + fk * 2.1 + vT.z * 5.0));
          vec2 dd = (vT.xy - sc) / vec2(10.0, 10.5); float e = 1.0 - dot(dd, dd);   // round on screen (the camera looks down at the facades)
          if (e > 0.0) { c += vec3(0.5, 0.56, 0.66) * e * 0.55 * uSearch; em = max(em, e > 0.35 ? 1.0 : 0.0); }
        }
      }
      gl_FragColor = vec4(lightUp(c, vN, em, 0.0) * fo, 1.0);
    }`;
  // water: deep in the middle and lighter by the edge, two sets of small waves drifting different ways, the sky and the sun
  // in the slopes of the waves, every lamp at night, and foam breathing along the shore (sh: 1 at a corner that touches land)
  const VS_WATER = `
    attribute float sh; varying float vSh; varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vDist; varying float vOH;
    void main() { vSh = sh; vUv = uv; vN = normal; vOH = 0.0; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_WATER = GLSL_COMMON + `
    varying vec3 vN; varying float vSh;
    float wh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); }
    float waves(vec2 p, float t) { return wn(p * 0.16 + vec2(t * 0.22, t * 0.07)) * 0.5 + wn(p * 0.29 + vec2(-t * 0.13, t * 0.19)) * 0.35 + wn(p * 0.6 + vec2(t * 0.31, -t * 0.27)) * 0.15; }
    void main() {
      roomClip();
      vec2 p = vW.xz; float t = uTime, w = waves(p, t);
      float dx = waves(p + vec2(0.7, 0.0), t) - w, dz = waves(p + vec2(0.0, 0.7), t) - w;
      vec3 n = normalize(vec3(-dx * 3.2, 1.0, -dz * 3.2));
      float shore = clamp(vSh, 0.0, 1.0);
      vec3 base = mix(vec3(0.05, 0.13, 0.19), vec3(0.1, 0.26, 0.27), smoothstep(0.0, 0.5, shore) * 0.7 + (w - 0.5) * 0.45);
      vec3 col = lightUp(base, n, 0.0, 2.0);
      vec3 V = normalize(cameraPosition - vW);
      float fr = pow(1.0 - max(dot(n, V), 0.0), 3.0);
      col += vec3(0.2, 0.27, 0.34) * (fr + 0.12) * (1.0 - uDark * 0.75);
      vec3 H = normalize(uLightDir + V);
      col += vec3(1.0, 0.95, 0.82) * pow(max(dot(n, H), 0.0), 70.0) * 0.8 * (1.0 - uDark * 0.9);
      col += vec3(0.32, 0.45, 0.5) * smoothstep(0.62, 0.86, w) * 0.42 * (1.0 - uDark * 0.5);
      float spk = wn(p * 1.7 + vec2(t * 0.9, -t * 0.6)) * wn(p * 2.3 - vec2(t * 0.7, t * 0.8)); col += vec3(1.0, 0.97, 0.88) * smoothstep(0.62, 0.8, spk) * 0.55 * (1.0 - uDark);   // the sun, in bits
      float fn = wn(p * 0.85 + vec2(t * 0.35, t * 0.22));
      float foam = smoothstep(0.3, 0.62, shore + (fn - 0.5) * 0.36 + sin(t * 1.2 + (p.x + p.y) * 0.13) * 0.06);
      foam *= 0.55 + 0.45 * step(0.42, wn(p * 2.1 - vec2(t * 0.5, 0.0)));
      col = mix(col, lightUp(vec3(0.74, 0.8, 0.83), vec3(0.0, 1.0, 0.0), 0.0, 0.0), foam * 0.7);
      gl_FragColor = vec4(col, 0.9 + foam * 0.08);
    }`;
  // a tower's windows: mullions and transoms, glass that darkens toward the floor and lets the city show through
  const FS_GLASS = GLSL_COMMON + `
    varying vec2 vUv; varying vec3 vN;
    void main() {
      roomClip();
      float u = vUv.x, v = vUv.y, m = step(fract(u / 4.0), 0.14) + step(fract(v / 9.0), 0.07) + step(v, 1.2);
      vec3 c = mix(vec3(0.05, 0.06, 0.09), vec3(0.2, 0.24, 0.3), smoothstep(0.0, 18.0, v)); float a = 0.26 + 0.14 * smoothstep(0.0, 20.0, v);
      if (m > 0.5) { c = vec3(0.08, 0.085, 0.1); a = 0.96; }
      gl_FragColor = vec4(lightUp(c, vN, 0.0, 0.0), a);
    }`;
  const VS_BACK = `varying vec3 vW; varying float vDist; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_BACK = `uniform sampler2D uCity; uniform vec3 uFogCol; uniform float uHaze; varying vec3 vW; varying float vDist;
    void main() { vec4 t = texture2D(uCity, vW.xz / 460.0); gl_FragColor = vec4(mix(t.rgb, uFogCol, uHaze * (1.0 - t.a * 0.6)), 1.0); }`;
  function initShared() {
    const v4 = () => new THREE.Vector4();
    U = {
      uLightDir: { value: new THREE.Vector3(-0.8, 0.58, 0.3).normalize() }, uAmb: { value: 0.62 },
      uSunCol: { value: new THREE.Vector3(1.28, 1.32, 1.4) }, uAmbCol: { value: new THREE.Vector3(0.8, 0.84, 0.94) },
      uDark: { value: 0 }, uDarkCol: { value: new THREE.Color(7 / 255, 9 / 255, 20 / 255) },
      uNL: { value: 0 }, uL: { value: Array.from({ length: MAXL }, v4) }, uLC: { value: Array.from({ length: MAXL }, v4) }, uLG: { value: Array.from({ length: MAXL }, v4) },
      uFl: { value: v4() }, uFl2: { value: v4() }, uFlashT: { value: 0 },
      uSat: { value: 0.32 }, uMul: { value: new THREE.Vector3(0.86, 0.88, 0.95) },
      uLift: { value: new THREE.Vector3(1, 1, 1) }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uCon: { value: 0 },
      uRoom: { value: new THREE.Vector4(-1e9, -1e9, 1e9, 1e9) }, uRoomK: { value: 0 }, uRoomHide: { value: 0 },
      uFog: { value: new THREE.Vector3(300, 600, 0) }, uHF: { value: new THREE.Vector3(60, 240, 0) }, uFogCol: { value: new THREE.Color(0x0a0b14) },
      uShadowMap: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowK: { value: 0 }, uShadowTexel: { value: 1 / SM },
      uWet: { value: 0 }, uTime: { value: 0 }, uReflK: { value: 0.9 },
      uPS: { value: new THREE.Vector2() }, uPR: { value: 0 }, uPD: { value: 0 }, uPY: { value: 0 }, uCamF: { value: new THREE.Vector3() },
      uGlass: { value: 1 }, uLitK: { value: 0.98 }, uSearch: { value: 0 },
    };
    matPropsStatic = voxMat(true);
    matWater = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS_WATER, fragmentShader: FS_WATER, transparent: true, depthWrite: false });
    matGlass = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS_WORLD, fragmentShader: FS_GLASS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    matTower = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS_TOWER, fragmentShader: FS_TOWER, defines: { FADE: 1, CUT: 1 } });
    shadowGeo = new THREE.CircleGeometry(1, 14); shadowGeo.rotateX(-Math.PI / 2);
    shadowMat = new THREE.MeshBasicMaterial({ color: 0x04040a, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    shadowRT = new THREE.WebGLRenderTarget(SM, SM, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    lightCam = new THREE.OrthographicCamera(-150, 150, 150, -150, 1, 2400); lightCam.layers.set(0);
    U.uShadowMap.value = shadowRT.texture;
    // the city far below a tower's windows
    const [cv, x] = K.mk(512, 512); x.fillStyle = '#05060b'; x.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 8; k++) { x.fillStyle = '#0b0d14'; x.fillRect(k * 64, 0, 9, 512); x.fillRect(0, k * 64, 512, 9); }
    for (let i = 0; i < 2600; i++) { const px = (K.hash2(i, 1, 9) * 512) | 0, py = (K.hash2(i, 2, 9) * 512) | 0; if (px % 64 < 10 || py % 64 < 10) continue; const h = K.hash2(i, 3, 9); x.fillStyle = h > 0.86 ? '#ffd890' : h > 0.68 ? '#9ab8e0' : '#161a26'; x.fillRect(px, py, h > 0.68 ? 2 : 4, h > 0.68 ? 2 : 3); }
    x.fillStyle = 'rgba(255,190,110,0.5)'; for (let k = 0; k < 8; k++) { x.fillRect(k * 64 + 4, 0, 1, 512); x.fillRect(0, k * 64 + 4, 512, 1); }
    for (let i = 0; i < 90; i++) { const k = (K.hash2(i, 4, 9) * 8) | 0, t = K.hash2(i, 5, 9) * 512, red = i % 2; x.fillStyle = red ? '#ff3a30' : '#fff4d8'; if (i % 4 < 2) x.fillRect(k * 64 + 2 + red * 4, t, 1, 2); else x.fillRect(t, k * 64 + 2 + red * 4, 2, 1); }
    const ct = new THREE.CanvasTexture(cv); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.magFilter = THREE.NearestFilter; ct.minFilter = THREE.LinearFilter; ct.generateMipmaps = false;
    const bg = new THREE.PlaneGeometry(9000, 9000); bg.rotateX(-Math.PI / 2);
    backdrop = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: { uCity: { value: ct }, uFogCol: U.uFogCol, uHaze: { value: 0.35 } }, vertexShader: VS_BACK, fragmentShader: FS_BACK, depthWrite: true }));
    backdrop.visible = false; backdrop.frustumCulled = false; backdrop.layers.set(1); scene.add(backdrop);
  }
  function worldMat(tex) { return new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: tex } }, U), vertexShader: VS_WORLD, fragmentShader: FS_WORLD, defines: { FADE: 1, CUT: 1 } }); }
  let matWater = null, matGlass = null;
  function voxMat(fade) { return new THREE.ShaderMaterial({ uniforms: Object.assign({ uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uAlpha: { value: 1 } }, U), vertexShader: VS_VOX, fragmentShader: FS_VOX, defines: fade ? { FADE: 1 } : {} }); }

  // ---------------------------------------------------------------- voxel meshes (the same model functions as the 2D sprites)
  // f(x, y, z) -> colour [r, g, b, a?, emissive?] in model space: x right, y toward the viewer (+y), z up.
  // Greedy-meshed into quads; in three.js space a model point (x, y, z) sits at (x, z, y).
  function voxData(f, hw, hh, hz, vr) {
    const cs = 1 / vr, nx = Math.max(1, Math.ceil(2 * hw * vr)), ny = Math.max(1, Math.ceil(2 * hh * vr)), nz = Math.max(1, Math.ceil(hz * vr));
    const N = nx * ny * nz, key = new Int32Array(N), ox = -nx * cs / 2, oy = -ny * cs / 2;
    for (let k = 0; k < nz; k++) {
      const z = (k + 0.5) * cs;
      for (let j = 0; j < ny; j++) {
        const y = oy + (j + 0.5) * cs, y2 = y + 0.3 * cs;
        for (let i = 0; i < nx; i++) {
          const x = ox + (i + 0.5) * cs;
          let c; try { c = f(x, y2, z) || f(x, y, z); } catch (e) { c = null; }
          if (!c || (c[3] != null && c[3] < 110)) continue;
          const em = !!c[4], v = em ? c : K.viv(c);
          key[i + nx * (j + ny * k)] = 1 + ((clamp(v[0] | 0, 0, 255) << 16) | (clamp(v[1] | 0, 0, 255) << 8) | clamp(v[2] | 0, 0, 255)) + (em ? (1 << 24) : 0);
        }
      }
    }
    const dims = [nx, ny, nz], org = [ox, oy, 0], pos = [], nrm = [], col = [], idx = [];
    const at = (p) => (p[0] < 0 || p[1] < 0 || p[2] < 0 || p[0] >= nx || p[1] >= ny || p[2] >= nz) ? 0 : key[p[0] + nx * (p[1] + ny * p[2])];
    const p = [0, 0, 0], q = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const u = (a + 1) % 3, w = (a + 2) % 3, du = dims[u], dw = dims[w], mask = new Int32Array(du * dw);
      for (const s of [-1, 1]) {
        for (let l = 0; l < dims[a]; l++) {
          let any = false;
          for (let jw = 0; jw < dw; jw++) for (let iu = 0; iu < du; iu++) {
            p[a] = l; p[u] = iu; p[w] = jw; q[a] = l + s; q[u] = iu; q[w] = jw;
            const kk = at(p); const m = kk && !at(q) ? kk : 0; mask[iu + du * jw] = m; if (m) any = true;
          }
          if (!any) continue;
          const plane = org[a] + (s > 0 ? l + 1 : l) * cs;
          for (let jw = 0; jw < dw; jw++) for (let iu = 0; iu < du;) {
            const m = mask[iu + du * jw]; if (!m) { iu++; continue; }
            let wdt = 1; while (iu + wdt < du && mask[iu + wdt + du * jw] === m) wdt++;
            let hgt = 1; grow: for (; jw + hgt < dw; hgt++) for (let k2 = 0; k2 < wdt; k2++) if (mask[iu + k2 + du * (jw + hgt)] !== m) break grow;
            for (let h2 = 0; h2 < hgt; h2++) for (let k2 = 0; k2 < wdt; k2++) mask[iu + k2 + du * (jw + h2)] = 0;
            const cn = [];
            for (const [cu, cw] of [[iu, jw], [iu + wdt, jw], [iu + wdt, jw + hgt], [iu, jw + hgt]]) { const m3 = [0, 0, 0]; m3[a] = plane; m3[u] = org[u] + cu * cs; m3[w] = org[w] + cw * cs; cn.push([m3[0], m3[2], m3[1]]); }
            const nm = [0, 0, 0]; nm[a] = s;
            pushQuad(pos, nrm, idx, cn, [nm[0], nm[2], nm[1]]);
            const c3 = (m - 1) & 0xffffff, em = (m - 1) >= (1 << 24) ? 1 : 0;
            for (let v = 0; v < 4; v++) col.push(((c3 >> 16) & 255) / 255, ((c3 >> 8) & 255) / 255, (c3 & 255) / 255, em);
            iu += wdt;
          }
        }
      }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx };
  }
  // a quad with its four corners in order round the edge; the winding is fixed so it faces along n
  function pushQuad(pos, nrm, idx, cn, n, uvs, uv) {
    const b = pos.length / 3, e1 = [cn[1][0] - cn[0][0], cn[1][1] - cn[0][1], cn[1][2] - cn[0][2]], e2 = [cn[2][0] - cn[0][0], cn[2][1] - cn[0][1], cn[2][2] - cn[0][2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1], cy = e1[2] * e2[0] - e1[0] * e2[2], cz = e1[0] * e2[1] - e1[1] * e2[0];
    for (let v = 0; v < 4; v++) { pos.push(cn[v][0], cn[v][1], cn[v][2]); nrm.push(n[0], n[1], n[2]); if (uv) uv.push(uvs[v][0], uvs[v][1]); }
    if (cx * n[0] + cy * n[1] + cz * n[2] >= 0) idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  function toGeom(d) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(d.nrm, 3));
    g.setAttribute('col', new THREE.BufferAttribute(d.col, 4));
    const n = d.pos.length / 3;
    if (d.oh) g.setAttribute('oh', new THREE.BufferAttribute(d.oh, 1));
    g.setIndex(n > 65000 ? new THREE.BufferAttribute(new Uint32Array(d.idx), 1) : new THREE.BufferAttribute(new Uint16Array(d.idx), 1));
    g.computeBoundingSphere();
    return g;
  }
  // boxes in world space, each [x0, y0, z0, x1, y1, z1, colour, emissive?] (game axes), as voxel data
  function boxData(boxes) {
    const pos = [], nrm = [], col = [], idx = [];
    for (const [x0, y0, z0, x1, y1, z1, cc, em] of boxes) {
      const c = em ? cc : K.viv(cc);
      const fs = [[[x0, z0, y1], [x1, z0, y1], [x1, z1, y1], [x0, z1, y1], [0, 0, 1]], [[x0, z1, y0], [x1, z1, y0], [x1, z1, y1], [x0, z1, y1], [0, 1, 0]], [[x0, z0, y0], [x0, z0, y1], [x0, z1, y1], [x0, z1, y0], [-1, 0, 0]], [[x1, z0, y0], [x1, z0, y1], [x1, z1, y1], [x1, z1, y0], [1, 0, 0]], [[x0, z0, y0], [x1, z0, y0], [x1, z1, y0], [x0, z1, y0], [0, 0, -1]], [[x0, z0, y0], [x1, z0, y0], [x1, z0, y1], [x0, z0, y1], [0, -1, 0]]];
      for (const f of fs) { pushQuad(pos, nrm, idx, f.slice(0, 4), f[4]); for (let k = 0; k < 4; k++) col.push(c[0] / 255, c[1] / 255, c[2] / 255, em ? 1 : 0); }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), idx };
  }
  const VD = new Map(), VG = new Map();                    // voxel data / geometries by key
  function vdata(key, make) { let d = VD.get(key); if (!d) { d = make(); VD.set(key, d); } return d; }
  function vgeom(key, make) { let g = VG.get(key); if (!g) { g = toGeom(vdata(key, make)); VG.set(key, g); } return g; }
  const HS = K.HS;
  function charKey(shape, fr) {
    if (!K.SHAPE[shape]) shape = 'suit';
    return ['c|' + shape + '|' + fr + (shape.startsWith('hero') ? K.heroSig : ''), () => { const B = K.BOX[shape] || K.BOX.civ; return voxData(K.scaled(K.SHAPE[shape](fr), HS), B[0] * HS, B[1] * HS, B[2] * HS, 2.6); }];
  }
  const charGeom = (shape, fr) => { const [k, m] = charKey(shape, fr); return vgeom(k, m); };
  // ---------------------------------------------------------------- people as jointed figures
  // The 2D build's people are chibi stacks (a head half their height, two walk frames). Here the same recipe (render.js
  // person(): legs, shoes, body, sleeves, skin, head, whatever they carry) is rebuilt as a figure with longer legs, a smaller
  // head and real joints: legs swing from the hips, arms from the shoulders, the head turns on the neck, and the hero's
  // weapon is in the hand. Each part is its own small voxel mesh, finer than the world's. Anything that is not a person
  // (drones, rats, the Board's table...) keeps its old model.
  const RIG = new Map(), RVR = 4.2, N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let NORIG = false; R.dbgNoRig = v => { NORIG = !!v; };   // test pages only: the old models, to compare
  function rigOf(shape) {
    if (NORIG) return null;
    const key = shape.startsWith('hero') ? shape + K.heroSig : shape;
    let r = RIG.get(key);
    if (r === undefined) {
      let fn = null; try { fn = K.SHAPE[shape] ? K.SHAPE[shape](0) : null; } catch (e) { fn = null; }
      try { r = fn && fn.P ? buildRig(key, fn) : null; } catch (e) { console.warn('rig', shape, e); r = null; }
      RIG.set(key, r);
    }
    return r;
  }
  function buildRig(key, fn) {
    const o = fn.P, k = (fn.k || 1) * HS, cm = fn.cm || null, h = o.h || 7, bw = o.bw || 1.15, liz = !!o.lizard;
    const LEG = h * 0.4, TOR = h * 0.35, NECK = LEG + TOR, HK2 = liz ? 1.2 : 1.12, HC = NECK + 0.98 * HK2, HIPX = bw * 0.5;
    const AX = bw + 0.3, SHZ = NECK - 0.36, ARM = h * 0.4, EL = ARM * 0.48, KN = LEG * 0.5, FIST = 0.3, OLDHC = h * 0.74 + 1.22 * K.HEADK * 0.8, HSC = K.HEADK / HK2;
    const col = c => !c ? null : cm ? cm(c) : c, shoe = o.shoe || [30, 26, 24], legs = o.legs || [60, 60, 70], arm = o.arm || o.body || legs, skin = o.skin || [236, 196, 160];
    // what they carry or wear on top (o.extra): sampled once on a coarse grid and split into blobs; each blob goes with
    // the part it belongs to (a bag with the hand that holds it, a tail or wings with the body, a halo with the head)
    const XR = 4, XO = 4.5;
    let B = null;
    const which = (x, y, z) => z > h * 0.78 ? 'head' : (Math.abs(x) > bw + 0.05 && z < h * 0.66 && y < 0.45) ? (x > 0 ? 'armR' : 'armL') : 'torso';
    if (o.extra && !o.hero) {
      const nx = Math.round(2 * XO * XR), ny = nx, nz = Math.ceil(h * 1.45 * XR), grid = new Int32Array(nx * ny * nz).fill(-1), cells = [];
      for (let iz = 0; iz < nz; iz++) for (let iy = 0; iy < ny; iy++) for (let ix = 0; ix < nx; ix++) {
        let c = null; try { c = o.extra((ix + 0.5) / XR - XO, (iy + 0.5) / XR - XO, (iz + 0.5) / XR, false); } catch (e) { c = null; }
        if (c) { const i = ix + nx * (iy + ny * iz); grid[i] = -2; cells.push(i); }
      }
      const part = [], box = {}, held = [[], []];
      for (const s0 of cells) {
        if (grid[s0] !== -2) continue;
        const nb = part.length, st = [s0]; grid[s0] = nb; let sx = 0, sy = 0, sz = 0, n = 0, nL = [0, 0, 0, 1e9], nR = [0, 0, 0, 1e9]; const bb = [9, 9, 99, -9, -9, -99];
        while (st.length) {
          const q = st.pop(), ix = q % nx, iy = ((q / nx) | 0) % ny, iz = (q / (nx * ny)) | 0, x = (ix + 0.5) / XR - XO, y = (iy + 0.5) / XR - XO, z = (iz + 0.5) / XR;
          const dR = (x - AX) ** 2 + y * y + (z - h * 0.47) ** 2, dL = (x + AX) ** 2 + y * y + (z - h * 0.47) ** 2;
          if (dR < nR[3]) nR = [x, y, z, dR]; if (dL < nL[3]) nL = [x, y, z, dL];
          sx += x; sy += y; sz += z; n++; bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.min(bb[2], z); bb[3] = Math.max(bb[3], x); bb[4] = Math.max(bb[4], y); bb[5] = Math.max(bb[5], z);
          for (const d of N6) { const jx = ix + d[0], jy = iy + d[1], jz = iz + d[2]; if (jx < 0 || jy < 0 || jz < 0 || jx >= nx || jy >= ny || jz >= nz) continue; const j = jx + nx * (jy + ny * jz); if (grid[j] === -2) { grid[j] = nb; st.push(j); } }
        }
        const pn = which(sx / n, sy / n, sz / n); part.push(pn);
        if (pn === 'armL' || pn === 'armR') { const s = pn === 'armR' ? 1 : -1, nn = s > 0 ? nR : nL; held[s > 0 ? 1 : 0].push({ id: nb, d: [nn[0] - s * AX, nn[1], nn[2] - h * 0.44 - FIST], bb: bb.slice() }); continue; }
        const u = box[pn] || (box[pn] = [9, 9, 99, -9, -9, -99]); for (let i = 0; i < 3; i++) { u[i] = Math.min(u[i], bb[i] - 0.4); u[i + 3] = Math.max(u[i + 3], bb[i + 3] + 0.4); }
      }
      B = { grid, nx, ny, nz, part, box, held };
    }
    const extraIn = (pn, x, y, z) => {
      const ix = Math.floor((x + XO) * XR), iy = Math.floor((y + XO) * XR), iz = Math.floor(z * XR);
      if (ix < 0 || iy < 0 || iz < 0 || ix >= B.nx || iy >= B.ny || iz >= B.nz) return null;
      const b = B.grid[ix + B.nx * (iy + B.ny * iz)];
      if ((b >= 0 ? B.part[b] : which(x, y, z)) !== pn) return null;
      let c = null; try { c = o.extra(x, y, z, false); } catch (e) { c = null; }
      return col(c);
    };
    // the parts, in the person's own units, each about its joint (z up, the face toward -y)
    const legF = (x, y, z) => {
      const zb = z + LEG;                                  // height above the ground
      if (zb < 0 || z > 0.12) return null;
      if (zb < 0.6) return (Math.abs(x) < 0.48 && y > -0.86 && y < 0.5 && (zb < 0.44 || y > -0.5)) ? col(zb < 0.13 ? K.tint(shoe, 0.62) : shoe) : null;
      return (Math.abs(x) < 0.4 + 0.07 * zb / LEG && Math.abs(y) < 0.44 + 0.04 * zb / LEG) ? col(legs) : null;
    };
    const hood = o.hero ? arm : null, STRAP = [64, 44, 30], BAG = [112, 78, 46];
    const heroBits = (x, y, z) => {
      if (Math.hypot(x / 1.05, (y - 0.72) / 0.5, (z - TOR + 0.02) / 0.5) < 1) return col(K.tint(hood, 0.78));                      // the hood, down
      const sz = TOR - 0.3 - (x + bw) / (2 * bw) * (TOR - 0.55);                                                             // the strap, left shoulder to right hip
      if (Math.abs(z - sz) < 0.17 && Math.abs(Math.abs(y) - 0.84) < 0.07 && Math.abs(x) < bw) return col(STRAP);
      if (x > 0.15 && x < bw + 0.05 && y > 0.78 && y < 1.32 && z > -0.2 && z < 0.95) {                                        // the satchel
        if (z > 0.62 && y > 1.0 && y < 1.2 && x > 0.4 && x < 0.95 && z < 0.95) return col([232, 228, 214]);                   // papers, sticking out
        return col(z > 0.55 ? K.tint(BAG, 0.82) : (Math.abs(x - 0.7) < 0.1 && z > 0.3 ? [200, 170, 90] : BAG));
      }
      return null;
    };
    const torsoF = (x, y, z) => {
      if (hood) { const c = heroBits(x, y, z); if (c) return c; }
      if (z >= -0.24 && z < TOR) {
        const w = bw * (0.86 + 0.14 * Math.min(1, Math.max(0, z) / TOR * 1.6)) - Math.max(0, z - (TOR - 0.36)) * 1.1, d = 0.8 - Math.max(0, z - (TOR - 0.22)) * 1.3;
        if (Math.abs(x) < w && Math.abs(y) < d) { const zo = h * 0.38 + clamp(z / TOR, 0, 0.999) * h * 0.36; return col(o.bodyFn ? o.bodyFn(x, y, zo) : o.body); }
      }
      if (B && B.box.torso) { const zo = z < 0 ? (LEG + z) / LEG * h * 0.38 : z <= TOR ? h * 0.38 + z / TOR * h * 0.36 : h * 0.74 + (z - TOR); return extraIn('torso', x, y, zo); }
      return null;
    };
    const headF = (x, y, z) => {
      const hx = x / HK2, hy = y / HK2, hz = z / HK2;
      if (o.head) { const c = o.head(hx, hy, h * 0.86 + hz); if (c) return col(c); }
      else if (Math.hypot(hx, hy, hz * 1.05) < (o.headR || 1.2)) return col(skin);
      if (B && B.box.head) return extraIn('head', x * HSC, y * HSC, OLDHC + z * HSC);
      return null;
    };
    const armOwn = (x, y, z) => {                         // z from the shoulder
      const zb = z + ARM;                                  // from the bottom of the hand
      if (zb < 0 || z >= 0.4) return null;
      if (zb < 0.62) return (Math.abs(x) < 0.33 && Math.abs(y) < 0.34 && (zb > 0.1 || (Math.abs(x) < 0.25 && Math.abs(y) < 0.26))) ? col(skin) : null;
      return (Math.abs(x) < 0.3 && Math.abs(y) < 0.31 && (z < 0 || Math.hypot(x * 0.8, y * 0.8, z) < 0.36)) ? col(arm) : null;
    };
    const blobAt = (x, y, z, id) => {                      // that blob, here or a cell away (thin things fall between the coarse samples)
      const ix = Math.floor((x + XO) * XR), iy = Math.floor((y + XO) * XR), iz = Math.floor(z * XR);
      for (const d of [[0, 0, 0], ...N6]) { const jx = ix + d[0], jy = iy + d[1], jz = iz + d[2]; if (jx >= 0 && jy >= 0 && jz >= 0 && jx < B.nx && jy < B.ny && jz < B.nz && B.grid[jx + B.nx * (jy + B.ny * jz)] === id) return true; }
      return false;
    };
    const heldIn = (s, x, y, zb) => {                      // things held in that hand (zb from the bottom of the hand)
      const L = B && B.held[s > 0 ? 1 : 0]; if (!L || !L.length) return null;
      for (const hb of L) {
        const ox = x + s * AX + hb.d[0], oy = y + hb.d[1], oz = h * 0.44 + zb + hb.d[2];
        if (!blobAt(ox, oy, oz, hb.id)) continue;
        let c = null; try { c = o.extra(ox, oy, oz, false); } catch (e) { c = null; }
        if (c) return col(c);
      }
      return null;
    };
    const upperF = (x, y, z) => z < -EL - 0.14 ? null : armOwn(x, y, z);
    const foreF = s => (x, y, z) => { const za = z - EL; if (za < -EL + 0.14) { const c = armOwn(x, y, za); if (c) return c; } return heldIn(s, x, y, za + ARM); };   // z from the elbow
    const thighF = (x, y, z) => z < -KN - 0.14 ? null : legF(x, y, z);
    const shinF = (x, y, z) => { const za = z - KN; return za > -KN + 0.14 ? null : legF(x, y, za); };   // z from the knee
    // the hero's weapon, its grip in the fist (z from the fist down the weapon)
    const hx = s2 => [parseInt(s2.slice(1, 3), 16), parseInt(s2.slice(3, 5), 16), parseInt(s2.slice(5, 7), 16)];
    const WL = fn.W ? (K.WLOOK[fn.wid] || K.WLOOK.bat) : null, WLEN = { bat: 3.0, paper: 2.6, club: 3.1, umbrella: 3.6, whip: 1.3, foilsword: 3.5, trowel: 2.3, bronze: 3.0 }[fn.wid] || 3;
    const weaponF = (x, y, z) => {
      const d = -z, r = Math.hypot(x, y), cc = hx(WL.c), gc = hx(WL.grip), hc = WL.head ? hx(WL.head) : cc, L = WLEN;
      if (d < -0.4 || d > L) return null;
      if (d < 0.66) return r < (d < -0.24 ? 0.24 : 0.17) ? col(gc) : null;     // the grip, a knob over the fist
      const t = (d - 0.66) / (L - 0.66);
      switch (fn.wid) {
        case 'paper': return r < 0.3 ? col(Math.floor(d * 2.4) % 3 === 0 ? hx(WL.stripe || '#7a7a8a') : cc) : null;
        case 'club': return (t > 0.84 ? r < 0.3 : r < 0.15) ? col(t > 0.84 ? hc : cc) : null;
        case 'umbrella': return (r < 0.09 || (t > 0.1 && t < 0.94 && r < 0.36 * Math.sin((t - 0.1) / 0.84 * Math.PI) + 0.1)) ? col(t > 0.94 ? [210, 214, 226] : cc) : null;
        case 'whip': return r < 0.16 ? col(t > 0.85 ? hc : cc) : null;
        case 'foilsword': if (t < 0.07) return (r < 0.44) ? col([176, 180, 192]) : null; return (Math.abs(x) < 0.11 && Math.abs(y) < 0.2 * (1 - t * 0.5)) ? col(cc) : null;
        case 'trowel': if (t < 0.12) return r < 0.12 ? col([150, 150, 160]) : null; return (Math.abs(y) < 0.11 && Math.abs(x) < 0.58 * (1 - (t - 0.12) / 0.88) + 0.1) ? col(hc) : null;
        case 'bronze': if (t < 0.07) return (Math.abs(x) < 0.55 && Math.abs(y) < 0.16) ? col([120, 76, 36]) : null; return (Math.abs(y) < 0.11 && Math.abs(x) < 0.26 * (1 - t * 0.6) + 0.06) ? col(cc) : null;
        default: return r < 0.17 + 0.17 * Math.min(1, t * 1.4) ? col(cc) : null;       // a bat
      }
    };
    // sampling boxes: the part itself, grown to take in its blobs
    const grow = (pn, hw, hh, z0, z1, map) => {
      const u = B && B.box[pn]; if (!u) return [hw, hh, z0, z1];
      const a = map(u[0], u[1], u[2]), b = map(u[3], u[4], u[5]);
      return [Math.max(hw, Math.abs(a[0]), Math.abs(b[0])), Math.max(hh, Math.abs(a[1]), Math.abs(b[1])), Math.min(z0, a[2], b[2]), Math.max(z1, a[2], b[2])];
    };
    const foreBox = s => {
      let hw = 0.42, hh = 0.42, z0 = -(ARM - EL) - 0.05;
      for (const hb of (B && B.held[s > 0 ? 1 : 0]) || []) {
        const b = hb.bb, xs = [b[0] - hb.d[0] - s * AX, b[3] - hb.d[0] - s * AX], ys = [b[1] - hb.d[1], b[4] - hb.d[1]], zs = [b[2] - hb.d[2] - h * 0.44 - ARM + EL, b[5] - hb.d[2] - h * 0.44 - ARM + EL];
        hw = Math.max(hw, Math.abs(xs[0]) + 0.4, Math.abs(xs[1]) + 0.4); hh = Math.max(hh, Math.abs(ys[0]) + 0.4, Math.abs(ys[1]) + 0.4); z0 = Math.min(z0, zs[0] - 0.4);
      }
      return [hw, hh, z0, 0.16];
    };
    const zInv = zo => zo < h * 0.38 ? zo / (h * 0.38) * LEG - LEG : zo <= h * 0.74 ? (zo - h * 0.38) / (h * 0.36) * TOR : TOR + zo - h * 0.74;
    const part = (f, [hw, hh, z0, z1]) => ({ d: voxData((x, y, z) => f(x / k, y / k, z / k + z0), hw * k, hh * k, (z1 - z0) * k, RVR), z0: z0 * k });
    const R = { k, LEG: LEG * k, HIPX: HIPX * k, AX: AX * k, SHZ: (SHZ - LEG) * k, HC: (HC - LEG) * k, ARM: ARM * k, EL: EL * k, KN: KN * k, grip: (ARM - EL - FIST) * k, liz,
      wp: !!fn.W, wlen: WLEN * k, carry: !fn.W ? null : ({ whip: 'hang', foilsword: 'lo', trowel: 'lo', bronze: 'lo' }[fn.wid] || 'sh'),
      holdL: !!(B && B.held[0].length), holdR: !!(B && B.held[1].length) };
    const thigh = part(thighF, [0.62, 0.62, -KN - 0.14, 0.14]), shin = part(shinF, [0.62, 0.95, -(LEG - KN) - 0.02, 0.14]), upper = part(upperF, [0.42, 0.42, -EL - 0.14, 0.42]);
    // bones: 0 torso, 1 head, 2-3 upper arms, 4-5 thighs, 6 weapon, 7-8 forearms, 9-10 shins
    const parts = [
      part(torsoF, grow('torso', bw + 0.1, hood ? 1.4 : 0.9, -0.26, TOR + (hood ? 0.5 : 0), (x, y, z) => [x, y, zInv(z)])),
      part(headF, grow('head', 2.3 * HK2, 2.4 * HK2, -1.7 * HK2, 3.3 * HK2, (x, y, z) => [x / HSC, y / HSC, (z - OLDHC) / HSC])),
      upper, upper, thigh, thigh,
      fn.W ? part(weaponF, [0.7, 0.7, -WLEN - 0.02, 0.42]) : null,
      part(foreF(-1), foreBox(-1)), part(foreF(1), foreBox(1)), shin, shin];
    // one mesh: every part in its resting place, each vertex tagged with its joint (bone); the shader poses them
    const J = rigJoints(R, {}, BONES.map(() => new THREE.Matrix4()));
    R.restInv = J.map(m => new THREE.Matrix4().copy(m).invert());
    const pos = [], nrm = [], cl = [], bone = [], idx = [], v = new THREE.Vector3(), M = new THREE.Matrix4(), N = new THREE.Matrix3();
    let top = 0;
    parts.forEach((pt, i) => {
      if (!pt) return;
      const d = pt.d, b0 = pos.length / 3; M.copy(J[i]).multiply(MQ.makeTranslation(0, pt.z0, 0)); N.setFromMatrix4(M);
      for (let q = 0; q < d.pos.length; q += 3) {
        v.set(d.pos[q], d.pos[q + 1], d.pos[q + 2]).applyMatrix4(M); pos.push(v.x, v.y, v.z); if (i === 1) top = Math.max(top, v.y);
        v.set(d.nrm[q], d.nrm[q + 1], d.nrm[q + 2]).applyMatrix3(N); nrm.push(v.x, v.y, v.z); bone.push(i);
      }
      for (let q = 0; q < d.col.length; q++) cl.push(d.col[q]);
      for (let q = 0; q < d.idx.length; q++) idx.push(d.idx[q] + b0);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
    g.setAttribute('col', new THREE.BufferAttribute(new Float32Array(cl), 4));
    g.setAttribute('bone', new THREE.BufferAttribute(new Float32Array(bone), 1));
    g.setIndex(pos.length / 3 > 65000 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
    g.computeBoundingSphere(); g.boundingSphere.radius *= 1.4;                       // arms and weapons reach out of the resting shape
    R.geo = g; R.top = top; R.eye = R.LEG + R.HC + 0.25 * k;
    return R;
  }
  // the top of somebody's head (for the marks drawn over them)
  function charTop(shape) { const R = rigOf(shape); return R ? R.top : (K.BOX[shape] || [0, 0, 9])[2] * HS; }
  function charEye(shape) { const R = rigOf(shape); return R ? R.eye : 8.2 * HS * 1.05; }
  // who is out to get you: a red ring on the ground under them, and (close up) what they are called
  const rgpool = []; let rgN = 0, ringGeo = null, ringMat = null;
  function ringAt(x, y, z, r, k) {
    if (!ringGeo) { ringGeo = new THREE.RingGeometry(0.8, 1, 32); ringGeo.rotateX(-Math.PI / 2); ringMat = new THREE.MeshBasicMaterial({ color: 0xff3a2e, transparent: true, opacity: 0.5, depthWrite: false }); }
    let m = rgpool[rgN]; if (!m) { m = new THREE.Mesh(ringGeo, ringMat); m.renderOrder = 1; m.layers.set(1); scene.add(m); rgpool.push(m); }
    rgN++; m.visible = true; m.position.set(x, (z || 0) + 0.1, y); m.scale.setScalar(r * (k || 1));
  }
  const hostile = (g, f) => f.alive && f.ai !== 'relay' && f.ai !== 'phantom' && !f.disguised && !Gm().calmNow(g, f);
  function foeName(g, f) {
    if (f.boss || !hostile(g, f)) return null;
    return f.F.mask && !f.masked ? (f.F.underName || 'REPTILIAN') : (f.name || f.F.name || null);
  }
  // where a model stands and which way it faces: (x, y) at height z, facing a (game angle); opts: roll, lie, flip
  function rootMatrix(m, x, y, z, a, o) {
    m.makeRotationY(a == null ? 0 : -(a + Math.PI / 2));
    if (o && (o.roll || o.lie)) { const pv = o.lie ? 1 : o.pv || 4; M4.makeTranslation(0, pv, 0); M5.makeRotationX(o.lie ? -Math.PI / 2 : o.roll); M4.multiply(M5); M5.makeTranslation(0, -pv, 0); M4.multiply(M5); m.multiply(M4); }   // a roll tumbles round the middle; lying down is on the floor
    if (o && o.flip) { M4.makeScale(-1, 1, 1); m.multiply(M4); }
    M4.makeTranslation(x, z, y); m.premultiply(M4);
  }
  const MQ = new THREE.Matrix4(), MB = new THREE.Matrix4(), MA = new THREE.Matrix4();
  const mT = (m, x, y, z) => m.multiply(MQ.makeTranslation(x, y, z));
  const mX = (m, a) => a ? m.multiply(MQ.makeRotationX(a)) : m, mY = (m, a) => a ? m.multiply(MQ.makeRotationY(a)) : m, mZ = (m, a) => a ? m.multiply(MQ.makeRotationZ(a)) : m;
  const rpool = []; let rpoolN = 0;
  const CHIN = 0.36;                                       // chin up: the camera is high, faces should still show
  R.dbgInfo = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, rigs: rpoolN, solo: poolN });   // test pages only
  R.dbgRigs = () => rpool.slice(0, rpoolN).map(m => [Math.round(m.matrix.elements[12]), Math.round(m.matrix.elements[14])]);   // test pages only
  // the joints of a pose Q (angles in radians; bob lifts the hips): see the bone list in buildRig. Elbows and knees bend
  // one way: an elbow brings the hand forward, a knee takes the foot back
  const BONES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], JM = BONES.map(() => new THREE.Matrix4());
  function rigJoints(R, Q, out) {
    out = out || JM;
    const hip = R.LEG + (Q.bob || 0), t = out[0].identity(); mX(mY(mT(t, 0, hip, 0), Q.twist || 0), Q.lean || 0);
    mX(mZ(mY(mT(out[1].copy(t), 0, R.HC, 0), Q.turn || 0), Q.tilt || 0), CHIN + (Q.nod || 0) - (Q.lean || 0) * 0.6);
    mZ(mX(mY(mT(out[2].copy(t), -R.AX, R.SHZ, 0), Q.armLY || 0), Q.armL || 0), Q.abL || 0);
    mZ(mX(mY(mT(out[3].copy(t), R.AX, R.SHZ, 0), Q.armRY || 0), Q.armR || 0), Q.abR || 0);
    mX(mT(out[4].identity(), -R.HIPX, hip, 0), Q.legL || 0);
    mX(mT(out[5].identity(), R.HIPX, hip, 0), Q.legR || 0);
    mX(mT(out[7].copy(out[2]), 0, -R.EL, 0), Q.elbL || 0);
    mX(mT(out[8].copy(out[3]), 0, -R.EL, 0), Q.elbR || 0);
    mX(mT(out[9].copy(out[4]), 0, -R.KN, 0), -(Q.kneeL || 0));
    mX(mT(out[10].copy(out[5]), 0, -R.KN, 0), -(Q.kneeR || 0));
    mX(mT(out[6].copy(out[7]), 0, -R.grip, 0), Q.wTilt || 0);   // the hero is left-handed: the game's swing runs left to right, a forehand that way
    return out;
  }
  const VS_RIG = `
    attribute vec4 col; attribute float bone; uniform mat4 uB[11]; varying vec4 vC; varying vec3 vN; varying vec3 vW; varying float vDist; varying float vOH;
    void main() { vC = col; vOH = 0.0; mat4 B = uB[int(bone + 0.5)]; vN = mat3(modelMatrix) * (mat3(B) * normal); vec4 w = modelMatrix * (B * vec4(position, 1.0)); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
  function rigMat() { return new THREE.ShaderMaterial({ uniforms: Object.assign({ uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uAlpha: { value: 1 }, uB: { value: BONES.map(() => new THREE.Matrix4()) } }, U), vertexShader: VS_RIG, fragmentShader: FS_VOX }); }
  const Q = {}, MS = new THREE.Matrix4(), ease = u => u * u * (3 - 2 * u);
  // pose P: walk (distance walked), mv (0 still, 1 walking, 1.5 running), act ('up' arms raised, 'reach' lunging, 'swing'
  // (u: how far through, ang: its heading from the body's, reach), 'charge', 'tuck' (tk: how curled)), hurt, daze, look
  // (head turn), seed, paddle
  function putRig(R, x, y, z, a, P, o) {
    let m = rpool[rpoolN];
    if (!m) { m = new THREE.Mesh(R.geo, rigMat()); m.matrixAutoUpdate = false; scene.add(m); rpool.push(m); }
    rpoolN++; m.visible = true; m.geometry = R.geo;
    rootMatrix(m.matrix, x, y, z, a, o); m.matrixWorldNeedsUpdate = true;
    const u = m.material.uniforms, tn = o && o.tint;
    if (tn) u.uTint.value.set(tn[0], tn[1], tn[2], tn[3]); else u.uTint.value.w = 0;
    u.uAlpha.value = o && o.alpha != null ? o.alpha : 1;
    for (const k2 in Q) Q[k2] = 0;
    const t = performance.now() / 1000, mv = P.mv || 0, mv1 = Math.min(1, mv), rf = clamp((mv - 0.95) / 0.45, 0, 1);   // rf: how much of a run it is
    const ph = (P.walk || 0) / (R.k * (6.3 + 3.4 * rf)) * TAU, s = Math.sin(ph), c = Math.cos(ph);
    const aL = (0.55 + 0.33 * rf) * mv1, aA = (0.45 + 0.3 * rf) * mv1, kn = (0.45 + 0.95 * rf) * mv1;
    Q.legL = s * aL; Q.legR = -s * aL; Q.kneeL = 0.04 + kn * Math.max(0, c); Q.kneeR = 0.04 + kn * Math.max(0, -c);   // the knee folds as the leg comes through
    Q.armL = -s * aA; Q.armR = s * aA; Q.elbL = Q.elbR = 0.12 + (0.08 + 1.2 * rf) * mv1;                            // runners pump bent arms
    Q.abL = -0.07; Q.abR = 0.07; Q.lean = -(0.06 + 0.2 * rf) * mv1; Q.twist = s * (0.1 + 0.06 * rf) * mv1;
    Q.bob = ((Math.abs(c) - 0.4) * 0.2 * (1 - rf) + (Math.abs(s) - 0.5) * 0.36 * rf - 0.1 * rf) * R.k * mv1;
    Q.turn = P.look || 0; Q.wTilt = 0;
    if (mv < 0.05) { const br = Math.sin(t * 2.1 + (P.seed || 0)); Q.abL -= br * 0.035; Q.abR += br * 0.035; Q.bob = br * 0.035 * R.k; }
    if (R.holdL) { Q.armL *= 0.3; Q.elbL = Math.min(Q.elbL, 0.2); }                                                   // holding something: steady
    if (R.holdR) { Q.armR *= 0.3; Q.elbR = Math.min(Q.elbR, 0.2); }
    if (R.carry && !P.act) {                                                                                       // the hero's weapon, carried
      const sw = -s * 0.07 * mv1;
      if (R.carry === 'hang') { Q.armL = 0.12 + sw; Q.abL = -0.12; Q.elbL = 0.25; Q.wTilt = 0.15; }               // a whip: coiled at the side
      else { Q.armL = 0.2 + sw; Q.abL = -0.26; Q.elbL = 0.75; Q.wTilt = R.carry === 'lo' ? 0.45 : 0.2; }         // low and out from the body, ready
    }
    if (P.paddle) { Q.armL = 1.4 + Math.sin(t * 5) * 0.6; Q.armR = 1.4 + Math.sin(t * 5 + 3) * 0.6; Q.elbL = Q.elbR = 0.6; Q.abL = -0.5; Q.abR = 0.5; Q.legL = Math.sin(t * 7) * 0.3; Q.legR = -Q.legL; Q.kneeL = Q.kneeR = 0.3; }
    let ws = 1;
    if (P.act === 'up') { Q.armL = Q.armR = 2.7; Q.elbL = Q.elbR = 0.45; Q.abL = -0.28; Q.abR = 0.28; Q.lean = 0.12; Q.armRY = 0; }
    else if (P.act === 'reach') { Q.armL = Q.armR = 1.45; Q.elbL = Q.elbR = 0.1; Q.abL = -0.1; Q.abR = 0.1; Q.lean = -0.3; Q.legL = 0.5; Q.legR = -0.45; Q.kneeL = 0.35; Q.kneeR = 0.1; Q.armRY = 0; }
    else if (P.act === 'swing') {                         // the whole arm: cocked, thrown out straight along the swing, then let go
      const su = P.u || 0, ext = ease(clamp(su / 0.32, 0, 1)), fol = clamp((su - 0.72) / 0.28, 0, 1);
      Q.twist = clamp((P.ang || 0) * 0.45, -0.6, 0.6); Q.lean = -0.12;
      Q.armL = Math.PI / 2 - 0.1 - fol * 0.5; Q.armLY = (P.ang || 0) - Q.twist; Q.abL = 0; Q.elbL = 1.35 * (1 - ext) + fol * 0.45; Q.wTilt = 0.25 * (1 - ext);
      Q.armR = 0.55; Q.elbR = 0.9; Q.abR = 0.15; Q.legR = 0.3; Q.legL = -0.25; Q.kneeR = 0.25; Q.kneeL = 0.15;
      ws = clamp(((P.reach || 0) - R.ARM) / R.wlen, 1, 1.6) * (0.85 + 0.15 * ext);
    }
    else if (P.act === 'charge') { Q.armL = 2.65; Q.abL = -0.25; Q.armLY = 0; Q.elbL = 0.9; Q.wTilt = 0.35; Q.armR = 0.6; Q.elbR = 0.8; Q.lean = 0.12; Q.legR = 0.25; Q.legL = -0.2; Q.kneeL = Q.kneeR = 0.2; }
    if (P.tk) {                                            // a dash: curled into a ball, rolling
      const k2 = P.tk;
      Q.legL = Q.legR = 1.9 * k2; Q.kneeL = Q.kneeR = 2.3 * k2; Q.armL = Q.armR = 1.25 * k2; Q.elbL = Q.elbR = 1.5 * k2; Q.abL = -0.15; Q.abR = 0.15; Q.armRY = 0;
      Q.lean = -0.7 * k2; Q.nod = -0.5 * k2; Q.bob = -R.LEG * 0.52 * k2; Q.twist = 0; Q.wTilt = 0.4 * k2;
    }
    if (P.hurt) { Q.lean += 0.32 * P.hurt; Q.abL -= 0.45 * P.hurt; Q.abR += 0.45 * P.hurt; Q.turn *= 0.3; }
    if (P.daze) { Q.tilt = Math.sin(t * 9) * 0.24; Q.twist += Math.sin(t * 4.5) * 0.14; }
    const J = rigJoints(R, Q), B = u.uB.value;
    for (let i = 0; i < 11; i++) B[i].multiplyMatrices(J[i], R.restInv[i]);
    if (ws !== 1) B[6].multiplyMatrices(J[6], MS.makeScale(1, ws, 1)).multiply(R.restInv[6]);   // the swing stretches the weapon out to its reach
    return m;
  }
  // somebody, drawn as a jointed figure when there is a rig for them and as the old model when not (fr: the old frame)
  function putChar(shape, x, y, z, a, P, o) {
    const R = rigOf(shape);
    if (R) return putRig(R, x, y, z, a, P, o);
    const fr = P.fr != null ? P.fr : P.act === 'up' || P.act === 'reach' ? 3 : (P.mv || 0) > 0.05 ? 1 + (Math.floor((P.walk || 0) / 3.2) % 2) : 0;
    return put(charGeom(shape, fr), x, y, z, a, o);
  }
  function propSize(kind) {
    const pr = kind === 'guardian' ? { w: 7.4, h: 7.4 } : D.props[kind] || { w: 4, h: 4 }, rr = K.PROP_R[kind];
    return [rr ? rr[0] : pr.w / 2 + 1, rr ? rr[1] : (pr.h || 4) / 2 + 1, K.PROP_H[kind] || 6];
  }
  function propKey(kind, d) {
    if (kind === 'car' || kind === 'copcar') { const ci = (d && d.col) || 0; return ['p|' + kind + ci, () => voxData(kind === 'copcar' ? K.copShape : K.carShape(K.CAR_COLS[ci]), 9.4, 4.8, 6.6, 2)]; }
    if (kind === 'van') return ['p|van', () => voxData(K.vanShape, 12.4, 5.2, 7.6, 2)];
    return ['p|' + kind, () => {
      const [hw, hh, hz] = propSize(kind), big = Math.max(hw * 2, hh * 2, hz), tree = /^tree|^bush/.test(kind);
      const vr = tree ? 1.5 : big < 9 ? 2.6 : big < 18 ? 2 : big < 30 ? 1.5 : 1.1;
      return voxData(K.PROP[kind] || (() => null), hw, hh, hz, vr);
    }];
  }
  const propGeom = (kind, d) => { const [k, m] = propKey(kind, d); return vgeom(k, m); };

  // ---------------------------------------------------------------- the world: chunks of 16 x 16 tiles
  // ground + roofs (one texture: the 2D floor with every raised tile's top pasted on), the walls' faces (an atlas: fronts
  // cut from the 2D wall strips, sides and towers' ground storeys painted here), towers' floors (a shader), and the
  // props standing in it (one mesh, with fences, and in tunnels the beams and pipes)
  let gen = 0, chunks = new Map(), chunkKey = '', G = null, VT = null, VTmap = null, hmaxVis = 20, UNDERBOX = [], GLASS = false;
  const WALLS = K.WALLS;
  function E_(g) { const E = g.mc.elev; return E && E.any ? E : null; }
  function rampAt(g, tx, ty) { const E = E_(g); if (!E || tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return null; const k = E.ramp[ty * g.w + tx]; return k >= 0 ? E.ramps[k] : null; }
  function walkRoof(g, i) { const E = E_(g); return !!(E && E.zhi[i] === E.zhi[i] && !E.deckCh[i]); }
  // how tall a wall tile is drawn. The map's own heights ('ht') count even on a map with no raised streets (the 2D build
  // only reads them where something is raised, so the Grid's towers came out one storey tall there)
  function visTop(g, tx, ty) {
    const i = ty * g.w + tx, ch = g.grid[i], E = g.mc.elev, ht = E && E.ht ? E.ht[i] : 0;
    if (ch === 'T' && !ht) { const z0 = E && E.any ? E.zb[i] : 0; return z0 + (K.wallHeight(g, tx, ty) - z0) * (0.8 + K.hash2(tx >> 1, ty >> 1, 83) * 0.45) + K.hash2(tx, ty, 84) * 2.5; }   // a forest is not a flat lid
    const hz = ht && (ch === 'B' || ch === 'D') ? (E.any ? E.zb[i] : 0) + ht : K.wallHeight(g, tx, ty);
    if ((ch === 'B' || ch === 'D') && hz >= TALL && !walkRoof(g, i)) return g.mc.M.lowrise ? hz + 2 * STOREY : (E.any ? E.zb[i] : 0) + GROUND + floorsOf(hz) * STOREY;
    return hz + extraAt(g, tx, ty);
  }
  // a tall building on a lowrise map (a clock tower, a minster, a control tower): drawn like a tower (a painted ground storey
  // with its doors and sign, floors above), but masonry floors at its own height, two storeys up, not a glass skyscraper
  function lowTallAt(g, tx, ty) {
    const i = ty * g.w + tx, ch = g.grid[i], M = g.mc.M;
    if ((ch !== 'B' && ch !== 'D') || !M.lowrise || walkRoof(g, i)) return false;
    const E = g.mc.elev, ht = E && E.ht ? E.ht[i] : 0, hz = ht ? (E.any ? E.zb[i] : 0) + ht : K.wallHeight(g, tx, ty);
    return hz >= TALL;
  }
  // storeys added on top of an ordinary building outdoors (drawn only: the game's own heights don't change, so nothing you
  // can stand on moves). Not roofs you can walk on, not the towers (those are skyscrapers already, except on a map marked
  // lowrise, where a tall building is a tall building), not walls indoors or underground. A street: three more storeys;
  // the country and the coast: two; a house or a hut: one.
  function extraAt(g, tx, ty) {
    const i = ty * g.w + tx, ch = g.grid[i], M = g.mc.M;
    if ((ch !== 'B' && ch !== 'D') || !M.outdoor || M.plain || isUnder(g) || walkRoof(g, i)) return 0;
    const E = g.mc.elev, ht = E && E.ht ? E.ht[i] : 0, base = E && E.any ? E.zb[i] : 0, hz = ht ? base + ht : K.wallHeight(g, tx, ty);
    if (hz >= TALL) return 0;
    return (hz - base <= 10 ? 1 : M.theme === 'street' ? 3 : 2) * STOREY;
  }
  const isTall = t => t.k === 'wall' && !t.extra && (t.lowTall || (t.top >= 24 && t.top > t.hz * 1.3));
  // what a tile looks like in 3D: its kind and its top
  function tinfo(g, tx, ty) {
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return { k: 'out', top: 999 };
    const i = ty * g.w + tx, ch = g.grid[i], E = E_(g), R0 = rampAt(g, tx, ty);
    if (R0 && R0.kind === 'ladder' && !WALLS[ch]) return { k: 'raised', top: Math.max(R0.z0, R0.z1), ladder: R0 };
    if (WALLS[ch]) {
      if (GLASS && (tx === 0 || ty === 0 || tx === g.w - 1 || ty === g.h - 1)) return { k: 'glass', top: 0, h: K.wallHeight(g, tx, ty) };
      if (ch === 'F' && g.mc.M.theme !== 'station') return { k: 'fence', top: E ? E.zb[i] : 0, h: K.wallHeight(g, tx, ty), ch };
      return { k: 'wall', top: VT && VTmap === g.mapId ? VT[i] : visTop(g, tx, ty), hz: K.wallHeight(g, tx, ty), ch, extra: extraAt(g, tx, ty), lowTall: lowTallAt(g, tx, ty) };
    }
    if (R0) return { k: 'ramp', R: R0, top: Math.max(R0.z0, R0.z1) };
    const zb = E ? E.zb[i] : 0;
    return { k: zb > 0.01 ? 'raised' : 'floor', top: zb, deck: E && E.deckCh[i] ? E.zhi[i] : null };
  }
  // the height of a tile's surface along one of its edges, for deciding which faces of a neighbour show
  function edgeZ(g, tx, ty, edge) {
    const t = tinfo(g, tx, ty);
    if (t.k === 'ramp') { const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T; return Gm().rampZ(t.R, edge === 'e' ? (tx + 1) * T - 0.01 : edge === 'w' ? tx * T : cx, edge === 'n' ? ty * T : edge === 's' ? (ty + 1) * T - 0.01 : cy); }
    return t.top;
  }
  function footprint() {
    const out = [1e9, 1e9, -1e9, -1e9], v = new THREE.Vector3();
    for (const [nx, ny] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      v.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
      const t = v.y < -0.05 ? Math.min(1400, (camZ - camera.position.y) / v.y) : 1400, x = camera.position.x + v.x * t, z = camera.position.z + v.z * t;
      out[0] = Math.min(out[0], x); out[1] = Math.min(out[1], z); out[2] = Math.max(out[2], x); out[3] = Math.max(out[3], z);
    }
    return out;
  }
  // the map (and the picture's scale): a new one clears everything. Night falling only repaints, chunk by chunk, in the background
  function chunkSig(g) { return g.mapId + '|' + K.S + '|' + (g === G); }
  let job = null, entryT = 0, nightWas = null; const PERF = { sync: 0, nsync: 0, refresh: 0, step: 0, finish: 0 };
  function updateChunks(g, dt) {
    const sig = chunkSig(g);
    if (sig !== chunkKey) { clearChunks(); chunkKey = sig; mapStats(g); job = null; entryT = 1.5; nightWas = Gm().isNight(g); }
    const night = Gm().isNight(g); if (night !== nightWas) { nightWas = night; gen++; }
    if (entryT > 0) entryT -= dt;
    const fp = footprint(), CW = CH * T, nC = Math.ceil(g.w / CH), nR = Math.ceil(g.h / CH);
    const north = Math.min(2.6 * CW, hmaxVis * 1.2);
    const cx0 = clamp(Math.floor((fp[0] - 8) / CW), 0, nC - 1), cx1 = clamp(Math.floor((fp[2] + 8) / CW), 0, nC - 1);
    const cy0 = clamp(Math.floor((fp[1] - north) / CW), 0, nR - 1), cy1 = clamp(Math.floor((fp[3] + 40) / CW), 0, nR - 1);
    const p = g.p, pcx = Math.floor(p.x / CW), pcy = Math.floor(p.y / CW), want = [], aheadX = p.x + Math.cos(p.face) * 90, aheadY = p.y + Math.sin(p.face) * 60;   // bake toward where you're going
    // what you can see, and one ring round it (baked ahead, kept hidden) so walking never waits for a chunk
    for (let cy = Math.max(0, cy0 - 1); cy <= Math.min(nR - 1, cy1 + 1); cy++) for (let cx = Math.max(0, cx0 - 1); cx <= Math.min(nC - 1, cx1 + 1); cx++) {
      const vis = cx >= cx0 && cx <= cx1 && cy >= cy0 && cy <= cy1;
      want.push([cx, cy, Math.hypot((cx + 0.5) * CW - aheadX, (cy + 0.5) * CW - aheadY) + (vis ? 0 : 1e5), vis]);
    }
    want.sort((a, b) => a[2] - b[2]);
    let next = null;
    for (const [cx, cy, , vis] of want) {
      const k = cx + ',' + cy; let c = chunks.get(k);
      if (!c && cx === pcx && cy === pcy) {                       // the ground under your feet can't wait: finish it now
        const t1 = performance.now();
        if (job && job.key === k) { let r; if (job.fin) { while (!(r = job.fin.next()).done); c = r.value; } else { while (!(r = job.it.next()).done); c = finishChunk(g, cx, cy, r.value); } c.gen = job.gen; job = null; }
        else c = buildChunk(g, cx, cy);
        chunks.set(k, c); PERF.sync = Math.max(PERF.sync, performance.now() - t1); PERF.nsync++;
      }
      else if ((!c || c.gen !== gen) && !next && !(job && job.key === k)) next = [cx, cy, k];
      if (c) { c.used = frameN; c.group.visible = vis; if (vis) { const t1 = performance.now(); refreshChunk(g, c); PERF.refresh = Math.max(PERF.refresh, performance.now() - t1); } }
    }
    for (const c of chunks.values()) if (c.used !== frameN) c.group.visible = false;
    // one chunk at a time is baked in the background, a few milliseconds a frame (more just after you arrive somewhere)
    if (job && (job.gen !== gen || !want.some(w => w[0] === job.cx && w[1] === job.cy))) job = null;
    if (!job && next) job = { cx: next[0], cy: next[1], key: next[2], gen, it: K.bakeSteps(g, next[0], next[1]) };
    if (job) {
      const late = want.some(w => w[3] && !chunks.has(w[0] + ',' + w[1]));     // something you can see is still missing: hurry
      const t0 = performance.now(), budget = entryT > 0 ? (COARSE ? 18 : 24) : late ? (COARSE ? 6 : 8) : (COARSE ? 2.5 : 4); let r;   // (a small slice of each frame: the ring round you is baked ahead, so there is no hurry)
      if (!job.fin) { do { const t1 = performance.now(); r = job.it.next(); PERF.step = Math.max(PERF.step, performance.now() - t1); } while (!r.done && performance.now() - t0 < budget); if (r.done) job.fin = finishSteps(g, job.cx, job.cy, r.value); }
      else { do { const t1 = performance.now(); r = job.fin.next(); PERF.finish = Math.max(PERF.finish, performance.now() - t1); } while (!r.done && performance.now() - t0 < budget);
        if (r.done) { const old = chunks.get(job.key), c = r.value; c.gen = job.gen; chunks.set(job.key, c); if (old) disposeChunk(old); c.used = frameN; c.group.visible = false; job = null; } }
    }
    const cap = want.length + 18;   // (keep what you just walked past: turning round should not bake it all again)
    if (chunks.size > cap) { const list = [...chunks.values()].filter(c => c.used !== frameN).sort((a, b) => a.used - b.used); while (chunks.size > cap && list.length) { const c = list.shift(); chunks.delete(c.cx + ',' + c.cy); disposeChunk(c); } }
  }
  // once per map: every wall's drawn height, the tallest, room lamps, and in tunnels the beams and pipes
  function mapStats(g) {
    VT = null; GLASS = !!towerLevels()[g.mapId]; const vt = new Float32Array(g.w * g.h); let m = 14;
    for (let ty = 0; ty < g.h; ty++) for (let tx = 0; tx < g.w; tx++) { const i = ty * g.w + tx; if (WALLS[g.grid[i]]) { vt[i] = visTop(g, tx, ty); m = Math.max(m, vt[i]); } }
    VT = vt; VTmap = g.mapId; hmaxVis = m; RL = null;
    UNDERBOX = isUnder(g) ? tunnelBoxes(g) : [];
  }
  function tunnelBoxes(g) {
    const H = g.mc.M.wallH || 10, out = [], open = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && !WALLS[g.grid[y * g.w + x]];
    const beam = [44, 40, 38], pipe = g.mc.M.theme === 'sewer' ? [82, 64, 48] : [62, 66, 74], flange = [40, 42, 48];
    // beams across the tunnel every few tiles: a ceiling you can feel
    for (let tx = 2; tx < g.w; tx += 6) for (let ty = 0; ty < g.h; ty++) { if (open(tx, ty) || !open(tx, ty + 1)) continue; let y = ty + 1; while (open(tx, y)) y++; if (y - ty - 1 <= 9) out.push([tx * T + 2.4, (ty + 1) * T - 2, H + 0.8, tx * T + 5.6, y * T + 2, H + 3.4, beam]); ty = y - 1; }
    for (let ty = 2; ty < g.h; ty += 6) for (let tx = 0; tx < g.w; tx++) { if (open(tx, ty) || !open(tx + 1, ty)) continue; let x = tx + 1; while (open(x, ty)) x++; if (x - tx - 1 <= 9) out.push([(tx + 1) * T - 2, ty * T + 2.4, H + 0.8, x * T + 2, ty * T + 5.6, H + 3.4, beam]); tx = x - 1; }
    // pipes along the walls, with a flange now and then
    for (let ty = 0; ty < g.h - 1; ty++) for (let tx = 0; tx < g.w; tx++) {
      if (open(tx, ty) || !open(tx, ty + 1)) continue;
      const y = (ty + 1) * T; out.push([tx * T, y + 0.2, H * 0.72, (tx + 1) * T, y + 1.6, H * 0.72 + 1.4, pipe]);
      if (g.mc.M.theme === 'sewer') out.push([tx * T, y + 0.2, H * 0.42, (tx + 1) * T, y + 1.1, H * 0.42 + 0.9, [70, 76, 60]]);
      if ((tx * 7 + ty * 3) % 5 === 0) out.push([tx * T + 3.4, y, H * 0.72 - 0.4, tx * T + 4.6, y + 2, H * 0.72 + 1.8, flange]);
    }
    return out;
  }
  function clearChunks() { for (const c of chunks.values()) disposeChunk(c); chunks.clear(); }
  function disposeChunk(c) {
    scene.remove(c.group);
    c.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== matPropsStatic && o.material !== matTower && o.material !== matWater && o.material !== matGlass) o.material.dispose(); });
    if (c.topsTex) c.topsTex.dispose(); if (c.atlasTex) c.atlasTex.dispose();
  }
  const mkTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.flipY = false; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };

  function buildChunk(g, cx, cy) { return finishChunk(g, cx, cy, K.bakeChunk(g, cx, cy)); }
  function finishChunk(g, cx, cy, c) { const it = finishSteps(g, cx, cy, c); let r; while (!(r = it.next()).done); return r.value; }
  function* finishSteps(g, cx, cy, c) {   // (in steps, like the bake: the frame it lands on does not stall)
    const TP = K.TP, S = K.S, ZK = K.ZK;
    const tx0 = c.tx0, ty0 = c.ty0, tx1 = c.tx1, ty1 = c.ty1, pw = c.pw, ph = c.ph, X0 = tx0 * T, Y0 = ty0 * T;
    const rowOf = {}; for (const r of c.rows) rowOf[r.ty] = r;
    // ---- tops: the floor, with each raised tile's top pasted where it lies
    const [tops, tctx] = K.mk(pw, ph); tctx.drawImage(c.fc, 0, 0);
    const info = [];
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const t = tinfo(g, tx, ty); info[(ty - ty0) * CH + (tx - tx0)] = t;
      const r = rowOf[ty], lx = (tx - tx0) * TP, ly = (ty - ty0) * TP;
      if (!r) continue;
      if (t.k === 'wall' || t.k === 'raised') { const zz = t.k === 'wall' ? t.hz : t.top, top0 = r.hm - Math.round(zz * S * ZK); tctx.drawImage(r.ct, lx, top0, TP, TP, lx, ly, TP, TP); }
      else if (t.k === 'ramp') paintStairs(g, tctx, tx, ty, t.R, lx, ly);
    }
    yield;
    // ---- faces: what shows, and where its picture comes from (a tower: its ground storey here, its floors in the shader)
    const faces = [], towers = [], gpos = [], gnrm = [], gidx = [], guv = [];
    const addFace = (o) => { o.pw = o.pw || TP; o.ph = Math.max(2, Math.round((o.z1 - o.z0) * S * ZK)); faces.push(o); return o; };
    const wallFace = (o) => {
      if (isTall(o.t)) { const zg = Math.min(o.z1, o.z0 + GROUND); addFace(Object.assign({}, o, { z1: zg, tallBase: true })); if (o.z1 > zg + 0.1) towers.push(Object.assign({}, o, { z0: zg, masonry: !!o.t.lowTall })); }
      else if (o.t.extra) {                                   // storeys added: its own front up to its old roof, then the new floors
        const zb = Math.max(o.z0, o.z1 - o.t.extra);
        if (zb > o.z0 + 0.1) addFace(Object.assign({}, o, { z1: zb, t: Object.assign({}, o.t, { top: zb }) }));
        if (o.z1 > zb + 0.1) towers.push(Object.assign({}, o, { z0: zb, masonry: g.mapId !== 'district' }));
      } else addFace(o);
    };
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const t = info[(ty - ty0) * CH + (tx - tx0)];
      if (t.deck != null && t.deck === t.deck) {               // a deck: a slab you walk over and under
        addFace({ side: 'deck', tx, ty, z0: 0, z1: TP / S / ZK, pw: TP, t });
        const sN = tinfo(g, tx, ty + 1); if (!(sN.deck != null && sN.deck === t.deck)) addFace({ side: 'slab', tx, ty, z0: t.deck - 2.6, z1: t.deck, t });
      }
      if (t.k === 'glass') {                                   // a tower's outer wall: floor-to-ceiling glass, facing in
        for (const [dx, dy, n] of [[0, 1, [0, 0, 1]], [1, 0, [1, 0, 0]], [-1, 0, [-1, 0, 0]]]) {
          const nb = tinfo(g, tx + dx, ty + dy); if (nb.k === 'out' || nb.k === 'glass' || nb.k === 'wall') continue;
          const H = t.h * 2.2, x0 = dx === 1 ? (tx + 1) * T : tx * T, y0 = dy === 1 ? (ty + 1) * T : ty * T;
          if (dy) pushQuad(gpos, gnrm, gidx, [[tx * T, 0, y0], [(tx + 1) * T, 0, y0], [(tx + 1) * T, H, y0], [tx * T, H, y0]], n, [[tx * T, 0], [(tx + 1) * T, 0], [(tx + 1) * T, H], [tx * T, H]], guv);
          else pushQuad(gpos, gnrm, gidx, [[x0, 0, ty * T], [x0, 0, (ty + 1) * T], [x0, H, (ty + 1) * T], [x0, H, ty * T]], n, [[ty * T, 0], [(ty + 1) * T, 0], [(ty + 1) * T, H], [ty * T, H]], guv);
        }
        continue;
      }
      if (t.k === 'floor' || t.k === 'fence') continue;
      const topS = t.k === 'ramp' ? edgeZ(g, tx, ty, 's') : t.top;
      const bS = edgeZ(g, tx, ty + 1, 'n'), south = tinfo(g, tx, ty + 1);
      if (topS > bS + 0.3 && south.k !== 'out') wallFace({ side: 's', tx, ty, z0: bS, z1: topS, t, below: south });
      for (const [dx, side] of [[1, 'e'], [-1, 'w']]) {
        const nb = tinfo(g, tx + dx, ty); if (nb.k === 'out') continue;
        if (t.k === 'ramp') {
          const zN = Gm().rampZ(t.R, (tx + 0.5) * T, ty * T), zS = Gm().rampZ(t.R, (tx + 0.5) * T, (ty + 1) * T - 0.01), zz = edgeZ(g, tx + dx, ty, side === 'e' ? 'w' : 'e');
          if (Math.max(zN, zS) > zz + 0.3 && nb.k !== 'ramp') addFace({ side, tx, ty, z0: zz, z1: Math.max(zN, zS), zN: Math.max(zz, zN), zS: Math.max(zz, zS), t });
          continue;
        }
        const zz = edgeZ(g, tx + dx, ty, side === 'e' ? 'w' : 'e');
        if (t.top > zz + 0.3) wallFace({ side, tx, ty, z0: zz, z1: t.top, t });
      }
    }
    // merge runs of south faces (one picture for a whole shop front: signs and wide decals cross tiles)
    const runs = [];
    { const byRow = new Map();
      for (const f of faces) if (f.side === 's') { const k = f.ty + '|' + f.z0 + '|' + f.z1 + '|' + f.t.k + '|' + (f.tallBase ? 1 : 0); if (!byRow.has(k)) byRow.set(k, []); byRow.get(k).push(f); }
      for (const list of byRow.values()) { list.sort((a, b) => a.tx - b.tx); let run = null; for (const f of list) { if (run && f.tx === run.tx1 + 1) { run.tx1 = f.tx; run.n++; } else { run = { side: 's', tx: f.tx, tx1: f.tx, ty: f.ty, z0: f.z0, z1: f.z1, t: f.t, below: f.below, tallBase: f.tallBase, n: 1 }; runs.push(run); } } }
      for (const r of runs) { r.pw = r.n * TP; r.ph = Math.max(2, Math.round((r.z1 - r.z0) * S * ZK)); } }
    const slots = runs.concat(faces.filter(f => f.side !== 's'));
    const AW = Math.max(512, ...slots.map(s => s.pw + 2)); let sx = 0, sy = 0, shelf = 0;
    slots.sort((a, b) => b.ph - a.ph);
    for (const s of slots) { if (sx + s.pw + 2 > AW) { sx = 0; sy += shelf + 2; shelf = 0; } s.ax = sx; s.ay = sy; sx += s.pw + 2; shelf = Math.max(shelf, s.ph); }
    const AH = Math.min(8192, Math.max(4, sy + shelf + 2));
    const [atlas, actx] = K.mk(AW, AH);
    yield;
    paintFaces(g, slots, actx, rowOf, tx0);
    yield;
    // ---- geometry
    const pos = [], nrm = [], uv = [], idx = [], fpos = [], fnrm = [], fuv = [], fidx = [], oh = [], foh = [];
    const fillOH = (arr, list, h) => { while (list.length < arr.length / 3) list.push(h); };
    pushQuad(pos, nrm, idx, [[X0, 0, Y0], [tx1 * T, 0, Y0], [tx1 * T, 0, ty1 * T], [X0, 0, ty1 * T]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], uv); fillOH(pos, oh, 0);
    const tuv = (tx, ty, fx0, fy0, fx1, fy1) => { const u0 = ((tx - tx0) + fx0) * TP / pw, v0 = ((ty - ty0) + fy0) * TP / ph, u1 = ((tx - tx0) + fx1) * TP / pw, v1 = ((ty - ty0) + fy1) * TP / ph; return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; };
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const t = info[(ty - ty0) * CH + (tx - tx0)], x0 = tx * T, y0 = ty * T, x1 = x0 + T, y1 = y0 + T;
      if (t.k === 'wall' || t.k === 'raised') pushQuad(pos, nrm, idx, [[x0, t.top, y0], [x1, t.top, y0], [x1, t.top, y1], [x0, t.top, y1]], [0, 1, 0], tuv(tx, ty, 0, 0, 1, 1), uv);
      else if (t.k === 'ramp') stairsGeom(pos, nrm, idx, uv, t.R, tx, ty, tuv);
      fillOH(pos, oh, t.top || 0);
    }
    for (const s of slots) { faceGeom(s, fpos, fnrm, fidx, fuv, AW, AH); fillOH(fpos, foh, Math.max(s.z1, s.t && s.t.k === 'wall' ? s.t.top : 0, s.side === 'deck' || s.side === 'slab' ? (s.t.deck || 0) : 0)); }
    const group = new THREE.Group();
    const topsTex = mkTex(tops), atlasTex = mkTex(atlas);
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setAttribute('oh', new THREE.Float32BufferAttribute(oh, 1)); gm.setIndex(idx);
    group.add(new THREE.Mesh(gm, worldMat(topsTex)));
    if (fidx.length) { const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(fnrm, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2)); fg.setAttribute('oh', new THREE.Float32BufferAttribute(foh, 1)); fg.setIndex(fidx); group.add(new THREE.Mesh(fg, worldMat(atlasTex))); }
    if (towers.length) group.add(new THREE.Mesh(towerGeom(g, towers), matTower));
    if (gidx.length) { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(gnrm, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(guv, 2)); gg.setIndex(gidx); const gm2 = new THREE.Mesh(gg, matGlass); gm2.renderOrder = 3; group.add(gm2); }
    { const wp = [], wn = [], wi = [], wu = []; const WATERK = { floor: 1, raised: 1 };   // raised: water held high, in a lock (cases2.js)                 // the water's surface, in runs along each row
      const ws = [], isW = (x, y) => x < 0 || y < 0 || x >= g.w || y >= g.h || g.grid[y * g.w + x] === '~';
      const shoreAt = (x, y) => ((isW(x - 1, y - 1) ? 0 : 1) + (isW(x, y - 1) ? 0 : 1) + (isW(x - 1, y) ? 0 : 1) + (isW(x, y) ? 0 : 1)) / 4;   // how much land meets at this corner (a straight bank: 0.5)
      for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
        if (g.grid[ty * g.w + tx] !== '~' || !WATERK[info[(ty - ty0) * CH + (tx - tx0)].k]) continue;
        const wz = (g.mc.elev.zb[ty * g.w + tx] || 0) + 0.12;          // at the water's own level (a lock can hold it high: cases2.js)
        pushQuad(wp, wn, wi, [[tx * T, wz, ty * T], [(tx + 1) * T, wz, ty * T], [(tx + 1) * T, wz, (ty + 1) * T], [tx * T, wz, (ty + 1) * T]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], wu);
        ws.push(shoreAt(tx, ty), shoreAt(tx + 1, ty), shoreAt(tx + 1, ty + 1), shoreAt(tx, ty + 1));
      }
      if (wi.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); wg.setAttribute('sh', new THREE.Float32BufferAttribute(ws, 1)); wg.setIndex(wi); const wm = new THREE.Mesh(wg, matWater); wm.renderOrder = 2; group.add(wm); } }
    scene.add(group);
    const ch = { cx, cy, gen, group, tops, topsClean: null, topsTex, atlasTex, used: 0, tx0, ty0, tx1, ty1, flats: [], props: [], fences: [], rails: [], boxes: [], edge: [], flatSig: null, propSig: null, propMesh: null };
    for (const o of g.objs) {
      const tx = Math.floor(o.x / T), ty = Math.floor(o.y / T); if (tx < tx0 || tx >= tx1 || ty < ty0 || ty >= ty1) continue;
      if (isFlat(o)) ch.flats.push(o);
      else if (o.k === 'prop' && !o.wall && !DYNPROP[o.kind] && !K.FLATK[o.kind]) ch.props.push(o);
    }
    yield;
    const woodAt = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && g.grid[y * g.w + x] === 'T', SOFT = { ',': 1, d: 1, y: 1 };
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const ch2 = g.grid[ty * g.w + tx]; if (!SOFT[ch2] || g.mc.elev.zb[ty * g.w + tx] > 0.5) continue;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (woodAt(tx + dx, ty + dy) && K.hash2(tx * 3 + dx, ty * 3 + dy, 95) < 0.62) {
        const h = K.hash2(tx, ty, 96 + dx * 3 + dy);
        ch.edge.push({ kind: h > 0.7 ? 'bushb' : 'bush', x: (tx + 0.5 + dx * 0.42 + (K.hash2(tx, ty, 97) - 0.5) * 0.5) * T, y: (ty + 0.5 + dy * 0.42 + (K.hash2(tx, ty, 98) - 0.5) * 0.5) * T, s: 0.5 + h * 0.45 });
      }
    }
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) { const t = info[(ty - ty0) * CH + (tx - tx0)]; if (t.k === 'fence') ch.fences.push([tx, ty]); if (t.deck != null && t.deck === t.deck && g.mc.elev.deckCh[ty * g.w + tx] === 'm') ch.rails.push([tx, ty]); }
    for (const b of UNDERBOX) { const mx = (b[0] + b[3]) / 2, my = (b[1] + b[4]) / 2; if (mx >= X0 && mx < tx1 * T && my >= Y0 && my < ty1 * T) ch.boxes.push(b); }
    const [tc2] = K.mk(pw, ph); tc2.getContext('2d').drawImage(tops, 0, 0); ch.topsClean = tc2;
    return ch;
  }
  // tower floors: quads carrying (along, up, seed, height) for the shader, and the building's colour
  function towerGeom(g, list) {
    const pos = [], nrm = [], idx = [], tw = [], tb = [];
    for (const s of list) {
      const fac = (s.t.ch === 'B' || s.t.ch === 'D') ? K.facadeAt(g, s.tx, s.ty) : null, seed = fac ? K.hash2(fac.x0, fac.y1, 5) : K.hash2(s.tx >> 2, s.ty >> 2, 5);
      let bc = fac ? K.viv(fac.col) : [70, 74, 84]; if (g.mapId === 'district') bc = K.mixc(bc, [20, 22, 30], 0.45);
      const H = s.z1 - s.z0, x0 = s.tx * T, y0 = s.ty * T;
      let cn, n, us;
      if (s.side === 's') { const y = y0 + T; cn = [[x0, s.z0, y], [x0 + T, s.z0, y], [x0 + T, s.z1, y], [x0, s.z1, y]]; n = [0, 0, 1]; us = [x0, x0 + T, x0 + T, x0]; }
      else if (s.side === 'e') { const x = x0 + T; cn = [[x, s.z0, y0 + T], [x, s.z0, y0], [x, s.z1, y0], [x, s.z1, y0 + T]]; n = [1, 0, 0]; us = [800 - (y0 + T), 800 - y0, 800 - y0, 800 - (y0 + T)]; }
      else { cn = [[x0, s.z0, y0], [x0, s.z0, y0 + T], [x0, s.z1, y0 + T], [x0, s.z1, y0]]; n = [-1, 0, 0]; us = [y0 + 1600, y0 + T + 1600, y0 + T + 1600, y0 + 1600]; }
      pushQuad(pos, nrm, idx, cn, n);
      const vs = [0, 0, H, H];
      for (let k = 0; k < 4; k++) { tw.push(us[k], vs[k], seed + (s.masonry ? 10 : 0), H); tb.push(bc[0] / 255, bc[1] / 255, bc[2] / 255); }   // (masonry: the seed + 10)
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('tw', new THREE.Float32BufferAttribute(tw, 4)); geo.setAttribute('tb', new THREE.Float32BufferAttribute(tb, 3)); geo.setIndex(idx);
    return geo;
  }
  const isFlat = o => o.k === 'dig' || o.k === 'plate' || (o.k === 'exit' && (o.kind === 'manhole' || o.kind === 'stairsdown' || o.kind === 'shaft')) || (o.k === 'prop' && K.FLATK[o.kind]);
  const DYNPROP = { drone: 1, dimsmoke: 1, spot: 1, ufohover: 1, pigeons: 1, bigscreen: 1 };
  // things on the floor that change (a dug hole, a pressed plate, a prop that broke) are repainted / rebuilt when they do
  function refreshChunk(g, c) {
    let fs = 0, ps = 0, i = 0; const hide = K.AMB && K.AMB.hide;     // cheap signatures: what's live, what's pressed
    for (const o of c.flats) { i++; if (o.live) fs += i * 7919; if (o.on) fs += i * 104729; }
    i = 0; for (const o of c.props) { i++; if (o.live && !(hide && hide.has(o))) ps += i * 7919 + (i * i) % 997; }
    if (fs !== c.flatSig) {
      c.flatSig = fs; const x = c.tops.getContext('2d'); x.drawImage(c.topsClean, 0, 0);
      const ox = c.tx0 * K.TP, oy = c.ty0 * K.TP;
      for (const o of c.props) { const sh = K.PROP_SH[o.kind]; if (sh && o.live && !(o.el > 0.5)) { x.globalAlpha = 0.3; K.ellipse((o.x + 1.2) * K.S - ox, (o.y + 1.4) * K.S - oy, sh * K.S, sh * K.S * 0.55, '#08081a', x); x.globalAlpha = 1; } }
      for (const o of c.flats) { try { K.paintFlat(x, ox, oy, g, o); } catch (e) { /* a decal that needs the 2D camera */ } }
      c.topsTex.needsUpdate = true;
    }
    if (ps !== c.propSig) {
      c.propSig = ps;
      if (c.propMesh) { c.group.remove(c.propMesh); c.propMesh.geometry.dispose(); c.propMesh = null; }
      const parts = [];
      for (const o of c.props) {
        if (!o.live || (K.AMB && K.AMB.hide && K.AMB.hide.has(o))) continue;
        const kind = o.kind === 'tree' ? (o._v || (o._v = K.treeKind(g, o))) : o.kind === 'bush' ? (o._v || (o._v = K.hash2(Math.round(o.x), Math.round(o.y), 78) > 0.66 ? 'bushb' : 'bush')) : o.kind;
        if (!K.PROP[kind] && kind !== 'car' && kind !== 'copcar' && kind !== 'van') continue;
        const [k, m] = propKey(kind, o.d), leafy = /^tree|^bush|^hedge/.test(kind), hx = Math.round(o.x * 3), hy = Math.round(o.y * 3);
        parts.push([vdata(k, m), o.x, o.el || 0, o.y, false, leafy ? { r: (K.hash2(hx, hy, 91) - 0.5) * (kind === 'hedge' ? 0 : 0.9), s: kind === 'hedge' ? 1 : 0.84 + K.hash2(hx, hy, 92) * 0.34, t: 0.88 + K.hash2(hx, hy, 93) * 0.22, gr: 0.94 + K.hash2(hx, hy, 94) * 0.12 } : null]);
      }
      for (const b of c.edge) { const [k, m] = propKey(b.kind, null), hx = Math.round(b.x), hy = Math.round(b.y); parts.push([vdata(k, m), b.x, 0, b.y, false, { r: (K.hash2(hx, hy, 91) - 0.5) * 3, s: b.s, t: 0.82 + K.hash2(hx, hy, 93) * 0.24, gr: 0.92 + K.hash2(hx, hy, 94) * 0.14 }]); }
      for (const [tx, ty] of c.fences) parts.push([fenceData(g, tx, ty), 0, 0, 0, true]);
      for (const [tx, ty] of c.rails) { const d = railData(g, tx, ty); if (d) parts.push([d, 0, 0, 0]); }
      if (c.boxes.length) parts.push([boxData(c.boxes), 0, 0, 0, true]);
      if (parts.length) { c.propMesh = new THREE.Mesh(toGeom(mergeData(parts)), matPropsStatic); c.group.add(c.propMesh); }
    }
  }
  function mergeData(parts) {
    let nv = 0, ni = 0; for (const [d] of parts) { nv += d.pos.length / 3; ni += d.idx.length; }
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 4), idx = new Array(ni), oh = new Float32Array(nv);
    let v = 0, ii = 0;
    for (const [d, x, z, y, each, xf] of parts) {
      const n = d.pos.length / 3; let top = 0;
      if (!each) for (let k = 0; k < n; k++) top = Math.max(top, d.pos[k * 3 + 1]);
      if (xf) {                                               // a tree or a bush: turned, sized and tinted where it stands
        const cs = Math.cos(xf.r), sn = Math.sin(xf.r), sc = xf.s; top *= sc;
        for (let k = 0; k < n; k++) {
          const px = d.pos[k * 3] * sc, py = d.pos[k * 3 + 1] * sc, pz = d.pos[k * 3 + 2] * sc, nx = d.nrm[k * 3], nz = d.nrm[k * 3 + 2];
          pos[(v + k) * 3] = px * cs - pz * sn + x; pos[(v + k) * 3 + 1] = py + z; pos[(v + k) * 3 + 2] = px * sn + pz * cs + y; oh[v + k] = z + top;
          nrm[(v + k) * 3] = nx * cs - nz * sn; nrm[(v + k) * 3 + 1] = d.nrm[k * 3 + 1]; nrm[(v + k) * 3 + 2] = nx * sn + nz * cs;
          col[(v + k) * 4] = Math.min(1, d.col[k * 4] * xf.t); col[(v + k) * 4 + 1] = Math.min(1, d.col[k * 4 + 1] * xf.t * xf.gr); col[(v + k) * 4 + 2] = Math.min(1, d.col[k * 4 + 2] * xf.t); col[(v + k) * 4 + 3] = d.col[k * 4 + 3];
        }
        for (let k = 0; k < d.idx.length; k++) idx[ii++] = d.idx[k] + v;
        v += n; continue;
      }
      for (let k = 0; k < n; k++) { pos[(v + k) * 3] = d.pos[k * 3] + x; pos[(v + k) * 3 + 1] = d.pos[k * 3 + 1] + z; pos[(v + k) * 3 + 2] = d.pos[k * 3 + 2] + y; oh[v + k] = each ? d.pos[k * 3 + 1] + 2 : z + top; }
      nrm.set(d.nrm, v * 3); col.set(d.col, v * 4);
      for (let k = 0; k < d.idx.length; k++) idx[ii++] = d.idx[k] + v;
      v += n;
    }
    return { pos, nrm, col, idx, oh };
  }
  // a fence: posts, and rails toward the neighbours that are fence too (wood in the country, iron in town)
  // a metal bridge's railing: a post and two bars along every edge where the walkway stops (not where it goes on)
  function railData(g, tx, ty) {
    const E = g.mc.elev, z = E.zhi[ty * g.w + tx], bx = [], cR = [104, 110, 126], cP = [62, 66, 80], r = 0.35;
    const goesOn = (x, y) => { if (x < 0 || y < 0 || x >= g.w || y >= g.h) return false; const j = y * g.w + x, zh = E.zhi[j]; return E.ramp[j] >= 0 || (zh === zh && Math.abs(zh - z) < 1); };
    const x0 = tx * T, y0 = ty * T, x1 = x0 + T, y1 = y0 + T;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      if (goesOn(tx + dx, ty + dy)) continue;
      const ex0 = dx === 1 ? x1 - r * 2 : x0, ex1 = dx === -1 ? x0 + r * 2 : x1, ey0 = dy === 1 ? y1 - r * 2 : y0, ey1 = dy === -1 ? y0 + r * 2 : y1;
      for (const zr of [2.3, 4.3]) bx.push([ex0, ey0, z + zr - 0.28, ex1, ey1, z + zr + 0.28, cR]);
      bx.push([ex0, ey0, z, ex0 + r * 2, ey0 + r * 2, z + 4.6, cP], [ex1 - r * 2, ey1 - r * 2, z, ex1, ey1, z + 4.6, cP]);
    }
    return bx.length ? boxData(bx) : null;
  }
  function fenceData(g, tx, ty) {
    const t = tinfo(g, tx, ty), wood = g.mc.M.theme === 'country', h = Math.min(6, (t.h - t.top) || 6), base = t.top;
    const cP = wood ? [118, 86, 56] : [70, 74, 86], cR = wood ? [150, 112, 72] : [96, 100, 114], F = (a, b) => tinfo(g, a, b).k === 'fence';
    const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T, pr = 0.55, bx = [[cx - pr, cy - pr, base, cx + pr, cy + pr, base + h, cP]];
    for (const zr of [h * 0.38, h * 0.78]) {
      if (F(tx + 1, ty)) bx.push([cx, cy - 0.3, base + zr - 0.35, (tx + 1) * T, cy + 0.3, base + zr + 0.35, cR]);
      if (F(tx - 1, ty)) bx.push([tx * T, cy - 0.3, base + zr - 0.35, cx, cy + 0.3, base + zr + 0.35, cR]);
      if (F(tx, ty + 1)) bx.push([cx - 0.3, cy, base + zr - 0.35, cx + 0.3, (ty + 1) * T, base + zr + 0.35, cR]);
      if (F(tx, ty - 1)) bx.push([cx - 0.3, ty * T, base + zr - 0.35, cx + 0.3, cy, base + zr + 0.35, cR]);
    }
    return boxData(bx);
  }
  // stairs: treads painted from the 2D build's step colours, at the height each pixel stands
  function paintStairs(g, x, tx, ty, Rm, lx, ly) {
    const TP = K.TP, S = K.S, img = x.createImageData(TP, TP), d = img.data, wood = g.mc.M.theme === 'country', ns = Rm.dir === 'n' || Rm.dir === 's';
    for (let j = 0; j < TP; j++) for (let i = 0; i < TP; i++) {
      const wx = tx * T + (i + 0.5) / S, wy = ty * T + (j + 0.5) / S, z = Gm().rampZ(Rm, wx, wy), f = ((z / 2.4) % 1 + 1) % 1, st = Math.floor(z / 2.4);
      const across = ns ? i / TP : j / TP, e = Math.min(ns ? i : j, ns ? TP - 1 - i : TP - 1 - j);
      const sideOpen = ns ? (i < TP / 2 ? !rampAt(g, tx - 1, ty) : !rampAt(g, tx + 1, ty)) : (j < TP / 2 ? !rampAt(g, tx, ty - 1) : !rampAt(g, tx, ty + 1));
      let c = sideOpen && e < 3 ? K.parapetCol(e, f, st, wood) : K.stepCol(g, f, tx * TP + i, st, across, wood);
      c = K.viv(c); const o = (j * TP + i) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    x.putImageData(img, lx, ly);
  }
  function stairsGeom(pos, nrm, idx, uv, Rm, tx, ty, tuv) {
    const x0 = tx * T, y0 = ty * T, ns = Rm.dir === 'n' || Rm.dir === 's', rz = (x, y) => Gm().rampZ(Rm, x, y);
    const zA = ns ? rz(x0 + 4, y0) : rz(x0, y0 + 4), zB = ns ? rz(x0 + 4, y0 + T - 0.01) : rz(x0 + T - 0.01, y0 + 4);   // north / west edge, south / east edge
    const n = Math.max(1, Math.round(Math.abs(zB - zA) / 2.4));
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, za = zA + (zB - zA) * a, zb = zA + (zB - zA) * b, zt = Math.max(za, zb), zl = Math.min(za, zb);
      if (ns) {
        const ya = y0 + a * T, yb = y0 + b * T;
        pushQuad(pos, nrm, idx, [[x0, zt, ya], [x0 + T, zt, ya], [x0 + T, zt, yb], [x0, zt, yb]], [0, 1, 0], tuv(tx, ty, 0, a, 1, b), uv);
        if (zA > zB) pushQuad(pos, nrm, idx, [[x0, zl, yb], [x0 + T, zl, yb], [x0 + T, zt, yb], [x0, zt, yb]], [0, 0, 1], tuv(tx, ty, 0, Math.max(0, b - 0.05), 1, b), uv);
      } else {
        const xa = x0 + a * T, xb = x0 + b * T, xr = zB > zA ? xa : xb;
        pushQuad(pos, nrm, idx, [[xa, zt, y0], [xb, zt, y0], [xb, zt, y0 + T], [xa, zt, y0 + T]], [0, 1, 0], tuv(tx, ty, a, 0, b, 1), uv);
        pushQuad(pos, nrm, idx, [[xr, zl, y0], [xr, zt, y0], [xr, zt, y0 + T], [xr, zl, y0 + T]], [zB > zA ? -1 : 1, 0, 0], tuv(tx, ty, a, 0, Math.min(1, a + 0.05), 1), uv);
        pushQuad(pos, nrm, idx, [[xa, zl, y0 + T], [xb, zl, y0 + T], [xb, zt, y0 + T], [xa, zt, y0 + T]], [0, 0, 1], tuv(tx, ty, a, 0.95, b, 1), uv);
      }
    }
  }
  function faceGeom(s, pos, nrm, idx, uv, AW, AH) {
    const u0 = (s.ax + 0.02) / AW, u1 = (s.ax + s.pw - 0.02) / AW, v0 = (s.ay + 0.02) / AH, v1 = (s.ay + s.ph - 0.02) / AH;
    const UVQ = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]];      // bottom-left, bottom-right, top-right, top-left
    const tx = s.tx, ty = s.ty;
    if (s.side === 's') { const x0 = tx * T, x1 = (s.tx1 + 1) * T, y = (ty + 1) * T; pushQuad(pos, nrm, idx, [[x0, s.z0, y], [x1, s.z0, y], [x1, s.z1, y], [x0, s.z1, y]], [0, 0, 1], UVQ, uv); return; }
    if (s.side === 'e' || s.side === 'w') {
      const x = s.side === 'e' ? (tx + 1) * T : tx * T, n = [s.side === 'e' ? 1 : -1, 0, 0], yN = ty * T, yS = (ty + 1) * T;
      const zN = s.zN != null ? s.zN : s.z1, zS = s.zS != null ? s.zS : s.z1, k = s.z1 - s.z0 || 1;
      const vN = v1 - (v1 - v0) * (zN - s.z0) / k, vS = v1 - (v1 - v0) * (zS - s.z0) / k;
      if (s.side === 'e') pushQuad(pos, nrm, idx, [[x, s.z0, yS], [x, s.z0, yN], [x, zN, yN], [x, zS, yS]], n, [[u0, v1], [u1, v1], [u1, vN], [u0, vS]], uv);
      else pushQuad(pos, nrm, idx, [[x, s.z0, yN], [x, s.z0, yS], [x, zS, yS], [x, zN, yN]], n, [[u0, v1], [u1, v1], [u1, vS], [u0, vN]], uv);
      return;
    }
    if (s.side === 'deck') { const z = s.t.deck, x0 = tx * T, y0 = ty * T; pushQuad(pos, nrm, idx, [[x0, z, y0], [x0 + T, z, y0], [x0 + T, z, y0 + T], [x0, z, y0 + T]], [0, 1, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], uv); pushQuad(pos, nrm, idx, [[x0, z - 2.6, y0], [x0 + T, z - 2.6, y0], [x0 + T, z - 2.6, y0 + T], [x0, z - 2.6, y0 + T]], [0, -1, 0], [[u0, v0], [u0, v0], [u0, v0], [u0, v0]], uv); return; }
    if (s.side === 'slab') { const x0 = tx * T, y = (ty + 1) * T; pushQuad(pos, nrm, idx, [[x0, s.z0, y], [x0 + T, s.z0, y], [x0 + T, s.z1, y], [x0, s.z1, y]], [0, 0, 1], UVQ, uv); }
  }

  // ---------------------------------------------------------------- painting the faces
  function paintFaces(g, slots, x, rowOf, tx0) {
    const TP = K.TP, S = K.S, ZK = K.ZK, AW = x.canvas.width, AH = x.canvas.height;
    const img = x.createImageData(AW, AH), d = img.data, later = [];
    const put = (px, py, col) => { if (px < 0 || py < 0 || px >= AW || py >= AH) return; const o = (py * AW + px) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; };
    for (const s of slots) {
      const t = s.t, hpx = s.ph;
      if (s.side === 's') {
        if (s.tallBase) { later.push(() => paintTower(g, x, s)); continue; }
        for (let k = 0; k < s.n; k++) paintSide(g, s.ax + k * TP, s.ay, TP, hpx, s.tx + k, s.ty, t, put, 's');   // a plain wall first, then the 2D front over it
        const r = rowOf[s.ty]; if (!r || t.k === 'ramp') continue;
        later.push(() => copyFront(x, r, s, t.k === 'wall' ? t.hz : t.top, t.top));
        continue;
      }
      if (s.side === 'e' || s.side === 'w') {
        if (s.tallBase) { later.push(() => towerGround(g, x, s.ax, s.ay, s.ph, s.tx, s.ty, s.side)); continue; }
        paintSide(g, s.ax, s.ay, TP, hpx, s.tx, s.ty, t, put, s.side);
        continue;
      }
      if (s.side === 'deck') { const r = rowOf[s.ty]; if (r) later.push(() => { const top0 = r.hm - Math.round(t.deck * S * ZK); x.drawImage(r.ct, (s.tx - tx0) * TP, top0, TP, TP, s.ax, s.ay, TP, TP); }); continue; }
      if (s.side === 'slab') { for (let j = 0; j < hpx; j++) for (let i = 0; i < TP; i++) put(s.ax + i, s.ay + j, j === hpx - 1 ? K.INK : K.viv([70, 52, 36])); }
    }
    x.putImageData(img, 0, 0);
    for (const f of later) f();
    // the 2D front of a run, scaled onto a 3D face from s.z0 to top3 (the 2D front stands from 0 to z2)
    function copyFront(x2, r, s, z2, top3) {
      const h2 = Math.round(z2 * S * ZK), top0 = r.hm - h2 + K.TP, ya = top0, yb = top0 + Math.round(h2 * (1 - s.z0 / Math.max(0.1, top3)));
      if (ya >= r.cf.height) return;
      const sh = Math.max(1, Math.min(yb, r.cf.height) - ya);
      x2.drawImage(r.cf, (s.tx - tx0) * K.TP, ya, s.pw, sh, s.ax, s.ay, s.pw, s.ph * sh / Math.max(1, yb - ya));
    }
    // the edge of a wood: leaf clumps lit from above, then the dark under the canopy with trunks in it, ferns at the foot
    function forestSide(bx, j, hp) {
      const f = j / Math.max(1, hp), crown = 0.6 + (K.hash2(bx >> 3, 7, 64) - 0.5) * 0.16;
      if (f < crown) {
        const cl = K.hash2(bx >> 2, (j + ((bx >> 2) % 3) * 2) >> 2, 61), sp = K.hash2(bx, j, 62), top = ((j + ((bx >> 2) % 3) * 2) & 3) === 0;
        let c = cl > 0.78 ? [76, 112, 62] : cl > 0.5 ? [58, 92, 54] : cl > 0.22 ? [44, 74, 46] : [32, 58, 40];
        if (top && sp > 0.35) c = K.tint(c, 1.18); else if (sp > 0.9) c = K.tint(c, 1.12); else if (sp < 0.08) c = K.tint(c, 0.78);
        return K.tint(c, 1 - (f / crown) * 0.38);
      }
      const tr = (bx + Math.floor(K.hash2(bx >> 3, 3, 63) * 5)) % 7;
      if (j >= hp - 2) return K.hash2(bx, j, 65) > 0.5 ? [36, 60, 36] : [26, 46, 30];
      if (tr < 2) return tr === 0 ? [62, 46, 34] : [46, 34, 28];
      return K.hash2(bx >> 1, j >> 1, 66) > 0.82 ? [26, 38, 28] : [14, 22, 18];
    }
    // the colour of a side (or of a front the 2D build left blank) at pixel (i, j) of a face hpx tall
    function paintSide(g2, ax, ay, w, hp, tx, ty, t, put2, side) {
      const fac = t.k === 'wall' && (t.ch === 'B' || t.ch === 'D') ? K.facadeAt(g2, tx, ty) : null;
      const sty = !fac && t.k === 'wall' ? (K.WSTY[K.wallStyle(g2, tx, ty)] || K.WSTY.office) : null;
      for (let j = 0; j < hp; j++) for (let i = 0; i < w; i++) {
        const bx = (side === 's' ? tx : ty) * TP + i;
        let c;
        if (t.k === 'wall') {
          if (t.ch === 'T') c = forestSide(bx, j, hp);
          else if (t.ch === 'h') { const cl = K.hash2(bx >> 1, (j + (bx & 1)) >> 1, 67), sp = K.hash2(bx, j, 62); c = cl > 0.72 ? [80, 118, 64] : cl > 0.4 ? [62, 98, 54] : [46, 78, 46]; if (sp > 0.93) c = K.tint(c, 1.16); else if (sp < 0.07) c = K.tint(c, 0.75); c = K.tint(c, 1.05 - (j / Math.max(1, hp)) * 0.32); if (j >= hp - 1) c = [34, 52, 32]; }   // a hedge: leaf clumps, darker toward the root
          else if (fac) c = K.facadeCol(g2, fac, side === 's' ? tx : ty, side === 's' ? ty : fac.y1, i, j, hp, bx);
          else c = K.wallFaceCol(sty, i, j, hp, bx);
        } else c = K.cliffCol(tx, i, j, hp, bx, ty * TP + j);
        c = K.viv(c);
        if (j === hp - 1) c = K.OUT(c); else if (j === 0) c = K.tint(c, 1.16);
        put2(ax + i, ay + j, c);
      }
    }
  }
  // a tower's ground storey: the 2D facade in one storey (darker in the Grid), with doors, signs and wall decals
  function towerGround(g, x, ax, ay, hp, tx, ty, side) {
    const TP = K.TP, fac = K.facadeAt(g, tx, ty), sty = fac ? null : (K.WSTY[K.wallStyle(g, tx, ty)] || K.WSTY.office), img = x.createImageData(TP, hp), d = img.data;
    for (let j = 0; j < hp; j++) for (let i = 0; i < TP; i++) {
      let col = fac ? K.facadeCol(g, fac, side === 's' ? tx : ty, side === 's' ? ty : fac.y1, i, j, hp, i + tx * TP) : K.wallFaceCol(sty, i, j, hp, i + tx * TP);
      if (g.mapId === 'district') col = K.tint(col, 0.7);
      col = K.viv(col); if (j === hp - 1) col = K.OUT(col); else if (j === 0) col = K.tint(col, 1.18);
      const o = (j * TP + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    x.putImageData(img, ax, ay);
  }
  function paintTower(g, x, s) {
    const TP = K.TP, gp = s.ph;
    for (let k = 0; k < s.n; k++) towerGround(g, x, s.ax + k * TP, s.ay, gp, s.tx + k, s.ty, 's');
    x.save(); x.beginPath(); x.rect(s.ax, s.ay, s.pw, s.ph); x.clip();
    x.translate(s.ax - s.tx * TP, 0);
    for (let k = 0; k < s.n; k++) { const tx = s.tx + k; if (g.grid[s.ty * g.w + tx] === 'D') K.paintDoor(x, tx * TP, s.ay, gp, true); }
    for (const dd of g.mc.M.doors || []) if (dd[1] === s.ty && dd[0] >= s.tx && dd[0] <= s.tx1) K.paintDoor(x, dd[0] * TP, s.ay, gp, false, dd[2]);
    K.setDH(gp);
    try {
      const hmax = s.ay + gp - TP;
      for (const f of g.mc.M.facades || []) if (f.y1 === s.ty && f.sign && f.x1 >= s.tx && f.x0 <= s.tx1) K.paintSign(g, x, f, hmax, s.ty);
      for (const o of g.objs) if ((o.wall && o.d && o.d.y === s.ty && o.d.x >= s.tx - 1 && o.d.x <= s.tx1 + 1) || (o.k === 'weak' && o.live && o.d.y === s.ty && o.d.x >= s.tx - 1 && o.d.x <= s.tx1 + 1)) K.paintDecal(g, x, o, hmax);
    } finally { K.setDH(null); x.restore(); }
  }

  // ---------------------------------------------------------------- towers you can go up: each room a floor
  let TOWERS = null;
  function towerLevels() {
    if (TOWERS) return TOWERS; TOWERS = {};
    for (const id in D.maps) {
      const M = D.maps[id]; if (!M.outdoor) continue; let mc; try { mc = Gm().compiled(id); } catch (e) { continue; }
      for (const o of M.objs) if (o.k === 'exit' && o.to && D.maps[o.to] && !D.maps[o.to].outdoor) for (const [x, y] of [[o.x, o.y], [o.x, o.y - 1]]) {
        if (x < 0 || y < 0 || x >= mc.w || y >= mc.h) continue; const i = y * mc.w + x, ch = mc.grid[i];
        if ((ch === 'B' || ch === 'D') && mc.elev.ht[i] >= TALL) TOWERS[o.to] = Math.max(TOWERS[o.to] || 0, floorsOf(mc.elev.ht[i]));
      }
    }
    for (const id of ['spire1', 'spire2', 'spire3']) if (D.maps[id]) TOWERS[id] = TOWERS[id] || 60;
    for (const id in D.maps) { const b = D.maps[id].floorOf; if (b && TOWERS[b]) TOWERS[id] = TOWERS[b]; }   // a tower's floors above are the same tower
    return TOWERS;
  }
  // the floor you are on: the first room is the lobby, the last near the top
  function floorNo(g) {
    const fl = towerLevels()[g.mapId]; if (!fl) return 0;
    const rooms = g.mc.rooms, cur = g.room ? rooms.find(r => r.id === g.room) : null, below = g.mc.M.floorOf ? D.maps[g.mc.M.floorOf].rooms.length : 0;
    const n = rooms.length + below, i = below + (cur ? (cur.ord != null ? cur.ord : rooms.indexOf(cur)) : 0);   // (in walking order; a tower's upper floors carry on counting)
    const sp = /^spire(\d)/.exec(g.mapId), base = sp ? (+sp[1] - 1) * 20 : 0, span = sp ? 20 : fl;
    if (n <= 1) return base + 1;
    return base + 1 + Math.round(i / (n - 1) * (span - 2));
  }

  // ---------------------------------------------------------------- the camera
  let camX = 0, camY = 0, camZ = 0, camInit = false, frameN = 0, view = VIEW_OUT, indoor = false, pitch = CAM.out, loom = 0, bossRoom = false, fade = 0;
  // the follow: a spring that starts and stops smoothly (no lurch, no drift), and a lean ahead of where you are going
  // that is eased in from how you are actually moving (it used to jump with your facing, so every turn jolted the view)
  let camVX = 0, camVY = 0, camVZ = 0, leanX = 0, leanY = 0, lastPX = null, lastPY = null, busy = 0, rush = 0;
  function damp(cur, to, vel, t, dt) {                    // a critically damped spring: smoothTime t (seconds)
    const w = 2 / t, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = cur - to, tmp = (vel + w * ch) * dt;
    return [to + (ch + tmp) * e, (vel - w * tmp) * e];
  }
  const camF = new THREE.Vector3();
  let VIEWK = 1; R.dbgZoom = k => { VIEWK = k || 1; camInit = false; };   // test pages only: look closer
  function viewDist(vw) { const asp = Math.max(1, camera.aspect); return (vw / 2) / (Math.tan(FOV * Math.PI / 360) * asp); }
  function reach(d) { const hc = d * Math.sin(pitch), oc = d * Math.cos(pitch), a = FOV * Math.PI / 360; return [Math.min(400, hc / Math.tan(Math.max(0.08, pitch - a)) - oc), oc - hc / Math.tan(pitch + a)]; }
  // the tallest thing standing over you (just north of you, within a few tiles)
  function overhead(g) {
    if (!VT || VTmap !== g.mapId || VT.length !== g.w * g.h) return 0;                    // the map's heights aren't ready yet
    const tx = Math.floor(g.p.x / T), ty = Math.floor(g.p.y / T); let m = 0;
    for (let y = ty - 5; y <= ty - 1; y++) for (let x = tx - 2; x <= tx + 2; x++) if (x >= 0 && y >= 0 && x < g.w && y < g.h) m = Math.max(m, VT[y * g.w + x] - (g.p.el || 0));
    return m;
  }
  // a room with the halls and side rooms that open off it (a built level's rooms carry them), in tiles
  function roomBox(r) {
    if (!r.hb) { r.hb = [r.x0, r.y0, r.x1, r.y1]; for (const h of r.halls || []) { r.hb[0] = Math.min(r.hb[0], h[0]); r.hb[1] = Math.min(r.hb[1], h[1]); r.hb[2] = Math.max(r.hb[2], h[2]); r.hb[3] = Math.max(r.hb[3], h[3]); } }
    return r.hb;
  }
  function updateCamera(g, dt, ui) {
    const p = g.p, M = g.mc.M, room = !ui.cam && g.room ? Gm().roomById(g, g.room) : null, under = isUnder(g);
    if (!(loom === loom) || !(pitch === pitch) || !(view === view) || !(camX === camX) || !(camY === camY) || !(camZ === camZ)) { loom = 0; pitch = CAM.out; view = VIEW_OUT; camInit = false; }   // never let a bad frame stick
    indoor = !M.outdoor || !!room;
    bossRoom = !!room && g.foes.some(f => f.alive && (f.boss || f.F.boss) && Gm().roomAt(g, f.x, f.y) === g.room);
    // how you are moving: a fight in the room or a run widens the view a little, eased in and out
    const pdx = lastPX == null ? 0 : p.x - lastPX, pdy = lastPY == null ? 0 : p.y - lastPY, jump = Math.hypot(pdx, pdy) > 40;
    lastPX = p.x; lastPY = p.y;
    const vx = dt > 0 && !jump ? pdx / dt : 0, vy = dt > 0 && !jump ? pdy / dt : 0, spd = Math.hypot(vx, vy);
    const fight = !ui.cam && g.foes.some(f => f.alive && !f.boss && (f.alert || f.st === 'move' || f.st === 'wind') && Math.hypot(f.x - p.x, f.y - p.y) < 90 && (!room || f.room === g.room));
    busy += ((fight ? 1 : 0) - busy) * Math.min(1, dt * (fight ? 1.4 : 0.6)); rush += ((spd > 50 ? 1 : 0) - rush) * Math.min(1, dt * 1.2);
    if (jump || !camInit) { busy = fight ? 1 : 0; rush = 0; }
    const vwT = (indoor ? VIEW_IN : VIEW_OUT) * (bossRoom ? 1.35 : 1 + 0.12 * busy) * (1 + 0.05 * rush) * VIEWK; view += (vwT - view) * Math.min(1, dt * 2.5); if (!camInit || jump) view = vwT;
    // under something huge the camera drops and looks up at it, then eases back
    const big = !ui.cam && M.outdoor && !under ? clamp((overhead(g) - LOOM[g.mapId === 'district' ? 'grid' : 'else'][0]) / LOOM[g.mapId === 'district' ? 'grid' : 'else'][1], 0, 1) : 0; loom += (big - loom) * Math.min(1, dt * 1.6); if (!camInit) loom = big;
    const pT = (under ? CAM.under : indoor ? CAM.in : CAM.out) - loom * CAM.loom; pitch += (pT - pitch) * Math.min(1, dt * 3); if (!camInit) pitch = pT;
    const d = viewDist(view) * (1 - loom * 0.12), [north, south] = reach(d), half = view / 2, mapW = g.w * T, mapH = g.h * T;
    // lean ahead: toward where you are walking (up to 14 across, 9 up and down), easing back to a little lean toward
    // your facing when you stop
    { const k = Math.min(1, spd / 36), fx = Math.cos(p.face) * 3, fy = Math.sin(p.face) * 2, aimX = spd > 4 ? vx / spd * 14 * k + fx * (1 - k) : fx, aimY = spd > 4 ? vy / spd * 9 * k + fy * (1 - k) : fy;
      const e = Math.min(1, dt * (spd > 4 ? 1.6 : 0.9)); leanX += (aimX - leanX) * e; leanY += (aimY - leanY) * e; if (!camInit || jump) { leanX = fx; leanY = fy; } }
    let tx = ui.cam ? ui.cam.x : p.x + leanX, ty = ui.cam ? ui.cam.y : p.y + leanY + loom * 6;
    let bx0 = 0, by0 = 0, bx1 = mapW, by1 = mapH;
    const floor1 = room && towerLevels()[g.mapId] ? roomBox(room) : null;      // a tower: one floor at a time (the room and its halls)
    if (floor1) { bx0 = floor1[0] * T - T; by0 = floor1[1] * T - T; bx1 = (floor1[2] + 2) * T; by1 = (floor1[3] + 2) * T; }
    tx = (bx1 - bx0) <= view ? (bx0 + bx1) / 2 : clamp(tx, bx0 + half, bx1 - half);
    ty = (by1 - by0) <= north + south ? (by0 + by1) / 2 + (north - south) / 2 - (floor1 ? T * 0.5 : 0) : clamp(ty, by0 + north * (floor1 ? 0.75 : 0.45), by1 - south);
    const tz = ui.cam ? 0 : (p.el || 0);
    if (!camInit || jump) { camX = tx; camY = ty; camZ = tz; camVX = camVY = camVZ = 0; camInit = true; }   // (a new map, a teleport, a ladder to the roof: no slide-in)
    else {
      const st = ui.cam ? 0.35 : floor1 ? 0.12 : 0.2;
      [camX, camVX] = damp(camX, tx, camVX, st, dt); [camY, camVY] = damp(camY, ty, camVY, st, dt); [camZ, camVZ] = damp(camZ, tz, camVZ, 0.14, dt);
    }
    K.shake = 0; K.flash = Math.max(0, K.flash - dt * 2.4); K.flashT = Math.max(0, K.flashT - dt);   // no shake: the camera stays put
    camera.position.set(camX, camZ + d * Math.sin(pitch), camY + d * Math.cos(pitch));
    camera.lookAt(camX, camZ + loom * 17, camY - loom * 4);
    camera.updateMatrixWorld();
    camera.getWorldDirection(camF);
    return d;
  }
  const PV = new THREE.Vector3();
  // world point -> overlay pixels (and the depth, > 1 behind the camera)
  function P3(x, y, z) { PV.set(x, z || 0, y).project(camera); return [(PV.x * 0.5 + 0.5) * K.W, (-PV.y * 0.5 + 0.5) * K.H, PV.z]; }

  // ---------------------------------------------------------------- the look of a place: light, haze, the dark
  let RL = null;                                            // the lamps of an interior map
  function roomLamps(g) {
    if (RL && RL.g === g && RL.map === g.mapId) return RL.list;
    const list = [], M = g.mc.M, office = !!OFFICE_T[M.theme];
    const lamp = (x0, y0, x1, y1, rid) => { const w = (x1 - x0 + 1) * T, h = (y1 - y0 + 1) * T, n = w > h * 1.7 ? 2 : 1; for (let k = 0; k < n; k++) list.push([x0 * T + w * (n === 2 ? (k ? 0.7 : 0.3) : 0.5), y0 * T + h * 0.45, clamp(Math.max(w / n, h) * 0.4, 26, 54), office, list.length, rid]); };
    if (g.mc.rooms.length) for (const r of g.mc.rooms) lamp(r.x0, r.y0, r.x1, r.y1, r.id);
    else for (let cy = 0; cy < g.h; cy += 12) for (let cx = 0; cx < g.w; cx += 14) {
      let n = 0, sx = 0, sy = 0; for (let y = cy; y < Math.min(g.h, cy + 12); y++) for (let x = cx; x < Math.min(g.w, cx + 14); x++) if (!WALLS[g.grid[y * g.w + x]]) { n++; sx += x; sy += y; }
      if (n > 30) list.push([(sx / n + 0.5) * T, (sy / n + 0.5) * T, 50, office, list.length]);
    }
    RL = { g, map: g.mapId, list }; return list;
  }
  function setLook(g, d, dt) {
    const M = g.mc.M, under = isUnder(g), nk = Gm().nightK(g), tower = towerLevels()[g.mapId], out = M.outdoor && !under;
    let dk = Gm().darkness(g);
    const fl = tower ? floorNo(g) : 0;
    if (under) dk = Math.min(0.88, dk * 1.02 + 0.02);
    else if (out) dk = Math.min(0.78, dk * 1.3);   // (night outdoors: dark, but you can still read the street)
    else { dk = Math.max(dk, 0.3) + (tower ? fl / 60 * 0.12 : 0) + (bossRoom ? 0.1 : 0); dk = Math.min(0.85, dk); }
    U.uDark.value = dk;
    // the sun: low and cold, long shadows, outdoors by day only
    const sun = out ? clamp(1 - nk * 1.4, 0, 1) * (dk < 0.5 ? 1 : 0) : 0;
    // the light. By day outdoors: a warm low sun and a cool sky in the shadows, and more of the sun than the sky (so things
    // have a lit side and a dark side). Indoors: lamplight, warm in offices and homes, cold in labs, hospitals and bunkers.
    const COLD = { prison: 1, lab: 1, timelab: 1, hospital: 1, military: 1, bunker: 1, station: 1, sky: 1, cloud: 1, saucer: 1, calm: 1, ice: 1, server: 1 }[M.theme];
    const warmIn = !out && !under && !COLD;
    if (out) { U.uSunCol.value.set(1.12 + 0.78 * sun, 1.1 + 0.56 * sun, 1.16 + 0.16 * sun); U.uAmbCol.value.set(0.66 + 0.22 * sun, 0.74 + 0.2 * sun, 0.96 + 0.14 * sun); }
    else if (warmIn) { U.uSunCol.value.set(1.38, 1.26, 1.08); U.uAmbCol.value.set(0.98, 0.9, 0.8); }
    else { U.uSunCol.value.set(1.18, 1.3, 1.42); U.uAmbCol.value.set(0.78, 0.88, 1.0); }
    U.uShadowK.value = sun * 0.85; U.uAmb.value = out ? 0.7 - 0.12 * sun : 0.8; U.uMul.value.set(0.9 + sun * 0.1, 0.9 + sun * 0.09, 0.95 + sun * 0.03);
    const ob = clamp((g.st.obs || 0) / 100, 0, 1), stg = K.LV ? K.LV.stage : 0;
    U.uSat.value = clamp(0.04 + ob * 0.26 + stg * 0.02, 0, 0.45);   // (colour drains as you get paranoid, but the world starts in colour)
    // the grade: cool shadows and warm light by day, teal shadows and sodium light by night, a soft S everywhere
    if (out && sun > 0.5) { U.uLift.value.set(0.93, 0.98, 1.08); U.uGain.value.set(1.1, 1.04, 0.95); U.uCon.value = 0.26; }
    else if (out || (!under && nk > 0.5 && !tower)) { U.uLift.value.set(0.9, 0.98, 1.1); U.uGain.value.set(1.08, 1.0, 0.9); U.uCon.value = 0.18; }
    else if (under) { U.uLift.value.set(0.92, 1.0, 1.08); U.uGain.value.set(1.04, 1.0, 0.94); U.uCon.value = 0.16; }
    else if (warmIn) { U.uLift.value.set(0.95, 0.97, 1.05); U.uGain.value.set(1.06, 1.01, 0.93); U.uCon.value = 0.18; }
    else { U.uLift.value.set(0.94, 1.0, 1.06); U.uGain.value.set(1.0, 1.01, 1.03); U.uCon.value = 0.16; }
    // haze: thicker with distance and with height; black underground
    const fc = under ? [0, 0, 0.004] : tower ? [0.03, 0.035, 0.05] : !M.outdoor ? [0.012, 0.012, 0.024] : [0.3 - nk * 0.25, 0.36 - nk * 0.305, 0.46 - nk * 0.385];   // (by day a pale blue air; by night the faintest glow of the city)   // by night the haze keeps the faintest glow of the city
    U.uFogCol.value.setRGB(fc[0], fc[1], fc[2]); renderer.setClearColor(U.uFogCol.value, 1);
    if (under) U.uFog.value.set(d * 0.72, d * 1.45, 0.94);
    else if (out) U.uFog.value.set(d * (0.9 - nk * 0.15), d * (2.1 - nk * 0.4), 0.82 + nk * 0.1);
    else U.uFog.value.set(d * 1.1, d * 2.2, bossRoom ? 0.5 : 0.25);
    U.uHF.value.set(out ? 44 : 999, out ? 230 : 1000, out ? 0.96 : 0);
    U.uWet.value = out && M.theme === 'street' ? clamp(nk * 1.3 - 0.2, 0, 1) : 0;
    U.uGlass.value = 1 - nk * 0.7; U.uLitK.value = 0.985 - nk * 0.13; U.uSearch.value = out && M.theme === 'street' ? clamp(nk * 1.5 - 0.4, 0, 1) : 0;
    return { dk, sun, under, out, fl, tower, nk };
  }

  // ---------------------------------------------------------------- shadows from the low sun
  let shadowN = 0;
  function shadowPass(sun) {
    if (sun <= 0) { U.uShadowK.value = 0; return; }
    if (COARSE && (shadowN++ & 1)) return;                  // phones: the shadow map every other frame
    const L = U.uLightDir.value, half = Math.max(view * 0.85, 120) + 30, cx = camX, cy = camY - view * 0.2;
    lightCam.left = -half; lightCam.right = half; lightCam.top = half; lightCam.bottom = -half; lightCam.near = 10; lightCam.far = 2400; lightCam.updateProjectionMatrix();
    // snap to the shadow map's texels so the edges don't crawl as you walk
    const tex = 2 * half / SM, rx = new THREE.Vector3(L.z, 0, -L.x).normalize(), ux = new THREE.Vector3().crossVectors(L, rx).normalize();
    const c = new THREE.Vector3(cx, camZ, cy), a = Math.round(c.dot(rx) / tex) * tex - c.dot(rx), b = Math.round(c.dot(ux) / tex) * tex - c.dot(ux);
    c.addScaledVector(rx, a).addScaledVector(ux, b);
    lightCam.position.copy(c).addScaledVector(L, 1100); lightCam.lookAt(c); lightCam.updateMatrixWorld();
    const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
    scene.overrideMaterial = depthMat; renderer.setRenderTarget(shadowRT); renderer.setClearColor(0xffffff, 1); renderer.clear();
    renderer.render(scene, lightCam);
    renderer.setRenderTarget(null); scene.overrideMaterial = null; renderer.setClearColor(cc, ca);
    U.uShadowM.value.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse);
  }

  // ---------------------------------------------------------------- people and moving things
  const pool = [], spool = []; let poolN = 0, spoolN = 0;
  const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();
  // a model at (x, y) standing at height z, facing a (game angle); opts: tint [r,g,b,k], alpha, roll, lie, flip
  function put(geom, x, y, z, a, o) {
    let m = pool[poolN];
    if (!m) { m = new THREE.Mesh(geom, voxMat(false)); m.matrixAutoUpdate = false; scene.add(m); pool.push(m); }
    poolN++; m.visible = true; m.geometry = geom;
    rootMatrix(m.matrix, x, y, z, a, o);
    m.matrixWorldNeedsUpdate = true;
    const u = m.material.uniforms, tn = o && o.tint;
    if (tn) u.uTint.value.set(tn[0], tn[1], tn[2], tn[3]); else u.uTint.value.w = 0;
    u.uAlpha.value = o && o.alpha != null ? o.alpha : 1;
    return m;
  }
  function shadowAt(x, y, z, r) {
    if (U.uShadowK.value > 0.4) return null;                 // the sun throws real shadows: no blobs needed
    let m = spool[spoolN];
    if (!m) { m = new THREE.Mesh(shadowGeo, shadowMat); m.renderOrder = 1; m.layers.set(1); scene.add(m); spool.push(m); }
    spoolN++; m.visible = true; m.position.set(x, (z || 0) + 0.06, y); m.scale.set(r, 1, r * 0.75);
    return m;
  }
  const HIT = [1, 1, 1, 0.75], TELE = [1, 0.18, 0.12, 0.5];
  const frameOf = K.frameOf;
  // on a ladder you are drawn on the front it climbs, not inside the column
  function standY(g, o) { const tx = Math.floor(o.x / T), ty = Math.floor(o.y / T), L = rampAt(g, tx, ty); if (!L || L.kind !== 'ladder') return o.y; return L.dir === 's' ? ty * T - 1.4 : (ty + 1) * T + 1.4; }
  const SKY = [];                                           // drones crossing the sky (looks only)
  // the watchers (looks only): at night, in the dark at the edge of what you can see, somebody stands and looks at you.
  // Go near, or look away, and nobody is there
  const WATCH = { w: null, next: 8 }, WATCHERS = ['suit', 'gent', 'cultist', 'mib', 'lady', 'worker'];
  function stepWatcher(g, dt, look, ui) {
    const p = g.p, scary = !ui.hide && !ui.cam && look.dk > 0.55 && !look.tower && !p.down;
    if (!scary) { WATCH.w = null; return; }
    const w = WATCH.w, ob = clamp((g.st.obs || 0) / 100, 0, 1);
    if (w) {
      w.t += dt; const d = Math.hypot(w.x - p.x, w.y - p.y), q = P3(w.x, w.y, w.z + 10);
      const off = q[0] < -20 || q[0] > K.W + 20 || q[1] < -20 || q[1] > K.H + 20;
      if (d < 36 || w.t > w.life || (off && w.t > 1)) { WATCH.w = null; WATCH.next = 16 + Math.random() * 24 - ob * 10; if (d < 60 && root.Sfx) try { root.Sfx.play('phantom', 0.25); } catch (e) { /* no sound */ } }
      return;
    }
    if ((WATCH.next -= dt) > 0) return;
    WATCH.next = 1.5;
    const v = new THREE.Vector3();
    const darkAt = (x, y) => { let rem = 1; for (const l of LIST) { const dd = Math.hypot(l.x - x, l.y - y) / l.r; if (dd < 1) { const u = clamp((1 - dd) / 0.7, 0, 1); rem *= 1 - 0.78 * u * u * (3 - 2 * u) * l.a; } } return rem; };
    for (let k = 0; k < 24; k++) {
      // a point on the screen (away from the middle), down to the ground at your height
      v.set((Math.random() - 0.5) * 1.35, 0.05 + Math.random() * 0.55, 0.5).unproject(camera).sub(camera.position).normalize();
      if (v.y > -0.05) continue;
      const t2 = ((p.el || 0) - camera.position.y) / v.y, x = camera.position.x + v.x * t2, y = camera.position.z + v.z * t2;
      if (Math.hypot(x - p.x, y - p.y) < 46) continue;
      const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 1 || ty < 1 || tx >= g.w - 1 || ty >= g.h - 1) continue;
      const ch = g.grid[ty * g.w + tx]; if (K.WALLS[ch] || ch === '~' || ch === 'v') continue;
      const q = P3(x, y, 8); if (q[0] < K.W * 0.08 || q[0] > K.W * 0.92 || q[1] < K.H * 0.12 || q[1] > K.H * 0.85) continue;
      if (darkAt(x, y) < 0.55) continue;                                                       // only where it is dark
      const E = E_(g), z = E ? E.zb[ty * g.w + tx] : 0; if (Math.abs(z - (p.el || 0)) > 6) continue;
      const shapes = WATCHERS.filter(s2 => K.SHAPE[s2]);
      WATCH.w = { x, y, z, t: 0, life: 6 + Math.random() * 7, shape: shapes[Math.floor(Math.random() * shapes.length)] || 'suit' };
      return;
    }
  }
  // traps that cover ground (game.js hazardStep): spikes, vents (fire is a lit column), snares and the posts of beams and wires
  // (the beams and wires themselves are lines, drawn with the overlay)
  const HZK = { spikes: 1, flames: 1, laser: 1, tripwire: 1, snare: 1, mist: 1, acid: 1 };
  function trap3(g, o, z) {
    const d = o.d, ph = o.ph, E2 = K.E;
    if (d.kind === 'spikes') {
      const tw = d.tw || 1, th = d.th || 1, st = ph === 'up' ? 2 : ph === 'warn' ? 1 : 0, top = st === 2 ? 7 : 1.4;
      put(vgeom('spk' + tw + 'x' + th + '_' + st, () => voxData((x, y, zz) => {
        if (zz < 0.5) return Math.abs(x) > tw * 4 - 0.8 || Math.abs(y) > th * 4 - 0.8 ? [40, 42, 50] : [66, 68, 78];
        if (!st) return null; const cx = ((x % 4) + 6) % 4 - 2, cy = ((y % 4) + 6) % 4 - 2;
        const rr = Math.hypot(cx, cy), k = 1 - (zz - 0.5) / top; return zz < top && rr < 1.15 * k ? (k < 0.3 ? [250, 250, 255] : rr > 0.8 * k ? [150, 154, 166] : [214, 218, 230]) : null;
      }, tw * 4, th * 4, st === 2 ? 7.4 : 2, 2)), o.x, o.y, z, 0, st === 1 ? { tint: [1, 0.15, 0.1, K.frame % 8 < 4 ? 0.45 : 0.15] } : null);
    } else if (d.kind === 'flames') {
      put(vgeom('vent', () => voxData((x, y, zz) => zz < 0.6 && Math.abs(x) < 3.4 && Math.abs(y) < 3.4 ? (Math.abs(x) > 2.8 || Math.abs(y) > 2.8 ? [50, 52, 58] : (Math.floor((x + 9) * 1.2) % 2 ? [24, 24, 28] : [74, 76, 84])) : null, 3.5, 3.5, 0.8, 2)), o.x, o.y, z, 0);
      if (ph === 'up') { const k = K.frame % 3; put(vgeom('flame' + k, () => voxData((x, y, zz) => { const r = 2.7 * (1 - zz / 15) + 0.5 * Math.sin(zz * 1.3 + k * 2.1); return Math.hypot(x - Math.sin(zz * 0.6 + k) * 0.5, y) < r ? E2(zz < 4 ? [255, 240, 170] : zz < 9 ? [255, 160, 50] : [255, 80, 30]) : null; }, 3.2, 3.2, 15, 1.5)), o.x, o.y, z + 0.4, 0);
        if (K.fresh) K.puff(o.x + (Math.random() - 0.5) * 4, o.y, { kind: 'spark', z: 10, vz: 26, vx: (Math.random() - 0.5) * 8, life: 0.45, col: '#ffb040' }); }
      else if (ph === 'warn' && K.fresh && K.frame % 5 === 0) K.puff(o.x + (Math.random() - 0.5) * 4, o.y, { kind: 'dust', r: 1, gr: 2.5, vy: -6, life: 0.8 });
    } else if (d.kind === 'snare') {
      const shut = o.shut > 0;
      put(vgeom('snare' + (shut ? 1 : 0), () => voxData((x, y, zz) => { const r = Math.hypot(x, y);
        if (shut) return r < 2.2 && zz < 1.6 && Math.abs(x) < 2.2 ? (zz > 1.2 ? [170, 176, 188] : [96, 100, 110]) : null;
        if (zz < 0.4 && r < 3) return r > 2.4 ? [90, 94, 104] : r < 1.2 ? [60, 62, 70] : [40, 42, 48];
        return zz < 1.2 && r > 2.2 && r < 3 && Math.floor(Math.atan2(y, x) * 2.6 + 9) % 2 ? [200, 204, 214] : null; }, 3, 3, 1.8, 2)), o.x, o.y, z, 0);
    } else if (d.kind === 'laser' || d.kind === 'tripwire') {
      const lz = d.kind === 'laser', key = lz ? 'lpost' + (ph === 'down' ? 0 : 1) : 'tpeg', ends = [[(d.x + 0.5) * T, (d.y + 0.5) * T], [((d.x2 != null ? d.x2 : d.x) + 0.5) * T, ((d.y2 != null ? d.y2 : d.y) + 0.5) * T]];
      const geo = vgeom(key, () => voxData((x, y, zz) => lz ? (Math.abs(x) < 0.9 && Math.abs(y) < 0.9 && zz < 5.6 ? (zz > 4.2 && zz < 5.2 ? (ph === 'down' ? [96, 20, 20] : E2([255, 50, 40])) : [44, 46, 54]) : null) : (Math.abs(x) < 0.5 && Math.abs(y) < 0.5 && zz < 1.6 ? [110, 90, 60] : null), 1, 1, lz ? 6 : 1.8, 2));
      for (const [ex, ey] of ends) put(geo, ex, ey, z, 0);
    }
  }
  function beam3(o, z) {                                     // a laser (bright when on, a flicker before) or a wire (thin, grey; two stubs once cut)
    const d = o.d, x = K.withCtx ? null : null, lz = d.kind === 'laser' ? 4.8 : 1.2;
    const a = P3((d.x + 0.5) * T, (d.y + 0.5) * T, z + lz), b = P3(((d.x2 != null ? d.x2 : d.x) + 0.5) * T, ((d.y2 != null ? d.y2 : d.y) + 0.5) * T, z + lz);
    return [a, b];
  }
  function drawEntities(g, ui) {
    poolN = 0; spoolN = 0; rpoolN = 0; rgN = 0;
    const f60 = K.frame, objs = Gm().objsIn(g, camX - view, camY - view * 1.2, camX + view, camY + view);
    faceMeshes(g);
    if (!ui.hide) drawHero(g);
    for (const o of objs) {
      if (!o.live || o.k === 'zone') continue;
      const z = o.el || 0;
      if (o.k === 'npc') {
        const lift = o.d.drawAbove && (!o.d.drawAboveWhen || Gm().cond(g, o.d.drawAboveWhen)) ? o.d.drawAbove : 0;
        const dh = Math.hypot(g.p.x - o.x, g.p.y - o.y), da = (o.face || 0) - Math.atan2(g.p.y - o.y, g.p.x - o.x), dw = Math.atan2(Math.sin(da), Math.cos(da)), look = dh < 34 && dh > 1 && Math.abs(dw) < 1.8 ? clamp(dw, -0.9, 0.9) : 0;   // heads turn to you, if you are in front
        shadowAt(o.x, o.y, z, 2.4); putChar(o.ch, o.x, standY(g, o), z + lift + (Math.sin(f60 / 30 + o.x) > 0.95 ? 0.4 : 0), o.face, { seed: o.x, look, fr: 0 });
      } else if (o.k === 'chest') { if (o.d.card) { if (!o.open && Gm().cond(g, o.d.appear)) put(vgeom('keycard', () => voxData(K.cardFn(), 3, 2.4, 1.6, 2.6)), o.x, o.y, z, -Math.PI / 2 - 0.4); } else if (Gm().cond(g, o.d.appear)) { shadowAt(o.x, o.y, z, o.big ? 5 : 3.5); put(vgeom('chest' + o.big + o.open, () => voxData(K.chestFn(o.big, o.open), o.big ? 5.4 : 4, o.big ? 4.4 : 3.4, o.big ? 6.8 : 5, 2.6)), o.x, o.y, z, -Math.PI / 2); } }
      else if (o.k === 'door') { if (!o.open) { const hz = (K.LV && K.LV.wallH) || 10, dk = o.d.look || o.kind; put(vgeom('door' + dk + o.d.tw + o.d.th + hz, () => voxData(K.doorFn(dk, o.d.tw, o.d.th, hz), o.d.tw * T / 2 + 1, o.d.th * T / 2 + 1, hz, 2)), o.x, o.y, z, -Math.PI / 2); } }
      else if (o.k === 'push') { shadowAt(o.x, o.y, z, 3.4); put(propGeom(o.kind === 'statue' ? 'guardian' : o.kind), o.x, o.y, z, -Math.PI / 2); }
      else if (o.k === 'sensor') put(propGeom('sensor'), o.x, o.y, z, -Math.PI / 2);
      else if (o.k === 'exit' && o.kind === 'ladderup') put(propGeom('ladderup'), o.x, o.y, z, -Math.PI / 2);
      else if (o.k === 'trap' && HZK[o.d.kind] && o.d.kind !== 'mist' && o.d.kind !== 'acid') trap3(g, o, z);
      else if (o.k === 'prop' && DYNPROP[o.kind]) {
        if (o.kind === 'drone') { shadowAt(o.x, o.y, z, 2); put(propGeom('drone'), o.x, o.y, z + 14 + Math.sin(f60 / 20) * 2, -Math.PI / 2); }
        else if (o.kind === 'pigeons' && !(K.AMB && K.AMB.hide.has(o))) put(propGeom('pigeons'), o.x, o.y, z, -Math.PI / 2);
        else if (o.kind === 'bigscreen') put(propGeom('bigscreen'), o.x, o.y, z, -Math.PI / 2, { tint: [0.35, 0.6, 1, 0.12 + 0.06 * Math.sin(f60 / 9)] });
        else if (o.kind === 'dimsmoke' && (f60 + Math.round(o.x)) % 13 === 0 && K.fresh) K.puff(o.x + (Math.random() - 0.5) * 3, o.y - 2, { kind: 'dust', r: 1.1, gr: 2.4, vx: 1.6, vy: -7, life: 1.9 });
      }
    }
    const SU = g.suspect; if (SU && SU.map === g.mapId) { shadowAt(SU.x, SU.y, SU.el || 0, 2.6); putChar(SU.type, SU.x, SU.y, SU.el || 0, SU.face, { mv: SU.st === 'look' ? 0 : SU.st === 'run' ? 1.5 : 1, walk: SU.walk }); }   // one who got away, out tonight
    const fl = g.fallen;                                     // a beaten boss stays down; one who gets away sways, then runs, and is gone
    if (fl && fl.map === g.mapId) {
      if (!fl.flee) putChar(fl.kind, fl.x, fl.y, fl.el + 0.5, fl.face, { fr: 0 }, { lie: true });
      else { const now = performance.now(), t = fl.go ? (now - fl.go) / 1400 : 0; if (t < 1) { const d = t * t * 70, wx = fl.x + (fl.dx || 0) * d, wy = fl.y + (fl.dy || 0) * d; shadowAt(wx, wy, fl.el, 3.2);
        putChar(fl.kind, wx, wy, fl.el, fl.go ? Math.atan2(fl.dy, fl.dx) : fl.face + Math.sin(now / 160) * 0.2, fl.go ? { mv: 1.5, walk: d + now / 30 } : { daze: 1 }, { alpha: 1 - Math.max(0, t - 0.5) * 2 }); } }
    }
    for (const f of g.foes) {
      if (!f.alive && f.ai !== 'relay') continue;
      if (Math.abs(f.x - camX) > view || Math.abs(f.y - camY) > view * 1.2) continue;
      const z = f.el || 0;
      if (f.ai === 'relay') { put(charGeom('relay', 0), f.x, f.y, z, Math.PI / 2, { alpha: f.alive ? 1 : 0.55 }); continue; }
      const shape = K.foeShape(f, g);
      let a = f.face, fr = frameOf(f), zz = z; const opt = {}, daze = f.stun > 0 || f.st === 'dazed' || f.st === 'stunned';
      if (f.F.fly) zz += 1.5 + Math.sin(f60 / 12 + f.x) * 0.8;
      const act = ['wind', 'aim', 'windC', 'windT'].includes(f.st) ? 'up' : ['lunge', 'charge', 'dash'].includes(f.st) ? 'reach' : null;
      if (act) fr = (f.type === 'rat' || f.type === 'tvhead') ? fr : 3;
      if (daze && !rigOf(shape)) a += Math.sin(f60 * 0.6) * 0.15;
      if (f.type === 'rex' && f.st === 'core') { putChar('rex', f.x, f.y, z + 11 + Math.sin(f60 / 10) * 1.5, Math.PI / 2, { act: 'up', fr: 3 }, { alpha: 0.85, tint: [1, 0.23, 0.48, 0.35 + 0.25 * Math.sin(f60 / 5)] }); continue; }
      shadowAt(f.x, f.y, z, f.r * 1.15);
      if (hostile(g, f)) ringAt(f.x, f.y, z, Math.max(2.6, f.r * 1.2), act ? 1.12 + 0.08 * Math.sin(f60 * 0.7) : 1);
      const tele = ['wind', 'aim', 'windC', 'windT'].includes(f.st);
      if (f.hurtT > 0 && f60 % 4 < 2) opt.tint = HIT; else if (tele && f60 % 6 < 3) opt.tint = TELE;
      if (f.ai === 'phantom') opt.alpha = f60 % 7 === 0 ? 0.1 : 0.35 + 0.3 * Math.sin(f60 / 4);
      if (f.st === 'break') opt.alpha = f60 % 4 < 2 ? 0.2 : 0.6;
      const sp = Math.hypot(f.mvx || 0, f.mvy || 0);
      putChar(shape, f.x, standY(g, f), zz, a, { fr: (f.type === 'tvhead' || f.type === 'relay') ? 0 : fr, mv: sp > 2 ? clamp(sp / 25, 0.5, 1.6) : 0, walk: f.walk, act, hurt: f.hurtT > 0 ? 1 : 0, daze, seed: f.x }, opt);
    }
    // the city's own life: traffic, people walking, boats, saucers and drones overhead
    const A = K.AMB;
    if (A && A.g === g) {
      const inV = (x, y) => Math.abs(x - camX) < view * 1.2 && y - camY < view * 0.8 && camY - y < view * 2.2;
      for (const c of A.cars) if (inV(c.x, c.y)) { const al = clamp(Math.min(c.u, c.len - c.u) / 22, 0, 1); if (al <= 0) continue; shadowAt(c.x, c.y, 0, 6); put(vgeom('mcar' + c.col, () => voxData(K.carShape(K.CAR_COLS[c.col]), 9.4, 4.8, 6.6, 2)), c.x, c.y, 0, K.CAR_A[c.L.dir], { alpha: al }); }
      for (const w of A.walkers) if (inV(w.x, w.y)) { const wz = w.L.z || 0; shadowAt(w.x, w.y, wz, 2.4); putChar(w.shape, w.x, w.y, wz, w.a, { mv: w.moving ? clamp((w.v || 20) / 25, 0.5, 1.2) : 0, walk: w.walk, seed: w.x, fr: w.moving ? 1 + (Math.floor(w.walk / 2.4) % 2) : 0 }); }
      for (const bt of A.boats) if (inV(bt.x, bt.y)) { const al = clamp(Math.min(bt.u, bt.len - bt.u) / 22, 0, 1); if (al <= 0) continue; put(propGeom(bt.kind), bt.x, bt.y, Math.sin(f60 / 22 + bt.u * 0.05) * 0.6, -Math.PI / 2, { alpha: al, flip: bt.L.dir === 'w' }); }
      for (const u of A.saucers || []) if (inV(u.x, u.y)) { shadowAt(u.x, u.y, 0, 8); put(propGeom('ufofly'), u.x, u.y, (u.fixed ? 30 : 46) + Math.sin(u.t * 1.4) * 2.5, -Math.PI / 2); }
      for (const u of A.drones || []) if (inV(u.x, u.y)) { shadowAt(u.x, u.y, 0, 3); put(charGeom('huntdrone', (f60 >> 1) & 1), u.x, u.y, 34 + Math.sin(u.t * 1.7) * 1.5, u.a); }
    }
    for (const u of SKY) put(charGeom('huntdrone', (f60 >> 1) & 1), u.x, u.y, u.z, u.a);
    if (WATCH.w) { const w = WATCH.w; putChar(w.shape, w.x, w.y, w.z, Math.atan2(g.p.y - w.y, g.p.x - w.x), { fr: 0 }, { tint: [0.006, 0.006, 0.012, 0.94] }); }
    for (const s of g.shots) {
      if (s.kind === 'train' || s.kind === 'ghosttrain') { const gh = s.kind === 'ghosttrain'; put(vgeom('train' + gh + !!s.lead, () => voxData(trainShape(gh, !!s.lead), 11, 3.6, 10, 1.6)), s.x, s.y, s.el || 0, s.vx >= 0 ? -Math.PI / 2 : Math.PI / 2, gh ? { alpha: 0.5 + 0.1 * Math.sin(f60 / 11 + s.x * 0.02) } : null); }
      else if (s.kind === 'boulder') { shadowAt(s.x, s.y, s.el || 0, s.r); put(vgeom('boulder' + s.r, () => voxData((x, y, z) => Math.hypot(x, y, z - s.r) < s.r ? (K.hash2(Math.floor(x * 2 + 40), Math.floor(y * 2 + 40), Math.floor(z * 2)) > 0.7 ? [168, 145, 108] : [138, 116, 84]) : null, s.r + 0.5, s.r + 0.5, s.r * 2 + 0.5, 2)), s.x, s.y, s.el || 0, s.y / (s.r * 1.4)); }
    }
    for (let i = poolN; i < pool.length; i++) pool[i].visible = false;
    for (let i = rpoolN; i < rpool.length; i++) rpool[i].visible = false;
    for (let i = rgN; i < rgpool.length; i++) rgpool[i].visible = false;
    for (let i = spoolN; i < spool.length; i++) spool[i].visible = false;
    shadowMat.opacity = 0.4 * (1 - U.uShadowK.value * 0.9);
  }
  function stepSky(g, dt) {
    const M = g.mc.M, want = M.outdoor && !isUnder(g) ? 2 : 0;
    while (SKY.length < want) SKY.push({ x: camX - 400 - Math.random() * 300, y: camY - 60 - Math.random() * 160, z: 70 + Math.random() * 30, a: 0, v: 26 + Math.random() * 14, t: Math.random() * 9 });
    SKY.length = want;
    for (const u of SKY) { u.t += dt; u.a = Math.sin(u.t * 0.2) * 0.25; u.x += Math.cos(u.a) * u.v * dt; u.y += Math.sin(u.a) * u.v * 0.5 * dt; if (u.x > camX + 500) { u.x = camX - 500; u.y = camY - 80 - Math.random() * 160; } }
  }
  // a carriage of the old metro (or a ghost of one): along x, lit windows, somebody at most of them
  function trainShape(ghost, lead) {
    return (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y);
      if (ax > 10.6 || ay > 3.2 || z > 9.6 || z < 0.6) return null;
      const body = ghost ? [184, 228, 244, 255] : [92, 106, 96], skirt = ghost ? [127, 180, 204] : [62, 90, 72];
      if (z < 2.2) return ay > 2.8 && Math.abs(Math.abs(x) - 6) < 1.2 ? [26, 28, 34] : skirt;
      if (z > 4.2 && z < 7.2 && ay > 2.9 && ((x + 40) % 3.4) < 2.2) return K.E(ghost ? [244, 255, 224] : [255, 223, 144]);
      if (lead && x > 10 && z > 4 && z < 6 && ay < 1) return K.E([255, 255, 255]);
      if (Math.abs(z - 7.8) < 0.3) return ghost ? [232, 251, 255] : [176, 138, 60];
      return body;
    };
  }
  const HY = { a: null, t: 0 }, ROLL_DIR = -1;               // the hero's drawn heading (turns smoothly), and which way a roll tumbles
  // a fallen face lies on the floor as a real, flat thing (people and cars pass over it), and crumbles: its picture is
  // drawn by the 2D build's drawMask into a little texture, redrawn whenever another piece of it goes
  const FACEM = new Map();
  function faceMeshes(g) {
    const live = new Set(), dimK = 1 - 0.55 * (U.uDark ? U.uDark.value : 0);
    for (const q of K.parts) {
      if (q.kind !== 'mask' || q.lt == null) continue; live.add(q);
      let m = FACEM.get(q);
      if (!m) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter;
        m = new THREE.Mesh(new THREE.PlaneGeometry(64 / 6, 64 / 6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.userData = { cv, tex, gone: -1, z: E_(g) ? Gm().zPlace(g, q.x, q.y) : 0 }; scene.add(m); FACEM.set(q, m);
      }
      if (m.userData.gone !== (q.gone || 0)) { const c = m.userData.cv.getContext('2d'); c.clearRect(0, 0, 64, 64); R2.drawMask(c, q, (wx, wy) => [32 + (wx - q.x) * 6, 32 + (wy - q.y) * 6]); m.userData.tex.needsUpdate = true; m.userData.gone = q.gone || 0; }
      m.position.set(q.x, m.userData.z + 0.08, q.y); m.material.color.setScalar(dimK);
    }
    for (const [q, m] of FACEM) if (!live.has(q)) { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); FACEM.delete(q); }
  }
  function drawHero(g) {
    const p = g.p, f60 = K.frame, hat = !!g.st.items.hat, Wp = Gm().weaponOf(g), wid = Gm().hasWeapon(g) ? Wp.id : 'none', shape = (hat ? 'heroHat' : 'hero') + (wid !== 'bat' ? '_' + wid : '');   // (empty-handed until the bat is out of the closet)
    if (p.iframes > 0 && !p.down && f60 % 6 < 3) return;
    let fr = frameOf(p); const swinging = p.swingT > 0 || p.spinT > 0, z = p.el || 0;
    if (swinging) fr = 4; else if (p.charging && p.chargeT > 0.06) fr = 3;
    if (p.swim && !p.down) { const moving = Math.hypot(p.mvx, p.mvy) > 2; putChar(shape, p.x, p.y, -4.6 + Math.sin(f60 / 14) * 0.3, p.face, { paddle: true, fr: moving ? 1 + (Math.floor(p.walk / 2.4) % 2) : 0 }); return; }
    shadowAt(p.x, p.y, z, 2.6);
    if (p.down) { putChar(shape, p.x, p.y, z + 0.5, Math.PI / 2, { fr: 0 }, { lie: true }); return; }
    const roll = p.rollT > 0 ? (1 - p.rollT / P.roll.time) * TAU : 0, mv = Math.hypot(p.mvx || 0, p.mvy || 0) > 2, aiming = swinging || (p.charging && p.chargeT > 0.06);
    let want = p.rollT > 0 ? Math.atan2(p.rdy, p.rdx) : !aiming && mv ? Math.atan2(p.mvy, p.mvx) : p.face;
    const now = performance.now(), dtH = Math.min(0.1, HY.t ? (now - HY.t) / 1000 : 0); HY.t = now;
    if (!aiming && !mv && p.rollT <= 0 && HY.a != null && Math.abs(Math.atan2(Math.sin(HY.a - p.face), Math.cos(HY.a - p.face))) < 0.8) want = HY.a;
    if (HY.a == null || p.rollT > 0 || aiming) HY.a = want; else HY.a += Math.atan2(Math.sin(want - HY.a), Math.cos(want - HY.a)) * Math.min(1, dtH * 16);
    const ba = swinging ? K.batAngle(p, Wp) : 0;
    if (p.spinT > 0) HY.a = ba + Math.PI / 2;               // a spin turns the whole body, the weapon arm straight out to the side
    const ang = p.spinT > 0 ? Math.PI / 2 : swinging ? Math.atan2(Math.sin(HY.a - ba), Math.cos(HY.a - ba)) : 0;
    const rp = p.rollT > 0 ? 1 - p.rollT / P.roll.time : 0, tk = p.rollT > 0 ? ease(clamp(Math.min(rp / 0.18, (1 - rp) / 0.18), 0, 1)) : 0;
    const pose = { fr, mv: mv ? clamp(Math.hypot(p.mvx, p.mvy) / 25, 0.6, 1.6) : 0, walk: p.walk, act: swinging ? 'swing' : fr === 3 ? 'charge' : null, ang,
      u: p.spinT > 0 ? 0.5 : swinging ? 1 - p.swingT / Wp.time : 0, reach: p.spinT > 0 ? Wp.spin.r - 2 : Wp.reach - 1.5, tk, hurt: p.hurtT > 0 ? 1 : 0, seed: 1 };
    if (roll) for (let k2 = 2; k2 >= 1; k2--) putChar(shape, p.x - p.rdx * k2 * 3.8, standY(g, p) - p.rdy * k2 * 3.8, z, HY.a, pose, { roll: ROLL_DIR * Math.max(0, roll - k2 * 0.6), pv: 2, alpha: 0.42 - k2 * 0.14, tint: [0.55, 0.75, 1, 0.5] });   // a dash leaves itself behind
    putChar(shape, p.x, standY(g, p), z, HY.a, pose, roll ? { roll: ROLL_DIR * roll, pv: 2 } : null);
  }

  // ---------------------------------------------------------------- lights (the dark is a light map, as in 2D)
  const LIST = [], HALO = [], WARM = '#ffd9a0', DIP = { t: 0, next: 25 };   // DIP: every so often the lights all sag at once
  // Which lights the shader gets: a phone has room for 14, a night street offers dozens. The choice is stable (a light that
  // is shown keeps its place unless something clearly matters more) and every light fades in and out, so pools never pop.
  const LW = new Map();                                       // light (by its source) -> how far it has faded in
  let LWmap = null;
  // a stuttering lamp: steady most of the time, then a burst of flicker for half a second every few seconds
  const stutter = (seed, t) => { const per = 4 + (seed % 6), ph = (t + seed * 1.37) % per; if (ph > 0.6) return 1; return K.hash2(Math.floor(t * 9), seed, 9) > 0.45 ? 1 : 0.25; };
  function gatherLights(g, dk, look, dt) {
    LIST.length = 0; HALO.length = 0;
    if (LWmap !== g.mapId) { LW.clear(); LWmap = g.mapId; }
    if (dk <= 0.02) { U.uNL.value = 0; U.uFl.value.w = 0; LW.clear(); return; }
    const LV = K.LV, p = g.p, f60 = K.frame, night = Gm().isNight(g), t = performance.now() / 1000;
    const sick = look.out || look.under, dipK = DIP.t > 0 ? 0.35 : 1;
    // key: what the light belongs to (so a moving light keeps its place); pri: how much it matters (lower first)
    const add = (x, y, r, a, col, gl, z, rc, key, pri, src) => {
      const dd = Math.hypot(x - camX, y - camY); if (dd > view * 1.3 + r || a <= 0) return;
      LIST.push({ x, y, z: z || 0, r, a: a * dipK, col, gl: gl == null ? 0.22 : gl, rc: rc || col, key: key == null ? Math.round(x) * 7919 + Math.round(y) : key, s: dd / (r + 24) * (pri || 1), src });
    };
    // a lamp's health, from where it stands: some are dead, some stutter, the rest hold (at night outside, and underground)
    const lamp = (x, y, a) => { if (!sick || (!night && !look.under)) return a; const h = K.hash2(Math.round(x), Math.round(y), 71); if (h > 0.75) return a * stutter(Math.round(x * 3 + y) % 997, t); return a; };
    const seenR = g.st.seen || {};                                          // (a room's lamps come on the first time you walk in)
    for (const d of LV.mapLights) if (!(d.day === 0 && !night) && (!d.when || Gm().cond(g, d.when)) && (!d.room || seenR[g.mapId + '/' + d.room])) {
      if (d._z == null) d._z = E_(g) ? Gm().zPlace(g, (d.x + 0.5) * T, (d.y + 0.5) * T, d.z) : 0;
      let a = 1; if (d.flicker) a *= 0.8 + 0.2 * stutter((d.x * 31 + d.y) % 997, t); if (d.blink && f60 % 40 >= 20) a = 0.05; if (d.pulse) a = 0.75 + 0.25 * Math.sin(f60 / 9);
      a = lamp(d.x * T, d.y * T, a);
      add((d.x + 0.5) * T, (d.y + 0.5) * T, d.r, a, d.col, d.glow ?? 0.2, d._z + 4, null, d, 0.9);
    }
    // indoors: one or two lamps a room, office strips that stutter
    if (!g.mc.M.outdoor) for (const [x, y, r0, office, i, rid] of roomLamps(g)) { if (rid && !seenR[g.mapId + '/' + rid]) continue; let a = look.tower ? 0.8 : 0.92, r = r0; if (office && i % 3 === 1) a *= stutter(i * 13 + 5, t); if (bossRoom) { r *= 0.8; a *= 0.75; } add(x, y, r, a, office ? '#d8f0ff' : WARM, 0.1, 10 + (E_(g) ? Gm().zPlace(g, x, y) : 0), null, 'room' + i, 0.8); }
    for (const o of Gm().objsIn(g, camX - view, camY - view * 1.4, camX + view, camY + view)) {
      if (o.k !== 'prop' || !o.live) continue;
      if (o.kind === 'bigscreen') { add(o.x, o.y + 8, 46, 1, '#7ab0ff', 0.3, 10, null, o, 0.8); continue; }
      const L = K.PROP_LIGHT[o.kind]; if (!L) continue;
      if (o.kind === 'copcar') { const ph = Math.sin(t * 5.5); add(o.x - 3, o.y, L[0], 0.85 * Math.max(0.15, ph), '#ff4040', 0.35, L[2] + 4, null, 'cr' + o.key, 0.8, true); add(o.x + 3, o.y, L[0], 0.85 * Math.max(0.15, -ph), '#4070ff', 0.35, L[2] + 4, null, 'cb' + o.key, 0.8, true); continue; }
      if (o.kind === 'drone' && !night) continue;
      const la = o.kind === 'streetlamp' || o.kind === 'lamp' ? lamp(o.x, o.y, 1) : 1;
      if (o.kind === 'streetlamp') add(o.x, o.y - 1.4, L[0] * 1.15, la, L[1], 0.18, (o.el || 0) + 15.6, null, o, 1, true);
      else add(o.x, o.y, L[0], la, L[1], 0.18, (o.el || 0) + L[2], null, o, 1, o.kind === 'lamp' || o.kind === 'busstop' || o.kind === 'payphone');
    }
    if (night) for (const l of LV.windows || []) add(l[0], l[1], 9, 0.7, null, 0, (l[2] || 0) + 5, WARM, l, 2.4, true);
    for (const l of LV.lights) add(l.x, l.y, l.r, 1, l.col, l.glow, (l.z || 0) + 6, null, l, 1.1, true);
    for (const o of g.objs) if (o.k === 'sensor' && o.lit > 0) add(o.x, o.y, 16, 1, '#7ef0ff', 0.4, 6, null, o, 0.7);
    for (const f of g.foes) { if (!f.alive) continue; if (f.type === 'tvhead') add(f.x, f.y, 16, 0.9, '#c8d8ff', 0.25, 4.5, null, f, 0.7); if (f.ai === 'relay' && f.armed) add(f.x, f.y, 18, 1, '#c46bff', 0.4, 8, null, f, 0.6); if (f.type === 'rex' && f.st === 'core') add(f.x, f.y, 60, 1, '#ff3a7a', 0.3, 0, null, f, 0.5); }
    // trains: their light comes down the line before they do
    for (const s of g.shots) {
      if (s.kind === 'ghosttrain' || s.kind === 'train') { const dir = s.vx >= 0 ? 1 : -1, col = s.kind === 'train' ? '#fff2c0' : '#d8fbff'; add(s.x, s.y, 22, 0.8, s.kind === 'train' ? '#ffe9a8' : '#a8e8ff', 0.3, 5, null, s, 0.6); if (s.lead) for (const k of [1, 3, 6]) add(s.x + dir * (18 + k * 22), s.y, 14 + k * 4, 0.95 - k * 0.1, col, 0.2, 2, null, 'tr' + k + (s.id || 0), 0.6); continue; }
      add(s.x, s.y, 6, 0.8, s.kind === 'card' ? null : '#ffe680', 0.4, 3, null, s, 0.9);
    }
    // cars' headlights (the nearest few), searchlights over the Grid
    const A = K.AMB;
    if (A && A.g === g && night) {
      const near = A.cars.map(c => [c, Math.hypot(c.x - camX, c.y - camY)]).filter(q => q[1] < view * 1.1).sort((a, b) => a[1] - b[1]).slice(0, 3);
      for (const [c] of near) { const al = clamp(Math.min(c.u, c.len - c.u) / 22, 0, 1); if (al < 0.05) continue; const hx = c.L.hx || 0, hy = c.L.hy || 0; add(c.x + hx * 12, c.y + hy * 12, 14, 0.85 * al, '#fff4d8', 0.25 * al, 3, null, c, 1.6); HALO.push([c.x + hx * 9, c.y + hy * 9, 2.4, 0.8 * al, '#fff4d8']); }
    }
    if (look.out && U.uSearch.value > 0 && g.mapId === 'district') for (let k = 0; k < 2; k++) add(camX + Math.sin(t * 0.21 + k * 2.6) * view * 0.6, camY - 30 + Math.cos(t * 0.17 + k * 1.3) * view * 0.3, 18, 0.7, '#b8ccf0', 0.25, 0, null, 'search' + k, 1.3);
    // choose: what's already shown is favoured; a few places are kept for lights that are fading out
    for (const l of LIST) if ((LW.get(l.key) || 0) > 0.3) l.s *= 0.7;
    LIST.sort((a, b) => a.s - b.s);
    const room = MAXL - 1, keep = Math.min(LIST.length, room - 3), chosen = LIST.slice(0, keep), k2 = Math.min(1, dt * 4);
    for (const l of chosen) l.w = Math.min(1, (LW.get(l.key) || 0) + k2);
    const fading = [];
    for (const l of LIST.slice(keep)) { const w = (LW.get(l.key) || 0) - k2; if (w > 0) { l.w = w; fading.push(l); } }
    fading.sort((a, b) => b.w - a.w);
    const shown = chosen.concat(fading.slice(0, room - chosen.length));
    LW.clear(); for (const l of shown) LW.set(l.key, l.w);
    // you: a little night vision (always first)
    const all = [{ x: p.x, y: p.y, z: (p.el || 0) + 6, r: 36, a: 0.82, col: null, gl: 0, rc: '#9aa8c8', w: 1 }].concat(shown);
    for (let i = 0; i < all.length; i++) {
      const l = all[i];
      U.uL.value[i].set(l.x, l.z, l.y, l.r);
      const c2 = l.rc ? hexRGB(l.rc) : null;
      U.uLC.value[i].set(c2 ? c2[0] : 0, c2 ? c2[1] : 0, c2 ? c2[2] : 0, clamp(l.a * l.w, 0, 1));
      const c = l.col ? hexRGB(l.col) : null; if (c) U.uLG.value[i].set(c[0], c[1], c[2], l.gl * l.w); else U.uLG.value[i].set(0, 0, 0, 0);
    }
    U.uNL.value = all.length;
    for (const l of shown) if (l.src) HALO.push([l.x, l.y, l.z, l.a * l.w, l.col || l.rc || WARM, l.r]);
    const fl = g.st.items.flashlight && dk > 0.3 && !p.down;
    U.uFl.value.set(p.x, 0, p.y, fl ? 1 : 0); U.uFl2.value.set(Math.cos(p.face), Math.sin(p.face), 0, 0);
  }
  const HEX = new Map();
  function hexRGB(s) { let v = HEX.get(s); if (v) return v; let h = s.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; const n = parseInt(h, 16); v = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; HEX.set(s, v); return v; }

  // ---------------------------------------------------------------- the drone under everything (and the trains you hear first)
  const Drone = { nodes: null };
  function droneStep(g, ui, look) {
    const S0 = root.Sfx; if (!S0 || !S0.ctx || !S0.master) return;
    const c = S0.ctx;
    if (!Drone.nodes) {
      try {
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 190; lp.Q.value = 0.8;
        const gD = c.createGain(); gD.gain.value = 0; lp.connect(gD); gD.connect(S0.master);
        const os = [[43.65, 'sawtooth', 0.5], [65.6, 'sawtooth', 0.3], [87.1, 'sine', 0.4]].map(([f, ty, v]) => { const o = c.createOscillator(), gg = c.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 9; gg.gain.value = v; o.connect(gg); gg.connect(lp); o.start(); return o; });
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 70; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
        const ns = c.createBufferSource(); ns.buffer = S0.noiseBuf; ns.loop = true; const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 130; const gR = c.createGain(); gR.gain.value = 0; ns.connect(nf); nf.connect(gR); gR.connect(S0.master); ns.start();
        Drone.nodes = { gD, gR, os, lfo, ns };
      } catch (e) { Drone.nodes = { gD: null }; return; }
    }
    if (!Drone.nodes.gD) return;
    const p = g.p; let imp = 0;
    if (ui.guide && !ui.hide) imp = Math.max(imp, 1 - Math.hypot(ui.guide.x - p.x, ui.guide.y - p.y) / 150);
    for (const o of Gm().objsIn(g, p.x - 90, p.y - 90, p.x + 90, p.y + 90)) if (o.k === 'exit' && o.d && o.d.to && D.levels && D.levels[o.d.to]) imp = Math.max(imp, 1 - Math.hypot(o.x - p.x, o.y - p.y) / 90);
    if (bossRoom) imp = 1;
    for (const f of g.foes) if (f.alive && f.ai === 'relay' && f.armed) imp = Math.max(imp, 1 - Math.hypot(f.x - p.x, f.y - p.y) / 120);
    let rum = 0; for (const s of g.shots) if (s.kind === 'train' || s.kind === 'ghosttrain') rum = Math.max(rum, 1 - Math.hypot(s.x - p.x, s.y - p.y) / 260);
    const base = ui.hide ? 0.02 : look.under ? 0.07 : 0.045, now = c.currentTime;
    Drone.nodes.gD.gain.setTargetAtTime(base + clamp(imp, 0, 1) * 0.12 + (look.tower ? look.fl / 60 * 0.05 : 0), now, 0.6);
    Drone.nodes.gR.gain.setTargetAtTime(clamp(rum, 0, 1) * 0.55, now, 0.25);
  }

  // ---------------------------------------------------------------- the overlay: effects, numbers, markers (2D build's pixels)
  let vigC = null, vign = 0, floorCard = null, lastRoom = null, lastMap = null;
  const DRIPS = [];
  function drawOverlay(g, dt, ui, look) {
    const W = K.W, H = K.H, x = octx, p = g.p, f60 = K.frame;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const q0 = P3(p.x, p.y, p.el || 0), q1 = P3(p.x + 1, p.y, p.el || 0), SC = Math.max(0.5, q1[0] - q0[0]);
    const ground = (wx, wy, wz, r, col, frac, a0, dash) => { const a = P3(wx, wy, wz), b = P3(wx, wy + 1, wz), c = P3(wx + 1, wy, wz), sx = c[0] - a[0], sy = b[1] - a[1]; K.ring(a[0], a[1], r * sx, col, sy / Math.max(0.01, sx), frac, a0, dash); };
    const inRoom = (o) => !look.tower || !g.room || Gm().roomAt(g, o.x, o.y) === g.room;
    { const vg = x.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.42, W / 2, H * 0.48, Math.max(W, H) * 0.78); vg.addColorStop(0, 'rgba(6,8,16,0)'); vg.addColorStop(1, 'rgba(6,8,16,0.38)'); x.fillStyle = vg; x.fillRect(0, 0, W, H); }   // (a lens: the edges fall away)
    if ((g.st.dose || 0) > 0.02) { x.globalAlpha = 0.28 * g.st.dose * (0.85 + 0.15 * Math.sin(f60 / 40)); x.fillStyle = '#dcefe4'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }   // (the spray: everything goes soft)
    for (const f of g.foes) {
      if (!f.alive || !inRoom(f)) continue; const F = f.F, z = f.el || 0;
      if (f.st === 'aim') { const u = 1 - f.t / F.windup, a = P3(f.x, f.y, z + 3.6), b = P3(f.x + Math.cos(f.aimA) * 40, f.y + Math.sin(f.aimA) * 40, z + 3.6); K.line(a[0], a[1], b[0], b[1], f60 % (u > 0.6 ? 4 : 8) < 2 ? '#ff4030' : '#a01818', 2); }
      if (f.type === 'rex' && f.st === 'wind' && f.atk === 'tail') { x.globalAlpha = 0.3 + 0.4 * (1 - f.t / F.tail.windup); ground(f.x, f.y, z, F.tail.r, '#ff4030'); x.globalAlpha = 1; }
      if ((f.type === 'dale' && f.st === 'windC') || (f.type === 'rex' && f.st === 'wind' && (f.atk === 'slide' || f.atk === 'lunge' || f.atk === 'beam'))) { const a = P3(f.x, f.y, z + 0.5), b = P3(f.x + Math.cos(f.face) * 26, f.y + Math.sin(f.face) * 26, z + 0.5); K.line(a[0], a[1], b[0], b[1], f60 % 6 < 3 ? '#ff4030' : '#802020', 3); }
      if (f.type === 'rex' && f.beamA != null && f.st === 'beam') { const B = F.beam, a = P3(f.x, f.y, z + 5), b = P3(f.x + Math.cos(f.beamA) * B.len, f.y + Math.sin(f.beamA) * B.len, z + 5); K.line(a[0], a[1], b[0], b[1], '#ff2040', 0, 5); K.line(a[0], a[1], b[0], b[1], '#ffd0d8', 0, 2); }
    }
    for (const f of K.fx) { const u = f.t / f.life; if (f.kind === 'shock') { x.globalAlpha = 1 - u; ground(f.x, f.y, p.el || 0, f.r * (0.3 + u * 0.7), f.col); x.globalAlpha = 1; } else if (f.kind === 'pow') { const a = P3(f.x, f.y, (p.el || 0) + 5); x.globalAlpha = 1 - u; K.disc(a[0], a[1], (1 + u * 3) * SC, '#ffffff'); x.globalAlpha = 1; } }
    for (const r of g.rings) { const u = r.r / r.max; x.globalAlpha = 1 - u * 0.6; if (r.kind === 'hum') ground(r.x, r.y, r.el || 0, r.r, '#c46bff', r.gapW ? 1 - r.gapW / TAU : 1, (r.gapA || 0) + (r.gapW || 0) / 2); else ground(r.x, r.y, (r.el || 0) + 3.5, r.r, f60 % 4 < 2 ? '#ffffff' : '#a0a8c0', 1, f60 * 0.1, 3); x.globalAlpha = 1; }
    for (const s of g.shots) {
      if (s.kind === 'train' || s.kind === 'ghosttrain' || s.kind === 'boulder') continue;
      const z = (s.el || 0) + 4.4, a = P3(s.x, s.y, z);
      if (s.kind === 'card') { x.fillStyle = '#101220'; x.fillRect(Math.round(a[0]) - 2, Math.round(a[1]) - 2, 5, 4); x.fillStyle = (f60 >> 2) % 2 ? '#ffffff' : '#e0e4f0'; x.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 3, 2); }
      else { const an = Math.atan2(s.vy, s.vx), b = P3(s.x - Math.cos(an) * 3, s.y - Math.sin(an) * 3, z), c = P3(s.x + Math.cos(an) * 2, s.y + Math.sin(an) * 2, z); K.line(b[0], b[1], c[0], c[1], '#101220', 0, 3); K.line(b[0], b[1], c[0], c[1], '#ffe680', 0, 1); }
    }
    for (const q of K.parts) {
      const a = P3(q.x, q.y, (q.kind === 'dust' ? 0.5 : q.z) + (p.el || 0)), u = q.t / q.life;
      if (q.kind === 'dust') { x.globalAlpha = (1 - u) * 0.5; K.disc(a[0], a[1], q.r * SC * 0.6, q.col || '#efe6d0'); }
      else if (q.kind === 'mask' && q.lt != null) { /* a fallen face is a real thing on the floor now: faceMeshes */ }
      else if (q.kind === 'mask') { x.globalAlpha = q.life - q.t < 1 ? Math.max(0, q.life - q.t) : 1; const w = Math.max(1, Math.round(4.6 * SC)), h = Math.round(5 * SC); x.fillStyle = '#10121e'; x.fillRect(Math.round(a[0] - w / 2) - 1, Math.round(a[1] - h / 2) - 1, w + 2, h + 2); x.fillStyle = q.col; x.fillRect(Math.round(a[0] - w / 2), Math.round(a[1] - h / 2), w, h); }
      else if (q.kind === 'cube') { x.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1; x.fillStyle = '#10121e'; x.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 4, 4); x.fillStyle = q.col; x.fillRect(Math.round(a[0]), Math.round(a[1]), 2, 2); }
      else { x.globalAlpha = 1 - u * 0.5; x.fillStyle = q.col || '#fff'; x.fillRect(Math.round(a[0]), Math.round(a[1]), 2, 2); }
    }
    x.globalAlpha = 1;
    // water dripping from the beams
    if (look.under && !ui.hide) {
      const Hc = (g.mc.M.wallH || 10) + 1;
      if (Math.random() < dt * 9 && DRIPS.length < 14) { const dx = camX + (Math.random() - 0.5) * view, dy = camY + (Math.random() - 0.6) * view * 0.7, ti = Math.floor(dy / T) * g.w + Math.floor(dx / T); if (ti >= 0 && ti < g.grid.length && !K.WALLS[g.grid[ti]]) DRIPS.push({ x: dx, y: dy, z: Hc, v: 0, t: 0 }); }
      for (const dp of DRIPS) { dp.t += dt; if (dp.z > 0) { dp.v += 160 * dt; dp.z = Math.max(0, dp.z - dp.v * dt); } }
      for (let i = DRIPS.length - 1; i >= 0; i--) { const dp = DRIPS[i]; if (dp.z <= 0 && dp.t > 0.2 && (dp.land = (dp.land || 0) + dt) > 0.35) DRIPS.splice(i, 1); }
      for (const dp of DRIPS) { const a = P3(dp.x, dp.y, dp.z); if (dp.z > 0) { x.fillStyle = '#9ab8c8'; x.globalAlpha = 0.7; x.fillRect(Math.round(a[0]), Math.round(a[1]), 1, 2); } else { x.globalAlpha = 0.5 * (1 - (dp.land || 0) / 0.35); ground(dp.x, dp.y, 0, 1 + (dp.land || 0) * 6, '#8aa8b8'); } }
      x.globalAlpha = 1;
    }
    if (!ui.hide && !p.down) heroFx(g, SC);
    for (const k of g.pickups) {
      if (!inRoom(k)) continue;
      const a = P3(k.x, k.y, (k.el || 0) + k.z + 2.4);
      if (k.kind === 'coin') { const w = (f60 >> 3) % 4 === 1 ? 1 : 2; x.fillStyle = '#101220'; x.fillRect(Math.round(a[0] - w - 1), Math.round(a[1] - 4), w * 2 + 2, 8); x.fillStyle = k.n >= 5 ? '#ff9a3a' : '#ffd23f'; x.fillRect(Math.round(a[0] - w), Math.round(a[1] - 3), w * 2, 6); }
      else if (k.kind === 'heart' || k.kind === 'heartc') { K.heartPx(a[0], a[1] - 2, k.kind === 'heartc' ? 2 : 1); if (k.kind === 'heartc') K.twinkle(a[0] - 3 * SC, a[1] - 5 * SC, 6 * SC, 7 * SC, Math.round(k.x * 7 + k.y * 3)); }
    }
    for (const o of Gm().objsIn(g, camX - view, camY - view, camX + view, camY + view)) {
      if (!o.live || !inRoom(o)) continue; const z = o.el || 0;
      if (o.k === 'trap' && o.d.kind === 'acid') {             // an acid shower: a sour green puddle, and rain falling into it
        if (o.off) continue; const mx = o.mx == null ? o.x : o.mx, my = o.my == null ? o.y : o.my, R = (o.d.r || 3) * T, c = P3(mx, my, z + 0.5), e = P3(mx + R, my, z + 0.5), rr = Math.max(4, Math.abs(e[0] - c[0]));
        x.save(); const gr = x.createRadialGradient(c[0], c[1], 1, c[0], c[1], rr * 0.85); gr.addColorStop(0, 'rgba(150,190,60,0.32)'); gr.addColorStop(1, 'rgba(120,160,50,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(c[0], c[1], rr * 0.85, rr * 0.5, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = 'rgba(210,245,170,0.65)'; x.lineWidth = Math.max(1, SC * 0.35); x.beginPath();
        for (let k = 0; k < 22; k++) { const a = k * 2.399, q = R * 0.8 * ((k * 0.37) % 1), fall = ((K.frame * 2.5 + k * 9) % 30) / 30, top = P3(mx + Math.cos(a) * q, my + Math.sin(a) * q, z + 26 - fall * 26), bot = P3(mx + Math.cos(a) * q - 0.6, my + Math.sin(a) * q, z + 22 - fall * 26); x.moveTo(top[0], top[1]); x.lineTo(bot[0], bot[1]); }
        x.stroke(); x.restore(); continue;
      }
      if (o.k === 'trap' && o.d.kind === 'mist') {
        if (o.off) continue; const mx = o.mx == null ? o.x : o.mx, my = o.my == null ? o.y : o.my, R = (o.d.r || 3) * T, c = P3(mx, my, z + 4), e = P3(mx + R, my, z + 4), rr = Math.max(4, Math.abs(e[0] - c[0]));
        x.save(); for (let k = 0; k < 4; k++) { const a = k * 1.6 + K.frame * 0.012, ox = Math.cos(a) * rr * 0.3, oy = Math.sin(a) * rr * 0.16, gr = x.createRadialGradient(c[0] + ox, c[1] + oy, 1, c[0] + ox, c[1] + oy, rr * 0.8);
          gr.addColorStop(0, k % 2 ? 'rgba(214,236,222,0.32)' : 'rgba(226,214,242,0.3)'); gr.addColorStop(1, 'rgba(220,230,226,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(c[0] + ox, c[1] + oy, rr * 0.8, rr * 0.45, 0, 0, Math.PI * 2); x.fill(); }
        x.restore(); continue;
      }
      if (o.k === 'trap' && (o.d.kind === 'laser' || o.d.kind === 'tripwire')) {
        const [a, b] = beam3(o, z), ph = o.ph; x.save(); x.lineCap = 'round';
        if (o.d.kind === 'laser') { if (ph === 'up') { x.globalAlpha = 0.35; x.strokeStyle = '#ff5050'; x.lineWidth = Math.max(3, SC * 2.6); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.globalAlpha = 1; x.strokeStyle = '#ffd8d8'; x.lineWidth = Math.max(1, SC * 0.7); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
          else if (ph === 'warn' && K.frame % 4 < 2) { x.globalAlpha = 0.55; x.strokeStyle = '#ff3030'; x.lineWidth = 1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } }
        else { x.strokeStyle = K.frame % 50 < 4 ? '#ffffff' : '#b8bcc6'; x.lineWidth = 1; x.beginPath(); if (o.cut) { x.moveTo(a[0], a[1]); x.lineTo(a[0] + (b[0] - a[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.18); x.moveTo(b[0], b[1]); x.lineTo(b[0] - (b[0] - a[0]) * 0.18, b[1] - (b[1] - a[1]) * 0.18); } else { x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } x.stroke(); }
        x.restore(); continue;
      }
      if (o.k === 'chest' && !o.open && Gm().cond(g, o.d.appear)) star(o, z + (o.big ? 6 : 4.4), o.big ? 9 : 7, SC);
      else if (o.k === 'prop' && o.d && !o.wall && (o.d.glint ? Gm().cond(g, o.d.glint) : o.d.act && K.pays(g, o))) star(o, z + Math.min(12, (K.PROP_H[o.kind] || 6) * 0.8), Math.min(10, (D.props[o.kind] || { w: 6 }).w || 6), SC);
      else if (o.k === 'dig') star(o, z + 1, 6, SC);
      else if (o.k === 'sensor') { const a = P3(o.x, o.y, z + 7.6); K.disc(a[0], a[1], Math.max(1, SC * 0.6), o.lit > 0 ? '#9ff8ff' : (f60 % 50 < 25 ? '#ff4040' : '#601010')); }
      else if (o.k === 'npc' && Gm().target(g) === o && f60 % 40 < 28) { const lift = o.d.drawAbove && (!o.d.drawAboveWhen || Gm().cond(g, o.d.drawAboveWhen)) ? o.d.drawAbove : 0, a = P3(o.x, o.y, z + 16 + lift); K.text('...', a[0], a[1], 1, '#ffffff', '#141626'); }
    }
    for (const f of g.foes) if (f.ai === 'relay' && f.alive && f.armed) { const a = P3(f.x, f.y, (f.el || 0) + 10); K.disc(a[0], a[1], 1.6 + (f60 % 20 < 10 ? 1 : 0), '#e8b0ff'); if (K.fresh && f60 % 6 === 0) K.sparks(f.x, f.y, 1, '#c46bff', 20, 8); }
    // the sky drones' red eyes, birds off the pavement
    for (const u of SKY) { const a = P3(u.x, u.y, u.z + 2); if (f60 % 50 < 8) { x.fillStyle = '#ff3a30'; x.fillRect(Math.round(a[0]), Math.round(a[1]), 2, 2); } }
    if (K.AMB && K.AMB.g === g) for (const bd of K.AMB.birds) { const a = P3(bd.x, bd.y, bd.z), up = Math.sin(f60 / 3 + bd.ph) > 0; x.globalAlpha = Math.min(1, 3 - bd.t); x.fillStyle = '#2a2c34'; x.fillRect(Math.round(a[0]) - 2, Math.round(a[1]) + (up ? -1 : 0), 2, 1); x.fillRect(Math.round(a[0]) + 1, Math.round(a[1]) + (up ? -1 : 0), 2, 1); x.fillRect(Math.round(a[0]), Math.round(a[1]), 1, 1); }
    x.globalAlpha = 1;
    { const M2 = g.mc.M; if (M2.dayDark != null && M2.dayDark < (M2.dark || 0) - 0.05) { const nk = Gm().nightK(g), tw = 1 - Math.abs(nk - 0.5) * 2; if (tw > 0.02) { x.globalAlpha = tw * 0.1; x.fillStyle = Gm().clockOf(g) < 720 ? '#c89aa0' : '#c86a3a'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } } }
    if (K.flashT > 0 && look.dk <= 0.02) { x.globalAlpha = Math.min(0.8, K.flashT * 2); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (look.dk > 0.25 && HALO.length) {
      x.globalCompositeOperation = 'lighter';
      for (const h of HALO) {
        if (h.length === 5) { const q = P3(h[0], h[1], h[2]); if (q[2] >= 1) continue; const rr = Math.max(2, h[2] * SC * 1.6); x.globalAlpha = clamp(h[3], 0, 1) * 0.5 * look.dk; x.drawImage(glowSpr(h[4]), q[0] - rr, q[1] - rr, rr * 2, rr * 2); continue; }
        const [hx, hy, hz, ha, hc, hr] = h, q = P3(hx, hy, hz); if (q[2] >= 1) continue;
        const rr = Math.max(3, Math.min(30, hr * 0.32) * SC); x.globalAlpha = clamp(ha, 0, 1) * 0.42 * look.dk; x.drawImage(glowSpr(hc), q[0] - rr, q[1] - rr, rr * 2, rr * 2);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    for (const f of g.foes) if (f.alive && inRoom(f)) foeTag(g, f, SC);
    if (g.suspect && g.suspect.st === 'look') { const q = P3(g.suspect.x, g.suspect.y, (g.suspect.el || 0) + 13); if (q[2] < 1) { x.globalAlpha = 1; x.fillStyle = '#ff6ebe'; x.font = 'bold ' + Math.round(7 * SC) + 'px sans-serif'; x.textAlign = 'center'; x.fillText('👁', q[0], q[1]); x.textAlign = 'left'; } }
    cones(g);
    guide(g, ui.guide, SC);
    compass(g, SC);
    for (const f of K.floats) { const u = f.t / f.life; if (u > 0.85 && f60 % 2) continue; const a = P3(f.x, f.y, (g.p.el || 0) + f.z / K.ZK + u * 7.5); K.text(f.s, a[0], a[1], f.k, f.col, '#141626'); }
    if (WATCH.w) { const w = WATCH.w, e = P3(w.x, w.y, w.z + 10.6), blink = Math.sin(w.t * 2.3) > 0.93 || w.t < 0.4; if (!blink) { const sp = Math.max(1, Math.round(SC * 0.55)), ex = Math.round(e[0]), ey = Math.round(e[1]), a0 = Math.min(1, w.t * 1.2);
        x.globalAlpha = a0 * 0.18; K.ellipse(ex, ey, sp * 4, sp * 2.2, '#c8b060'); x.globalAlpha = a0; x.fillStyle = '#fff2b0'; x.fillRect(ex - sp * 2, ey, sp + 1, sp); x.fillRect(ex + sp, ey, sp + 1, sp); x.globalAlpha = 1; } }
    const ob = clamp((g.st.obs || 0) / 100, 0, 1);
    // film grain: night, tunnels and dark rooms crawl
    const gk = clamp((look.dk - 0.4) * 0.06, 0, 0.03) + ob * 0.015;
    if (gk > 0.005) { if (!GRAIN.length || GRAIN[0].width !== W || GRAIN[0].height !== H) makeGrain(W, H); x.globalAlpha = gk; x.drawImage(GRAIN[f60 % GRAIN.length], 0, 0); x.globalAlpha = 1; }
    if (!vigC || vigC.width !== W || vigC.height !== H) { const [c, cx2] = K.mk(W, H), gr = cx2.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.hypot(W, H) * 0.56); gr.addColorStop(0, 'rgba(2,2,8,0)'); gr.addColorStop(1, 'rgba(2,2,8,0.85)'); cx2.fillStyle = gr; cx2.fillRect(0, 0, W, H); vigC = c; }
    x.globalAlpha = clamp(0.38 + ob * 0.4 + (look.nk || 0) * 0.14 + (look.under ? 0.12 : 0), 0, 1); x.drawImage(vigC, 0, 0); x.globalAlpha = 1;
    const ol = Gm().obsLevel(g); vign += ((ol === 2 ? 1 : ol === 1 ? 0.45 : 0) - vign) * Math.min(1, dt * 2);
    if (vign > 0.02) {
      const b = Math.round(W * 0.03 * vign * (1 + 0.3 * Math.sin(f60 / 25)));
      x.fillStyle = 'rgba(40,0,50,0.35)'; x.fillRect(0, 0, W, b); x.fillRect(0, H - b, W, b); x.fillRect(0, 0, b, H); x.fillRect(W - b, 0, b, H);
      if (ol === 2 && f60 % 97 < 4) { x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) x.fillRect(0, (f60 * 37 + i * 53) % H, W, 1); }
    }
    if (K.flash > 0) { x.globalAlpha = Math.min(0.7, K.flash); x.fillStyle = K.flashCol; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    // a tower: the lift between floors (a moment of black), and the floor you arrive on
    if (floorCard) {
      floorCard.t += dt; const t = floorCard.t;
      if (floorCard.lift && t < 0.45) { x.globalAlpha = 1 - t / 0.45; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      const a = t < 0.3 ? t / 0.3 : t > 1.9 ? Math.max(0, 1 - (t - 1.9) / 0.5) : 1;
      if (a > 0) { x.globalAlpha = a; K.text(floorCard.text, W / 2, H * 0.62, 2.2, '#e8e2d4', '#05060c'); if (floorCard.sub) K.text(floorCard.sub, W / 2, H * 0.62 + 14 * K.W / 480, 1, '#9aa4b8', '#05060c'); x.globalAlpha = 1; }
      if (t > 2.4) floorCard = null;
    }
  }
  const GLOWS = new Map();
  function glowSpr(col) {
    let c = GLOWS.get(col); if (c) return c;
    const [cv, x] = K.mk(64, 64), rgb = hexRGB(col).map(v => Math.round(v * 255)).join(','), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.18, 'rgba(' + rgb + ',0.55)'); gr.addColorStop(0.5, 'rgba(' + rgb + ',0.14)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); GLOWS.set(col, cv); return cv;
  }
  const GRAIN = [];
  function makeGrain(W, H) {
    GRAIN.length = 0;
    for (let k = 0; k < 4; k++) { const [c, x] = K.mk(W, H), im = x.createImageData(W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random(); if (v < 0.55) continue; const l = v > 0.975 ? 200 : 6; d[i] = l; d[i + 1] = l; d[i + 2] = l + 8; d[i + 3] = 255; } x.putImageData(im, 0, 0); GRAIN.push(c); }
  }
  function star(o, z, w, SC) { const a = P3(o.x, o.y, z); K.twinkle(a[0] - w * SC / 2, a[1] - 2 * SC, w * SC, 4 * SC, Math.round(o.x * 7 + o.y * 3)); }
  function heroFx(g, SC) {
    const p = g.p, Wp = Gm().weaponOf(g), f60 = K.frame, z = (p.el || 0) + 4.5, x = octx;
    const swinging = p.swingT > 0 || p.spinT > 0;
    if (swinging) {
      const L = K.WLOOK[Wp.id] || K.WLOOK.bat, a = K.batAngle(p, Wp), r0 = 2.5, r1 = p.spinT > 0 ? Wp.spin.r - 2 : Wp.reach - 1.5;
      const at = (an, r) => P3(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, z);
      const a0 = p.spinT > 0 ? a - 2.2 : p.swingA - Wp.arc / 2;
      for (let k = 0; k < 14; k++) { const aa = a0 + (a - a0) * k / 13, q = at(aa, r1 * 0.92); x.globalAlpha = 0.25 + 0.6 * k / 13; x.fillStyle = k > 10 ? '#ffffff' : L.sw; x.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 2); }
      x.globalAlpha = 1;
      const b0 = at(a, r0), b1 = at(a, r1);
      if (L.wavy) { let pr = b0; for (let k = 1; k <= 16; k++) { const t = k / 16, aa = a + Math.sin(t * 8 - f60 * 0.6) * 0.1 * t, q = at(aa, r0 + (r1 - r0) * t); K.line(pr[0], pr[1], q[0], q[1], '#101220', 0, 3); K.line(pr[0], pr[1], q[0], q[1], L.c, 0, 1); pr = q; } K.disc(pr[0], pr[1], 1.4, L.head); }
      else if (!rigOf((g.st.items.hat ? 'heroHat' : 'hero') + (Wp.id !== 'bat' ? '_' + Wp.id : ''))) { K.line(b0[0], b0[1], b1[0], b1[1], '#101220', 0, L.w + 2); K.line(b0[0], b0[1], b1[0], b1[1], L.c, 0, L.w); K.line(b0[0], b0[1], b0[0] + (b1[0] - b0[0]) * 0.25, b0[1] + (b1[1] - b0[1]) * 0.25, L.grip, 0, L.w); if (L.head) K.disc(b1[0], b1[1], 1.6, L.head); }
    }
    if (Wp.block && p.charging && !swinging && p.rollT <= 0) { const q = P3(p.x + Math.cos(p.face) * 4, p.y + Math.sin(p.face) * 4, z - 0.5), fx = Math.cos(p.face), fy = Math.sin(p.face), rx = (Math.abs(fy) * 4.6 + Math.abs(fx) * 1.6) * SC, ry = (Math.abs(fx) * 4.2 + Math.abs(fy) * 2.4) * SC * 0.8; K.ellipse(q[0], q[1], rx + 1, ry + 1, '#101220'); K.ellipse(q[0], q[1], rx, ry, '#3a5ab8'); K.ellipse(q[0] - rx * 0.3, q[1] - ry * 0.35, Math.max(1, rx * 0.3), Math.max(1, ry * 0.2), '#7a9ae8'); }
    if (p.charging && p.chargeT >= P.spin.charge && f60 % 8 < 4) { const q = P3(p.x + Math.cos(p.face + 0.9) * 4, p.y + Math.sin(p.face + 0.9) * 2, z + 3); K.disc(q[0], q[1], 1.5, '#fff6c0'); }
  }
  function foeTag(g, f, SC) {
    const f60 = K.frame, shape = K.foeShape(f, g), hz = (charTop(shape) + 1.5) + (f.F.fly ? 3 : 0), a = P3(f.x, f.y, (f.el || 0) + hz), xx = a[0];
    let top = a[1];
    const nm = foeName(g, f), dn = Math.hypot(f.x - g.p.x, f.y - g.p.y), na = nm ? clamp((64 - dn) / 12, 0, 1) : 0;
    if (na > 0) { octx.globalAlpha = na; K.text(nm, xx, top - 1, 0.8, '#ffb4a8', '#141626'); octx.globalAlpha = 1; top -= 4 * SC * na; }
    if (['wind', 'aim', 'windC', 'windT'].includes(f.st) && f60 % 8 < 6) K.text('!', xx, top - 2, 1.4, '#ff4030', '#141626');
    else if (f.waking && g.wakeT > 0) K.text('!', xx, top - 2 - Math.max(0, g.wakeT - 0.6) * 6 * SC, 1.2, '#ffe680', '#141626');
    if (na > 0) top += 4 * SC * na;
    if (f.stun > 0 || f.st === 'dazed' || f.st === 'stunned') for (let k = 0; k < 3; k++) { const aa = f60 / 8 + k * TAU / 3; octx.fillStyle = '#ffe680'; octx.fillRect(Math.round(xx + Math.cos(aa) * 3 * SC) - 1, Math.round(top + Math.sin(aa) * SC), 3, 1); octx.fillRect(Math.round(xx + Math.cos(aa) * 3 * SC), Math.round(top + Math.sin(aa) * SC) - 1, 1, 3); }
    if (!f.boss && f.hp < f.maxHp && f.ai !== 'relay' && f.ai !== 'phantom') { const w = Math.round(5 * SC), x0 = Math.round(xx - w / 2); octx.fillStyle = '#141626'; octx.fillRect(x0 - 1, Math.round(top) + 3, w + 2, 3); octx.fillStyle = '#ff5a5a'; octx.fillRect(x0, Math.round(top) + 4, Math.round(w * f.hp / f.maxHp), 1); }
    if ((f.disguised || f.masked) && Gm().seesTrue(g) && f60 % 50 < 30) { const e = P3(f.x, f.y, (f.el || 0) + charEye(shape)); octx.fillStyle = '#ffd23f'; octx.fillRect(Math.round(e[0] - 1.5), Math.round(e[1]), 1, 1); octx.fillRect(Math.round(e[0] + 1.5), Math.round(e[1]), 1, 1); }
  }
  // what a camera (or a night watchman) can see: its cone on the floor, cut off where a wall stops it; red, brighter when it has you
  function cones(g) {
    const G0 = Gm(), p = g.p, x = octx;
    for (const o of g.objs) {
      if (!o.d || !o.d.cam || !o.live || (o.k !== 'prop' && o.k !== 'npc')) continue;
      if (o.room ? o.room !== g.room : Math.hypot(o.x - p.x, o.y - p.y) > 150) continue;
      if (!G0.camOn(g, o)) continue;
      const cm = o.d.cam, a = G0.camAngle(g, o), L = cm.len || 36, hf = cm.half || 0.3, hot = (o.seenT || 0) > 0, z = (o.el || 0) + 0.4, N = 8, pts = [P3(o.x, o.y, z)];
      if (pts[0][2] >= 1) continue;
      let ok = true;
      for (let k = -N; k <= N && ok; k++) {
        const an = a + hf * k / N, dx = Math.cos(an), dy = Math.sin(an); let lo = 0, hi = L;
        if (!G0.los(g, o.x, o.y, o.x + dx * L, o.y + dy * L)) { for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (G0.los(g, o.x, o.y, o.x + dx * m, o.y + dy * m)) lo = m; else hi = m; } } else lo = L;
        const q = P3(o.x + dx * lo, o.y + dy * lo, z); if (q[2] >= 1) ok = false; pts.push(q);
      }
      if (!ok) continue;
      x.globalAlpha = hot ? 0.36 : 0.17; x.fillStyle = hot ? '#ff3028' : '#ff5a50';
      x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill();
      x.globalAlpha = hot ? 0.7 : 0.32; x.lineWidth = 1; x.strokeStyle = '#ff6a60'; x.stroke(); x.globalAlpha = 1;
    }
  }
  // the guide arrow: a small gold arrowhead over where the task you follow wants you to go (at the screen's edge if off it)
  function guide(g, ob, SC) {
    if (!ob || g.p.down) return;
    const W = K.W, H = K.H, f60 = K.frame, x = octx, q = P3(ob.x, ob.y, (ob.el || 0) + 15), tx = q[0], ty = q[1], bob = Math.sin(f60 / 7) * 1.4 * SC;
    const L = W * 0.08, R2x = W * 0.86, Tt = H * 0.16, B2 = H * 0.8, inView = q[2] < 1 && tx > L && tx < R2x && ty > Tt && ty < B2;
    const tri = (px0, py0, a, s2) => { const c = Math.cos(a), si = Math.sin(a), pts = [[s2, 0], [-s2 * 0.7, s2 * 0.75], [-s2 * 0.35, 0], [-s2 * 0.7, -s2 * 0.75]].map(([u, v]) => [px0 + u * c - v * si, py0 + u * si + v * c]); x.beginPath(); pts.forEach(([a1, b1], i) => i ? x.lineTo(a1, b1) : x.moveTo(a1, b1)); x.closePath(); x.globalAlpha = 0.8; x.lineWidth = Math.max(1, SC * 0.35); x.strokeStyle = '#141626'; x.stroke(); x.fillStyle = '#ffd23f'; x.fill(); x.globalAlpha = 1; };
    if (inView) { if (Math.hypot(ob.x - g.p.x, ob.y - g.p.y) > 10) tri(tx, ty + bob * 0.6, Math.PI / 2, 1.25 * SC); }
    else {
      const cx = W / 2, cy = H / 2; let dx = tx - cx, dy = ty - cy; if (q[2] >= 1) { dx = -dx; dy = -dy; }
      const k = Math.min(dx > 0 ? (R2x - cx) / dx : dx < 0 ? (L - cx) / dx : 1e9, dy > 0 ? (B2 - cy) / dy : dy < 0 ? (Tt - cy) / dy : 1e9), a = Math.atan2(dy, dx);
      tri(cx + dx * k - Math.cos(a) * 2 * SC, cy + dy * k - Math.sin(a) * 2 * SC, a, 1.4 * SC);
    }
  }
  function compass(g, SC) {
    if (!g.st.items.compass || g.p.down) return;
    const p = g.p; let best = null, bd = 1e9;
    for (const o of g.objs) { const hidden = (o.k === 'chest' && !o.open && Gm().cond(g, o.d.appear)) || (o.k === 'dig' && o.live) || (o.k === 'prop' && o.d && o.d.relay && !g.st.flags[o.d.relay]); if (!hidden) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; best = o; } }
    if (!best || bd < 14) return;
    const a = Math.atan2(best.y - p.y, best.x - p.x), pulse = 0.5 + 0.5 * Math.sin(K.frame / 9), r = 7 + pulse, q = P3(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, (p.el || 0) + 0.5), q2 = P3(p.x + Math.cos(a) * (r - 3), p.y + Math.sin(a) * (r - 3), (p.el || 0) + 0.5);
    octx.globalAlpha = 0.55 + pulse * 0.35; K.line(q2[0], q2[1], q[0], q[1], '#e8c860', 0, 2); K.disc(q[0], q[1], 1.5, '#e8c860'); octx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- the frame
  R.onEvent = function (e, g) {
    R2.onEvent(e, g);
    if (use2d) return;
    if (e.type === 'map') R.reset(g);
    if (e.type === 'pry' || e.type === 'secret') gen++;
  };
  R.reset = function (g) {
    if (use2d) return R2.reset(g);
    R2.reset(g); G = g; camInit = false; vign = 0; DRIPS.length = 0; lastPX = lastPY = null;
    if (chunkKey !== chunkSig(g)) clearChunks();
  };
  R.draw = function (g, dt, ui) {
    if (use2d) return R2.draw(g, dt, ui);
    ui = ui || {}; frameN++;
    K.tick(dt);
    if (G !== g) R.reset(g);
    K.ensureLV(g);
    const d = updateCamera(g, dt, ui);
    const look = setLook(g, d, dt);
    U.uTime.value = performance.now() / 1000 % 3600; U.uReflK.value = 1 / Math.tan(pitch);
    // a tower: only the floor you are on; the city far below; a card when you arrive
    const room = g.room ? Gm().roomById(g, g.room) : null, tw = !!look.tower && !ui.cam;
    if (tw && room) { const b = roomBox(room); U.uRoom.value.set((b[0] - 1) * T, (b[1] - 1) * T, (b[2] + 2) * T, (b[3] + 2) * T); U.uRoomHide.value = 1; U.uRoomK.value = 0; }
    else { U.uRoomHide.value = 0; U.uRoomK.value = 0; }
    backdrop.visible = tw; if (tw) { backdrop.position.set(camX, -(80 + look.fl * 7), camY); backdrop.material.uniforms.uHaze.value = clamp(0.3 + look.fl / 90, 0, 0.85); }
    if (tw && !ui.hide && (g.room !== lastRoom || g.mapId !== lastMap)) { const fl = floorNo(g); floorCard = { t: 0, lift: g.mapId === lastMap && lastRoom != null, text: fl <= 1 ? 'GROUND FLOOR' : 'FLOOR ' + fl, sub: D.maps[g.mapId].name }; if (floorCard.lift && root.Sfx && root.Sfx.ctx) try { root.Sfx.tone('sine', 880, 880, 0.5, 0.05); root.Sfx.tone('sine', 660, 660, 0.7, 0.04, 0.12); } catch (e) { /* no sound */ } }
    lastRoom = g.room; lastMap = g.mapId;
    K.stepParts(dt);
    K.ambStep(g, dt);
    stepSky(g, dt);
    if ((look.out || look.under) && look.dk > 0.6 && !ui.hide) { if (DIP.t > 0) DIP.t -= dt; else if ((DIP.next -= dt) <= 0) { DIP.t = 0.12 + Math.random() * 0.12; DIP.next = 35 + Math.random() * 40; if (root.Sfx) try { root.Sfx.play('buzz', 0.2); } catch (e) { /* no sound */ } } } else DIP.t = 0;
    stepWatcher(g, dt, look, ui);
    pace(dt);
    updateChunks(g, dt);
    drawEntities(g, ui);
    gatherLights(g, look.dk, look, dt);
    U.uFlashT.value = K.flashT;
    const p = g.p, pz = (p.el || 0);
    PV.set(p.x, pz + 5, standY(g, p)).project(camera);
    U.uPS.value.set((PV.x * 0.5 + 0.5) * bufW, (PV.y * 0.5 + 0.5) * bufH);
    U.uPR.value = ui.hide ? 0 : (indoor ? 34 : 32) * bufW / view;
    U.uPD.value = new THREE.Vector3(p.x, pz + 4, p.y).sub(camera.position).dot(camF) - 5;
    U.uPY.value = pz + 2.2; U.uCamF.value.copy(camF);
    shadowPass(look.sun);
    renderer.render(scene, camera);
    if (!ui.hide) droneStep(g, ui, look); else if (Drone.nodes && Drone.nodes.gD) droneStep(g, ui, look);
    drawOverlay(g, dt, ui, look);
  };

  // ---------------------------------------------------------------- holding 60 frames a second: the picture gets coarser when frames run slow
  let rsDyn = COARSE && !qs.get('res') ? Math.min(RS, 1.5) : RS; const PACE = { n: 0, slow: 0, good: 0, hold: 0 };   // (a phone starts a step lower: it has far more pixels than it has graphics chip)
  function pace(dt) {
    if (document.hidden || dt <= 0 || dt > 0.09) return;
    PACE.n++; if (dt > 1 / 52) PACE.slow++;
    if (PACE.n < 90) return;
    const slow = PACE.slow / PACE.n, lo = Math.max(1, RS * 0.55); PACE.n = 0; PACE.slow = 0;
    if (PACE.hold > 0) PACE.hold--;
    if (slow > 0.12 && rsDyn > lo) { rsDyn = Math.max(lo, rsDyn - 0.25); PACE.good = 0; PACE.hold = 40; R.resize(); }   // (sooner; and having dropped, it stays down for a minute: no see-sawing)
    else if (slow < 0.03 && rsDyn < RS && !PACE.hold && ++PACE.good >= 6) { rsDyn = Math.min(RS, rsDyn + 0.25); PACE.good = 0; R.resize(); }
  }
  R._dbg = { LW, PERF, get rs() { return rsDyn; }, WATCH, DIP, propQuads(kind) { const [k, m] = propKey(kind); return vdata(k, m).idx.length / 6; }, propSize, setCam(o) { Object.assign(CAM, o); camInit = false; }, visTop, tinfo, floorNo, towerLevels, get chunks() { return chunks; }, get camera() { return camera; }, get renderer() { return renderer; }, get scene() { return scene; }, get U() { return U; }, get shadowRT() { return shadowRT; }, get lightCam() { return lightCam; }, P3 };
  root.Render = R; root.Render2D = R2;
})(window);
