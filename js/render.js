// ============================================================================
// FLAT EARTH: drawing only (the pixel-voxel look of Contrail and Secret Island).
// A small canvas (~2.1 art px per world unit) scaled up by whole device pixels.
// The disc is baked once into a top layer + a crust layer (the side of the world, seen
// from slightly above) and patched tile by tile as the edge crumbles. Fighters, blocks
// and pickups are voxel models pre-rendered into sprites (16 facings) and drawn
// back to front. Below the disc: space, and the world turtle. Nothing here changes the game.
// World -> art px: X(x) = x * S - ax0. Heights: z * S * ZK.
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, TAU = Math.PI * 2, TT = C.T, F = C.fighter;
  const ART = { width: 400, minPx: 2 }, ZK = 0.8;
  const R = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const Gm = () => root.Game;

  // ---------------------------------------------------------------- canvas
  let cv, ctx, W = 400, H = 185, px = 2, S = 0, frame = 0;
  R.init = function (canvas) { cv = canvas; ctx = cv.getContext('2d'); R.resize(); };
  R.resize = function () {
    const dpr = Math.max(1, root.devicePixelRatio || 1), iw = root.innerWidth, ih = root.innerHeight;
    const devW = iw * dpr, devH = ih * dpr, long = Math.max(devW, devH * 1.6);
    px = Math.max(ART.minPx, Math.round(long / ART.width));
    W = Math.ceil(devW / px); H = Math.ceil(devH / px);
    const s2 = Math.max(W, H * 1.9) / C.view.w;
    if (Math.abs(s2 - S) > 1e-6) { S = s2; rebuild(); }
    cv.width = W; cv.height = H;
    cv.style.width = (W * px / dpr) + 'px'; cv.style.height = (H * px / dpr) + 'px';
    ctx.imageSmoothingEnabled = false;
  };
  R.size = () => ({ W, H, px, S });
  let ax0 = 0, ay0 = 0;
  const X = x => x * S - ax0, Y = y => y * S - ay0;
  R.worldToScreen = (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + X(x) / W * r.width, y: r.top + Y(y) / H * r.height }; };
  R.screenScale = () => { const r = cv.getBoundingClientRect(); return S * r.width / W; };   // CSS px per world unit

  // ---------------------------------------------------------------- pixel primitives
  function disc(x, y, r, col) {
    const cx = Math.round(x), cy = Math.round(y);
    ctx.fillStyle = col;
    if (r < 0.75) { ctx.fillRect(cx, cy, 1, 1); return; }
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) { if (Math.abs(dy) > r) continue; const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.35); ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
  }
  function ellipse(x, y, rx, ry, col) {
    const cx = Math.round(x), cy = Math.round(y), ri = Math.ceil(ry);
    ctx.fillStyle = col;
    for (let dy = -ri; dy <= ri; dy++) { const u = dy / ry; if (Math.abs(u) > 1) continue; const w = Math.floor(rx * Math.sqrt(1 - u * u) + 0.35); ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
  }
  function ring(x, y, r, col, ky, frac, a0) {
    const cx = Math.round(x), cy = Math.round(y), n = Math.max(12, Math.round(r * 6.3)), k = ky || 1, m = frac == null ? n : Math.round(n * frac);
    ctx.fillStyle = col;
    for (let i = 0; i < m; i++) { const a = (a0 == null ? -Math.PI / 2 : a0) + i / n * TAU; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * k), 1, 1); }
  }
  function line(x0, y0, x1, y1, col, dash, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), ww = w || 1;
    ctx.fillStyle = col;
    for (let i = 0; i <= n; i++) { if (dash && Math.floor(i / dash) % 2) continue; ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), ww, ww); }
  }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const FONT = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
    '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
    'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110', 'E': '111100110100111',
    'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'K': '101101110101101',
    'L': '100100100100111', 'M': '101111111101101', 'N': '110101101101101', 'O': '010101101101010', 'P': '110101110100100',
    'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010', 'U': '101101101101111', 'V': '101101101101010',
    'W': '101101111111101', 'X': '101101010101101', 'Y': '101101010010010', 'Z': '111001010100111', 'J': '001001001101010',
    '+': '000010111010000', '!': '010010010000010', '.': '000000000000010', '-': '000000111000000', '%': '101001010100101',
    ' ': '000000000000000', '?': '111001011000010', 'Q': '010101101110011', ':': '000010000010000', '/': '001001010100100',
  };
  const tk = k => Math.max(1, Math.round(k * W / ART.width));
  function text(s, x, y, k, col, outline) {
    s = String(s).toUpperCase(); k = tk(k);
    const w = s.length * 4 * k - k, ox = Math.round(x - w / 2), oy = Math.round(y - 2.5 * k);
    const draw = (dx, dy, col2) => {
      ctx.fillStyle = col2;
      for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; for (let b = 0; b < 15; b++) if (gl[b] === '1') ctx.fillRect(ox + dx + i * 4 * k + (b % 3) * k, oy + dy + Math.floor(b / 3) * k, k, k); }
    };
    if (outline) { draw(-1, 0, outline); draw(1, 0, outline); draw(0, -1, outline); draw(0, 1, outline); draw(1, 1, outline); draw(-1, 1, outline); draw(0, 2, outline); }
    draw(0, 0, col);
  }

  // ---------------------------------------------------------------- noise + colour
  function hash2(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tint = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
  const INK = [16, 18, 30];

  // ---------------------------------------------------------------- voxel models (shared with Secret Island)
  function voxModel(f, hw, hh, hz) {
    const hx = Math.ceil(hw * S) + 1, hy = Math.ceil(hh * S) + 1, GW = hx * 2 + 1, GH = hy * 2 + 1, NZ = Math.max(2, Math.round(hz * S * ZK));
    const vox = [];
    for (let k = 0; k < NZ; k++) {
      const z = (k + 0.5) / (S * ZK), plane = new Array(GW * GH);
      for (let jy = 0; jy < GH; jy++) { const y = (jy - hy) / S; for (let i = 0; i < GW; i++) plane[jy * GW + i] = f((i - hx) / S, y, z); }
      vox.push(plane);
    }
    const top = new Int16Array(GW * GH).fill(-1);
    for (let p = 0; p < GW * GH; p++) for (let k = NZ - 1; k >= 0; k--) if (vox[k][p]) { top[p] = k; break; }
    const Tp = (i, jy) => (i < 0 || jy < 0 || i >= GW || jy >= GH) ? -2 : top[jy * GW + i];
    const slices = [], outl = [];
    for (let k = 0; k < NZ; k++) {
      const [c, x] = mk(GW, GH), [oc, ox] = mk(GW + 2, GH + 2);
      const img = x.createImageData(GW, GH), d = img.data, oimg = ox.createImageData(GW + 2, GH + 2), od = oimg.data;
      const dot = (i, j) => { const o = (j * (GW + 2) + i) * 4; od[o] = INK[0]; od[o + 1] = INK[1]; od[o + 2] = INK[2]; od[o + 3] = 255; };
      for (let jy = 0; jy < GH; jy++) for (let i = 0; i < GW; i++) {
        const col = vox[k][jy * GW + i]; if (!col) continue;
        let f2 = 0.74 + 0.26 * k / (NZ - 1);
        if (k === NZ - 1 || !vox[k + 1][jy * GW + i]) f2 *= 1.1 + clamp((Tp(i + 1, jy) - Tp(i - 1, jy)) * 0.06 + (Tp(i, jy + 1) - Tp(i, jy - 1)) * 0.03, -0.2, 0.16);
        else f2 *= 0.88;
        if (col[4]) f2 = 1;
        const o = (jy * GW + i) * 4;
        d[o] = Math.min(255, col[0] * f2); d[o + 1] = Math.min(255, col[1] * f2); d[o + 2] = Math.min(255, col[2] * f2); d[o + 3] = col[3] == null ? 255 : col[3];
        if (col[3] == null || col[3] > 200) { dot(i + 1, jy + 1); dot(i, jy + 1); dot(i + 2, jy + 1); dot(i + 1, jy); dot(i + 1, jy + 2); }
      }
      x.putImageData(img, 0, 0); ox.putImageData(oimg, 0, 0);
      slices.push(c); outl.push(oc);
    }
    return { slices, outl, w: GW, h: GH, n: NZ };
  }
  function drawStack(m, x, y, a, c2) {
    const c = c2 || ctx, n = m.n, rot = a + Math.PI / 2, ca = Math.cos(rot), sa = Math.sin(rot), X0 = Math.round(x), Y0 = Math.round(y);
    for (let pass = 0; pass < 2; pass++) {
      const imgs = pass ? m.slices : m.outl, off = pass ? 0 : 1;
      for (let i = 0; i < n; i++) { c.setTransform(ca, sa, -sa, ca, X0, Y0 - i); c.drawImage(imgs[i], -m.w / 2 - off, -m.h / 2 - off); }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function bakeStack(m, a) {
    const D = Math.ceil(Math.hypot(m.w, m.h)) + 3, [can, x] = mk(D, D + m.n);
    drawStack(m, D / 2, D / 2 + m.n, a, x);
    return { can, ox: Math.round(D / 2), oy: Math.round(D / 2 + m.n) };
  }

  // ---------------------------------------------------------------- heroes (facing -y, standing at the origin)
  // o: h, legs, shoe, body / bodyFn, arm, skin, head (fn) / headR, extra, fr (0 stand, 1-2 walk, 3 arms up)
  function person(o) {
    const h = o.h, st = o.fr === 1 ? 0.5 : o.fr === 2 ? -0.5 : 0, up = o.fr === 3, bw = o.bw || 1.15, hr = o.headR || 1.2;
    return (x, y, z) => {
      const ax = Math.abs(x);
      if (o.extra) { const e = o.extra(x, y, z, up); if (e) return e; }
      if (z < h * 0.38) { for (const s of [-1, 1]) { const sy = up ? s * Math.sin(z * 2.2) * 0.6 : s * st; if (Math.abs(x - s * bw * 0.52) < 0.5 && Math.abs(y - sy) < 0.6) return z < 0.55 ? (o.shoe || [30, 26, 24]) : o.legs; } return null; }
      if (z < h * 0.74) {
        if (ax < bw && Math.abs(y) < 0.85) return o.bodyFn ? o.bodyFn(x, y, z) : o.body;
        if (!up && ax >= bw && ax < bw + 0.6 && z > h * 0.44) { const ay = -st * Math.sign(x) * 0.9; if (Math.abs(y - ay) < 0.5) return z < h * 0.5 ? o.skin : o.arm; }
      }
      if (up && ax >= bw && ax < bw + 0.6 && z > h * 0.6 && z < h * 1.12 && Math.abs(y) < 0.5) return z > h * 1.02 ? o.skin : o.arm;
      if (o.head) { const hcol = o.head(x, y, z); if (hcol !== undefined) return hcol; }
      else if (Math.hypot(x, y, (z - h * 0.86) * 1.05) < hr) return o.skin;
      return null;
    };
  }
  const scaled = (f, k) => (x, y, z) => f(x / k, y / k, z / k);
  const SKIN = [236, 196, 160];
  const HEROSHAPE = {
    truther: fr => {
      const h = 7;
      return person({ h, fr, legs: [64, 92, 150], shoe: [70, 50, 36], skin: SKIN, arm: [196, 50, 44],
        bodyFn: (x, y, z) => ((Math.floor(x * 2.2 + 9) + Math.floor(z * 2.2)) & 1) ? [196, 50, 44] : (((Math.floor(x * 2.2 + 9) ^ Math.floor(z * 2.2)) & 2) ? [70, 22, 26] : [150, 34, 34]),
        head: (x, y, z) => {
          if (Math.hypot(x, y, (z - h * 0.86) * 1.05) < 1.2) return (y < -0.85 && Math.abs(z - h * 0.87) < 0.18 && Math.abs(x) > 0.25 && Math.abs(x) < 0.7) ? [30, 24, 20] : (y < -0.8 && Math.abs(z - h * 0.8) < 0.14 && Math.abs(x) < 0.4 ? [120, 70, 50] : SKIN);
          const r = Math.hypot(x, y), hz = z - h * 0.93;                                         // the tinfoil hat
          if (hz > 0 && hz < 2.6 && r < 1.35 * (1 - hz / 2.7)) { const n = hash2(Math.floor(x * 3 + 20), Math.floor(y * 3 + 20), Math.floor(z * 3)); return n > 0.82 ? [255, 255, 255, 255, 1] : n > 0.4 ? [206, 212, 222] : [160, 166, 178]; }
          return undefined;
        },
        extra: (x, y, z, up) => {
          if (up) return null;
          if (x > 1.2 && x < 1.9 && y < -0.3 && y > -2.4 && z > h * 0.44 && z < h * 0.6) return y < -2.0 ? [120, 255, 250, 255, 1] : (z > h * 0.54 ? [255, 160, 60] : [230, 110, 40]);   // blaster
          return null;
        } });
    },
    agent: fr => {
      const h = 7.2;
      return person({ h, fr, legs: [28, 30, 38], shoe: [10, 10, 12], skin: [226, 188, 152], arm: [28, 30, 38],
        bodyFn: (x, y, z) => { const ax = Math.abs(x); if (y < -0.55 && ax < 0.36 && z > h * 0.5) return ax < 0.12 ? [16, 16, 20] : [240, 240, 244]; return [28, 30, 38]; },
        head: (x, y, z) => {
          if (Math.hypot(x, y, (z - h * 0.86) * 1.05) >= 1.2) return undefined;
          if (y < -0.55 && Math.abs(z - h * 0.88) < 0.22 && Math.abs(x) < 1.05) return y < -1.0 && Math.abs(x - 0.45) < 0.12 && z > h * 0.89 ? [200, 220, 255, 255, 1] : [8, 8, 12];   // shades
          if (z > h * 0.93 && y > -0.9) return [24, 20, 18];
          return [226, 188, 152];
        },
        extra: (x, y, z, up) => {
          if (up) return null;
          if (x > 1.25 && x < 1.85 && y < -0.2 && y > -3.0 && z > h * 0.45 && z < h * 0.57) return y < -2.6 ? [40, 40, 46] : z > h * 0.52 ? [96, 96, 108] : [62, 62, 72];   // shotgun
          return null;
        } });
    },
    grey: fr => {
      const h = 6.8, sk = [168, 182, 196];
      return person({ h, fr, bw: 0.95, legs: [140, 150, 168], shoe: [90, 96, 110], skin: sk, arm: [140, 150, 168],
        bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && Math.abs(z - h * 0.62) < 0.3) ? [120, 255, 140, 255, 1] : [140, 150, 168],
        head: (x, y, z) => {
          const hz = z - h * 0.9;
          if (Math.hypot(x / 1.3, y / 1.2, hz / (hz > 0 ? 1.45 : 1.05)) >= 1.3) return undefined;
          const ax = Math.abs(x);
          if (y < -0.7 && Math.abs(hz + 0.05 - (ax - 0.55) * 0.35) < 0.36 && ax > 0.2 && ax < 1.05) return (ax > 0.55 && ax < 0.75 && hz > 0.1) ? [220, 240, 255, 255, 1] : [6, 6, 10];   // big eyes
          return sk;
        },
        extra: (x, y, z, up) => {
          if (up) return null;
          if (x > 1.0 && x < 1.6 && y < -0.2 && y > -2.2 && z > h * 0.46 && z < h * 0.58) return y < -1.8 ? [130, 255, 140, 255, 1] : [210, 214, 226];   // ray gun
          if (x > 0.9 && x < 1.7 && Math.abs(y + 1.5) < 0.18 && z > h * 0.4 && z < h * 0.64) return [180, 186, 200];
          return null;
        } });
    },
    bigfoot: fr => scaled(person({ h: 7.2, fr, bw: 1.35, legs: [110, 74, 44], shoe: [70, 48, 30], skin: [170, 130, 96], arm: [120, 82, 50],
      bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.6 && z > 3.4 && z < 4.9) ? [150, 112, 80] : (hash2(Math.floor(x * 3 + 20), Math.floor(y * 3 + 20), Math.floor(z * 3)) > 0.7 ? [96, 64, 38] : [124, 84, 50]),
      headR: 1.35,
      head: (x, y, z) => {
        if (Math.hypot(x, y * 1.05, (z - 6.3) * 1.0) >= 1.4) return undefined;
        if (y < -0.75 && Math.abs(z - 6.25) < 0.55 && Math.abs(x) < 0.85) return (Math.abs(z - 6.45) < 0.13 && Math.abs(Math.abs(x) - 0.4) < 0.13) ? [16, 12, 10] : [176, 136, 104];
        return hash2(Math.floor(x * 3 + 20), Math.floor(y * 3 + 20), Math.floor(z * 3)) > 0.7 ? [96, 64, 38] : [124, 84, 50];
      },
      extra: (x, y, z, up) => (!up && Math.hypot(x - 1.9, y + 0.9, z - 3.6) < 0.85) ? (hash2(Math.floor(x * 4 + 20), Math.floor(y * 4 + 20), Math.floor(z * 4)) > 0.5 ? [140, 136, 130] : [110, 106, 102]) : null,   // a rock in hand
    }), 1.22),
  };
  const HERO_BOX = { truther: [2.6, 3.2, 10], agent: [2.6, 3.6, 8.6], grey: [2.6, 3, 10.2], bigfoot: [3.4, 3.4, 10.2],
    lizard: [2.6, 4.4, 9.2], brute: [3.6, 5.4, 11.2], spitter: [2.6, 4.4, 9.2], drone: [2.4, 2.8, 9.4], scales: [4.6, 7.6, 15.5], zorp: [5.2, 5.2, 13.5], king: [5.2, 7.8, 17.5] };

  // ---- the island's guards: lizard people and greys
  function lizardMan(o) {
    const h = 7;
    return person({ h, fr: o.fr, bw: o.bw, legs: o.uni2 || o.uni, shoe: [40, 34, 28], skin: o.skin, arm: o.uni,
      bodyFn: o.bodyFn || ((x, y, z) => Math.abs(z - h * 0.42) < 0.22 ? [40, 34, 28] : o.uni),
      headR: 1.15,
      head: (x, y, z) => {
        const hz = z - h * 0.86, inHead = Math.hypot(x, y * 0.95, hz * 1.05) < 1.15;
        const snout = y < -0.55 && y > -2.0 && Math.abs(x) < 0.62 - (-y - 0.55) * 0.12 && hz > -0.55 && hz < 0.2;
        if (!inHead && !snout) return undefined;
        if (o.shades && inHead && y < -0.5 && Math.abs(hz - 0.3) < 0.22 && Math.abs(x) < 1.05) return [10, 10, 14];
        if (inHead && y < -0.55 && Math.abs(hz - 0.3) < 0.2 && Math.abs(x) > 0.35 && Math.abs(x) < 0.85) return Math.abs(Math.abs(x) - 0.6) < 0.09 ? [16, 12, 10] : [255, 214, 60, 255, 1];
        if (snout && y < -1.8 && Math.abs(x) < 0.25 && hz > -0.1) return [30, 40, 26];
        if (snout && hz < -0.32) return o.skin2;
        return ((Math.floor(x * 2.4 + 9) + Math.floor(z * 2.4) + Math.floor(y * 2.4 + 9)) % 3 === 0) ? o.skin2 : o.skin;
      },
      extra: (x, y, z, up) => {
        if (y > 0.6 && y < 3.4 && z > 0.3 && z < 2.2 - (y - 0.6) * 0.5 && Math.abs(x) < 0.55 - (y - 0.6) * 0.12) return o.skin;   // tail
        return o.extra ? o.extra(x, y, z, up, h) : null;
      } });
  }
  function greyHead(h, sk) {
    return (x, y, z) => {
      const hz = z - h * 0.9;
      if (Math.hypot(x / 1.3, y / 1.2, hz / (hz > 0 ? 1.45 : 1.05)) >= 1.3) return undefined;
      const ax = Math.abs(x);
      if (y < -0.7 && Math.abs(hz + 0.05 - (ax - 0.55) * 0.35) < 0.36 && ax > 0.2 && ax < 1.05) return (ax > 0.55 && ax < 0.75 && hz > 0.1) ? [220, 240, 255, 255, 1] : [6, 6, 10];
      return sk;
    };
  }
  function zorpShape() {
    const sk = [170, 184, 198];
    return (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 1.6) {                                                                                   // his little saucer
        if (r < 3.0 - Math.abs(z - 0.8) * 1.3) { if (Math.abs(z - 0.8) < 0.22 && r > 2.2) return (Math.floor((Math.atan2(y, x) + 4) * 3) % 2) ? [255, 230, 90, 255, 1] : [110, 255, 160, 255, 1]; return z > 0.8 ? [196, 202, 216] : [120, 126, 140]; }
        return null;
      }
      if (z < 4.2 && z > 1.4 && Math.abs(x) < 0.85 && Math.abs(y) < 0.6) return (y < -0.45 && Math.abs(x) < 0.3 && z > 3) ? [120, 255, 140, 255, 1] : [90, 60, 130];
      if (z > 1.8 && z < 4.3 && y > 0.4 && y < 0.95 && Math.abs(x) < 1.35) return [150, 40, 70];          // cape
      if (z > 2.4 && z < 3.6 && Math.abs(x) > 0.85 && Math.abs(x) < 1.3 && Math.abs(y) < 0.4) return sk;
      const hz = z - 5.2;
      if (Math.hypot(x / 1.35, y / 1.2, hz / (hz > 0 ? 1.5 : 1.05)) < 1.3) { const ax = Math.abs(x); if (y < -0.7 && Math.abs(hz + 0.05 - (ax - 0.55) * 0.35) < 0.36 && ax > 0.2 && ax < 1.05) return (ax > 0.55 && ax < 0.75 && hz > 0.1) ? [220, 240, 255, 255, 1] : [6, 6, 10]; return sk; }
      return null;
    };
  }
  const gun = (x, y, z, h, tip, body) => (x > 1.1 && x < 1.7 && y < -0.2 && y > -1.9 && z > h * 0.45 && z < h * 0.58) ? (y < -1.6 ? tip : body) : null;
  Object.assign(HEROSHAPE, {
    lizard: fr => lizardMan({ fr, skin: [98, 176, 86], skin2: [70, 140, 64], uni: [92, 104, 64], uni2: [70, 80, 48],
      extra: (x, y, z, up, h) => up ? null : gun(x, y, z, h, [255, 120, 80, 255, 1], [60, 60, 66]) }),
    brute: fr => scaled(lizardMan({ fr, bw: 1.5, skin: [72, 132, 66], skin2: [52, 104, 50], uni: [96, 98, 108], uni2: [60, 62, 70],
      bodyFn: (x, y, z) => (y < -0.5 && z > 3.2 && z < 5) ? (Math.abs(x) < 0.15 ? [80, 80, 90] : [150, 154, 164]) : [96, 98, 108],
      extra: (x, y, z, up, h) => {
        if (y > 0.7 && y < 1.4 && Math.abs(x) < 0.25 && z > 3.4 && z < 6.4 && (Math.floor(z * 2) % 2)) return [230, 220, 180];   // back spikes
        if (!up && x > 1.5 && x < 2.2 && y < -0.2 && y > -3.0 && z > h * 0.45 && z < h * 0.57) return y < -2.6 ? [40, 40, 46] : [90, 70, 50];
        return null;
      } }), 1.2),
    spitter: fr => lizardMan({ fr, skin: [150, 206, 92], skin2: [112, 170, 70], uni: [112, 72, 142], uni2: [80, 50, 104],
      extra: (x, y, z, up, h) => (y > 0.75 && y < 1.75 && Math.abs(x) < 0.8 && z > h * 0.4 && z < h * 0.74) ? (z > h * 0.68 ? [80, 90, 96] : [120, 255, 100, 255, 1]) : null }),
    drone: fr => scaled(person({ h: 6.4, fr, bw: 0.9, legs: [70, 50, 110], shoe: [40, 30, 70], skin: [176, 186, 196], arm: [70, 50, 110],
      bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && Math.abs(z - 3.9) < 0.3) ? [255, 80, 80, 255, 1] : [70, 50, 110],
      head: greyHead(6.4, [176, 186, 196]),
      extra: (x, y, z, up) => {
        if (Math.abs(x) < 0.14 && Math.abs(y) < 0.14 && z > 7.0 && z < 8.3) return z > 7.9 ? [255, 60, 60, 255, 1] : [120, 120, 130];   // antenna
        if (!up && x > 0.95 && x < 1.5 && y < -0.2 && y > -2.0 && z > 2.9 && z < 3.7) return y < -1.7 ? [130, 255, 140, 255, 1] : [200, 204, 216];
        return null;
      } }), 0.95),
    scales: fr => scaled(lizardMan({ fr, shades: true, skin: [92, 160, 80], skin2: [64, 124, 58], uni: [70, 80, 50], uni2: [50, 58, 36],
      bodyFn: (x, y, z) => (y < -0.6 && x < -0.2 && x > -0.9 && Math.abs(z - 4.6) < 0.35) ? ((Math.floor(x * 5 + 9) & 1) ? [255, 210, 70] : [220, 40, 40]) : (Math.abs(z - 2.95) < 0.22 ? [40, 34, 28] : [70, 80, 50]),
      extra: (x, y, z, up, h) => {
        const hz = z - h * 0.86;
        if (hz > 0.75 && hz < 1.25 && Math.hypot(x + 0.25, y) < 1.25) return [190, 30, 40];                 // beret
        return up ? null : gun(x, y, z, h, [255, 120, 80, 255, 1], [50, 50, 56]);
      } }), 1.7),
    zorp: () => scaled(zorpShape(), 1.6),
    king: fr => scaled(lizardMan({ fr, skin: [86, 168, 90], skin2: [60, 128, 66], uni: [120, 50, 150], uni2: [90, 36, 110],
      bodyFn: (x, y, z) => (y < -0.55 && Math.abs(x) < 0.5 && z > 4.2 && z < 4.6) ? [255, 210, 70] : [120, 50, 150],
      extra: (x, y, z, up, h) => {
        const hz = z - h * 0.86, r = Math.hypot(x, y), a = Math.atan2(y, x);
        if (hz > 0.8 && hz < 1.3 + (Math.cos(a * 5) > 0.4 ? 0.6 : 0) && r < 1.0 && r > 0.55) return [255, 210, 70];   // crown
        if (y > 0.7 && y < 1.3 && Math.abs(x) < 1.5 && z > 1.0 && z < h * 0.74) return [150, 30, 50];                  // cape
        if (!up && x > 1.2 && x < 1.55 && Math.abs(y + 0.3) < 0.17 && z < h * 0.85) return z > h * 0.75 ? [255, 214, 80, 255, 1] : [200, 160, 60];   // sceptre
        return null;
      } }), 1.75),
  });

  // blocks, pickups, the pole
  const BLOCK = {
    1: dmg => (x, y, z) => {                                                                        // stone (mossy top)
      if (Math.abs(x) > 2 || Math.abs(y) > 2 || z > 5.2) return null;
      if (dmg && hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), Math.floor(z * 2)) < 0.13) return null;
      const n = hash2(Math.floor(x * 1.6 + 9), Math.floor(y * 1.6 + 9), Math.floor(z * 1.6));
      if (z > 4.4 && vnoise(x + 9, y + 9, 3) > 0.45) return n > 0.5 ? [96, 160, 76] : [76, 138, 62];
      return n > 0.66 ? [150, 150, 158] : n > 0.33 ? [128, 128, 138] : [112, 112, 122];
    },
    2: dmg => (x, y, z) => {                                                                        // crate
      if (Math.abs(x) > 1.8 || Math.abs(y) > 1.8 || z > 3.6) return null;
      if (dmg && hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), Math.floor(z * 2)) < 0.16) return null;
      const ax = Math.abs(x), ay = Math.abs(y);
      if (ax > 1.45 || ay > 1.45 || z < 0.4 || z > 3.2) return (ax > 1.45 && ay > 1.45) || z > 3.2 || z < 0.4 ? [120, 78, 40] : [160, 108, 56];
      if (z > 3.0 && Math.abs(x - y) < 0.35) return [120, 78, 40];
      return Math.floor(z * 1.6) % 2 ? [196, 140, 76] : [180, 126, 66];
    },
  };
  Object.assign(BLOCK, {
    3: dmg => (x, y, z) => {                                                                        // palm tree
      const tx = x - Math.sin(z * 0.25) * 0.5;
      if (z < 9.6 && Math.hypot(tx, y) < 0.65) return Math.floor(z * 1.5) % 2 ? [134, 94, 54] : [112, 78, 44];
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (z > 8.6 && z < 10.4 - r * 0.32 && z > 9.6 - r * 0.6 && r < 4.6 && Math.cos(a * 5 + 0.5) > 0.15) return r > 3.4 ? [56, 128, 50] : [80, 160, 64];
      if (!dmg && (Math.hypot(x - 0.6, y, z - 9) < 0.55 || Math.hypot(x + 0.3, y - 0.5, z - 9) < 0.55)) return [96, 66, 36];   // coconuts
      return null;
    },
    4: dmg => (x, y, z) => {                                                                        // metal wall
      if (Math.abs(x) > 2 || Math.abs(y) > 2 || z > 5.2) return null;
      if (dmg && hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), Math.floor(z * 2)) < 0.12) return null;
      if (z > 4.6) return ((Math.floor((x + y) * 1.4 + 20)) & 1) ? [240, 200, 40] : [30, 30, 36];
      if (Math.abs(Math.abs(x) - 1.6) < 0.25 && Math.abs(Math.abs(y) - 1.6) < 0.25) return [190, 196, 206];
      return z < 0.6 ? [70, 76, 86] : [120, 128, 140];
    },
    5: dmg => (x, y, z) => {                                                                        // big stone pillar (2x2 tiles)
      if (Math.abs(x) > 2.1 || Math.abs(y) > 2.1 || z > 9) return null;
      const n = hash2(Math.floor(x * 1.5 + 9), Math.floor(y * 1.5 + 9), Math.floor(z * 1.5));
      if (z > 8.2) return [176, 168, 150];
      return Math.floor(z * 0.9) % 2 ? (n > 0.5 ? [150, 142, 128] : [136, 128, 116]) : (n > 0.5 ? [160, 152, 136] : [146, 138, 124]);
    },
  });
  const PICK = {
    donut: (x, y, z) => { const r = Math.hypot(x, y); if (r > 1.9 || r < 0.65 || z > 1.4) return null; if (z > 0.75) return hash2(Math.floor(x * 4 + 20), Math.floor(y * 4 + 20), 3) > 0.84 ? [[120, 220, 255], [255, 240, 90], [255, 255, 255]][Math.floor(hash2(Math.floor(x * 4 + 20), Math.floor(y * 4 + 20), 5) * 3)] : [255, 120, 180]; return [222, 168, 100]; },
    battery: (x, y, z) => { if (Math.abs(x) > 1.0 || Math.abs(y) > 0.8 || z > 3.4) return null; if (z > 3.0) return Math.abs(x) < 0.4 ? [200, 200, 210] : null; if (Math.abs(x) < 0.25 && z > 1.0 && z < 2.6 && y < -0.6) return [255, 255, 120, 255, 1]; return z > 2.2 ? [60, 220, 100] : [40, 160, 70]; },
    pole: (x, y, z) => { const r = Math.hypot(x, y); if (z < 6 && r < 0.45) return Math.floor(z * 1.4) % 2 ? [230, 40, 50] : [250, 250, 250]; if (z >= 6 && z < 7 && r < 0.75) return [255, 214, 70]; return null; },
  };

  // ---------------------------------------------------------------- sprite caches
  let models = {}, baked = new Map(), LV = null;
  function sprite(key, make, a) { let s = baked.get(key); if (!s) { s = bakeStack(make(), a); baked.set(key, s); } return s; }
  const mod = (k, f) => models[k] || (models[k] = f());
  const fi = (a, n) => ((Math.round(a / (TAU / n)) % n) + n) % n;
  const HS = 1.22;   // heroes are drawn a little bigger than their hitbox, so they read on a phone
  const heroSpr = (hero, a, fr) => { const k = fi(a, 16), B = HERO_BOX[hero]; return sprite('h' + hero + k + fr, () => mod('h' + hero + fr, () => voxModel(scaled(HEROSHAPE[hero](fr), HS), B[0] * HS, B[1] * HS, B[2] * HS)), k * TAU / 16); };
  const blockSpr = (type, dmg) => sprite('b' + type + dmg, () => type === 3 ? voxModel(BLOCK[type](dmg), 5, 5, 11) : voxModel(BLOCK[type](dmg), 2.2, 2.2, type === 5 ? 9.2 : 5.4), -Math.PI / 2);
  const pickSpr = kind => sprite('p' + kind, () => voxModel(PICK[kind], 2.2, 2.2, kind === 'pole' ? 7.2 : 3.6), -Math.PI / 2 + 0.4);
  function rebuild() { models = {}; baked = new Map(); LV = null; turtle = null; }
  R.heroSprite = (hero, a, fr) => heroSpr(hero, a == null ? Math.PI / 2 : a, fr || 0);

  // ---------------------------------------------------------------- the disc: top layer + crust, patched as tiles fall
  const GRASS = { a: [104, 172, 84], b: [88, 154, 72], c: [122, 190, 98] }, SAND = [206, 182, 128], ICE = [[222, 238, 250], [200, 224, 244], [236, 246, 255]];
  const CRUST = [[INK], [[132, 92, 56], [118, 82, 50]], [[104, 92, 86], [92, 82, 78]], [[78, 68, 70], [68, 60, 64]], [[52, 46, 54], [44, 40, 48]]];
  const WET = [[[70, 150, 170], [62, 140, 160]], [[52, 128, 160], [46, 118, 150]]];
  const ISLE_CRUST = {
    beach: [[INK], [[200, 176, 124], [186, 160, 110]], [[150, 128, 92], [138, 116, 84]], ...WET],
    rock: [[INK], [[128, 116, 100], [116, 104, 90]], [[100, 90, 80], [90, 82, 72]], ...WET],
    metal: [[INK], [[110, 116, 128], [96, 102, 114]], [[70, 76, 88], [60, 66, 78]], ...WET],
  };
  Object.assign(ISLE_CRUST, { docks: ISLE_CRUST.beach, jungle: ISLE_CRUST.beach, crop: ISLE_CRUST.beach, cliffs: ISLE_CRUST.rock, fort: ISLE_CRUST.rock, throne: ISLE_CRUST.rock,
    base: ISLE_CRUST.metal, hangar: ISLE_CRUST.metal, lab: ISLE_CRUST.metal, ufo: ISLE_CRUST.metal });
  const PLANK = [[170, 122, 74], [152, 106, 62], [186, 136, 84]];
  const narrowAt = (g, wx, wy) => { const G0 = Gm(), w = TT * 2.3; const h = !G0.ground(g, wx - w, wy) && !G0.ground(g, wx + w, wy), v = !G0.ground(g, wx, wy - w) && !G0.ground(g, wx, wy + w); return h ? 'v' : v ? 'h' : null; };
  function islandCol(g, wx, wy, bx, by) {
    const th = g.theme, dz = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 - 0.47, e = Gm().edgeAt(g, wx, wy) + vnoise(wx / 4, wy / 4, 12) * 4 - 2;
    const n = vnoise(wx / 7, wy / 7, 3) * 0.6 + vnoise(wx / 2.5, wy / 2.5, 4) * 0.4 + dz * 0.12;
    const metal = th === 'base' || th === 'hangar' || th === 'lab' || th === 'ufo';
    // piers and rope bridges: wooden boards across the way you walk
    if ((th === 'docks' || th === 'cliffs') && (narrowAt(g, wx, wy))) {
      const dir = narrowAt(g, wx, wy), u = dir === 'h' ? wx : wy, k = Math.floor(u / 2.4), f = u - k * 2.4;
      if (f < 0.42) return [92, 62, 36];
      return tint(PLANK[Math.floor(hash2(k, 3, 7) * 3)], 0.95 + dz * 0.1);
    }
    if (metal) {
      if (e < 2.4) return ((Math.floor((wx + wy) / 2.2)) & 1) ? [236, 196, 40] : [34, 32, 38];          // hazard stripes at the drop
      if (th === 'lab') { const fx = ((wx % 4) + 4) % 4, fy = ((wy % 4) + 4) % 4; return fx < 0.45 || fy < 0.45 ? [176, 184, 192] : (n > 0.6 ? [232, 238, 242] : [220, 226, 232]); }
      if (th === 'ufo') { const r = Math.hypot(wx, wy); if (Math.abs(((r + 3) % 10) - 5) < 0.5) return [90, 230, 210]; return n > 0.6 ? [70, 76, 90] : [60, 66, 80]; }
      const base = th === 'hangar' ? [86, 92, 102] : [118, 124, 134];
      const fx = ((wx % 8) + 8) % 8, fy = ((wy % 8) + 8) % 8;
      if (fx < 0.42 || fy < 0.42) return tint(base, 0.72);
      if ((fx > 0.7 && fx < 1.15 && fy > 0.7 && fy < 1.15)) return [190, 196, 206];
      if (th === 'hangar' && Math.abs(((wx % 24) + 24) % 24 - 12) < 0.6) return [230, 200, 60];
      return tint(base, 0.96 + n * 0.08);
    }
    if (th === 'cliffs') {
      if (vnoise(wx / 5, wy / 5, 14) > 0.62 && e > 4) return n > 0.5 ? [104, 160, 74] : [88, 140, 62];
      const c = vnoise(wx / 3, wy / 3, 15); return Math.abs(c - 0.5) < 0.03 ? [84, 74, 64] : (n > 0.55 ? [146, 132, 112] : [128, 116, 100]);
    }
    if (th === 'fort') { const r = Math.hypot(wx, wy); if (r > 15 && r < 19) return ((Math.floor(Math.atan2(wy, wx) * 8) + Math.floor(r)) & 1) ? [150, 140, 124] : [136, 126, 112]; }
    if (th === 'throne') {
      const r = Math.hypot(wx, wy);
      if (Math.abs(wx) < 5 && wy > -40) return Math.abs(wx) > 4.3 ? [255, 210, 70] : (n > 0.55 ? [176, 30, 44] : [160, 24, 38]);
      if (Math.abs(r - 18) < 0.6 && (Math.floor(Math.atan2(wy, wx) * 12) & 1)) return [150, 122, 60];
      const v = Math.abs(Math.sin(wx * 0.3 + wy * 0.2 + vnoise(wx / 5, wy / 5, 6) * 6)); return v < 0.1 ? [120, 190, 150] : (n > 0.55 ? [74, 132, 100] : [62, 116, 88]);
    }
    if (th === 'crop') {                                                                                 // a wheat field with crop circles
      if (e < 4) return n > 0.5 ? [214, 190, 134] : [200, 176, 120];
      let flat = false;
      for (const [cx, cy, cr] of [[-14, -10, 16], [20, 12, 11], [-6, 26, 7]]) { const r = Math.hypot(wx - cx, wy - cy); if (r < cr && (Math.abs(r - cr * 0.6) < 1.2 || r < cr * 0.25 || Math.abs(r - cr + 0.6) < 0.8)) flat = true; }
      if (flat) return n > 0.5 ? [238, 220, 150] : [228, 208, 138];
      return (Math.floor(wy / 1.6) & 1) ? (n > 0.55 ? [214, 182, 86] : [200, 168, 74]) : (n > 0.55 ? [196, 164, 70] : [182, 152, 62]);
    }
    // beaches and jungle: wet sand, sand, then grass
    const jungle = th === 'jungle';
    if (e < 3.5) return n > 0.5 ? [196, 172, 124] : [184, 160, 112];
    if (e < (jungle ? 7 : 13)) return hash2(bx, by, 6) < (e - (jungle ? 4 : 9)) * 0.1 ? (jungle ? [70, 128, 60] : [110, 170, 84]) : (n > 0.55 ? [228, 206, 150] : [216, 194, 140]);
    if (jungle) { if (vnoise(wx / 9, wy / 9, 17) > 0.66) return n > 0.5 ? [112, 86, 58] : [100, 76, 50]; return n < 0.4 ? [52, 112, 52] : n > 0.66 ? [76, 142, 64] : [64, 126, 58]; }
    let col = n < 0.4 ? GRASS.b : n > 0.66 ? GRASS.c : GRASS.a;
    if (hash2(bx, by, 8) < 0.012) col = [244, 120, 150];
    return col;
  }
  function groundCol(g, wx, wy, bx, by) {
    if (g.story) return islandCol(g, wx, wy, bx, by);
    const d = Math.hypot(wx, wy), dz = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 - 0.47;
    if (d < 7 + vnoise(wx / 3, wy / 3, 2) * 2) return ICE[(vnoise(wx / 2, wy / 2, 4) + dz * 0.2 > 0.55) ? 2 : 0];         // the north pole
    if (d > g.R0 - 11 + vnoise(wx / 6, wy / 6, 9) * 6) { const n = vnoise(wx / 4, wy / 4, 5) + dz * 0.15; return ICE[n > 0.62 ? 2 : n < 0.38 ? 1 : 0]; }   // the ice wall rim
    const n = vnoise(wx / 7, wy / 7, 3) * 0.6 + vnoise(wx / 2.5, wy / 2.5, 4) * 0.4 + dz * 0.12;
    let col = n < 0.4 ? GRASS.b : n > 0.66 ? GRASS.c : GRASS.a;
    const sand = vnoise(wx / 16 + 30, wy / 16, 6);
    if (sand > 0.66) col = sand > 0.7 || hash2(bx, by, 6) < 0.5 ? tint(SAND, 0.94 + (n - 0.5) * 0.2) : col;
    if (hash2(bx, by, 8) < 0.012) col = [244, 230, 120];                                              // flowers
    const tx = Math.floor((wx + g.hw) / TT), ty = Math.floor((wy + g.hw) / TT);
    if ((tx + ty) & 1) col = tint(col, 0.965);                                                         // a faint tile checker
    return col;
  }
  function bakeWorld(g) {
    const cols = g.cols, gw = Math.round(cols * TT * S), gh = gw, CR = Math.round((g.story ? 6 : 14) * S * ZK);
    const [topC, topX] = mk(gw, gh), [crC, crX] = mk(gw, gh + CR);
    LV = { g, S, gw, gh, CR, topC, topX, crC, crX, topImg: topX.createImageData(gw, gh), crImg: crX.createImageData(gw, gh + CR), tilePx: TT * S, pend: [] };
    paintRect(0, 0, gw, gh, true);
    paintCrust(0, gw);
    topX.putImageData(LV.topImg, 0, 0); crX.putImageData(LV.crImg, 0, 0);
    if (g.story) bakeShore();
  }
  // shallow water + foam around the island (pixel distance from the shore)
  function bakeShore() {
    const gw = LV.gw, gh = LV.gh, N = gw * gh, d = new Uint8Array(N).fill(255), q = new Int32Array(N);
    let h = 0, t = 0;
    for (let by = 0; by < gh; by++) for (let bx = 0; bx < gw; bx++) if (groundPx(bx, by)) { d[by * gw + bx] = 0; q[t++] = by * gw + bx; }
    while (h < t) {
      const i = q[h++], x = i % gw, y = (i / gw) | 0, nd = d[i] + 1; if (nd > 14) continue;
      if (x > 0 && d[i - 1] > nd) { d[i - 1] = nd; q[t++] = i - 1; } if (x < gw - 1 && d[i + 1] > nd) { d[i + 1] = nd; q[t++] = i + 1; }
      if (y > 0 && d[i - gw] > nd) { d[i - gw] = nd; q[t++] = i - gw; } if (y < gh - 1 && d[i + gw] > nd) { d[i + gw] = nd; q[t++] = i + gw; }
    }
    const [sc, sx] = mk(gw, gh), [fc, fx] = mk(gw, gh), si = sx.createImageData(gw, gh), fi2 = fx.createImageData(gw, gh);
    for (let i = 0; i < N; i++) {
      const k = d[i]; if (!k || k > 14) continue;
      const bx = i % gw, by = (i / gw) | 0, o = i * 4, n = vnoise(bx / 6, by / 6, 21);
      if (k <= 2 + (n > 0.6 ? 1 : 0)) { fi2.data[o] = 236; fi2.data[o + 1] = 248; fi2.data[o + 2] = 255; fi2.data[o + 3] = 230; }
      const a = Math.max(0, 1 - k / (10 + n * 4));
      si.data[o] = 96; si.data[o + 1] = 196; si.data[o + 2] = 216; si.data[o + 3] = Math.round(a * 200);
    }
    sx.putImageData(si, 0, 0); fx.putImageData(fi2, 0, 0);
    LV.shore = sc; LV.foam = fc;
  }
  const groundPx = (bx, by) => { const g = LV.g; if (bx < 0 || by < 0 || bx >= LV.gw || by >= LV.gh) return false; const tx = Math.floor(bx / LV.tilePx), ty = Math.floor(by / LV.tilePx); return tx < g.cols && ty < g.cols && g.tiles[ty * g.cols + tx] === 1; };
  function paintRect(x0, y0, x1, y1) {
    const g = LV.g, d = LV.topImg.data, gw = LV.gw;
    x0 = clamp(x0, 0, gw); x1 = clamp(x1, 0, gw); y0 = clamp(y0, 0, LV.gh); y1 = clamp(y1, 0, LV.gh);
    for (let by = y0; by < y1; by++) for (let bx = x0; bx < x1; bx++) {
      const o = (by * gw + bx) * 4;
      if (!groundPx(bx, by)) { d[o + 3] = 0; continue; }
      let col;
      if (!groundPx(bx - 1, by) || !groundPx(bx + 1, by) || !groundPx(bx, by - 1) || !groundPx(bx, by + 1)) col = INK;
      else if (!groundPx(bx, by - 2) || !groundPx(bx - 2, by) || !groundPx(bx + 2, by)) col = g.story ? tint(groundCol(g, (bx + 0.5) / S - g.hw, (by + 0.5) / S - g.hw, bx, by), 1.22) : [236, 246, 236];   // a lit rim
      else col = groundCol(g, (bx + 0.5) / S - g.hw, (by + 0.5) / S - g.hw, bx, by);
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
  }
  function paintCrust(x0, x1) {
    const d = LV.crImg.data, gw = LV.gw, gh = LV.gh, CR = LV.CR;
    x0 = clamp(x0, 0, gw); x1 = clamp(x1, 0, gw);
    for (let bx = x0; bx < x1; bx++) {
      for (let by = 0; by < gh + CR; by++) d[(by * gw + bx) * 4 + 3] = 0;
      for (let by = 0; by < gh; by++) {
        if (!groundPx(bx, by) || groundPx(bx, by + 1)) continue;
        const depth = CR * (0.75 + 0.25 * vnoise(bx / 5, 3, 7));
        for (let k = 1; k <= depth; k++) {
          const yy = by + k; if (yy >= gh + CR) break;
          if (yy < gh && groundPx(bx, yy)) break;
          const u = k / depth, band = k <= 1 ? 0 : u < 0.22 ? 1 : u < 0.55 ? 2 : u < 0.85 ? 3 : 4;
          const CR2 = LV.g.story ? ISLE_CRUST[LV.g.theme] || ISLE_CRUST.beach : CRUST;
          const pal = CR2[band], col = band === 0 ? INK : pal[(BAYER[(bx & 3) + ((yy & 3) << 2)] / 16 + vnoise(bx / 3, yy / 2, 8) * 0.6) > 0.8 ? 1 : 0];
          const o = (yy * gw + bx) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
          if (k >= depth - 1) { d[o] = INK[0]; d[o + 1] = INK[1]; d[o + 2] = INK[2]; }
        }
      }
    }
  }
  function tilesFell(list) {                       // list: [tileIndex, blockType, ...]
    const g = LV.g, tp = LV.tilePx;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let k = 0; k < list.length; k += 2) {
      const i = list[k], tx = i % g.cols, ty = Math.floor(i / g.cols);
      x0 = Math.min(x0, Math.floor(tx * tp) - 3); x1 = Math.max(x1, Math.ceil((tx + 1) * tp) + 3);
      y0 = Math.min(y0, Math.floor(ty * tp) - 3); y1 = Math.max(y1, Math.ceil((ty + 1) * tp) + 3);
      const wx = Gm().tileX(g, i), wy = Gm().tileY(g, i);
      chunks.push({ behind: Gm().ground(g, wx, wy + TT), x: wx, y: wy, z: 0, vz: -2 - Math.random() * 6, rot: 0, vr: (Math.random() - 0.5) * 4, t: 0, life: 1.6 + Math.random() * 0.6, col: tint(groundCol(g, wx, wy, 0, 0), 0.9), block: list[k + 1] });
      if (Math.random() < 0.35) dust(wx, wy, 1);
    }
    paintRect(x0, y0, x1, y1);
    paintCrust(x0, x1);
    LV.topX.putImageData(LV.topImg, 0, 0, Math.max(0, x0), Math.max(0, y0), x1 - x0, y1 - y0);
    LV.crX.putImageData(LV.crImg, 0, 0, Math.max(0, x0), 0, x1 - x0, LV.gh + LV.CR);
  }

  // ---------------------------------------------------------------- space + the world turtle
  let turtle = null, stars = null;
  function bakeTurtle(g) {
    const R0 = g.R0, rx = R0 * 0.95, w = Math.round(rx * 2 * S * 1.5), h = Math.round(R0 * 1.5 * S), [c, x] = mk(w, h);
    const cx = w / 2, cy = h * 0.42, img = x.createImageData(w, h), d = img.data;
    const put = (bx, by, col, a) => { const o = (by * w + bx) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = a == null ? 255 : a; };
    for (let by = 0; by < h; by++) for (let bx = 0; bx < w; bx++) {
      const ux = (bx - cx) / (rx * S), uy = (by - cy) / (R0 * 0.62 * S);
      const r = Math.hypot(ux, uy);
      let col = null;
      if (r < 1) {                                                                           // shell: hex-ish plates
        const px2 = ux * 4.2, py2 = uy * 3.4 + (Math.floor(ux * 4.2) & 1) * 0.5, fx = px2 - Math.floor(px2), fy = py2 - Math.floor(py2);
        const edge = fx < 0.08 || fy < 0.1 || r > 0.94;
        col = edge ? [34, 58, 40] : (vnoise(bx / 6, by / 6, 4) > 0.55 ? [74, 118, 70] : [62, 102, 60]);
        if (r > 0.94) col = [92, 70, 44];
      } else {
        const hx = (bx - cx - rx * S * 1.08) / (R0 * 0.2 * S), hy = (by - cy + R0 * 0.05 * S) / (R0 * 0.16 * S);
        if (Math.hypot(hx, hy) < 1) col = (Math.hypot(hx - 0.35, hy + 0.3) < 0.18) ? [16, 16, 20] : [96, 132, 84];     // head
        for (const [fx, fy] of [[-0.78, -0.82], [0.78, -0.82], [-0.8, 0.9], [0.8, 0.9]]) {
          const ex = (bx - cx - fx * rx * S) / (R0 * 0.2 * S), ey = (by - cy - fy * R0 * 0.62 * S) / (R0 * 0.11 * S);
          if (Math.hypot(ex, ey) < 1) col = [86, 122, 76];
        }
        if (Math.hypot((bx - cx + rx * S * 1.05) / (R0 * 0.08 * S), (by - cy) / (R0 * 0.05 * S)) < 1) col = [86, 122, 76];  // tail
      }
      if (col) put(bx, by, tint(col, 0.55 + 0.25 * (1 - by / h)));
    }
    x.putImageData(img, 0, 0);
    turtle = { c, cx, cy };
    stars = [];
    for (let i = 0; i < 160; i++) stars.push({ x: Math.random(), y: Math.random(), b: Math.random(), tw: Math.random() * TAU });
  }
  let waves = null;
  function drawSea(g, camX, camY, t) {
    ctx.fillStyle = '#1b5b8e'; ctx.fillRect(0, 0, W, H);
    if (!waves) { waves = []; for (let i = 0; i < 520; i++) waves.push({ x: (Math.random() - 0.5) * 420, y: (Math.random() - 0.5) * 300, l: 1.5 + Math.random() * 3, p: Math.random() * TAU, b: Math.random() }); }
    for (const w of waves) {
      const x = X(w.x + Math.sin(t * 0.6 + w.p) * 1.5), y = Y(w.y);
      if (x < -20 || y < -4 || x > W + 20 || y > H + 4) continue;
      const k = 0.5 + 0.5 * Math.sin(t * 1.3 + w.p);
      ctx.fillStyle = w.b > 0.75 ? '#9fd6f0' : '#3d86b8'; ctx.globalAlpha = 0.35 + k * 0.5;
      ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w.l * S * (0.6 + k * 0.4))), 1);
    }
    ctx.globalAlpha = 1;
  }
  function drawSpace(g, camX, camY) {
    const grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#05061a'); grd.addColorStop(1, '#15103a');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    const pw = W * 1.6, ph = H * 1.6, ox = -camX * S * 0.12, oy = -camY * S * 0.12;
    for (const s of stars) {
      const x = ((s.x * pw + ox) % pw + pw) % pw - (pw - W) / 2, y = ((s.y * ph + oy) % ph + ph) % ph - (ph - H) / 2;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const tw = 0.5 + 0.5 * Math.sin(frame * 0.05 + s.tw);
      ctx.fillStyle = s.b > 0.9 ? '#ffe9a8' : s.b > 0.75 ? '#a8d8ff' : '#ffffff';
      ctx.globalAlpha = 0.35 + 0.65 * s.b * tw; ctx.fillRect(Math.round(x), Math.round(y), s.b > 0.93 ? 2 : 1, s.b > 0.93 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
    // the turtle, deep below (moves slower than the disc)
    const k = 0.8, tx = W / 2 + (0 - camX) * S * k - turtle.cx, ty = H / 2 + (g.R0 * 0.5 - camY) * S * k - turtle.cy;
    ctx.drawImage(turtle.c, Math.round(tx), Math.round(ty));
  }

  // ---------------------------------------------------------------- particles, floats, effects
  let parts = [], floats = [], fx = [], chunks = [], shake = 0, flash = 0, flashCol = '#ffffff', camX = 0, camY = 0, G = null, lastT = 0;
  function puff(x, y, o) { parts.push(Object.assign({ x, y, z: 0, vx: 0, vy: 0, vz: 0, r: 1, gr: 0, t: 0, life: 0.6, kind: 'dust', drag: 0.9 }, o)); }
  function sparks(x, y, n, col, v, z) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (v || 60) * (0.4 + Math.random() * 0.6); puff(x, y, { kind: 'spark', z: z == null ? 3.5 : z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: 10 + Math.random() * 30, life: 0.25 + Math.random() * 0.3, drag: 0.88, col }); } }
  function dust(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (sp || 14) * (0.3 + Math.random()); puff(x, y, { kind: 'dust', r: 1 + Math.random(), gr: 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, life: 0.4 + Math.random() * 0.4 }); } }
  function float(x, y, s, col, k, life, z) { floats.push({ x, y, s, col, k: k || 1, t: 0, life: life || 0.9, z: z || 0 }); }
  function cubes(x, y, n, cols, v) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (v || 30) * (0.3 + Math.random() * 0.7); puff(x, y, { kind: 'cube', z: 2 + Math.random() * 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: 20 + Math.random() * 30, life: 0.7 + Math.random() * 0.4, drag: 0.94, col: cols[i % cols.length] }); } }
  const pctCol = p => p < 40 ? '#ffffff' : p < 80 ? '#ffe680' : p < 120 ? '#ffb040' : p < 170 ? '#ff6a3a' : '#ff2a4a';
  R.pctCol = pctCol;
  R.hitstop = 0;
  R.onEvent = function (e, g, me) {
    const f = e.id != null && e.id >= 0 ? g.fighters[e.id] : null, mine = me && f === me, nearMe = me ? Math.hypot((e.x || 0) - camX, (e.y || 0) - camY) < 110 : true;
    switch (e.type) {
      case 'hit': {
        const col = e.kind === 'pellet' ? '#ffe680' : e.kind === 'probe' ? '#9dff7a' : e.kind === 'rock' || e.kind === 'stomp' ? '#e8d4b0' : '#7ef0ff';
        sparks(e.x, e.y, e.d > 25 ? 12 : 6, col, 40 + e.d, 3.5);
        float(e.x + (Math.random() - 0.5) * 3, e.y, '+' + Math.round(e.dmg) + '%', pctCol(e.pct), 1, 0.7, 7);
        if (e.d > 22) { for (let i = 0; i < 4; i++) puff(e.x, e.y, { kind: 'ring', r: 1, gr: 30, life: 0.25 }); }
        if (e.d > 30 && nearMe) { shake = Math.max(shake, Math.min(6, e.d / 10)); R.hitstop = Math.max(R.hitstop, e.d > 50 ? 0.09 : 0.05); }
        if (e.d > 50) float(e.x, e.y - 4, 'SMASH!', '#ffffff', 1.3, 0.8, 9);
        if (mine) { flash = Math.max(flash, 0.18); flashCol = '#ff3a3a'; }
        break;
      }
      case 'shot': if (e.kind === 'pellet') sparks(e.x + Math.cos(e.a) * 3, e.y + Math.sin(e.a) * 3, 5, '#ffe680', 30); else if (e.kind === 'probe') sparks(e.x + Math.cos(e.a) * 3, e.y + Math.sin(e.a) * 3, 4, '#9dff7a', 25); else if (e.kind === 'rock') dust(e.x, e.y, 2, 8); break;
      case 'bolt': puff(e.x + Math.cos(e.a) * 3, e.y + Math.sin(e.a) * 3, { kind: 'muzzle', z: 3.5, life: 0.06 }); break;
      case 'roll': dust(e.x, e.y, 4, 12); break;
      case 'teeter': float(e.x, e.y, 'WHOA!', '#ffffff', 1, 0.8, 11); break;
      case 'save': float(e.x, e.y, 'SAVED!', '#9dff7a', 1, 1, 11); dust(e.x, e.y, 6, 16); break;
      case 'fall': {
        if (g.story) { for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, sp = 10 + Math.random() * 30; puff(e.x, e.y, { kind: 'spark', z: 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: 30 + Math.random() * 40, life: 0.7, col: i % 2 ? '#ffffff' : '#9fd6f0' }); } fx.push({ kind: 'shock', x: e.x, y: e.y, r: 9, col: '#e8f8ff', t: 0, life: 0.6 }); float(e.x, e.y, 'SPLASH!', '#9fe8ff', 1.4, 1.1, 10); }
        else float(e.x, e.y, Math.round(e.pct) + '%', pctCol(e.pct), 1.2, 1.2, 6);
        if (me && e.by === me.id) { float(e.x, e.y, 'KO!', '#ffd23f', 2, 1.4, 14); shake = Math.max(shake, 4); }
        break;
      }
      case 'crumble': if (LV && LV.g === g) tilesFell(e.tiles); shake = Math.max(shake, 1.2); break;
      case 'warn': shake = Math.max(shake, 2.5); break;
      case 'break': cubes(e.x, e.y, 10, e.block === 2 ? ['#c48c4c', '#a06a38', '#e0b070'] : ['#9a9aa4', '#7e7e88', '#6aa050']); dust(e.x, e.y, 5, 16); break;
      case 'chip': sparks(e.x, e.y, 3, '#d8d8e0', 25, 2); break;
      case 'fizzle': if (e.kind === 'probe') sparks(e.x, e.y, 3, '#9dff7a', 20); break;
      case 'dome': fx.push({ kind: 'shock', x: e.x, y: e.y, r: C.heroes.truther.super.r + 4, col: '#e8eef8', t: 0, life: 0.35 }); break;
      case 'deflect': sparks(e.x, e.y, 6, '#ffffff', 50); break;
      case 'flash': fx.push({ kind: 'flash', x: e.x, y: e.y, a: e.a, t: 0, life: 0.35 }); if (me && f !== me && Math.hypot(me.x - e.x, me.y - e.y) < 40) { flash = 0.7; flashCol = '#ffffff'; } break;
      case 'dazed': break;
      case 'wellThrow': fx.push({ kind: 'orb', x0: e.x, y0: e.y, x1: e.tx, y1: e.ty, t: 0, life: C.heroes.grey.super.delay }); break;
      case 'wellOn': fx.push({ kind: 'shock', x: e.x, y: e.y, r: C.heroes.grey.super.r, col: '#c46bff', t: 0, life: 0.3 }); break;
      case 'jump': dust(e.x, e.y, 6, 20); break;
      case 'stomp': fx.push({ kind: 'shock', x: e.x, y: e.y, r: C.heroes.bigfoot.super.r, col: '#ffe0a0', t: 0, life: 0.35 }); dust(e.x, e.y, 16, 40); cubes(e.x, e.y, 8, ['#8a6a44', '#6a9a50'], 40); if (nearMe) { shake = Math.max(shake, 5); R.hitstop = Math.max(R.hitstop, 0.06); } break;
      case 'rockLand': if (e.ground) { dust(e.x, e.y, 7, 22); cubes(e.x, e.y, 4, ['#8a8680', '#6e6a66'], 25); } else sparks(e.x, e.y, 4, '#8a8680', 20, 0); break;
      case 'pickup': sparks(e.x, e.y, 10, e.kind === 'donut' ? '#ff9ad0' : '#9dff7a', 40, 2); float(e.x, e.y, e.kind === 'donut' ? '-' + C.pickups.donut + '%' : '+SUPER', e.kind === 'donut' ? '#ff9ad0' : '#9dff7a', 1.1, 1, 6); break;
      case 'land': dust(e.x, e.y, 8, 22); if (e.drop) { shake = Math.max(shake, 1.5); fx.push({ kind: 'shock', x: e.x, y: e.y, r: 6, col: '#ffffff', t: 0, life: 0.25 }); } break;
      case 'respawn': break;
      case 'win': for (let i = 0; i < 60; i++) { const w = e.id >= 0 ? g.fighters[e.id] : { x: camX, y: camY }, a = Math.random() * TAU, s = 20 + Math.random() * 50; puff(w.x, w.y, { kind: 'spark', z: 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 40 + Math.random() * 40, life: 1.4 + Math.random() * 0.6, drag: 0.96, col: ['#ffd23f', '#9dff7a', '#7ef0ff', '#ff6bd0'][i % 4] }); } break;
    }
  };
  function stepParts(dt) {
    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vy *= k; p.r += p.gr * dt;
      if (p.kind === 'spark' || p.kind === 'cube') { p.vz -= 120 * dt; p.z += p.vz * dt; if (p.z < 0 && G && Gm().ground(G, p.x, p.y)) { p.z = 0; p.vz *= -0.3; } }
    }
    parts = parts.filter(p => p.t < p.life && p.z > -60);
    if (parts.length > 700) parts.splice(0, parts.length - 700);
    for (const c of chunks) { c.t += dt; c.vz -= 60 * dt; c.z += c.vz * dt; c.rot += c.vr * dt; }
    chunks = chunks.filter(c => c.t < c.life);
    for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < f.life);
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.life);
  }
  function drawParts(layer) {
    for (const p of parts) {
      const isFloor = p.kind === 'dust' || p.kind === 'ring';
      if (isFloor !== (layer === 'floor')) continue;
      const x = X(p.x), y = Y(p.y) - p.z * S * ZK, u = p.t / p.life;
      if (p.kind === 'dust') { ctx.globalAlpha = (1 - u) * 0.55; disc(x, y, p.r * S * 0.7, '#efe6d0'); }
      else if (p.kind === 'ring') { ctx.globalAlpha = 1 - u; ring(x, y, p.r * S * 0.5, '#ffffff', 0.6); }
      else if (p.kind === 'muzzle') { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
      else if (p.kind === 'cube') { ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1; ctx.fillStyle = '#10121e'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); ctx.fillStyle = p.col; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
      else { ctx.globalAlpha = 1 - u * 0.5; ctx.fillStyle = p.col || '#fff'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
    }
    ctx.globalAlpha = 1;
  }
  function drawChunks(behind) {
    const tp = Math.max(2, Math.round(TT * S)), CR = Math.round(4 * S);
    for (const c of chunks) {
      if (!!c.behind !== behind) continue;
      const x = Math.round(X(c.x) - tp / 2), y = Math.round(Y(c.y) - tp / 2 - c.z * S * ZK), u = c.t / c.life;
      ctx.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1;
      ctx.fillStyle = '#10121e'; ctx.fillRect(x - 1, y - 1, tp + 2, tp + CR + 2);
      ctx.fillStyle = `rgb(${c.col[0] | 0},${c.col[1] | 0},${c.col[2] | 0})`; ctx.fillRect(x, y, tp, tp);
      ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x, y + tp, tp, CR);
      if (c.block) { const s = blockSpr(c.block, 0); ctx.drawImage(s.can, Math.round(X(c.x) - s.ox), Math.round(Y(c.y) - c.z * S * ZK - s.oy)); }
    }
    ctx.globalAlpha = 1;
  }

  R.reset = function (g) { parts = []; floats = []; fx = []; chunks = []; shake = 0; flash = 0; G = g; LV = null; turtle = null; R.hitstop = 0; };
  R.bossOf = g => g && g.story && g.story.bossId >= 0 ? g.fighters[g.story.bossId] : null;

  // ---------------------------------------------------------------- the frame
  // ui: { me, follow (fighter), aim: { kind: 'shot'|'super', ax, ay } | null, lean: {x, y} }
  R.draw = function (g, dt, ui) {
    frame++;
    if (G !== g) R.reset(g);
    if (!LV || LV.g !== g || LV.S !== S) bakeWorld(g);
    if (!turtle && !g.story) bakeTurtle(g);
    const fol = ui.follow, me = ui.me;
    const lx = ui.lean ? ui.lean.x * C.view.w * C.view.ahead : 0, ly = ui.lean ? ui.lean.y * C.view.w * C.view.ahead * 0.6 : 0;
    const tx = fol ? fol.x + lx : 0, ty = fol ? fol.y + ly - (fol.z || 0) * 0.3 : 0;
    const kk = 1 - Math.pow(0.03, dt);   // calm follow (~3.5/s), no snapping
    camX += (tx - camX) * kk; camY += (ty - camY) * kk;
    if (Math.abs(tx - camX) > 120 || Math.abs(ty - camY) > 120) { camX = tx; camY = ty; }
    shake = Math.max(0, shake - dt * 14); flash = Math.max(0, flash - dt * 2.6);
    const shx = shake ? Math.round((Math.random() - 0.5) * shake) : 0, shy = shake ? Math.round((Math.random() - 0.5) * shake) : 0;
    ax0 = Math.round(camX * S - W / 2) + shx; ay0 = Math.round(camY * S - H / 2) + shy;
    stepParts(dt);
    const t = g.t + (g.phase === 'drop' ? 0 : 0);
    if (g.story) drawSea(g, camX, camY, frame / 60); else drawSpace(g, camX, camY);
    const G0 = Gm();

    // things that fell off the far (north) side go behind the world
    const behind = f => f.falling && !g.story && G0.ground(g, f.x, f.y + 6);
    for (const f of g.fighters) if (behind(f)) drawFighter(g, f, t, ui);
    drawChunks(true);
    // the world: crust, then the top
    const gx = Math.round(X(-g.hw)), gy = Math.round(Y(-g.hw));
    if (LV.shore) { ctx.drawImage(LV.shore, gx, gy); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(frame / 60 * 2.2); ctx.drawImage(LV.foam, gx + (frame % 120 < 60 ? 0 : 1), gy); ctx.globalAlpha = 1; }
    ctx.drawImage(LV.crC, gx, gy);
    ctx.drawImage(LV.topC, gx, gy);
    drawCracks(g, t, gx, gy);
    drawChunks(false);

    // on the ground: pickups glow, wells, rock shadows, aim lines
    for (const w of g.wells) drawWell(g, w, t);
    for (const r of g.rocks) { const u = r.t / r.T; ctx.globalAlpha = 0.25 + u * 0.35; ellipse(X(r.tx), Y(r.ty), C.heroes.bigfoot.shot.splash * S * (0.5 + u * 0.5), C.heroes.bigfoot.shot.splash * S * 0.55 * (0.5 + u * 0.5), '#ff3a20'); ctx.globalAlpha = 1; }
    for (const f of g.fighters) if (f.air && !f.air.para && !f.air.drop) { const A = f.air; ctx.globalAlpha = 0.35; ellipse(X(A.x1), Y(A.y1), C.heroes.bigfoot.super.r * S * 0.6, C.heroes.bigfoot.super.r * S * 0.35, '#ff7a20'); ctx.globalAlpha = 1; ring(X(A.x1), Y(A.y1), C.heroes.bigfoot.super.r * S, '#ffd23f', 0.6); }
    if (me && me.alive && ui.aim) drawAim(g, me, ui.aim);
    drawParts('floor');

    // back to front: blocks, fighters, pickups, rocks in the air
    const list = [], r0 = Math.max(0, Math.floor((ay0 / S + g.hw) / TT) - 2), r1 = Math.min(g.cols - 1, Math.floor(((ay0 + H) / S + g.hw) / TT) + 3);
    const c0 = Math.max(0, Math.floor((ax0 / S + g.hw) / TT) - 2), c1 = Math.min(g.cols - 1, Math.floor(((ax0 + W) / S + g.hw) / TT) + 2);
    for (let ry = r0; ry <= r1; ry++) for (let rx = c0; rx <= c1; rx++) { const i = ry * g.cols + rx; if (g.blk[i]) list.push({ y: G0.tileY(g, i) + TT * 0.35, f: () => drawBlock(g, i) }); }
    for (const p of g.pickups) list.push({ y: p.y, f: () => drawPickup(p, t) });
    for (const f of g.fighters) if (!behind(f) && (f.alive || f.falling)) list.push({ y: f.y + (f.falling ? 1000 : 0), f: () => drawFighter(g, f, t, ui) });
    if (g.story) drawLandings(g);
    if (!g.story && Math.hypot(camX, camY) < 60 && G0.ground(g, 0, 0)) list.push({ y: 0, f: () => { const s = pickSpr('pole'); ctx.drawImage(s.can, Math.round(X(0) - s.ox), Math.round(Y(0) - s.oy)); } });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) it.f();
    for (const r of g.rocks) drawRock(r);
    for (const s of g.shots) drawShot(s);
    for (const f of fx) drawFx(f, g);
    drawParts('air');
    for (const f of g.fighters) if (f.alive && !f.falling) drawTag(g, f, me);
    for (const f of floats) { const u = f.t / f.life; if (u > 0.8 && frame % 2) continue; text(f.s, X(f.x), Y(f.y) - f.z * S * ZK - u * 8 * S, f.k, f.col, '#141626'); }
    if (me && me.alive) offscreenArrows(g, me);
    if (flash > 0) { ctx.globalAlpha = Math.min(0.7, flash); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  };

  function drawCracks(g, t, gx, gy) {
    const warn = C.crumble.warn, tp = LV.tilePx;
    ctx.fillStyle = '#2a1a10';
    for (let k = g.fallPtr; k < g.order.length; k++) {
      const i = g.order[k], left = g.ft[i] - g.t;
      if (left > warn) break;
      if (g.tiles[i] !== 1) continue;
      const tx = i % g.cols, ty = Math.floor(i / g.cols), u = 1 - left / warn;
      const x = gx + Math.round(tx * tp), y = gy + Math.round(ty * tp), w = Math.round((tx + 1) * tp) - Math.round(tx * tp);
      const j = u > 0.55 && (frame + i) % 4 < 2 ? 1 : 0;
      if (j) ctx.drawImage(LV.topC, Math.round(tx * tp), Math.round(ty * tp), w, w, x, y + 1, w, w);
      ctx.globalAlpha = 0.25 + u * 0.55;
      const h = hash2(tx, ty, 3);
      ctx.fillRect(x + Math.round(h * (w - 2)), y + j, 1, w); ctx.fillRect(x, y + j + Math.round(hash2(tx, ty, 4) * (w - 2)), w, 1);
      if (u > 0.5) { ctx.fillRect(x + Math.round(hash2(tx, ty, 5) * (w - 2)), y + j, 1, Math.round(w / 2)); }
      ctx.globalAlpha = 1;
    }
  }

  function drawLandings(g) {
    for (const p of g.story.pending) {
      const left = Math.max(0, p.t - g.t), u = 1 - left / C.story.warn, x = X(p.x), y = Y(p.y), alien = p.type === 'drone' || p.type === 'zorp';
      ctx.globalAlpha = 0.25 + u * 0.4; ellipse(x, y, (1.2 + u * 1.8) * S, (0.7 + u) * S, '#000'); ctx.globalAlpha = 1;
      ring(x, y, (4 - u * 1.5) * S, frame % 10 < 5 ? '#ff4a3a' : '#ffd23f', 0.62);
      if (alien) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 + u * 0.25; ctx.fillStyle = '#7ef0ff'; ctx.fillRect(Math.round(x - 2.6 * S), 0, Math.round(5.2 * S), Math.round(y)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      else text('!', x, y - 6 * S, 1.4, '#ff4a3a', '#141626');
    }
  }
  function drawBlock(g, i) {
    const type = g.blk[i], max = [0, C.blocks.stoneHp, C.blocks.crateHp, C.blocks.palmHp, C.blocks.metalHp, C.blocks.pillarHp][type], s = blockSpr(type, g.bhp[i] < max * 0.5 ? 1 : 0);
    const x = Gm().tileX(g, i), y = Gm().tileY(g, i);
    ctx.drawImage(s.can, Math.round(X(x) - s.ox), Math.round(Y(y) - s.oy));
  }
  function drawPickup(p, t) {
    const s = pickSpr(p.kind), bob = Math.round((Math.sin(t * 4 + p.x) * 0.6 + 0.8) * S);
    ctx.globalAlpha = 0.3; ellipse(X(p.x), Y(p.y) + 1, 2 * S, 1.1 * S, '#000'); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 5); ellipse(X(p.x), Y(p.y), 4 * S, 2.4 * S, p.kind === 'donut' ? '#ff6ab0' : '#5aff7a'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(s.can, Math.round(X(p.x) - s.ox), Math.round(Y(p.y) - s.oy - bob));
  }
  function drawRock(r) {
    const x = X(r.x), y = Y(r.y) - (r.z + 4) * S * ZK;
    ctx.globalAlpha = 0.35; ellipse(X(r.x), Y(r.y), 1.4 * S, 0.8 * S, '#000'); ctx.globalAlpha = 1;
    disc(x, y, 1.6 * S + 1, '#141626'); disc(x, y, 1.6 * S, '#8a8680'); ctx.fillStyle = '#b4b0a8'; ctx.fillRect(Math.round(x - S * 0.6), Math.round(y - S * 0.7), 2, 1);
  }
  function drawShot(s) {
    const x = X(s.x), y = Y(s.y) - 3.6 * S * ZK, sp = Math.hypot(s.vx, s.vy), ux = s.vx / sp, uy = s.vy / sp;
    const col = s.refl ? '#e8eef8' : s.kind === 'pellet' ? '#ffe680' : s.kind === 'probe' ? '#9dff7a' : '#7ef0ff';
    const tl = (s.kind === 'probe' ? 5 + s.ch * 4 : s.kind === 'pellet' ? 2 : 3.2) * S;
    ctx.globalAlpha = 0.5; line(x - ux * tl, y - uy * tl, x, y, col, 0, s.kind === 'probe' && s.ch > 0.9 ? 2 : 1); ctx.globalAlpha = 1;
    ctx.fillStyle = '#141626'; const r = s.kind === 'probe' ? 1 + Math.round(s.ch) : 1; ctx.fillRect(Math.round(x) - r - 1, Math.round(y) - r - 1, r * 2 + 2, r * 2 + 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - r, Math.round(y) - r, r * 2, r * 2);
    ctx.fillStyle = col; ctx.fillRect(Math.round(x) - r, Math.round(y) - r + r, r * 2, r);
  }
  function drawWell(g, w, t) {
    const S2 = C.heroes.grey.super, x = X(w.x), y = Y(w.y);
    if (!w.on) return;
    const u = clamp((w.t - S2.delay) / S2.time, 0, 1), r = S2.r * S;
    ctx.globalAlpha = 0.3; ellipse(x, y, r, r * 0.62, '#3a1470');
    ctx.globalAlpha = 0.85;
    for (let k = 0; k < 3; k++) { const rr = r * (1 - ((t * 0.9 + k / 3) % 1)); ring(x, y, rr, '#d08aff', 0.62, 0.7, t * 6 + k * 2); }
    ctx.globalAlpha = 1;
    disc(x, y - 2, 2 * S + Math.sin(t * 20), '#140a2a'); ring(x, y - 2, 2 * S + 1, '#e0b0ff');
    if (frame % 2 === 0) { const a = Math.random() * TAU; puff(w.x + Math.cos(a) * S2.r, w.y + Math.sin(a) * S2.r, { kind: 'spark', z: 1, vx: -Math.cos(a) * S2.r * 2, vy: -Math.sin(a) * S2.r * 2, vz: 0, life: 0.45, drag: 1, col: '#d6a0ff' }); }
    if (u > 0.85 && frame % 4 < 2) ring(x, y, r, '#ffffff', 0.62);
  }

  function drawFighter(g, f, t, ui) {
    const me = ui.me, H0 = f.H;
    let x = X(f.x), y = Y(f.y), z = f.z || 0, a = f.face, fr = 0, alpha = 1, rot = 0, scale = 1;
    const ground = Gm().ground(g, f.x, f.y);
    if (f.falling && g.story) { if (f.fallT > 0.7) return; fr = 3; z = -f.fallT * 9; alpha = 1 - f.fallT / 0.7; if (frame % 3 === 0) puff(f.x + (Math.random() - 0.5) * 3, f.y, { kind: 'spark', z: 0.5, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 8, vz: 20 + Math.random() * 25, life: 0.5, col: Math.random() < 0.5 ? '#ffffff' : '#9fd6f0' }); }
    else if (f.falling) { fr = 3; rot = f.fallT * 9; z = f.z; scale = Math.max(0.15, 1 - f.fallT * 0.45); alpha = Math.max(0, 1 - f.fallT * 0.5); if (alpha <= 0) return; }
    else if (f.teeter > 0) { fr = 3; a += Math.sin(t * 30) * 0.25; }
    else if (f.rollT > 0) { rot = (1 - f.rollT / F.roll.time) * TAU * (f.rdx >= 0 ? 1 : -1); fr = 0; }
    else if (f.stun > 0 || f.daze > 0) { fr = 0; a += Math.sin(t * 40) * 0.12; }
    else if (Math.hypot(f.mvx, f.mvy) > 1) fr = 1 + (Math.floor(f.walk / 3.2) % 2);
    if (f.shield > 0 && frame % 6 < 3) alpha *= 0.5;
    // shadow + colour ring
    if (!f.falling && ground) {
      ctx.globalAlpha = 0.32; ellipse(x + 1, y + 1, 2.6 * S * (H0.weight > 1.2 ? 1.2 : 1), 1.4 * S, '#000'); ctx.globalAlpha = 1;
      if (z < 1) { ring(x, y + 1, 3.4 * S, f === me ? '#ffffff' : f.color, 0.5); if (f === me) ring(x, y + 1, 3.4 * S + 1, f.color, 0.5); }
    }
    // the Grey's charge: a glow that grows
    if (f.aiming && H0.shot.kind === 'probe') { const c = clamp(f.holdT / H0.shot.charge, 0, 1); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 + c * 0.5; disc(x + Math.cos(f.aimA) * 3 * S, y + Math.sin(f.aimA) * 3 * S - 3.6 * S * ZK, (0.8 + c * 1.6) * S, c >= 1 && frame % 6 < 3 ? '#ffffff' : '#9dff7a'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    const s = heroSpr(f.hero, a, fr), sy = y - z * S * ZK;
    ctx.globalAlpha = alpha;
    if (f.air && f.air.para) {                                                                    // parachute
      const py = sy - 13 * S; ctx.fillStyle = '#141626'; ellipse(x, py, 6 * S + 1, 2.4 * S + 1, '#141626'); ellipse(x, py, 6 * S, 2.4 * S, '#ff5d8f'); ellipse(x, py - 1, 6 * S, 1.2 * S, '#ffe0ea');
      line(x - 6 * S, py, x - 1.5 * S, sy - 8 * S, '#ffffff'); line(x + 6 * S, py, x + 1.5 * S, sy - 8 * S, '#ffffff');
    }
    if (rot || scale !== 1) {
      ctx.save(); ctx.translate(Math.round(x), Math.round(sy - 4 * S)); ctx.rotate(rot); ctx.scale(scale, scale);
      ctx.drawImage(s.can, -s.ox, -s.oy + 4 * S); ctx.restore();
    } else ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(sy - s.oy));
    ctx.globalAlpha = 1;
    if (f.stun > 0.05 && frame % 4 < 2 && !f.falling) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(sy - s.oy)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    // dome
    if (f.dome > 0) {
      const r = H0.super.r * S, k = f.dome < 0.4 && frame % 4 < 2;
      if (!k) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14; ellipse(x, y - 3 * S, r, r * 0.85, '#c8d8f0'); ctx.globalAlpha = 0.8; ring(x, y - 3 * S, r, '#e8f0ff', 0.85, 1); ring(x, y - 3 * S, r - 1, '#8aa0c8', 0.85, 0.5, Math.PI + t * 3); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    }
    // dazed stars / teeter sweat
    if (f.daze > 0) for (let k = 0; k < 3; k++) { const aa = t * 7 + k * TAU / 3, sx = x + Math.cos(aa) * 3.2 * S, syy = sy - 11 * S + Math.sin(aa) * 1.2 * S; ctx.fillStyle = '#ffe680'; ctx.fillRect(Math.round(sx) - 1, Math.round(syy), 3, 1); ctx.fillRect(Math.round(sx), Math.round(syy) - 1, 1, 3); }
    if (f.teeter > 0 && !f.falling) { text('!', x + 4 * S, sy - 12 * S - Math.abs(Math.sin(t * 12)) * S, 1.6, '#ff5a3c', '#141626'); for (const sx of [-1, 1]) { ctx.fillStyle = '#9ad8ff'; ctx.fillRect(Math.round(x + sx * 3 * S), Math.round(sy - 9 * S + (t * 40 % 4)), 1, 2); } }
    // knockback smoke trail
    if (!f.falling && Math.hypot(f.kvx, f.kvy) > 60 && frame % 2 === 0) puff(f.x, f.y, { kind: 'dust', r: 1.4, gr: 3, life: 0.4 });
  }

  function drawTag(g, f, me) {
    if (f.z > 6) return;
    const x = X(f.x), y = Y(f.y) - (f.z || 0) * S * ZK - (f.hero === 'bigfoot' ? 16 : 13) * S;
    const p = Math.round(f.pct);
    text(p + '%', x, y, 1, pctCol(p), '#141626');
    if (f === me) {
      // ammo pips under the feet + super ready glow
      const n = f.H.ammo, w = Math.round(3 * S), gap = 2, tot = n * w + (n - 1) * gap, x0 = Math.round(x - tot / 2), yy = Math.round(Y(f.y) + 3.2 * S);
      for (let i = 0; i < n; i++) {
        const fill = i < Math.floor(f.ammo) ? 1 : i === Math.floor(f.ammo) ? f.reloadT / f.H.reload : 0;
        ctx.fillStyle = '#141626'; ctx.fillRect(x0 + i * (w + gap) - 1, yy - 1, w + 2, 4);
        ctx.fillStyle = '#4a4e60'; ctx.fillRect(x0 + i * (w + gap), yy, w, 2);
        ctx.fillStyle = fill >= 1 ? '#ffd23f' : '#b08a30'; ctx.fillRect(x0 + i * (w + gap), yy, Math.round(w * fill), 2);
      }
      if (f.sup >= F.superMax && frame % 30 < 20) ring(x, Y(f.y) + 1, 4.4 * S, '#ffd23f', 0.5);
    } else if (me && f.color) {
      ctx.fillStyle = f.color; ctx.fillRect(Math.round(x) - 1, Math.round(y + 3.2 * tk(1)), 3, 1);
    }
  }

  // the aim preview (human only)
  function drawAim(g, f, aim) {
    const H0 = f.H, sh = H0.shot, sp = H0.super, isSup = aim.kind === 'super';
    let a = Math.atan2(aim.ay, aim.ax), mag = Math.min(1, Math.hypot(aim.ax, aim.ay));
    if (aim.auto) { const au = Gm().autoAim(g, f, isSup ? 'super' : 'shot'); a = Math.atan2(au.ay, au.ax); mag = au.mag; }
    const x = X(f.x), y = Y(f.y), col = isSup ? '#ffd23f' : '#ffffff', ca = Math.cos(a), sa = Math.sin(a);
    const rayTo = (len) => { let d = 0; while (d < len) { d += 0.8; if (Gm().blockAt(g, f.x + ca * d, f.y + sa * d)) break; } return Math.min(d, len); };
    ctx.globalAlpha = 0.85;
    const kind = isSup ? sp.kind : sh.kind;
    if (kind === 'bolt' || kind === 'probe') {
      const L = rayTo(sh.range), ch = kind === 'probe' ? clamp(f.holdT / sh.charge, 0, 1) : 0, w = kind === 'probe' && ch >= 1 ? 2 : 1;
      const c2 = kind === 'probe' ? (ch >= 1 ? '#9dff7a' : '#d8ffd8') : col;
      line(x + ca * 3 * S, y + sa * 3 * S, x + ca * L * S, y + sa * L * S, c2, 3, w);
      disc(x + ca * L * S, y + sa * L * S, 1.2, c2);
      if (kind === 'probe') { const L2 = 3 * S + (L * S - 3 * S) * ch; ctx.globalAlpha = 0.5; line(x + ca * 3 * S, y + sa * 3 * S, x + ca * L2, y + sa * L2, '#9dff7a', 0, 2); }
    } else if (kind === 'pellet' || kind === 'flash') {
      const half = kind === 'pellet' ? sh.spread : sp.cone, L = kind === 'pellet' ? sh.range : sp.range;
      for (const s of [-1, 1]) line(x + Math.cos(a + s * half) * 3 * S, y + Math.sin(a + s * half) * 3 * S, x + Math.cos(a + s * half) * L * S, y + Math.sin(a + s * half) * L * S, col, 2);
      for (let i = 0; i <= 12; i++) { const aa = a - half + 2 * half * i / 12; ctx.fillStyle = col; ctx.fillRect(Math.round(x + Math.cos(aa) * L * S), Math.round(y + Math.sin(aa) * L * S), 1, 1); }
      if (kind === 'flash') { ctx.globalAlpha = 0.15; ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i <= 12; i++) { const aa = a - half + 2 * half * i / 12; ctx.lineTo(x + Math.cos(aa) * L * S, y + Math.sin(aa) * L * S); } ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    } else if (kind === 'rock' || kind === 'well' || kind === 'stomp') {
      const L = kind === 'rock' ? clamp(mag * sh.range, sh.min, sh.range) : clamp(mag * sp.range, kind === 'well' ? 8 : 6, sp.range);
      const r = kind === 'rock' ? sh.splash : sp.r, tx = x + ca * L * S, ty = y + sa * L * S;
      for (let i = 1; i < 14; i++) { const u = i / 14, hh = Math.sin(u * Math.PI) * L * 0.25 * S; ctx.fillStyle = col; ctx.fillRect(Math.round(x + (tx - x) * u), Math.round(y + (ty - y) * u - hh), 1, 1); }
      ctx.globalAlpha = 0.18; ellipse(tx, ty, r * S, r * S * 0.62, kind === 'well' ? '#c46bff' : col); ctx.globalAlpha = 0.9;
      ring(tx, ty, r * S, kind === 'well' ? '#e0b0ff' : col, 0.62);
      const off = !Gm().ground(g, f.x + ca * L, f.y + sa * L);
      if (off && kind === 'stomp') text('!', tx, ty - 4 * S, 1.4, '#ff5a3c', '#141626');
    } else if (kind === 'dome') {
      ctx.globalAlpha = 0.6; ring(x, y - 3 * S, sp.r * S, col, 0.85);
    }
    ctx.globalAlpha = 1;
  }

  function drawFx(f, g) {
    const u = f.t / f.life;
    switch (f.kind) {
      case 'shock': { ctx.globalAlpha = 1 - u; ring(X(f.x), Y(f.y), f.r * S * (0.3 + u * 0.8), f.col, 0.62); ring(X(f.x), Y(f.y), f.r * S * (0.3 + u * 0.8) - 1, f.col, 0.62); ctx.globalAlpha = 1; break; }
      case 'flash': {
        const x = X(f.x), y = Y(f.y) - 3 * S, L = C.heroes.agent.super.range * S, half = C.heroes.agent.super.cone;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - u) * 0.7; ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 0; i <= 12; i++) { const a = f.a - half + 2 * half * i / 12; ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.8); }
        ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; break;
      }
      case 'orb': {
        const x = X(f.x0 + (f.x1 - f.x0) * u), y = Y(f.y0 + (f.y1 - f.y0) * u) - Math.sin(u * Math.PI) * 10 * S;
        disc(x, y, 1.6 * S + 1, '#140a2a'); disc(x, y, 1.6 * S, '#c46bff'); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); break;
      }
    }
  }

  // little arrows at the screen edge toward fighters you can't see (close ones only)
  function offscreenArrows(g, me) {
    for (const f of g.fighters) {
      if (f === me || !f.alive || f.falling) continue;
      const d = Math.hypot(f.x - me.x, f.y - me.y); if (d > 130) continue;
      const x = X(f.x), y = Y(f.y);
      if (x > 6 && x < W - 6 && y > 6 && y < H - 6) continue;
      const a = Math.atan2(y - H / 2, x - W / 2), ex = clamp(x, 6, W - 6), ey = clamp(y, 8, H - 8);
      ctx.fillStyle = '#141626'; disc(ex, ey, 3, '#141626'); disc(ex, ey, 2, f.color);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(ex + Math.cos(a) * 3), Math.round(ey + Math.sin(a) * 3), 1, 1);
    }
  }

  root.Render = R;
})(typeof window !== 'undefined' ? window : globalThis);
