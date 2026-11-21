// ============================================================================
// THE RABBIT HOLE: drawing only, in the pixel-voxel look of Lizard Island / Contrail.
// A small canvas (~2.5 art px per world unit) scaled up by whole device pixels.
// Each map is baked once: a floor layer (dithered noise per tile kind, water with shore
// foam and the earth's crust under the banks) and one strip per tile row for the walls
// (roof/top face + front face with windows, signs, doors and wall decals), so walls and
// voxel sprites (16 facings, pre-rendered) sort back to front. Night and dark rooms are a
// light map: darkness with stepped light pools punched out (lamps, windows, screens,
// the flashlight cone, the camera flash). Nothing here changes the game.
// ============================================================================
(function (root) {
  'use strict';
  const C = root.CONFIG, D = root.DATA, TAU = Math.PI * 2, T = C.T, P = C.player;
  const ART = { width: 480, minPx: 2 }, ZK = 0.8;
  const R = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const Gm = () => root.Game;

  // ---------------------------------------------------------------- canvas
  let cv, ctx, W = 400, H = 185, px = 2, S = 0, TP = 20, frame = 0, frameF = 0, fresh = true;
  R.init = function (canvas) { cv = canvas; ctx = cv.getContext('2d'); R.resize(); };
  R.resize = function () {
    const dpr = Math.max(1, root.devicePixelRatio || 1), iw = root.innerWidth, ih = root.innerHeight;
    const devW = iw * dpr, devH = ih * dpr, long = Math.max(devW, devH * 1.6);
    px = Math.max(ART.minPx, Math.round(long / ART.width));
    W = Math.ceil(devW / px); H = Math.ceil(devH / px);
    const tp = Math.max(12, Math.round(T * Math.max(W, H * 1.9) / C.view.w)), s2 = tp / T;
    if (Math.abs(s2 - S) > 1e-6) { S = s2; TP = tp; rebuild(); }
    cv.width = W; cv.height = H;
    cv.style.width = (W * px / dpr) + 'px'; cv.style.height = (H * px / dpr) + 'px';
    ctx.imageSmoothingEnabled = false;
    lc = null;
  };
  R.size = () => ({ W, H, px, S });
  let ax0 = 0, ay0 = 0;
  const X = x => x * S - ax0, Y = y => y * S - ay0;
  R.worldToScreen = (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + X(x) / W * r.width, y: r.top + Y(y) / H * r.height }; };

  // ---------------------------------------------------------------- pixel primitives
  function disc(x, y, r, col, c2) {
    const c = c2 || ctx, cx = Math.round(x), cy = Math.round(y); c.fillStyle = col;
    if (r < 0.75) { c.fillRect(cx, cy, 1, 1); return; }
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) { if (Math.abs(dy) > r) continue; const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.35); c.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
  }
  function ellipse(x, y, rx, ry, col, c2) {
    const c = c2 || ctx, cx = Math.round(x), cy = Math.round(y), ri = Math.ceil(ry); c.fillStyle = col;
    for (let dy = -ri; dy <= ri; dy++) { const u = dy / ry; if (Math.abs(u) > 1) continue; const w = Math.floor(rx * Math.sqrt(1 - u * u) + 0.35); c.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
  }
  function ring(x, y, r, col, ky, frac, a0, dash) {
    const cx = Math.round(x), cy = Math.round(y), n = Math.max(12, Math.round(r * 6.3)), k = ky || 1, m = frac == null ? n : Math.round(n * frac);
    ctx.fillStyle = col;
    for (let i = 0; i < m; i++) { if (dash && Math.floor(i / dash) % 2) continue; const a = (a0 == null ? -Math.PI / 2 : a0) + i / n * TAU; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * k), 1, 1); }
  }
  function line(x0, y0, x1, y1, col, dash, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), ww = w || 1;
    ctx.fillStyle = col;
    for (let i = 0; i <= n; i++) { if (dash && Math.floor(i / dash) % 2) continue; ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n - (ww - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (ww - 1) / 2), ww, ww); }
  }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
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
    '$': '011110010011110', "'": '010010000000000', '"': '101101000000000', '(': '001010010010001', ')': '100010010010100',
    '*': '000101010101000', '#': '101111101111101', '=': '000111000111000', ',': '000000000010100',
  };
  const tk = k => Math.max(1, Math.round(k * W / ART.width));
  function text(s, x, y, k, col, outline, c2, fixedK) {
    const c = c2 || ctx; s = String(s).toUpperCase(); k = fixedK ? k : tk(k);
    const w = s.length * 4 * k - k, ox = Math.round(x - w / 2), oy = Math.round(y - 2.5 * k);
    const draw = (dx, dy, col2) => { c.fillStyle = col2; for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; for (let b = 0; b < 15; b++) if (gl[b] === '1') c.fillRect(ox + dx + i * 4 * k + (b % 3) * k, oy + dy + Math.floor(b / 3) * k, k, k); } };
    if (outline) { draw(-1, 0, outline); draw(1, 0, outline); draw(0, -1, outline); draw(0, 1, outline); draw(1, 1, outline); draw(-1, 1, outline); }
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
  // value noise without the grid look: two samplings in rotated frames, so blobs don't line up with the tiles
  function rnoise(x, y, s) {
    const a = vnoise(x * 0.8 - y * 0.6, x * 0.6 + y * 0.8, s), b = vnoise(x * 0.28 + y * 0.96 + 3.1, -x * 0.96 + y * 0.28 + 1.7, s + 101);
    return clamp(0.5 + ((a + b) * 0.5 - 0.5) * 1.45, 0, 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tint = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
  const mixc = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const INK = [16, 18, 30], E = c => [c[0], c[1], c[2], 255, 1];   // E(): emissive (unshaded) voxel
  // a grim storybook: storybook shapes, but faded and cold, like an old print left in a damp drawer.
  // Colours lose some saturation and light, darks sink toward blue; outlines are a dark shade of the
  // colour they wrap (never flat black), and shadows are cold
  const viv = c => {
    const L = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, k = 0.9, cool = (1 - L / 255) * 6;   // (moody, not drained: the colour comes through)
    return [clamp((L + (c[0] - L) * k) * 0.97 + 2, 0, 255), clamp((L + (c[1] - L) * k) * 0.97 + 3, 0, 255), clamp((L + (c[2] - L) * k) * 0.97 + 3 + cool, 0, 255)];
  };
  const OUT = c => [c[0] * 0.17 + 8, c[1] * 0.17 + 8, c[2] * 0.2 + 18];
  const SHADE = c => [c[0] * 0.6 + 2, c[1] * 0.62 + 4, c[2] * 0.66 + 18];

  // ---------------------------------------------------------------- voxel models (shared with Lizard Island)
  function voxModel(f, hw, hh, hz) {
    const hx = Math.ceil(hw * S) + 1, hy = Math.ceil(hh * S) + 1, GW = hx * 2 + 1, GH = hy * 2 + 1, NZ = Math.max(2, Math.round(hz * S * ZK));
    const vox = [];
    for (let k = 0; k < NZ; k++) {
      const z = (k + 0.5) / (S * ZK), plane = new Array(GW * GH);
      // two samples per voxel in depth, the front one first: thin front details (book spines, dials, screens) never fall between samples
      for (let jy = 0; jy < GH; jy++) { const y = (jy - hy) / S, y2 = y + 0.5 / S; for (let i = 0; i < GW; i++) { const x = (i - hx) / S; plane[jy * GW + i] = f(x, y2, z) || f(x, y, z); } }
      vox.push(plane);
    }
    const top = new Int16Array(GW * GH).fill(-1);
    for (let p = 0; p < GW * GH; p++) for (let k = NZ - 1; k >= 0; k--) if (vox[k][p]) { top[p] = k; break; }
    const Tp = (i, jy) => (i < 0 || jy < 0 || i >= GW || jy >= GH) ? -2 : top[jy * GW + i];
    const slices = [], outl = [];
    for (let k = 0; k < NZ; k++) {
      const [c, x] = mk(GW, GH), [oc, ox] = mk(GW + 2, GH + 2);
      const img = x.createImageData(GW, GH), d = img.data, oimg = ox.createImageData(GW + 2, GH + 2), od = oimg.data;
      const dot = (i, j, oc) => { const o = (j * (GW + 2) + i) * 4; od[o] = oc[0]; od[o + 1] = oc[1]; od[o + 2] = oc[2]; od[o + 3] = 255; };
      for (let jy = 0; jy < GH; jy++) for (let i = 0; i < GW; i++) {
        const c0 = vox[k][jy * GW + i]; if (!c0) continue;
        const col = c0[4] ? c0 : viv(c0); if (c0[3] != null) col[3] = c0[3];
        let f2 = 0.74 + 0.26 * k / (NZ - 1);
        if (k === NZ - 1 || !vox[k + 1][jy * GW + i]) f2 *= 1.1 + clamp((Tp(i + 1, jy) - Tp(i - 1, jy)) * 0.06 + (Tp(i, jy + 1) - Tp(i, jy - 1)) * 0.03, -0.2, 0.16);
        else f2 *= 0.88;
        if (col[4]) f2 = 1;
        const o = (jy * GW + i) * 4;
        d[o] = Math.min(255, col[0] * f2); d[o + 1] = Math.min(255, col[1] * f2); d[o + 2] = Math.min(255, col[2] * f2); d[o + 3] = col[3] == null ? 255 : col[3];
        if (col[3] == null || col[3] > 200) { const oc = OUT(col); dot(i + 1, jy + 1, oc); dot(i, jy + 1, oc); dot(i + 2, jy + 1, oc); dot(i + 1, jy, oc); dot(i + 1, jy + 2, oc); }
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
    const D2 = Math.ceil(Math.hypot(m.w, m.h)) + 3, [can, x] = mk(D2, D2 + m.n);
    drawStack(m, D2 / 2, D2 / 2 + m.n, a, x);
    return { can, ox: Math.round(D2 / 2), oy: Math.round(D2 / 2 + m.n) };
  }

  // ---------------------------------------------------------------- people (facing -y, standing at the origin)
  // o: h, legs, shoe, body / bodyFn, arm, skin, head (fn) / headR, extra, bw, fr (0 stand, 1-2 walk, 3 arms up, 4 empty hands)
  const CHIBI = { legs: 0.25, body: 0.54, head: 1.34 };
  function person(o) {
    const h = o.h, st = o.fr === 1 ? 0.5 : o.fr === 2 ? -0.5 : 0, up = o.fr === 3, bw = o.bw || 1.15, hr = o.headR || 1.2;
    const LG = h * CHIBI.legs, BD = h * CHIBI.body, HK = CHIBI.head, hc0 = h * 0.86, hc1 = BD + 1.22 * HK * 0.8;
    const zmap = z => z < LG ? z * (0.38 * h / LG) : z < BD ? h * 0.38 + (z - LG) * (0.36 * h / (BD - LG)) : h * 0.74 + (z - BD);
    return tagP(o, (x, y, z0) => {
      const z = zmap(z0), ax = Math.abs(x);
      if (o.extra) { const e = o.extra(x, y, z, up); if (e) return e; }
      if (z < h * 0.38) { for (const s of [-1, 1]) { const sy = up ? s * Math.sin(z * 2.2) * 0.6 : s * st; if (Math.abs(x - s * bw * 0.52) < 0.5 && Math.abs(y - sy) < 0.6) return z < 0.55 ? (o.shoe || [30, 26, 24]) : o.legs; } return null; }
      if (z < h * 0.74) {
        if (ax < bw && Math.abs(y) < 0.85) return o.bodyFn ? o.bodyFn(x, y, z) : o.body;
        if (!up && ax >= bw && ax < bw + 0.6 && z > h * 0.44) { const ay = -st * Math.sign(x) * 0.9; if (Math.abs(y - ay) < 0.5) return z < h * 0.5 ? o.skin : o.arm; }
      }
      if (up && ax >= bw && ax < bw + 0.6 && z > h * 0.6 && z < h * 1.12 && Math.abs(y) < 0.5) return z > h * 1.02 ? o.skin : o.arm;
      const hx = x / HK, hy = y / HK, hz = hc0 + (z0 - hc1) / HK;
      if (o.head) { const hcol = o.head(hx, hy, hz); if (hcol !== undefined) return hcol; }
      else if (Math.hypot(hx, hy, (hz - hc0) * 1.05) < hr) return o.skin;
      return null;
    });
  }
  // the 3D build rebuilds people as jointed figures from the same recipe: each person's model function carries its options
  // (P), its overall scale (k), a colour change applied to every part (cm) and, for the hero, the weapon in hand (W)
  function tagP(o, f) { f.P = o; f.k = 1; return f; }
  const scaled = (f, k) => { const g = (x, y, z) => f(x / k, y / k, z / k); if (f.P) { g.P = f.P; g.k = (f.k || 1) * k; g.cm = f.cm; g.W = f.W; g.wid = f.wid; } return g; };
  const recol = (f, m) => { const g = (x, y, z) => { const c = f(x, y, z); return c ? m(c) : null; }; if (f.P) { g.P = f.P; g.k = f.k; g.W = f.W; g.wid = f.wid; g.cm = f.cm ? c => m(f.cm(c)) : m; } return g; };
  const SKIN = [236, 196, 160], SKIN2 = [198, 146, 106], SKIN3 = [150, 102, 70];
  // a plain head: skin sphere, hair cap, two eyes; opts: hair colour, style ('messy'|'slick'|'bun'|'bob'|'bald'|'cap'), glasses, smile, beard, mouth
  function headFn(h, o) {
    const hz0 = h * 0.86, sk = o.skin || SKIN;
    return (x, y, z) => {
      const hz = z - hz0, r = Math.hypot(x, y, hz * 1.05);
      if (o.hat) { const hc = o.hat(x, y, hz); if (hc) return hc; }
      if (r >= 1.22 + (o.style === 'messy' && hz > 0.2 ? 0.18 : 0) + (o.style === 'bob' && hz > -0.6 && y > -0.6 ? 0.2 : 0)) {
        if (o.style === 'bun' && Math.hypot(x, y - 0.5, hz - 1.0) < 0.55) return o.hair;
        if (o.beard && y < -0.4 && hz < -0.3 && hz > -1.3 && Math.abs(x) < 0.9 && Math.hypot(x, y + 0.3, hz + 0.5) < 1.25) return o.beard;
        return undefined;
      }
      const front = y < -0.82;
      if (front && Math.abs(hz - 0.12) < 0.18 && Math.abs(x) > 0.25 && Math.abs(x) < 0.68) return o.eye || [24, 20, 22];
      if (o.glasses && front && Math.abs(hz - 0.12) < 0.3 && Math.abs(x) < 0.95 && (Math.abs(Math.abs(x) - 0.47) > 0.18 || Math.abs(hz - 0.12) > 0.16)) return o.glasses;
      if (o.smile && front && Math.abs(hz + 0.45) < 0.12 && Math.abs(x) < 0.5) return [250, 250, 250];
      if (o.beard && y < -0.4 && hz < -0.25) return o.beard;
      if (o.hair && o.style !== 'bald' && (hz > 0.42 - (y > 0.2 ? 0.9 : 0) - (o.style === 'bob' && Math.abs(x) > 0.75 ? 0.9 : 0))) return (o.style === 'messy' && hash2(Math.floor(x * 4 + 20), Math.floor(y * 4 + 20), Math.floor(z * 4)) > 0.7) ? tint(o.hair, 1.25) : o.hair;
      return sk;
    };
  }
  const TINFOIL = (x, y, hz) => { const r = Math.hypot(x, y); if (hz > 0.55 && hz < 2.9 && r < 1.38 * (1 - (hz - 0.55) / 2.5)) { const n = hash2(Math.floor(x * 3 + 20), Math.floor(y * 3 + 20), Math.floor(hz * 3 + 9)); return n > 0.82 ? [255, 255, 255, 255, 1] : n > 0.4 ? [206, 212, 222] : [160, 166, 178]; } return null; };
  // how each weapon looks hanging from the hand: blade colour, grip colour, how low it reaches, thickness
  const HANG = { bat: [[196, 150, 96], [70, 46, 30], 0.6, 0.55], paper: [[236, 232, 220], [150, 150, 160], 1.6, 0.6], club: [[200, 204, 214], [40, 40, 46], 0.2, 0.3],
    umbrella: [[58, 86, 184], [110, 70, 40], 0.4, 0.6], whip: [[60, 60, 68], [210, 214, 226], 1.4, 0.7], foilsword: [[224, 230, 242], [130, 134, 146], 0.3, 0.45],
    trowel: [[226, 186, 80], [120, 76, 40], 1.5, 0.55], bronze: [[214, 146, 66], [110, 60, 30], 0.2, 0.5],
    plunger: [[200, 62, 50], [196, 154, 100], 0.5, 0.6], baguette: [[208, 150, 78], [208, 150, 78], 0.2, 0.7], chicken: [[250, 216, 70], [244, 204, 60], 1.2, 0.8],
    pan: [[44, 46, 54], [26, 26, 30], 0.8, 0.8], noodle: [[255, 116, 176], [255, 116, 176], 0.1, 0.6], fish: [[140, 166, 190], [110, 136, 164], 0.9, 0.7],
    knife: [[214, 220, 230], [60, 44, 34], 2.0, 0.32], pistol: [[44, 46, 54], [30, 30, 34], 2.1, 0.34] };
  // what the hero wears, from the wardrobe in the bedroom (looks only): a shirt colour, a trouser colour, a hairstyle
  const WEAR = {
    tops: [['MUSTARD', [170, 124, 56]], ['CHARCOAL', [58, 60, 70]], ['RUST', [138, 52, 40]], ['NAVY', [44, 56, 100]], ['MOSS', [76, 100, 62]], ['BONE', [204, 196, 178]]],
    legs: [['DENIM', [50, 62, 96]], ['BLACK', [32, 32, 38]], ['KHAKI', [148, 128, 92]], ['GREY', [98, 100, 108]], ['BROWN', [88, 64, 46]]],
    hair: [['MESSY', 'messy'], ['SLICK', 'slick'], ['BOB', 'bob'], ['BUN', 'bun'], ['SHAVED', 'bald']],
  };
  let HL = { top: 0, legs: 0, hair: 0 }, HSIG = '';
  function heroShape(fr, hat, wp) {
    const h = 7, hood = (WEAR.tops[HL.top] || WEAR.tops[0])[1], W = wp === 'none' ? null : HANG[wp || 'bat'] || HANG.bat;   // ('none': nothing in hand yet)
    const f = person({ h, fr, legs: (WEAR.legs[HL.legs] || WEAR.legs[0])[1], shoe: [210, 206, 196], skin: SKIN, arm: hood, hero: true,
      bodyFn: (x, y, z) => (y > 0.55 && z > h * 0.62) ? tint(hood, 0.8) : (Math.abs(x) < 0.5 && y < -0.6 && Math.abs(z - h * 0.5) < 0.35) ? tint(hood, 0.75) : hood,
      head: headFn(h, { hair: [96, 62, 38], style: (WEAR.hair[HL.hair] || WEAR.hair[0])[1], hat: hat ? TINFOIL : null }),
      extra: (x, y, z, up) => {
        if (up || fr === 4) return null;
        if (W && x > 1.3 && x < 1.3 + W[3] && y > -0.6 && y < 0.1 && z > W[2] && z < h * 0.5) return z > h * 0.5 - 0.8 ? W[1] : W[0];   // the weapon, hanging
        return null;
      } });
    f.W = W; f.wid = W ? wp || 'bat' : null; return f;
  }
  function lizardMan(o) {
    const h = 7;
    return person({ h, fr: o.fr, bw: o.bw, legs: o.uni2 || o.uni, shoe: [40, 34, 28], skin: o.skin, arm: o.uni, lizard: true,
      bodyFn: o.bodyFn || ((x, y, z) => Math.abs(z - h * 0.42) < 0.22 ? [40, 34, 28] : o.uni), headR: 1.15,
      head: (x, y, z) => {
        const hz = z - h * 0.86, inHead = Math.hypot(x, y * 0.95, hz * 1.05) < 1.15;
        const snout = y < -0.55 && y > -2.0 && Math.abs(x) < 0.62 - (-y - 0.55) * 0.12 && hz > -0.55 && hz < 0.2;
        if (!inHead && !snout) { if (o.hair && hz > 0.6 && Math.hypot(x, y + 0.2, hz - 0.9) < 0.75) return o.hair; return undefined; }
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
  const LZ = { skin: [98, 176, 86], skin2: [70, 140, 64] };
  const suitBody = (h, suit) => (x, y, z) => { const ax = Math.abs(x); if (y < -0.55 && ax < 0.36 && z > h * 0.5) return ax < 0.12 ? [150, 30, 40] : [240, 240, 244]; return suit; };
  const SHAPE = {
    hero: fr => heroShape(fr, false), heroHat: fr => heroShape(fr, true),
    suit: fr => { const h = 7.2; return person({ h, fr, legs: [28, 30, 38], shoe: [10, 10, 12], skin: [226, 188, 152], arm: [28, 30, 38], bodyFn: suitBody(h, [28, 30, 38]),
      head: headFn(h, { hair: [24, 20, 18], style: 'slick', skin: [226, 188, 152], glasses: [8, 8, 12] }),
      extra: (x, y, z) => (x < -1.05 && x > -1.35 && Math.abs(y) < 0.2 && Math.abs(z - h * 0.86) < 0.25) ? [200, 220, 255, 255, 1] : null }); },
    intern: fr => { const h = 6.9; return person({ h, fr, legs: [176, 156, 116], shoe: [80, 56, 40], skin: [232, 190, 150], arm: [238, 238, 242],
      bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && z > h * 0.5 && z < h * 0.6) ? [255, 255, 255, 255, 1] : (y < -0.6 && Math.abs(Math.abs(x) - 0.5) < 0.12 && z > h * 0.58) ? [60, 110, 220] : [238, 238, 242],
      head: headFn(h, { hair: [140, 96, 52], style: 'bob', skin: [232, 190, 150], smile: true }) }); },
    internL: fr => lizardMan({ fr, ...LZ, uni: [238, 238, 242], uni2: [176, 156, 116] }),
    lizcop: fr => lizardMan({ fr, ...LZ, uni: [44, 62, 116], uni2: [30, 38, 70] }),   // police.js: a scaled officer
    dana: fr => { const h = 7; return person({ h, fr, legs: [70, 60, 56], shoe: [60, 40, 30], skin: [238, 200, 170], arm: [196, 170, 120],
      bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.18 && z > h * 0.48) ? [240, 236, 228] : (y < -0.62 && x > 0.4 && x < 0.8 && Math.abs(z - h * 0.62) < 0.3) ? [255, 255, 255, 255, 1] : [196, 170, 120],
      head: headFn(h, { hair: [160, 70, 40], style: 'bob', skin: [238, 200, 170] }) }); },
    danaL: fr => lizardMan({ fr, ...LZ, uni: [196, 170, 120], uni2: [70, 60, 56], hair: [160, 70, 40] }),
    guard: fr => { const h = 7.2, uni = [44, 58, 104]; return person({ h, fr, legs: [32, 40, 72], shoe: [16, 16, 18], skin: SKIN2, arm: uni,
      bodyFn: (x, y, z) => Math.abs(z - h * 0.42) < 0.2 ? [30, 26, 22] : (y < -0.6 && x < -0.3 && x > -0.75 && Math.abs(z - h * 0.62) < 0.22) ? [255, 210, 70] : uni,
      head: headFn(h, { hair: [40, 30, 22], style: 'bald', skin: SKIN2, hat: (x, y, hz) => (hz > 0.4 && hz < 0.95 && Math.hypot(x, y) < 1.3) || (hz > 0.35 && hz < 0.5 && y < -0.6 && y > -1.7 && Math.abs(x) < 1) ? (y < -1.1 && hz > 0.55 && Math.abs(x) < 0.2 ? [255, 210, 70] : [36, 46, 86]) : null }),
      extra: (x, y, z, up) => (!up && x > 1.25 && x < 1.75 && y < -0.2 && y > -1.6 && Math.abs(z - h * 0.5) < 0.22) ? (y < -1.35 ? [255, 250, 200, 255, 1] : [60, 60, 66]) : null }); },
    clerk: fr => { const h = 6.9; return person({ h, fr, legs: [50, 50, 60], shoe: [30, 30, 30], skin: SKIN3, arm: [238, 238, 240],
      bodyFn: (x, y, z) => (Math.abs(x) > 0.35 || y > 0) ? [200, 40, 44] : [238, 238, 240],
      head: headFn(h, { hair: [20, 16, 14], style: 'bald', skin: SKIN3, hat: (x, y, hz) => (hz > 0.45 && hz < 1.0 && Math.hypot(x, y) < 1.28) || (hz > 0.4 && hz < 0.55 && y < -0.5 && y > -1.8 && Math.abs(x) < 0.9) ? [200, 40, 44] : null }) }); },
    cop: fr => { const h = 7.3, uni = [40, 70, 130]; return person({ h, fr, legs: [26, 36, 70], shoe: [12, 12, 14], skin: SKIN, arm: uni,
      bodyFn: (x, y, z) => (y < -0.6 && x < -0.3 && x > -0.7 && Math.abs(z - h * 0.62) < 0.25) ? [255, 214, 80] : uni,
      head: headFn(h, { hair: [90, 60, 40], style: 'bald', beard: null, hat: (x, y, hz) => { if (hz > 0.45 && hz < 1.15 && Math.hypot(x, y) < 1.35) return (y < -1 && hz > 0.65 && Math.abs(x) < 0.25) ? [255, 214, 80] : [26, 36, 70]; if (hz > 0.4 && hz < 0.55 && y < -0.5 && y > -1.7 && Math.abs(x) < 1) return [16, 16, 20]; if (y < -0.95 && Math.abs(hz + 0.25) < 0.12 && Math.abs(x) < 0.55) return [90, 60, 40]; return null; } }) }); },
    granny: fr => scaled(person({ h: 6.6, fr, legs: [120, 110, 130], shoe: [60, 40, 50], skin: SKIN, arm: [140, 80, 150], bw: 1.2,
      bodyFn: (x, y, z) => (Math.floor(z * 2.5) % 2 && Math.abs(x) > 0.3) ? [150, 90, 160] : [130, 74, 140],
      head: headFn(6.6, { hair: [210, 210, 214], style: 'bun', glasses: [220, 220, 230] }) }), 0.92),
    tom: fr => { const h = 7; return person({ h, fr, legs: [200, 190, 170], shoe: [120, 90, 70], skin: SKIN, arm: [130, 92, 60],
      bodyFn: (x, y, z) => (Math.floor((x + 3) * 2.5) % 2) ? [130, 92, 60] : [110, 76, 50],
      head: headFn(h, { hair: [180, 180, 186], style: 'bald', beard: [196, 196, 200], hat: TINFOIL }) }); },
    mia: fr => scaled(person({ h: 6.6, fr, legs: [60, 70, 110], shoe: [220, 60, 70], skin: SKIN2, arm: [250, 200, 60],
      body: [250, 200, 60], head: headFn(6.6, { hair: [30, 22, 20], style: 'bob', skin: SKIN2, hat: (x, y, hz) => (hz > 0.55 && hz < 1.05 && Math.hypot(x, y) < 1.28) || (hz > 0.5 && hz < 0.65 && y > 0.4 && y < 1.7 && Math.abs(x) < 0.85) ? [60, 150, 220] : null }),
      extra: (x, y, z, up) => (!up && Math.abs(x) < 0.9 && y < -0.85 && y > -1.5 && Math.abs(z - 3.7) < 0.3) ? (Math.abs(x) < 0.2 ? [120, 255, 140, 255, 1] : [40, 40, 50]) : null }), 0.86),
    gail: fr => { const h = 6.9; return person({ h, fr, legs: [40, 40, 50], shoe: [20, 20, 24], skin: [240, 204, 176], arm: [60, 150, 150], body: [60, 150, 150],
      head: headFn(h, { hair: [26, 22, 26], style: 'bob', skin: [240, 204, 176], glasses: [30, 30, 36], hat: (x, y, hz) => (Math.abs(x) > 1.05 && Math.abs(x) < 1.3 && Math.abs(hz) < 0.3 && Math.abs(y) < 0.3) ? [30, 30, 34] : null }) }); },
    dale: fr => scaled(person({ h: 7.2, fr, bw: 1.45, legs: [30, 38, 70], shoe: [14, 14, 16], skin: SKIN2, arm: [44, 58, 104],
      bodyFn: (x, y, z) => Math.abs(z - 3.1) < 0.22 ? [30, 26, 22] : (y < -0.7 && Math.abs(z - 4.6) < 0.25) ? [255, 220, 60] : [44, 58, 104],
      head: headFn(7.2, { hair: [40, 30, 22], style: 'bald', skin: SKIN2, hat: (x, y, hz) => { if (Math.hypot(x, y, hz * 0.9) < 1.42 && hz > 0.1) return y < -0.7 && hz < 0.6 ? [120, 170, 220, 200] : [40, 46, 60]; return null; } }),
      extra: (x, y, z) => {
        if (y < -1.65 && y > -2.05 && Math.abs(x) < 1.9 && z > 0.7 && z < 6.1) { if (Math.abs(z - 4.2) < 0.25 && Math.abs(x) < 1.4) return [255, 255, 255, 230]; if (Math.abs(x) > 1.75 || z > 5.9 || z < 0.9) return [70, 80, 96]; return [150, 196, 236, 200]; }
        return null;
      } }), 1.45),
    rex: fr => scaled(person({ h: 7.2, fr, legs: [30, 36, 60], shoe: [14, 14, 16], skin: [232, 186, 140], arm: [34, 44, 80], bodyFn: suitBody(7.2, [34, 44, 80]),
      head: headFn(7.2, { hair: [210, 214, 222], style: 'slick', skin: [232, 186, 140], smile: true }),
      extra: (x, y, z, up) => (!up && x > 1.2 && x < 1.65 && y < -0.3 && y > -1.3 && Math.abs(z - 4.2) < (y < -1.0 ? 0.35 : 0.15)) ? (y < -1.0 ? [60, 60, 66] : [30, 30, 34]) : null }), 1.5),
    rexL: fr => scaled(lizardMan({ fr, skin: [86, 168, 90], skin2: [60, 128, 66], uni: [34, 44, 80], uni2: [30, 36, 60], hair: [210, 214, 222], bodyFn: suitBody(7, [34, 44, 80]) }), 1.7),
    rat: fr => (x, y, z) => {
      const st = fr === 1 ? 0.25 : fr === 2 ? -0.25 : 0;
      if (Math.hypot(x / 0.75, (y - 0.2) / 1.25, (z - 0.85) / 0.65) < 1) return [118, 104, 96];
      if (Math.hypot(x / 0.5, (y + 1.15) / 0.6, (z - 0.95) / 0.5) < 1) return (y < -1.55) ? [230, 150, 160] : [130, 116, 106];
      if (y < -1.1 && Math.abs(Math.abs(x) - 0.25) < 0.1 && Math.abs(z - 1.15) < 0.1) return [255, 60, 60, 255, 1];
      if (Math.abs(Math.abs(x) - 0.35) < 0.18 && Math.abs(y + 0.9) < 0.15 && z > 1.2 && z < 1.65) return [200, 140, 150];
      if (y > 1.2 && y < 2.6 && Math.abs(x - Math.sin(y * 2) * 0.2) < 0.13 && z < 0.5) return [220, 150, 160];
      for (const s of [-1, 1]) if (Math.abs(x - s * 0.5) < 0.18 && Math.abs(y - (s * st)) < 0.2 && z < 0.4) return [90, 80, 74];
      return null;
    },
    tvhead: () => (x, y, z) => {
      if (z > 3.2 && z < 6.2 && Math.abs(x) < 1.6 && Math.abs(y) < 1.35) {
        if (y < -1.15 && Math.abs(x) < 1.2 && z > 3.6 && z < 5.8) { const n = hash2(Math.floor(x * 5 + 20), Math.floor(z * 5), 3); if (Math.abs(z - 5.0) < 0.2 && Math.abs(Math.abs(x) - 0.5) < 0.2) return [20, 20, 30, 255, 1]; if (Math.abs(z - 4.2) < 0.15 && Math.abs(x) < 0.6) return [20, 20, 30, 255, 1]; return n > 0.5 ? [220, 230, 240, 255, 1] : [150, 160, 176, 255, 1]; }
        return Math.abs(x) > 1.4 || z > 6.0 ? [70, 64, 60] : [110, 98, 86];
      }
      if ((Math.abs(x - 0.6 - (z - 6.2) * 0.4) < 0.12 || Math.abs(x + 0.6 + (z - 6.2) * 0.4) < 0.12) && z > 6.2 && z < 7.6 && Math.abs(y) < 0.12) return [180, 180, 190];
      if (Math.abs(x) < 0.12 && Math.abs(y - Math.sin(z * 3) * 0.2) < 0.12 && z > 1.0 && z <= 3.2) return [30, 30, 30];
      return null;
    },
    relay: () => (x, y, z) => {
      if (z < 1.2 && Math.abs(x) < 2.2 && Math.abs(y) < 2.2) return z > 1.0 ? [236, 196, 40] : [80, 84, 96];
      if (Math.hypot(x, y) < 0.5 && z < 8) return [140, 146, 160];
      if (z > 7.6 && z < 8.6 && Math.hypot(x, y) < 1.1) return [200, 206, 220];
      if (Math.abs(z - 4) < 0.25 && Math.hypot(x, y) < 1.3) return [110, 116, 130];
      return null;
    },
  };
  SHAPE.phantom = SHAPE.suit;
  const PLASTIC = [222, 210, 196];
  const blankHead = (x, y, hz) => null;
  SHAPE.mannequin = fr => person({ h: 7, fr, legs: [60, 66, 90], shoe: PLASTIC, skin: PLASTIC, arm: PLASTIC,
    bodyFn: (x, y, z) => (Math.abs(z - 4.2) < 0.25 ? [40, 40, 50] : [74, 104, 150]), head: headFn(7, { hair: null, style: 'bald', skin: PLASTIC, eye: PLASTIC }) });
  SHAPE.galleria = fr => scaled(person({ h: 7.2, fr, bw: 1.4, legs: [200, 60, 80], shoe: [30, 30, 36], skin: PLASTIC, arm: [240, 200, 60],
    bodyFn: (x, y, z) => (y < -0.7 && Math.abs(x) < 0.9 && Math.abs(z - 4.6) < 0.5) ? [255, 255, 255] : (Math.floor(z * 2) % 2 ? [240, 200, 60] : [200, 60, 80]),
    head: headFn(7.2, { hair: [30, 30, 36], style: 'slick', skin: PLASTIC, smile: true, eye: [10, 10, 14],
      hat: (x, y, hz) => (hz > 0.7 && hz < 2.2 && Math.hypot(x, y) < 0.95) || (hz > 0.6 && hz < 0.8 && Math.hypot(x, y) < 1.7) ? [30, 30, 36] : null }) }), 1.8);
  SHAPE.nightshift = fr => scaled(SHAPE.guard(fr), 1.4);
  // the branches: reptilians, the Grove, NutriMax, Site 9, the Cloud Station, Lunar Pictures, Atlantis
  const armor = (x, y, z) => (Math.floor(z * 2) % 2 ? [74, 86, 60] : [56, 66, 46]);
  const hairnet = (x, y, hz) => (hz > 0.3 && hz < 0.9 && Math.hypot(x, y) < 1.3) ? [210, 214, 222] : null;
  Object.assign(SHAPE, {
    lizard: fr => lizardMan({ fr, ...LZ, uni: [60, 70, 50], uni2: [44, 50, 38], bodyFn: armor }),
    shifter: civ({ body: [150, 120, 90], legs: [70, 70, 90], hair: [60, 40, 30], style: 'messy', smile: true }),
    shifterL: fr => lizardMan({ fr, ...LZ, uni: [150, 120, 90], uni2: [70, 70, 90] }),
    assassin: fr => scaled(lizardMan({ fr, skin: [90, 70, 140], skin2: [64, 50, 110], uni: [30, 26, 40], uni2: [24, 20, 30] }), 0.92),
    lizardking: fr => scaled(lizardMan({ fr, skin: [70, 150, 80], skin2: [50, 120, 60], uni: [130, 30, 50], uni2: [90, 20, 36], hair: [230, 190, 60] }), 1.8),
    cultist: civ({ body: [110, 40, 46], legs: [110, 40, 46], arm: [110, 40, 46], hat: (x, y, hz) => {
      const r = Math.hypot(x, y + 0.1), R = 1.48 * Math.min(1, 1 - (hz - 0.35) / 2.6);
      if (hz < -1.3 || hz > 2.9 || r > R) return null;
      if (y < -0.6 && Math.abs(x) < 0.72 && hz > -0.45 && hz < 0.62 && r > R - 0.9) return (Math.abs(hz - 0.12) < 0.16 && Math.abs(Math.abs(x) - 0.36) < 0.16) ? E([255, 210, 70]) : [26, 14, 18];   // the dark inside, two eyes
      return (Math.floor(hz * 3 + 9) % 3 === 0 && r > R - 0.2) ? [100, 78, 56] : [120, 96, 70];
    } }),
    owl: () => (x, y, z) => {
      if (z < 0.8 && Math.hypot(x, y) < 1.2) return [90, 70, 50];
      if (Math.hypot(x / 3.2, y / 2.6, (z - 5) / 4.4) < 1) { if (y < -1.6 && z > 6.6 && z < 8.4 && Math.abs(Math.abs(x) - 1.2) < 0.8) return Math.abs(Math.abs(x) - 1.2) < 0.35 ? [20, 16, 12] : E([255, 200, 60]); if (y < -2 && Math.abs(x) < 0.4 && z > 5.6 && z < 6.6) return [230, 180, 60]; return y < -1.2 && z < 6 ? ((Math.floor(z * 2) + Math.floor(x * 2 + 9)) % 2 ? [176, 156, 118] : [150, 130, 96]) : [120, 96, 70]; }
      if (z > 8.6 && z < 10.6 && Math.abs(Math.abs(x) - 1.8) < 0.5 - (z - 8.6) * 0.18 && Math.abs(y) < 0.6) return [110, 86, 60];
      return null;
    },
    worker: civ({ body: [230, 230, 236], legs: [90, 96, 110], hair: [60, 40, 30], hat: hairnet }),
    qc: fr => scaled(person({ h: 7.2, fr, bw: 1.5, legs: [70, 70, 80], shoe: [30, 30, 34], skin: [180, 186, 196], arm: [230, 230, 236],
      bodyFn: (x, y, z) => (y < -0.75 && Math.abs(x) < 0.8 && Math.abs(z - 4.4) < 0.7) ? [240, 236, 200] : [230, 230, 236], head: headFn(7.2, { style: 'bald', skin: [180, 186, 196], eye: E([255, 60, 60]), hat: hairnet }) }), 1.7),
    mib: fr => person({ h: 7.2, fr, legs: [18, 18, 22], shoe: [8, 8, 10], skin: [226, 188, 152], arm: [18, 18, 22], bodyFn: suitBody(7.2, [18, 18, 22]), head: headFn(7.2, { hair: [24, 20, 18], style: 'slick', skin: [226, 188, 152], glasses: [6, 6, 8] }) }),
    drone: () => (x, y, z) => {
      if (Math.abs(x) < 0.6 && Math.abs(y) < 2.2 && z > 3 && z < 4) return y < -1.8 ? [60, 70, 80] : [200, 206, 214];
      if (Math.abs(y) < 0.5 && Math.abs(x) < 2.6 && z > 3.3 && z < 3.6) return [170, 176, 186];
      if (y > 1.6 && y < 2.2 && Math.abs(x) < 0.15 && z >= 4 && z < 5) return [170, 176, 186];
      if (y > 2.2 && y < 2.6 && Math.abs(x) < 0.3 && z > 3.2 && z < 3.8) return E([230, 250, 255]);
      return null;
    },
    rover: () => (x, y, z) => {
      if (z < 0.9 && Math.abs(Math.abs(x) - 1.6) < 0.4 && Math.abs(Math.abs(y) - 1.3) < 0.6) return [40, 40, 46];
      if (box3(x, y, z, 2, 1.8, 0.9, 2.4)) return [200, 200, 206];
      if (Math.hypot(x, y + 0.6) < 0.25 && z < 4) return [120, 120, 130];
      if (box3(x, y + 0.9, z, 0.8, 0.6, 4, 5)) return y < -1.35 && Math.abs(x) < 0.35 ? E([255, 80, 80]) : [60, 60, 70];
      return null;
    },
    director: fr => scaled(person({ h: 7, fr, legs: [60, 50, 40], shoe: [30, 24, 20], skin: SKIN, arm: [200, 170, 110], body: [200, 170, 110],
      head: headFn(7, { hair: [40, 30, 24], style: 'bald', beard: [60, 44, 30], glasses: [20, 20, 24], hat: (x, y, hz) => (hz > 0.5 && hz < 0.95 && Math.hypot(x - 0.3, y) < 1.45) ? [30, 30, 36] : null }),
      extra: (x, y, z, up) => (!up && x > 1.2 && x < 2.6 && y < -0.3 && y > -2.2 && Math.abs(z - 4.2) < 0.25 + (-y - 0.3) * 0.25) ? [230, 200, 60] : null }), 1.5),
    crab: () => (x, y, z) => {
      if (Math.hypot(x / 2, y / 1.4, (z - 0.9) / 0.8) < 1) return z > 1.3 ? [210, 90, 64] : [176, 64, 48];
      if (Math.hypot(Math.abs(x) - 1.9, y + 1.6, z - 0.8) < 0.6) return [214, 96, 66];
      if (y < -1 && Math.abs(Math.abs(x) - 0.5) < 0.15 && z > 1.4 && z < 2.1) return z > 1.9 ? [20, 20, 20] : [176, 64, 48];
      if (z < 0.5 && Math.abs(Math.abs(x) - 2.0) < 0.5 && Math.abs(y) < 1 && Math.abs(Math.sin(y * 4)) < 0.4) return [150, 56, 40];
      return null;
    },
    gordo: civ({ body: [90, 100, 60], legs: [70, 76, 50], hair: [120, 100, 80], beard: [130, 110, 90], style: 'messy', hat: (x, y, hz) => (hz > 0.45 && hz < 1.0 && Math.hypot(x, y) < 1.28) || (hz > 0.4 && hz < 0.55 && y < -0.5 && y > -1.7 && Math.abs(x) < 0.9) ? [80, 90, 54] : null }),
  });
  SHAPE.mibboss = fr => scaled(SHAPE.mib(fr), 1.5);
  // batch 2
  const ROBE = (col, trim) => (x, y, z) => (y < -0.6 && Math.abs(x) < 0.25) ? trim : col;
  const eyeMask = (x, y, hz) => (hz > -0.5 && hz < 0.7 && Math.hypot(x, y) < 1.32 && y < -0.3) ? ((y < -1.0 && Math.abs(hz - 0.15) < 0.28 && Math.abs(x) < 0.32) ? E([255, 230, 120]) : [214, 184, 90]) : null;
  const ghost = c => [c[0], c[1], c[2], 150];
  Object.assign(SHAPE, {
    draco: fr => lizardMan({ fr, skin: [150, 60, 50], skin2: [110, 40, 36], uni: [50, 46, 54], uni2: [36, 32, 40], bodyFn: (x, y, z) => (Math.floor(z * 2) % 2 ? [70, 64, 76] : [50, 46, 54]) }),
    empress: fr => scaled(lizardMan({ fr, skin: [160, 70, 60], skin2: [120, 46, 40], uni: [90, 30, 110], uni2: [60, 20, 76], hair: [240, 200, 70] }), 1.85),
    acolyte: civ({ body: [40, 50, 100], legs: [40, 50, 100], arm: [40, 50, 100], bodyFn: ROBE([40, 50, 100], [214, 184, 90]), hat: eyeMask }),
    architect: fr => scaled(person({ h: 7.2, fr, legs: [30, 36, 80], shoe: [20, 20, 24], skin: SKIN, arm: [30, 36, 80], bodyFn: ROBE([30, 36, 80], [230, 196, 90]), head: headFn(7.2, { hair: [220, 220, 226], style: 'slick', beard: [220, 220, 226], hat: eyeMask }),
      extra: (x, y, z, up) => (!up && x > 1.2 && x < 1.5 && Math.abs(y + 0.8) < 1.2 && z > 1 && z < 5.6) ? [214, 184, 90] : null }), 1.6),
    butler: civ({ body: [24, 24, 30], legs: [24, 24, 30], arm: [236, 236, 240], hair: [90, 90, 96], style: 'slick', bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.4 && z > 4.6) ? [236, 236, 240] : [24, 24, 30] }),
    chairman: fr => scaled(person({ h: 7.2, fr, legs: [50, 52, 60], shoe: [16, 16, 18], skin: [230, 196, 170], arm: [50, 52, 60], bodyFn: suitBody(7.2, [50, 52, 60]), head: headFn(7.2, { hair: [236, 236, 240], style: 'slick', skin: [230, 196, 170], smile: true, glasses: [180, 160, 80] }) }), 1.6),
    echo: fr => recol(heroShape(fr, false, 'bat'), c => ghost([c[0] * 0.6 + 60, c[1] * 0.7 + 80, Math.min(255, c[2] * 0.6 + 150)])),
    chrono: () => (x, y, z) => {
      if (z < 0.8 && Math.hypot(x, y) < 0.8) return [90, 80, 60];
      const r = Math.hypot(x, z - 6), ay = Math.abs(y);
      if (r < 4 && ay < 0.7) { if (r > 3.5) return [200, 170, 80]; if (y < -0.4 && (Math.abs(x) < 0.25 && z > 6 && z < 9.2 || Math.abs(z - 6) < 0.25 && x > 0 && x < 2.6)) return [20, 20, 24]; if (y < -0.4 && r > 3 && Math.floor(Math.atan2(z - 6, x) / (TAU / 12) + 12) % 1 === 0 && r > 3.1) return [40, 40, 50]; return [236, 230, 210]; }
      if (Math.abs(x) < 0.3 && ay < 0.3 && z >= 0.8 && z < 2.2) return [200, 170, 80];
      return null;
    },
    sailorghost: fr => recol(SHAPE.sailor(fr), c => ghost([c[0] * 0.5 + 70, c[1] * 0.6 + 100, Math.min(255, c[2] * 0.5 + 150)])),
    captain: fr => scaled(recol(SHAPE.sailor(fr), c => ghost([c[0] * 0.5 + 80, c[1] * 0.55 + 110, Math.min(255, c[2] * 0.5 + 160)])), 1.6),
    mudman: fr => person({ h: 7, fr, legs: [90, 70, 50], shoe: [70, 54, 40], skin: [110, 86, 60], arm: [100, 78, 54], bodyFn: (x, y, z) => (hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), 7) > 0.6 ? [120, 94, 66] : [96, 74, 52]), head: headFn(7, { style: 'bald', skin: [110, 86, 60], eye: E([255, 200, 120]) }) }),
    giant: fr => scaled(person({ h: 7.2, fr, bw: 1.2, legs: [214, 206, 186], shoe: [190, 182, 160], skin: [226, 218, 198], arm: [214, 206, 186],
      bodyFn: (x, y, z) => (Math.floor(z * 2.4) % 2 && Math.abs(x) > 0.2) ? [226, 218, 198] : [60, 54, 50], head: headFn(7.2, { style: 'bald', skin: [226, 218, 198], eye: [20, 18, 16] }) }), 2.0),
    projectionist: () => (x, y, z) => {
      if (box3(x, y, z, 2.6, 2.2, 3, 6.4)) return y < -1.9 && Math.hypot(x, z - 4.7) < 1.3 ? E([200, 230, 255]) : (z > 6 ? [80, 84, 100] : [56, 60, 76]);
      if (Math.hypot(x - 1.4, z - 7.4) < 1.2 && Math.abs(y) < 0.4 || Math.hypot(x + 1.4, z - 7.4) < 1.2 && Math.abs(y) < 0.4) return Math.hypot(x - Math.sign(x) * 1.4, z - 7.4) < 0.4 ? [200, 200, 210] : [40, 40, 48];
      return null;
    },
    bigfoot: fr => scaled(person({ h: 7.4, fr, bw: 1.4, legs: [96, 66, 44], shoe: [70, 48, 32], skin: [96, 66, 44], arm: [96, 66, 44], bodyFn: (x, y, z) => (hash2(Math.floor(x * 4 + 9), Math.floor(z * 4), 3) > 0.7 ? [116, 82, 56] : [96, 66, 44]),
      head: headFn(7.4, { hair: [96, 66, 44], style: 'messy', skin: [130, 100, 76], beard: [96, 66, 44] }) }), 1.35),
    mothman: fr => scaled(person({ h: 7.4, fr, legs: [30, 28, 34], shoe: [20, 18, 22], skin: [36, 32, 40], arm: [30, 28, 34], body: [30, 28, 34],
      head: headFn(7.4, { style: 'bald', skin: [36, 32, 40], eye: E([255, 40, 40]) }),
      extra: (x, y, z) => (y > 0.5 && y < 1.1 && Math.abs(x) < 3.6 - Math.abs(z - 5) * 0.4 && z > 2.2 && z < 7.6 && Math.abs(x) > 0.9) ? (Math.floor(Math.abs(x) * 2) % 2 ? [56, 50, 60] : [44, 40, 50]) : null }), 1.35),
  });
  SHAPE.bodyguard = SHAPE.mib;
  const lanyardTie = (x, y, z, up) => (!up && y < -0.95 && y > -1.3 && Math.abs(x) < 0.22 && z > 3.2 && z < 5.4) ? [150, 40, 50] : (!up && y < -0.95 && y > -1.3 && Math.abs(Math.abs(x) - 0.55 + (5.6 - z) * 0.12) < 0.12 && z > 3.4 && z < 5.6) ? [70, 120, 210] : (!up && y < -0.95 && y > -1.3 && Math.abs(x - 0.45) < 0.32 && Math.abs(z - 3.4) < 0.36) ? [240, 240, 244] : null;
  Object.assign(SHAPE, {
    staff: civ({ body: [222, 226, 232], legs: [56, 60, 76], hair: [80, 60, 44], style: 'messy', extra: lanyardTie }),
    labcoat: civ({ body: [236, 238, 242], legs: [210, 214, 222], hair: [150, 150, 156], style: 'messy', glasses: [40, 60, 70], extra: lanyardTie }),   // airbase.js: a scientist (white coat to the knees)
    manager: civ({ scale: 1.55, body: [70, 76, 96], legs: [44, 46, 58], hair: [150, 150, 156], style: 'bald', glasses: true,
      extra: (x, y, z, up) => { const t = lanyardTie(x, y, z, up); if (t) return t; if (!up && x > 1.1 && x < 1.9 && y < -0.4 && y > -1.6 && z > 2.4 && z < 4.6) return Math.abs(z - 4.3) < 0.15 ? [200, 200, 210] : [150, 110, 70]; return null; } }),
  });
  Object.assign(SHAPE, {
    gator: fr => (x, y, z) => {                      // an albino sewer gator (unionized)
      const st = fr === 1 ? 0.3 : fr === 2 ? -0.3 : 0, w = Math.sin(y * 0.9 + st * 3) * 0.3;
      if (y > -1.6 && y < 2.6 && Math.hypot((x - w) / 1.3, (z - 0.9) / 0.75) < 1) return z > 1.4 && (Math.floor(y * 1.6 + 9) & 1) ? [206, 210, 196] : [226, 228, 214];
      if (y <= -1.6 && y > -4.4 && Math.abs(x) < 0.9 - (-1.6 - y) * 0.12 && z < 1.4 && z > 0.3) { if (y > -2.4 && z > 1.0 && Math.abs(Math.abs(x) - 0.5) < 0.18) return [255, 90, 70, 255, 1]; if (z < 0.75 && y < -2.6 && Math.abs(x) > 0.45) return [250, 250, 240]; return [214, 218, 204]; }
      if (y >= 2.6 && y < 5.6 && Math.abs(x - w * 2 - Math.sin(y * 1.3) * 0.4) < 0.7 - (y - 2.6) * 0.2 && z < 1.0 && z > 0.3) return [210, 214, 200];
      for (const [lx, ly] of [[-1, -1], [1, -1], [-1, 1.6], [1, 1.6]]) if (Math.abs(x - lx * 1.4) < 0.3 && Math.abs(y - ly - st * lx) < 0.35 && z < 0.7) return [196, 200, 186];
      return null;
    },
    mole: fr => (x, y, z) => {                       // a tunnel mole in a hard hat, on the clock
      const st = fr === 1 ? 0.25 : fr === 2 ? -0.25 : 0;
      if (Math.hypot(x / 1.5, y / 1.3, (z - 2.4) / 2) < 1) return (y < -0.9 && z > 2.6 && z < 3.4 && Math.abs(x) < 0.6) ? [230, 150, 160] : [96, 76, 70];
      if (Math.hypot(x / 1.25, (y + 0.4) / 1.25, (z - 4.3) / 0.6) < 1 && z > 4.1) return z > 4.6 && y < -0.9 && Math.abs(x) < 0.3 ? E([255, 246, 180]) : [230, 190, 40];
      if (Math.abs(Math.abs(x) - 1.4) < 0.4 && Math.abs(y + 0.6) < 0.5 && Math.abs(z - 2) < 0.4) return [236, 200, 186];
      for (const s of [-1, 1]) if (Math.abs(x - s * 0.7) < 0.35 && Math.abs(y - s * st) < 0.4 && z < 0.6) return [70, 56, 50];
      return null;
    },
  });
  Object.assign(SHAPE, {
    pagegolem: fr => person({ h: 7, fr, legs: [214, 208, 190], shoe: [150, 146, 136], skin: [236, 230, 212], arm: [226, 220, 200],
      bodyFn: (x, y, z) => (Math.floor(z * 3) % 2 && y < -0.5 && Math.abs(x) < 0.8) ? [110, 110, 124] : [236, 230, 212], head: headFn(7, { style: 'bald', skin: [236, 230, 212], eye: [30, 30, 40] }) }),
    latefee: () => (x, y, z) => {
      if (Math.abs(y) < 0.45 && Math.abs(x) < 3.2 && z > 3 && z < 9) { const ax = Math.abs(x); if (ax > 2.9 || z > 8.7 || z < 3.3) return [150, 40, 40]; if (z > 6.6 && z < 7.8 && ax < 2.4) return E([230, 50, 50]); if (y < -0.2 && Math.abs(z - 5.2) < 0.25 && ax < 2.2) return [90, 90, 100]; if (y < -0.2 && Math.abs(z - 4.3) < 0.2 && ax < 1.6) return [90, 90, 100]; return [240, 232, 210]; }
      return null;
    },
    orderbot: () => (x, y, z) => {
      if (z < 0.8 && Math.abs(Math.abs(x) - 1.1) < 0.45 && Math.abs(y) < 0.8) return [60, 64, 74];
      if (box3(x, y, z, 1.6, 1.1, 0.8, 5)) return (y < -0.9 && Math.abs(z - 3.6) < 0.35) ? [70, 130, 220] : [222, 226, 232];
      if (Math.hypot(x, y, (z - 5.9) * 1.1) < 1.3) return (y < -0.7 && Math.abs(z - 6) < 0.3) ? E([120, 210, 255]) : [200, 206, 216];
      if (Math.abs(Math.abs(x) - 2) < 0.3 && Math.abs(y) < 0.3 && z > 2.4 && z < 4.6) return [150, 154, 166];
      return null;
    },
    sandman: () => (x, y, z) => {
      const b = Math.hypot(x / 3.2, y / 2.6, (z - 6) / 3);
      if (b < 1) { if (y < -1.7 && Math.abs(z - 6.4) < 0.3 && Math.abs(Math.abs(x) - 1.1) < 0.5) return [20, 20, 40]; if (hash2(Math.floor(x * 1.6 + 9), Math.floor(z * 1.6), 5) > 0.93) return E([255, 240, 160]); return [60, 70, 150]; }
      const t = z - 8.6; if (t > 0 && t < 4 && Math.hypot(x - t * 0.7, y) < 2.2 - t * 0.5) return [50, 60, 140];
      if (Math.hypot(x - 3, y, z - 12.4) < 0.9) return [250, 250, 240];
      return null;
    },
    luggage: () => (x, y, z) => {
      if (z < 0.7 && Math.abs(Math.abs(x) - 2.4) < 0.5 && Math.abs(Math.abs(y) - 1.2) < 0.5) return [30, 30, 34];
      if (box3(x, y, z, 3, 1.8, 0.7, 6.4)) { if (Math.abs(Math.abs(x) - 1.6) < 0.3) return [80, 50, 30]; if (y < -1.5 && hash2(Math.floor(x * 1.2 + 9), Math.floor(z * 1.2), 9) > 0.82) return [[230, 200, 80], [200, 80, 80], [80, 160, 220]][Math.floor(hash2(Math.floor(x + 9), Math.floor(z), 3) * 3)]; return [130, 86, 50]; }
      if (box3(x, y, z, 1.2, 0.3, 6.4, 7.6) && !(Math.abs(x) < 0.8 && z < 7.2)) return [40, 40, 44];
      if (y < -1.8 && Math.abs(z - 4.2) < 0.4 && Math.abs(Math.abs(x) - 1) < 0.4) return E([255, 230, 120]);
      return null;
    },
  });
  SHAPE.board = () => (x, y, z) => {                // THE BOARD: a floating boardroom table, five chairs, and the screen that runs the HUM
    if (box3(x, y, z, 5.6, 2.2, 3.0, 3.6)) return [96, 64, 42];
    if (box3(x, y, z, 5.4, 2.0, 2.6, 3.0)) return [70, 46, 30];
    for (let k = -2; k <= 2; k++) { const cx = k * 2.1; if (Math.hypot(x - cx, y - 2.9, z - 4.6) < 0.8) return [226, 188, 152]; if (box3(x - cx, y - 3.1, z, 0.75, 0.5, 2.0, 4.0)) return [28, 30, 38]; }
    if (Math.abs(y + 1.2) < 0.35 && Math.abs(x) < 4.6 && z > 4.4 && z < 9.6) { const edge = Math.abs(x) > 4.2 || z > 9.2 || z < 4.8; if (edge) return [40, 40, 50]; return (Math.hypot(x, z - 7) < 1.6 && Math.hypot(x, z - 7) > 0.9) ? E([255, 255, 255]) : E([255, 80, 170]); }
    return null;
  };
  SHAPE.cloudmaker = () => scaled(SHAPE.drone(), 2.6);
  SHAPE.keeper = () => scaled(SHAPE.crab(), 2.4);
  const WRAP = (x, y, z) => (Math.floor(z * 2.6 + x * 0.9) % 2 ? [214, 204, 176] : [180, 168, 140]);
  SHAPE.mummy = fr => person({ h: 7, fr, legs: [190, 178, 150], shoe: [150, 138, 112], skin: [200, 190, 160], arm: [200, 190, 160], bodyFn: WRAP,
    head: headFn(7, { hair: null, style: 'bald', skin: [206, 196, 166], eye: E([255, 190, 70]) }) });
  SHAPE.scarab = () => (x, y, z) => {
    if (Math.hypot(x / 1.15, (y - 0.2) / 1.5, (z - 0.65) / 0.65) < 1) return Math.abs(x) < 0.08 ? [20, 40, 50] : (z > 0.95 ? [70, 150, 150] : [36, 90, 100]);
    if (Math.hypot(x / 0.6, (y + 1.4) / 0.5, (z - 0.55) / 0.4) < 1) return [24, 50, 60];
    for (const s of [-1, 1]) for (const k of [-0.6, 0.2, 1.0]) if (Math.abs(x - s * 1.3) < 0.3 && Math.abs(y - k) < 0.15 && z < 0.4) return [24, 40, 46];
    return null;
  };
  SHAPE.founder = fr => scaled(person({ h: 7, fr, bw: 1.3, legs: [190, 178, 150], shoe: [150, 138, 112], skin: [200, 190, 160], arm: [200, 190, 160], bodyFn: (x, y, z) => (y < -0.7 && Math.abs(z - 4.6) < 0.5 ? [220, 186, 80] : WRAP(x, y, z)),
    head: headFn(7, { hair: null, style: 'bald', skin: [220, 186, 80], eye: E([255, 120, 60]),
      hat: (x, y, hz) => (hz > -0.3 && hz < 1.6 && Math.hypot(x, y) < 1.45 && y > -0.85) ? ((Math.floor(hz * 3) % 2) ? [52, 78, 150] : [220, 186, 80]) : null }) }), 1.6);
  SHAPE.leveler = civ({ body: [90, 40, 50], legs: [60, 30, 36], beard: [200, 200, 204], hair: [200, 200, 204], style: 'messy', glasses: [200, 180, 90],
    bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.8 && z > 2.4 && z < 4.6) ? [236, 232, 220] : [90, 40, 50] });
  // townsfolk: one builder, many coats
  function civ(o) {
    return fr => {
      const h = o.h || 7;
      const f = person({ h, fr, bw: o.bw, legs: o.legs || [60, 60, 70], shoe: o.shoe || [40, 32, 28], skin: o.skin || SKIN, arm: o.arm || o.body, body: o.body, bodyFn: o.bodyFn,
        head: headFn(h, { hair: o.hair, style: o.style || 'bald', skin: o.skin || SKIN, glasses: o.glasses, beard: o.beard, hat: o.hat, smile: o.smile }), extra: o.extra });
      return o.scale ? scaled(f, o.scale) : f;
    };
  }
  const capHat = col => (x, y, hz) => (hz > 0.45 && hz < 1.0 && Math.hypot(x, y) < 1.28) || (hz > 0.4 && hz < 0.55 && y < -0.5 && y > -1.7 && Math.abs(x) < 0.9) ? col : null;
  const brimHat = (col, tall) => (x, y, hz) => (hz > 0.5 && hz < 0.62 && Math.hypot(x, y) < 1.9) || (hz >= 0.62 && hz < (tall || 1.3) && Math.hypot(x, y) < 1.1) ? col : null;
  Object.assign(SHAPE, {
    mailman: civ({ body: [70, 100, 170], legs: [40, 50, 80], hair: [90, 60, 40], hat: capHat([60, 90, 160]), extra: (x, y, z, up) => (!up && x > 1.2 && x < 2.0 && Math.abs(y) < 0.8 && z > 2.2 && z < 3.6) ? [140, 96, 56] : null }),
    preacher: civ({ body: [110, 80, 50], legs: [70, 56, 40], beard: [190, 190, 196], hair: [190, 190, 196], style: 'messy', extra: (x, y, z, up) => (!up && y < -0.95 && y > -1.3 && Math.abs(x) < 1.3 && z > 2.4 && z < 5.2) ? (Math.abs(z - 4.3) < 0.3 && Math.abs(x) < 0.9 ? [200, 40, 40] : [236, 232, 220]) : null }),
    pigeonlady: civ({ body: [80, 120, 80], legs: [90, 80, 90], hat: (x, y, hz) => hz > 0.1 && Math.hypot(x, y, hz * 0.9) < 1.35 && y > -0.75 ? [180, 50, 60] : null, hair: [200, 200, 204], scale: 0.9 }),
    kid: civ({ body: [210, 60, 60], legs: [60, 80, 140], hair: [60, 40, 26], hat: (x, y, hz) => (hz > 0.45 && hz < 1.0 && Math.hypot(x, y) < 1.28) || (hz > 0.4 && hz < 0.55 && y > 0.5 && y < 1.7 && Math.abs(x) < 0.9) ? [40, 120, 200] : null, scale: 0.75 }),
    mime: civ({ bodyFn: (x, y, z) => Math.floor(z * 3) % 2 ? [20, 20, 24] : [240, 240, 240], legs: [20, 20, 24], skin: [244, 244, 244], hat: (x, y, hz) => hz > 0.5 && hz < 0.95 && Math.hypot(x + 0.2, y) < 1.3 ? [20, 20, 24] : null }),
    hallguard: civ({ body: [90, 94, 100], legs: [60, 62, 68], skin: SKIN2, hat: capHat([60, 64, 70]), bodyFn: (x, y, z) => (y < -0.6 && x < -0.3 && x > -0.75 && Math.abs(z - 4.4) < 0.22) ? [255, 210, 70] : [90, 94, 100] }),
    lodge: civ({ bodyFn: (x, y, z) => (y < -0.5 && z < 4.2 && Math.abs(x) < 1.0) ? [236, 232, 220] : [30, 30, 36], legs: [30, 30, 36], hair: [120, 120, 126], glasses: [20, 20, 20] }),
    jogger: civ({ bodyFn: (x, y, z) => Math.abs(z - 4.2) < 0.3 ? [240, 220, 60] : [120, 60, 160], legs: [120, 60, 160], shoe: [240, 240, 240], hair: [80, 60, 40], hat: (x, y, hz) => Math.abs(hz - 0.35) < 0.18 && Math.hypot(x, y) < 1.27 ? [255, 80, 120] : null }),
    birder: civ({ body: [150, 140, 100], legs: [90, 80, 60], hat: brimHat([150, 140, 100], 1.0), extra: (x, y, z, up) => (!up && y < -0.85 && y > -1.4 && Math.abs(Math.abs(x) - 0.35) < 0.25 && Math.abs(z - 4.4) < 0.3) ? [20, 20, 24] : null }),
    sailor: civ({ body: [40, 50, 90], legs: [40, 40, 50], beard: [150, 110, 80], hat: capHat([240, 240, 240]) }),
    fisher: civ({ body: [240, 200, 40], legs: [60, 70, 90], shoe: [40, 60, 40], hat: brimHat([240, 200, 40], 0.95), extra: (x, y, z, up) => (!up && x > 1.2 && x < 1.5 && Math.abs(y + 0.4) < 0.15 && z > 2.6 && z < 9) ? [120, 90, 60] : null }),
    tourist: civ({ bodyFn: (x, y, z) => hash2(Math.floor(x * 2 + 9), Math.floor(z * 2), 7) > 0.6 ? [250, 200, 60] : [60, 170, 160], legs: [200, 180, 140], glasses: [20, 20, 20], hair: [200, 160, 100], extra: (x, y, z, up) => (!up && y < -0.9 && y > -1.4 && Math.abs(x) < 0.5 && Math.abs(z - 4.2) < 0.35) ? [30, 30, 34] : null }),
    librarian: civ({ body: [140, 50, 70], legs: [70, 60, 60], hair: [196, 196, 200], style: 'bun', glasses: [40, 40, 50] }),
    drunk: civ({ bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && z > 4.2 && z < 5.8) ? [150, 40, 40] : [214, 214, 200], legs: [60, 60, 72], arm: [214, 214, 200], skin: [236, 160, 140], hair: [90, 70, 50], style: 'messy' }),   // a few in: flushed, shirt untucked, tie at half mast
    curator: civ({ bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && Math.abs(z - 5.0) < 0.2) ? [200, 40, 50] : [130, 100, 70], legs: [80, 70, 60], hair: [230, 230, 234], style: 'messy', glasses: [60, 60, 60] }),
    ophelia: civ({ body: [120, 70, 150], legs: [60, 40, 80], hair: [40, 26, 30], style: 'bob', bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.2 && Math.abs(z - 4.6) < 0.25) ? [220, 160, 255, 255, 1] : [120, 70, 150] }),
    kessler: civ({ bodyFn: (x, y, z) => (y < -0.5 && z > 4.6 && Math.abs(x) < 0.9) ? [190, 150, 90] : [40, 50, 90], legs: [50, 50, 60], hair: [170, 170, 176], style: 'bob', glasses: [60, 50, 40], skin: [236, 200, 172] }),
    barman: civ({ bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.4) ? (z > 5.5 ? [36, 28, 32] : [236, 232, 224]) : [56, 40, 46], legs: [36, 36, 42], arm: [236, 232, 224], hair: [70, 50, 36] }),   // waistcoat, white sleeves, bow tie
    baker: civ({ body: [244, 244, 244], legs: [230, 230, 230], skin: SKIN2, hat: (x, y, hz) => hz > 0.4 && hz < 2.0 && Math.hypot(x, y) < 1.1 + (hz > 1.4 ? 0.25 : 0) ? [250, 250, 250] : null }),
    ranger: civ({ body: [80, 110, 70], legs: [100, 90, 60], hat: brimHat([150, 120, 70], 1.1), bodyFn: (x, y, z) => (y < -0.6 && x < -0.3 && x > -0.75 && Math.abs(z - 4.4) < 0.22) ? [255, 210, 70] : [80, 110, 70] }),
  });
  const TRAPK = { spikes: 1, flames: 1, laser: 1, tripwire: 1, snare: 1, mist: 1, acid: 1 };
  // which model a foe / npc uses
  const BOX = { hero: [2.6, 3.2, 10.4], suit: [2.6, 3.2, 9], intern: [2.6, 3.2, 8.6], internL: [2.6, 4.4, 9.2], dana: [2.6, 3.2, 8.8], danaL: [2.6, 4.4, 9.2],
    guard: [2.6, 3.2, 9], clerk: [2.6, 3.2, 9], cop: [2.6, 3.2, 9.4], granny: [2.6, 3, 8.4], tom: [2.6, 3.2, 10.5], mia: [2.4, 3, 8], gail: [2.6, 3.2, 8.8],
    dale: [3.6, 4.2, 12.5], rex: [3.6, 3.6, 13], rexL: [4.4, 7.4, 15.5], rat: [1.2, 3, 2.2], tvhead: [2.2, 2.2, 8.2], relay: [2.6, 2.6, 9.2] };
  BOX.heroHat = BOX.hero; BOX.phantom = BOX.suit; BOX.civ = [3.0, 3.4, 11];
  Object.assign(BOX, { staff: [2.6, 3.2, 9], manager: [4.2, 5.2, 14.4], gator: [2.4, 5.8, 2.2], mole: [2.0, 1.6, 4.9], pagegolem: [3.0, 3.4, 10], latefee: [3.6, 1.2, 9.6], orderbot: [2.6, 1.8, 7.4], sandman: [4.4, 3.4, 13.6], luggage: [3.6, 2.4, 8], board: [6.4, 4.6, 11], draco: [2.8, 4.6, 9.8], empress: [4.4, 7.0, 18.2], acolyte: [3.0, 3.4, 10], architect: [4.6, 5.0, 15], butler: [3.0, 3.4, 10], bodyguard: [3.0, 3.4, 9.8], chairman: [4.6, 5.0, 14.6],
    echo: [2.8, 3.4, 10.4], chrono: [4.4, 1.6, 10.6], sailorghost: [3.0, 3.4, 11], captain: [4.8, 5.4, 17.4], mudman: [3.0, 3.4, 10], giant: [5.4, 5.4, 18.4], projectionist: [3.0, 2.6, 9],
    bigfoot: [4.0, 4.6, 13.6], mothman: [5.2, 4.6, 13.6], lizard: [2.8, 4.6, 9.8], shifter: [3.0, 3.4, 9.6], shifterL: [2.8, 4.6, 9.8], assassin: [2.8, 4.4, 9.4], lizardking: [4.2, 6.8, 17.8],
    cultist: [3.0, 3.4, 10], owl: [4.6, 3.8, 11.4], worker: [3.0, 3.4, 10], qc: [5.4, 5.6, 16.5], mib: [3.0, 3.4, 9.8], mibboss: [4.6, 5.2, 14.6],
    drone: [3.2, 3.0, 5.4], cloudmaker: [7.4, 7.0, 13.4], rover: [2.6, 2.4, 5.6], director: [4.6, 4.8, 14], crab: [3.0, 3.0, 2.4], keeper: [6.4, 6.4, 5.8], gordo: [3.0, 3.4, 11],
    mummy: [3.0, 3.4, 10], scarab: [1.6, 2.2, 1.6], founder: [5.2, 5.6, 16.5], mannequin: [3.0, 3.4, 9.4], galleria: [5.6, 5.6, 18], nightshift: [4.0, 4.6, 13.6] });
  // ---------------------------------------------------------------- the back country: faces people wear, the lizards under them, and everything else out there
  const domino = col => (x, y, hz) => (y < -0.85 && Math.abs(hz - 0.12) < 0.3 && Math.abs(x) < 1.02) ? ((Math.abs(Math.abs(x) - 0.47) < 0.17 && Math.abs(hz - 0.12) < 0.13) ? [16, 14, 20] : col) : null;
  const phones = (x, y, hz) => (Math.abs(Math.abs(x) - 1.22) < 0.22 && Math.abs(hz) < 0.42 && Math.abs(y) < 0.42) ? [30, 30, 34] : (hz > 1.02 && hz < 1.28 && Math.abs(y) < 0.28 && Math.abs(x) < 1.26) ? [30, 30, 34] : null;
  const plaid = (a, b) => (x, y, z) => ((Math.floor(x * 2 + 9) + Math.floor(z * 2)) % 2) ? a : b;
  const LOOK = {
    gent: { bodyFn: suitBody(7, [22, 22, 30]), legs: [22, 22, 30], arm: [22, 22, 30], hair: [60, 40, 30], style: 'slick', hat: domino([60, 40, 110]) },
    lady: { body: [150, 40, 76], legs: [150, 40, 76], arm: [236, 196, 160], hair: [210, 170, 90], style: 'bun', hat: domino([230, 190, 80]) },
    waiter: { bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.45) ? [244, 244, 244] : [26, 26, 32], legs: [26, 26, 32], arm: [244, 244, 244], hair: [40, 30, 22], style: 'slick' },
    farmer: { bodyFn: (x, y, z) => (z > 5.0 && Math.abs(x) > 0.45) ? [180, 50, 50] : [60, 90, 150], legs: [60, 90, 150], arm: [180, 50, 50], hair: [120, 80, 40], hat: brimHat([220, 190, 110], 1.0) },
    local: { bodyFn: plaid([60, 120, 80], [40, 84, 60]), legs: [96, 84, 64], arm: [60, 120, 80], hair: [80, 60, 40], style: 'messy' },
    golfer: { body: [240, 196, 210], legs: [222, 222, 204], hair: [190, 190, 196], hat: capHat([250, 250, 250]) },
    hazmat: { body: [232, 200, 40], legs: [232, 200, 40], arm: [232, 200, 40], hat: (x, y, hz) => (Math.hypot(x, y, hz * 0.95) < 1.46 && hz > -0.95) ? ((y < -0.9 && Math.abs(hz - 0.1) < 0.42 && Math.abs(x) < 0.86) ? [60, 84, 96] : [232, 200, 40]) : null },
    parka: { body: [232, 110, 40], legs: [60, 60, 80], arm: [232, 110, 40], hat: (x, y, hz) => { const r = Math.hypot(x, y, hz); return (r < 1.52 && r > 1.16 && hz > -0.7 && y > -1.0) ? (r > 1.38 ? [244, 244, 240] : [232, 110, 40]) : null; } },
    tech: { body: [230, 120, 40], legs: [60, 64, 80], hair: [70, 50, 34], hat: capHat([250, 220, 40]) },
    listener: { body: [96, 100, 112], legs: [50, 54, 64], hair: [50, 40, 30], style: 'slick', hat: phones },
    viewer: { body: [120, 90, 140], legs: [70, 60, 80], hair: [150, 120, 90], style: 'messy', hat: (x, y, hz) => (Math.abs(hz - 0.55) < 0.14 && Math.hypot(x, y) < 1.3) ? ((y < -1.0 && Math.abs(x) < 0.25) ? E([190, 130, 255]) : [200, 60, 60]) : null },
    orderly: { body: [214, 234, 226], legs: [214, 234, 226], hair: [60, 50, 40] },
    astronomer: { body: [90, 70, 120], legs: [60, 50, 70], hair: [222, 222, 228], style: 'messy', beard: [222, 222, 228], glasses: [60, 60, 70] },
    operator: { body: [120, 140, 110], legs: [70, 70, 80], hair: [170, 170, 176], style: 'bun', glasses: [40, 40, 50], hat: phones },
    porter: { body: [60, 70, 92], legs: [40, 44, 56], hair: [210, 210, 214], hat: capHat([50, 60, 84]), extra: (x, y, z, up) => (!up && x > 1.3 && x < 2.2 && Math.abs(y + 0.3) < 0.45 && z > 2.6 && z < 4.0) ? (z > 3.0 && z < 3.7 ? E([255, 220, 120]) : [60, 50, 40]) : null },
  };
  for (const k in LOOK) SHAPE[k] = civ(LOOK[k]);
  SHAPE.snowcrew = SHAPE.parka; SHAPE.lizguard = SHAPE.lizard;
  // under the faces: a lizard in the same clothes (mL_ + the look)
  const UNDER = { clerk: [[238, 238, 240], [50, 50, 60]], jogger: [[120, 60, 160], [120, 60, 160]], tourist: [[60, 170, 160], [200, 180, 140]], birder: [[150, 140, 100], [90, 80, 60]],
    mailman: [[70, 100, 170], [40, 50, 80]], fisher: [[240, 200, 40], [60, 70, 90]], baker: [[244, 244, 244], [230, 230, 230]], librarian: [[140, 50, 70], [70, 60, 60]], suit: [[28, 30, 38], [28, 30, 38]],
    staff: [[222, 226, 232], [56, 60, 76]], worker: [[230, 230, 236], [90, 96, 110]], hazmat: [[232, 200, 40], [232, 200, 40]], gent: [[22, 22, 30], [22, 22, 30]], lady: [[150, 40, 76], [150, 40, 76]],
    waiter: [[26, 26, 32], [26, 26, 32]], farmer: [[60, 90, 150], [60, 90, 150]], local: [[60, 120, 80], [96, 84, 64]], golfer: [[240, 196, 210], [222, 222, 204]], ranger: [[80, 110, 70], [100, 90, 60]],
    sailor: [[40, 50, 90], [40, 40, 50]], parka: [[232, 110, 40], [60, 60, 80]] };
  const SKINS = [LZ, { skin: [110, 168, 70], skin2: [80, 132, 54] }, { skin: [86, 160, 120], skin2: [62, 128, 92] }, { skin: [140, 170, 80], skin2: [108, 136, 60] }];
  Object.keys(UNDER).forEach((k, i) => { const [uni, uni2] = UNDER[k], sk = SKINS[i % SKINS.length]; SHAPE['mL_' + k] = fr => lizardMan({ fr, skin: sk.skin, skin2: sk.skin2, uni, uni2 }); BOX['mL_' + k] = [2.8, 4.6, 9.8]; });

  // ---------------------------------------------------------------- Coldblood Tower: the family in their offices, the faithful upstairs
  const tieX = c => (x, y, z, up) => (!up && y < -0.9 && Math.abs(x) < 0.2 && z > 3.6 && z < 5.4) ? c : null;
  Object.assign(SHAPE, {
    janitor: civ({ body: [90, 100, 96], legs: [90, 100, 96], hair: [180, 180, 186], beard: [180, 180, 186], hat: capHat([70, 80, 76]) }),
    faithful: civ({ bodyFn: suitBody(7, [20, 18, 24]), legs: [20, 18, 24], arm: [20, 18, 24], skin: [212, 200, 190], hat: (x, y, hz) => { const r = Math.hypot(x, y, hz * 0.9); return (r < 1.56 && r > 1.1 && hz > -0.8 && y > -1.05) ? [96, 10, 18] : null; } }),
    vp: fr => scaled(lizardMan({ fr, ...LZ, uni: [214, 214, 222], uni2: [50, 50, 60], extra: (x, y, z, up) => (!up && y < -0.9 && Math.abs(Math.abs(x) - 0.55 + (5.6 - z) * 0.12) < 0.12 && z > 3.4 && z < 5.6) ? [70, 120, 210] : (!up && y < -0.95 && Math.abs(x - 0.45) < 0.32 && Math.abs(z - 3.4) < 0.36) ? [240, 240, 244] : null }), 1.35),
    garth: fr => scaled(lizardMan({ fr, skin: [96, 170, 90], skin2: [70, 136, 64], uni: [60, 96, 60], uni2: [40, 60, 40], extra: tieX([230, 200, 60]) }), 1.3),
    prue: fr => scaled(lizardMan({ fr, skin: [130, 160, 100], skin2: [100, 130, 80], uni: [110, 50, 120], uni2: [110, 50, 120], hair: [222, 222, 230], extra: (x, y, z, up) => (!up && y < -0.95 && y > -1.4 && Math.abs(Math.hypot(x, z - 4.9) - 0.9) < 0.18 && z < 5.2) ? [246, 244, 236] : null }), 1.3),
    vern: fr => scaled(lizardMan({ fr, skin: [80, 140, 90], skin2: [60, 110, 70], uni: [40, 44, 70], uni2: [40, 44, 70], bodyFn: (x, y, z) => (Math.floor(x * 3 + 9) % 3 === 0) ? [190, 190, 204] : [40, 44, 70], extra: tieX([200, 40, 50]) }), 1.45),
    comptroller: fr => scaled(lizardMan({ fr, skin: [110, 170, 120], skin2: [80, 140, 96], uni: [230, 230, 220], uni2: [60, 60, 70], hair: [60, 200, 90], extra: tieX([30, 30, 40]) }), 1.25),
    cfo: fr => scaled(lizardMan({ fr, skin: [70, 110, 70], skin2: [50, 86, 50], uni: [16, 16, 20], uni2: [16, 16, 20], extra: tieX([230, 190, 60]) }), 1.7),
    eldest: fr => scaled(lizardMan({ fr, skin: [206, 206, 184], skin2: [176, 176, 154], uni: [234, 228, 214], uni2: [234, 228, 214], extra: (x, y, z, up) => (!up && y < -0.9 && Math.abs(x) < 0.3 && z > 1.5 && z < 5.6) ? [150, 20, 30] : null }), 2.2),
  });
  Object.assign(BOX, { janitor: [3.0, 3.4, 11], faithful: [3.0, 3.4, 11], vp: [3.8, 6.2, 13.2], garth: [3.6, 6.0, 12.8], prue: [3.6, 6.0, 12.8], vern: [4.1, 6.7, 14.2], comptroller: [3.5, 5.8, 12.3], cfo: [4.8, 7.8, 16.7], eldest: [6.2, 10.1, 21.6] });

  // ---------------------------------------------------------------- the grim part: demons (and the officials who are demons), a detective
  const RD1 = [176, 28, 32], RD2 = [128, 16, 22];
  const demonHead = (h, c1, c2) => (x, y, z) => {
    const hz = z - h * 0.86;
    if (hz > 0.6 && hz < 2.3 && Math.abs(Math.abs(x) - 0.8 - (hz - 0.6) * 0.18) < 0.27 - (hz - 0.6) * 0.1 && Math.abs(y - 0.1) < 0.28) return [236, 226, 204];   // horns
    if (Math.hypot(x, y, hz * 1.02) > 1.3) return undefined;
    if (y < -0.9 && Math.abs(hz - 0.15) < 0.2 && Math.abs(x) > 0.28 && Math.abs(x) < 0.8) return E([255, 210, 60]);
    if (y < -0.95 && Math.abs(hz + 0.5) < 0.13 && Math.abs(x) < 0.62) return (Math.floor(x * 5 + 9) % 2) ? [250, 250, 240] : [40, 8, 10];
    return ((Math.floor(x * 2.2 + 9) + Math.floor(z * 2.2)) % 4 === 0) ? c2 : c1;
  };
  const tailD = c => (x, y, z, up) => (y > 0.6 && y < 3.2 && z > 0.4 && z < 1.4 + (y - 0.6) * 0.5 && Math.abs(x) < 0.3) ? c : null;
  Object.assign(SHAPE, {
    imp: fr => person({ h: 5.2, fr, bw: 0.9, legs: RD2, shoe: [30, 10, 10], skin: RD1, arm: RD1, body: RD1, headR: 1.3, head: demonHead(5.2, RD1, RD2), extra: tailD(RD2) }),
    demon: fr => scaled(person({ h: 7, fr, bw: 1.4, legs: [70, 10, 16], shoe: [20, 8, 8], skin: [120, 14, 20], arm: [120, 14, 20], bodyFn: (x, y, z) => (Math.floor(z * 2) % 3 === 0) ? [90, 10, 16] : [120, 14, 20], headR: 1.3, head: demonHead(7, [120, 14, 20], [84, 8, 14]), extra: tailD([84, 8, 14]) }), 1.45),
    governor: fr => scaled(person({ h: 7, fr, legs: [28, 30, 38], shoe: [10, 10, 12], skin: RD1, arm: [28, 30, 38], bodyFn: suitBody(7, [28, 30, 38]), headR: 1.3, head: demonHead(7, RD1, RD2) }), 1.55),
    speaker: fr => scaled(person({ h: 7, fr, bw: 1.45, legs: [14, 12, 16], shoe: [8, 8, 8], skin: [150, 20, 26], arm: [14, 12, 16], bodyFn: ROBE([14, 12, 16], [150, 20, 26]), headR: 1.3, head: demonHead(7, [150, 20, 26], [106, 12, 18]) }), 2.0),
    treasurer: fr => scaled(person({ h: 7, fr, bw: 1.3, legs: [40, 30, 14], shoe: [10, 8, 6], skin: RD1, arm: [60, 46, 20], bodyFn: ROBE([60, 46, 20], [230, 190, 60]), headR: 1.3, head: demonHead(7, RD1, RD2) }), 1.4),
    ceo: fr => scaled(lizardMan({ fr, skin: [84, 130, 84], skin2: [60, 100, 60], uni: [110, 12, 20], uni2: [110, 12, 20], extra: tieX([230, 190, 60]) }), 1.5),
    chief: fr => scaled(lizardMan({ fr, ...LZ, uni: [40, 44, 60], uni2: [40, 44, 60], extra: tieX([200, 40, 50]) }), 1.3),
    detective: civ({ body: [150, 130, 100], legs: [60, 56, 50], hair: [70, 60, 50], beard: [90, 80, 70], hat: brimHat([90, 76, 60], 1.1) }),
  });
  Object.assign(BOX, { imp: [2.6, 3.6, 8.6], demon: [4.4, 5.6, 16], governor: [4.6, 5.2, 17.2], speaker: [6.2, 6.8, 22.4], treasurer: [4.2, 4.8, 15.6], ceo: [4.2, 6.9, 14.7], chief: [3.6, 6.0, 12.8], detective: [3.0, 3.4, 11] });

  // ---------------------------------------------------------------- the Salt family, the Countdown, the Handler
  const numMask = gold => (x, y, hz) => { const r = Math.hypot(x, y * 1.02, hz * 0.98); if (y < -0.35 && r < 1.4 && r > 0.9 && hz > -1.0) { if (Math.abs(hz - 0.12) < 0.14 && Math.abs(Math.abs(x) - 0.47) < 0.2) return [14, 14, 18]; if (hz > 0.55 && hz < 0.95 && Math.abs(x) < 0.16) return [20, 20, 24]; return gold ? [226, 190, 80] : [238, 238, 232]; } return null; };
  Object.assign(SHAPE, {
    mobster: civ({ bodyFn: (x, y, z) => (y < -0.55 && Math.abs(x) < 0.36 && z > 3.6) ? (Math.abs(x) < 0.12 ? [20, 20, 24] : [240, 240, 244]) : (Math.floor(x * 3 + 9) % 3 === 0 ? [70, 72, 86] : [44, 46, 58]), legs: [44, 46, 58], arm: [44, 46, 58], hair: [30, 26, 24], style: 'slick', hat: brimHat([36, 36, 44], 1.15) }),
    enforcer: civ({ body: [60, 44, 36], legs: [36, 34, 38], arm: [60, 44, 36], skin: SKIN2, hair: [20, 18, 18], hat: capHat([30, 30, 34]), bw: 1.4, scale: 1.16 }),
    gunner: civ({ body: [150, 132, 104], legs: [50, 46, 44], arm: [150, 132, 104], hair: [60, 44, 30], hat: brimHat([84, 70, 56], 1.1), extra: (x, y, z, up) => (!up && x > 1.25 && x < 1.7 && y < -0.2 && y > -1.9 && Math.abs(z - 3.6) < 0.22) ? [40, 40, 46] : null }),
    knifer: civ({ bodyFn: (x, y, z) => (z > 5.1 && Math.abs(x) < 0.95 && y > -0.2) ? [62, 66, 78] : (Math.abs(z - 3.4) < 0.18 ? [56, 60, 70] : [74, 78, 92]), legs: [40, 44, 56], arm: [74, 78, 92], hair: [24, 20, 18], style: 'slick', hat: capHat([60, 64, 76]),
      extra: (x, y, z, up) => (!up && x > 1.25 && x < 1.6 && y < -0.15 && y > -1.5 && Math.abs(z - 3.4) < 0.16) ? (y > -0.55 ? [60, 44, 34] : [222, 228, 238]) : null }),
    counter: civ({ body: [92, 98, 84], legs: [70, 74, 62], arm: [92, 98, 84], hair: [50, 44, 38], hat: numMask(false) }),
    countgun: civ({ bodyFn: (x, y, z) => (Math.abs(z - 4.7) < 0.25 && x > 0.5) ? [190, 40, 44] : [78, 84, 72], legs: [60, 64, 54], arm: [78, 84, 72], hair: [50, 44, 38], hat: numMask(false), extra: (x, y, z, up) => (!up && x > 1.25 && x < 1.7 && y < -0.2 && y > -2.2 && Math.abs(z - 3.6) < 0.22) ? [40, 40, 46] : null }),
    oldsalt: civ({ body: [236, 232, 220], legs: [236, 232, 220], arm: [236, 232, 220], skin: SKIN2, hair: [230, 230, 232], beard: [230, 230, 232], hat: capHat([30, 40, 70]), bw: 1.45, scale: 1.5 }),
    lucky: civ({ bodyFn: (x, y, z) => (Math.abs(x) > 0.42 || y > 0) ? [30, 80, 54] : [240, 240, 240], legs: [30, 30, 36], arm: [240, 240, 240], hair: [150, 60, 40], style: 'slick', smile: true, hat: (x, y, hz) => (hz > 0.4 && hz < 0.56 && y < -0.4 && y > -1.8 && Math.abs(x) < 1.0) ? [40, 150, 80] : null, scale: 1.42 }),
    announcer: civ({ body: [24, 24, 30], legs: [24, 24, 30], arm: [24, 24, 30], hair: [30, 28, 26], hat: numMask(true), scale: 1.5 }),
    handler: civ({ bodyFn: suitBody(7, [112, 116, 124]), legs: [112, 116, 124], arm: [112, 116, 124], hair: [70, 70, 74], style: 'slick', glasses: [10, 10, 14], scale: 1.46, extra: (x, y, z, up) => (!up && x < -1.05 && x > -1.3 && Math.abs(y) < 0.2 && z > 5.6 && z < 6.4) ? [220, 230, 255, 255, 1] : null }),
  });
  Object.assign(BOX, { mobster: [3.0, 3.4, 11], enforcer: [3.6, 4.0, 12.8], gunner: [3.0, 3.4, 11], counter: [3.0, 3.4, 11], countgun: [3.0, 3.4, 11], oldsalt: [4.6, 5.2, 16.6], lucky: [4.4, 5.0, 15.8], announcer: [4.6, 5.2, 16.6], handler: [4.4, 5.0, 16.2] });
  const tintShape = (base, fn) => fr => recol(SHAPE[base](fr), fn);
  const GREYA = [168, 176, 182];
  Object.assign(SHAPE, {
    grey: fr => person({ h: 5.4, fr, bw: 0.8, legs: GREYA, shoe: GREYA, skin: GREYA, arm: GREYA, body: [150, 158, 166], headR: 1.5,
      head: (x, y, z) => { const hz = z - 5.4 * 0.86, r = Math.hypot(x * 0.95, y, (hz - 0.3) * 0.82); if (r > 1.55) return undefined; if (y < -0.85 && Math.abs(x) > 0.18 && Math.abs(x) < 0.98 && Math.abs(hz - 0.22 - (Math.abs(x) - 0.55) * 0.45) < 0.28) return [10, 10, 14]; return GREYA; } }),
    orb: () => (x, y, z) => { const r = Math.hypot(x, y, z - 2.6); return r < 1.5 ? E(r < 0.9 ? [232, 255, 232] : [140, 255, 170]) : null; },
    frostdrone: tintShape('drone', c => c.length > 3 ? E([150, 220, 255]) : [Math.min(255, c[2] + 40), Math.min(255, c[1] + 60), Math.min(255, c[0] + 120)]),
    sparkdrone: tintShape('drone', c => c.length > 3 ? E([255, 230, 90]) : [c[0] + 30, c[1] + 26, c[2]]),
    fogwisp: () => (x, y, z) => { const r = Math.hypot(x * 0.8, y * 0.8, z - 3); if (r < 2 + Math.sin(x * 3 + z * 2) * 0.3) return Math.abs(x) < 0.9 && y < -1.2 && Math.abs(z - 3.4) < 0.3 && Math.abs(Math.abs(x) - 0.5) < 0.2 ? [40, 50, 60] : [206, 214, 224, 140]; return null; },
    letter: () => (x, y, z) => { const zz = z - 2; if (!box3(x, y, zz, 1.7, 0.25, 0, 2.3)) return null; if (x > 0.9 && zz > 1.5) return [200, 50, 50]; if (y < -0.1 && Math.abs(Math.abs(x) - (2.3 - zz) * 0.74) < 0.16) return [180, 170, 150]; return [238, 232, 216]; },
    postghost: tintShape('mailman', c => ghost([c[0] * 0.5 + 80, c[1] * 0.6 + 90, Math.min(255, c[2] * 0.5 + 140)])),
    hologhost: tintShape('librarian', c => ghost([c[0] * 0.35 + 96, Math.min(255, c[1] * 0.35 + 160), c[2] * 0.35 + 124])),
    calmbot: tintShape('orderbot', c => c.length > 3 ? E([150, 220, 255]) : [Math.min(255, c[0] * 0.5 + 110), Math.min(255, c[1] * 0.5 + 120), Math.min(255, c[2] * 0.5 + 130)]),
    stoneguard: tintShape('acolyte', c => { const v = (c[0] + c[1] + c[2]) / 3 * 0.55 + 70; return [v, v, v * 0.95]; }),
    yeti: tintShape('bigfoot', c => (c[0] < 50 && c[1] < 50) ? c : [Math.min(255, c[0] * 0.35 + 156), Math.min(255, c[1] * 0.35 + 164), Math.min(255, c[2] * 0.35 + 178)]),
    lottie: () => (x, y, z) => {
      if (Math.hypot(x / 3.2, (y - 1.2) / 3.6, (z - 2.4) / 2.0) < 1) return z < 1.4 ? [150, 200, 180] : ((Math.floor(x * 1.5 + 9) + Math.floor(y * 1.5 + 9)) % 4 === 0 ? [70, 130, 120] : [90, 150, 140]);
      if (z < 0.9 && Math.abs(Math.abs(x) - 3.2) < 0.9 && Math.abs(y) < 1.0) return [70, 130, 120];
      const t = (z - 3.4) / 7.6; if (t >= 0 && t <= 1 && Math.hypot(x, y + 1.5 + t * 1.7) < 1.0 - t * 0.32) return [90, 150, 140];
      const hy = y + 3.8, hz = z - 11.6; if (Math.hypot(x * 1.1, hy * 0.8, hz * 1.2) < 1.32) { if (hy < -0.55 && Math.abs(hz - 0.3) < 0.22 && Math.abs(x) > 0.3 && Math.abs(x) < 0.7) return [20, 20, 24]; if (hy < -0.9 && Math.abs(hz + 0.3) < 0.12 && Math.abs(x) < 0.5) return [240, 240, 240]; return [100, 160, 150]; }
      if (y > 4.4 && y < 6.8 && z > 0.5 && z < 2.3 - (y - 4.4) * 0.5 && Math.abs(x) < 0.8 - (y - 4.4) * 0.25) return [90, 150, 140];
      return null;
    },
    facetailor: fr => scaled(lizardMan({ fr, ...LZ, uni: [200, 180, 150], uni2: [80, 70, 60], extra: (x, y, z, up) => (!up && y < -0.9 && Math.abs(Math.abs(x) - 0.55) < 0.16 && z > 3.2 && z < 5.4) ? (Math.floor(z * 3) % 2 ? [240, 220, 60] : [30, 30, 30]) : null }), 1.5),
    matriarch: fr => scaled(lizardMan({ fr, skin: [120, 160, 90], skin2: [90, 130, 70], uni: [120, 40, 84], uni2: [120, 40, 84], hair: [214, 214, 222],
      extra: (x, y, z, up) => (!up && y < -0.95 && y > -1.4 && Math.abs(Math.hypot(x, z - 4.9) - 0.9) < 0.18 && z < 5.2) ? [246, 244, 236] : null }), 1.8),
    host: civ({ bodyFn: suitBody(7, [36, 22, 46]), legs: [36, 22, 46], arm: [36, 22, 46], hair: [190, 190, 198], style: 'slick', hat: domino([230, 190, 80]), scale: 1.6 }),
    keystone: () => (x, y, z) => {
      const S1 = [150, 146, 136], S2 = [118, 114, 106];
      if (z < 4 && Math.abs(Math.abs(x) - 1.6) < 1 && Math.abs(y) < 1.2) return S2;
      if (z >= 4 && z < 10 && Math.abs(x) < 3 && Math.abs(y) < 1.8) return Math.floor(z) % 3 === 0 ? S2 : S1;
      if (z >= 5 && z < 9.5 && Math.abs(x) >= 3 && Math.abs(x) < 4.4 && Math.abs(y) < 1) return S2;
      if (z >= 10 && z < 13 && Math.abs(x) < 2.2 + (z - 10) * 0.35 && Math.abs(y) < 1.6) return (y < -1.3 && Math.abs(z - 11.4) < 0.4 && Math.abs(x) < 0.5) ? E([255, 210, 90]) : S1;
      return null;
    },
    bigear: () => (x, y, z) => {
      for (const a of [0, 2.1, 4.2]) if (z < 6.4 && Math.hypot(x - Math.cos(a) * (2.4 - z * 0.3), y - Math.sin(a) * (2.4 - z * 0.3)) < 0.35) return [80, 84, 92];
      const d2 = x * x + (z - 9) * (z - 9);
      if (d2 < 4.4 * 4.4 && Math.abs(y + 0.4 - d2 * 0.05) < 0.36) return d2 > 3.9 * 3.9 ? [150, 156, 168] : [214, 218, 228];
      if (Math.hypot(x, z - 9) < 0.45 && y < 0 && y > -2.6) return y < -2.2 ? E([255, 80, 80]) : [60, 60, 70];
      return null;
    },
    farseer: civ(Object.assign({}, LOOK.viewer, { scale: 1.6, glasses: E([200, 140, 255]) })),
    nightporter: fr => { const f = scaled(SHAPE.porter(fr), 1.5); return (x, y, z) => { const c = f(x, y, z); return c ? (c.length > 3 ? c : ghost([c[0] * 0.5 + 90, Math.min(255, c[1] * 0.5 + 130), Math.min(255, c[2] * 0.5 + 120)])) : null; }; },
    drhush: civ({ body: [240, 240, 244], legs: [60, 60, 70], arm: [240, 240, 244], hair: [90, 90, 96], glasses: [30, 30, 40], hat: phones, scale: 1.55 }),
    stormcoil: () => (x, y, z) => { const r = Math.hypot(x, y); if (z < 2 && r < 3) return [70, 74, 84]; if (z >= 2 && z < 12 && r < 1.2) return Math.floor(z * 2) % 2 ? [200, 120, 60] : [160, 90, 40]; if (z >= 12 && z < 14.4 && Math.abs(r - 2.0) < 0.6) return [210, 214, 222]; if (z >= 12.4 && z < 13.6 && r < 1.4) return E([200, 220, 255]); return null; },
    mixer: () => (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 9 && r < 3.6 && r > 3.0) return Math.floor(z) % 3 === 0 ? [120, 124, 134] : [170, 176, 186];
      if (z > 7.4 && z < 8.2 && r <= 3.0) return E([110, 170, 255]);
      if (z < 0.6 && r <= 3.0) return [90, 94, 104];
      if (z > 6 && z < 7 && Math.abs(y) < 0.5 && Math.abs(x) > 3.6 && Math.abs(x) < 5.4) return [90, 94, 104];
      if (z > 4.5 && z < 7 && Math.abs(Math.abs(x) - 5.2) < 0.4 && Math.abs(y) < 0.6) return [90, 94, 104];
      if (y < -3.2 && y > -3.9 && Math.abs(z - 6) < 0.6 && Math.abs(x) < 0.6) return E([255, 80, 80]);
      return null;
    },
    forecaster: civ({ bodyFn: suitBody(7, [70, 90, 150]), legs: [70, 90, 150], arm: [70, 90, 150], hair: [240, 200, 120], style: 'slick', smile: true, scale: 1.6,
      extra: (x, y, z, up) => { if (z > 8.8 && z < 9.6 && Math.hypot(x - 1.4, y) < 3.2 - (z - 8.8) * 2) return (Math.floor((Math.atan2(y, x - 1.4) + 4) * 2) % 2) ? [220, 60, 60] : [240, 240, 240]; if (Math.abs(x - 1.4) < 0.15 && Math.abs(y) < 0.15 && z > 3 && z <= 8.8) return [60, 60, 60]; return null; } }),
    herdsman: () => (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z >= 3 && z < 4.6 && r < 7 - Math.abs(z - 3.8) * 3) return r > 6.0 ? ((Math.floor((Math.atan2(y, x) + 4) * 3) % 2) ? E([255, 230, 120]) : [150, 156, 170]) : [172, 178, 192];
      if (z >= 4.6 && z < 6.8 && Math.hypot(x, y, (z - 4.6) * 1.3) < 2.6) return Math.hypot(x, y + 0.6, (z - 5.4) * 1.3) < 0.9 ? GREYA : [150, 220, 255, 170];
      if (z >= 1.6 && z < 3 && r < 2) return E([160, 255, 180]);
      return null;
    },
    snowmachine: () => (x, y, z) => {
      if (z < 1.6 && Math.abs(x) < 4.6 && Math.abs(y) < 3) return [40, 40, 46];
      if (z < 8 && Math.abs(x) < 4 && Math.abs(y) < 2.6) { if (y < -2.3 && Math.abs(z - 5) < 1 && Math.abs(x) < 2.6) return [60, 70, 90]; return Math.floor(z) % 3 === 0 ? [180, 190, 200] : [214, 222, 230]; }
      const fr2 = Math.hypot(x - 1.6, y); if (z >= 8 && z < 11 && fr2 < 1 + (z - 8) * 0.4 && fr2 > 0.6 + (z - 8) * 0.4) return [150, 160, 170];
      if (z >= 8 && z < 8.6 && Math.abs(x + 2) < 0.7 && Math.abs(y + 1.4) < 0.7) return E([120, 220, 255]);
      return null;
    },
    maelstrom: () => (x, y, z) => {
      const r = Math.hypot(x, y); if (r > 7) return null;
      if (r < 1.2 && z < 3.6) return E([150, 240, 255]);
      const h = 3.2 - r * 0.35, s = (((Math.atan2(y, x) + r * 0.9) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      if (z < Math.max(0.5, h) && z > Math.max(0, h - 1.2)) return s < 0.5 ? [220, 240, 255] : [40, 110, 150];
      return null;
    },
    returnsender: () => (x, y, z) => {
      if (!box3(x, y, z, 4.2, 0.6, 2, 9)) return null;
      if (y < -0.4 && Math.abs(z - 6.8) < 0.5 && Math.abs(Math.abs(x) - 1.4) < 0.5) return [20, 20, 24];
      if (y < -0.4 && Math.abs(z - 4.2) < 0.25 && Math.abs(x) < 1.6) return [120, 30, 30];
      if (y < -0.4 && z > 5.6 && Math.abs(Math.abs(x) - (9 - z) * 1.2) < 0.25) return [190, 180, 160];
      if (x > 2.6 && z > 7.4) return [200, 50, 50];
      return [238, 232, 216];
    },
  });
  Object.assign(BOX, { gent: [3.0, 3.4, 11], lady: [3.0, 3.4, 11], waiter: [3.0, 3.4, 11], farmer: [3.0, 3.4, 11], local: [3.0, 3.4, 11], golfer: [3.0, 3.4, 11], hazmat: [3.0, 3.4, 11], parka: [3.0, 3.4, 11],
    snowcrew: [3.0, 3.4, 11], tech: [3.0, 3.4, 11], listener: [3.0, 3.4, 11], viewer: [3.0, 3.4, 11], orderly: [3.0, 3.4, 11], astronomer: [3.0, 3.4, 11], operator: [3.0, 3.4, 11], porter: [3.0, 3.4, 11],
    lizguard: [2.8, 4.6, 9.8], grey: [2.6, 2.8, 9], orb: [1.8, 1.8, 4.4], frostdrone: [3.2, 3.0, 5.4], sparkdrone: [3.2, 3.0, 5.4], fogwisp: [2.8, 2.8, 5.6], letter: [2.0, 1.0, 4.6],
    postghost: [3.0, 3.4, 11], hologhost: [3.0, 3.4, 11], calmbot: [2.6, 1.8, 7.4], stoneguard: [3.0, 3.4, 10], yeti: [4.0, 4.6, 13.6], lottie: [4.4, 7.2, 13.4],
    facetailor: [4.2, 6.8, 15], matriarch: [5.0, 8.2, 18], host: [4.8, 5.4, 17.6], keystone: [4.6, 2.2, 13.2], bigear: [4.8, 3.2, 13.6], farseer: [4.8, 5.4, 17.6], nightporter: [4.6, 5.2, 16.6],
    drhush: [4.6, 5.2, 17], stormcoil: [3.2, 3.2, 14.6], mixer: [5.8, 4.2, 9.4], forecaster: [5.6, 5.6, 17.6], herdsman: [7.4, 7.4, 7], snowmachine: [5, 3.4, 11.4], maelstrom: [7.4, 7.4, 4], returnsender: [4.6, 1, 9.4] });

  for (const w of Object.keys(C.weapons).concat(['none'])) { SHAPE['hero_' + w] = fr => heroShape(fr, false, w); SHAPE['heroHat_' + w] = fr => heroShape(fr, true, w); BOX['hero_' + w] = BOX['heroHat_' + w] = BOX.hero; }
  function foeShape(f, g) {
    if (f.F.mask) return f.masked ? (f.look || 'clerk') : (f.F.under || 'mL_' + (f.look || 'clerk'));   // under the face: a lizard, or what F.under says
    if (f.F.shape) return f.F.shape;                                   // (a newer foe can wear an older one's model)
    if (f.type === 'shifter') return f.disguised ? 'shifter' : 'shifterL';
    if (f.type === 'intern') return f.disguised ? (f.look === 'dana' ? 'dana' : 'intern') : (f.look === 'dana' ? 'danaL' : 'internL');
    if (f.type === 'rex') return 'rex';   // (blueline.js: Rex stays a man on camera in every phase; what he is comes out in the middle of the story)
    return f.type;
  }

  // ---------------------------------------------------------------- props (front faces +y, the camera)
  const WOOD = [150, 104, 62], WOOD2 = [122, 82, 48], GREY = [120, 124, 134];
  const box3 = (x, y, z, hx, hy, z0, z1) => Math.abs(x) <= hx && Math.abs(y) <= hy && z >= z0 && z < z1;
  // leafy things are built from overlapping lobes, each lit from the top-left, with leaf clusters and a dark underside
  const LOBES = [[0, 0, 10.6, 4.7], [-2.9, 0.5, 9.2, 3.5], [2.9, -0.3, 9.4, 3.5], [0.3, 2.5, 9.0, 3.3], [-0.2, -2.6, 9.6, 3.3], [-1.6, -1.4, 12.2, 2.9], [1.7, 1.2, 12.4, 2.8]];
  function OAK(x, y, z, pal) {
    const r = Math.hypot(x, y);
    if (z < 7.6 && r < (z < 1.4 ? 1.75 - z * 0.48 : 1.08 - z * 0.03)) return (Math.floor(Math.atan2(y, x) * 2.6 + z * 0.35 + 20) % 2) ? [96, 72, 52] : [72, 54, 42];
    if (z < 4.4) return null;
    let best = 9, bl = null;
    for (const L of LOBES) { const d = Math.hypot(x - L[0], y - L[1], (z - L[2]) * 1.12) / L[3]; if (d < best) { best = d; bl = L; } }
    if (best >= 1 + (vnoise(x * 1.3 + 20, y * 1.3 + 20 + z * 0.7, 4) - 0.5) * 0.24) return null;
    const cl = hash2(Math.floor(x * 1.15 + 30), Math.floor(y * 1.15 + 30), Math.floor(z * 1.15)), sp = hash2(Math.floor(x * 2.6 + 30), Math.floor(y * 2.6 + 30), Math.floor(z * 2.6) + 7);
    const lit = -(x - bl[0]) / bl[3] * 0.5 - (y - bl[1]) / bl[3] * 0.38 + (z - bl[2]) / bl[3] * 0.78 + (z - 10) * 0.05 + (cl - 0.5) * 0.5;
    if (best > 0.9 && lit < 0.2) return pal[4];
    return lit > 0.72 ? (sp > 0.5 ? pal[0] : pal[1]) : lit > 0.3 ? (sp > 0.82 ? pal[0] : pal[1]) : lit > -0.1 ? pal[2] : lit > -0.5 ? pal[3] : pal[4];
  }
  function PINE(x, y, z, snow) {                          // four ragged tiers on a short trunk; in the snow, white on every tier's shoulders
    const r = Math.hypot(x, y);
    if (z < 4.2 && r < 0.85) return (Math.floor(z * 1.5) % 2) ? [86, 64, 48] : [66, 48, 38];
    for (let k = 3; k >= 0; k--) {
      const zb = 3 + k * 3.1, u = (z - zb) / 4.6; if (u < 0 || u > 1) continue;
      const rr = (5.4 - k * 1.15) * (1 - u) * (1 + (vnoise(Math.atan2(y, x) * 2.2 + k * 7, z * 0.9, 9) - 0.5) * 0.34); if (r >= rr) continue;
      const edge = r / (rr + 0.01), lit = (-x * 0.6 - y * 0.4) / (r + 0.01) * 0.6 * edge + u * 0.5 + (hash2(Math.floor(x * 2 + 30), Math.floor(y * 2 + 30), Math.floor(z * 2)) - 0.5) * 0.4;
      if (snow && u > 0.4 && lit > 0) return lit > 0.5 ? [246, 250, 255] : [212, 224, 240];
      if (u < 0.12 && edge > 0.5) return [18, 40, 34];
      return lit > 0.55 ? [78, 128, 88] : lit > 0.2 ? [54, 100, 72] : lit > -0.15 ? [38, 76, 58] : [24, 52, 44];
    }
    return null;
  }
  const BRANCH = [[0, 0, 6, 2.8, 1.0, 11.5], [0, 0, 6.5, -2.6, -0.6, 11], [0, 0, 7.5, 0.6, -2.4, 12.4], [0, 0, 8, -0.8, 2.2, 12.6], [2.8, 1.0, 11.5, 4.4, 0.4, 13.4], [-2.6, -0.6, 11, -4.2, 0.6, 12.8], [0.6, -2.4, 12.4, 1.8, -3.6, 14]];
  const segD = (x, y, z, q) => { const ax = q[3] - q[0], ay = q[4] - q[1], az = q[5] - q[2], t = clamp(((x - q[0]) * ax + (y - q[1]) * ay + (z - q[2]) * az) / (ax * ax + ay * ay + az * az), 0, 1); return Math.hypot(x - q[0] - ax * t, y - q[1] - ay * t, z - q[2] - az * t); };
  const BLOBES = [[0, 0, 1.9, 2.6], [-1.9, 0.3, 1.5, 2.0], [1.9, -0.2, 1.6, 2.0], [0.2, 1.2, 1.4, 1.9]];
  function BUSH(x, y, z, berries) {
    let best = 9, bl = null;
    for (const L of BLOBES) { const d = Math.hypot(x - L[0], y - L[1], (z - L[2]) * 1.15) / L[3]; if (d < best) { best = d; bl = L; } }
    if (best >= 1 + (vnoise(x * 1.5 + 9, y * 1.5 + 9 + z, 5) - 0.5) * 0.24) return null;
    const lit = -(x - bl[0]) / bl[3] * 0.5 - (y - bl[1]) / bl[3] * 0.38 + (z - bl[2]) / bl[3] * 0.8 + (hash2(Math.floor(x * 1.6 + 20), Math.floor(y * 1.6 + 20), Math.floor(z * 1.6)) - 0.5) * 0.5;
    const sp = hash2(Math.floor(x * 2.4 + 20), Math.floor(y * 2.4 + 20), Math.floor(z * 2.4) + 3);
    if (berries && sp > 0.94 && lit > -0.2) return [180, 46, 54]; if (!berries && sp > 0.985 && z > 2.4) return [200, 192, 204];
    return lit > 0.6 ? [114, 152, 82] : lit > 0.2 ? [84, 124, 64] : lit > -0.2 ? [60, 96, 54] : [40, 68, 44];
  }
  // how far a prop's picture reaches (when it is wider than what you bump into), and the shadow it throws
  const PROP_R = { sprayplane: [9.6, 10.6], bigscreen: [13, 2.4], campole: [1.8, 3.2], ufowreck: [18, 18], ufoold: [26, 26], ufoice: [16.6, 16.6], ufosunk: [18, 18], ufoparked: [13.6, 13.6], ufofly: [10.4, 10.4], tree: [7.6, 7.6], tree4: [7.6, 7.6], tree2: [6.4, 6.4], tree2s: [6.4, 6.4], tree3: [6.2, 6.2], bush: [4.6, 4.2], bushb: [4.6, 4.2], stone: [3.6, 3.2] };
  const PROP_SH = { cinder_siren: 4.5, sprayplane: 9, bigscreen: 12, campole: 1.4, ufoparked: 11, ufowreck: 14, ufoold: 21, ufoice: 13, ufopod: 2.6, tree: 5.4, tree4: 5.4, tree2: 4.4, tree2s: 4.4, tree3: 2.8, bush: 3.6, bushb: 3.6, bush2: 3.4, stone: 2.6 };
  // a saucer: a lens-shaped hull with a rim and a dome. Level or crashed at a tilt, whole or holed (the deck and ribs show),
  // clean or mossy, scorched, snowed on, iced in, or standing on three legs with its lights on
  function UFO(x, y, z, o) {
    if (z < 0) return null;
    const R0 = o.r, r = Math.hypot(x, y), c = o.c + x * (o.tilt || 0), k = 1.7 * (0.6 + R0 / 22), q = 10 / R0, ang = Math.atan2(y, x);
    if (o.legs && z < c - 0.4) for (const a of [0.5, 2.6, 4.7]) { const d = Math.hypot(x - Math.cos(a) * R0 * 0.6, y - Math.sin(a) * R0 * 0.6); if (d < (z < 0.5 ? 1.4 : 0.55)) return z < 0.5 ? [60, 64, 74] : [104, 110, 122]; }
    const t = k * (1 - (r / R0) * (r / R0)), dz = z - c, rim = r < R0 && r > R0 - 1.8 && Math.abs(dz) < 0.8;
    if (r < R0 && (Math.abs(dz) < t || rim)) {
      if (o.holes && vnoise(x * 0.5 * q + 40, y * 0.5 * q + 40, 121) > 1 - o.holes) {       // a hole in the plating: the deck inside, and the ribs
        if (Math.abs(dz) < 0.4) return o.lights && hash2(Math.floor(x), Math.floor(y), 77) > 0.9 ? E(o.lights) : [40, 44, 54];
        return (Math.abs(dz) < t - 0.4 && Math.abs((((ang * 8 / Math.PI) % 1) + 1) % 1 - 0.5) < 0.1) ? [74, 78, 90] : null;
      }
      const panel = Math.abs((((ang * 6 / Math.PI) % 1) + 1) % 1 - 0.5) < 0.05 || Math.abs(r - R0 * 0.62) < 0.25 || Math.abs(r - R0 * 0.4) < 0.22;
      let col = dz > 0 ? (panel ? [118, 124, 136] : [172, 178, 190]) : (panel ? [80, 84, 96] : [110, 116, 128]);
      if (rim) { const seg = Math.floor((ang + Math.PI) * R0 / 3.2); col = [66, 70, 82]; if (o.lights && Math.abs(dz) < 0.5 && seg % 2 === 0 && (!o.holes || hash2(seg, 7, 5) > 0.55)) col = E(o.lights); }
      if (o.under && dz < -t + 0.6 && r < R0 * 0.34) col = E(o.under);
      if (o.old && !col[4]) col = tint([col[0] * 0.92, col[1] * 0.9, col[2] * 0.84], 0.72 + vnoise(x * 0.3 + 3, y * 0.3 + 3, 129) * 0.3);
      if (o.moss && dz > -0.4 && vnoise(x * 0.4 + 9, y * 0.4 + 9, 122) > 0.46) col = vnoise(x * 1.1 + 3, y * 1.1 + 3, 123) > 0.5 ? [78, 110, 62] : [54, 86, 50];
      if (o.scorch && !col[4] && vnoise(x * 0.32 + 70, y * 0.32 + 70, 124) > 0.56) col = tint(col, 0.36);
      if (o.snow && (dz > t - 0.8 || (rim && dz > 0.1))) col = vnoise(x * 0.9 + 5, y * 0.9 + 5, 128) > 0.5 ? [244, 249, 253] : [216, 229, 244];
      return col;
    }
    const DR = R0 * 0.36, zc = c + k * 0.5, dr = Math.hypot(x, y, (z - zc) * 1.1);
    if (dr < DR && z > c) {                                                       // the dome: glass in a frame
      if (o.holes && vnoise(x * 0.9 * q + 5, z * 0.9 + y * q, 125) > 0.62) return dr > DR - 0.6 && dr < DR - 0.2 ? [60, 84, 94] : null;
      if (o.moss && vnoise(x * 0.8 + 9, y * 0.8 + 9, 126) > 0.56) return [70, 102, 60];
      if (o.snow && z > zc + DR * 0.45) return [240, 246, 252];
      if (dr > DR - 0.7 && (Math.abs(x) < 0.4 || Math.abs(y) < 0.4)) return [112, 118, 130];
      return o.glow ? [200, 244, 255, 230] : (o.old ? [96, 140, 150, 200] : [150, 214, 230, 190]);
    }
    if (o.ice && r < R0 + 1.8 && z < 2.2 + vnoise(x * 0.4 + 11, y * 0.4 + 11, 127) * 3.4) return vnoise(x * 1.3, y * 1.3, 130) > 0.72 ? [226, 242, 252, 200] : [176, 220, 246, 165];
    return null;
  }
  const PROP = {
    clonetank: (x, y, z) => {                                  // a glass tube, warm green water, and somebody not finished yet
      const r = Math.hypot(x, y);
      if (z < 1.2 || z > 10.6) return r < 2.5 ? (z > 11.2 ? null : [56, 60, 72]) : null;
      if (r >= 2.3) return null;
      if (r > 1.95) return (Math.abs(x) < 0.3 && y > 0) ? [200, 255, 230, 200] : [150, 230, 200, 110];
      if (Math.abs(x) < 0.75 && Math.abs(y) < 0.55 && z > 2.2 && z < 7.6) return [214, 192, 172];
      if (Math.hypot(x, y, z - 8.5) < 0.95) return [214, 192, 172];
      if (Math.abs(Math.abs(x) - 1) < 0.25 && Math.abs(y) < 0.4 && z > 4.6 && z < 7.2) return [206, 184, 164];
      return z > 9.6 ? null : [90, 200, 160, 64];
    },
    ducks: (x, y, z) => { for (const [cx, cy, s] of [[-2.2, 0.4, 1], [0.6, -0.9, 1.1], [2.4, 0.8, 0.9], [-0.2, 1.5, 0.8]]) { if (Math.hypot((x - cx) / (1.3 * s), (y - cy) / s, (z - 0.9 * s) / (0.85 * s)) < 1) return [250, 212, 48]; if (Math.hypot(x - cx - 0.7 * s, y - cy, z - 2 * s) < 0.72 * s) return (x > cx + 1.1 * s && z < 2.1 * s) ? [240, 130, 40] : [252, 222, 70]; } return null; },
    vending: (x, y, z) => { if (!box3(x, y, z, 2.6, 2, 0, 9)) return null; if (y > 1.6 && Math.abs(x) < 2.1 && z > 3 && z < 8.2) return (Math.floor(x * 1.6 + 9) + Math.floor(z * 1.4)) % 2 ? E([255, 230, 150]) : E([120, 200, 255]); if (y > 1.6 && z < 2.4 && z > 1.2 && Math.abs(x) < 1.6) return [20, 20, 24]; return z > 8.4 ? [120, 30, 40] : [190, 50, 60]; },
    sprayplane: (x, y, z) => {                                 // a crop duster with no seat in it: red stripe, spray bars under the wings
      const ay = Math.abs(y);
      if (z < 1.6) { if ((Math.abs(x - 3) < 0.55 && Math.abs(ay - 2.2) < 0.5) || (Math.abs(x + 7.4) < 0.4 && ay < 0.4)) return z < 1 ? [30, 30, 34] : [90, 94, 104]; return null; }
      if (x > -8.4 && x < 7.4 && Math.hypot(y, (z - 3.2) * 1.1) < 1.5 - Math.max(0, -x - 2) * 0.13) { if (x > 6.6) return [40, 40, 46]; if (x > 3.2 && x < 5.4 && z > 3.5) return [44, 50, 60]; return Math.abs(z - 3.2) < 0.3 ? [200, 60, 50] : [226, 226, 220]; }
      if (z > 2.4 && z < 2.9 && x > 0.6 && x < 4.4 && ay < 9.6) return ay > 8.8 ? [200, 60, 50] : [214, 214, 208];
      if (z > 1.9 && z <= 2.4 && x > 1.6 && x < 3.2 && ay > 2 && ay < 9 && Math.floor(ay * 1.4) % 2 === 0) return [70, 160, 96];
      if (x < -6.4 && x > -8.4 && ((z > 3 && z < 3.4 && ay < 3.2) || (ay < 0.3 && z >= 3.4 && z < 6.4))) return z > 5.6 ? [200, 60, 50] : [214, 214, 208];
      if (x >= 7.4 && x < 7.8 && Math.hypot(y, z - 3.2) < 2.3 && (ay < 0.3 || Math.abs(z - 3.2) < 0.3)) return [50, 50, 56];
      return null;
    },
    terminal: (x, y, z) => {                                   // something you can talk to, if you have the deck
      if (box3(x, y, z, 2.6, 1.6, 0, 3.2)) return z < 0.5 ? [30, 32, 40] : [72, 78, 94];
      if (z >= 3.2 && z < 3.8 && Math.abs(x) < 2.3 && y > -0.2 && y < 1.5) return (Math.floor(x * 3 + 9) + Math.floor(y * 3 + 9)) % 2 ? [40, 42, 52] : [58, 62, 74];
      if (box3(x, y + 0.9, z, 2.4, 0.5, 3.2, 7.2)) { if (y > -0.7 && Math.abs(x) < 2 && z > 3.8 && z < 6.8) return hash2(Math.floor(x * 4 + 40), Math.floor(z * 3), 5) > 0.55 ? E([110, 255, 150]) : E([20, 70, 40]); return [46, 50, 62]; }
      return null;
    },
    bigscreen: (x, y, z) => {                                  // a public screen on two posts, with a camera on top (what is on it is drawn live)
      const ax = Math.abs(x);
      if (z < 7 && Math.abs(ax - 9.6) < 0.6 && Math.abs(y) < 0.6) return z < 0.8 ? [36, 38, 46] : [56, 60, 70];
      if (z >= 7 && z < 22 && ax < 12 && Math.abs(y) < 1) { if (y > 0.6 && ax < 11.4 && z > 7.6 && z < 21.4) return [8, 10, 18]; return (z > 21.4 || z < 7.6) && Math.floor(ax) % 4 === 0 ? [70, 76, 90] : [44, 48, 58]; }
      if (z >= 22 && z < 23.8 && ax < 1.1 && Math.abs(y) < 1.1) return y > 0.6 && ax < 0.6 ? E([255, 50, 40]) : [30, 32, 40];
      return null;
    },
    campole: (x, y, z) => { const r = Math.hypot(x, y); if (z < 0.8 && r < 1.2) return [44, 46, 54]; if (r < 0.4 && z < 13) return [70, 74, 86]; if (z >= 12 && z < 14 && Math.abs(x) < 0.9 && y > -0.6 && y < 2.4) return y > 2 ? (Math.abs(x) < 0.5 && z > 12.5 && z < 13.5 ? E([255, 40, 40]) : [20, 20, 26]) : [210, 214, 222]; return null; },
    robotbay: (x, y, z) => { if (!box3(x, y, z, 2.6, 1.8, 0, 11)) return null; if (Math.abs(x) > 2.2 || z > 10.4 || z < 0.5 || y < 1.2) return z > 10.4 && y > 1.2 ? E([90, 190, 255]) : [50, 54, 66]; if (Math.abs(x) < 1.2 && z > 1 && z < 9) return z > 7 && z < 7.6 && Math.abs(x) < 0.8 ? E([255, 50, 40]) : [84, 90, 106]; return [16, 18, 26]; },
    ufowreck: (x, y, z) => UFO(x, y, z, { r: 16, c: 2.4, tilt: 0.3, holes: 0.3, scorch: 1, lights: [120, 255, 160] }),
    ufoold: (x, y, z) => UFO(x, y, z, { r: 24, c: 3.2, tilt: -0.14, holes: 0.3, moss: 1, old: 1 }),
    ufoice: (x, y, z) => UFO(x, y, z, { r: 14, c: 2.4, tilt: 0.1, snow: 1, ice: 1, holes: 0.1 }),
    ufosunk: (x, y, z) => UFO(x, y, z, { r: 16, c: 0.3, tilt: 0.2, moss: 1, old: 1, holes: 0.2 }),
    ufoparked: (x, y, z) => UFO(x, y, z, { r: 12, c: 6, legs: 1, glow: 1, lights: [255, 220, 120], under: [255, 236, 170] }),
    ufofly: (x, y, z) => UFO(x, y, z, { r: 9, c: 3, glow: 1, lights: [160, 255, 190], under: [190, 255, 210] }),
    ufodebris: (x, y, z) => { for (const [cx, cy, a, L] of [[-2.4, 0.6, 0.5, 2.6], [2.0, -0.8, -0.7, 2.1], [0.4, 1.8, 0.2, 1.6]]) { const u = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a), v = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a); if (Math.abs(u) < L && Math.abs(v) < 1 && Math.abs(z - (0.4 + (u + L) * 0.36)) < 0.34) return vnoise(x + 4, y + 4, 131) > 0.66 ? [58, 60, 68] : (Math.floor(u * 2 + 9) % 3 === 0) ? [96, 102, 114] : [164, 170, 182]; } return null; },
    ufopod: (x, y, z) => { const d = Math.hypot(x, y, (z - 2.6) * 0.85); if (d >= 3) return null; if (z > 3 && Math.hypot(x, y + 0.6) < 1.9) return z < 3.5 ? E([150, 255, 190]) : null; if (z < 0.6) return [70, 74, 86]; return (Math.floor(Math.atan2(y, x) * 3 + 20) % 2) ? [150, 156, 168] : [184, 190, 202]; },
    ufohatch: (x, y, z) => {                                   // the way in: a ramp up to a lit doorway
      if (Math.abs(x) > 3.4 || y < -3 || y > 4) return null;
      const rz = (4 - y) * 0.5;
      if (y >= -1.6 && Math.abs(x) < 2.5 && z < rz && z > rz - 0.8) return (Math.floor(y * 1.5 + 9) % 2) ? [124, 130, 142] : [98, 104, 116];
      if (y < -1.6 && z < 8.6) { if (Math.abs(x) > 2.5 || z > 7.4) return [84, 90, 102]; if (z > 2.4) return y < -2.4 ? E([150, 255, 190]) : null; return [98, 104, 116]; }
      return null;
    },
    bed: (x, y, z) => { if (!box3(x, y, z, 5, 7.5, 0, 3.4)) return null; if (z < 1.2) return WOOD2; if (y < -5) return z > 2.4 ? [236, 236, 230] : [210, 210, 204]; if (z > 2.2) return (Math.floor((y + 9) * 0.8) % 2) ? [70, 90, 140] : [60, 78, 124]; return [230, 228, 220]; },
    desk: (x, y, z) => {
      if (box3(x, y, z, 7, 3.5, 3, 3.6)) return WOOD;
      if (z < 3 && Math.abs(Math.abs(x) - 6.4) < 0.5 && Math.abs(y) < 3) return WOOD2;
      if (box3(x + 0.2, y + 1.2, z, 2.4, 1.8, 3.6, 7.4)) { if (y > -0.2 + 0 && z > 4.1 && z < 6.9 && Math.abs(x + 0.2) < 1.9) return hash2(Math.floor(x * 4 + 40), Math.floor(z * 4), 9) > 0.86 ? E([220, 250, 255]) : E([90, 170, 230]); return [200, 196, 180]; }
      if (box3(x + 0.2, y - 2.2, z, 2.2, 0.7, 3.6, 4.0)) return [60, 60, 66];
      if (box3(x - 4.6, y - 1.4, z, 0.5, 0.5, 3.6, 5.6)) return z > 5.0 ? E([255, 230, 160]) : [60, 60, 60];
      return null;
    },
    desk2: (x, y, z) => {
      if (box3(x, y, z, 7, 3.5, 3, 3.6)) return WOOD;
      if (z < 3 && Math.abs(Math.abs(x) - 6.4) < 0.5 && Math.abs(y) < 3) return WOOD2;
      if (z < 3 && box3(x - 3.5, y - 2.9, z, 2.4, 0.6, 1.2, 2.8)) return Math.abs(x - 3.5) < 0.5 && Math.abs(z - 2.0) < 0.3 ? [220, 200, 120] : [130, 88, 52];
      if (box3(x + 1, y, z, 3, 2, 3.6, 3.9)) return hash2(Math.floor(x * 2 + 40), Math.floor(y * 2 + 40), 4) > 0.5 ? [240, 238, 228] : [220, 214, 196];
      if (box3(x + 5, y + 1.6, z, 0.4, 0.4, 3.6, 6)) return z > 5.4 ? E([255, 220, 150]) : [40, 40, 40];
      return null;
    },
    closet: (x, y, z) => { if (!box3(x, y, z, 4.5, 3, 0, 11)) return null; if (y > 2.7 && Math.abs(x) < 0.12) return WOOD2; if (y > 2.7 && Math.abs(Math.abs(x) - 0.6) < 0.2 && Math.abs(z - 5.5) < 0.6) return [220, 200, 120]; return z > 10.6 ? tint(WOOD, 1.1) : WOOD; },
    fridge: (x, y, z) => { if (!box3(x, y, z, 3.5, 3, 0, 10)) return null; if (y > 2.7 && Math.abs(z - 6.5) < 0.12) return [180, 184, 190]; if (y > 2.7 && x > 2.4 && x < 2.9 && ((z > 7 && z < 9) || (z > 3 && z < 5.5))) return [150, 154, 160]; if (y > 2.7 && hash2(Math.floor(x * 2 + 9), Math.floor(z * 2), 7) > 0.9) return [[240, 80, 80], [80, 200, 120], [250, 220, 70]][Math.floor(hash2(Math.floor(x * 2 + 9), Math.floor(z * 2), 8) * 3)]; return [232, 234, 236]; },
    counter: (x, y, z) => { if (!box3(x, y, z, 7.5, 3, 0, 4.6)) return null; if (z > 4.2) return [196, 186, 170]; if (y > 2.7 && Math.abs(z - 3.4) < 0.15 && Math.abs(Math.abs(x) - 3.7) < 1.4) return [70, 60, 50]; return [222, 214, 196]; },
    sink: (x, y, z) => { if (box3(x, y, z, 3.5, 3, 0, 4.6)) { if (z > 4.2 && Math.abs(x) < 2.3 && Math.abs(y) < 1.8) return [150, 160, 170]; return z > 4.2 ? [196, 186, 170] : [222, 214, 196]; } if (box3(x + 0.6, y + 0.3, z, 1.6, 1.4, 4.6, 9.5)) { const k = Math.floor((z - 4.6) / 0.5); return [[240, 240, 240], [250, 210, 120], [140, 200, 240], [240, 140, 140], [200, 240, 170]][k % 5]; } return null; },
    tv: (x, y, z) => { if (box3(x, y, z, 4.5, 2.5, 0, 2.4)) return WOOD2; if (box3(x, y, z, 3.8, 2.2, 2.4, 7)) { if (y > 1.9 && Math.abs(x) < 3 && z > 2.9 && z < 6.5) return hash2(Math.floor(x * 4 + 40), Math.floor(z * 4), frame >> 3) > 0.5 ? E([200, 210, 255]) : E([120, 140, 220]); return [70, 64, 70]; } return null; },
    couch: (x, y, z) => { if (!box3(x, y, z, 8, 3.5, 0, 5.4)) return null; const col = [110, 120, 70]; if (z > 2.4 && y < 1.6 && Math.abs(x) < 6.6) return null; if (z > 2.0 && z <= 2.4 && Math.abs(x) < 6.6) return tint(col, 1.15); return Math.abs(x) > 6.6 ? tint(col, 0.85) : col; },
    plant: (x, y, z) => { if (z < 2.2 && Math.hypot(x, y) < 1.6 - z * 0.1) return [176, 92, 60]; const r = Math.hypot(x, y, (z - 4) * 0.8); if (z > 2 && r < 2.4 && hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), Math.floor(z * 2)) > 0.25) return r > 1.6 ? [60, 140, 60] : [80, 170, 76]; return null; },
    bookshelf: (x, y, z) => { if (!box3(x, y, z, 7, 2.5, 0, 9)) return null; if (y > 2.2 && Math.floor(z / 2.2) * 2.2 + 0.4 < z && Math.abs(x) < 6.4) { const k = Math.floor((x + 7) * 1.4); return [[200, 60, 60], [60, 120, 200], [230, 200, 80], [90, 170, 100], [160, 80, 170], [230, 230, 220]][Math.floor(hash2(k, Math.floor(z / 2.2), 5) * 6)]; } return WOOD2; },
    lamp: (x, y, z) => { const r = Math.hypot(x, y); if (z < 0.5 && r < 1.2) return [60, 60, 60]; if (r < 0.25 && z < 8) return [80, 80, 80]; if (z > 7.6 && z < 9.6 && r < 1.6 - (z - 7.6) * 0.4) return E([255, 220, 160]); return null; },
    shopcounter: (x, y, z) => { if (box3(x, y, z, 11, 3.5, 0, 4.6)) return z > 4.2 ? [210, 210, 214] : (y > 3.2 && Math.floor(x + 20) % 3 === 0 ? [200, 40, 44] : [236, 236, 240]); if (box3(x + 5, y, z, 1.6, 1.5, 4.6, 6.6)) return y > 1.2 && z > 5.5 ? E([120, 255, 140]) : [90, 92, 100]; if (box3(x - 5, y - 1.5, z, 3, 1.2, 4.6, 6)) return [[240, 80, 80], [250, 210, 70], [90, 160, 240]][Math.floor((x + 20) * 0.9) % 3]; return null; },
    cooler: (x, y, z) => { if (!box3(x, y, z, 11, 3, 0, 10)) return null; if (y > 2.5 && Math.abs(x) < 10.6 && z > 0.6 && z < 9.4) { if (Math.abs(((x + 11) % 5.5) - 2.75) > 2.55) return [180, 186, 196]; const k = Math.floor(z / 1.5); return k % 2 ? E([150, 220, 255]) : [[240, 80, 80], [90, 200, 110], [250, 200, 60], [90, 140, 240]][Math.floor(hash2(Math.floor(x * 1.5 + 30), k, 3) * 4)]; } return [210, 214, 220]; },
    storeshelf: (x, y, z) => { if (!box3(x, y, z, 15, 3, 0, 6.4)) return null; if (Math.abs(y) < 0.3 || z < 0.6) return [170, 176, 186]; const k = Math.floor((x + 20) * 0.9), lv = Math.floor(z / 2); return [[230, 90, 80], [250, 210, 70], [90, 170, 230], [120, 200, 100], [240, 240, 236], [210, 120, 200]][Math.floor(hash2(k, lv * 2 + (y > 0 ? 1 : 0), 7) * 6)]; },
    rack: (x, y, z) => { if (!box3(x, y, z, 3, 3, 0, 7)) return null; if (Math.abs(x) > 2.7 || z < 0.5) return [90, 90, 96]; return [[240, 90, 120], [90, 180, 240], [250, 230, 80]][Math.floor(z / 1.8) % 3]; },
    sidetable: (x, y, z) => { if (box3(x, y, z, 4, 3, 2.8, 3.3)) return WOOD; if (z < 2.8 && Math.abs(Math.abs(x) - 3.4) < 0.4 && Math.abs(Math.abs(y) - 2.4) < 0.4) return WOOD2; if (box3(x, y, z, 2.2, 1.6, 3.3, 4.4)) { if (y > 1.3 && x > 1.2 && z > 3.8) return (frame % 40 < 20) ? E([255, 50, 50]) : [90, 20, 20]; if (z > 4.2 && Math.abs(x + 0.6) < 0.9 && Math.abs(y) < 0.7) return [30, 30, 30]; return [50, 50, 56]; } return null; },
    boxes: (x, y, z) => { if (box3(x, y, z, 4, 3.5, 0, 4)) return Math.abs(x) < 0.3 && z > 3.6 ? [200, 180, 120] : (y > 3.2 && Math.abs(z - 2) < 0.6 && Math.abs(x - 1.5) < 1.6 ? [30, 30, 30] : [196, 150, 96]); if (box3(x - 0.8, y + 0.6, z, 2.6, 2.4, 4, 7)) return [180, 136, 86]; return null; },
    cot: (x, y, z) => { if (!box3(x, y, z, 4, 7, 0, 2.6)) return null; if (z > 1.8) return [170, 176, 160]; if (z < 1.8 && (Math.abs(Math.abs(x) - 3.7) < 0.3 || Math.abs(Math.abs(y) - 6.7) < 0.3)) return [90, 96, 104]; return null; },
    streetlamp: (x, y, z) => { const r = Math.hypot(x, y); if (z < 1 && r < 1.1) return [50, 54, 62]; if (r < 0.35 && z < 16) return [64, 68, 78]; if (z > 15.4 && z < 16.6 && Math.abs(y + 1.4) < 1.6 && Math.abs(x) < 0.9) return y < -1.8 || z < 15.8 ? E([255, 236, 170]) : [64, 68, 78]; return null; },
    can: (x, y, z) => { const r = Math.hypot(x, y); if (z < 4 && r < 2.1) return z > 3.5 ? [70, 110, 80] : (Math.floor(Math.atan2(y, x) * 4) % 2 ? [60, 96, 70] : [52, 86, 62]); if (z >= 4 && z < 4.4 && r < 0.6) return [60, 60, 60]; return null; },
    newsbox: (x, y, z) => { if (!box3(x, y, z, 2.4, 1.9, 0, 4.6)) return null; if (y > 1.6 && Math.abs(x) < 1.7 && z > 2.6 && z < 4) return [220, 230, 240]; return z < 0.6 ? [40, 40, 50] : [60, 110, 200]; },
    hydrant: (x, y, z) => { const r = Math.hypot(x, y); if (z < 3 && r < 1.1) return [220, 50, 50]; if (z >= 3 && z < 3.6 && r < 0.8) return [240, 220, 200]; if (Math.abs(z - 2) < 0.4 && Math.abs(y) < 0.4 && Math.abs(x) < 1.6) return [200, 40, 40]; return null; },
    tree: (x, y, z) => OAK(x, y, z, [[132, 172, 86], [98, 146, 72], [70, 116, 58], [46, 84, 48], [28, 54, 38]]),
    tree4: (x, y, z) => OAK(x, y, z, [[196, 150, 70], [170, 118, 56], [136, 88, 48], [96, 62, 42], [58, 40, 34]]),    // turning: ochre and rust
    tree2: (x, y, z) => PINE(x, y, z, false),
    tree2s: (x, y, z) => PINE(x, y, z, true),
    tree3: (x, y, z) => {                                  // a dead one: grey bark, bare branches
      const r = Math.hypot(x, y);
      if (z < 9 && r < (z < 1.2 ? 1.5 - z * 0.4 : 1.0 - z * 0.045)) return (Math.floor(Math.atan2(y, x) * 2.6 + z * 0.4 + 20) % 2) ? [108, 96, 88] : [82, 72, 68];
      for (let i = 0; i < BRANCH.length; i++) if (segD(x, y, z, BRANCH[i]) < (i < 4 ? 0.52 : 0.38)) return i % 2 ? [100, 88, 82] : [80, 70, 66];
      return null;
    },
    bush: (x, y, z) => BUSH(x, y, z, false),
    bushb: (x, y, z) => BUSH(x, y, z, true),
    busstop: (x, y, z) => { if (box3(x, y, z, 8, 2, 8, 8.6)) return [120, 130, 150]; if (z < 8 && (Math.abs(Math.abs(x) - 7.6) < 0.35) && Math.abs(y + 1.6) < 0.35) return [90, 96, 110]; if (box3(x, y + 1.7, z, 7.4, 0.3, 1.5, 7.6)) return Math.abs(x - 4) < 3 && z > 2.5 ? E([200, 230, 255]) : [150, 200, 230, 160]; if (box3(x, y, z, 5, 0.8, 1.6, 2)) return [100, 104, 116]; return null; },
    payphone: (x, y, z) => { if (Math.hypot(x, y) < 0.4 && z < 4) return [80, 84, 96]; if (box3(x, y, z, 1.8, 1.5, 4, 8)) { if (y > 1.2 && Math.abs(x + 0.6) < 0.5 && z > 5 && z < 7.4) return [30, 30, 30]; if (y > 1.2 && x > 0.2 && x < 1.4 && z > 5.2 && z < 7.2) return [190, 190, 196]; return [60, 110, 200]; } return null; },
    tower: (x, y, z) => {
      const k = Math.max(0.12, 1 - z / 52), hw = 7.4 * k, ax = Math.abs(x), ay = Math.abs(y);
      if (z < 1.2 && ax < 8 && ay < 8) return [110, 110, 116];
      if (z > 49.5 && z < 51.5 && Math.hypot(x, y) < 1.2) return E([255, 40, 40]);
      if (z > 48) return Math.hypot(x, y) < 0.4 ? [200, 60, 60] : null;
      const leg = Math.abs(ax - hw) < 0.45 && Math.abs(ay - hw) < 0.45;
      const beam = (Math.abs(ax - hw) < 0.35 || Math.abs(ay - hw) < 0.35) && ax <= hw + 0.4 && ay <= hw + 0.4 && (Math.abs(((z + (ax + ay) * 0.6) % 6) - 3) < 0.4 || Math.abs((z % 6)) < 0.35);
      if (leg || beam) return (Math.floor(z / 6) % 2) ? [220, 60, 50] : [236, 236, 236];
      if (Math.abs(z - 30) < 1.6 && ay < 0.5 && x > hw && x < hw + 2.2) return [210, 214, 220];
      return null;
    },
    intercom: (x, y, z) => { if (Math.hypot(x, y) < 0.35 && z < 4) return [80, 84, 96]; if (box3(x, y, z, 1.2, 0.8, 4, 6)) return y > 0.6 && Math.abs(z - 5.2) < 0.25 && Math.abs(x) < 0.6 ? E([120, 255, 140]) : [150, 156, 168]; return null; },
    cat: (x, y, z) => { if (Math.hypot(x / 0.8, (y - 0.2) / 1.2, (z - 0.8) / 0.6) < 1) return [230, 140, 60]; if (Math.hypot(x / 0.6, (y + 1) / 0.55, (z - 1.4) / 0.55) < 1) return y < -1.4 && Math.abs(Math.abs(x) - 0.25) < 0.1 ? E([140, 255, 120]) : [236, 150, 70]; if (Math.abs(Math.abs(x) - 0.35) < 0.15 && Math.abs(y + 1) < 0.2 && z > 1.8 && z < 2.2) return [230, 140, 60]; if (y > 1.1 && y < 2.4 && Math.abs(x) < 0.15 && z < 0.4 + (y - 1.1) * 0.8) return [210, 120, 50]; return null; },
    drone: (x, y, z) => { if (box3(x, y, z, 0.8, 0.8, 0.2, 0.7)) return [40, 40, 46]; for (const sx of [-1, 1]) for (const sy of [-1, 1]) if (Math.hypot(x - sx * 1.3, y - sy * 1.3) < 0.75 && z > 0.6 && z < 0.8) return (frame >> 2) % 2 ? E([120, 255, 140]) : [30, 80, 40]; return null; },
    spot: () => null,
    crate: (x, y, z) => { if (!box3(x, y, z, 3.4, 3.4, 0, 6)) return null; const ax = Math.abs(x), ay = Math.abs(y); if (ax > 2.9 || ay > 2.9 || z < 0.5 || z > 5.5) return (ax > 2.9 && ay > 2.9) || z > 5.5 || z < 0.5 ? [120, 78, 40] : [160, 108, 56]; if (z > 5.2 && Math.abs(x - y) < 0.5) return [120, 78, 40]; return Math.floor(z * 1.2) % 2 ? [196, 140, 76] : [180, 126, 66]; },
    pot: (x, y, z) => { const r = Math.hypot(x, y); if (z < 2.6 && r < 1.9 - z * 0.15) return z > 2.2 ? [150, 70, 50] : [196, 96, 64]; if (z >= 2.4 && z < 3.6 && r < 1.5 && hash2(Math.floor(x * 3 + 9), Math.floor(y * 3 + 9), 2) > 0.3) return [80, 160, 70]; return null; },
    cubicle: (x, y, z) => { if (z < 6 && (Math.abs(y + 3.6) < 0.4 || Math.abs(Math.abs(x) - 7.2) < 0.4) && Math.abs(x) <= 7.6 && Math.abs(y) <= 4) return z > 5.6 ? [150, 156, 170] : [104, 118, 140]; if (box3(x, y + 1.8, z, 6.6, 1.8, 2.8, 3.2)) return [200, 196, 186]; if (box3(x, y + 2.4, z, 1.6, 0.8, 3.2, 5.6)) return y > -1.8 && z > 3.6 ? E([120, 210, 160]) : [60, 60, 66]; return null; },
    tapeshelf: (x, y, z) => { if (!box3(x, y, z, 15, 2.5, 0, 10)) return null; const lv = z % 2.5; if (lv < 0.35 || Math.abs(x) > 14.6) return [90, 90, 96]; if (Math.abs(y) > 2.0) { const k = Math.floor((x + 20) * 1.6); return hash2(k, Math.floor(z / 2.5), 2) > 0.85 ? [60, 60, 66] : (lv > 1.4 && lv < 1.9 ? [230, 230, 220] : [24, 24, 28]); } return [40, 40, 44]; },
    studiocam: (x, y, z) => { if (z < 4 && Math.hypot(x, y) < 0.4) return [50, 50, 56]; if (z < 0.6 && Math.hypot(x, y) < 2) return [60, 60, 66]; if (box3(x, y - 0.4, z, 1.4, 2.2, 4, 6.2)) { if (y < -1.4 && Math.abs(x) < 0.8 && Math.abs(z - 5.1) < 0.7) return [30, 30, 40]; if (y > 1.4 && z > 5.8) return frame % 50 < 25 ? E([255, 40, 40]) : [80, 20, 20]; return [96, 100, 110]; } return null; },
    studiolight: (x, y, z) => { if (z < 8 && Math.hypot(x, y) < 0.3) return [50, 50, 56]; if (z < 0.5 && Math.hypot(x, y) < 1.8) return [60, 60, 66]; if (box3(x, y, z, 1.8, 1.2, 8, 10)) return y > 0.9 ? E([255, 248, 220]) : [40, 40, 46]; return null; },
    newsdesk: (x, y, z) => { if (!box3(x, y, z, 13, 4, 0, 4.4)) return null; if (z > 4) return [60, 70, 110]; if (y > 3.6 && Math.abs(z - 2.6) < 0.7 && Math.abs(x) < 4) return E([255, 80, 100]); if (y > 3.6 && Math.abs(z - 1) < 0.2) return [200, 210, 230]; return [40, 50, 100]; },
    panel: (x, y, z) => { if (!box3(x, y, z, 7.5, 2.5, 0, 5)) return null; if (z > 3.8 && y > -1) { const k = hash2(Math.floor(x * 2 + 30), Math.floor(y * 2 + 9), 4); return k > 0.9 ? E([255, 80, 80]) : k > 0.8 ? E([120, 255, 140]) : k > 0.7 ? E([255, 210, 70]) : [70, 74, 86]; } if (box3(x, y + 2.2, z, 7.5, 0.3, 4.4, 7)) return Math.abs(((x + 8) % 5) - 2.5) < 2.1 && z > 4.8 && z < 6.6 ? E([120, 200, 240]) : [50, 54, 64]; return [96, 100, 112]; },
    server: (x, y, z) => { if (!box3(x, y, z, 3.5, 2.5, 0, 10)) return null; if (y > 2.2 && Math.abs(x) < 3) { const k = hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), (frame >> 4) + Math.floor(x * 3)); return k > 0.85 ? E([120, 255, 140]) : k > 0.78 ? E([255, 180, 60]) : [30, 32, 38]; } return [56, 60, 70]; },
    generator: (x, y, z) => { if (box3(x, y, z, 9, 6, 0, 1)) return [236, 196, 40]; if (z < 8 && Math.hypot(x / 7, (z - 4) / 4) < 1 && Math.abs(y) < 5) return Math.abs(Math.abs(y) - 2.5) < 0.3 ? [60, 60, 66] : [120, 130, 120]; if (box3(x - 6, y, z, 1, 1, 8, 11)) return [90, 96, 100]; if (box3(x + 4, y - 5.2, z, 1.4, 0.6, 3, 5)) return frame % 30 < 15 ? E([255, 180, 40]) : [120, 70, 20]; return null; },
    core: (x, y, z) => { const r = Math.hypot(x, y); if (z < 1.5 && r < 7) return z > 1.2 ? [60, 64, 76] : [40, 44, 54]; if (r < 3.4 && z < 13) { if (Math.abs((z % 2.4) - 1.2) < 0.25) return [210, 150, 60]; return r < 2.6 ? E([255, 60, 110]) : [200, 40, 80]; } if (z > 13 && z < 14.4 && r < 4) return [90, 96, 110]; return null; },
    reception: (x, y, z) => { if (!box3(x, y, z, 13, 4, 0, 5)) return null; if (z > 4.5) return [230, 220, 200]; if (y > 3.6) return Math.abs(z - 3) < 0.6 && Math.abs(x) < 5 ? [255, 70, 90] : [150, 120, 90]; return [130, 100, 74]; },
    monitor: (x, y, z) => { if (box3(x, y, z, 3, 2.5, 0, 2.6)) return z > 2.2 ? [70, 70, 76] : (z < 0.6 ? [30, 30, 30] : [90, 90, 96]); if (box3(x, y, z, 2.8, 2.2, 2.6, 7)) { if (y > 1.9 && Math.abs(x) < 2.2 && z > 3.1 && z < 6.5) return hash2(Math.floor(x * 4 + 40), Math.floor(z * 4), frame >> 3) > 0.6 ? E([200, 220, 255]) : E([90, 120, 220]); return [60, 56, 60]; } return null; },
    sensor: (x, y, z) => { if (Math.hypot(x, y) < 0.4 && z < 5) return [80, 84, 96]; if (z < 0.5 && Math.hypot(x, y) < 1.3) return [60, 64, 76]; if (box3(x, y, z, 1.2, 1, 5, 7)) return y > 0.7 && Math.hypot(x, z - 6) < 0.7 ? [40, 30, 36] : [150, 156, 170]; return null; },
  };
  Object.assign(PROP, {
    sign: (x, y, z) => { if (Math.abs(x) < 0.25 && Math.abs(y) < 0.25 && z < 5) return [100, 76, 50]; if (box3(x, y, z, 2.6, 0.35, 4.2, 7.4)) return y > 0.2 ? (Math.abs(z - 5.8) < 0.8 && Math.abs(x) < 2.0 && Math.floor(x * 2 + 9) % 2 ? [70, 60, 50] : [236, 226, 196]) : [130, 96, 60]; return null; },
    plaque: (x, y, z) => { if (box3(x, y, z, 1.2, 1.0, 0, 3.2)) return [120, 116, 110]; if (box3(x, y - 0.5, z, 1.6, 0.9, 3.0, 3.6)) return y > 0.4 ? [210, 170, 70] : [180, 140, 60]; return null; },
    statue: (x, y, z) => { if (box3(x, y, z, 3.2, 3.2, 0, 3)) return z > 2.6 ? [170, 166, 156] : [150, 146, 138]; const b = [70, 120, 100]; if (z >= 3 && z < 9.5 && Math.hypot(x, y) < 1.2 - (z > 7 ? 0.3 : 0)) return b; if (z >= 9.5 && z < 11 && Math.hypot(x, y, (z - 10.2) * 1.2) < 1.0) return b; if (z > 7.2 && z < 7.8 && x > 0.8 && x < 3.6 && Math.abs(y + (x - 0.8) * 0.3) < 0.3) return b; return null; },
    guardian: (x, y, z) => { if (box3(x, y, z, 3.2, 3.2, 0, 1.2)) return [150, 140, 120]; if (z >= 1.2 && z < 5 && Math.hypot(x, y * 0.8) < 2.4 - (z - 1.2) * 0.25) return [196, 176, 120]; if (z >= 5 && z < 7 && Math.hypot(x, y + 0.6, (z - 6) * 1.1) < 1.3) return y < -1.4 && Math.abs(x) < 0.6 && Math.abs(z - 6.1) < 0.2 ? E([255, 210, 80]) : [196, 176, 120]; return null; },
    memorial: (x, y, z) => { if (box3(x, y, z, 2.4, 2.4, 0, 1)) return [130, 130, 136]; if (z >= 1 && z < 8 && Math.abs(x) < 1.4 - z * 0.08 && Math.abs(y) < 1.4 - z * 0.08) return y > 1.0 && Math.abs(z - 4) < 1 ? [40, 40, 50] : [176, 176, 184]; if (z >= 8 && z < 9 && Math.abs(x) < 0.7 - (z - 8) * 0.6 && Math.abs(y) < 0.7 - (z - 8) * 0.6) return [176, 176, 184]; return null; },
    newsstand: (x, y, z) => { if (box3(x, y, z, 5, 3, 0, 5)) return y > 2.6 && z > 1.5 && z < 4.5 ? [[230, 80, 80], [90, 160, 230], [240, 220, 80], [240, 240, 236]][Math.floor((x + 6) * 0.8) % 4] : [60, 110, 80]; if (box3(x, y, z, 5.6, 3.6, 5, 5.6)) return [40, 80, 60]; return null; },
    billboard: (x, y, z) => { if (Math.abs(Math.abs(x) - 8) < 0.4 && Math.abs(y) < 0.4 && z < 8) return [80, 80, 86]; if (box3(x, y, z, 12, 0.5, 8, 16)) return y > 0.2 ? (z > 14 ? [40, 50, 100] : Math.hypot(x + 4, z - 11.5) < 2.4 ? [232, 186, 140] : [200, 40, 50]) : [70, 70, 76]; return null; },
    soapbox: (x, y, z) => box3(x, y, z, 3, 2.5, 0, 2.2) ? (Math.abs(x) < 0.2 || z > 2 ? [120, 80, 46] : [176, 126, 70]) : null,
    pigeons: (x, y, z) => { for (let k = 0; k < 5; k++) { const px2 = Math.sin(k * 2.3) * 3, py2 = Math.cos(k * 1.7) * 2; if (Math.hypot(x - px2, (y - py2) * 1.3, (z - 0.5) * 1.5) < 0.6) return z > 0.75 && y - py2 < -0.2 ? [120, 140, 130] : [130, 132, 140]; } return null; },
    stand: (x, y, z) => { if (box3(x, y, z, 2.8, 2.2, 2.6, 3.0)) return [190, 150, 100]; if (z < 2.6 && Math.abs(Math.abs(x) - 2.4) < 0.3 && Math.abs(Math.abs(y) - 1.8) < 0.3) return [140, 100, 60]; if (box3(x, y - 1.8, z, 2.6, 0.2, 3, 6)) return z > 5 ? [250, 220, 60] : [240, 240, 230]; if (box3(x - 1, y, z, 0.6, 0.6, 3, 4.2)) return [250, 240, 120, 200]; return null; },
    campfire: (x, y, z) => { const r = Math.hypot(x, y); if (z < 0.6 && r < 2.6 && r > 1.8) return [110, 106, 100]; if (z < 1.2 && r < 1.6 && Math.abs(x - y) < 0.4) return [100, 70, 40]; if (z < 1.2 && r < 1.6 && Math.abs(x + y) < 0.4) return [100, 70, 40]; if (z < 0.5 && r < 1.4) return E([255, 120, 40]); return null; },
    hatch: (x, y, z) => { if (box3(x, y, z, 4.4, 4.4, 0, 0.8)) return Math.abs(x) > 4 || Math.abs(y) > 4 ? [70, 74, 80] : [104, 108, 116]; const r = Math.hypot(x, y); if (z >= 0.8 && z < 1.4 && Math.abs(r - 1.6) < 0.3) return [200, 60, 50]; if (z >= 0.8 && z < 1.4 && (Math.abs(x) < 0.2 || Math.abs(y) < 0.2) && r < 1.6) return [200, 60, 50]; return null; },
    totem: (x, y, z) => { if (Math.hypot(x, y) < 1.4 && z < 12) { if (y < -1.0 && ((Math.abs(z - 9) < 1 && Math.abs(x) < 0.8) || (Math.abs(z - 4) < 0.5 && Math.abs(x) < 1))) return [60, 40, 26]; return Math.floor(z / 2) % 2 ? [150, 110, 70] : [130, 92, 58]; } if (z > 10 && z < 12.6 && Math.abs(y) < 0.3 && Math.abs(Math.abs(x) - 0.6) < 0.25) return [150, 110, 70]; return null; },
    stone: (x, y, z) => {                                  // a boulder: lit top-left, moss on top, a crack or two
      const top = 4.8 - Math.pow(Math.hypot(x / 2.4, y / 2.0), 2.4) * 4.8 + (vnoise(x * 1.1 + 9, y * 1.1 + 9, 3) - 0.5) * 0.9; if (top <= 0 || z >= top) return null;
      const lit = -x * 0.16 - y * 0.1 + (z / 4.8) * 0.5 + (vnoise(x * 0.9 + 3, y * 0.9 + z, 6) - 0.5) * 0.5;
      if (z > top - 0.7 && vnoise(x + 9, y + 9, 13) > 0.6) return lit > 0.3 ? [98, 122, 76] : [74, 98, 62];
      if (Math.abs(vnoise(x * 1.3 + 5, z * 1.3 + y, 15) - 0.5) < 0.03) return [66, 66, 70];
      return lit > 0.45 ? [168, 166, 160] : lit > 0.1 ? [138, 136, 132] : [104, 104, 106];
    },
    lighthouse: (x, y, z) => { const r = Math.hypot(x, y); if (z < 1.2 && r < 6) return [130, 126, 120]; if (z < 34 && r < 4 - z * 0.05) return Math.floor(z / 5) % 2 ? [220, 50, 50] : [240, 240, 236]; if (z >= 34 && z < 38 && r < 2.6) return r > 2.2 ? [60, 60, 70] : E([255, 240, 170]); if (z >= 38 && z < 40 && r < 2.8 - (z - 38)) return [60, 60, 70]; return null; },
    bottle: (x, y, z) => { if (Math.hypot(x, z - 0.5) < 0.5 && Math.abs(y) < 1.2) return [70, 150, 90, 220]; if (Math.hypot(x, z - 0.5) < 0.25 && y < -1.2 && y > -1.7) return [70, 150, 90, 220]; return null; },
    stall: (x, y, z) => { if (box3(x, y, z, 7, 3.5, 2.6, 3.2)) return [140, 110, 80]; if (box3(x, y, z, 7, 3.5, 3.2, 3.8) && hash2(Math.floor(x * 1.5 + 20), Math.floor(y * 1.5 + 9), 5) > 0.5) return [170, 190, 200]; if (z < 2.6 && Math.abs(Math.abs(x) - 6.6) < 0.3 && Math.abs(Math.abs(y) - 3.1) < 0.3) return [100, 80, 60]; if (z > 6 && z < 6.8 && Math.abs(x) < 7.6 && Math.abs(y) < 4) return (Math.floor(x + 20) % 2) ? [60, 120, 200] : [240, 240, 240]; if (z <= 6 && z > 3.8 && Math.abs(Math.abs(x) - 7) < 0.25 && Math.abs(Math.abs(y) - 3.6) < 0.25) return [120, 120, 126]; return null; },
    libdesk: (x, y, z) => { if (box3(x, y, z, 9, 3, 0, 4.4)) return z > 4 ? [120, 80, 50] : (y > 2.6 ? [100, 66, 40] : [130, 90, 56]); if (box3(x + 5, y + 1, z, 0.4, 0.4, 4.4, 6.4)) return z > 5.8 ? E([255, 230, 160]) : [40, 70, 40]; if (box3(x - 3, y + 1, z, 2, 1.2, 4.4, 5)) return [240, 236, 220]; return null; },
    readtable: (x, y, z) => { if (box3(x, y, z, 6, 3.5, 3, 3.6)) return WOOD; if (z < 3 && Math.abs(Math.abs(x) - 5.4) < 0.4 && Math.abs(Math.abs(y) - 2.9) < 0.4) return WOOD2; if (box3(x, y, z, 2.2, 1.6, 3.6, 4.0)) return Math.abs(x) < 0.15 ? [120, 90, 60] : [244, 240, 226]; return null; },
    microfiche: (x, y, z) => { if (box3(x, y, z, 4, 3, 0, 3.6)) return [80, 84, 90]; if (box3(x, y + 0.5, z, 3.4, 2.4, 3.6, 8)) { if (y > 1.4 && Math.abs(x) < 2.6 && z > 4.4 && z < 7.4) return E([120, 230, 140]); return [196, 190, 170]; } return null; },
    catalog: (x, y, z) => { if (!box3(x, y, z, 4, 2.5, 0, 5)) return null; if (y > 2.2 && Math.abs(((x + 8) % 2.6) - 1.3) < 0.3 && Math.abs(((z) % 1.6) - 0.8) < 0.15) return [220, 190, 110]; return [140, 96, 60]; },
    globe: (x, y, z) => { if (z < 3 && Math.hypot(x, y) < 0.3) return [120, 90, 60]; if (z < 0.4 && Math.hypot(x, y) < 1.6) return [120, 90, 60]; if (Math.hypot(x, y, z - 4.4) < 2) return vnoise(x * 1.2 + 9, y * 1.2 + z, 3) > 0.55 ? [90, 160, 80] : [60, 110, 190]; return null; },
    box: (x, y, z) => box3(x, y, z, 2.4, 2.4, 0, 3.4) ? (Math.abs(x) < 0.25 && z > 3 ? [160, 120, 70] : [196, 150, 96]) : null,
    cabinet: (x, y, z) => { if (!box3(x, y, z, 3.4, 2.4, 0, 7)) return null; if (y > 2.1 && Math.abs(((z) % 2.3) - 1.15) < 0.12) return [60, 64, 70]; if (y > 2.1 && Math.abs(x) < 0.6 && Math.abs(((z) % 2.3) - 1.6) < 0.2) return [200, 200, 210]; return [120, 126, 134]; },
    alarmbox: (x, y, z) => {                                             // the alarm box by a security door: smash it and the lockdown lifts
      if (box3(x, y, z, 1.4, 1.1, 0, 6.2)) {
        if (z < 1.6) return (Math.floor(x * 1.4 + z * 1.4 + 20) % 2) ? [230, 180, 40] : [36, 34, 30];
        if (y > 0.8 && Math.abs(x) < 0.9 && z > 3.4 && z < 5.4) return z > 4.9 ? [40, 44, 52] : E([255, 70, 60]);
        return z > 5.8 ? [70, 74, 86] : [150, 40, 40];
      }
      if (z >= 6.2 && z < 7.6 && Math.hypot(x, y) < 0.9 - (z - 6.2) * 0.3) return E([255, 40, 40]);
      return null;
    },
    mapboard: (x, y, z) => { if (z < 6 && Math.abs(Math.abs(x) - 2.6) < 0.25 && Math.abs(y) < 0.3) return [100, 70, 40]; if (box3(x, y, z, 3.2, 0.4, 3, 7.6)) return y > 0.1 ? (vnoise(x * 1.5 + 9, z * 1.5, 4) > 0.55 ? [200, 120, 80] : [230, 214, 170]) : [120, 90, 60]; return null; },
    ticketdesk: (x, y, z) => { if (box3(x, y, z, 8, 3, 0, 4.6)) return z > 4.2 ? [200, 196, 186] : (y > 2.6 ? [150, 60, 60] : [180, 90, 80]); if (box3(x + 4, y + 1, z, 1, 0.8, 4.6, 6)) return [60, 60, 66]; return null; },
    donation: (x, y, z) => { if (z < 3 && Math.hypot(x, y) < 0.4) return [100, 100, 110]; if (box3(x, y, z, 1.6, 1.6, 3, 5.6)) return Math.abs(x) > 1.4 || Math.abs(y) > 1.4 || z > 5.3 ? [180, 190, 200] : (z < 3.8 ? [220, 200, 80] : [200, 220, 240, 120]); return null; },
    case: (x, y, z) => { if (box3(x, y, z, 3.6, 3.2, 0, 3.4)) return z > 3 ? [60, 50, 46] : [120, 96, 70]; if (box3(x, y, z, 3.4, 3, 3.4, 7)) { if (Math.abs(x) > 3.1 || Math.abs(y) > 2.7 || z > 6.7) return [200, 220, 236, 150]; if (Math.hypot(x, y, z - 4.4) < 1.2) return [[200, 160, 80], [150, 150, 160], [120, 160, 200], [200, 120, 100]][Math.floor(hash2(Math.round(x), Math.round(y), 3) * 4)]; } return null; },
    skeleton: (x, y, z) => { if (box3(x, y, z, 15, 5, 0, 1)) return [90, 70, 60]; const b = [236, 230, 210]; if (z >= 1 && z < 2.6) { if (Math.abs(y) < 0.4 && x > -9 && x < 8) return b; if (x > -7 && x < 2 && Math.abs(Math.abs(y) - ((x + 7) % 2.2 < 0.5 ? 2 : 9)) < 0.3 && Math.abs(y) < 2.2) return b; if (Math.hypot(x - 10.5, y, (z - 2) * 1.2) < 2.2) return x > 11.5 && Math.abs(Math.abs(y) - 0.8) < 0.4 && z > 1.8 ? [40, 34, 30] : b; if (x < -9 && x > -14 && (Math.abs(y - 1.5) < 0.3 || Math.abs(y + 1.5) < 0.3)) return b; } return null; },
    mothman: (x, y, z) => { if (z < 0.6 && Math.hypot(x, y) < 2.2) return [80, 80, 86]; if (z < 9 && Math.hypot(x, y) < 1 && z > 0.6) return [90, 70, 56]; if (z > 7.4 && z < 9 && y < -0.8 && Math.abs(Math.abs(x) - 0.4) < 0.25) return E([255, 40, 40]); if (z > 3 && z < 9.5 && Math.abs(y - 0.6) < 0.3 && Math.abs(x) < 3.4 - Math.abs(z - 6.5) * 0.5) return [120, 96, 70]; return null; },
    pillar: (x, y, z) => { if (z < 1 && Math.abs(x) < 2.6 && Math.abs(y) < 2.6) return [180, 176, 166]; if (z < 11 && Math.hypot(x, y) < 1.8) return (Math.floor(Math.atan2(y, x) * 3) % 2) ? [210, 204, 190] : [196, 190, 176]; if (z >= 11 && z < 12 && Math.abs(x) < 2.6 && Math.abs(y) < 2.6) return [180, 176, 166]; return null; },
    incense: (x, y, z) => { if (z < 1 && Math.hypot(x, y) < 1) return [140, 100, 60]; if (z < 4 && Math.hypot(x, y) < 0.15) return [90, 60, 40]; if (z > 4 && z < 6 && Math.hypot(x - Math.sin(z * 3) * 0.3, y) < 0.2) return [200, 200, 210, 120]; return null; },
    crystal: (x, y, z) => { if (z < 1 && Math.hypot(x, y) < 1.8) return [60, 50, 70]; if (z < 5 && Math.abs(x) + Math.abs(y) < 1.2 - z * 0.15 + 0.6) return hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), 2) > 0.7 ? E([230, 190, 255]) : [170, 110, 220]; return null; },
    cat2: (x, y, z) => { if (Math.hypot(x / 0.8, (y - 0.2) / 1.2, (z - 0.8) / 0.6) < 1) return [130, 132, 140]; if (Math.hypot(x / 0.6, (y + 1) / 0.55, (z - 1.4) / 0.55) < 1) return y < -1.4 && Math.abs(Math.abs(x) - 0.25) < 0.1 ? E([255, 230, 90]) : [140, 142, 150]; if (Math.abs(Math.abs(x) - 0.35) < 0.15 && Math.abs(y + 1) < 0.2 && z > 1.8 && z < 2.2) return [130, 132, 140]; return null; },
    bimah: (x, y, z) => { if (box3(x, y, z, 7, 5, 0, 1.6)) return z > 1.3 ? [170, 126, 80] : [140, 100, 60]; if (box3(x, y, z, 6.6, 4.6, 1.6, 2.4) && (Math.abs(x) > 6.2 || Math.abs(y) > 4.2)) return [190, 150, 90]; if (box3(x, y + 1, z, 2.4, 1.4, 1.6, 5)) return z > 4.6 ? [80, 60, 120] : [150, 106, 66]; return null; },
    bench: (x, y, z) => {                                       // a park or platform bench: iron ends, wooden slats, a back. (It was solid but never drawn.)
      if (z < 2.1 && Math.abs(Math.abs(x) - 4.7) < 0.5 && Math.abs(y) < 1.5) return [44, 46, 54];
      if (box3(x, y, z, 5.7, 1.5, 2.0, 2.6)) return (Math.floor((y + 1.5) * 1.4) % 2) ? [170, 120, 72] : [138, 94, 54];
      if (box3(x, y - 1.3, z, 5.7, 0.3, 2.6, 5.0)) return (z > 3.3 && z < 3.7) ? [44, 46, 54] : (z > 4.4 ? [170, 120, 72] : [150, 104, 62]);
      return null;
    },
    pew: (x, y, z) => { if (box3(x, y, z, 11, 1.5, 1.6, 2.2)) return [160, 116, 72]; if (box3(x, y - 1.3, z, 11, 0.3, 2.2, 4.4)) return [140, 100, 62]; if (z < 1.6 && Math.abs(Math.abs(x) - 10.4) < 0.4 && Math.abs(y) < 1.4) return [120, 86, 52]; return null; },
    displaycase: (x, y, z) => { if (box3(x, y, z, 4.4, 2.8, 0, 3.6)) return [120, 90, 60]; if (box3(x, y, z, 4.2, 2.6, 3.6, 6.6)) return (Math.abs(x) > 3.9 || Math.abs(y) > 2.3 || z > 6.3) ? [200, 220, 236, 140] : (z < 3.9 && Math.abs(x) < 2 && Math.abs(y) < 1.4 ? [180, 170, 150] : null); return null; },
    oven: (x, y, z) => { if (!box3(x, y, z, 6, 3, 0, 8)) return null; if (y > 2.6 && Math.abs(x) < 3 && z > 2 && z < 5) return Math.hypot(x, (z - 3.5) * 1.5) < 2.4 ? E([255, 140, 50]) : [60, 30, 20]; return ((Math.floor(z / 1.2) + Math.floor((x + (Math.floor(z / 1.2) % 2) * 1.2) / 2.4)) & 1) ? [170, 80, 60] : [150, 66, 50]; },
    breadrack: (x, y, z) => { if (!box3(x, y, z, 3, 5, 0, 9)) return null; if (Math.abs(Math.abs(x) - 2.7) < 0.3) return [140, 100, 60]; if ((z % 2.4) < 0.3) return [140, 100, 60]; if ((z % 2.4) < 1.3 && hash2(Math.floor(y * 1.2 + 9), Math.floor(z / 2.4), 4) > 0.3) return [200, 150, 80]; return null; },
    relaybox: (x, y, z) => {
      if (box3(x, y, z, 2.6, 2, 0, 3.6)) return y > 1.7 ? (Math.floor(z * 2) % 2 ? [50, 54, 70] : [96, 100, 120]) : (z > 3.2 ? [110, 114, 134] : [74, 78, 96]);
      if (z >= 3.6 && z < 4.4 && Math.hypot(x + 0.8, y) < 0.7) return E([255, 80, 200]);
      if (Math.hypot(x - 1.6, y + 0.6) < 0.18 && z < 7.4) return [150, 154, 170];
      if (z >= 7 && z < 7.6 && Math.hypot(x - 1.6, y + 0.6) < 0.5) return E([255, 120, 220]);
      return null;
    },
    owlstatue: (x0, y0, z0) => {                    // the Grove's forty-foot cedar owl (modelled big, built at 70%)
      const x = x0 * 1.62, y = y0 * 1.62, z = z0 * 1.62, ax = Math.abs(x);
      if (z < 3 && ax < 14 && Math.abs(y) < 9.5) return z > 2.3 ? [150, 140, 126] : [118, 110, 100];
      const grain = c => tint(c, (Math.floor(z * 1.3 + Math.sin(x * 0.6) * 1.2) % 3 === 0) ? 0.84 : 1);
      if (z < 5.5 && y > 2.5 && y < 7.5 && Math.abs(ax - 3.2) < 1.5) return [92, 64, 40];
      if (z >= 3) {
        const b = Math.hypot(x / 10, (y + 0.5) / 7.5, (z - 17) / 13.5);
        if (b < 1) {
          if (y > 3.6 && ax < 6 && z > 8 && z < 27) return ((Math.floor(z / 2.2) + Math.floor((x + 21) / 2.6)) % 2) ? [178, 138, 94] : [154, 116, 76];
          if (ax > 7) return grain([108, 76, 50]);
          return grain([130, 94, 62]);
        }
      }
      const hb = Math.hypot(x / 9.5, (y + 0.5) / 7.2, (z - 34) / 7.5);
      if (hb < 1) {
        const ey = Math.hypot(ax - 4.2, z - 34.5);
        if (y > 3.4 && ey < 3.3) return ey < 1.7 ? E([255, 196, 80]) : (ey < 2.5 ? [236, 214, 156] : [72, 50, 32]);
        if (y > 4.4 && ax < 1.3 && z > 28.5 && z < 32.5) return [200, 160, 70];
        if (y > 2.8 && ax < 8.4 && Math.abs(z - 34.5) < 5) return [150, 112, 74];
        return grain([120, 86, 56]);
      }
      if (z > 39 && z < 46.5 && Math.abs(ax - 6.2) < 2.3 - (z - 39) * 0.28 && Math.abs(y) < 2.2) return [104, 74, 48];
      return null;
    },
    sarcophagus: (x, y, z) => { const ex = 4.2 - Math.max(0, Math.abs(y) - 5) * 0.6; if (Math.abs(x) > ex || Math.abs(y) > 6.8 || z >= 4.4) return null; if (z < 0.8) return [70, 56, 40]; if (z > 3.6 && y < -3.4 && Math.abs(x) < 2.2) return Math.abs(y + 5) < 0.6 && Math.abs(Math.abs(x) - 0.9) < 0.4 ? [20, 30, 60] : [220, 186, 80]; return (Math.floor(y * 1.2 + 9) % 2) ? [210, 176, 70] : [52, 78, 150]; },
    lever: (x, y, z) => { if (box3(x, y, z, 1.6, 1.1, 0, 1.6)) return [70, 64, 60]; const u = z - 1.6; if (u >= 0 && u < 4.2 && Math.abs(x - u * 0.35) < 0.3 && Math.abs(y) < 0.3) return [150, 140, 120]; if (u >= 4.2 && u < 5.2 && Math.hypot(x - 1.6, y, u - 4.7) < 0.6) return [160, 60, 50]; return null; },
    arcade: (x, y, z) => { if (!box3(x, y, z, 2.6, 2.2, 0, 9)) return null; if (y > 1.8 && z > 4.4 && z < 7.4 && Math.abs(x) < 2.0) return E(hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), 5) > 0.5 ? [90, 200, 220] : [200, 80, 190]); if (y > 1.4 && z > 3 && z < 4.2) return [60, 60, 70]; if (z > 8) return [220, 60, 120]; return [44, 40, 64]; },
    fountain: (x, y, z) => { const r = Math.hypot(x / 10, y / 6.4); if (r > 1) return null; if (z < 2 && r > 0.82) return [170, 166, 160]; if (z < 0.5) return hash2(Math.floor(x * 2 + 30), Math.floor(y * 2 + 30), 3) > 0.9 ? [200, 170, 80] : [120, 120, 124]; if (Math.hypot(x, y) < 1.2 && z < 6) return [176, 172, 166]; if (z >= 6 && z < 7 && Math.hypot(x, y) < 3) return [176, 172, 166]; return null; },
    biglevel: (x, y, z) => { if (z < 1.2 && Math.abs(x) < 7 && Math.abs(y) < 1 && (Math.abs(x) > 6 || Math.abs(x) < 0.4)) return [90, 70, 50]; if (z >= 1.2 && z < 3.4 && Math.abs(x) < 8.6 && Math.abs(y) < 1.6) { if (y > 1.2 && Math.abs(x) < 1.6 && z > 1.8 && z < 3) return Math.abs(x) < 0.5 ? E([255, 250, 200]) : E([150, 220, 120]); return [176, 140, 70]; } return null; },
    mannequin2: (x, y, z) => { if (z < 0.4 && Math.hypot(x, y) < 1.6) return [60, 60, 66]; if (z < 3 && Math.hypot(x, y) < 0.3) return [60, 60, 66]; if (z >= 3 && z < 7 && Math.abs(x) < 1.2 && Math.abs(y) < 0.8) return z > 5.8 && Math.abs(x) < 0.6 ? [120, 70, 150] : [60, 110, 160]; if (z >= 7 && Math.hypot(x, y, z - 8) < 1.1) return [222, 210, 196]; return null; },
    radio: (x, y, z) => box3(x, y, z, 2.4, 1.4, 0, 2.6) ? (y > 1.1 && Math.hypot(x - 1, z - 1.3) < 0.7 ? [40, 40, 40] : y > 1.1 && x < 0 && z > 1.8 ? E([255, 220, 120]) : [150, 110, 70]) : null,
    sacks: (x, y, z) => { for (const [sx, sy] of [[-2, -1], [1.6, -1.2], [0, 1.4]]) if (Math.hypot(x - sx, y - sy, (z - 1.6) * 0.8) < 2) return z > 2.8 && Math.abs(x - sx) < 0.4 ? [160, 140, 100] : [226, 214, 186]; return null; },
    diorama: (x, y, z) => { if (box3(x, y, z, 11, 6, 0, 3.4)) return z > 3 ? [90, 140, 70] : [140, 100, 60]; if (z >= 3.4 && z < 5 && hash2(Math.floor(x * 1.2 + 20), Math.floor(y * 1.2 + 20), 6) > 0.6 && Math.abs(x) < 10 && Math.abs(y) < 5) return [50, 110, 50]; if (box3(x - 5, y, z, 1.6, 1.2, 3.4, 4.6)) return [150, 110, 70]; return null; },
    piano: (x, y, z) => { if (!box3(x, y, z, 7, 3, 0, 8)) return null; if (y > 0 && z > 3 && z < 3.8 && y < 3) return Math.floor((x + 8) * 2) % 3 === 0 ? [20, 20, 20] : [240, 240, 230]; if (y > 0.4 && z >= 3) return null; return [60, 40, 30]; },
    bar: (x, y, z) => { if (box3(x, y, z, 3, 8, 0, 4.6)) return z > 4.2 ? [120, 80, 50] : (x < -2.6 ? [90, 60, 36] : [110, 74, 44]); if (box3(x + 1, y, z, 0.4, 7, 4.6, 6) && Math.floor((y + 9) * 1.4) % 2) return [[120, 180, 120, 200], [200, 140, 80, 200], [180, 180, 200, 200]][Math.floor((y + 9)) % 3]; return null; },
    pubbar: (x, y, z) => {                                       // a long dark-wood bar: panelled front, brass foot rail, three taps, a few pints
      if (box3(x, y, z, 15, 3, 0, 4.8)) {
        if (z > 4.3) return Math.abs(y) > 2.6 ? [58, 32, 20] : [80, 46, 28];
        if (y > 2.4 && Math.abs(z - 0.9) < 0.35) return [214, 170, 76];
        const px = ((x + 15) % 6 + 6) % 6; if (y > 2.6 && (px < 0.4 || Math.abs(z - 2.7) > 1.4)) return [74, 42, 26];
        return [104, 62, 36];
      }
      for (const tx of [-4, -2.6, -1.2]) if (Math.abs(x - tx) < 0.4 && Math.abs(y + 0.6) < 0.4 && z >= 4.8 && z < 7.6) return z > 7 ? [26, 26, 30] : [214, 172, 80];
      if (z >= 4.8 && z < 6.8) for (const [gx, gy] of [[5, 0.4], [7.4, -0.8], [11, 0.6]]) if (Math.hypot(x - gx, y - gy) < 0.75) return z > 6.2 ? [250, 246, 228] : [206, 130, 36];
      return null;
    },
    barstool: (x, y, z) => { const r = Math.hypot(x, y); if (z >= 4 && z < 5 && r < 1.5) return z > 4.7 ? [170, 50, 46] : [140, 36, 34]; if (z < 4 && r < 0.35) return [70, 70, 76]; if (z < 0.4 && r < 1.1) return [60, 60, 66]; if (Math.abs(z - 1.6) < 0.2 && r < 1 && r > 0.7) return [90, 90, 96]; return null; },
    pubtable: (x, y, z) => {
      const r = Math.hypot(x, y); if (z >= 3.6 && z < 4.2 && r < 3.4) return r > 3 ? [70, 42, 26] : [100, 62, 36]; if (z < 3.6 && r < 0.5) return [50, 34, 24]; if (z < 0.4 && r < 1.8) return [44, 30, 22];
      if (z >= 4.2 && z < 6) for (const [gx, gy] of [[1.3, 0.7], [-1.1, -1]]) if (Math.hypot(x - gx, y - gy) < 0.65) return z > 5.4 ? [250, 246, 228] : [206, 130, 36];
      return null;
    },
    table2: (x, y, z) => { if (z < 3 && Math.hypot(x, y) < 0.4) return [90, 60, 40]; if (z >= 3 && z < 3.6 && Math.hypot(x, y) < 3.6) return [70, 110, 70]; if (z >= 3.6 && z < 3.8 && hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), 3) > 0.8) return [240, 240, 236]; return null; },
    laptop: (x, y, z) => { if (box3(x, y, z, 2.6, 2, 2.6, 3)) return [60, 60, 66]; if (box3(x, y + 1.9, z, 2.6, 0.2, 3, 5)) return y > -1.8 ? E([120, 200, 255]) : [60, 60, 66]; if (z < 2.6 && box3(x, y, z, 2.8, 2.2, 0, 2.6)) return [130, 96, 60]; return null; },
    ladderup: (x, y, z) => { if (z >= 12.4 || Math.abs(y) > 0.32) return null; const ax = Math.abs(x); if (Math.abs(ax - 1.3) < 0.28) return x < 0 ? [190, 150, 94] : [136, 102, 64]; if (ax < 1.1 && (z % 1.7) < 0.36 && Math.abs(y) < 0.22) return (z % 1.7) < 0.18 ? [116, 86, 56] : [206, 166, 106]; return null; },
    bedmessy: (x, y, z) => { if (!box3(x, y, z, 5, 7.5, 0, 3.6)) return null; if (z < 1.2) return WOOD2; if (y < -5) return z > 2.4 ? [236, 236, 230] : [210, 210, 204]; if (z > 2.2) return vnoise(x * 1.5 + 9, y * 1.5 + 9, 7) > 0.5 ? [70, 90, 140] : (hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), 4) > 0.8 ? [244, 240, 226] : [60, 78, 124]); return [230, 228, 220]; },
    bush2: (x, y, z) => { const r = Math.hypot(x / 3.4, y / 3.4, (z - 2) / 2.6); if (r < 1 && vnoise(x + 9, y + 9 + z, 5) > 0.15) return z > 3 ? [96, 168, 80] : [70, 136, 60]; return null; },
    barrel: (x, y, z) => { const r = Math.hypot(x, y); if (z < 6 && r < 3.2 - Math.abs(z - 3) * 0.12) return (Math.abs(z - 1) < 0.3 || Math.abs(z - 5) < 0.3) ? [90, 90, 96] : (Math.floor(Math.atan2(y, x) * 4) % 2 ? [150, 100, 56] : [130, 86, 48]); return null; },
  });
  // ---- the city's other floors: rooftops, sewers, the old metro, the Hollow
  Object.assign(PROP, {
    cinder_siren: (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 1.4 && Math.max(Math.abs(x), Math.abs(y)) < 3.4) return [82, 79, 77];
      if (z < 17) {
        const width = 2.65 - z * 0.095, a = Math.abs(x), b = Math.abs(y);
        if (Math.abs(a - width) < 0.24 && Math.abs(b - width) < 0.24) return [108, 112, 111];
        const rung = Math.abs((z % 3.6) - 1.8) < 0.23;
        if ((rung && ((Math.abs(a - width) < 0.24 && b < width) || (Math.abs(b - width) < 0.24 && a < width))) ||
            (Math.abs(x + 1.3) < 0.2 && Math.abs(y - 2.7) < 0.28) ||
            (Math.abs(x - 1.3) < 0.2 && Math.abs(y - 2.7) < 0.28) ||
            (rung && a < 1.35 && Math.abs(y - 2.7) < 0.28)) return [127, 120, 107];
      }
      if (z >= 16.7 && z < 17.7 && r < 3.45) return [95, 100, 98];
      if (z >= 17.7 && z < 20.1) {
        const horn = Math.hypot(y, z - 19);
        if (Math.abs(x) < 4.0 && horn < 0.48 + Math.abs(x) * 0.29) return Math.abs(x) > 3.3 ? [57, 58, 57] : [181, 165, 122];
      }
      if (z >= 20 && z < 21 && r < 1.0) return [92, 92, 81];
      if (z >= 21 && z < 22.8 && r < 0.68) return E([248, 170, 75]);
      return null;
    },
    watertower: (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 9 && Math.abs(Math.abs(x) - 3.2) < 0.4 && Math.abs(Math.abs(y) - 3.2) < 0.4) return [70, 60, 52];
      if (z > 4 && z < 4.5 && (Math.abs(Math.abs(x) - 3.2) < 0.3 || Math.abs(Math.abs(y) - 3.2) < 0.3) && Math.abs(x) < 3.5 && Math.abs(y) < 3.5) return [60, 50, 44];
      if (z >= 9 && z < 18 && r < 4.6) { if (Math.abs(z - 11) < 0.3 || Math.abs(z - 15.5) < 0.3) return [64, 64, 70]; return (Math.floor(Math.atan2(y, x) * 5) % 2) ? [120, 86, 56] : [134, 98, 64]; }
      if (z >= 18 && z < 21.6 && r < 4.9 - (z - 18) * 1.35) return [86, 70, 62];
      return null;
    },
    acunit: (x, y, z) => { if (box3(x, y, z, 3.2, 2.2, 0, 4.2)) { if (z > 3.8 && Math.hypot(x + 0.8, y) < 1.6) return Math.hypot(x + 0.8, y) < 0.4 ? [70, 72, 80] : [34, 36, 42]; if (y > 1.9 && (Math.floor(z * 2) % 2)) return [96, 100, 108]; return [150, 154, 160]; } return null; },
    antenna: (x, y, z) => {                          // Dana's: a coat hanger, a cake tin and a broom handle
      if (z < 0.8 && Math.hypot(x, y) < 1.6) return [70, 70, 76];
      if (Math.hypot(x, y) < 0.3 && z < 12) return [150, 120, 80];
      if (z > 8 && z < 8.5 && Math.hypot(x, y) < 2.2 && Math.hypot(x, y) > 1.6) return [190, 190, 200];
      if (z >= 12 && z < 14 && Math.abs(Math.abs(x) - (z - 12) * 1.2) < 0.25 && Math.abs(y) < 0.25) return [200, 200, 210];
      if (z >= 13.6 && z < 14.4 && Math.abs(x) < 0.4 && Math.abs(y) < 0.4) return E([255, 80, 200]);
      return null;
    },
    civicantenna: (x, y, z) => {                     // City Hall's lattice mast, humming in your fillings
      if (z < 1 && Math.abs(x) < 3.4 && Math.abs(y) < 3.4) return [90, 92, 100];
      if (z >= 34 && z < 35.4 && Math.hypot(x, y) < 0.8) return E([255, 50, 60]);
      if (z >= 34) return null;
      const w = Math.max(0.5, 2.8 - z * 0.07), lx = Math.abs(Math.abs(x) - w) < 0.32, ly = Math.abs(Math.abs(y) - w) < 0.32;
      if (!((lx && Math.abs(y) <= w + 0.32) || (ly && Math.abs(x) <= w + 0.32))) return null;
      const col = (Math.floor(z / 4.8) % 2) ? [200, 60, 60] : [210, 210, 214];
      if (lx && ly) return col;                                            // the four corner legs
      if (z % 4.8 < 0.45) return col;                                      // rings
      const t = (lx ? y : x) / w, ph = ((z / 4.8) % 1) * 2 - 1;            // zigzag braces
      return Math.abs(t - ph) < 0.22 || Math.abs(t + ph) < 0.22 ? col : null;
    },
    telescope: (x, y, z) => {
      if (z < 4 && [[-1.2, 0.8], [1.2, 0.8], [0, -1.3]].some(([a, b]) => Math.hypot(x - a * (1 - z / 4.4), y - b * (1 - z / 4.4)) < 0.25)) return [60, 56, 54];
      const u = z - 4.4, ax = x - u * 0.2, ay = y + u * 0.9; if (z > 3.6 && z < 7.4 && Math.hypot(ax, ay) < 0.9 && Math.abs(u) < 3.4) return u > 2.6 ? [40, 40, 50] : [176, 150, 100];
      return null;
    },
    skylight: (x, y, z) => { if (box3(x, y, z, 3.6, 2.6, 0, 0.8)) return [80, 84, 92]; const k = 2.6 - (z - 0.8) * 1.1; if (z >= 0.8 && Math.abs(x) < 3.4 - (z - 0.8) * 1.2 && Math.abs(y) < k) return (Math.abs(x) % 1.6 < 0.3) ? [120, 124, 134] : [54, 76, 96]; return null; },
    chimney: (x, y, z) => { if (box3(x, y, z, 1.6, 1.6, 0, 7.4)) { if (z > 6.8) return [70, 60, 56]; return (Math.floor(z / 0.9) + (Math.floor(x + (Math.floor(z / 0.9) % 2) * 0.8) & 1)) % 3 === 0 ? [96, 54, 46] : [136, 72, 58]; } if (z >= 7.4 && z < 8 && Math.hypot(x, y) < 0.8) return [30, 26, 26]; return null; },
    laundry: (x, y, z) => {
      if (Math.abs(Math.abs(x) - 7.4) < 0.25 && Math.abs(y) < 0.25 && z < 8.6) return [120, 110, 100];
      if (Math.abs(y) < 0.15 && Math.abs(z - 8.4 + Math.cos(x / 7.4 * 1.57) * 0.6) < 0.15 && Math.abs(x) < 7.4) return [200, 200, 200];
      const cl = [[-4.4, [190, 60, 60]], [-1.2, [80, 120, 200]], [2.2, [230, 220, 160]], [5, [120, 170, 110]]];
      for (const [cx, c] of cl) if (Math.abs(x - cx) < 1.1 && Math.abs(y) < 0.2 && z > 5.2 && z < 8.1 - Math.cos(cx / 7.4 * 1.57) * 0.6) return c;
      return null;
    },
    lawnchair: (x, y, z) => { const stripe = (Math.floor(x * 1.4 + 9) & 1) ? [60, 140, 120] : [230, 220, 190]; if (z < 1.6 && Math.abs(Math.abs(x) - 1.8) < 0.2 && Math.abs(y) < 3) return [180, 180, 186]; if (z >= 1.4 && z < 1.9 && Math.abs(x) < 1.8 && y > -1 && y < 3) return stripe; if (y <= -1 && y > -2.4 && z < 1.9 + (-1 - y) * 2.2 && z > 1.3 + (-1 - y) * 2.2 && Math.abs(x) < 1.8) return stripe; return null; },
    gargoyle: (x, y, z) => {
      if (box3(x, y, z, 2, 2, 0, 1.4)) return [110, 108, 104];
      if (Math.hypot(x / 1.4, y / 1.2, (z - 3) / 1.6) < 1) return [130, 128, 122];
      if (Math.hypot(x / 1.1, (y - 0.8) / 1, (z - 5) / 1) < 1) return (y > 1.4 && Math.abs(Math.abs(x) - 0.4) < 0.2 && Math.abs(z - 5.2) < 0.25) ? E([255, 200, 120]) : [124, 122, 116];
      if (Math.abs(Math.abs(x) - 1.6) < 0.3 && Math.abs(y + 0.4) < 0.8 && z > 3 && z < 5.4 - Math.abs(y + 0.4)) return [116, 114, 108];
      if (z > 5.6 && z < 6.8 && Math.abs(Math.abs(x) - 0.7) < 0.2 && Math.abs(y - 0.5) < 0.2) return [116, 114, 108];
      return null;
    },
    dish: (x, y, z) => { if (Math.hypot(x, y) < 0.3 && z < 3) return [110, 112, 120]; const u = Math.hypot(x, z - 3.6), d = y - 0.6 + u * u * 0.08; if (u < 2.6 && Math.abs(d) < 0.3 && y < 1.4) return [196, 198, 204]; if (Math.hypot(x, y - 1.8, z - 3.6) < 0.35) return [80, 80, 90]; return null; },
    eggs: (x, y, z) => { if (z < 0.8 && Math.hypot(x / 2.6, y / 2) < 1) return hash2(Math.floor(x * 3 + 9), Math.floor(y * 3 + 9), 4) > 0.5 ? [150, 130, 80] : [120, 100, 60]; for (const [a, b] of [[-1, 0], [1, 0.4], [0, -1]]) if (Math.hypot((x - a) / 0.8, (y - b) / 0.8, (z - 1.6) / 1.1) < 1) return [236, 234, 224]; return null; },
    pipeend: (x, y, z) => { const r = Math.hypot(x, z - 3); if (r < 2.8 && y < 2.4) { if (r < 2.0 && y > 1.6) return [16, 18, 16]; return y > 2 ? [96, 90, 80] : [78, 74, 68]; } if (r < 2 && y >= 2.4 && y < 2.8 && z < 1.4) return [70, 90, 50]; return null; },
    valve: (x, y, z) => { if (Math.hypot(x, y) < 0.5 && z < 3.4) return [90, 90, 96]; if (Math.abs(y) < 0.3 && Math.abs(Math.hypot(x, z - 3.6) - 1.4) < 0.3) return [190, 40, 40]; if (Math.abs(y) < 0.25 && Math.hypot(x, z - 3.6) < 1.4 && (Math.abs(x) < 0.2 || Math.abs(z - 3.6) < 0.2)) return [160, 40, 40]; return null; },
    turnstile: (x, y, z) => { if (Math.hypot(x, y) < 0.6 && z < 4) return [170, 150, 90]; for (let k = 0; k < 3; k++) { const a = k * 2.09, ux = Math.cos(a), uy = Math.sin(a), t = x * ux + y * uy; if (t > 0 && t < 2.2 && Math.abs(-x * uy + y * ux) < 0.25 && Math.abs(z - 3.2) < 0.25) return [190, 190, 196]; } return null; },
    ghostcar: (x, y, z) => {                                   // a carriage of the 11:58, standing: pale, lit, the door open
      if (box3(x, y, z, 14.4, 3.4, 1.2, 9.8)) {
        if (y > 3 && z > 1.4 && z < 8.2 && Math.abs(x) < 1.5) return E([255, 250, 214]);                      // the open door, and the light in it
        if (y > 3 && z > 5.2 && z < 8 && (((x % 3.2) + 3.2) % 3.2) > 0.8) return E([232, 250, 214]);
        if (z > 3.6 && z < 4.1) return [226, 246, 250, 190];
        return z > 4 ? [176, 220, 236, 170] : [124, 176, 200, 170];
      }
      if (z >= 9.8 && z < 10.8 && Math.abs(x) < 14 && Math.abs(y) < 3.2 - (z - 9.8) * 1.4) return [200, 232, 244, 170];
      return null;
    },
    traincar: (x, y, z) => {
      if (z < 1.6 && Math.abs(y) < 3 && Math.abs(Math.abs(x) - 9) < 2.6 && Math.hypot(((Math.abs(x) - 9) % 2.6), z - 1) < 1.2) return [40, 40, 44];
      if (box3(x, y, z, 14.4, 3.4, 1.2, 9.4)) {
        if (y > 3 && z > 5.4 && z < 8 && (((x % 3.2) + 3.2) % 3.2) > 0.7) return [44, 50, 52];
        if (z > 3.6 && z < 4.2) return [176, 140, 60];
        return z > 4 ? [70, 96, 76] : [56, 72, 60];
      }
      if (z >= 9.4 && z < 10.6 && Math.abs(x) < 14 && Math.abs(y) < 3.2 - (z - 9.4) * 1.4) return [60, 62, 66];
      return null;
    },
    booth: (x, y, z) => {
      if (box3(x, y, z, 4.6, 3, 0, 9)) { if (y > 2.7 && z > 3.6 && z < 7.4 && Math.abs(x) < 3.6) return Math.abs(x) < 0.15 || Math.abs(z - 5.5) < 0.12 ? [170, 140, 70] : [80, 110, 120]; if (z > 8.4) return [176, 140, 60]; return (Math.floor(x / 1.15 + 9) & 1) ? [110, 70, 46] : [124, 82, 52]; }
      if (z >= 9 && z < 10 && Math.abs(x) < 3 && Math.abs(y - 3) < 0.4) return E([255, 220, 140]);
      return null;
    },
    cable: (x, y, z) => { const tw = Math.sin(z * 0.6) * 0.5; if (Math.hypot(x - tw, y) < 1.6 && z < 10) return (Math.abs((z % 2.5) - 1.2) < 0.25) ? [220, 200, 80] : [40, 40, 46]; if (z < 0.4 && Math.hypot(x, y) < 2.6) return [20, 20, 24]; return null; },
    mushroom: (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 6 && r < 0.9 + Math.max(0, 1.4 - z) * 0.5) return [196, 190, 210];
      if (z >= 5 && z < 9 && Math.hypot(x / 3.2, y / 3.2, (z - 5.4) / 3) < 1 && z > 5 + r * 0.25) return hash2(Math.floor(x * 1.2 + 9), Math.floor(y * 1.2 + 9), 7) > 0.78 ? E([170, 255, 230]) : [96, 70, 160];
      return null;
    },
    minisun: (x, y, z) => {                          // the "inner sun": a 1912 work lamp under a ball of glowing moss
      if (z < 2 && Math.hypot(x, y) < 4.2 - z) return [80, 74, 90];
      if (z < 9 && Math.hypot(x, y) < 0.4) return [150, 130, 80];
      const r = Math.hypot(x, y, z - 14.6);
      if (r < 5.4) { const cage = Math.abs(Math.sin(Math.atan2(y, x) * 3)) < 0.12 || Math.abs(((z - 14.6) % 3 + 3) % 3) < 0.2; if (cage && r > 4.9) return [170, 140, 70]; return hash2(Math.floor(x * 1.5 + 9), Math.floor((z + y) * 1.5 + 9), 3) > 0.35 ? E([255, 226, 140]) : E([200, 255, 170]); }
      return null;
    },
    root: (x, y, z) => {                             // the Root: a thousand cables pour out of the ceiling into the rock
      for (let k = 0; k < 7; k++) {
        const ox = (k - 3) * 2.1 + Math.sin(z * 0.22 + k) * 1.2, oy = Math.cos(k * 1.7) * 2.6 + Math.cos(z * 0.18 + k * 2) * 0.8, rr = 1.1 + (k % 3) * 0.25 + Math.max(0, 2 - z) * 0.5;
        if (Math.hypot(x - ox, y - oy) < rr) return (Math.abs((z + k * 1.3) % 6 - 3) < 0.3) ? E([255, 90, 200]) : (k % 2 ? [44, 40, 52] : [58, 52, 64]);
      }
      if (z < 1.2 && Math.hypot(x / 7.6, y / 5.4) < 1) return [70, 60, 80];
      return null;
    },
    slots: (x, y, z) => { if (!box3(x, y, z, 2.0, 1.6, 0, 7)) return null; if (y < -1.3 && z > 3.6 && z < 5.4 && Math.abs(x) < 1.5) return (Math.floor((x + 1.5) / 1.0) % 2) ? E([255, 240, 200]) : E([255, 120, 120]); if (y < -1.3 && z > 5.8 && Math.abs(x) < 1.6) return E([255, 210, 70]); if (x > 1.7 && z > 3 && z < 5.6) return [200, 200, 210]; if (y < -1.3 && z > 1.4 && z < 2.2 && Math.abs(x) < 1.2) return [20, 20, 24]; return z < 1 ? [60, 20, 30] : [150, 30, 44]; },
    pokertable: (x, y, z) => { const r = Math.hypot(x / 5.2, y / 3.2); if (z >= 2.6 && z < 3.1 && r < 1) return r > 0.86 ? [96, 64, 40] : (hash2(Math.floor(x * 1.2 + 20), Math.floor(y * 1.2 + 20), 81) > 0.93 ? [240, 240, 236] : hash2(Math.floor(x * 2 + 20), Math.floor(y * 2 + 20), 82) > 0.96 ? [200, 50, 50] : [30, 104, 66]); if (z < 2.6 && Math.hypot(x, y) < 1) return [60, 40, 28]; return null; },
    fishcrate: (x, y, z) => { if (!box3(x, y, z, 3.0, 2.0, 0, 3.4)) return null; if (z > 2.6) { const f = hash2(Math.floor(x * 1.1 + 20), Math.floor(y * 1.6 + 20), 83); return f > 0.62 ? [150, 170, 190] : f > 0.3 ? [214, 232, 244] : [120, 140, 166]; } return (Math.floor(z * 1.6) % 2) ? [150, 108, 66] : [126, 88, 52]; },
    greenscreen: (x, y, z) => { if (Math.abs(Math.abs(x) - 7.6) < 0.25 && Math.abs(y) < 0.3 && z < 12) return [60, 60, 66]; if (Math.abs(x) < 7.6 && Math.abs(y) < 0.2 && z > 0.6 && z < 11.6) return hash2(Math.floor(x * 1.4 + 20), Math.floor(z * 1.4), 84) > 0.9 ? [70, 190, 90] : [52, 170, 78]; return null; },
    ammocrate: (x, y, z) => { if (!box3(x, y, z, 3.6, 2.0, 0, 3.6)) return null; if (y < -1.7 && Math.abs(z - 1.9) < 0.7 && Math.abs(x) < 2.4) return (Math.floor(x * 2 + 20) % 2) ? [222, 214, 180] : [88, 96, 70]; if (Math.abs(Math.abs(x) - 2.6) < 0.2 || Math.abs(z - 3.3) < 0.15) return [50, 56, 40]; return [88, 96, 70]; },
    bombprop: (x, y, z) => { if (box3(x, y, z, 2.0, 1.4, 0, 2.2)) return z > 1.9 ? [150, 110, 70] : [124, 88, 54]; if (z >= 2.2 && z < 3.8 && Math.hypot(x + 0.4, y) < 1.0) return z > 3.5 ? [230, 230, 224] : [190, 40, 44]; if (z >= 3.8 && z < 4.0 && Math.hypot(x + 0.4, y) < 0.9) return Math.abs(x + 0.4) < 0.12 || Math.abs(y) < 0.12 ? [20, 20, 24] : [240, 240, 234]; if (z >= 2.2 && z < 2.5 && Math.abs(y - (x - 1) * 0.6) < 0.16 && x > 0.4 && x < 1.9) return (Math.floor(x * 3) % 2) ? [220, 60, 50] : [60, 90, 200]; return null; },
    body: (x, y, z) => {                                 // somebody in a suit, face down
      if (z < 0.16 && Math.hypot((x + 1) / 4.6, y / 2.6) < 1) return hash2(Math.floor(x * 2 + 20), Math.floor(y * 2 + 20), 61) > 0.25 ? [104, 10, 16] : [70, 6, 10];
      if (box3(x, y, z, 2, 1.25, 0.16, 1.4)) return z > 1.1 && Math.hypot(x - 0.4, y + 0.3) < 0.7 ? [110, 12, 18] : [52, 56, 68];
      if (Math.hypot(x + 3, y, z - 0.9) < 1.0) return z > 0.9 ? [60, 44, 32] : [226, 190, 156];
      if (z < 1 && z > 0.16 && x > 2 && x < 5.2 && Math.abs(Math.abs(y) - 0.6) < 0.42) return x > 4.4 ? [24, 22, 22] : [44, 46, 58];
      if (z < 0.8 && z > 0.16 && Math.abs(x + 0.6) < 1.6 && Math.abs(Math.abs(y) - 1.8) < 0.4) return x < -1.6 ? [226, 190, 156] : [52, 56, 68];
      return null;
    },
    bodysheet: (x, y, z) => {                            // somebody under a sheet
      const hh = 1.7 * Math.max(0, 1 - Math.pow(Math.abs(x) / 4.6, 2.4) - Math.pow(Math.abs(y) / 1.7, 2));
      if (z < hh) return (Math.hypot(x + 1.2, y - 0.2) < 1.1 && z > hh - 0.5) ? [130, 20, 26] : (hash2(Math.floor(x * 2 + 20), Math.floor(y * 2 + 20), 63) > 0.88 ? [208, 208, 200] : [234, 234, 226]);
      if (x > 4.0 && x < 5.3 && Math.abs(Math.abs(y) - 0.5) < 0.36 && z < 1.3) return [30, 26, 24];
      return null;
    },
    bodybag: (x, y, z) => { const hh = 1.7 * Math.max(0, 1 - Math.pow(Math.abs(x) / 4.8, 3) - Math.pow(Math.abs(y) / 1.6, 2)); if (z >= hh) return null; return (Math.abs(y) < 0.14 && z > hh - 0.3) ? [200, 200, 204] : [26, 26, 30]; },
    altar: (x, y, z) => { if (box3(x, y, z, 3.8, 2.2, 0, 3)) return z > 2.6 ? ((Math.hypot(x, y) < 1.8 + Math.sin(x * 3) * 0.4) ? [120, 12, 18] : [96, 92, 88]) : (Math.floor(z * 1.4) % 2 ? [84, 80, 78] : [70, 66, 66]);
      for (const s of [-1, 1]) { if (Math.hypot(x - s * 3.2, y) < 0.3 && z >= 3 && z < 4.6) return [232, 222, 204]; if (Math.hypot(x - s * 3.2, y) < 0.22 && z >= 4.6 && z < 5.2) return E([255, 196, 90]); }
      return null; },
    skinrack: (x, y, z) => { if (Math.abs(Math.abs(x) - 3.6) < 0.2 && Math.abs(y) < 0.2 && z < 8) return [90, 94, 104]; if (Math.abs(z - 7.8) < 0.2 && Math.abs(x) < 3.8 && Math.abs(y) < 0.2) return [90, 94, 104];
      for (let i = 0; i < 4; i++) { const cx = -2.4 + i * 1.6, w = 0.62 - Math.abs(z - 5) * 0.06; if (Math.abs(x - cx) < w && Math.abs(y) < 0.3 && z > 1.8 && z < 7.6) { const c = [[150, 170, 110], [140, 150, 100], [176, 176, 136], [120, 150, 100]][i]; return ((Math.floor(z * 2.4) + Math.floor(x * 2.4 + 9)) % 3 === 0) ? [c[0] - 30, c[1] - 30, c[2] - 30, 220] : [c[0], c[1], c[2], 220]; } }
      return null; },
    candles: (x, y, z) => { if (z < 0.16 && Math.hypot(x, y) < 1.7) return [130, 16, 22]; for (const [cx, cy, h] of [[0, 0, 2.2], [1.1, 0.4, 1.4], [-1, 0.5, 1.8], [0.3, -0.9, 1.1]]) { const d = Math.hypot(x - cx, y - cy); if (d < 0.36 && z < h) return [232, 222, 204]; if (d < 0.26 && z >= h && z < h + 0.62) return E([255, 196, 90]); } return null; },
    boardtable: (x, y, z) => { if (box3(x, y, z, 9.6, 2.6, 2.6, 3.1)) return (Math.abs(y) > 2.3 || Math.abs(x) > 9.3) ? [120, 86, 40] : [70, 44, 30]; if (z < 2.6 && Math.abs(Math.abs(x) - 8.6) < 0.4 && Math.abs(Math.abs(y) - 1.8) < 0.4) return [50, 32, 22]; return null; },
    deskexec: (x, y, z) => { if (box3(x, y, z, 5.6, 2.2, 0, 3.4)) return z > 3.0 ? [60, 38, 26] : (Math.abs(z - 2.9) < 0.12 || Math.abs(Math.abs(x) - 5.4) < 0.15) ? [200, 160, 70] : [84, 54, 36]; if (box3(x - 2.4, y + 0.6, z, 1.2, 0.2, 3.4, 5.2)) return z > 3.7 ? [30, 40, 60] : [40, 40, 46]; if (box3(x + 3, y, z, 0.5, 0.5, 3.4, 4)) return [200, 160, 70]; return null; },
    safe: (x, y, z) => { if (!box3(x, y, z, 2.2, 2.2, 0, 5)) return null; if (y < -2 && Math.hypot(x, z - 2.8) < 0.7) return Math.hypot(x, z - 2.8) < 0.25 ? E([255, 210, 80]) : [150, 150, 160]; if (y < -2 && Math.abs(x - 1.4) < 0.15 && Math.abs(z - 2.8) < 0.8) return [200, 200, 210]; return Math.floor(z * 1.4) % 3 === 0 ? [60, 64, 74] : [74, 78, 88]; },
    terrarium: (x, y, z) => { if (box3(x, y, z, 4.8, 2.2, 0, 2.6)) return [84, 54, 36]; if (box3(x, y, z, 4.4, 2, 2.6, 6.2)) { if (z < 3.2) return [200, 180, 120]; if (Math.abs(x) > 4.2 || Math.abs(y) > 1.8 || z > 6) return [170, 220, 200, 110]; if (Math.hypot(x + 1, y, z - 3.6) < 0.7) return [96, 170, 86]; return null; } if (z >= 6.2 && z < 6.6 && Math.hypot(x - 2, y) < 0.6) return E([255, 160, 80]); return null; },
    keyring: (x, y, z) => { if (z > 0.5) return null; const r = Math.hypot(x, y); if (Math.abs(r - 0.8) < 0.2) return E([255, 214, 70]); if (Math.abs(y) < 0.18 && x > 0.8 && x < 1.9) return [230, 200, 80]; if (x > 0.2 && x < 1.1 && y > 0.6 && y < 1.4) return [244, 240, 230]; return null; },
    mop: (x, y, z) => { if (Math.hypot(x, y) < 1.2 && z < 2.2 && Math.hypot(x, y) > 0.95) return [70, 110, 170]; if (Math.hypot(x, y) < 1 && z < 2 && z > 1.7) return [200, 120, 130]; if (Math.abs(x - 0.4) < 0.15 && Math.abs(y) < 0.15 && z < 7) return [150, 104, 62]; if (z < 0.9 && Math.hypot(x - 0.4, y) < 0.7 && z > 0.2 && hash2(Math.floor(x * 5 + 9), Math.floor(y * 5 + 9), 3) > 0.4) return [210, 206, 190]; return null; },
    haybale: (x, y, z) => box3(x, y, z, 2.8, 1.8, 0, 3.2) ? ((Math.abs(x) % 1.4 < 0.18) ? [150, 120, 50] : (hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), 41) > 0.8 ? [230, 200, 110] : [210, 180, 90])) : null,
    cow: (x, y, z) => {
      const W = [240, 240, 236], B = [30, 30, 34], spot = hash2(Math.floor(x * 0.8 + 9), Math.floor(z * 0.8 + y * 0.6 + 9), 43) > 0.6;
      if (z < 2.4 && Math.abs(Math.abs(x) - 2.2) < 0.45 && Math.abs(Math.abs(y) - 0.8) < 0.4) return z < 0.4 ? B : W;
      if (box3(x, y, z, 3.0, 1.3, 2.4, 5)) return spot ? B : W;
      if (box3(x + 3.6, y, z, 0.9, 0.9, 3.6, 5.6)) return x < -4.2 && z < 4.2 ? [230, 160, 160] : (Math.abs(y) > 0.6 && z > 5.2 ? [60, 60, 60] : W);
      if (x > 3 && x < 3.5 && Math.abs(y) < 0.15 && z > 2.4 && z < 4.6) return B;
      return null;
    },
    floatcow: (x, y, z) => { if (z < 0.3 && Math.hypot(x, y) < 2.4) return E([150, 255, 170]); if (z >= 2.4) return PROP.cow(x, y, z - 2.4); if (Math.hypot(x, y) < 1.4 && hash2(Math.floor(x * 4 + 9), Math.floor(z * 4), 47) > 0.86) return E([190, 255, 200]); return null; },
    tractor: (x, y, z) => {
      for (const s of [-1, 1]) { if (Math.abs(y - s * 1.9) < 0.6 && Math.hypot(x - 2, z - 2.2) < 2.2) return Math.hypot(x - 2, z - 2.2) < 1 ? [200, 180, 60] : [30, 30, 34]; if (Math.abs(y - s * 1.6) < 0.5 && Math.hypot(x + 2.8, z - 1.2) < 1.2) return [30, 30, 34]; }
      if (box3(x + 0.6, y, z, 3.4, 1.2, 1.4, 3.6)) return [60, 140, 60];
      if (box3(x - 1.6, y, z, 1.2, 1.2, 3.6, 6.2)) return z > 5.8 ? [60, 140, 60] : (Math.abs(y) < 1 && Math.abs(x - 1.6) < 1 ? [150, 200, 220] : [60, 140, 60]);
      if (Math.abs(x + 2.6) < 0.2 && Math.abs(y + 0.6) < 0.2 && z < 6) return [60, 60, 60];
      return null;
    },
    letterpile: (x, y, z) => { const h = 2.4 - Math.hypot(x / 2.6, y / 1.8) * 2.4; if (z > h || h <= 0) return null; const k = hash2(Math.floor(x * 1.6 + 9), Math.floor(y * 1.6 + 9), Math.floor(z * 3)); return k > 0.85 ? [200, 60, 60] : k > 0.5 ? [238, 232, 216] : [214, 206, 186]; },
    sorting: (x, y, z) => { if (!box3(x, y, z, 4.6, 1.2, 0, 7.4)) return null; const fx = ((x + 4.6) % 1.5), fz = (z % 1.5); if (y < -0.9 && fx > 0.25 && fz > 0.25) return hash2(Math.floor((x + 4.6) / 1.5), Math.floor(z / 1.5), 49) > 0.4 ? [236, 230, 214] : [40, 30, 24]; return [130, 92, 56]; },
    gurney: (x, y, z) => { if (z < 2.6 && Math.abs(Math.abs(x) - 3) < 0.2 && Math.abs(Math.abs(y) - 1.2) < 0.2) return [170, 176, 186]; if (box3(x, y, z, 3.4, 1.5, 2.6, 3.4)) return z > 3.0 ? [230, 236, 232] : [170, 176, 186]; if (box3(x + 2.6, y, z, 0.6, 1.2, 3.4, 4)) return [244, 244, 244]; return null; },
    dripstand: (x, y, z) => { if (Math.hypot(x, y) < 0.2 && z < 8) return [170, 176, 186]; if (z < 0.3 && Math.hypot(x, y) < 1.2) return [120, 124, 134]; if (box3(x - 0.5, y, z, 0.45, 0.3, 6, 7.6)) return [200, 230, 220, 200]; return null; },
    tapereel: (x, y, z) => { if (!box3(x, y, z, 2.4, 1.4, 0, 5.4)) return null; if (y < -1.1) { for (const s of [-1, 1]) { const d = Math.hypot(x - s, z - 3.8); if (d < 0.95) return d < 0.25 ? [200, 200, 210] : (Math.floor(d * 6) % 2 ? [60, 50, 40] : [90, 76, 60]); } if (z < 2.4 && Math.abs(x) < 1.8) return Math.floor(x * 2) % 2 ? [30, 30, 34] : [120, 124, 134]; } return [150, 154, 164]; },
    vat: (x, y, z) => { const r = Math.hypot(x, y); if (z < 7.4 && r < 3.8 && r > 3.2) return Math.floor(z) % 3 === 0 ? [120, 124, 134] : [176, 182, 192]; if (z > 6.6 && z < 7.2 && r <= 3.2) return E([140, 230, 160]); if (z < 7.6 && z >= 7.4 && r < 4) return [100, 104, 114]; return null; },
    maskrack: (x, y, z) => { if (Math.abs(Math.abs(x) - 3.4) < 0.25 && Math.abs(y) < 0.25 && z < 7) return [90, 94, 104]; if (Math.abs(z - 6.6) < 0.2 && Math.abs(x) < 3.6 && Math.abs(y) < 0.2) return [90, 94, 104]; for (let i = 0; i < 4; i++) { const cx = -2.4 + i * 1.6; if (Math.hypot((x - cx) * 1.2, z - 5.2) < 0.75 && Math.abs(y + 0.2) < 0.25) { if (Math.abs(z - 5.4) < 0.12 && Math.abs(Math.abs(x - cx) - 0.28) < 0.12) return [30, 24, 26]; return [[230, 190, 156], [200, 150, 110], [240, 206, 176], [170, 120, 90]][i]; } } return null; },
    sewing: (x, y, z) => { if (box3(x, y, z, 2.6, 1.4, 2.6, 3)) return [150, 104, 62]; if (z < 2.6 && Math.abs(Math.abs(x) - 2.2) < 0.2 && Math.abs(Math.abs(y) - 1.1) < 0.2) return [90, 60, 40]; if (box3(x, y, z, 1.4, 0.6, 3, 4.6) && !(z < 4 && Math.abs(x + 0.2) < 0.9)) return [40, 40, 46]; if (Math.abs(x + 1) < 0.15 && Math.abs(y) < 0.15 && z > 3 && z < 3.6) return [200, 200, 210]; return null; },
    parasol: (x, y, z) => { if (Math.hypot(x, y) < 0.18 && z < 7) return [230, 230, 230]; if (z > 6.4 && z < 7.4 && Math.hypot(x, y) < 3.2 - (z - 6.4) * 2.4) return (Math.floor((Math.atan2(y, x) + 4) * 2.5) % 2) ? [230, 80, 80] : [250, 246, 236]; if (box3(x, y, z, 1.6, 1.6, 2.4, 2.8)) return [240, 240, 240]; if (z < 2.4 && Math.hypot(x, y) < 0.3) return [200, 200, 200]; return null; },
    cake: (x, y, z) => { const r = Math.hypot(x, y); if (z < 2.6 && r < 0.4) return [150, 104, 62]; if (z >= 2.6 && z < 2.9 && r < 2.6) return [240, 240, 240]; const t = z < 4 ? 2.2 : z < 5.2 ? 1.6 : z < 6.2 ? 1.0 : 0; if (z >= 2.9 && z < 6.2 && r < t) return Math.abs(r - t) < 0.3 ? [250, 230, 240] : [240, 200, 210]; if (z >= 6.2 && z < 7 && Math.abs(x) < 0.12 && Math.abs(y) < 0.12) return E([255, 220, 120]); return null; },
    snowpile: (x, y, z) => { const h = 4.6 - Math.hypot(x / 3.6, y / 2.6) * 4.6 + Math.sin(x * 1.7) * 0.4; return z < h ? (hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), 53) > 0.9 ? [214, 226, 240] : [242, 246, 252]) : null; },
    tent: (x, y, z) => { if (Math.abs(y) > 3.4) return null; const w = 4.2 - z * 0.75; if (z < 5.6 && Math.abs(x) < w && Math.abs(x) > w - 0.5) return Math.abs(y) > 3.0 ? [200, 90, 40] : [230, 120, 50]; if (z < 5.6 && Math.abs(x) < w && Math.abs(y) > 3.0) return y < 0 && Math.abs(x) < 1 && z < 3 ? [40, 30, 24] : [210, 104, 44]; return null; },
    wreck: (x, y, z) => { const zz = z + x * 0.25; if (zz < 0 || zz > 4.4) return null; const w = 2.8 - Math.abs(x) * 0.28 - (4.4 - zz) * 0.1; if (Math.abs(x) < 6.6 && Math.abs(y) < w && Math.abs(y) > w - 0.5) return hash2(Math.floor(x * 1.2 + 9), 3, 57) > 0.85 ? null : (Math.floor(zz) % 2 ? [110, 76, 50] : [130, 92, 60]); if (Math.abs(x) < 6.6 && Math.abs(y) < w && zz < 0.5) return [80, 56, 38]; if (Math.abs(x - 1) < 0.25 && Math.abs(y) < 0.25 && z < 11) return [100, 70, 44]; return null; },
    lifebuoy: (x, y, z) => { const r = Math.hypot(x, y); if (z < 0.7 && r < 1.4 && r > 0.7) return (Math.floor((Math.atan2(y, x) + 4) * 1.3) % 2) ? [230, 60, 50] : [244, 244, 240]; return null; },
    lostpile: (x, y, z) => { const h = 5 - Math.hypot(x / 4.6, y / 2.8) * 5; if (z > h || h <= 0) return null; const k = hash2(Math.floor(x * 1.2 + 9), Math.floor(y * 1.2 + 9), Math.floor(z * 1.4)); return [[60, 86, 184], [200, 60, 60], [240, 200, 60], [60, 150, 90], [230, 230, 230], [120, 80, 50], [30, 30, 34]][Math.floor(k * 7)]; },
    chalkboard: (x, y, z) => { if (Math.abs(Math.abs(x) - 3.2) < 0.2 && Math.abs(y) < 0.3 && z < 6) return [130, 92, 56]; if (box3(x, y, z, 3.2, 0.2, 2.4, 6)) return (z > 2.6 && z < 5.8 && Math.abs(x) < 3 && hash2(Math.floor(x * 3 + 20), Math.floor(z * 3), 59) > 0.88) ? [230, 230, 220] : [40, 60, 48]; return null; },
    hedge: (x, y, z) => box3(x, y, z, 3.8, 1.8, 0, 4) ? (hash2(Math.floor(x * 2 + 9), Math.floor(y * 2 + 9), Math.floor(z * 2)) > 0.7 ? [70, 120, 60] : [50, 96, 48]) : null,
    coil: (x, y, z) => { const r = Math.hypot(x, y); if (z < 1 && r < 2.4) return [70, 74, 84]; if (z >= 1 && z < 7 && r < 0.8) return Math.floor(z * 2) % 2 ? [200, 120, 60] : [160, 90, 40]; if (z >= 7 && z < 8.4 && Math.abs(r - 1.4) < 0.45) return [210, 214, 222]; if (z >= 7.3 && z < 8 && r < 0.9) return E([200, 220, 255]); return null; },
    mast: (x, y, z) => { if (z > 28.4 && Math.hypot(x, y) < 0.5) return E([255, 60, 60]); const w = 1.2 - z * 0.03; if (z < 28.4 && (Math.abs(Math.abs(x) - w) < 0.15 || Math.abs(Math.abs(y) - w) < 0.15) && Math.abs(x) <= w + 0.15 && Math.abs(y) <= w + 0.15) return (Math.floor(z / 3) % 2) ? [200, 60, 50] : [230, 230, 230]; if (z < 28.4 && Math.abs(((z % 2) + 2) % 2 - 1) < 0.12 && Math.abs(x) < w && Math.abs(y) < w) return [180, 180, 180]; return null; },
    mailbox: (x, y, z) => { if (Math.hypot(x, y) < 0.25 && z < 3.4) return [110, 80, 50]; if (box3(x, y, z, 0.8, 1.3, 3.4, 4.8)) return (x > 0.8 - 0.25 && z > 4.2 && Math.abs(y) < 0.2) ? [220, 50, 50] : [60, 70, 90]; return null; },
    rowboat: (x, y, z) => { const w = 2.2 - (x * x) / 14; if (w <= 0 || Math.abs(x) > 4.6 || z > 1.8) return null; if (Math.abs(y) < w && Math.abs(y) > w - 0.4) return [130, 92, 60]; if (Math.abs(y) < w && z < 0.4) return [100, 70, 44]; if (Math.abs(x) < 0.4 && Math.abs(y) < w && Math.abs(z - 1.1) < 0.2) return [150, 104, 62]; return null; },
    cropsign: (x, y, z) => PROP.sign(x, y, z),
    icecol: (x, y, z) => { const r = Math.hypot(x, y) - Math.sin(z * 1.3) * 0.2; if (r < 1.6 - z * 0.04 && z < 12) return hash2(Math.floor(x * 3 + 9), Math.floor(y * 3 + 9), Math.floor(z * 2)) > 0.86 ? [240, 250, 255, 220] : [176, 220, 244, 190]; return null; },
    scope2: (x, y, z) => { if (z < 1 && Math.hypot(x, y) < 2.4) return [80, 84, 96]; if (z < 5 && Math.hypot(x, y) < 0.6) return [80, 84, 96]; const t = (z - 5) / 0.8, cx = 0, cy = -t; if (z >= 4 && z < 9.4 && Math.hypot(x - cx, y - cy + 2.2 - (z - 5) * 0.7) < 1.0) return z > 9 ? [30, 30, 40] : [220, 222, 230]; return null; },
    watercooler: (x, y, z) => { if (box3(x, y, z, 1.4, 1.2, 0, 5)) return y > 1 && Math.abs(z - 3.6) < 0.4 && Math.abs(x) < 0.5 ? [80, 120, 220] : [216, 218, 224]; if (z >= 5 && z < 8.4 && Math.hypot(x, y) < 1.3 - Math.max(0, z - 7.8)) return hash2(Math.floor(x * 3 + 9), Math.floor(z * 3), 5) > 0.85 ? [220, 240, 255] : [120, 180, 230]; return null; },
    copier: (x, y, z) => { if (box3(x, y, z, 3.6, 2.6, 0, 5)) { if (y > 2.3 && z > 1 && z < 3 && Math.abs(x) < 3) return [70, 72, 80]; if (z > 4.6 && Math.abs(x - 2) < 1 && Math.abs(y + 1) < 0.8) return E([120, 255, 140]); return [196, 198, 204]; } if (z >= 5 && z < 5.6 && box3(x, y, z, 3.2, 2.2, 5, 5.6)) return [150, 154, 164]; if (z >= 5.6 && z < 6 && Math.abs(x + 0.6) < 2 && Math.abs(y) < 1.4) return [244, 244, 240]; return null; },
    rumormill: (x, y, z) => {                        // a water wheel, indoors, pedalled, printing forum posts
      const r = Math.hypot(x + 2, z - 6.4);
      if (Math.abs(y) < 1.2 && r < 6 && r > 5.2) return [110, 76, 50];
      if (Math.abs(y) < 1.2 && r < 5.4) { const a = Math.atan2(z - 6.4, x + 2) * 4 / Math.PI; if (Math.abs(a - Math.round(a)) < 0.12) return [96, 66, 44]; }
      if (Math.abs(y) < 0.3 && Math.hypot(x + 2, z - 6.4) < 0.6) return [60, 60, 66];
      if (box3(x - 4.6, y, z, 1.4, 1, 0, 3.4)) return z > 3 ? [40, 40, 46] : [180, 60, 60];
      if (x > 3 && x < 6.4 && Math.abs(y) < 1.6 && z >= 3.4 && z < 4 && (Math.floor(x * 2) & 1)) return [244, 242, 232];
      if (z < 0.6 && Math.abs(x + 2) < 6.4 && Math.abs(y) < 2.6) return [60, 64, 74];
      return null;
    },
    sailboat: (x, y, z) => {
      const ax = Math.abs(x);
      if (z < 2.6 && ax < 7.6 - Math.max(0, 1.6 - z) * 1.2 && Math.abs(y) < 2.4 - Math.max(0, x - 4) * 0.4) return z < 0.9 ? [40, 60, 90] : z > 2.1 ? [180, 150, 100] : [226, 226, 220];
      if (Math.hypot(x + 0.6, y) < 0.3 && z >= 2.6 && z < 17) return [120, 96, 70];
      if (Math.abs(y) < 0.25 && x > -0.4 && x < 0.2 + (16 - z) * 0.38 && z > 4 && z < 16) return [236, 232, 220];
      if (Math.abs(y) < 0.25 && x < -0.8 && x > -0.8 - (14 - z) * 0.3 && z > 5 && z < 14) return [210, 90, 70];
      return null;
    },
    tug: (x, y, z) => {
      const ax = Math.abs(x);
      if (z < 3 && ax < 6.6 - Math.max(0, 1.4 - z) && Math.abs(y) < 2.6 - Math.max(0, x - 4) * 0.5) return z < 1 ? [30, 30, 36] : z > 2.5 ? [70, 70, 76] : [160, 44, 40];
      if (z >= 3 && z < 6 && x > -3.4 && x < 1.4 && Math.abs(y) < 1.8) return (Math.abs(z - 4.8) < 0.5 && y > 1.5) ? [140, 190, 220] : [226, 222, 210];
      if (z >= 6 && z < 9.4 && Math.hypot(x + 2.2, y) < 0.9) return z > 8.4 ? [30, 30, 36] : z > 7.4 ? [160, 44, 40] : [60, 60, 66];
      return null;
    },
    ruinarch: (x, y, z) => {
      const ax = Math.abs(x);
      if (Math.abs(y) < 1.6 && ax > 5.4 && ax < 8.4 && z < 12) return (Math.floor(z / 2) % 2) ? [120, 116, 132] : [132, 128, 144];
      if (Math.abs(y) < 1.6 && ax < 8.4 && z >= 12 && z < 15.4) return (Math.floor((x + 9) / 1.6) % 2) ? [110, 106, 124] : [126, 122, 140];
      if (Math.abs(y) < 1.6 && ax <= 5.4 && z >= 9 && z < 12 && Math.hypot(x, z - 9) > 5.4) return [118, 114, 130];
      if (y > 1.2 && y < 1.6 && ax < 3 && z > 5 && z < 7.6) return [130, 96, 60];
      return null;
    },
  });
  // moon.js: the hero lander off the Tranquillity backlot (gold foil, four legs, a cabin with two windows), and
  // leylines.js: a standing stone (weathered, lichen on top, a spiral cut in its face)
  Object.assign(PROP, {
    lander: (x, y, z) => PROP.landerS(x / 1.7, y / 1.7, z / 1.7),   // drawn at 1.7x: a lander should dwarf you
    landerS: (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {               // the legs, splayed, and their pads
        const t = z / 4.2, lx = sx * (4.2 - t * 1.8), ly = sy * (4.2 - t * 1.8);
        if (z < 0.5 && Math.hypot(x - sx * 4.2, y - sy * 4.2) < 1.1) return [150, 150, 156];
        if (z < 4.2 && Math.hypot(x - lx, y - ly) < 0.35) return [176, 176, 182];
      }
      if (z >= 3.4 && z < 6.4 && ax < 2.6 && ay < 2.6 && ax + ay < 4.4) {          // the descent stage, in crinkled gold foil
        const n = vnoise(x * 2.1 + 5, y * 2.1 + z * 1.7, 21); return n > 0.62 ? [236, 200, 96] : n < 0.35 ? [176, 132, 44] : [214, 170, 62];
      }
      if (z >= 6.4 && z < 10 && ax < 2.1 && ay < 1.9) {                             // the cabin: two dark windows facing us, a hatch
        if (y > 1.7 && z > 7.6 && z < 8.8 && ax > 0.3 && ax < 1.4) return [34, 40, 52];
        if (y > 1.7 && z < 7.4 && ax < 0.7) return [120, 122, 130];
        return (Math.floor(z * 1.5) % 2) ? [204, 204, 210] : [186, 188, 196];
      }
      if (y > 2.4 && y < 3.0 && ax < 0.6 && z > 1 && z < 3.6 && Math.floor(z * 2) % 2 === 0) return [190, 190, 196];   // the ladder rungs
      if (z >= 10 && z < 11.6 && Math.hypot(x - 1.2, y) < 0.18) return [160, 160, 166];  // the antenna, and its little dish
      if (z >= 11.4 && z < 12 && Math.hypot(x - 1.2, y) < 0.9) return [220, 220, 226];
      return null;
    },
    menhir: (x, y, z) => {
      const w = 1.5 - z * 0.035 + (vnoise(z * 0.6 + 2, x * 0.3, 31) - 0.5) * 0.5, d = 1.0 - z * 0.02, top = 12.6 - Math.abs(x) * 0.8;
      if (z >= top || Math.abs(x) > w || Math.abs(y) > d) return null;
      if (z > top - 1.2 && vnoise(x * 2 + 4, y * 2 + 4, 33) > 0.5) return [96, 122, 82];   // lichen on the crown
      if (y > d - 0.3) { const r = Math.hypot(x, z - 6.4), a = Math.atan2(z - 6.4, x); if (r < 1.2 && Math.abs(((r * 2.6 - a / 6.283 * 2.6) % 1 + 1) % 1 - 0.5) < 0.13) return [208, 200, 170]; }   // the spiral
      const lit = -x * 0.18 + (z / 12) * 0.3 + (vnoise(x * 1.4 + 7, z * 0.9, 35) - 0.5) * 0.45;
      return lit > 0.3 ? [150, 148, 140] : lit > 0 ? [124, 122, 116] : [96, 96, 94];
    },
  });
  const PROP_H = { alarmbox: 7.8, pubbar: 7.6, barstool: 5, pubtable: 6, cinder_siren: 23, bench: 5.4, ghostcar: 11.2, clonetank: 11.4, ducks: 3.6, vending: 9.2, sprayplane: 6.8, terminal: 7.4, bigscreen: 24.2, campole: 14.2, robotbay: 11.2, ufowreck: 12.4, ufoold: 15.4, ufoice: 9.8, ufosunk: 9.4, ufoparked: 12.8, ufofly: 8.2, ufodebris: 3, ufopod: 6.4, ufohatch: 9, slots: 7.2, pokertable: 3.2, fishcrate: 3.6, greenscreen: 12.2, ammocrate: 3.8, bombprop: 4.2, body: 1.6, bodysheet: 1.9, bodybag: 1.9, altar: 5.4, skinrack: 8.2, candles: 2.9, boardtable: 3.2, deskexec: 5.4, safe: 5.2, terrarium: 6.8, keyring: 0.6, mop: 7.2, haybale: 3.4, cow: 6, floatcow: 8.6, tractor: 6.6, letterpile: 2.6, sorting: 7.6, gurney: 4.2, dripstand: 8, tapereel: 5.6, vat: 7.8, maskrack: 7.2, sewing: 4.8, parasol: 7.6, cake: 7.2,
    snowpile: 5.2, tent: 5.8, wreck: 11.2, lifebuoy: 0.8, lostpile: 5.2, chalkboard: 6.2, hedge: 4.2, coil: 8.6, mast: 29.4, mailbox: 5, rowboat: 2, cropsign: 7.6, icecol: 12.2, scope2: 9.6,
    watercooler: 8.6, copier: 6.2, rumormill: 12.6, sailboat: 17.4, tug: 9.8, watertower: 21.8, acunit: 4.8, antenna: 14.6, civicantenna: 35.6, telescope: 7.8, skylight: 3.2, chimney: 8.2, laundry: 9, lawnchair: 4.6, gargoyle: 7, dish: 6.4,
    eggs: 2.8, pipeend: 6, valve: 5.2, turnstile: 4.4, traincar: 10.8, booth: 10.2, cable: 10.2, mushroom: 9.2, minisun: 20.6, root: 30, ruinarch: 15.6, relaybox: 7.8, owlstatue: 29.4, sarcophagus: 4.6, lever: 7.4, arcade: 9.4, fountain: 7.4, biglevel: 3.8, mannequin2: 9.4, bed: 3.6, desk: 7.6, desk2: 6.4, closet: 11.2, fridge: 10.2, counter: 4.8, sink: 9.6, tv: 7.2, couch: 5.6, plant: 6.6, bookshelf: 9.2, lamp: 9.8,
    shopcounter: 6.8, cooler: 10.2, storeshelf: 6.6, rack: 7.2, sidetable: 4.6, boxes: 7.2, cot: 2.8, streetlamp: 16.8, can: 4.6, newsbox: 4.8, hydrant: 3.8,
    tree: 15.8, tree4: 15.8, tree2: 17.2, tree2s: 17.2, tree3: 14.4, bushb: 4.2, bush: 4.2, busstop: 8.8, payphone: 8.2, tower: 52, intercom: 6.2, cat: 2.4, drone: 1, crate: 6.2, pot: 3.8, cubicle: 6.2, tapeshelf: 10.2,
    studiocam: 6.4, studiolight: 10.2, newsdesk: 4.6, panel: 7.2, server: 10.2, generator: 11.2, core: 14.6, reception: 5.2, monitor: 7.2, sensor: 7.2,
    sign: 7.6, plaque: 3.8, statue: 11.2, guardian: 7.2, memorial: 9.2, newsstand: 5.8, billboard: 16.2, soapbox: 2.4, pigeons: 1.2, stand: 6.2, campfire: 1.4, hatch: 1.6, totem: 12.8,
    stone: 6.2, lighthouse: 40, bottle: 1.2, stall: 7, libdesk: 6.6, readtable: 4.2, microfiche: 8.2, catalog: 5.2, globe: 6.6, box: 3.6, cabinet: 7.2, mapboard: 7.8, ticketdesk: 6.2,
    donation: 5.8, case: 7.2, skeleton: 3, mothman: 9.8, pillar: 12.2, incense: 6.2, crystal: 5.2, cat2: 2.4, bimah: 5.2, pew: 4.6, displaycase: 6.8, oven: 8.2, breadrack: 9.2,
    radio: 2.8, sacks: 3.6, diorama: 5.2, piano: 8.2, bar: 6.2, table2: 4, laptop: 5.2, ladderup: 12.2, bedmessy: 3.8, bush2: 4.8, barrel: 6.2 };
  Object.assign(PROP_H, { lander: 21, menhir: 12.8 }); Object.assign(PROP_R, { lander: [9.6, 9.6], menhir: [1.8, 1.4] }); Object.assign(PROP_SH, { lander: 8.8, menhir: 1.8 });
  // vehicles lie along x
  function carShape(col) {
    return (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) if (Math.hypot(x - sx * 5.6, (z - 1.2) * 1.0) < 1.25 && Math.abs(y - sy * 3.9) < 0.6) return Math.hypot(x - sx * 5.6, z - 1.2) < 0.5 ? [150, 150, 150] : [26, 26, 28];
      if (ax < 8.8 && ay < 4.1 && z > 0.8 && z < 3.2) { if (ax > 8.4 && Math.abs(ay - 2.8) < 0.7 && z > 2) return x > 0 ? E([255, 244, 200]) : E([255, 50, 50]); return col; }
      if (ax < 4.5 - (z - 3.2) * 0.8 && ay < 3.7 && z >= 3.2 && z < 5.2) { if (z < 4.9 && (ay > 3.3 || ax > 3.3 - (z - 3.2) * 0.8)) return [40, 52, 70]; return tint(col, 1.05); }
      return null;
    };
  }
  const CAR_COLS = [[176, 46, 46], [56, 96, 170], [70, 140, 90], [200, 190, 170]];
  function vanShape(x, y, z) {
    const ax = Math.abs(x), ay = Math.abs(y);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) if (Math.hypot(x - sx * 7.6, z - 1.3) < 1.35 && Math.abs(y - sy * 4.4) < 0.6) return Math.hypot(x - sx * 7.6, z - 1.3) < 0.55 ? [150, 150, 150] : [26, 26, 28];
    if (ax < 11.8 && ay < 4.7 && z > 0.8 && z < 7.4) {
      if (x > 7.6 && z > 4.6) { if (x > 10.6 - (z - 4.6) * 0.5) return null; if (z < 7.0 && (ay > 4.3 || x > 9.6 - (z - 4.6) * 0.5)) return [40, 52, 70]; }
      if (x > 11.4 && Math.abs(ay - 3.3) < 0.7 && z > 2.4 && z < 3.4) return E([255, 244, 200]);
      if (z > 7.1) return [214, 216, 220];
      return [232, 234, 236];
    }
    return null;
  }

  // ---------------------------------------------------------------- items (icons for the UI)
  const ICON = {
    cinder_statement: (x, y, z) => {
      if (!box3(x, y, z, 3.2, 4.0, 0, 1.6)) return null;
      if (z > 1.25 && Math.hypot(x - 1.4, y + 2.4) < 0.75) return [148, 60, 46];
      if (z > 1.25 && Math.abs(y - 1.6 - x * 0.2) < 0.2 && Math.abs(x) < 2.5) return [69, 63, 56];
      return Math.abs(y) < 0.2 ? [177, 165, 140] : [232, 218, 172];
    },
    receipt_tin: (x, y, z) => {
      if (!box3(x, y, z, 3.8, 2.3, 0, 2.2)) return null;
      if (z > 1.8 && Math.abs(x + y * 0.65) < 0.32) return [224, 213, 177];
      if (z > 1.45 && z < 1.8) return [169, 186, 192];
      return [61, 108, 137];
    },
    plunger: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > 2 && u < 4.4 && Math.hypot(v, z - 1.2) < 1.7 - (u - 2) * 0.34) return u > 4 ? [150, 40, 34] : [200, 62, 50]; if (u > -4.4 && u <= 2 && Math.hypot(v, z - 1.2) < 0.42) return [196, 154, 100]; return null; },
    baguette: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (Math.abs(u) < 4.7 && Math.hypot(v, z - 1.1) < 1.05 * Math.sqrt(1 - (u / 4.8) * (u / 4.8))) return (Math.floor(u * 0.9 + v * 0.6 + 9) % 3 === 0 && z > 1.2) ? [244, 214, 150] : [208, 150, 78]; return null; },
    chicken: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (Math.hypot((u - 1.4) / 2.4, v / 1.4, (z - 1.4) / 1.3) < 1) return [250, 216, 70]; if (u > -3.2 && u <= -0.6 && Math.hypot(v, z - 1.4) < 0.55) return [244, 204, 60]; if (Math.hypot(u + 3.6, v, z - 1.5) < 0.95) return u < -4.1 ? [240, 130, 40] : (z > 2 ? [220, 50, 40] : [250, 216, 70]); if (u > 3.4 && u < 4.6 && Math.abs(v) < 0.9 && z < 0.9) return [240, 130, 40]; return null; },
    pan: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (Math.hypot(u - 2.4, v) < 2.3 && z < 1) return Math.hypot(u - 2.4, v) < 1.8 && z > 0.5 ? [84, 88, 98] : [44, 46, 54]; if (u > -4.6 && u <= 0.2 && Math.hypot(v, z - 0.7) < 0.4) return [26, 26, 30]; return null; },
    noodle: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707, r = Math.hypot(v, z - 1.1 - Math.sin(u * 0.8) * 0.3); if (Math.abs(u) < 4.8 && r < 0.85) return (Math.abs(u) > 4.4 && r < 0.4) ? [190, 60, 120] : [255, 116, 176]; return null; },
    fish: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > -3 && u < 4.2 && Math.hypot(v / 1.5, (z - 1) / 0.8) < Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.6) / 3.7, 2)))) return (Math.hypot(u - 3, v - 0.5) < 0.3) ? [20, 20, 26] : (v < -0.3 ? [214, 226, 234] : [140, 166, 190]); if (u <= -3 && u > -4.6 && Math.abs(v) < (-u - 2.6) * 0.9 && z < 1.4 && z > 0.6) return [110, 136, 164]; return null; },
    bat: (x, y, z) => (Math.abs(x + y * 0.95) < 0.55 + (y + 3) * 0.08 && Math.abs(x - y) < 7 && z < 1.2) ? (x - y < -4 ? [70, 46, 30] : [196, 150, 96]) : null,
    flashlight: (x, y, z) => (Math.abs(x + y) < 1 && Math.abs(x - y) < 5 && z < 1.6) ? (x - y > 3 ? E([255, 250, 200]) : [60, 60, 66]) : null,
    lockpicks: (x, y, z) => (z < 0.6 && ((Math.abs(y - 1) < 0.35 && Math.abs(x) < 4) || (Math.abs(y + 1) < 0.35 && Math.abs(x) < 4) || (x > 3 && Math.abs(y + 1.6) < 0.5 && x < 3.8))) ? [190, 196, 210] : null,
    foil: (x, y, z) => box3(x, y, z, 4, 1.6, 0, 2.6) ? (Math.abs(x) > 3.2 ? [150, 156, 168] : [210, 216, 226]) : null,
    hat: (x, y, z) => { const r = Math.hypot(x, y); if (z < 4.6 && r < 3 * (1 - z / 5)) { const n = hash2(Math.floor(x * 2 + 20), Math.floor(y * 2 + 20), Math.floor(z * 2)); return n > 0.8 ? E([255, 255, 255]) : n > 0.4 ? [210, 216, 226] : [160, 166, 178]; } return null; },
    paper: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (Math.abs(u) < 4.4 && Math.hypot(v, z - 1.2) < 1.15) return (Math.floor(u * 1.4 + 20) % 3 === 0) ? [120, 120, 134] : [242, 238, 226]; return null; },
    club: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > 3.2 && u < 4.6 && v > -0.4 && v < 1.8 && z < 1.3) return [236, 240, 248]; if (u > -4.6 && u <= 3.2 && Math.hypot(v, z - 0.6) < 0.42) return u < -2.4 ? [40, 40, 48] : [190, 196, 208]; return null; },
    umbrella: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > -2.6 && u < 4.4) { const r = 1.5 * (1 - (u + 2.6) / 7.4) + 0.2; if (Math.hypot(v, z - 1.4) < r) return (Math.floor((v + 4) * 2) % 2) ? [58, 86, 190] : [44, 66, 150]; } if (u <= -2.6 && u > -4.4 && Math.hypot(v - (u < -3.8 ? 0.6 : 0), z - 1.4) < 0.4) return [120, 76, 40]; return null; },
    whip: (x, y, z) => { const r = Math.hypot(x + 0.6, y + 0.4); if (z < 1.1 && r > 1.6 && r < 2.6) return [60, 60, 70]; if (z < 1.1 && Math.hypot(x - 2.6, y - 2.6) < 0.9) return E([230, 236, 250]); if (z < 0.9 && Math.abs(x - y) < 0.5 && x > 0.8 && x < 2.4) return [60, 60, 70]; return null; },
    foilsword: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > -1.4 && u < 4.6 && Math.abs(v) < 0.65 - Math.max(0, u - 3.6) * 0.5 && z < 1.1) { const n = hash2(Math.floor(u * 3 + 20), Math.floor(v * 3 + 20), 5); return n > 0.8 ? E([255, 255, 255]) : n > 0.4 ? [214, 220, 232] : [176, 182, 196]; } if (Math.abs(u + 1.6) < 0.35 && Math.abs(v) < 1.8 && z < 1.3) return [150, 154, 166]; if (u <= -1.6 && u > -4.2 && Math.abs(v) < 0.45 && z < 1.1) return [70, 74, 90]; return null; },
    trowel: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > 0 && u < 4.6 && Math.abs(v) < 1.7 - Math.abs(u - 1.6) * 0.55 && z < 0.8) return Math.abs(v) < 0.18 ? [250, 226, 140] : [226, 184, 76]; if (u <= 0 && u > -4.4 && Math.hypot(v, z - 0.6) < 0.45) return u > -0.8 ? [170, 170, 180] : [126, 80, 42]; return null; },
    bronze: (x, y, z) => { const u = (x - y) * 0.707, v = (x + y) * 0.707; if (u > -1.2 && u < 4.6 && Math.abs(v) < 0.85 - Math.max(0, u - 3.4) * 0.6 && z < 1.2) return Math.abs(v) < 0.2 ? [250, 200, 120] : [214, 146, 66]; if (Math.abs(u + 1.4) < 0.4 && Math.abs(v) < 2.0 && z < 1.4) return [180, 120, 50]; if (u <= -1.4 && u > -4.4 && Math.abs(v) < 0.5 && z < 1.2) return u < -3.8 ? [214, 146, 66] : [110, 60, 30]; return null; },
    vision: (x, y, z) => { const h = Math.hypot(Math.abs(x) - 1.6, y); if (z < 0.8 && ((h < 1.2 && h > 0.7) || (Math.abs(y) < 0.2 && Math.abs(x) < 0.6))) return [40, 160, 80]; if (z < 0.5 && h <= 0.7) return E([120, 255, 140]); return null; },
    gasmask: (x, y, z) => { if (z < 2.2 && Math.hypot(x, y * 1.2) < 2.2) return Math.hypot(Math.abs(x) - 1, y + 0.6) < 0.5 && z > 1.4 ? E([180, 220, 200]) : [70, 74, 66]; if (z < 1.6 && Math.hypot(x, y - 2.2) < 0.9) return [110, 110, 100]; return null; },
    ferryticket: (x, y, z) => box3(x, y, z, 3, 1.8, 0, 0.6) ? (Math.abs(x + 1.4) < 0.15 ? [120, 90, 60] : [230, 210, 150]) : null,
    camera: (x, y, z) => { if (box3(x, y, z, 3.4, 2, 0, 3.2)) return y > 1.6 && Math.hypot(x, z - 1.6) < 1.2 ? [30, 30, 40] : (z > 2.8 && x > 1.6 ? E([255, 255, 220]) : [70, 74, 86]); return null; },
    masterkey: (x, y, z) => box3(x, y, z, 3.4, 2.2, 0, 0.7) ? (Math.abs(y + 1) < 0.4 ? [30, 30, 30] : (x < -1.6 && y > 0 ? E([255, 210, 70]) : [220, 70, 90])) : null,
    drink: (x, y, z) => Math.hypot(x, y) < 1.4 && z < 4.4 ? (z > 4 ? [190, 196, 200] : Math.abs(z - 2.2) < 0.7 ? [255, 255, 255] : [40, 200, 120]) : null,
    key: (x, y, z) => (z < 0.7 && ((Math.hypot(x + 2, y) < 1.3 && Math.hypot(x + 2, y) > 0.6) || (Math.abs(y) < 0.3 && x > -1 && x < 3) || (x > 2 && x < 2.6 && y > 0 && y < 1))) ? [255, 210, 70] : null,
    crowbar: (x, y, z) => (z < 1 && Math.abs(x + y) < 0.5 && Math.abs(x - y) < 7) || (z < 1 && x - y > 6 && x - y < 7.5 && Math.abs(x + y - 1) < 1.2) ? [190, 40, 40] : null,
    libcard: (x, y, z) => box3(x, y, z, 3.4, 2.2, 0, 0.6) ? (x < -1 && y < 0.6 ? [230, 190, 150] : Math.abs(y - 1.3) < 0.3 ? [60, 110, 70] : [240, 236, 220]) : null,
    overdue: (x, y, z) => box3(x, y, z, 3, 3.6, 0, 1.6) ? (Math.abs(x + 2.8) < 0.3 ? [240, 236, 220] : z > 1.2 ? [120, 60, 140] : [96, 46, 110]) : null,
    ledger: (x, y, z) => box3(x, y, z, 3.4, 4, 0, 1.8) ? (Math.abs(x) < 0.25 ? [200, 160, 70] : z > 1.4 ? [120, 40, 40] : [96, 30, 30]) : null,
    heartp: (x, y, z) => { const hx = Math.abs(x); return (z < 1.2 && x < 0.3 && (Math.hypot(hx - 1.2, y + 0.6) < 1.5 || (y > -0.6 && y < 2.6 && hx < 2.6 - (y + 0.6) * 0.95))) ? [240, 60, 80] : (z < 1.2 && x >= 0.3 && Math.hypot(x - 1.2, y + 0.6) < 1.5 ? [120, 40, 50] : null); },
    guide: (x, y, z) => box3(x, y, z, 3, 3.8, 0, 1.4) ? (z > 1.1 && Math.hypot(x, y) < 1.2 ? [80, 180, 80] : [40, 90, 60]) : null,
    badge: (x, y, z) => { const h = z - 3, w = 2.4 - Math.max(0, -h - 0.6) * 0.9; if (Math.abs(y) < 0.5 && h > -3 && h < 2.6 && Math.abs(x) < w) { const r = Math.hypot(x, h - 0.1); return r < 0.9 ? [190, 130, 30] : (Math.abs(x) > w - 0.45 || h > 2.15 ? [170, 120, 30] : E([252, 214, 96])); } return null; },
    decoder: (x, y, z) => { const r = Math.hypot(x, y); return z < 1 && r < 2.6 && r > 1.6 ? [240, 200, 60] : (z < 1.4 && r < 1.3 ? [200, 40, 40] : null); },
    heartc: (x, y, z) => { const hx = Math.abs(x); return (z < 1.2 && Math.hypot(hx - 1.2, y + 0.6) < 1.5 || (z < 1.2 && y > -0.6 && y < 2.6 - 0 && hx < 2.6 - (y + 0.6) * 0.95)) ? [240, 60, 80] : null; },
  };

  // ---------------------------------------------------------------- sprite caches
  let models = {}, baked = new Map(), LV = null;
  function sprite(key, make, a) { let s = baked.get(key); if (!s) { s = bakeStack(make(), a); baked.set(key, s); } return s; }
  const mod = (k, f) => models[k] || (models[k] = f());
  const fi = (a, n) => ((Math.round(a / (TAU / n)) % n) + n) % n;
  const HS = 1.22;
  function charSpr(shape, a, fr, n) {
    const N = n || 4, k = fi(a, N), B = BOX[shape] || BOX.civ;
    return sprite('c' + shape + (N === 4 ? '' : 'o' + N + '_') + k + '_' + fr, () => mod('c' + shape + fr, () => voxModel(scaled(SHAPE[shape](fr), HS), B[0] * HS, B[1] * HS, B[2] * HS)), k * TAU / N);
  }
  function propSpr(kind, d) {
    if (kind === 'car' || kind === 'copcar') { const col = kind === 'copcar' ? null : CAR_COLS[(d && d.col) || 0]; return sprite('car' + kind + ((d && d.col) || 0), () => voxModel(col ? carShape(col) : copShape, 9.4, 4.8, 6.6), -Math.PI / 2); }
    if (kind === 'van') return sprite('van', () => voxModel(vanShape, 12.4, 5.2, 7.6), -Math.PI / 2);
    const pr = kind === 'guardian' ? { w: 7.4, h: 7.4 } : D.props[kind] || { w: 4, h: 4 };
    const rr = PROP_R[kind];
    return sprite('p' + kind, () => voxModel(PROP[kind] || (() => null), rr ? rr[0] : pr.w / 2 + 1, rr ? rr[1] : (pr.h || 4) / 2 + 1, PROP_H[kind] || 6), -Math.PI / 2);
  }
  function copShape(x, y, z) { const c = carShape(Math.abs(x) < 3.2 ? [236, 236, 240] : [20, 22, 30])(x, y, z); if (c) return c; if (z >= 5.2 && z < 5.9 && Math.abs(x) < 0.6 && Math.abs(y) < 2.6) return y < 0 ? E([255, 60, 60]) : E([70, 120, 255]); return null; }
  function iconSpr(it) { return sprite('i' + it, () => voxModel(ICON[it] || ICON.key, 4.4, 4.4, 5), -Math.PI / 2 - 0.5); }
  function chestFn(big, open) {
    return (x, y, z) => {
      const hx = big ? 4.6 : 3.2, hy = big ? 3.6 : 2.6, hz = big ? 4.4 : 3.4;
      if (!box3(x, y, z, hx, hy, 0, open ? hz * 0.62 : hz)) { if (open && box3(x, y + hy - 0.3, z, hx, 0.3, hz * 0.62, hz * 1.5)) return big ? [176, 120, 40] : [130, 86, 46]; return null; }
      if (open && z > hz * 0.5 && Math.abs(x) < hx - 0.5 && Math.abs(y) < hy - 0.5) return [40, 26, 18];
      if (Math.abs(Math.abs(x) - hx * 0.55) < 0.35 || z < 0.4 || Math.abs(z - hz * 0.62) < 0.25) return big ? [255, 214, 70] : [170, 170, 180];
      if (!open && y > hy - 0.4 && Math.abs(x) < 0.5 && Math.abs(z - hz * 0.55) < 0.6) return [255, 214, 70];
      return big ? [120, 60, 120] : [150, 100, 54];
    };
  }
  // a keycard on the floor, where whoever carried it went down
  function cardFn() { return (x, y, z) => { if (z > 0.8 || Math.abs(x) > 2.2 || Math.abs(y) > 1.5) return null; if (y < -0.7) return [70, 140, 230]; if (Math.abs(x + 1.1) < 0.6 && Math.abs(y - 0.25) < 0.55) return [200, 170, 140]; return [236, 238, 242]; }; }
  function cardSpr() { return sprite('keycard', () => voxModel(cardFn(), 3, 2.4, 1.6), -Math.PI / 2 - 0.4); }
  function chestSpr(big, open) { return sprite('chest' + big + open, () => voxModel(chestFn(big, open), big ? 5.4 : 4, big ? 4.4 : 3.4, big ? 6.8 : 5), -Math.PI / 2); }
  function doorFn(kind, tw, th, hz) {
    const hw = tw * T / 2, hh = th * T / 2;
    return (x, y, z) => {
        if (Math.abs(x) > hw || Math.abs(y) > hh || z > hz) return null;
        const along = tw > th ? x : y, edge = Math.abs(along) > (tw > th ? hw : hh) - 0.6;
        switch (kind) {
          case 'lock': return edge ? [90, 60, 36] : (Math.abs(along) < 0.6 && Math.abs(z - hz * 0.45) < 1 ? [255, 214, 70] : (Math.floor(z * 0.8) % 3 === 0 ? [120, 80, 46] : [150, 104, 60]));
          case 'biglock': return edge || z > hz - 0.8 ? [70, 74, 86] : (Math.abs(along) < 1 && Math.abs(z - hz * 0.5) < 1.2 ? E([255, 60, 60]) : (Math.floor((along + 20) * 0.7) % 2 ? [120, 126, 140] : [104, 110, 124]));
          case 'shutter': return Math.floor(z * 1.4) % 2 ? [140, 146, 156] : [112, 118, 130];
          case 'secure':                                                     // a security door: steel, hazard stripes, a red lamp over it
            if (edge || z > hz - 0.6) return [62, 66, 78];
            if (z > hz - 1.7 && Math.abs(along) < 2.2) return E([255, 46, 46]);
            if (z < hz * 0.2) return ((Math.floor((along + 40 + z) * 0.9) % 2) ? [36, 34, 30] : [230, 180, 40]);
            if (Math.abs(along) < 0.25) return [50, 54, 62];
            return Math.floor(z * 0.7) % 3 === 0 ? [104, 110, 122] : [120, 126, 138];
          case 'cardlock': {                                                 // a steel door with a card reader beside the handle
            if (edge || z > hz - 0.6) return [70, 74, 86];
            const rx = Math.abs(along - (tw > th ? hw : hh) * 0.5);
            if (rx < 0.8 && Math.abs(z - hz * 0.5) < 1.1) return Math.abs(z - hz * 0.5 - 0.6) < 0.3 ? E([255, 60, 60]) : [28, 30, 36];
            return Math.floor(z * 0.8) % 4 === 0 ? [92, 98, 110] : [112, 118, 130];
          }
          case 'onair': return edge ? [60, 60, 66] : (z > hz * 0.7 && Math.abs(along) < 3 ? E([255, 50, 60]) : [90, 30, 36]);
          case 'gate': return (Math.abs((along + 40) % 2.2 - 1.1) < 0.25 || z < 0.4 || Math.abs(z - hz * 0.55) < 0.3 || z > hz - 0.5) ? [150, 156, 166] : null;
          case 'gate2': return (Math.abs((along + 40) % 1.6 - 0.8) < 0.22 || z < 0.4 || z > hz - 0.5) ? [90, 96, 110] : null;
        }
        return [100, 100, 100];
      };
  }
  function doorSpr(kind, tw, th) { return sprite('door' + kind + tw + th, () => voxModel(doorFn(kind, tw, th, LV.wallH), tw * T / 2 + 1, th * T / 2 + 1, LV.wallH), -Math.PI / 2); }
  function rebuild() { models = {}; baked = new Map(); LV = null; lightCache = {}; }
  // dress the hero (from the save's look): only the hero's sprites are baked again
  R.LOOK = WEAR;
  R.setHeroLook = function (lk) {
    const n = { top: (lk && lk.top) | 0, legs: (lk && lk.legs) | 0, hair: (lk && lk.hair) | 0 };
    if (n.top === HL.top && n.legs === HL.legs && n.hair === HL.hair) return;
    HL = n; HSIG = '#' + n.top + '.' + n.legs + '.' + n.hair;
    for (const k of Object.keys(models)) if (k.startsWith('chero')) delete models[k];
    for (const k of [...baked.keys()]) if (k.startsWith('chero')) baked.delete(k);
  };
  R.charSprite = (shape, a, fr) => charSpr(shape, a == null ? Math.PI / 2 : a, fr || 0);
  R.propSprite = kind => propSpr(kind);

  // ---------------------------------------------------------------- floors
  const WALLS = { '#': 1, B: 1, F: 1, h: 1, D: 1, T: 1 };
  const isWall = (g, tx, ty) => tx < 0 || ty < 0 || tx >= g.w || ty >= g.h ? true : !!WALLS[g.grid[ty * g.w + tx]];
  const walk = (g, tx, ty) => !(tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) && !WALLS[g.grid[ty * g.w + tx]] && g.grid[ty * g.w + tx] !== '~';
  const STATION_CONCRETE = { dock: 1, archive: 1, stairs: 1, tunnel: 1, gen: 1, ante: 1, hall: 1, cell: 1 };
  // ---- other floors of the city
  // rooftops: the same roofs you see from the street (same building, same colours), walkable
  const rfacAt = (M, tx, ty) => { for (const f of M.roofFacades || []) if (tx >= f.x0 && tx <= f.x1 && ty <= f.y1 && ty >= f.y1 - 12) return f; return null; };
  const FLATROOF = { library: 1, museum: 1, hall: 1, mall: 1, shop: 1, books: 1, lodge: 1 };
  function roofFloor(g, ch, wx, wy, bx, by, n) {
    const M = g.mc.M, tx = Math.floor(wx / T), ty = Math.floor(wy / T), f = rfacAt(M, tx, ty), fx = wx - tx * T, fy = wy - ty * T;
    let c;
    if (f && (ch === 'R' || FLATROOF[f.style])) c = roofCol(f, wx, wy, n, bx, 0);
    else { const base = f ? mixc([92, 88, 88], f.col, 0.2) : [86, 84, 86]; c = tint(base, 0.88 + n * 0.18); const h = hash2(bx, by, 41); if (h < 0.05) c = tint(c, 1.22); else if (h > 0.96) c = tint(c, 0.8); }
    if (ch === 'R') c = tint(c, 0.82);
    const V = (x2, y2) => x2 < 0 || y2 < 0 || x2 >= g.w || y2 >= g.h || g.grid[y2 * g.w + x2] === 'v';
    const e = Math.min(V(tx - 1, ty) ? fx : 9, V(tx + 1, ty) ? T - fx : 9, V(tx, ty - 1) ? fy : 9, V(tx, ty + 1) ? T - fy : 9);
    if (e < 0.55) return OUT(c);
    if (e < 1.5) return tint(mixc(c, [156, 150, 140], 0.55), e < 0.9 ? 1.18 : 0.96);       // a parapet lip
    if (fx < 0.5 && tx > 0) { const f2 = rfacAt(M, tx - 1, ty); if (f2 !== f && 'rR'.includes(g.grid[ty * g.w + tx - 1])) return tint(c, 0.62); }   // the seam between two buildings
    return c;
  }
  // thin air: the face of the building dropping away under your feet, then the street, far below
  function dropCol(g, wx, wy, bx, by, n) {
    const M = g.mc.M, tx = Math.floor(wx / T), ty = Math.floor(wy / T), fx = wx - tx * T, fy = wy - ty * T;
    for (let k = 1; k <= 3 && ty - k >= 0; k++) {
      const c2 = g.grid[(ty - k) * g.w + tx]; if (c2 === 'v') continue;
      const depth = wy - (ty - k + 1) * T;
      if (c2 === 'r' || c2 === 'R' || c2 === 'z') {
        const FH = 2.6 * T;
        if (depth < FH) {
          const f = rfacAt(M, tx, ty - k), hF = Math.round(16 * S * ZK), j = Math.floor(depth * S);
          let c = f ? facadeCol(g, f, tx, f.y1, ((bx % TP) + TP) % TP, j, hF, bx) : tint([74, 66, 64], 0.9 + n * 0.1);
          if (j === 0) c = OUT(c);
          return mixc(c, [8, 10, 22], Math.min(0.8, 0.15 + depth / FH * 0.7));
        }
      } else if ((c2 === 'b' || c2 === 'm') && depth < 2.2) return [10, 10, 16];       // a bridge's shadow
      break;
    }
    const B = M.below ? Gm().compiled(M.below) : null, ch = B && tx < B.w && ty < B.h ? B.grid[ty * B.w + tx] : ':';
    let c;
    switch (ch) {
      case '=': c = [28, 30, 38]; if (((wx % 9) + 9) % 9 < 4.4 && Math.abs(fy - 4) < 0.5 && ty === 11) c = [80, 78, 66]; break;
      case ',': case 'T': case 'h': c = mixc([22, 36, 26], [32, 50, 32], n); break;
      case '~': c = mixc([12, 24, 34], [18, 34, 46], n); break;
      case 'o': c = [44, 42, 46]; break;
      case 'P': c = [60, 56, 54]; break;
      case 'd': case 'y': c = [52, 46, 38]; break;
      case 'b': c = [58, 44, 32]; break;
      case 'p': case 'F': c = [32, 34, 40]; break;
      default: c = ((fx < 0.4) || (fy < 0.4)) ? [38, 38, 42] : [48, 48, 52];
    }
    const night = Gm().isNight(g), lt = hash2(tx, ty, 23);
    c = tint(c, (night ? 1.05 : 1.9) + n * 0.3);
    if (lt < 0.09 && Math.hypot(fx - 4, fy - 4) < 0.7) return night ? [255, 210, 130] : tint(c, 1.5);   // streetlamps, far below
    if (night && lt > 0.985 && Math.abs(fx - 2) < 1.4 && Math.abs(fy - 5) < 0.4) return [230, 60, 50];  // a tail light
    return mixc(c, [6, 8, 20], 0.4);
  }
  // the old metro's railway: ballast, sleepers, two steel rails
  function railCol(g, wx, wy, bx, by, n, dz) {
    let c = tint(n > 0.55 ? [76, 72, 68] : [64, 61, 59], 0.94 + dz * 0.25); if (hash2(bx, by, 7) < 0.07) c = [96, 92, 86];
    for (const ry of g.mc.M.rails || []) {
      const d = Math.abs(wy - ry); if (d > 7.4) continue;
      if (d < 6.6 && (((wx % 3.4) + 3.4) % 3.4) < 1.3) c = tint([84, 60, 42], 0.9 + n * 0.2);
      if (Math.abs(d - 4) < 0.6) c = wy - ry < 0 === (d < 4) ? [196, 196, 204] : [112, 112, 122];
    }
    return c;
  }
  // sewers, the metro and the Hollow: their own floors
  function underFloor(g, th, ch, wx, wy, bx, by, n, dz, fx, fy) {
    if (th === 'sewer' && ch === 'n') {                       // wet brick walkways
      const ri = Math.floor(wy / 2), off = (ri & 1) * 2.2, bxx = ((wx + off) % 4.4 + 4.4) % 4.4, byy = wy - ri * 2;
      let c = hash2(Math.floor((wx + off) / 4.4), ri, 9) > 0.5 ? [92, 80, 66] : [84, 74, 62];
      if (bxx < 0.35 || byy < 0.3) c = [46, 42, 38]; else if (byy < 0.65) c = tint(c, 1.12);
      if (rnoise(wx / 7, wy / 7, 81) > 0.66) c = mixc(c, [60, 74, 52], 0.35);         // slime
      return tint(c, 0.92 + dz * 0.15);
    }
    if (th === 'metro' && ch === 't') {                       // platform tiles, a yellow safety line at the edge
      const below = Math.floor(wy / T) + 1, up = Math.floor(wy / T) - 1, tx = Math.floor(wx / T), Q = y2 => y2 >= 0 && y2 < g.h && 'qn'.includes(g.grid[y2 * g.w + tx]);
      if ((Q(below) && fy > T - 1.6 && fy < T - 0.7) || (Q(up) && fy < 1.6 && fy > 0.7)) return [214, 176, 52];
      const c = ((Math.floor(wx / 2.6) + Math.floor(wy / 2.6)) & 1) ? [176, 168, 148] : [166, 158, 140];
      if ((((wx % 2.6) + 2.6) % 2.6) < 0.3 || (((wy % 2.6) + 2.6) % 2.6) < 0.3) return tint(c, 0.74);
      return tint(c, 0.96 + n * 0.08);
    }
    if (th === 'metro' && ch === 'n') { const c = n > 0.6 ? [86, 86, 92] : [76, 76, 82]; return ((wx % 6) + 6) % 6 < 0.4 ? tint(c, 0.7) : c; }
    if (th === 'hollow') {
      if (ch === ',') { let c = mixc(grassCol(g, n, bx, by, wx, wy), [44, 78, 110], 0.5); if (hash2(bx, by, 61) < 0.008) c = [150, 255, 226]; return c; }
      if (ch === 'd') { let c = n > 0.6 ? [96, 80, 100] : n < 0.36 ? [76, 64, 84] : [86, 72, 92]; return pebble(bx, by, c, 13) || c; }
      if (ch === 'y') { const c = n > 0.55 ? [164, 156, 182] : [150, 142, 170]; return hash2(bx, by, 19) < 0.012 ? [230, 220, 255] : c; }
    }
    return null;
  }
  function floorCol(g, ch, wx, wy, bx, by) {
    const dz = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 - 0.47, n = rnoise(wx / 6, wy / 6, 3) * 0.6 + rnoise(wx / 2, wy / 2, 4) * 0.4 + dz * 0.2;
    const fx = ((wx % T) + T) % T, fy = ((wy % T) + T) % T, th = g.mc.M.theme;
    if (ch === 'r' || ch === 'R') return roofFloor(g, ch, wx, wy, bx, by, n);
    if (ch === 'v') return dropCol(g, wx, wy, bx, by, n);
    if (ch === 'q') return railCol(g, wx, wy, bx, by, n, dz);
    if (th === 'sewer' || th === 'metro' || th === 'hollow') { const c0 = underFloor(g, th, ch, wx, wy, bx, by, n, dz, fx, fy); if (c0) return c0; }
    switch (ch) {
      case ':': { const c = n > 0.62 ? [156, 152, 144] : n < 0.38 ? [138, 134, 128] : [148, 144, 137]; if (fx < 0.35 || fy < 0.35) return tint(c, 0.78); if (fx < 0.9 || fy < 0.9) return tint(c, 1.06); return c; }
      case '=': { const c = n > 0.6 ? [62, 64, 74] : n < 0.35 ? [50, 52, 62] : [56, 58, 68]; if (hash2(bx, by, 11) < 0.02) return [84, 86, 96]; if (vnoise(wx / 10, wy / 10, 35) > 0.72) return tint(c, 0.82); return c; }
      case ',': return grassCol(g, n, bx, by, wx, wy);
      case 'd': { const e = edgeTo(g, wx, wy, ','); let c = n > 0.6 ? [148, 126, 98] : n < 0.36 ? [126, 106, 82] : [138, 116, 90]; if (vnoise(wx / 7, wy / 7, 34) > 0.7) c = tint(c, 0.85); if (e) c = tint(c, 0.84);
        if (Math.abs(rnoise(wx / 6, wy / 22, 45) - 0.5) < 0.016) c = tint(c, 0.9);                // faint ruts, wandering along the path
        const gt = hash2(bx, by, 44); if (gt < 0.0035) return [72, 98, 56]; if (gt > 0.965) c = tint(c, 0.93);   // a tuft of grass; grain
        return pebble(bx, by, c, 13) || c; }
      case 'b': { const k = Math.floor(wy / 2.6), f = wy - k * 2.6; if (f < 0.45) return [70, 48, 30]; if (fx < 0.8 || fx > T - 0.8) return [96, 66, 40]; return tint([152, 108, 66], 0.92 + hash2(k, 5, 6) * 0.16 + dz * 0.1); }
      case 'p': { const c = n > 0.6 ? [70, 72, 80] : [60, 62, 70]; const sx = ((wx % 20) + 20) % 20; if (sx < 0.7 && fy > 1.2) return [220, 220, 210]; return c; }
      case 'w': { const dk2 = th === 'dana' || th === 'under', k = Math.floor(wy / 2.4), f = wy - k * 2.4, off = (k % 2) * 7; if (f < 0.35 || ((wx + off) % 14) < 0.35) return dk2 ? [70, 50, 34] : [96, 64, 40]; return tint(dk2 ? [130, 96, 66] : th === 'temple' ? [176, 132, 86] : [164, 116, 74], 0.92 + hash2(k, Math.floor((wx + off) / 14), 3) * 0.14 + dz * 0.08); }
      case 'c': { if (th === 'office') { const c = ((Math.floor(wx / 4) + Math.floor(wy / 4)) & 1) ? [82, 90, 106] : [76, 84, 100]; return tint(c, 0.96 + n * 0.08); } if (th === 'station') return n > 0.55 ? [84, 96, 116] : [76, 88, 108]; if (th === 'library') return n > 0.55 ? [60, 104, 76] : [52, 92, 66]; return n > 0.55 ? [118, 52, 60] : [104, 44, 52]; }
      case 'k': return ((Math.floor(wx / 3) + Math.floor(wy / 3)) & 1) ? [222, 222, 214] : [52, 54, 64];
      case 't': { const c = th === 'shop' ? [226, 230, 232] : th === 'museum' ? [222, 216, 204] : th === 'temple' ? [200, 190, 170] : (roomTheme(g, wx, wy) === 'control' ? [96, 104, 116] : [214, 204, 186]); if (fx < 0.35 || fy < 0.35) return tint(c, 0.82); return tint(c, 0.97 + n * 0.06); }
      case 'n': { if (th === 'country') { let c = n > 0.62 ? [132, 128, 120] : n < 0.36 ? [104, 102, 98] : [118, 114, 108]; const cr = Math.abs(rnoise(wx / 7, wy / 7, 81) - 0.5); if (cr < 0.016) return [62, 60, 60]; if (cr < 0.04) c = tint(c, 0.86); if (rnoise(wx / 5 + 9, wy / 5, 82) > 0.78) c = mixc(c, [92, 110, 70], 0.5); return pebble(bx, by, c, 83) || c; }
        let c = n > 0.62 ? [134, 136, 138] : n < 0.36 ? [114, 116, 120] : [124, 126, 130]; if (th === 'under') c = tint(c, 0.72); if (vnoise(wx / 9, wy / 9, 15) > 0.7) c = tint(c, 0.86); return c; }
      case 's': { const c = n > 0.6 ? [44, 44, 52] : [38, 38, 46]; const h4 = hash2(Math.floor(wx / T), Math.floor(wy / T), 4); if (h4 < 0.07 && Math.abs(fx - 4) < 0.35 && Math.abs(fy - 4) < 1.6) return [230, 200, 60]; if (h4 > 0.93 && Math.abs(fy - 4) < 0.35 && Math.abs(fx - 4) < 1.6) return [230, 200, 60]; return c; }
      case 'm': { const gx = ((wx % 2.6) + 2.6) % 2.6, gy = ((wy % 2.6) + 2.6) % 2.6; if (gx < 0.5 || gy < 0.5) return [70, 74, 84]; return n > 0.5 ? [40, 42, 50] : [34, 36, 44]; }
      case 'z': { const f = ((wy % 2.4) + 2.4) % 2.4; return f < 0.5 ? [80, 82, 88] : tint([140, 142, 148], 1 - f * 0.08); }
      case 'P': { const c = ((Math.floor(wx / 4) + Math.floor(wy / 4)) & 1) ? [196, 186, 168] : [182, 172, 156]; if ((((wx % 4) + 4) % 4) < 0.3 || (((wy % 4) + 4) % 4) < 0.3) return tint(c, 0.8); return tint(c, 0.96 + n * 0.08); }
      case 'o': {   // rounded cobbles: lit on top, shaded underneath, dark gaps
        const ri = Math.floor(wy / 2.2), cxo = (ri % 2) * 1.2, ci = Math.floor((wx + cxo) / 2.4), fxx = ((wx + cxo) % 2.4 + 2.4) % 2.4, fyy = ((wy % 2.2) + 2.2) % 2.2;
        const hh = hash2(ci, ri, 17), base = hh > 0.75 ? [128, 122, 114] : hh > 0.5 ? [116, 112, 108] : hh > 0.25 ? [108, 114, 120] : [98, 96, 94];
        const ex = Math.abs(fxx - 1.2) / 1.05, ey = Math.abs(fyy - 1.1) / 0.95; if (ex * ex + ey * ey > 1.05 || fxx < 0.2 || fyy < 0.18) return hh > 0.85 ? [60, 76, 52] : [56, 54, 60];
        if (fyy < 0.62 && fxx > 0.5 && fxx < 1.9) return tint(base, 1.16); if (fyy > 1.62) return tint(base, 0.78); return base;
      }
      case 'y': { const e = edgeTo(g, wx, wy, ','); let c = n > 0.6 ? [186, 176, 146] : n < 0.35 ? [168, 158, 130] : [178, 168, 138]; if (e) c = tint(c, 0.88); if (edgeTo(g, wx, wy, '~')) c = tint(c, 0.8); else if (Math.sin(wy * 1.1 + rnoise(wx / 7, wy / 7, 71) * 5) > 0.94) c = tint(c, 1.07); const h1 = hash2(bx, by, 19); if (h1 < 0.003) return [120, 110, 100]; if (h1 > 0.995) return [214, 210, 200]; return c; }
      case 'X': case 'K': {                                       // Coldblood Tower's top floors: black stone, and (K) red symbols painted on it
        const gx = Math.floor(wx / T), gy = Math.floor(wy / T), dk = ((gx + gy) & 1) ? [34, 26, 32] : [27, 21, 27];
        let c = (fx < 0.3 || fy < 0.3) ? [16, 12, 16] : tint(dk, 0.94 + n * 0.12);
        if (vnoise(wx / 6, wy / 6, 93) > 0.78) c = tint(c, 1.18);
        if (ch === 'K') {
          const kind = Math.floor(hash2(gx, gy, 97) * 5), dx = fx - 4, dy = fy - 4, r = Math.hypot(dx, dy); let on;
          if (kind === 0) on = Math.abs(r - 2.7) < 0.5 || r < 0.7;
          else if (kind === 1) on = Math.abs(Math.hypot(dx / 1.6, dy) - 1.9) < 0.42 || r < 0.8;
          else if (kind === 2) on = (Math.abs(dx) < 0.4 && Math.abs(dy) < 3) || (Math.abs(dy) < 0.4 && Math.abs(dx) < 3) || Math.abs(r - 3.1) < 0.35;
          else if (kind === 3) on = (Math.abs(dy - Math.abs(dx) * 1.3 + 1.5) < 0.45 && Math.abs(dx) < 2.6) || (Math.abs(dy - 2) < 0.4 && Math.abs(dx) < 2.6);
          else on = (Math.abs(r - 2.6) < 0.55 && dx < 0.8) || (Math.abs(r - 1.2) < 0.4 && dx > 0);
          if (on) return hash2(Math.floor(wx * 2), Math.floor(wy * 2), 95) > 0.85 ? [84, 8, 12] : [128, 14, 20];
          if (hash2(Math.floor(wx * 1.5), Math.floor(wy * 1.5), 91) > 0.95) return [100, 10, 14];
        }
        return c;
      }
      case 'I': { if (th === 'ice') { const c = n > 0.6 ? [206, 228, 244] : n < 0.35 ? [176, 206, 230] : [192, 218, 238]; if (vnoise(wx / 8, wy / 8, 73) > 0.7) return [226, 240, 252]; return c; } const dr = rnoise(wx / 9, wy / 5, 74) + dz * 0.2; let c = dr > 0.62 ? [244, 248, 252] : dr < 0.36 ? [204, 216, 236] : [226, 234, 246]; if (Math.abs(rnoise(wx / 11, wy / 6, 75) - 0.5) < 0.012) c = [212, 222, 240]; if (hash2(bx, by, 23) < 0.006) return [255, 255, 255]; return c; }
      case 'C': {                                             // a field of corn: furrows, and rows of plants with leaves fanning out and a tassel on top
        const rp = 3.0, k = Math.floor(wy / rp), f = (wy - k * rp) / rp, ox = wx + (k & 1) * 1.1, ck = Math.floor(ox / 2.2), fk = (ox - ck * 2.2) / 2.2, hh = hash2(ck, k, 29);
        const soil = n > 0.55 ? [104, 82, 54] : [92, 72, 48];
        if (f > 0.84) return tint(soil, 0.7);
        if (hh < 0.92) { const dxp = Math.abs(fk - 0.5), top = 0.1 + hh * 0.18;
          if (f > top && dxp < 0.44 * (0.3 + (f - top) / (0.84 - top) * 0.8)) { if (f < top + 0.16 && dxp < 0.13) return [206, 178, 90]; return dxp < 0.09 ? [66, 100, 48] : hash2(Math.floor(wx * 2), Math.floor(wy * 2), 30) > 0.5 ? [100, 136, 64] : [80, 116, 54]; }
          if (f > 0.7 && dxp < 0.5) return tint(soil, 0.82); }
        return soil; }
      case 'M': { const v = n + vnoise(wx / 5, wy / 5, 71) * 0.3; if (rnoise(wx / 4, wy / 4, 77) > 0.8) return (bx + by) % 5 === 0 ? [70, 96, 96] : n > 0.5 ? [34, 54, 56] : [28, 44, 48]; const rd = hash2(bx, by >> 1, 76); if (rd < 0.014) return [136, 140, 72]; if (rd > 0.992) return [150, 122, 72]; if (hash2(bx, by, 31) < 0.01) return [90, 110, 70]; return v > 0.72 ? [72, 86, 60] : v > 0.45 ? [60, 72, 52] : [50, 58, 44]; }
      case 'T': return [34, 56, 36];
      case 'G': { const v = n + vnoise(wx / 4, wy / 4, 61) * 0.3; return v > 0.7 ? [132, 150, 80] : v > 0.45 ? [110, 128, 66] : [92, 108, 56]; }
      case '%': { const c = n > 0.6 ? [96, 80, 120] : [84, 70, 108]; return c; }
      case 'D': return [40, 34, 30];
      case 'F': case 'h': return th === 'station' ? [124, 126, 130] : grassCol(g, n, bx, by, wx, wy);
      default: return [90, 90, 90];
    }
  }
  function roomTheme(g, wx, wy) { const r = Gm().roomAt(g, wx, wy); return r; }
  // natural ground is sampled through a small domain warp, so shores and path edges wander and corners round off
  // (only between natural kinds: a quay, a road or a wall keeps its straight edge)
  const NAT = { ',': 1, d: 1, y: 1, '~': 1 };
  function natAt(g, wx, wy, ch) {
    const tx0 = Math.floor(wx / T), ty0 = Math.floor(wy / T);       // deep inside one kind of ground: nothing to warp
    let mixed = false;
    for (let yy = -1; yy <= 1 && !mixed; yy++) for (let xx = -1; xx <= 1; xx++) { const X2 = tx0 + xx, Y2 = ty0 + yy; if (X2 < 0 || Y2 < 0 || X2 >= g.w || Y2 >= g.h) continue; const c3 = g.grid[Y2 * g.w + X2]; if (c3 !== ch && NAT[c3]) { mixed = true; break; } }
    if (!mixed) return ch;
    const a = T * 0.38, b = T * 0.08;
    const jx = (rnoise(wx / 9, wy / 9, 41) - 0.5) * 2 * a + (rnoise(wx / 3, wy / 3, 43) - 0.5) * 2 * b;
    const jy = (rnoise(wx / 9 + 17, wy / 9 + 9, 42) - 0.5) * 2 * a + (rnoise(wx / 3 + 5, wy / 3 + 3, 44) - 0.5) * 2 * b;
    const tx = Math.floor((wx + jx) / T), ty = Math.floor((wy + jy) / T);
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return ch;
    const c2 = g.grid[ty * g.w + tx]; return NAT[c2] ? c2 : ch;
  }
  // deep, murky water: dithered depth, and short curved wavelets instead of stripes
  function waterCol(wx, wy, bx, by) {
    const dz = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 - 0.5;
    const n = rnoise(wx / 8, wy / 8, 21) * 0.65 + rnoise(wx / 2.8, wy / 2.8, 25) * 0.35 + dz * 0.26;
    const rv = (wy + Math.sin(wx * 0.42 + rnoise(wx / 9, wy / 9, 24) * 5) * 1.1) / 3.6, f = rv - Math.floor(rv);
    if (f < 0.13 && rnoise(wx / 3.4, wy / 1.7, 23) > 0.66) return [44, 74, 86];
    return n > 0.62 ? [30, 62, 76] : n > 0.4 ? [24, 52, 66] : [20, 44, 58];
  }
  // grass: three greens, little V-shaped tufts with a sunlit tip, and now and then a flower
  function grassCol(g, n, bx, by, wx, wy) {
    const dz = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 - 0.5;
    const v = rnoise(wx / 10, wy / 10, 3) * 0.5 + rnoise(wx / 3.5, wy / 3.5, 4) * 0.34 + rnoise(wx / 26, wy / 26, 36) * 0.16 + dz * 0.3;     // dithered, so patches blend
    let c = v < 0.34 ? [56, 92, 50] : v < 0.5 ? [66, 104, 56] : v < 0.66 ? [78, 116, 62] : [92, 128, 68];   // (a living green)
    const dry = rnoise(wx / 15, wy / 15, 33) + dz * 0.12; if (dry > 0.64) c = mixc(c, [96, 92, 62], Math.min(0.75, (dry - 0.64) * 3.2));
    else if (rnoise(wx / 12 + 40, wy / 12 + 7, 37) + dz * 0.1 > 0.7) { c = mixc(c, [40, 78, 58], 0.6); if (hash2(bx >> 1, by >> 1, 38) > 0.84) c = tint(c, 1.24); }   // clover: darker, bluer, with tiny round leaves
    const t = blade(bx, by);
    if (t === 1) return tint(c, 0.64); if (t === 2) return tint(c, 1.22); if (t === 5) return tint(c, 0.82);
    if (t === 3) { const fk = hash2(Math.floor(bx / 9), Math.floor(by / 9), 39); return fk < 0.4 ? [158, 154, 144] : fk < 0.7 ? [172, 158, 96] : [130, 114, 152]; }   // white, straw-yellow or dusty violet petals
    if (t === 4) return [136, 118, 70];
    const st = hash2(bx, by, 40); if (st < 0.0012) return [122, 120, 114]; if (st > 0.9986) return tint(c, 0.58);
    return c;
  }
  // grass blades: little shapes grown from scattered (hashed) roots, so nothing lines up on a grid.
  // [dx, dy, kind]: 1 dark blade, 2 lit tip, 3 pale petal, 4 flower heart
  const BLADES = [
    [[0, 0, 1], [0, 1, 1], [0, -1, 2]],                                                   // a single blade
    [[0, 0, 1], [2, 0, 1], [1, 1, 1], [0, -1, 2], [2, -1, 2]],                            // a V tuft
    [[0, 0, 1], [1, 1, 1], [2, 0, 1], [3, 1, 1], [4, 0, 1], [0, -1, 2], [4, -1, 2]],     // a clump
    [[0, 0, 4], [-1, 0, 3], [1, 0, 3], [0, -1, 3], [0, 1, 3], [0, 2, 1]],                // a pale flower (rare)
    [[0, 0, 1], [0, -1, 1], [0, -2, 2], [1, 0, 5], [-1, 1, 5]],                          // a tall blade with a little shade at its foot
  ];
  function blade(bx, by) {
    for (let s = 0; s < BLADES.length; s++) for (const [dx, dy, k] of BLADES[s]) {
      const h = hash2(bx - dx, by - dy, 8);
      if (h < 0.03 && (h < 0.0012 ? 3 : h < 0.008 ? 0 : h < 0.015 ? 1 : h < 0.022 ? 2 : 4) === s) return k;
    }
    return 0;
  }
  // a pebble: a light top and a dark underside
  function pebble(bx, by, c, s) {
    const cx = Math.floor(bx / 7), cy = Math.floor(by / 7), hh = hash2(cx, cy, s); if (hh > 0.2) return null;
    const lx = bx - cx * 7 - 2 - ((hash2(cx, cy, s + 1) * 3) | 0), ly = by - cy * 7 - 2 - ((hash2(cx, cy, s + 2) * 3) | 0);
    if (ly === 0 && (lx === 0 || lx === 1)) return [176, 168, 152]; if (ly === 1 && (lx === 0 || lx === 1)) return tint(c, 0.66);
    return null;
  }
  // is this point within reach of a tile of another kind (a soft darker border where a path meets grass)
  let CM = null;                                                       // the ground mask of the chunk being baked
  function edgeTo(g, wx, wy, ch) {
    if (CM) { const bx = Math.floor(wx * S), by = Math.floor(wy * S), code = ch.charCodeAt(0); return CM(bx + 2, by) === code || CM(bx - 2, by) === code || CM(bx, by + 2) === code || CM(bx, by - 2) === code; }
    const tx = Math.floor(wx / T), ty = Math.floor(wy / T), fx = wx - tx * T, fy = wy - ty * T, at = (a, b) => a >= 0 && b >= 0 && a < g.w && b < g.h && g.grid[b * g.w + a] === ch;
    return (fx < 0.8 && at(tx - 1, ty)) || (fx > T - 0.8 && at(tx + 1, ty)) || (fy < 0.8 && at(tx, ty - 1)) || (fy > T - 0.8 && at(tx, ty + 1));
  }
  // ---- the map is baked in 16x16-tile chunks, on demand, as you walk (the overworld is 128x96 tiles)
  const CH = 16;
  function mapLV(g) {
    const M = g.mc.M, forest = g.grid.includes('T');
    let zmax = Math.max(M.wallH || 10, 6, forest ? 14 : 0); const E = g.mc.elev;
    if (E && E.any) for (let ty = 0; ty < g.h; ty++) for (let tx = 0; tx < g.w; tx++) { const i = ty * g.w + tx; zmax = Math.max(zmax, WALLS[g.grid[i]] ? wallHeight(g, tx, ty) : E.zb[i], E.zhi[i] === E.zhi[i] ? E.zhi[i] : 0); }
    for (const R of (E && E.ramps) || []) zmax = Math.max(zmax, R.z0, R.z1);
    LV = { g, mapId: g.mapId, S, night: Gm().isNight(g), wallH: M.wallH || 10, hmax: Math.round(zmax * S * ZK), chunks: new Map(), lights: [], windows: [],
      mapLights: M.objs.filter(d => d.k === 'light'), stage: Gm().stage(g) };
    collectLights(g);
  }
  function getChunk(cx, cy, force) {
    const k = cx + ',' + cy; let c = LV.chunks.get(k);
    if (c) { c.used = frame; return c; }
    if (!force && LV.baked >= 1) return null;                  // spread the work: one new chunk per frame
    LV.baked++; c = bakeChunk(LV.g, cx, cy); c.used = frame; LV.chunks.set(k, c);
    if (LV.chunks.size > 28) { let old = null; for (const v of LV.chunks.values()) if (!old || v.used < old.used) old = v; LV.chunks.delete(old.cx + ',' + old.cy); }
    return c;
  }
  function bakeChunk(g, cx, cy) { const it = bakeChunkSteps(g, cx, cy); let r; while (!(r = it.next()).done); return r.value; }
  function* bakeChunkSteps(g, cx, cy) {
    const tx0 = cx * CH, ty0 = cy * CH, tx1 = Math.min(g.w, tx0 + CH), ty1 = Math.min(g.h, ty0 + CH), pw = (tx1 - tx0) * TP, ph = (ty1 - ty0) * TP, ox = tx0 * TP, oy = ty0 * TP;
    const [fc, fx] = mk(pw, ph), img = fx.createImageData(pw, ph), d = img.data;
    const CR = Math.round(5 * S * ZK), M = CR + 7, MW = pw + 2 * M, MH = ph + 2 * M, mask = new Uint8Array(MW * MH);
    for (let my = 0; my < MH; my++) {
      const by = oy - M + my, ty = Math.floor(by / TP), wy = (by + 0.5) / S;
      for (let mx = 0; mx < MW; mx++) {
        const bx = ox - M + mx, tx = Math.floor(bx / TP);
        let ch = (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) ? '#' : g.grid[ty * g.w + tx];
        if (NAT[ch]) ch = natAt(g, (bx + 0.5) / S, wy, ch);
        mask[my * MW + mx] = ch.charCodeAt(0);
      }
    }
    const mAt = (bx, by) => { const mx = bx - ox + M, my = by - oy + M; if (mx < 0 || my < 0 || mx >= MW || my >= MH) return 35; return mask[my * MW + mx]; };
    const wpx = (bx, by) => mAt(bx, by) === 126;
    CM = mAt;
    let anyWater = false; const EL = elevOf(g);
    for (let ly = 0; ly < ph; ly++) {
      if ((ly & 7) === 7) { yield; CM = mAt; }                // (the mask is a module variable: set it again after a pause)
      const by = oy + ly, ty = Math.floor(by / TP), wy = (by + 0.5) / S;
      for (let lx = 0; lx < pw; lx++) {
        const bx = ox + lx, tx = Math.floor(bx / TP), ch0 = g.grid[ty * g.w + tx], ch = NAT[ch0] ? String.fromCharCode(mAt(bx, by)) : ch0, wx = (bx + 0.5) / S, o = (ly * pw + lx) * 4;
        let col;
        if (ch === '~') {
          anyWater = true;
          let k = 0; while (k < CR && wpx(bx, by - k - 1)) k++;          // the crust: earth's side under a bank that faces you
          if (k < CR && !wpx(bx, by - k - 1)) { const u = k / CR, band = k === 0 ? 0 : u < 0.3 ? 1 : u < 0.65 ? 2 : 3, pal = [INK, [92, 72, 54], [72, 62, 56], [34, 48, 60]][band]; const jj = (BAYER[(bx & 3) + ((by & 3) << 2)] / 16 + vnoise(bx / 3, by / 2, 8) * 0.5) > 0.85 ? 0.85 : 1; col = [pal[0] * jj, pal[1] * jj, pal[2] * jj]; }
          else { col = waterCol(wx, wy, bx, by);
            if (!wpx(bx + 2, by) || !wpx(bx - 2, by) || !wpx(bx, by + 2)) col = hash2(bx >> 1, by, 73) > 0.45 ? [104, 138, 142] : [62, 100, 110];
            else if (!wpx(bx + 6, by) || !wpx(bx - 6, by) || !wpx(bx, by + 6) || !wpx(bx, by - 10)) col = mixc(col, [52, 96, 104], 0.42);
            const th3 = g.mc.M.theme; if (th3 === 'sewer') { col = mixc(col, [78, 104, 48], 0.55); if (hash2(bx >> 1, by, 71) < 0.03) col = [120, 140, 76]; } else if (th3 === 'hollow') col = mixc(col, [34, 96, 120], 0.38); }
        } else if (WALLS[ch] && ch !== 'F' && ch !== 'h') col = [20, 20, 28];
        else {
          col = floorCol(g, ch, wx, wy, bx, by);
          const lyT = by - ty * TP, lxT = bx - tx * TP, dth = BAYER[(bx & 3) + ((by & 3) << 2)] / 16 * 2;
          const n1 = ty > 0 ? g.grid[(ty - 1) * g.w + tx] : '', w1 = tx > 0 ? g.grid[ty * g.w + tx - 1] : '';
          if ((WALLS[n1] && lyT < TP * (n1 === 'F' || n1 === 'h' ? 0.16 : 0.34) - dth) || (WALLS[w1] && w1 !== 'F' && lxT < TP * eastShadow(g, tx, ty, 0) - dth)) col = SHADE(col);
        }
        if (EL.any) { const sh = deckShade(g, tx, ty, bx - tx * TP, 0); if (sh < 1) col = tint(col, sh); }   // the shadow of a bridge overhead
        col = viv(col);
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    }
    fx.putImageData(img, 0, 0); CM = null;
    const c = { cx, cy, tx0, ty0, tx1, ty1, ox, oy, pw, ph, fc, foam: null, water: [], rows: [] };
    if (anyWater) {
      const [foc, fox] = mk(pw, ph), fimg = fox.createImageData(pw, ph), fd = fimg.data;
      for (let ly = 0; ly < ph; ly++) for (let lx = 0; lx < pw; lx++) {
        const bx = ox + lx, by = oy + ly; if (!wpx(bx, by)) continue;
        let near = 99;
        for (let k = 1; k <= 4; k++) if (!wpx(bx + k, by) || !wpx(bx - k, by) || !wpx(bx, by - k) || !wpx(bx, by + k)) { near = k; break; }
        const fn = vnoise(bx / 5, by / 4, 26);
        if (near <= 1 + (fn > 0.62 ? 1 : 0) && fn > 0.28) { const o = (ly * pw + lx) * 4; fd[o] = 120; fd[o + 1] = 142; fd[o + 2] = 150; fd[o + 3] = near === 1 ? 150 : 90; }
        if (((bx * 7 + by * 13) % 97) === 0) c.water.push([bx, by]);
      }
      fox.putImageData(fimg, 0, 0); c.foam = foc;
    }
    if (g.mc.M.theme === 'street' && !g.mc.M.noLines) {               // road centre line and crossings (not on a street map with no road)
      fx.fillStyle = '#d8c060';
      for (let x = 0; x < g.w * TP; x += Math.round(3 * TP / 2)) if (x >= ox - TP && x < ox + pw) fx.fillRect(x - ox, Math.round(12 * TP) - 1 - oy, Math.round(TP * 0.7), 2);
      fx.fillStyle = '#d6d6d0';
      for (const xx of [6, 27, 22, 71, 91, 85]) for (let k = 0; k < 6; k++) fx.fillRect(Math.round((xx - 0.5) * TP + k * TP / 3) - ox, Math.round(10 * TP) + 2 - oy, Math.round(TP / 6), Math.round(4 * TP) - 4);
    }
    yield* bakeChunkWallsSteps(g, c);
    return c;
  }
  function facadeAt(g, tx, ty) { for (const f of g.mc.M.facades || []) if (tx >= f.x0 && tx <= f.x1 && ty <= f.y1 && ty >= (f.y1 - 12)) return f; return null; }
  function wallHeight(g, tx, ty) {
    const E = g.mc.elev; if (E && E.any) { const i = ty * g.w + tx; return E.zb[i] + (E.ht[i] || wallOwn(g, tx, ty)); }
    return wallOwn(g, tx, ty);
  }
  function wallOwn(g, tx, ty) {
    const ch = g.grid[ty * g.w + tx], M = g.mc.M;
    if (ch === 'F') return M.theme === 'station' ? M.wallH : 6;
    if (ch === 'h') return 5;
    if (ch === 'T') return 14;
    if (ch === 'B' || ch === 'D') return M.wallH;
    if (walk(g, tx, ty - 1) && !walk(g, tx, ty + 1)) return 3.2;            // a south ledge: keep it low so it never hides you
    return M.wallH;
  }
  function wallStyle(g, tx, ty) {
    const M = g.mc.M, th = M.theme;
    if (th === 'station') { const r = Gm().roomAt(g, tx * T + 4, (ty + 1.5) * T) || Gm().roomAt(g, tx * T + 4, (ty - 0.5) * T); return STATION_CONCRETE[r] ? 'concrete' : 'office'; }
    return th;
  }
  const WSTY = {
    home: { top: [58, 52, 62], face: [86, 118, 116], stripe: [76, 104, 104], base: [110, 74, 48] },
    shop: { top: [70, 70, 80], face: [222, 226, 230], stripe: [60, 160, 90], base: [120, 124, 130] },
    dana: { top: [64, 56, 52], face: [186, 168, 140], stripe: [166, 148, 120], base: [96, 70, 50] },
    office: { top: [54, 56, 64], face: [178, 180, 168], stripe: [112, 118, 122], base: [80, 84, 92] },
    concrete: { top: [46, 48, 54], face: [104, 108, 114], stripe: [88, 92, 98], base: [70, 72, 78] },
    library: { top: [50, 40, 34], face: [116, 78, 52], stripe: [92, 60, 40], base: [60, 40, 28] },
    museum: { top: [60, 58, 66], face: [214, 206, 188], stripe: [170, 160, 140], base: [120, 110, 96] },
    books: { top: [44, 30, 56], face: [96, 60, 120], stripe: [140, 90, 170], base: [50, 30, 60] },
    temple: { top: [70, 60, 50], face: [226, 214, 186], stripe: [70, 100, 160], base: [140, 110, 80] },
    bakery: { top: [70, 60, 56], face: [238, 232, 220], stripe: [200, 120, 90], base: [150, 110, 80] },
    cabin: { top: [56, 40, 30], face: [140, 98, 60], stripe: [110, 74, 44], base: [90, 60, 36] },
    under: { top: [30, 32, 34], face: [86, 72, 62], stripe: [70, 58, 50], base: [50, 46, 42] },
    prison: { top: [44, 48, 50], face: [168, 178, 166], stripe: [196, 170, 70], base: [92, 98, 94] },   // (hush.js: institution green, a yellow line at hip height)
    nest: { top: [40, 30, 28], face: [110, 70, 60], stripe: [150, 90, 60], base: [70, 44, 36] },
    temple33: { top: [30, 30, 50], face: [60, 64, 110], stripe: [200, 170, 80], base: [40, 42, 70] },
    hotel: { top: [50, 40, 40], face: [196, 176, 150], stripe: [150, 60, 60], base: [110, 90, 80] },
    country: { top: [50, 56, 44], face: [120, 110, 90], stripe: [100, 90, 74], base: [80, 70, 56] },
    exec: { top: [36, 26, 22], face: [96, 64, 44], stripe: [190, 150, 80], base: [60, 40, 28] },
    state: { top: [60, 60, 66], face: [214, 208, 196], stripe: [150, 120, 60], base: [130, 124, 112] },
    watch: { top: [18, 22, 30], face: [44, 54, 70], stripe: [90, 220, 240], base: [26, 32, 44] },
    server: { top: [14, 16, 24], face: [34, 38, 54], stripe: [90, 255, 150], base: [20, 22, 32] },
    saucer: { top: [40, 52, 58], face: [128, 150, 158], stripe: [120, 230, 170], base: [70, 88, 96] },
    ritual: { top: [20, 10, 14], face: [56, 28, 34], stripe: [140, 16, 24], base: [32, 16, 20] },
    manor: { top: [40, 32, 40], face: [150, 122, 132], stripe: [196, 164, 92], base: [80, 60, 70] },
    bureau: { top: [40, 44, 50], face: [130, 136, 146], stripe: [70, 110, 160], base: [80, 84, 92] },
    hospital: { top: [40, 48, 46], face: [176, 196, 184], stripe: [110, 150, 130], base: [100, 116, 108] },
    calm: { top: [48, 56, 66], face: [206, 216, 228], stripe: [150, 180, 220], base: [140, 150, 166] },
    barn: { top: [50, 30, 26], face: [150, 56, 44], stripe: [230, 220, 200], base: [96, 40, 32] },
    ice: { top: [70, 90, 110], face: [190, 220, 240], stripe: [150, 200, 230], base: [130, 160, 190] },
    sea: { top: [30, 40, 50], face: [90, 110, 120], stripe: [200, 190, 150], base: [60, 76, 86] },
    post: { top: [46, 40, 34], face: [170, 140, 96], stripe: [180, 50, 40], base: [100, 80, 56] },
    timelab: { top: [36, 44, 56], face: [150, 170, 190], stripe: [90, 200, 230], base: [70, 84, 100] },
    ship: { top: [40, 36, 30], face: [96, 80, 60], stripe: [160, 150, 120], base: [60, 50, 40] },
    buried: { top: [50, 40, 30], face: [150, 126, 96], stripe: [110, 86, 60], base: [96, 76, 54] },
    sky: { top: [60, 70, 90], face: [196, 210, 230], stripe: [120, 160, 220], base: [120, 130, 150] },
    lab: { top: [40, 46, 44], face: [196, 206, 200], stripe: [80, 150, 100], base: [90, 100, 96] },
    grove: { top: [30, 40, 30], face: [80, 70, 50], stripe: [60, 52, 40], base: [50, 44, 32] },
    factory: { top: [46, 46, 50], face: [170, 170, 160], stripe: [200, 60, 60], base: [90, 90, 90] },
    military: { top: [44, 48, 40], face: [120, 128, 104], stripe: [180, 160, 60], base: [70, 76, 60] },
    cloud: { top: [50, 56, 66], face: [200, 210, 220], stripe: [90, 140, 200], base: [110, 120, 130] },
    studio: { top: [40, 38, 44], face: [96, 92, 100], stripe: [200, 180, 80], base: [60, 58, 64] },
    atlantis: { top: [30, 46, 56], face: [90, 130, 140], stripe: [200, 180, 100], base: [50, 80, 90] },
    pyramid: { top: [92, 76, 56], face: [178, 152, 104], stripe: [150, 124, 84], base: [110, 90, 64] },
    archive: { top: [40, 40, 46], face: [128, 120, 100], stripe: [100, 94, 80], base: [70, 64, 56] },
    lodge: { top: [44, 34, 30], face: [96, 64, 46], stripe: [150, 120, 60], base: [56, 38, 28] },
    bunker: { top: [36, 40, 36], face: [96, 104, 92], stripe: [180, 160, 60], base: [60, 64, 58] },
    mall: { top: [52, 46, 60], face: [176, 150, 170], stripe: [90, 170, 170], base: [96, 80, 100] },
    roof: { top: [64, 62, 66], face: [126, 116, 106], stripe: [104, 96, 90], base: [84, 78, 74] },
    sewer: { top: [26, 28, 28], face: [92, 78, 64], stripe: [74, 64, 52], base: [48, 56, 40] },
    metro: { top: [28, 28, 34], face: [176, 170, 150], stripe: [64, 120, 92], base: [72, 68, 62] },
    hollow: { top: [30, 26, 38], face: [84, 70, 96], stripe: [70, 58, 84], base: [50, 42, 60] },
  };
  // ---- heights: raised streets, stairs, ladders, decks you can walk over and under, roofs you can stand on.
  // Every row of tiles is baked twice: its tops (drawn before anything standing in that row) and its fronts
  // (drawn after), so you can stand ON a terrace and still be hidden BEHIND a taller one.
  const NOELEV = { any: false };
  const elevOf = g => g.mc.elev || NOELEV;
  function topZ(g, tx, ty, edge) {
    if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return 999;
    const E = elevOf(g), i = ty * g.w + tx, ch = g.grid[i];
    if (E.any && E.ramp[i] >= 0) { const R = E.ramps[E.ramp[i]]; if (R.kind === 'ladder') return WALLS[ch] ? wallHeight(g, tx, ty) : Math.max(R.z0, R.z1); return Gm().rampZ(R, (tx + 0.5) * T, edge === 'n' ? ty * T : edge === 's' ? (ty + 1) * T - 0.01 : (ty + 0.5) * T); }
    if (WALLS[ch]) return wallHeight(g, tx, ty);
    return E.any ? E.zb[i] : 0;
  }
  const deckAt = (g, tx, ty) => { const E = elevOf(g); if (!E.any || tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return NaN; const i = ty * g.w + tx; return E.deckCh[i] ? E.zhi[i] : NaN; };
  // how much a bridge overhead darkens this spot: under it, and a band spilling east of it (the light comes from the west)
  function deckShade(g, tx, ty, i, z) {
    const E = elevOf(g); if (!E.any) return 1;
    const here = deckAt(g, tx, ty); if (here === here && here > z + 4) return 0.62;
    const west = deckAt(g, tx - 1, ty); if (west === west && west > z + 4 && i < TP * (0.25 + (west - z) / 64)) return 0.7;
    return 1;
  }
  // the width (in tiles) of the shadow a taller west neighbour throws onto this tile: taller things, longer shadows
  function eastShadow(g, tx, ty, z) {
    if (tx <= 0) return 0;
    const w = g.grid[ty * g.w + tx - 1]; if (w === 'F' || w === 'h') return 0;
    const dzz = topZ(g, tx - 1, ty) - z; if (dzz < 4) return 0;
    return Math.min(0.7, 0.12 + dzz / 90);
  }
  // masonry caps on wall tops: the same blocks everywhere, so every wall reads as solid
  function capCol(base, bx, by, n) {
    const row = Math.floor(by / 3), off = (row & 1) * 4, blk = Math.floor((bx + off) / 8);
    let c = tint(base, 0.94 + hash2(blk, row, 21) * 0.14 + n * 0.06);
    if (by % 3 === 0 || (bx + off) % 8 === 0) c = tint(base, 0.72);
    return c;
  }
  // a roof you can walk on is drawn flat: tar and gravel tinted by the building, with a lit parapet at the edge
  function flatRoof(f, bx, by, n) {
    const base = f ? mixc([94, 90, 90], f.col, 0.22) : [90, 88, 90]; let c = tint(base, 0.86 + n * 0.2); const h = hash2(bx, by, 41);
    if (h < 0.05) c = tint(c, 1.22); else if (h > 0.96) c = tint(c, 0.78);
    if (bx % 40 === 0 || by % 40 === 0) c = tint(c, 0.84); else if (bx % 40 === 1 || by % 40 === 1) c = tint(c, 1.08);   // roof panels
    return c;
  }
  function raisedTile(g, tx, ty) { const E = elevOf(g), i = ty * g.w + tx; return WALLS[g.grid[i]] || (E.any && (E.zb[i] > 0 || E.ramp[i] >= 0 || E.deckCh[i])); }
  // retaining walls: big grey blocks, moss in the joints, the odd drain pipe
  function cliffCol(tx, i, jj, h, bx, by) {
    if (LV && LV.g && LV.g.mc.M.theme === 'country') {
      const wv = Math.floor(vnoise(bx / 9, tx * 0.37, 91) * 5), band = Math.floor((jj + wv) / 5), hb = hash2(band, Math.floor(bx / 23), 92);
      let c = hb > 0.66 ? [126, 112, 96] : hb > 0.33 ? [108, 98, 86] : [94, 86, 78];
      if ((jj + wv) % 5 === 0) c = tint(c, 0.7);
      if (hash2(Math.floor(bx / 2), band, 93) > 0.93) c = tint(c, 0.62);
      if (jj < 2 + (hash2(bx, 3, 94) * 3 | 0)) c = hash2(bx, jj, 95) > 0.4 ? [64, 98, 54] : [50, 80, 46];
      return tint(c, 0.86 + (jj / Math.max(1, h)) * 0.1);
    }
    const row = Math.floor(jj / 4), off = (row & 1) * 3, blk = Math.floor((i + off) / 6);
    let c = hash2(blk + tx * 3, row + by, 13) > 0.5 ? [112, 110, 104] : [100, 99, 95];
    if (jj % 4 === 0 || (i + off) % 6 === 0) c = [62, 62, 60];
    if (hash2(bx, Math.floor(by / 3), 17) > 0.93) c = [70, 92, 60];
    if (hash2(tx, Math.floor(by / 40), 29) > 0.86 && Math.abs(i - 4) < 1 && jj > h * 0.4) c = [54, 56, 60];
    return tint(c, 0.82 + (jj / Math.max(1, h)) * 0.12);
  }
  function* bakeChunkWallsSteps(g, cn) {
    const mc = g.mc, pw = cn.pw, E = elevOf(g);
    for (let ty = cn.ty0; ty < cn.ty1; ty++) {
      yield;
      let any = false, zr = 0;
      for (let tx = cn.tx0; tx < cn.tx1; tx++) if (raisedTile(g, tx, ty)) { any = true; const i = ty * mc.w + tx; zr = Math.max(zr, topZ(g, tx, ty), deckAt(g, tx, ty) || 0, E.any && E.ramp[i] >= 0 ? Math.max(E.ramps[E.ramp[i]].z0, E.ramps[E.ramp[i]].z1) : 0); }
      if (!any) continue;
      const hmax = Math.round(zr * S * ZK) + 1, H2 = TP + hmax;            // each row is only as tall as its tallest thing
      const [ct, xt] = mk(pw, H2), [cf, xf] = mk(pw, H2), it = xt.createImageData(pw, H2), iff = xf.createImageData(pw, H2);
      const putIn = d => (bx, by, c0) => { bx -= cn.ox; if (bx < 0 || by < 0 || bx >= pw || by >= H2) return; const col = c0 === INK ? c0 : viv(c0), o = (by * pw + bx) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = c0[3] == null ? 255 : c0[3]; };
      const putT = putIn(it.data), putF = putIn(iff.data);
      const deferred = [];
      for (let tx = cn.tx0; tx < cn.tx1; tx++) {
        yield;                                                      // (the 3D build bakes in small steps)
        const ti = ty * mc.w + tx, ch = g.grid[ti], x0 = tx * TP;
        if (WALLS[ch]) {
          const hz = wallHeight(g, tx, ty), h = Math.round(hz * S * ZK), top0 = hmax - h;
          const frontVis = ty + 1 >= mc.h || ch === 'D' || topZ(g, tx, ty + 1, 'n') < hz - 0.5;
          const put = (bx, by, c0) => (by < top0 + TP ? putT : putF)(bx, by, c0);
          if (ch === 'F') { paintFence(g, put, tx, ty, x0, top0, h, frontVis); continue; }
          if (ch === 'h') { paintHedge(g, put, tx, ty, x0, top0, h, frontVis); continue; }
          if (ch === 'T') { paintForest(g, put, tx, ty, x0, top0, h, frontVis); continue; }
          const fac = (ch === 'B' || ch === 'D') ? facadeAt(g, tx, ty) : null;
          const sty = fac ? null : WSTY[wallStyle(g, tx, ty)] || WSTY.office;
          const hN = topZ(g, tx, ty - 1, 's'), hS = topZ(g, tx, ty + 1, 'n'), hW = topZ(g, tx - 1, ty), hE = topZ(g, tx + 1, ty);
          for (let jj = 0; jj < TP; jj++) for (let i = 0; i < TP; i++) {
            const bx = x0 + i, wx = (bx + 0.5) / S, wy = (ty * TP + jj + 0.5) / S, n = vnoise(wx / 3, wy / 3, 31), dz = BAYER[(bx & 3) + ((jj & 3) << 2)] / 16 - 0.47;
            const walkRoof = E.any && E.zhi[ti] === E.zhi[ti] && !E.deckCh[ti];
            let col = walkRoof ? flatRoof(fac, bx, ty * TP + jj, n + dz * 0.15) : fac ? roofCol(fac, wx, wy, n + dz * 0.15, bx, jj) : capCol(sty.top, bx, ty * TP + jj, n + dz * 0.1);
            if (i < TP * eastShadow(g, tx, ty, hz)) col = SHADE(col);
            const eN = hN < hz - 0.5 && jj === 0, eS = hS !== hz && jj === TP - 1, eW = hW < hz - 0.5 && i === 0, eE = hE < hz - 0.5 && i === TP - 1;
            if (eN || eS || eW || eE) col = OUT(col);
            else if ((jj === TP - 2 && hS < hz - 0.5) || (jj === 1 && hN < hz - 0.5)) col = tint(col, 1.25);
            putT(bx, top0 + jj, col);
          }
          if (!frontVis) continue;
          for (let jj = 0; jj < h; jj++) for (let i = 0; i < TP; i++) {
            const bx = x0 + i, u = jj / Math.max(1, h - 1);
            let col = fac ? facadeCol(g, fac, tx, ty, i, jj, h, bx) : wallFaceCol(sty, i, jj, h, bx);
            if (jj === h - 1 || (i === 0 && hW < hz - 0.5) || (i === TP - 1 && hE < hz - 0.5)) col = OUT(col);
            else if (jj === 0) col = tint(col, 1.18);
            else col = tint(col, 0.86 + u * 0.06);
            putF(bx, top0 + TP + jj, col);
          }
          if (ch === 'D') deferred.push(['door', tx, x0, top0, h, true]);
          continue;
        }
        if (!E.any) continue;
        if (E.ramp[ti] >= 0) { paintRamp(g, putT, putF, tx, ty, E.ramps[E.ramp[ti]], hmax); continue; }
        const zb = E.zb[ti];
        if (zb > 0) {                                    // a raised street: its surface up high, and a retaining wall in front
          const h = Math.round(zb * S * ZK), top0 = hmax - h, hS = topZ(g, tx, ty + 1, 'n'), hN = topZ(g, tx, ty - 1, 's'), hW = topZ(g, tx - 1, ty), hE = topZ(g, tx + 1, ty);
          const fch = ch === '~' && !g.mc.M.raisedWater ? 'n' : ch;          // (raisedWater: a lock holding water up high, cases2.js)
          for (let jj = 0; jj < TP; jj++) for (let i = 0; i < TP; i++) {
            const bx = x0 + i, by = ty * TP + jj, wx = (bx + 0.5) / S, wy = (by + 0.5) / S;
            let col = floorCol(g, fch, wx, wy, bx, by);
            const sh = deckShade(g, tx, ty, i, zb); if (sh < 1) col = tint(col, sh); else if (i < TP * eastShadow(g, tx, ty, zb)) col = SHADE(col);
            if ((jj === TP - 1 && hS < zb - 0.5) || (i === 0 && hW < zb - 0.5) || (i === TP - 1 && hE < zb - 0.5) || (jj === 0 && hN < zb - 0.5)) col = OUT(col);
            else if ((jj === TP - 2 && hS < zb - 0.5) || (i === 1 && hW < zb - 0.5) || (i === TP - 2 && hE < zb - 0.5)) col = tint(mixc(col, [170, 166, 156], 0.5), 1.1);   // a kerb along the drop
            putT(bx, top0 + jj, col);
          }
          if (hS < zb - 0.5) for (let jj = 0; jj < h; jj++) for (let i = 0; i < TP; i++) {
            const bx = x0 + i; let col = cliffCol(tx, i, jj, h, bx, ty * TP + jj);
            if (jj === h - 1 || (i === 0 && hW < zb - 0.5) || (i === TP - 1 && hE < zb - 0.5)) col = OUT(col); else if (jj === 0) col = tint(col, 1.2);
            putF(bx, top0 + TP + jj, col);
          }
        }
        if (E.deckCh[ti]) {                              // a deck: a bridge you walk over, and under
          const zd = E.zhi[ti], h = Math.round(zd * S * ZK), top0 = hmax - h, th = Math.max(2, Math.round(2.6 * S * ZK)), dch = E.deckCh[ti];
          const dW = deckAt(g, tx - 1, ty) === zd || topZ(g, tx - 1, ty) === zd, dE = deckAt(g, tx + 1, ty) === zd || topZ(g, tx + 1, ty) === zd, dS = deckAt(g, tx, ty + 1) === zd || topZ(g, tx, ty + 1, 'n') >= zd - 0.5;
          for (let jj = 0; jj < TP; jj++) for (let i = 0; i < TP; i++) {
            const bx = x0 + i, by = ty * TP + jj, wx = (bx + 0.5) / S, wy = (by + 0.5) / S;
            let col = dch === 'b' || dch === 'm' || dch === 'q' ? floorCol(g, dch, wx, wy, bx, by) : ((((wy % 6) + 6) % 6) < 0.4 ? [104, 104, 108] : tint([156, 154, 150], 0.95 + vnoise(wx / 3, wy / 3, 51) * 0.1));
            if ((!dW && i <= 1) || (!dE && i >= TP - 2)) col = dch === 'b' ? ((by % 5 === 0) ? [60, 44, 30] : [176, 150, 104]) : ((by % 6 === 0) ? [70, 74, 84] : [190, 194, 204]);    // rails and posts
            if ((!dW && i === 0) || (!dE && i === TP - 1) || (!dS && jj === TP - 1)) col = OUT(col);
            putT(bx, top0 + jj, col);
          }
          if (!dS) for (let jj = 0; jj < th; jj++) for (let i = 0; i < TP; i++) putF(x0 + i, top0 + TP + jj, jj === th - 1 ? INK : [70, 52, 36]);
        }
      }
      xt.putImageData(it, 0, 0); xf.putImageData(iff, 0, 0);
      xf.translate(-cn.ox, 0);
      for (const dd of g.mc.M.doors || []) if (dd[1] === ty && dd[0] >= cn.tx0 - 1 && dd[0] <= cn.tx1) { const hh = Math.round(wallHeight(g, dd[0], ty) * S * ZK); paintDoor(xf, dd[0] * TP, hmax - hh + TP, hh, false, dd[2]); }
      for (const it2 of deferred) paintDoor(xf, it2[2], it2[3] + TP, it2[4], it2[5], it2[6]);
      for (const f of g.mc.M.facades || []) if (f.y1 === ty && f.sign && f.x1 >= cn.tx0 - 8 && f.x0 <= cn.tx1 + 8) paintSign(g, xf, f, hmax, ty);
      for (const o of g.objs) if ((o.wall && o.d && o.d.y === ty && o.d.x >= cn.tx0 - 3 && o.d.x <= cn.tx1 + 3) || (o.k === 'weak' && o.live && o.d.y === ty)) paintDecal(g, xf, o, hmax);
      xf.setTransform(1, 0, 0, 1, 0, 0);
      cn.rows.push({ ct, cf, ty, hm: hmax });
    }
  }
  // stairs and ladders
  // stairs: every step has a tread (worn in the middle), a lit nosing, the shadow under it and a riser; a low parapet with
  // posts runs up each open side. Stone in town, timber out in the country. Ladders: two rails, rungs that throw a shadow
  // on the wall, brackets, and hooks over the top.
  function stepCol(g, f, bx, stepI, across, wood) {
    const TR = wood ? [156, 118, 76] : [170, 166, 156], RS = wood ? [86, 62, 42] : [96, 94, 92];
    if (f >= 0.92) return tint(TR, 0.78);                                              // where the tread meets the next riser
    if (f >= 0.42) { let c = tint(TR, 0.94 + hash2(bx, stepI, 5) * 0.1); const m = Math.abs(across - 0.5); if (m < 0.22) c = tint(c, 1.06); if (wood ? ((bx + stepI * 5) % 7 === 0) : hash2(bx >> 1, stepI, 6) > 0.955) c = tint(c, 0.84); return c; }
    if (f >= 0.32) return tint(TR, 1.16);                                              // the nosing catches the light
    if (f >= 0.22) return tint(RS, 0.6);                                               // and throws a shadow
    return tint(RS, 0.86 + (0.22 - f) * 0.9);
  }
  function parapetCol(e, f, stepI, wood) {
    const PAR = wood ? [118, 86, 56] : [134, 130, 122];
    if (e === 0) return OUT(PAR);
    if ((e === 1 || e === 2) && stepI % 3 === 0 && f > 0.4 && f < 0.8) return wood ? [176, 136, 86] : [84, 88, 100];   // a post
    return e === 1 ? tint(PAR, 1.2) : e === 2 ? PAR : tint(PAR, 0.66);
  }
  function paintRamp(g, putT, putF, tx, ty, R, hmax) {
    const x0 = tx * TP, cx = (tx + 0.5) * T, zS = Gm().rampZ(R, cx, (ty + 1) * T - 0.01), zN = Gm().rampZ(R, cx, ty * T);
    const E = elevOf(g), sideW = !(tx > 0 && E.ramp[ty * g.w + tx - 1] >= 0), sideE = !(tx < g.w - 1 && E.ramp[ty * g.w + tx + 1] >= 0), wood = g.mc.M.theme === 'country';
    if (R.kind === 'ladder') {
      const zt = Math.max(R.z0, R.z1), h = Math.round(zt * S * ZK), top0 = hmax - h, a = Math.round(TP * 0.24), b = TP - 2 - a;
      const RL = wood ? [180, 140, 88] : [186, 190, 200], RD = wood ? [112, 80, 50] : [104, 108, 122], RG = wood ? [200, 162, 104] : [210, 214, 224];
      for (let jj = 0; jj < TP; jj++) for (let i = 0; i < TP; i++) {
        const bx = x0 + i, by = ty * TP + jj; let col = floorCol(g, g.grid[ty * g.w + tx] === '~' ? 'n' : g.grid[ty * g.w + tx], (bx + 0.5) / S, (by + 0.5) / S, bx, by);
        if (jj >= TP - 5) { if (i === a || i === b) col = RL; else if (i === a + 1 || i === b + 1) col = RD; else if (jj === TP - 5 && i > a && i < b) col = tint(col, 0.8); }   // the hooks over the lip
        putT(bx, top0 + jj, col);
      }
      for (let jj = 0; jj < h; jj++) for (let i = 0; i < TP; i++) {
        const bx = x0 + i; let col = cliffCol(tx, i, jj, h, bx, ty * TP + jj);
        const inside = i > a + 1 && i < b;
        if (i === a || i === b) col = RL; else if (i === a + 1 || i === b + 1) col = RD;
        else if (inside && jj % 5 === 2) col = RG; else if (inside && jj % 5 === 3) col = tint(col, 0.58);
        else if (i === a + 2 || i === b + 2) col = tint(col, 0.7);
        else if (jj % 15 === 7 && (i === a - 1 || i === a - 2 || i === b + 3 || i === b + 4)) col = RD;      // brackets into the wall
        if (jj === h - 1) col = OUT(col);
        putF(bx, top0 + TP + jj, col);
      }
      return;
    }
    if (R.dir === 'n' || R.dir === 's') {
      const pN = zN * S * ZK, pS = zS * S * ZK, y0 = Math.round(hmax - pN), y1 = Math.round(hmax + TP - pS);
      for (let ly = y0; ly < y1; ly++) {
        const u = (ly - y0) / Math.max(1, y1 - y0), z = zN + (zS - zN) * u, f = ((z / 2.4) % 1 + 1) % 1, stepI = Math.floor(z / 2.4);
        for (let i = 0; i < TP; i++) {
          const bx = x0 + i, e = Math.min(sideW ? i : 99, sideE ? TP - 1 - i : 99);
          putT(bx, ly, e < 4 ? parapetCol(e, f, stepI, wood) : stepCol(g, f, bx, stepI, (i + (sideW ? 0 : TP)) / (TP * (sideW && sideE ? 1 : 2)), wood));
        }
      }
      if (topZ(g, tx, ty + 1, 'n') < zS - 0.5) { const h = Math.round(pS); for (let jj = 0; jj < h; jj++) for (let i = 0; i < TP; i++) putF(x0 + i, y1 + jj, jj === h - 1 ? INK : cliffCol(tx, i, jj, h, x0 + i, ty * TP + jj)); }
      return;
    }
    for (let i = 0; i < TP; i++) {                    // east / west: each column at its own height, steps across
      const bx = x0 + i, wx = (bx + 0.5) / S, z = Gm().rampZ(R, wx, (ty + 0.5) * T), zp = Math.round(z * S * ZK), f = ((z / 2.4) % 1 + 1) % 1, stepI = Math.floor(z / 2.4);
      for (let jj = 0; jj < TP; jj++) { const e = Math.min(jj, TP - 1 - jj); putT(bx, hmax - zp + jj, e < 3 ? parapetCol(e, f, stepI, wood) : stepCol(g, f, jj + ty * TP, stepI, jj / TP, wood)); }
      if (topZ(g, tx, ty + 1, 'n') < z - 0.5) for (let jj = 0; jj < zp; jj++) putF(bx, hmax - zp + TP + jj, jj === zp - 1 ? INK : cliffCol(tx, i, jj, zp, bx, ty * TP + jj));
    }
  }
  function roofCol(f, wx, wy, n, bx, j) {
    switch (f.style) {
      case 'shop': { if (hash2(Math.floor(wx / 7), Math.floor(wy / 7), 3) > 0.8 && ((wx % 7) + 7) % 7 < 3.4 && ((wy % 7) + 7) % 7 < 3) return [150, 154, 160]; return tint([176, 166, 140], 0.92 + n * 0.12); }
      case 'mall': { if (((wx % 16) + 16) % 16 < 5 && ((wy % 12) + 12) % 12 < 4) return [70, 110, 140]; return tint([150, 136, 150], 0.92 + n * 0.12); }
      case 'station': { const r = Math.hypot(wx - 344, wy - 268); if (r < 14) return r > 12.6 ? INK : (r < 3 ? [90, 96, 110] : [200, 204, 214]); return tint([84, 90, 104], 0.92 + n * 0.12); }
      case 'library': case 'museum': case 'hall': return tint(((Math.floor(wy / 3) + (f.style === 'hall' ? 1 : 0)) & 1) ? [96, 132, 120] : [88, 122, 110], 0.92 + n * 0.12);
      case 'temple': case 'bakery': return scallop(wx, wy, f.style === 'temple' ? [72, 86, 110] : [120, 66, 56], n);
      case 'cabin': return tint(Math.floor(wy / 2) % 2 ? [76, 56, 40] : [64, 48, 34], 0.9 + n * 0.14);
      case 'warehouse': return tint((Math.floor(wx / 2) & 1) ? [120, 124, 130] : [106, 110, 116], 0.94 + n * 0.1);
      case 'books': return tint([70, 56, 84], 0.92 + n * 0.12);
      case 'lodge': return tint([62, 60, 58], 0.9 + n * 0.12);
      case 'stucco': return tint([110, 120, 134], 0.92 + n * 0.12);
      case 'pyramid': {
        const cx = (f.x0 + f.x1 + 1) / 2 * T, cy = ((f.y0 != null ? f.y0 : f.y1 - 10) + f.y1 + 1) / 2 * T, dx = wx - cx, dy = wy - cy, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.max(ax, ay);
        if (m < 3.2) return [214, 184, 96];
        let c = ax > ay ? (dx < 0 ? [206, 182, 132] : [146, 124, 88]) : (dy < 0 ? [192, 168, 122] : [172, 150, 108]);
        if (Math.abs(ax - ay) < 0.55) c = tint(c, 0.8);
        if ((m % 3.2) < 0.5) c = tint(c, 0.84);
        return tint(c, 0.95 + n * 0.08);
      }
      default: return scallop(wx, wy, ROOFS[Math.floor(hash2(f.x0, f.y1, 7) * ROOFS.length)], n);
    }
  }
  const ROOFS = [[116, 64, 56], [66, 76, 96], [104, 88, 64], [70, 86, 68], [86, 66, 84], [92, 56, 50], [60, 62, 66]];
  function scallop(wx, wy, base, n) {
    const rh = 2.2, k = Math.floor(wy / rh), fy = wy - k * rh, fx = ((wx + (k & 1) * 1.3) % 2.6 + 2.6) % 2.6 - 1.3;
    const e = rh * (0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - (fx / 1.3) * (fx / 1.3))));
    if (fy > e) return tint(base, 1.14);
    if (fy > e - 0.4) return tint(base, 0.6);
    return tint(base, 1.06 - fy / rh * 0.24 + n * 0.05);
  }
  function facadeCol(g, f, tx, ty, i, j, h, bx) {
    const base = f.col, u = i / TP, v = j / h, night = Gm().isNight(g);
    const lit = hash2(tx, ty, 77) > 0.45, win = (lt, dk) => night ? (lt ? [255, 214, 120] : [36, 44, 66]) : (dk || [120, 160, 190]);
    switch (f.style) {
      case 'brick': {
        if (u > 0.22 && u < 0.78 && v > 0.22 && v < 0.62 && (tx % 2 === 0)) { if (Math.abs(u - 0.5) < 0.04 || Math.abs(v - 0.42) < 0.03) return [60, 52, 50]; return win(lit); }
        const row = Math.floor(j / 3), off = (row % 2) * 3; if (j % 3 === 0 || ((bx + off) % 6) === 0) return tint(base, 0.7); return tint(base, 0.95 + hash2(Math.floor((bx + off) / 6), row, 5) * 0.1);
      }
      case 'stucco': { if (u > 0.12 && u < 0.88 && v > 0.25 && v < 0.75) return night ? [30, 60, 76] : [140, 190, 210]; return tint(base, 0.96 + hash2(bx, j, 3) * 0.06); }
      case 'shop': { if (v > 0.3 && v < 0.8 && u > 0.06 && u < 0.94) return night ? (hash2(bx >> 2, j >> 2, 8) > 0.92 ? [255, 255, 255] : [250, 240, 200]) : [170, 210, 230]; if (v <= 0.3) return [200, 40, 44]; return tint(base, 0.96); }
      case 'mall': { if (u > 0.15 && u < 0.85 && v > 0.25 && v < 0.75) { if (Math.abs((u - v) * 3 % 1) < 0.18 || Math.abs((u + v) * 3 % 1) < 0.18) return [150, 110, 70]; return [44, 36, 40]; } return tint(base, 0.9 + hash2(bx, j, 4) * 0.1); }
      case 'station': { if (v > 0.35 && v < 0.85 && u > 0.08 && u < 0.92 && tx % 3 !== 0) return night ? (lit ? [200, 230, 255] : [30, 36, 56]) : [130, 170, 200]; if (i % Math.max(2, TP >> 1) === 0) return tint(base, 0.8); return base; }
      case 'library': case 'museum': case 'hall': {
        if (tx % 3 === 0) return (u < 0.2 || u > 0.8) ? tint(base, 0.78) : tint(base, 1.12);                 // columns
        if (v > 0.25 && v < 0.82 && u > 0.12 && u < 0.88) return f.style === 'hall' ? [40, 44, 56] : night ? (lit ? [255, 214, 140] : [52, 50, 70]) : [150, 180, 200];
        if (v > 0.9) return tint(base, 1.06); return base;
      }
      case 'temple': { const cxu = Math.abs(u - 0.5); if (v > 0.22 && v < 0.82 && cxu < 0.24 && (v > 0.3 || cxu < 0.24 - (0.3 - v) * 2)) return night ? [255, 210, 130] : [120, 160, 200]; return ((Math.floor(j / 3) + (tx % 2)) & 1) ? tint(base, 0.96) : base; }
      case 'bakery': { if (v < 0.24) return (Math.floor(bx / 3) & 1) ? [210, 60, 60] : [244, 240, 232]; if (v > 0.32 && v < 0.82 && u > 0.08 && u < 0.92) return night ? [255, 220, 150] : [180, 200, 210]; return base; }
      case 'books': { if (v > 0.3 && v < 0.8 && u > 0.12 && u < 0.88) return night ? [220, 150, 255] : [170, 150, 200]; return (bx % 4 === 0) ? tint(base, 0.8) : base; }
      case 'house': { if (v > 0.25 && v < 0.6 && u > 0.2 && u < 0.8 && tx % 2 === 1) return night ? (lit ? [255, 214, 120] : [36, 44, 66]) : [140, 180, 210]; return (j % 3 === 0) ? tint(base, 0.84) : base; }
      case 'lodge': { if (Math.hypot(u - 0.5, (v - 0.45) * 1.4) < 0.3 && tx === 100) return (Math.abs(u - v) < 0.08 || Math.abs(u + v - 1) < 0.08) ? [200, 170, 90] : tint(base, 0.8); return ((Math.floor(j / 4) + Math.floor((bx + (Math.floor(j / 4) % 2) * 5) / 10)) & 1) ? tint(base, 0.92) : base; }
      case 'antique': { if (v > 0.3 && v < 0.75 && u > 0.1 && u < 0.9 && tx % 3 === 1) return [70, 66, 60]; return (bx % 3 === 0) ? tint(base, 0.82) : base; }
      case 'cabin': { if (v > 0.3 && v < 0.6 && u > 0.25 && u < 0.75 && tx % 3 === 0) return night ? [255, 200, 120] : [140, 170, 190]; return (j % 4 === 0) ? tint(base, 0.7) : tint(base, 0.94 + ((j >> 2) % 2) * 0.08); }
      case 'pyramid': return (j % 4 === 0) ? tint(base, 0.76) : tint(base, 0.94 + hash2(Math.floor((bx + (Math.floor(j / 4) % 2) * 3) / 6), Math.floor(j / 4), 3) * 0.1);
      case 'warehouse': { return (bx % 3 === 0) ? tint(base, 0.78) : tint(base, 1.0 + (v > 0.9 ? -0.15 : 0)); }
    }
    return base;
  }
  function wallFaceCol(s, i, j, h, bx) {
    const v = j / h;
    if (v > 0.84) return s.base;
    if (v < 0.1) return tint(s.face, 1.08);
    if ((bx % 6) === 0) return s.stripe;
    return s.face;
  }
  function paintFence(g, put, tx, ty, x0, top0, h, frontVis) {
    const th = g.mc.M.theme, station = th === 'station', wood = th === 'country';
    const ns = isWallCh(g, tx, ty - 1, 'F') || isWallCh(g, tx, ty + 1, 'F'), ew = isWallCh(g, tx - 1, ty, 'F') || isWallCh(g, tx + 1, ty, 'F'), c = TP >> 1;
    if (wood) {                                           // a ranch fence: posts and two weathered rails
      const P1 = [156, 118, 76], P2 = [106, 78, 52];
      if (ns) for (let j = 0; j < TP; j++) { put(x0 + c - 1, top0 + j, P1); put(x0 + c, top0 + j, P2); put(x0 + c + 1, top0 + j, INK); }
      if (ew || !ns) for (let i = 0; i < TP; i++) {
        if (!frontVis) { put(x0 + i, top0 + c, P1); put(x0 + i, top0 + c + 1, INK); continue; }
        for (const rj of [Math.round(h * 0.22), Math.round(h * 0.6)]) { put(x0 + i, top0 + c + rj, (i * 7 + tx * 3) % 11 === 0 ? P2 : P1); put(x0 + i, top0 + c + rj + 1, P2); put(x0 + i, top0 + c + rj + 2, INK); }
      }
      for (let j = -2; j < h; j++) { put(x0 + c - 1, top0 + c + j, j === -2 ? tint(P1, 1.2) : P1); put(x0 + c, top0 + c + j, P2); put(x0 + c + 1, top0 + c + j, INK); }
      return;
    }
    const post = station ? [96, 102, 116] : [158, 164, 174], postD = station ? [60, 64, 76] : [102, 108, 120];
    if (ns) for (let j = 0; j < TP; j++) { put(x0 + c - 1, top0 + j, post); put(x0 + c, top0 + j, postD); put(x0 + c + 1, top0 + j, INK); }
    if (ew || !ns) for (let i = 0; i < TP; i++) { put(x0 + i, top0 + c, post); put(x0 + i, top0 + c + 1, postD); }
    if (frontVis && (ew || !ns)) for (let j = 2; j < h; j++) for (let i = 0; i < TP; i++) { const yy = top0 + c + j; if (j === h - 2) put(x0 + i, yy, postD); else if (station ? (i % 3 === 0) : ((i + j) % 4 === 0 || (i - j + 400) % 4 === 0)) put(x0 + i, yy, [158, 164, 174, station ? 255 : 180]); }
    for (let j = -1; j < h; j++) { put(x0 + c - 1, top0 + c + j, post); put(x0 + c, top0 + c + j, postD); put(x0 + c + 1, top0 + c + j, INK); }
  }
  const isWallCh = (g, tx, ty, ch) => tx >= 0 && ty >= 0 && tx < g.w && ty < g.h && g.grid[ty * g.w + tx] === ch;
  function paintHedge(g, put, tx, ty, x0, top0, h, frontVis) {
    const PH = [[108, 144, 78], [78, 114, 62], [54, 88, 50], [34, 60, 38], [24, 44, 30]];
    const nN = !isWallCh(g, tx, ty - 1, 'h'), nW = !isWallCh(g, tx - 1, ty, 'h'), nE = !isWallCh(g, tx + 1, ty, 'h');
    for (let j = 0; j < TP; j++) for (let i = 0; i < TP; i++) {
      const bx = x0 + i, by = ty * TP + j; let col = canopy(bx, by, TP * 0.34, PH);
      if (col !== PH[4] && hash2(bx, by, 44) > 0.988) col = hash2(bx >> 2, by >> 2, 45) > 0.5 ? [216, 198, 208] : [206, 182, 98];     // little flowers
      if ((nN && j === 0) || (nW && i === 0) || (nE && i === TP - 1)) col = [20, 40, 26]; else if (nN && j === 1) col = tint(col, 1.18);
      put(bx, top0 + j, col);
    }
    if (frontVis) for (let j = 0; j < h; j++) for (let i = 0; i < TP; i++) {
      const bx = x0 + i; let col = canopy(bx, ty * TP + TP + j, TP * 0.3, [[72, 110, 58], [58, 96, 50], [42, 76, 42], [30, 56, 34], [22, 40, 28]]);
      if (j > h - 4) col = tint(col, 0.72); if (j === 0) col = [22, 42, 28]; if (j === h - 1) col = INK;
      put(bx, top0 + TP + j, col);
    }
  }
  function crownAt(bx, by) {
    const cs = TP * 1.18, iy = Math.floor(by / cs), ix = Math.floor(bx / cs); let best = 9, o = null;
    for (let ry = iy - 1; ry <= iy + 1; ry++) for (let rx = ix - 1; rx <= ix + 1; rx++) {
      const h1 = hash2(rx, ry, 64), cx = (rx + 0.5 + (hash2(rx, ry, 65) - 0.5) * 0.7) * cs, cy = (ry + 0.5 + (hash2(rx, ry, 66) - 0.5) * 0.7) * cs, r = cs * (0.5 + h1 * 0.3), d = Math.hypot(bx - cx, by - cy) / r;
      if (d < best) { best = d; o = [d, (bx - cx) / r, (by - cy) / r, h1, hash2(rx, ry, 67)]; }
    }
    return best < 1.02 ? o : null;
  }
  // [highlight, light, mid, rim] for: oak, ash, lime, pine, and the odd one that is turning
  const CROWN = [[[114, 152, 80], [82, 120, 62], [54, 88, 50], [34, 58, 40]], [[98, 138, 92], [68, 108, 76], [46, 80, 60], [28, 52, 42]], [[136, 150, 76], [104, 120, 60], [72, 90, 48], [44, 60, 38]],
    [[64, 112, 80], [44, 86, 64], [30, 64, 50], [20, 44, 38]], [[174, 134, 66], [140, 100, 52], [100, 72, 44], [62, 46, 36]]];
  function forestTop(bx, by) {
    const c = crownAt(bx, by); if (!c) return [14, 26, 22];
    const d = c[0], dx = c[1], dy = c[2], kind = c[4] < 0.34 ? 0 : c[4] < 0.56 ? 1 : c[4] < 0.74 ? 2 : c[4] < 0.95 ? 3 : 4, pal = CROWN[kind];
    if (d > 0.9) return pal[3];
    let lit = -dx * 0.55 - dy * 0.7 + (1 - d) * 0.35;
    if (kind === 3) lit += Math.cos(Math.atan2(dy, dx) * 7 + c[3] * 9) * 0.3 * d - 0.1;                    // a pine: spokes of needles
    else lit += canopy(bx, by, TP * 0.3, [0.34, 0.12, -0.08, -0.3, -0.42]);                               // leaf bunches
    return lit > 0.62 ? pal[0] : lit > 0.18 ? pal[1] : lit > -0.25 ? pal[2] : pal[3];
  }
  function paintForest(g, put, tx, ty, x0, top0, h, frontVis) {
    const isT = (a, b) => isWallCh(g, a, b, 'T');
    for (let j = 0; j < TP; j++) for (let i = 0; i < TP; i++) {
      const bx = x0 + i, by = ty * TP + j, n = vnoise(bx / 5, by / 5, 51);
      let col = forestTop(bx, by);
      if ((!isT(tx, ty - 1) && j < 2 + (n * 3 | 0)) || (!isT(tx - 1, ty) && i < 1 + (n * 2 | 0)) || (!isT(tx + 1, ty) && i > TP - 2 - (n * 2 | 0))) col = j === 0 || i === 0 || i === TP - 1 ? OUT(col) : tint(col, 1.1);
      put(bx, top0 + j, col);
    }
    if (frontVis) for (let j = 0; j < h; j++) for (let i = 0; i < TP; i++) {
      const bx = x0 + i, v = j / h, gx = bx + tx * 5;
      const hang = 0.4 + Math.sin(gx * 0.5) * 0.06 + (vnoise(gx / 3.2, ty * 3.1, 54) - 0.5) * 0.2;         // the crowns hang over the edge
      const cell = Math.floor(gx / 9), off = gx - cell * 9, t0 = 2 + Math.floor(hash2(cell, ty, 55) * 3), tw = 2 + (hash2(cell, ty, 56) > 0.6 ? 1 : 0), has = hash2(cell, ty, 60) > 0.18;
      const trunk = has && off >= t0 && off <= t0 + tw;
      let col;
      if (v < hang) col = v > hang - 0.08 ? [18, 36, 26] : tint(forestTop(bx, ty * TP + TP + j * 0.9), 0.8);
      else if (trunk) col = off === t0 ? [118, 90, 62] : off === t0 + tw ? [50, 36, 30] : (hash2(gx, j >> 1, 68) > 0.8 ? [68, 50, 38] : [86, 64, 46]);   // bark: lit on the left, a dark right edge
      else if (has && j >= h - 3 && (off === t0 - 1 || off === t0 + tw + 1)) col = [62, 46, 34];                                                         // roots
      else if ((gx + 4) % 5 === 0 && hash2(Math.floor((gx + 4) / 5), ty, 69) > 0.45 && v < 0.9) col = [26, 36, 32];                                       // thinner trunks further in
      else col = v < hang + 0.18 ? [14, 28, 22] : [10, 20, 18];
      const bh = 2 + (hash2(Math.floor(gx / 4), ty, 62) * 4 | 0);                                          // undergrowth along the foot: ferns, a toadstool now and then
      if (j >= h - 1 - bh && !trunk) { col = j === h - 1 - bh ? [74, 114, 62] : hash2(gx, j, 63) > 0.6 ? [54, 92, 50] : [38, 68, 42]; if (j === h - bh && gx % 4 === 1 && hash2(Math.floor(gx / 4), ty, 70) > 0.88) col = [180, 54, 58]; }
      if (j === h - 1) col = INK;
      put(bx, top0 + TP + j, col);
    }
  }
  // packed round leaf clumps on a staggered lattice, each lit from the top-left: pal = [highlight, light, mid, rim, gap]
  function canopy(bx, by, cs, pal) {
    const iy = Math.floor(by / cs); let best = 9, dx = 0, dy = 0;
    for (let ry = iy - 1; ry <= iy + 1; ry++) { const off = (ry & 1) * cs * 0.5, ix = Math.floor((bx - off) / cs); for (let rx = ix - 1; rx <= ix + 1; rx++) {
      const jx = (hash2(rx, ry, 61) - 0.5) * cs * 0.3, jy = (hash2(rx, ry, 62) - 0.5) * cs * 0.3, cx = (rx + 0.5) * cs + off + jx, cy = (ry + 0.5) * cs + jy, r = cs * 0.62, d = Math.hypot(bx - cx, by - cy) / r;
      if (d < best) { best = d; dx = (bx - cx) / r; dy = (by - cy) / r; } } }
    if (best > 1) return pal[4];
    const lit = -dx * 0.6 - dy * 0.8;
    if (best > 0.86) return pal[3];
    return lit > 0.5 ? pal[0] : lit > 0 ? pal[1] : pal[2];
  }
  function paintDoor(x, x0, y0, h, notch, kind) {
    const w = Math.round(TP * 0.62), dx = x0 + Math.round((TP - w) / 2), dh = Math.round(h * 0.78), dy = y0 + h - dh - 1;
    x.fillStyle = rgb(INK); x.fillRect(dx - 1, dy - 1, w + 2, dh + 1);
    x.fillStyle = notch ? '#1a1418' : kind === 'boarded' ? '#6a4a2c' : '#3a2a22'; x.fillRect(dx, dy, w, dh);
    if (kind === 'boarded') { x.fillStyle = '#9a7048'; for (let k = 0; k < 3; k++) x.fillRect(dx, dy + 2 + k * Math.round(dh / 3), w, 2); }
    else if (!notch) { x.fillStyle = '#d8b050'; x.fillRect(dx + w - 3, dy + (dh >> 1), 2, 2); x.fillStyle = '#5a4a40'; x.fillRect(dx + 2, dy + 2, w - 4, Math.round(dh * 0.35)); }
    else { x.fillStyle = '#ffd890'; x.fillRect(dx + 1, dy + dh - 2, w - 2, 1); }
  }
  let DH = null;                                         // the 3D build: paint a sign or decal on a face of this height instead
  function paintSign(g, x, f, hmax, ty) {
    const cx = ((f.x0 + f.x1 + 1) / 2) * TP, h = DH != null ? DH : Math.round(wallHeight(g, f.x0, ty) * S * ZK), top = hmax - h + TP;
    const k = Math.max(1, Math.round(TP / 16)), w = f.sign.length * 4 * k + 4;
    x.fillStyle = rgb(INK); x.fillRect(Math.round(cx - w / 2) - 1, top + 1, w + 2, 5 * k + 5);
    x.fillStyle = f.style === 'mall' ? '#5a4a5a' : '#202436'; x.fillRect(Math.round(cx - w / 2), top + 2, w, 5 * k + 3);
    text(f.sign, cx, top + 4 + 2.5 * k, k, f.neon || '#e8e0d0', null, x, true);
  }
  function paintDecal(g, x, o, hmax) {
    const kind = o.kind || (o.d && o.d.kind), tx = o.k === 'weak' ? o.d.x + o.d.tw / 2 - 0.5 : o.d.x, w = Math.round(((D.props[kind] || {}).w || 6) * S), cx = Math.round((tx + 0.5) * TP), h = DH != null ? DH : Math.round(wallHeight(g, Math.floor(tx), o.d.y) * S * ZK);
    const top = hmax - h + TP, x0 = cx - (w >> 1), fill = (c, xx, yy, ww, hh) => { x.fillStyle = c; x.fillRect(Math.round(xx), Math.round(yy), Math.round(ww), Math.round(hh)); };
    switch (kind) {
      case 'corkboard': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.62 + 2); fill('#b08458', x0, top + 3, w, h * 0.62);
        for (let k = 0; k < 6 + LV.stage * 4; k++) { const px2 = x0 + 2 + hash2(k, 1, 3) * (w - 7), py = top + 5 + hash2(k, 2, 3) * (h * 0.62 - 8); fill(['#f4f0e4', '#e8e0a0', '#c8e0f0'][k % 3], px2, py, 4, 4); fill('#e03030', px2 + 1, py, 1, 1); }
        x.fillStyle = '#e03030'; for (let s2 = 0; s2 <= LV.stage; s2++) for (let k = 0; k < w - 6; k++) x.fillRect(x0 + 3 + k, Math.round(top + 6 + s2 * 3 + Math.sin(k * (0.4 + s2 * 0.3) + s2) * 3 + k * 0.15 * (s2 % 2 ? -1 : 1) + (s2 % 2 ? 4 : 0)), 1, 1); break;
      case 'window': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.55 + 2); fill('#2a4c7a', x0, top + 3, w, h * 0.55); fill('#5a80b0', x0 + 1, top + 4, 2, h * 0.3); fill('#101220', cx, top + 3, 1, h * 0.55); break;
      case 'photo': fill('#101220', x0 - 1, top + 3, w + 2, w + 2); fill('#f0ece0', x0, top + 4, w, w); fill('#3a4a6a', x0 + 1, top + 5, w - 2, w - 3); fill('#e03030', cx - 1, top + 5, 1, w - 3); break;
      case 'ladder': { const L1 = '#b6bac4', L2 = '#686c7a', yA = top - TP, hh = h + TP;          // a fire escape: rails, lit rungs, brackets, and its shadow on the wall
        fill('rgba(8,8,20,0.3)', x0 + 2, yA + 2, w, hh - 2);
        for (let k = 2; k < hh; k += 4) { fill('#d0d4dc', x0 + 1, yA + k, w - 2, 1); fill(L2, x0 + 1, yA + k + 1, w - 2, 1); }
        fill(L1, x0, yA, 1, hh); fill(L2, x0 + 1, yA, 1, hh); fill(L1, x0 + w - 2, yA, 1, hh); fill(L2, x0 + w - 1, yA, 1, hh);
        for (let k = 8; k < hh; k += 14) { fill(L2, x0 - 2, yA + k, 2, 1); fill(L2, x0 + w, yA + k, 2, 1); }
        fill(L1, x0 - 1, yA, w + 2, 1); fill(L2, x0 - 1, yA + 1, w + 2, 1); break; }
      case 'keypad': fill('#101220', x0 - 1, top + h * 0.3, w + 3, w + 4); fill('#8a8e9a', x0, top + h * 0.3 + 1, w + 1, w + 2); fill(g.st.flags.service_open ? '#40ff70' : '#ff4040', x0 + 1, top + h * 0.3 + 2, 2, 1); break;
      case 'logo': fill('#101220', x0 - 1, top + 2, w + 2, 9); fill('#20283a', x0, top + 3, w, 7); text('WAVE 9', cx, top + 6.5, 1, '#ff5a7a', null, x, true); break;
      case 'portrait': fill('#c8a040', x0 - 1, top + 2, w + 2, h * 0.6 + 2); fill('#2a3050', x0, top + 3, w, h * 0.6); fill('#e8b88c', cx - 2, top + 5, 4, 4); fill('#d0d4dc', cx - 2, top + 4, 4, 1); fill('#20284a', cx - 3, top + 9, 6, h * 0.6 - 7); break;
      case 'onairsign': fill('#101220', x0 - 1, top + 2, w + 2, 8); fill('#601018', x0, top + 3, w, 6); text('ON AIR', cx, top + 6, 1, '#ff4050', null, x, true); break;
      case 'litwindow': { const ww = w, hh = Math.min(h * 0.5, w * 0.7), yy = top + 3;        // lights on, somebody at the glass, and they never move
        fill('#101220', x0 - 1, yy - 1, ww + 2, hh + 2); fill('#ffd98a', x0, yy, ww, hh); fill('#ffe9b4', x0, yy, ww, Math.max(1, hh * 0.18));
        fill('#101220', cx, yy, 1, hh); fill('#101220', x0, yy + Math.round(hh * 0.5), ww, 1);
        const px0 = x0 + Math.round(ww * (0.2 + hash2(o.d.x, o.d.y, 61) * 0.5)), ph = Math.round(hh * 0.62), pw = Math.max(2, Math.round(ww * 0.14));
        fill('#3a2c22', px0, yy + hh - ph, pw, ph); fill('#3a2c22', px0 + Math.round(pw * 0.15), yy + hh - ph - Math.round(pw * 0.8), Math.max(2, Math.round(pw * 0.7)), Math.round(pw * 0.8)); break; }
      case 'shutdoor': { const ww = w, hh = Math.min(h * 0.8, w * 1.5), yy = hmax - hh;                 // a glass door, lit from inside, shut: CLOSED
        fill('#101220', x0 - 1, yy - 1, ww + 2, hh + 1); fill('#e8c878', x0, yy, ww, hh); fill('#101220', cx, yy, 1, hh); fill('#8a7a5a', x0, yy + hh - 2, ww, 2);
        fill('#c83232', cx - Math.round(ww * 0.32), yy + Math.round(hh * 0.36), Math.round(ww * 0.64), Math.max(3, Math.round(hh * 0.16))); fill('#fff2e0', cx - Math.round(ww * 0.22), yy + Math.round(hh * 0.36) + 1, Math.round(ww * 0.44), 1); break; }
      case 'wallscreens': for (let k = 0; k < 6; k++) { fill('#101220', x0 + k * (w / 6), top + 2, w / 6 - 1, h * 0.5); fill(['#3a7ab0', '#2a5a90', '#4a90c0'][k % 3], x0 + k * (w / 6) + 1, top + 3, w / 6 - 3, h * 0.5 - 2); } break;
      case 'sign2': fill('#101220', x0 - 1, top + 3, w + 2, 8); fill('#e8c040', x0, top + 4, w, 6); text(o.d.text || 'B1', cx, top + 7, 1, '#101220', null, x, true); break;
      case 'banner': fill('#101220', x0 - 1, top + 1, w + 2, h * 0.75 + 2); fill(hash2(tx, o.d.y, 3) > 0.5 ? '#a02838' : '#285aa0', x0, top + 2, w, h * 0.75); fill('#f0e0c0', x0 + 2, top + 5, w - 4, 2); fill('#f0e0c0', x0 + 3, top + 9, w - 6, 1); fill('#f0e0c0', x0 + 3, top + 12, w - 6, 1); break;
      case 'notice': fill('#101220', x0 - 1, top + h * 0.25 - 1, w + 2, h * 0.45 + 2); fill('#f4efe1', x0, top + h * 0.25, w, h * 0.45); for (let k = 0; k < 3; k++) fill('#8a8a9a', x0 + 1, top + h * 0.25 + 2 + k * 2, w - 2 - (k % 2) * 2, 1); fill('#e03030', cx, top + h * 0.25, 1, 1); break;
      case 'poster': { const pc = ['#e05a3a', '#3a8ae0', '#e0c03a', '#3ac08a', '#c03ae0'][Math.floor(hash2(Math.round(tx * 2), o.d.y, 5) * 5)]; fill('#101220', x0 - 1, top + h * 0.2 - 1, w + 2, h * 0.55 + 2); fill(pc, x0, top + h * 0.2, w, h * 0.55); fill('#f8f0e0', x0 + 1, top + h * 0.2 + 2, w - 2, 2); fill('#202030', x0 + 2, top + h * 0.5, w - 4, 1); break; }
      case 'plaque2': fill('#101220', x0 - 1, top + h * 0.3 - 1, w + 2, h * 0.3 + 2); fill('#c8a040', x0, top + h * 0.3, w, h * 0.3); fill('#7a5a20', x0 + 1, top + h * 0.3 + 2, w - 2, 1); fill('#7a5a20', x0 + 1, top + h * 0.3 + 4, w - 3, 1); break;
      case 'mapboard2': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.55 + 2); fill('#e8dcb8', x0, top + 3, w, h * 0.55); fill('#5a8a5a', x0 + 2, top + 5, w * 0.4, h * 0.25); fill('#8a6a9a', x0 + w * 0.5, top + 6, w * 0.35, h * 0.3); fill('#e03030', x0 + 3, top + h * 0.45, 2, 2); break;
      case 'mudline': fill('#5a4030', x0, top + h * 0.72, w, 2); break;
      case 'mudwindow': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.55 + 2); fill('#5a4030', x0, top + 3, w, h * 0.55); fill('#7a5a40', x0 + 1, top + 4, w - 2, 2); fill('#101220', cx, top + 3, 1, h * 0.55); break;
      case 'ark': fill('#5a3a1a', x0 - 2, top + 1, w + 4, h * 0.85); fill('#c8a040', x0 - 1, top + 2, w + 2, h * 0.8); fill('#203c80', x0, top + 3, w, h * 0.78); for (let k = 0; k < w; k += 3) fill('#3050a8', x0 + k, top + 3, 1, h * 0.78); fill('#e8c860', x0, top + 3, w, 2); fill('#e8c860', cx - 2, top + h * 0.4, 4, 4); break;
      case 'stainedglass': { fill('#101220', x0 - 1, top + 1, w + 2, h * 0.7 + 2); const cs = ['#3a6ac8', '#c83a4a', '#e8c040', '#3aa86a', '#8a4ac8']; for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 2; xx++) fill(cs[(yy * 2 + xx + Math.round(tx)) % 5], x0 + xx * (w / 2), top + 2 + yy * (h * 0.7 / 4), w / 2 - 1, h * 0.7 / 4 - 1); break; }
      case 'staffdoor': fill('#101220', x0 - 1, top + h * 0.15, w + 2, h * 0.85); fill('#606878', x0, top + h * 0.15 + 1, w, h * 0.85 - 2); fill('#ff4040', x0 + w - 3, top + h * 0.45, 2, 2); fill('#f0f0f0', x0 + 1, top + h * 0.2, w - 2, 2); break;
      case 'scaledoor': { const r = Math.min(w / 2, h * 0.45); for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const dd = Math.hypot(xx, yy); if (dd > r) continue; x.fillStyle = dd > r - 1 ? '#101220' : ((Math.floor((xx + 40) / 3) + Math.floor((yy + 40) / 2)) & 1) ? '#3a8a5a' : '#2a6a44'; x.fillRect(Math.round(cx + xx), Math.round(top + h * 0.5 + yy), 1, 1); } fill('#80ffb0', cx - 1, top + h * 0.5 - 1, 2, 2); break; }
      case 'countflag': { fill('#101220', x0 - 1, top + 2, w + 2, h * 0.7 + 2); fill('#e8e8e2', x0, top + 3, w, h * 0.7); const cy2 = top + 3 + h * 0.35, hh = Math.max(3, h * 0.22);
        for (let k = 0; k <= hh; k++) { const w1 = Math.max(1, Math.round((1 - k / hh) * 4)), w2 = Math.max(1, Math.round((k / hh) * 4)); fill('#14141c', cx - w1, cy2 - hh + k, w1 * 2, 1); fill('#14141c', cx - w2, cy2 + k, w2 * 2, 1); }
        fill('#14141c', cx - 5, cy2 - hh - 1, 10, 1); fill('#14141c', cx - 5, cy2 + hh + 1, 10, 1); break; }
      case 'bloodglyph': {                                   // red symbols on a wall, dripping
        for (let k = 0; k < 3; k++) {
          const gx = x0 + 3 + k * (w - 6) / 2, gy = top + h * 0.28 + hash2(Math.round(tx), k, 7) * h * 0.18, rr = 2 + hash2(Math.round(tx), k, 8) * 1.6, col = k % 2 ? '#7a0a10' : '#a01218';
          x.strokeStyle = col; x.lineWidth = 1; x.beginPath(); x.arc(Math.round(gx), Math.round(gy), rr, 0, Math.PI * 2); x.stroke();
          fill(col, gx - 0.5, gy - 0.5, 1, 1); fill(col, gx - rr, gy, rr * 2, 1);
          for (let d = 0; d < 2; d++) fill(col, gx - rr + hash2(k, d, 5) * rr * 2, gy + rr * 0.6, 1, 2 + hash2(Math.round(tx), d + k, 6) * 6);
        }
        break;
      }
      case 'elevator': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.8); fill('#8a8e9a', x0, top + 3, w, h * 0.8 - 2); fill('#6a6e7a', x0 + (w >> 1), top + 3, 1, h * 0.8 - 2); fill('#202430', x0 + (w >> 1) - 3, top - 2, 6, 3); fill('#ff4040', x0 + (w >> 1) - 1, top - 1, 2, 1); break;
      case 'graffiti': { const cs = ['#ff5a8a', '#5ae0ff', '#ffe05a', '#9dff7a']; for (let k = 0; k < w; k += 2) fill(cs[Math.floor(hash2(Math.round(tx), k, 9) * 4)], x0 + k, top + h * 0.35 + Math.sin(k * 0.6 + tx) * 2, 2, 3); break; }
      case 'calendar': fill('#101220', x0 - 1, top + h * 0.2 - 1, w + 2, h * 0.5 + 2); fill('#f4efe1', x0, top + h * 0.2, w, h * 0.5); fill('#d02a2a', x0, top + h * 0.2, w, 2); for (let k = 0; k < 6; k++) fill('#d02a2a', x0 + 1 + (k % 3) * 2, top + h * 0.2 + 4 + Math.floor(k / 3) * 2, 1, 1); break;
      case 'wallnotes': for (let k = 0; k < 9; k++) fill(['#ffe85a', '#ff9ac8', '#9ae8ff'][k % 3], x0 + (k * 7 % w), top + 2 + (k * 5 % (h * 0.6)), 3, 3); break;
      case 'foilwindow': fill('#101220', x0 - 1, top + 2, w + 2, h * 0.55 + 2); for (let yy = 0; yy < h * 0.55; yy++) for (let xx = 0; xx < w; xx++) { x.fillStyle = hash2(xx, yy, 3) > 0.7 ? '#ffffff' : hash2(xx, yy, 4) > 0.4 ? '#c8ccd8' : '#9aa0ae'; x.fillRect(x0 + xx, top + 3 + yy, 1, 1); } fill('#e8f0ff', x0 + w * 0.6, top + 5, 2, 1); break;
      case 'scrawl': text('THEY BLINK', cx, top + h * 0.35, 1, '#c02020', null, x, true); break;
      case 'glyphs': { fill('#3a2a18', x0 - 1, top + 2, w + 2, h * 0.7); fill('#c8a868', x0, top + 3, w, h * 0.7 - 2);
        for (let k = 0; k < 18; k++) { const gx = x0 + 1 + (k % 6) * (w - 3) / 5, gy = top + 4 + Math.floor(k / 6) * (h * 0.7 - 6) / 3; const t = Math.floor(hash2(k, Math.round(tx), 31) * 4); x.fillStyle = ['#5a3a1a', '#2a4a7a', '#7a2a1a', '#2a5a3a'][t]; if (t === 0) x.fillRect(Math.round(gx), Math.round(gy), 2, 2); else if (t === 1) x.fillRect(Math.round(gx), Math.round(gy), 1, 3); else if (t === 2) { x.fillRect(Math.round(gx), Math.round(gy) + 1, 3, 1); x.fillRect(Math.round(gx) + 1, Math.round(gy), 1, 1); } else x.fillRect(Math.round(gx), Math.round(gy), 2, 1); } break; }
      case 'stars': { fill('#101220', x0 - 1, top + 2, w + 2, h * 0.6 + 2); fill('#1a2048', x0, top + 3, w, h * 0.6);
        for (let k = 0; k < 14; k++) fill('#8890c0', x0 + hash2(k, 3, 7) * (w - 1), top + 4 + hash2(k, 4, 7) * (h * 0.6 - 3), 1, 1);
        for (let k = 0; k < 3; k++) fill('#fff6c0', x0 + w * 0.3 + k * w * 0.18, top + 5 + k * 2, 2, 2); break; }
      case 'clock': { const r = Math.max(3, w / 2); for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const dd = Math.hypot(xx, yy); if (dd > r) continue; x.fillStyle = dd > r - 1 ? '#101220' : '#e8e2d0'; x.fillRect(Math.round(cx + xx), Math.round(top + h * 0.35 + yy), 1, 1); }
        x.fillStyle = '#101220'; for (let k = 0; k < r * 0.7; k++) { x.fillRect(Math.round(cx + k * 0.75), Math.round(top + h * 0.35 - k * 0.2), 1, 1); x.fillRect(Math.round(cx - k * 0.3), Math.round(top + h * 0.35 - k * 0.9), 1, 1); } break; }
      case 'mirror': { const hh = Math.round(h * 0.58), yy = top + 2;    // mirrors.js: a gilt frame, and glass that is not glass (it shows its grid once you know)
        fill('#101220', x0 - 2, yy - 1, w + 4, hh + 3); fill('#c8a040', x0 - 1, yy, w + 2, hh + 1); fill('#8a6a28', x0 - 1, yy + hh, w + 2, 1);
        fill('#7a8c9a', x0 + 1, yy + 2, w - 2, hh - 3); fill('#a8bccc', x0 + 1, yy + 2, w - 2, Math.max(1, hh * 0.3)); fill('#dfeaf2', x0 + 2, yy + 3, 1, Math.max(2, hh * 0.45));
        if (g.st.clues && g.st.clues.mr_late) { for (let k = 3; k < w - 2; k += 3) fill('rgba(90,255,140,0.45)', x0 + k, yy + 2, 1, hh - 3); for (let k = 4; k < hh - 2; k += 3) fill('rgba(90,255,140,0.45)', x0 + 1, yy + k, w - 2, 1); }
        break; }
      case 'crack': { for (let k = 0; k < h * 0.8; k++) fill('#101220', cx + Math.round(Math.sin(k * 1.7) * 2), top + h * 0.15 + k, 1, 1); fill('#101220', cx - 3, top + h * 0.5, 3, 1); fill('#101220', cx + 1, top + h * 0.35, 3, 1); break; }
      case 'boards': { for (let k = 0; k < 3; k++) { fill('#101220', x0 - 1, top + h * 0.2 + k * (h * 0.25) - 1, w + 2, h * 0.16 + 2); fill(k % 2 ? '#8a6038' : '#a07040', x0, top + h * 0.2 + k * (h * 0.25), w, h * 0.16); } fill('#606060', x0 + 2, top + h * 0.25, 1, 1); fill('#606060', x0 + w - 3, top + h * 0.5, 1, 1); break; }
      case 'doortape': x.fillStyle = '#ffd030'; for (let k = 0; k < w; k++) { x.fillRect(x0 + k, Math.round(top + 2 + k * (h * 0.7) / w), 1, 2); x.fillRect(x0 + k, Math.round(top + 2 + h * 0.7 - k * (h * 0.7) / w), 1, 2); } break;
    }
  }

  // ---------------------------------------------------------------- lights
  let lc = null, lcx = null, lightCache = {};
  function lightSpr(rpx) {
    const r = Math.max(2, Math.round(rpx)), k = 'l' + r; if (lightCache[k]) return lightCache[k];
    const [c, x] = mk(r * 2 + 2, r * 2 + 2);
    for (const [f, a] of [[1, 0.35], [0.74, 0.35], [0.5, 0.4]]) { x.globalAlpha = a; disc(r + 1, r + 1, r * f, '#fff', x); }
    return lightCache[k] = c;
  }
  function glowSpr(rpx, col) {
    const r = Math.max(2, Math.round(rpx)), k = 'g' + r + col; if (lightCache[k]) return lightCache[k];
    const [c, x] = mk(r * 2 + 2, r * 2 + 2);
    for (const [f, a] of [[1, 0.3], [0.6, 0.4]]) { x.globalAlpha = a; disc(r + 1, r + 1, r * f, col, x); }
    return lightCache[k] = c;
  }
  const PROP_LIGHT = { alarmbox: [14, '#ff3030', 7], streetlamp: [36, '#ffe0a0', 15], lamp: [24, '#ffc070', 8], tv: [16, '#9fb8ff', 4], desk: [16, '#7ec8ff', 5], cooler: [26, '#c8f0ff', 5], busstop: [18, '#c8e8ff', 4],
    studiolight: [40, '#fff4d0', 9], monitor: [14, '#9fb8ff', 4], panel: [18, '#7ec8ff', 4], server: [12, '#9dff7a', 6], copcar: [26, '#ff4040', 3], core: [44, '#ff3a7a', 8], intercom: [8, '#9dff7a', 5], cubicle: [12, '#9fe0b0', 4], drone: [14, '#9dff7a', 1], generator: [16, '#ffb040', 4], payphone: [10, '#c8e0ff', 7] };
  Object.assign(PROP_LIGHT, { mushroom: [20, '#7effd8', 7], minisun: [80, '#ffe2a0', 15], root: [26, '#ff6ac8', 10], booth: [18, '#ffd9a0', 9], antenna: [10, '#ff6ac8', 14], civicantenna: [16, '#ff3040', 35] });
  function drawLights(g, dk) {
    if (!lc || lc.width !== W || lc.height !== H) { [lc, lcx] = mk(W, H); }
    const x = lcx, p = g.p, night = Gm().isNight(g);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    x.fillStyle = `rgba(8,10,30,${Math.min(0.97, dk * 1.02)})`; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out';
    const glows = [];
    const add = (wx, wy, r, a, col, gl, z) => { const sx = X(wx), sy = Y(wy) - (z || 0) * S * ZK, rp = r * S; if (sx < -rp || sy < -rp || sx > W + rp || sy > H + rp) return; x.globalAlpha = clamp(a, 0, 1); x.drawImage(lightSpr(rp), Math.round(sx - rp - 1), Math.round(sy - rp - 1)); if (col) glows.push([sx, sy, rp * 0.8, col, gl || 0.22]); };
    const seenR = g.st.seen || {};
    for (const d of LV.mapLights) if (!(d.day === 0 && !night) && (!d.when || Gm().cond(g, d.when)) && (!d.room || seenR[g.mapId + '/' + d.room])) {
      if (d._z == null) d._z = g.mc.elev && g.mc.elev.any ? Gm().zPlace(g, (d.x + 0.5) * T, (d.y + 0.5) * T, d.z) : 0; let a = 1; if (d.flicker && hash2(frame >> 2, d.x * 7, 3) > 0.9) a = 0.6; if (d.blink && frame % 40 >= 20) continue; if (d.pulse) a = 0.75 + 0.25 * Math.sin(frame / 9); add((d.x + 0.5) * T, (d.y + 0.5) * T, d.r, a, d.col, d.glow ?? 0.2, d._z); }
    for (const o of Gm().objsIn(g, ax0 / S - 60, ay0 / S - 60, (ax0 + W) / S + 60, (ay0 + H) / S + 60)) {
      if (o.k !== 'prop' || !o.live) continue;
      const L = PROP_LIGHT[o.kind]; if (!L) continue;
      if (o.kind === 'copcar') { const red = (frame >> 4) % 2; add(o.x, o.y, L[0], 0.9, red ? '#ff4040' : '#4070ff', 0.35, L[2]); continue; }
      if (o.kind === 'drone' && !night) continue;
      add(o.x, o.y + (o.kind === 'streetlamp' ? 3 : 0), L[0], 1, L[1], 0.18, L[2]);
    }
    if (night) for (const l of LV.windows || []) add(l[0], l[1], 7, 0.7, null, 0, l[2] || 0);
    for (const l of LV.lights) add(l.x, l.y, l.r, 1, l.col, l.glow, l.z || 0);
    for (const o of g.objs) if (o.k === 'sensor' && o.lit > 0) add(o.x, o.y, 16, 1, '#7ef0ff', 0.4, 6);
    if (g.mapId === 'avalon') { const tw = g.objs.find(o => o.kind === 'tower'); if (tw && frame % 90 < 45) add(tw.x, tw.y, 14, 1, '#ff3030', 0.5, 50); const lh = g.objs.find(o => o.kind === 'lighthouse'); if (lh) { const a = frame / 40; add(lh.x + Math.cos(a) * 50, lh.y + Math.sin(a) * 30, 22, 0.8, '#fff0b0', 0.3); add(lh.x, lh.y, 12, 1, '#fff0b0', 0.4, 30); } }
    for (const f of g.foes) { if (!f.alive) continue; if (f.type === 'tvhead') add(f.x, f.y, 16, 0.9, '#c8d8ff', 0.25, 4.5); if (f.ai === 'relay' && f.armed) add(f.x, f.y, 18, 1, '#c46bff', 0.4, 8); if (f.type === 'rex' && f.st === 'core') add(f.x, f.y, 60, 1, '#ff3a7a', 0.3); }
    for (const s of g.shots) {
      if (s.kind === 'ghosttrain') { add(s.x, s.y, 20, 0.7, '#a8e8ff', 0.3, 5); if (s.lead) { const dir = s.vx >= 0 ? 1 : -1; for (let k = 1; k <= 5; k++) add(s.x + dir * (12 + k * 11), s.y, 7 + k * 1.6, 0.8 - k * 0.12, '#d8fbff', 0.22, 1); } continue; }
      if (s.kind === 'train') { add(s.x, s.y, 18, 0.9, '#ffe9a8', 0.3, 5); if (s.lead) { const dir = s.vx >= 0 ? 1 : -1; for (let k = 1; k <= 7; k++) add(s.x + dir * (12 + k * 11), s.y, 7 + k * 1.8, 1 - k * 0.11, '#fff2c0', 0.22, 1); } continue; }
      add(s.x, s.y, 6, 0.8, s.kind === 'card' ? null : '#ffe680', 0.4, 3);
    }
    // you: a little night vision, and the flashlight cone
    add(p.x, p.y, 15, 0.55, null);
    if (g.st.items.flashlight && dk > 0.3 && !p.down) {
      const sx = X(p.x), sy = Y(p.y) - 3 * S, a = p.face;
      for (const [rr, half, al] of [[64, 0.5, 0.42], [44, 0.4, 0.38]]) {
        x.globalAlpha = al; x.beginPath(); x.moveTo(sx, sy);
        for (let k = 0; k <= 10; k++) { const aa = a - half + (k / 10) * half * 2; x.lineTo(sx + Math.cos(aa) * rr * S, sy + Math.sin(aa) * rr * S * 0.85); }
        x.closePath(); x.fillStyle = '#fff'; x.fill();
      }
    }
    if (flashT > 0) { x.globalAlpha = Math.min(1, flashT * 2.2); x.fillRect(0, 0, W, H); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    ctx.drawImage(lc, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const [sx, sy, rp, col, a] of glows) { ctx.globalAlpha = a * 0.7 * Math.min(1, dk * 1.6 + 0.2); ctx.drawImage(glowSpr(rp, col), Math.round(sx - rp - 1), Math.round(sy - rp - 1)); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function collectLights(g) {
    LV.windows = []; LV.lights = [];
    for (const f of g.mc.M.facades || []) if (f.neon && f.sign) LV.lights.push({ x: (f.x0 + f.x1 + 1) / 2 * T, y: (f.y1 + 1) * T + 2, r: 26, col: f.neon, glow: 0.3 });
    for (const o of g.objs) if (o.wall && o.d && (o.kind === 'litwindow' || o.kind === 'shutdoor')) LV.lights.push({ x: (o.d.x + 0.5) * T, y: (o.d.y + 1) * T + 3, r: o.kind === 'shutdoor' ? 26 : 20, col: '#ffd98a', glow: 0.3 });
    for (const o of g.objs) if (o.wall && o.d) { if (o.kind === 'onairsign') LV.lights.push({ x: (o.d.x + 0.5) * T, y: (o.d.y + 1) * T + 2, r: 20, col: '#ff4050', glow: 0.35 }); if (o.kind === 'wallscreens') LV.lights.push({ x: (o.d.x + 0.5) * T, y: (o.d.y + 1) * T + 3, r: 34, col: '#5aa0e0', glow: 0.25 }); }
    for (const f of g.mc.M.facades || []) {
      if (['library', 'museum', 'temple', 'bakery', 'books', 'house', 'cabin'].includes(f.style)) for (let tx = f.x0; tx <= f.x1; tx++) if ((f.style === 'house' ? tx % 2 === 1 : f.style === 'cabin' ? tx % 3 === 0 : tx % 3 !== 0) && hash2(tx, f.y1, 77) > 0.3) LV.windows.push([(tx + 0.5) * T, (f.y1 + 1) * T + 1]);
    }
    for (const f of g.mc.M.facades || []) {
      if (f.style !== 'brick' && f.style !== 'station') continue;
      for (let tx = f.x0; tx <= f.x1; tx++) if ((f.style === 'brick' ? tx % 2 === 0 : tx % 3 !== 0) && hash2(tx, f.y1, 77) > 0.45) LV.windows.push([(tx + 0.5) * T, (f.y1 + 1) * T + 1]);
    }
    if (g.mc.elev && g.mc.elev.any) { for (const l of LV.windows) l[2] = Gm().zPlace(g, l[0], l[1]); for (const l of LV.lights) l.z = Gm().zPlace(g, l.x, l.y); }
    for (const f of g.mc.M.facades || []) if (f.style === 'shop') for (let tx = f.x0; tx <= f.x1; tx += 2) LV.windows.push([(tx + 0.5) * T, (f.y1 + 1) * T + 3]);
  }

  // ---------------------------------------------------------------- particles, floats, effects
  let parts = [], floats = [], fx = [], shake = 0, flash = 0, flashCol = '#ffffff', flashT = 0, camX = 0, camY = 0, G = null, camInit = false, vign = 0;
  // the follow: a critically damped spring (starts and stops smoothly) after a lean that is eased in from how you move
  let camVX = 0, camVY = 0, leanX = 0, leanY = 0, lastPX = null, lastPY = null;
  function damp(cur, to, vel, t, dt) { const w = 2 / t, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = cur - to, tmp = (vel + w * ch) * dt; return [to + (ch + tmp) * e, (vel - w * tmp) * e]; }
  function puff(x, y, o) { parts.push(Object.assign({ x, y, z: 0, vx: 0, vy: 0, vz: 0, r: 1, gr: 0, t: 0, life: 0.6, kind: 'dust', drag: 0.9 }, o)); }
  function sparks(x, y, n, col, v, z) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (v || 60) * (0.4 + Math.random() * 0.6); puff(x, y, { kind: 'spark', z: z == null ? 4 : z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: 10 + Math.random() * 30, life: 0.25 + Math.random() * 0.3, drag: 0.88, col }); } }
  function dust(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (sp || 14) * (0.3 + Math.random()); puff(x, y, { kind: 'dust', r: 1 + Math.random(), gr: 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, life: 0.4 + Math.random() * 0.4 }); } }
  function float(x, y, s, col, k, life, z) { floats.push({ x, y, s, col, k: k || 1, t: 0, life: life || 0.9, z: z || 0 }); }
  // a rubber human face, flying off a lizard and landing face-up on the floor (it stays a while)
  const FACE_SKIN = { clerk: '#e6b896', jogger: '#d9a27c', tourist: '#f0c8a8', birder: '#e8bc96', mailman: '#c99470', fisher: '#e0b08c', sailor: '#d8a888', baker: '#b07a56', librarian: '#f0d0b4', ranger: '#e2b490',
    suit: '#e2bc98', staff: '#e8c2a0', worker: '#d8a888', gent: '#ecc8a8', lady: '#f2d2b8', farmer: '#c48c64', waiter: '#e4bc98', parka: '#dcb08c', hazmat: '#e8c0a0', nurse: '#e6c0a0', golfer: '#e8b890', intern: '#e8be96' };
  // a fallen face: it spins as it flies, then lies flat on the floor staring up, and crumbles away from the edges into dust
  const MC = 5, MR = 6, MCW = 0.95, MRH = 0.98;
  const maskHole = (k, r) => (k === 0 || k === MC - 1) && (r === 0 || r === MR - 1);
  const maskThr = (p, k, r) => { const h = hash2(k + 3, r + 7, Math.floor(p.seed || 1)), dc = Math.hypot((k - (MC - 1) / 2) / (MC / 2), (r - (MR - 1) / 2) / (MR / 2)); return 0.55 * h + 0.45 * (1 - Math.min(1, dc)); };
  const maskPr = p => p.lt == null ? 0 : Math.max(0, Math.min(1, (p.t - p.lt - 2.5) / 9));
  function drawMask(c, p, proj) {
    const pr = maskPr(p), cs = Math.cos(p.rot || 0), sn = Math.sin(p.rot || 0), cells = [];
    const pt = (u, v) => proj(p.x + u * cs - v * sn, p.y + u * sn + v * cs, 0.04);
    const quad = (u0, v0, u1, v1) => { const a = pt(u0, v0), b = pt(u1, v0), d = pt(u1, v1), e = pt(u0, v1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); };
    for (let r = 0; r < MR; r++) for (let k = 0; k < MC; k++) { if (maskHole(k, r)) continue; const thr = maskThr(p, k, r); if (thr > pr) cells.push([k, r, thr]); }
    c.globalAlpha = 0.5; c.fillStyle = '#0c0d14';
    for (const [k, r] of cells) { const u0 = (k - MC / 2) * MCW, v0 = (r - MR / 2) * MRH; quad(u0 - 0.25, v0 - 0.2, u0 + MCW + 0.25, v0 + MRH + 0.3); }
    c.globalAlpha = 1;
    for (const [k, r, thr] of cells) {
      const u0 = (k - MC / 2) * MCW, v0 = (r - MR / 2) * MRH;
      c.fillStyle = r === 2 && (k === 1 || k === 3) ? '#141018' : r === 4 && k >= 1 && k <= 3 ? '#6a2626' : p.col; quad(u0, v0, u0 + MCW + 0.03, v0 + MRH + 0.03);
      if (r === 3 && k === 2) { c.fillStyle = 'rgba(0,0,0,0.18)'; quad(u0, v0, u0 + MCW, v0 + MRH); }
      if (thr - pr < 0.1) { c.fillStyle = 'rgba(96,86,74,0.65)'; quad(u0, v0, u0 + MCW + 0.03, v0 + MRH + 0.03); }   // about to go: greying, drying
    }
  }
  R.drawMask = drawMask;
  function faceOff(e) { const a = Math.random() * TAU; puff(e.x, e.y, { kind: 'mask', z: 8, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18, vz: 46, life: 16, seed: Math.random() * 997, drag: 0.95, col: FACE_SKIN[e.look] || '#e6b896', spin: (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 6) }); }
  function cubes(x, y, n, cols, v, z) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (v || 30) * (0.3 + Math.random() * 0.7); puff(x, y, { kind: 'cube', z: z || (2 + Math.random() * 3), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: 20 + Math.random() * 30, life: 0.7 + Math.random() * 0.4, drag: 0.94, col: cols[i % cols.length] }); } }
  const BREAK_COLS = { can: ['#4e7a5a', '#3c6648', '#8a8e96'], newsbox: ['#3c6ec8', '#dce6f0', '#28283a'], crate: ['#c48c4c', '#a06a38', '#e0b070'], pot: ['#c46040', '#50a046', '#96462e'] };
  const FOE_COLS = { suit: ['#1c1e26', '#f0f0f4', '#e2bc98'], intern: ['#62b056', '#eeeef2', '#b09c74'], guard: ['#2c3a68', '#e8c040', '#c6926a'], rat: ['#766860', '#e696a0'], tvhead: ['#6e6460', '#dce6f0', '#a0a8b0'], phantom: ['#7a5ad0', '#c46bff'], dale: ['#2c3a68', '#96c4ec', '#c6926a'], rex: ['#56a85a', '#22304e', '#d2d6de'], relay: ['#c46bff', '#8c92a0', '#ecc428'] };
  for (const k of ['masked', 'guest', 'villager', 'maskworker', 'bouncer', 'lizguard']) FOE_COLS[k] = ['#62b056', '#e6b896', '#3c6648'];
  for (const k of ['exec', 'vp', 'garth', 'prue', 'vern', 'comptroller', 'cfo']) FOE_COLS[k] = ['#62b056', '#e6b896', '#1c1e26'];
  for (const k of ['imp', 'demon', 'governor', 'speaker', 'treasurer']) FOE_COLS[k] = ['#b01c20', '#80101a', '#ece2cc']; FOE_COLS.ceo = FOE_COLS.chief = ['#62b056', '#6e0c14', '#1c1e26'];
  for (const k of ['mobster', 'enforcer', 'gunner', 'oldsalt', 'lucky', 'handler']) FOE_COLS[k] = ['#2c2e3a', '#e2bc98', '#f0f0f4']; for (const k of ['counter', 'countgun', 'announcer']) FOE_COLS[k] = ['#5c6254', '#eeeee8', '#14141c'];
  FOE_COLS.faithful = ['#600a12', '#141218', '#d4c8be']; FOE_COLS.eldest = ['#cecebb', '#962030', '#eae4d6'];
  // ---- the machines (tech.js): riot robots, gun walkers, turrets, hunter drones, a big one, and the thing that runs them
  Object.assign(SHAPE, {
    pacifier: fr => (x, y, z) => {                              // a riot robot: armour, a red visor slit, a shock baton
      const st = fr === 1 ? 0.5 : fr === 2 ? -0.5 : 0, ax = Math.abs(x);
      if (z < 3.4) { for (const s of [-1, 1]) if (Math.abs(x - s * 0.9) < 0.55 && Math.abs(y - s * st) < 0.7) return z < 0.7 ? [36, 38, 46] : (Math.abs(z - 1.9) < 0.3 ? [28, 30, 38] : [70, 76, 90]); return null; }
      if (z < 7 && ax < 1.7 && Math.abs(y) < 1.15) { if (y < -0.8 && ax < 0.5 && Math.abs(z - 5.6) < 0.5) return E([255, 60, 50]); if (Math.abs(z - 4.6) < 0.22) return [30, 32, 40]; return z > 5.9 ? [96, 104, 122] : [78, 84, 100]; }
      if (z > 5.6 && z < 7.2 && ax >= 1.7 && ax < 2.7 && Math.abs(y) < 1) return [52, 56, 68];
      if (z > 3.4 && z <= 5.6 && Math.abs(ax - 2.2) < 0.4 && Math.abs(y) < 0.5) return [70, 76, 90];
      { const up = fr === 3, bz0 = up ? 5.4 : 2.4, bz1 = up ? 10 : 5.2; if (Math.abs(x - 2.5) < 0.32 && Math.abs(y + (up ? 1 : 0.7)) < 0.32 && z > bz0 && z < bz1) return z > bz1 - 1.6 ? E([120, 220, 255]) : [30, 30, 36]; }
      if (z >= 7 && z < 9.2 && ax < 1.15 && Math.abs(y) < 1.1) { if (y < -0.7 && Math.abs(z - 8.1) < 0.3) return E([255, 50, 40]); return z > 8.8 ? [60, 64, 78] : [90, 98, 114]; }
      if (Math.abs(x + 0.8) < 0.2 && Math.abs(y - 0.6) < 0.2 && z >= 9.2 && z < 10.4) return z > 10 ? E([255, 60, 50]) : [40, 42, 50];
      return null;
    },
    gunbot: fr => (x, y, z) => {                                // a two-legged gun platform: olive hull, amber sensor bar, twin barrels
      const st = fr === 1 ? 0.6 : fr === 2 ? -0.6 : 0, ax = Math.abs(x);
      if (z < 3) { for (const s of [-1, 1]) if (Math.abs(x - s * 1.4) < 0.5 && Math.abs(y - s * st - (z > 1.4 ? 0.5 : 0)) < 0.6) return z < 0.6 ? [36, 38, 46] : [84, 80, 60]; return null; }
      if (z < 6 && ax < 2 && Math.abs(y) < 1.6) { if (y < -1.2 && ax < 1.2 && Math.abs(z - 4.9) < 0.45) return E([255, 170, 40]); if (Math.abs(z - 3.3) < 0.25) return [40, 40, 34]; return (Math.floor(x * 1.2 + 9) + Math.floor(z)) % 5 === 0 ? [92, 90, 66] : [112, 108, 78]; }
      for (const s of [-1, 1]) if (Math.hypot(x - s * 1.3, z - 4) < 0.45 && y <= -1.6 && y > -4.2) return y < -3.7 ? (fr === 3 ? E([255, 230, 120]) : [20, 20, 22]) : [50, 52, 58];
      if (z >= 6 && z < 6.8 && ax < 0.9 && Math.abs(y - 0.4) < 0.9) return [70, 68, 52];
      if (Math.abs(x - 0.6) < 0.18 && Math.abs(y - 0.9) < 0.18 && z >= 6.8 && z < 8.4) return z > 8 ? E([255, 60, 50]) : [40, 42, 50];
      return null;
    },
    turret: fr => (x, y, z) => {                                // bolted to the floor: a post, a head, two barrels
      const r = Math.hypot(x, y);
      if (z < 0.8 && r < 2.2) return (Math.floor(Math.atan2(y, x) * 3 + 20) % 2) ? [200, 170, 40] : [30, 30, 34];
      if (z < 4 && r < 0.7) return [70, 74, 84];
      if (z >= 4 && z < 6.4 && Math.abs(x) < 1.5 && Math.abs(y) < 1.5) { if (y < -1.1 && Math.abs(x) < 0.5 && Math.abs(z - 5.2) < 0.4) return E([255, 50, 40]); return z > 6 ? [60, 64, 76] : [96, 100, 112]; }
      for (const s of [-1, 1]) if (Math.hypot(x - s * 0.8, z - 5) < 0.36 && y <= -1.5 && y > -4.2) return y < -3.7 ? (fr === 3 ? E([255, 230, 120]) : [16, 16, 18]) : [44, 46, 52];
      return null;
    },
    huntdrone: fr => (x, y, z) => {                             // four rotors, a red eye, a gun slung underneath
      if (box3(x, y, z, 1.3, 1.6, 3, 4.2)) return y < -1.2 && Math.abs(x) < 0.6 ? E([255, 50, 40]) : (z > 3.9 ? [50, 54, 64] : [30, 32, 40]);
      if (z > 3.5 && z < 3.85 && Math.abs(Math.abs(x) * 0.92 - Math.abs(y)) < 0.32 && Math.abs(x) < 2.5) return [60, 64, 74];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) if (z > 4 && z < 4.3 && Math.hypot(x - sx * 2.4, y - sy * 2.2) < 1.3) return (fr + (sx * sy > 0 ? 1 : 0)) % 2 ? [150, 156, 170, 150] : [100, 106, 120, 110];
      if (Math.hypot(x, z - 2.7) < 0.36 && y < -0.2 && y > -2.6) return [20, 20, 24];
      return null;
    },
    lullaby: fr => (x, y, z) => {                               // LULLABY: a black slab with a sleeping face made of light, and things in orbit
      const ax = Math.abs(x);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + fr * 0.5, ox = Math.cos(a) * 5.2, oy = Math.sin(a) * 3.2, oz = 7 + Math.sin(a * 2) * 2.4; if (Math.abs(x - ox) < 0.6 && Math.abs(y - oy) < 0.6 && Math.abs(z - oz) < 0.6) return E([150, 220, 255]); }
      if (ax > 3.4 || Math.abs(y) > 1 || z < 1.6 || z > 14) return null;
      if (y < -0.6) {
        for (const s of [-1, 1]) { const ex = x - s * 1.5, ez = z - 9.8; if (Math.abs(Math.hypot(ex, ez * 1.4) - 0.9) < 0.24 && ez < 0.1) return E([170, 230, 255]); }
        { const mz = z - 7.4; if (Math.abs(Math.hypot(x, mz * 1.2) - 1.5) < 0.22 && mz < -0.2 && ax < 1.3) return E([170, 230, 255]); }
        return (Math.floor(z * 3) + fr) % 9 === 0 ? [26, 34, 52] : [10, 12, 22];
      }
      return ax > 3.1 || z > 13.7 || z < 1.9 ? [70, 76, 92] : [22, 24, 34];
    },
  });
  SHAPE.peacekeeper = fr => { const f = SHAPE.pacifier(fr); return (x, y, z) => {   // the big one: white plating, a blue stripe, guns on the shoulders
    for (const s of [-1, 1]) if (Math.hypot(x - s * 3.7, z - 12.6) < 0.75 && y < 0.6 && y > -4.6) return y < -4.1 ? [16, 16, 18] : [50, 52, 60];
    const c = f(x / 1.6, y / 1.6, z / 1.6); if (!c) return null; if (c[4]) return c;
    if (Math.abs(z - 9.8) < 0.5 && Math.abs(x) < 2.7) return [40, 90, 200];
    return [Math.min(255, c[0] * 1.5 + 44), Math.min(255, c[1] * 1.5 + 44), Math.min(255, c[2] * 1.4 + 46)];
  }; };
  Object.assign(BOX, { pacifier: [3.2, 2.2, 10.8], gunbot: [2.6, 4.6, 8.8], turret: [2.6, 4.6, 6.8], huntdrone: [4, 3.8, 4.8], lullaby: [6.2, 4.2, 14.6], peacekeeper: [5.2, 5.2, 17.6] });
  Object.assign(FOE_COLS, { pacifier: ['#5a6072', '#ff3c32'], gunbot: ['#706c4e', '#ffaa28'], turret: ['#60646c', '#ff3228'], huntdrone: ['#32343c', '#ff3228'], lullaby: ['#aae6ff', '#0a0c16'], peacekeeper: ['#d8dce6', '#2a5ac8'] });
  // ---- deeper.js: six more people in charge, each a recoloured relative of somebody you have met
  { const look = (name, bases, fn, cols) => { const base = bases.find(b => SHAPE[b] && BOX[b]); if (!base) throw new Error('no shape for ' + name); SHAPE[name] = tintShape(base, c => c.length > 3 ? c : fn(c).map(v => Math.max(0, Math.min(255, v)))); BOX[name] = BOX[base]; FOE_COLS[name] = cols; };
    look('adjuster', ['manager', 'forecaster'], c => [c[0] * 0.55 + 20, c[1] * 0.62 + 40, c[2] * 0.6 + 44], ['#3a5a5c', '#e8f0f0']);
    look('archivist', ['forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.7 + 10, v * 0.82 + 24, v * 0.7 + 18]; }, ['#4a6a56', '#b8ffd8']);
    look('loadmaster', ['mixer', 'giant'], c => [c[0] * 0.9 + 50, c[1] * 0.82 + 34, c[2] * 0.4], ['#c8a030', '#2a2a2e']);
    look('starpriest', ['giant', 'keystone'], c => [c[0] * 0.9 + 46, c[1] * 0.78 + 30, c[2] * 0.42 + 6], ['#d0a84a', '#3a2a14']);
    look('lastcitizen', ['keystone', 'giant'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.62 + 30, v * 0.5 + 20, v * 0.42 + 14]; }, ['#6a4a34', '#ffb060']);
    look('surgeon', ['herdsman', 'manager'], c => [c[0] * 0.5 + 120, c[1] * 0.5 + 124, c[2] * 0.5 + 126], ['#e0e6ea', '#c83232']);
    look('lunadirector', ['manager', 'forecaster'], c => [c[0] * 0.5 + 40, c[1] * 0.45 + 30, c[2] * 0.45 + 30], ['#4a2a2a', '#f0e0c0']);   // moon.js: the Director, in a polo neck
    look('townclerk', ['manager', 'forecaster'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.55 + 50, v * 0.55 + 52, v * 0.55 + 60]; }, ['#6a6c78', '#e8e8f0']);   // bramwick.js: the Town Clerk, grey all through
    look('docvitality', ['manager', 'forecaster'], c => [c[0] * 0.4 + 40, c[1] * 0.5 + 110, c[2] * 0.4 + 60], ['#2a8a4a', '#fff8e0']);   // wintershot.js: Doc Vitality, in his brand green
    look('colonel', ['mibboss', 'manager'], c => [c[0] * 0.5 + 60, c[1] * 0.55 + 66, c[2] * 0.4 + 30], ['#6a6a3a', '#e8d070']);   // zone51.js: the Colonel, in olive
    look('cirrus', ['herdsman', 'manager'], c => [c[0] * 0.4 + 96, c[1] * 0.45 + 128, c[2] * 0.45 + 150], ['#a8c8e0', '#5ad0ff']);   // airbase.js: the chief scientist, out of his coat
    if (!BOX.labcoat) BOX.labcoat = BOX.staff || BOX.civ;
    // grid.js: the workers of the Grid (grey, and a little green), and the four people who run its towers
    look('commuter', ['suit'], c => [c[0] * 0.5 + 72, c[1] * 0.55 + 84, c[2] * 0.5 + 78], ['#8a9a90', '#d8e8dc']);
    look('recruiter', ['manager', 'forecaster'], c => [c[0] * 0.5 + 90, c[1] * 0.5 + 70, c[2] * 0.5 + 30], ['#c89a3a', '#fff0c0']);
    look('spokesperson', ['announcer', 'forecaster'], c => [c[0] * 0.6 + 70, c[1] * 0.6 + 76, c[2] * 0.6 + 96], ['#aab4d8', '#ffffff']);
    look('formulary', ['drhush', 'mixer', 'giant'], c => [c[0] * 0.6 + 30, c[1] * 0.7 + 70, c[2] * 0.6 + 50], ['#5ac890', '#e8fff0']);
    // clones.js: the unfinished, the earlier yous, and three people in charge of them
    look('blank', ['suit'], c => [c[0] * 0.25 + 178, c[1] * 0.25 + 172, c[2] * 0.25 + 166], ['#e8e2da', '#b8b0a8']);
    look('echo', ['hero'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.7 + c[0] * 0.2 + 14, v * 0.7 + c[1] * 0.2 + 16, v * 0.7 + c[2] * 0.2 + 22]; }, ['#8a8c96', '#d8dae2']);
    look('issue8', ['hero'], c => [c[0] * 0.9 + 26, c[1] * 0.78, c[2] * 0.74], ['#b85a4a', '#ffe0c0']);
    look('registrar', ['drhush', 'forecaster'], c => [c[0] * 0.6 + 60, c[1] * 0.66 + 84, c[2] * 0.6 + 80], ['#8ad0c0', '#f0fff8']);
    look('gardener', ['mixer', 'giant'], c => [c[0] * 0.5 + 30, c[1] * 0.7 + 60, c[2] * 0.5 + 20], ['#4a9a50', '#d8ffc8']);
    look('director12', ['forecaster', 'manager'], c => [c[0] * 0.55 + 40, c[1] * 0.6 + 60, c[2] * 0.6 + 96], ['#5a8ac8', '#e8f4ff']);
    look('versionone', ['lullaby'], c => [c[0] * 0.7 + 80, c[1] * 0.6 + 50, c[2] * 0.4 + 10], ['#ffb040', '#1a0e04']);
    look('underwriter', ['archivist', 'forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.62 + 52, v * 0.5 + 34, v * 0.34 + 18]; }, ['#5a4628', '#ffd890']);   // (endgame.js: the one at the bottom of the line, in old ledger brown)
    look('fancier', ['detective', 'farmer', 'suit'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.55 + 40, v * 0.6 + 44, v * 0.5 + 34]; }, ['#5a6450', '#c8d8b0']);   // (spray.js: the pigeon fancier, in loft green)
    look('receiver', ['archivist', 'forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.5 + 70, v * 0.5 + 72, v * 0.5 + 78]; }, ['#7a7c86', '#d84a3a']);   // (transfer.js: the Receiver, all grey, a red stamp-pad hand)
    look('moderator', ['announcer', 'forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.5 + 52, v * 0.55 + 62, v * 0.5 + 58]; }, ['#5a6a64', '#9affc0']);   // (doubles.js: the Moderator, raincoat grey, a green online light)
    look('dutysgt', ['manager', 'forecaster'], c => [c[0] * 0.4 + 30, c[1] * 0.42 + 40, c[2] * 0.5 + 80], ['#24305a', '#e8d070']);   // (blueline.js: the Duty Sergeant, police navy, a brass badge)
    look('draughtsman', ['archivist', 'forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.4 + 40, v * 0.6 + 110, v * 0.45 + 70]; }, ['#3a8a5a', '#8dffb4']);   // (mirrors.js: the Draughtsman, render green, a pen on a cord)
    look('panopticon', ['lullaby', 'versionone'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.45 + 120, v * 0.45 + 126, v * 0.45 + 134]; }, ['#e8eef8', '#ff3a3a']);   // (hush.js: the Panopticon, white plastic and one red eye)
    look('rainmaker', ['cloudmaker', 'forecaster', 'manager'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.5 + 60, v * 0.7 + 70, v * 0.25 + 20]; }, ['#a8c83c', '#e8ffb0']);   // (acid.js: the Rainmaker, sulphur yellow-green)
    // ---- foes2.js: the new enemies (people face -y; a person's `extra` is drawn in their hands, on their back or in front)
    const shieldX = (col, z0, z1, w) => (x, y, z, up) => (!up && y < -1.12 && y > -1.5 && Math.abs(x + 0.15) < w && z > z0 && z < z1) ? (Math.abs(z - (z1 - 0.9)) < 0.22 ? [236, 236, 240] : Math.abs(x + 0.15) > w - 0.2 || z < z0 + 0.25 || z > z1 - 0.25 ? [40, 44, 56] : col) : null;
    const visor = (shell, glass) => (x, y, hz) => { const r = Math.hypot(x, y, hz * 0.95); if (r < 1.42 && r > 1.08 && hz > -0.2) return y < -0.7 && hz < 0.55 && hz > 0.0 ? glass : shell; return null; };
    Object.assign(SHAPE, {
      riotcop: civ({ body: [30, 36, 56], legs: [24, 28, 40], arm: [30, 36, 56], shoe: [14, 14, 16], hair: [30, 26, 22], hat: visor([28, 32, 46], [120, 170, 210, 200]), bw: 1.25, extra: shieldX([140, 180, 210, 170], 1.0, 5.8, 1.35) }),
      taser: civ({ bodyFn: (x, y, z) => (Math.abs(z - 4.2) < 0.22 || Math.abs(z - 5.2) < 0.22) ? [220, 220, 230] : [196, 214, 40], legs: [28, 32, 48], arm: [44, 52, 80], hair: [60, 40, 30], hat: capHat([28, 34, 56]),
        extra: (x, y, z, up) => (!up && x > 1.2 && x < 1.65 && y < -0.2 && y > -1.3 && Math.abs(z - 3.4) < 0.24) ? (y < -1.05 ? E([120, 220, 255]) : [230, 200, 30]) : null }),
      radioguard: civ({ bodyFn: (x, y, z) => (y < -0.6 && Math.abs(z - 4.8) < 0.3) ? [230, 190, 40] : [26, 26, 30], legs: [26, 26, 30], arm: [26, 26, 30], hair: [40, 30, 24], style: 'slick',
        extra: (x, y, z, up) => (x < -1.05 && x > -1.45 && Math.abs(y + 0.2) < 0.25 && z > 4.6 && z < 6.6) ? (z > 6.3 ? E([255, 70, 60]) : [20, 20, 22]) : null }),
      marksman: civ({ body: [70, 74, 70], legs: [50, 54, 50], arm: [70, 74, 70], hair: [40, 34, 30], hat: capHat([40, 44, 40]), glasses: [10, 10, 14],
        extra: (x, y, z, up) => (!up && x > 1.15 && x < 1.55 && y < 0.6 && y > -3.2 && Math.abs(z - 3.9) < 0.2) ? (y < -2.9 ? [10, 10, 12] : y > 0.1 ? [80, 60, 40] : [30, 30, 34]) : null }),
      collector: civ({ bodyFn: (x, y, z) => (y < -0.6 && Math.abs(x) < 0.3 && z > 3.6) ? [200, 40, 50] : [44, 40, 36], legs: [44, 40, 36], arm: [44, 40, 36], skin: SKIN2, hair: [30, 26, 22], hat: brimHat([30, 28, 26], 1.0), bw: 1.45, scale: 1.24,
        extra: (x, y, z, up) => (!up && x < -1.3 && x > -1.6 && y < -0.1 && y > -1.3 && z > 2.6 && z < 4.2) ? (Math.abs(z - 3.9) < 0.1 ? [200, 40, 50] : [236, 230, 210]) : null }),
      k9: fr => (x, y, z) => {                                      // a police dog: black and tan, a vest that says K9
        const sw = fr === 1 ? 0.45 : fr === 2 ? -0.45 : 0, ax = Math.abs(x);
        const by = (y - 0.2) / 1.9, bz = (z - 2.6) / 0.75;
        if (ax / 0.95 * (ax / 0.95) + by * by + bz * bz < 1) return (Math.abs(y - 0.1) < 0.8 && z > 2.5) ? (Math.abs(y - 0.1) < 0.55 && z > 3.05 && ax < 0.45 ? [240, 240, 240] : [40, 50, 90]) : z > 3.0 ? [26, 22, 20] : [170, 120, 60];
        if (Math.hypot(x, y + 2.05, z - 3.5) < 0.78) { if (y < -2.5 && ax > 0.25 && ax < 0.55 && Math.abs(z - 3.75) < 0.14) return [10, 8, 8]; return z > 3.6 ? [26, 22, 20] : [170, 120, 60]; }
        if (ax < 0.36 && y < -2.4 && y > -3.15 && z > 3.0 && z < 3.5) return y < -2.95 ? [10, 8, 8] : [170, 120, 60];
        if (ax > 0.25 && ax < 0.6 && Math.abs(y + 1.85) < 0.2 && z > 4.0 && z < 4.7) return [26, 22, 20];
        for (const [lx, ly] of [[-0.5, -1.15 + sw], [0.5, -1.15 - sw], [-0.5, 1.35 - sw], [0.5, 1.35 + sw]]) if (Math.hypot(x - lx, y - ly) < 0.3 && z < 2.2) return z < 0.4 ? [30, 24, 20] : [150, 104, 52];
        if (ax < 0.22 && y > 1.9 && y < 2.9 && z > 2.8 + (y - 1.9) * 0.5 && z < 3.3 + (y - 1.9) * 0.5) return [26, 22, 20];
        return null;
      },
      riotbot: fr => { const f = SHAPE.pacifier(fr); return (x, y, z) => (y < -1.3 && y > -1.75 && Math.abs(x + 0.3) < 1.9 && z > 1.2 && z < 7.4) ? (Math.abs(z - 6.2) < 0.25 ? [240, 240, 240] : Math.abs(x + 0.3) > 1.65 || z < 1.45 || z > 7.15 ? [40, 44, 56] : [120, 170, 210, 190]) : f(x, y, z); },
      mine: fr => (x, y, z) => { const r = Math.hypot(x, y); if (z < 0.55 && r < 1.35) return r < 0.32 && z > 0.3 ? E(fr % 2 ? [255, 40, 30] : [120, 20, 16]) : (r > 1.1 ? [50, 52, 58] : [80, 84, 92]); if (z < 0.75 && r < 0.4) return E(fr % 2 ? [255, 40, 30] : [120, 20, 16]); return null; },
      scout: fr => (x, y, z) => {                                   // a scout probe: a small saucer with a green ring that turns
        const r = Math.hypot(x, y), zc = z - 3.2;
        if (Math.abs(zc) < 0.32 && r < 1.7) { const a = Math.atan2(y, x) + fr * 0.8; return r > 1.35 ? (Math.floor((a + 7) * 1.6) % 2 ? E([120, 255, 150]) : [150, 156, 168]) : [178, 184, 196]; }
        if (zc >= 0.32 && Math.hypot(x, y, zc - 0.32) < 0.85) return [200, 240, 230, 200];
        if (zc < -0.32 && zc > -0.6 && r < 0.6) return E([160, 255, 180]);
        return null;
      },
    });
    Object.assign(BOX, { riotcop: [3.0, 3.4, 11], taser: [3.0, 3.4, 11], radioguard: [3.0, 3.4, 11], marksman: [3.0, 4.6, 11], collector: [3.8, 4.4, 13.6], k9: [1.3, 3.4, 4.8], riotbot: BOX.pacifier, mine: [1.6, 1.6, 1.2], scout: [1.9, 1.9, 4.6] });
    Object.assign(FOE_COLS, { riotcop: ['#1e2438', '#8cb4d2', '#c6926a'], taser: ['#c4d628', '#2c3450'], radioguard: ['#1a1a1e', '#e6be28'], marksman: ['#464a46', '#1e1e22'], collector: ['#2c2824', '#c82832'],
      k9: ['#1a1614', '#aa783c', '#28325a'], riotbot: ['#4e5a72', '#78aad2'], mine: ['#50545a', '#ff281e'], scout: ['#b2b8c4', '#78ff96'] });
    look('kamidrone', ['huntdrone'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.7 + 150, v * 0.6 + 116, v * 0.2 + 10]; }, ['#e6c41e', '#1a1a1a']);
    look('medidrone', ['huntdrone'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.3 + 196, v * 0.3 + 204, v * 0.3 + 198]; }, ['#eef0ee', '#3cc864']);
    look('minelayer', ['rover'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.45 + 140, v * 0.3 + 70, v * 0.15 + 10]; }, ['#e07818', '#2a2a2e']);
    look('spitter', ['lizard'], c => [c[0] * 0.8 + 70, c[1] * 0.85 + 40, c[2] * 0.4], ['#b4c83c', '#ffe050']);
    look('chameleon', ['lizard'], c => [c[0] * 0.4 + 20, c[1] * 0.7 + 50, c[2] * 0.9 + 70], ['#3c8ca0', '#a050c8']);
    look('blinkgrey', ['grey'], c => [c[0] * 0.6 + 70, c[1] * 0.7 + 80, Math.min(255, c[2] * 0.7 + 110)], ['#a8d8f0', '#e8ffff']);
    { const b = SHAPE.draco ? 'draco' : 'lizard'; SHAPE.brute = fr => scaled(recol(SHAPE[b](fr), c => c.length > 3 ? c : [c[0] * 0.5 + 20, c[1] * 0.7 + 30, c[2] * 0.45 + 10]), 1.3); const B0 = BOX[b] || BOX.lizard; BOX.brute = [B0[0] * 1.3, B0[1] * 1.3, B0[2] * 1.3]; FOE_COLS.brute = ['#2c5028', '#6e4628']; }
    SHAPE.tallgrey = fr => scaled(recol(SHAPE.grey(fr), c => c.length > 3 ? c : [c[0] * 0.8 + 40, c[1] * 0.65 + 20, Math.min(255, c[2] * 0.8 + 70)]), 1.45); BOX.tallgrey = BOX.grey.map(v => v * 1.45); FOE_COLS.tallgrey = ['#a08cd2', '#e8dcff'];
    // the dead line: passengers and staff of the 11:58 (you can see through all of them), and the man who feeds the fire
    const pale = c => [c[0] * 0.45 + 92, c[1] * 0.5 + 118, Math.min(255, c[2] * 0.45 + 150), 156];
    look('ghostgranny', ['granny'], pale, ['#b8e4f4', '#e8fbff']); look('ghostgent', ['suit'], pale, ['#b8e4f4', '#e8fbff']); look('ghostguard', ['mailman', 'guard'], pale, ['#b8e4f4', '#e8fbff']);
    look('ghostsignal', ['janitor', 'guard'], pale, ['#b8e4f4', '#e8fbff']);
    look('lostfare', ['guest', 'suit'], c => [c[0] * 0.4 + 80, c[1] * 0.5 + 110, Math.min(255, c[2] * 0.45 + 140), 170], ['#9ad0e8', '#e8fbff']);
    look('ghostporter', ['porter', 'butler', 'guard'], c => [c[0] * 0.45 + 70, c[1] * 0.5 + 96, Math.min(255, c[2] * 0.5 + 132), 176], ['#8ab8d8', '#e8fbff']);
    look('stoker', ['mixer', 'giant'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.5 + 34 + (v > 150 ? 110 : 0), v * 0.4 + 22 + (v > 150 ? 50 : 0), v * 0.36 + 20]; }, ['#3a2a24', '#ff8a30']);
    look('heir', ['lullaby'], c => { const v = (c[0] + c[1] + c[2]) / 3; return [v * 0.3 + 168, v * 0.3 + 172, v * 0.3 + 182]; }, ['#e8ecf4', '#ff2a3a']);   // successor.js: HEIR, white plastic and one red light
    look('teller', ['cfo', 'forecaster'], c => [c[0] * 0.7 + 40, c[1] * 0.62 + 30, c[2] * 0.4 + 10], ['#a8823a', '#ffe0a0']); }
  SHAPE.castaway = SHAPE.grey; BOX.castaway = BOX.grey;
  Object.assign(FOE_COLS, { castaway: ['#a8b0b6', '#0a0a0e'], grey: ['#a8b0b6', '#0a0a0e'], orb: ['#8cffaa', '#e8ffe8'], letter: ['#eee8d8', '#c83232'], postghost: ['#9ab4e0', '#ffffff'], hologhost: ['#8cf0c0', '#ffffff'], fogwisp: ['#ced6e0', '#ffffff'],
    frostdrone: ['#96dcff', '#283c50'], sparkdrone: ['#ffe65a', '#283228'], stoneguard: ['#96928a', '#76726a'], hazmat: ['#e8c828', '#3c5460'], snowcrew: ['#e86e28', '#f4f4f0'], tech: ['#e67828', '#fadc28'] });
  R.hitstop = 0;
  R.onEvent = function (e, g) {
    const p = g.p;
    switch (e.type) {
      case 'map': R.reset(g); break;
      case 'swing': if (e.combo === 3) { fx.push({ kind: 'shock', x: e.x + Math.cos(e.a) * 7, y: e.y + Math.sin(e.a) * 7, r: 9, col: '#ffe680', t: 0, life: 0.22 }); sparks(e.x + Math.cos(e.a) * 8, e.y + Math.sin(e.a) * 8, 6, '#ffe680', 40, 5); } break;
      case 'perfect': float(e.x, e.y, 'PERFECT!', '#7ef0ff', 1.3, 1.0, 14); sparks(e.x, e.y, 14, '#7ef0ff', 50, 6); fx.push({ kind: 'shock', x: e.x, y: e.y, r: 12, col: '#7ef0ff', t: 0, life: 0.3 }); R.hitstop = Math.max(R.hitstop, 0.14); flash = Math.max(flash, 0.25); flashCol = '#7ef0ff'; break;
      case 'spin': for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; puff(p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, { kind: 'spark', z: 4, vx: Math.cos(a + 1.6) * 40, vy: Math.sin(a + 1.6) * 30, life: 0.25, col: '#fff6c0' }); } break;
      case 'charged': sparks(p.x, p.y, 8, '#ffe680', 30, 9); break;
      case 'trainhorn': if (e.near) shake = Math.max(shake, 2); break;
      case 'hit': if (e.dmg > 0) float(e.x + (Math.random() - 0.5) * 4, e.y, (e.tag === 'crit' ? 'CRIT ' : '') + e.dmg, e.tag === 'crit' ? '#ff7af0' : e.tag === 'fin' ? '#ffd23f' : '#ffffff', e.tag ? 1.15 : 0.85, 0.6, 11);
        if (e.tag === 'fin') { shake = Math.max(shake, 2.5); R.hitstop = Math.max(R.hitstop, 0.06); } if (e.tag === 'crit') { shake = Math.max(shake, 3); R.hitstop = Math.max(R.hitstop, 0.08); sparks(e.x, e.y, 10, '#ff7af0', 60, 5); }
        sparks(e.x, e.y, e.boss ? 10 : 7, e.boss ? '#ffe680' : '#ffffff', 50, 4); fx.push({ kind: 'pow', x: e.x, y: e.y, t: 0, life: 0.14 }); R.hitstop = Math.max(R.hitstop, e.boss ? 0.06 : 0.035); if (e.boss) shake = Math.max(shake, 2.5); break;
      case 'kill': cubes(e.x, e.y, 12, FOE_COLS[e.kind] || ['#888'], 40); dust(e.x, e.y, 6, 18); float(e.x, e.y, 'POOF', '#ffffff', 1, 0.6, 8); break;
      case 'bossdead': cubes(e.x, e.y, 40, FOE_COLS[e.kind] || ['#888'], 70); dust(e.x, e.y, 20, 40); shake = Math.max(shake, 7); flash = 0.6; flashCol = '#ffffff'; R.hitstop = 0.25; float(e.x, e.y, e.name + ' DOWN!', '#ffd23f', 1.4, 2.2, 16); break;
      case 'hurt': flash = Math.max(flash, 0.35); flashCol = '#ff2a3a'; shake = Math.max(shake, 3.5); sparks(e.x, e.y, 6, '#ff6a6a', 40); R.hitstop = Math.max(R.hitstop, 0.05); break;
      case 'down': shake = 6; flash = 0.7; flashCol = '#000000'; break;
      case 'drink': float(e.x, e.y, 'GULP! SAVED!', '#9dff7a', 1.2, 1.4, 12); sparks(e.x, e.y, 14, '#9dff7a', 40, 6); break;
      case 'break': cubes(e.x, e.y, 9, BREAK_COLS[e.kind] || ['#999'], 35); dust(e.x, e.y, 4, 14); break;
      case 'chip': sparks(e.x, e.y, 3, '#e8e0d0', 25, 3); break;
      case 'coin': float(e.x, e.y, '+$' + e.n, '#ffd23f', 1, 0.8, 4); break;
      case 'heal': float(p.x, p.y, '+' + (e.n >= 99 ? 'FULL' : e.n / 2), '#ff7a8a', 1, 0.9, 12); break;
      case 'clue': float(p.x, p.y, 'EVIDENCE!', '#7ef0ff', 1.3, 1.4, 14); sparks(p.x, p.y, 12, '#7ef0ff', 40, 10); break;
      case 'flash': flashT = 0.45; flash = Math.max(flash, 0.55); flashCol = '#ffffff'; break;
      case 'stunned': break;
      case 'reveal': cubes(e.x, e.y, 10, ['#eeeef2', '#d8c8a0', '#62b056'], 30, 6); sparks(e.x, e.y, 10, '#9dff7a', 40, 8); shake = Math.max(shake, 2); faceOff(e); break;
      case 'unmask': { const UF = C.foes[e.kind] || {}, uc = UF.underCol || '#9dff7a'; sparks(e.x, e.y, 12, uc, 44, 8); shake = Math.max(shake, 2.5); R.hitstop = Math.max(R.hitstop, 0.08); faceOff(e); float(e.x, e.y, UF.underCry || 'HSSSS!', uc, 1.2, 1.1, 12); break; }
      case 'say': case 'hey': if (e.text) float(e.x, e.y, e.text, e.type === 'hey' ? '#ffd23f' : '#e8f0ff', 0.9, 1.5, 13); break;
      case 'shot': sparks(e.x + Math.cos(e.a) * 4, e.y + Math.sin(e.a) * 4, 3, e.kind === 'card' ? '#ffffff' : '#ffe680', 25, 4); break;
      case 'slam': fx.push({ kind: 'shock', x: e.x, y: e.y, r: e.r, col: '#ff9a6a', t: 0, life: 0.35 }); dust(e.x, e.y, 14, 40); shake = Math.max(shake, 5); break;
      case 'thud': dust(e.x, e.y, 12, 30); shake = Math.max(shake, 5); float(e.x, e.y, 'BONK', '#ffd23f', 1.2, 1, 12); break;
      case 'clank': sparks(e.x, e.y, 6, '#ffffff', 50, 5); float(e.x, e.y, e.shield ? 'CLANK' : 'TINK', '#c8d8ff', 1, 0.6, 10); break;
      case 'deflect': sparks(e.x, e.y, 6, '#ffffff', 50, 4); break;
      case 'block': sparks(e.x, e.y, 8, '#c8d8ff', 50, 4); break;
      case 'splash': sparks(e.x, e.y, 12, '#7e9ca8', 40, 6); break;
      case 'summon': sparks(e.x, e.y, 18, '#e8e2d0', 60, 6); break;
      case 'wade': sparks(e.x, e.y, 5, '#7e9ca8', 30, 4); break;
      case 'reflect': sparks(e.x, e.y, 10, '#e8f8ff', 70, 5); break;
      case 'dig': sparks(e.x, e.y, 16, '#a07848', 45, 6); sparks(e.x, e.y, 8, '#fff6c0', 30, 6); break;
      case 'phase': flash = 0.8; flashCol = '#ffffff'; shake = 7; cubes(e.x, e.y, 26, ['#e8b88c', '#22304e', '#56a85a'], 50, 8); R.hitstop = 0.2; break;
      case 'core': shake = Math.max(shake, 4); break;
      case 'knocked': shake = Math.max(shake, 5); sparks(e.x, e.y, 20, '#ff3a7a', 60, 8); break;
      case 'summon': case 'phantom': sparks(e.x, e.y, 10, e.type === 'phantom' ? '#c46bff' : '#dce6f0', 30, 5); break;
      case 'vanish': sparks(e.x, e.y, 12, '#c46bff', 30, 6); break;
      case 'door': dust(e.x, e.y, 6, 16); shake = Math.max(shake, 1.5); break;
      case 'unlock': case 'chest': sparks(e.x, e.y, 14, '#ffd23f', 40, 6); break;
      case 'secret_fx': break;
      case 'sensor': sparks(e.x, e.y, 8, '#7ef0ff', 30, 6); break;
      case 'hack': sparks(e.x, e.y, 24, '#7dffa0', 50, 7); break;
      case 'ghosted': flash = Math.max(flash, 0.5); flashCol = '#a8e8ff'; float(e.x, e.y, 'COLD', '#d8fbff', 1.2, 1.4, 12); break;
      case 'spotted': sparks(e.x, e.y, 14, '#ff4040', 40, 6); break;
      case 'solved': float(p.x, p.y, 'CLICK!', '#7ef0ff', 1.3, 1.4, 14); break;
      case 'hum': fx.push({ kind: 'shock', x: p.x, y: p.y, r: 9, col: '#c46bff', t: 0, life: 0.4 }); shake = Math.max(shake, 2); break;
      case 'roll': dust(e.x, e.y, 4, 12); break;
      case 'tele': break;
      case 'pry': cubes(e.x, e.y, 12, e.kind === 'boards' ? ['#a07040', '#8a6038', '#c08850'] : ['#9a8a7a', '#7a6a5a'], 40, 5); dust(e.x, e.y, 8, 20); shake = Math.max(shake, 2); if (LV) LV.dirty = true; break;
      case 'secret': if (LV) LV.dirty = true; cubes(e.x, e.y, 16, ['#b4aa96', '#968c78'], 40, 6); float(e.x, e.y, 'A SECRET!', '#c46bff', 1.3, 1.8, 10); break;
      case 'push': dust(e.x, e.y, 5, 14); break;
      case 'plate': sparks(e.x, e.y, 16, '#ffd23f', 40, 2); shake = Math.max(shake, 2.5); float(e.x, e.y, 'CLICK', '#ffd23f', 1.2, 1.2, 6); break;
      case 'tvbreak': case 'tvback': for (let i = 0; i < 16; i++) puff(e.x + (Math.random() - 0.5) * 8, e.y + (Math.random() - 0.5) * 4, { kind: 'spark', z: 2 + Math.random() * 12, vx: (Math.random() - 0.5) * 30, vy: 0, vz: 0, life: 0.4, drag: 0.8, col: Math.random() < 0.5 ? '#ffffff' : '#8890a8' }); if (e.type === 'tvback') shake = Math.max(shake, 2); break;
    }
  };
  function stepParts(dt) {
    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vy *= k; p.r += p.gr * dt;
      if (p.kind === 'spark' || p.kind === 'cube' || p.kind === 'mask') { p.vz -= 120 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.3; if (p.kind === 'mask') { p.vx *= 0.5; p.vy *= 0.5; if (Math.abs(p.vz) < 6) p.vz = 0; } } }
      if (p.kind === 'mask' && p.lt == null && p.z === 0 && p.vz === 0) { p.lt = p.t; p.rot = Math.random() * TAU; p.vx = p.vy = 0; p.life = p.t + 12.5; }
      if (p.kind === 'mask' && p.lt != null) {
        const pr = maskPr(p); let gone = 0; for (let r = 0; r < MR; r++) for (let k = 0; k < MC; k++) if (!maskHole(k, r) && maskThr(p, k, r) <= pr) gone++;
        for (let i = p.gone || 0; i < gone; i++) puff(p.x + (Math.random() - 0.5) * 4, p.y + (Math.random() - 0.5) * 5, { kind: 'dust', r: 0.7 + Math.random() * 0.6, gr: 1.4, vx: (Math.random() - 0.5) * 6, vy: -3 - Math.random() * 4, life: 1.5, col: '#b8a890' });
        p.gone = gone;
      }
    }
    parts = parts.filter(p => p.t < p.life); if (parts.length > 600) parts.splice(0, parts.length - 600);
    for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < f.life);
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.life);
  }
  function drawParts(layer) {
    for (const p of parts) {
      const isFloor = p.kind === 'dust' || (p.kind === 'mask' && p.lt != null); if (isFloor !== (layer === 'floor')) continue;
      const x = X(p.x), y = Y(p.y) - p.z * S * ZK, u = p.t / p.life;
      if (p.kind === 'dust') { ctx.globalAlpha = (1 - u) * 0.5; disc(x, y, p.r * S * 0.6, '#efe6d0'); }
      else if (p.kind === 'mask' && p.lt != null) drawMask(ctx, p, (wx, wy, wz) => [X(wx), Y(wy) - wz * S * ZK]);
      else if (p.kind === 'mask') {
        ctx.globalAlpha = p.life - p.t < 1 ? Math.max(0, p.life - p.t) : 1;
        const air = p.z > 0.05 || p.vz !== 0, sx = air ? Math.abs(Math.cos(p.t * p.spin)) : 1, w = Math.max(1, Math.round(4.6 * S * sx)), h = Math.round((air ? 5.4 : 3.6) * S);
        const x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
        ctx.fillStyle = '#10121e'; ctx.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); ctx.fillStyle = p.col; ctx.fillRect(x0, y0, w, h);
        if (sx > 0.45) { ctx.fillStyle = '#141018'; const ey = y0 + Math.round(h * 0.35); const es = Math.max(1, Math.round(S * 0.9)); ctx.fillRect(Math.round(x - w * 0.3), ey, es, es); ctx.fillRect(Math.round(x + w * 0.3) - es, ey, es, es); ctx.fillStyle = '#b04a4a'; ctx.fillRect(Math.round(x - w * 0.22), y0 + Math.round(h * 0.72), Math.max(1, Math.round(w * 0.44)), 1); }
        ctx.globalAlpha = 1;
      }
      else if (p.kind === 'cube') { ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1; ctx.fillStyle = '#10121e'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); ctx.fillStyle = p.col; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
      else { ctx.globalAlpha = 1 - u * 0.5; ctx.fillStyle = p.col || '#fff'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
    }
    ctx.globalAlpha = 1;
  }

  R.reset = function (g) { AMB = null; parts = []; floats = []; fx = []; shake = 0; G = g; LV = null; R.hitstop = 0; camInit = false; lastPX = lastPY = null; };

  // ---------------------------------------------------------------- the frame
  // ui: { cam: {x, y} (title screen pan), hide (hide the hero) }
  R.draw = function (g, dt, ui) {
    const E = g && g.mc && g.mc.elev, lifted = [];
    if (E && E.any) {
      const lift = o => { const z = o.el || 0; if (z) { const k = z * ZK; o.y -= k; o._zk = k; lifted.push(o); } };
      lift(g.p); for (const o of g.objs) if (o.k !== 'zone') lift(o); for (const f of g.foes) lift(f); for (const k of g.pickups) lift(k); for (const s of g.shots) lift(s); for (const r of g.rings) lift(r);
    }
    try { drawFrame(g, dt, ui); } finally { for (const o of lifted) { o.y += o._zk; o._zk = 0; } }
  };
  function drawFrame(g, dt, ui) {
    frameF += Math.min(0.1, dt || 1 / 60) * 60; const pf = frame; frame = Math.floor(frameF); fresh = frame !== pf; ui = ui || {};      // animations keep time by the clock, not by the screen: the same speed at 60, 120 or 30 frames a second
    if (G !== g) R.reset(g);
    if (!LV || LV.mapId !== g.mapId || LV.S !== S || LV.g !== g || LV.night !== Gm().isNight(g)) mapLV(g);      // windows light up at dusk: the walls are painted again
    else if (LV.dirty) { LV.chunks.clear(); LV.dirty = false; }
    LV.baked = 0;
    const p = g.p, mc = g.mc, mapW = mc.w * T, mapH = mc.h * T, vw = W / S, vh = H / S;
    // camera: follow the hero, lean ahead, clamp to the map (a level is one place: the camera walks through its doorways with you)
    const E0 = mc.elev && mc.elev.any ? mc.elev : null;
    const pdx = lastPX == null ? 0 : p.x - lastPX, pdy = lastPY == null ? 0 : p.y - lastPY, jump = Math.hypot(pdx, pdy) > 40; lastPX = p.x; lastPY = p.y;
    const vx = dt > 0 && !jump ? pdx / dt : 0, vy = dt > 0 && !jump ? pdy / dt : 0, spd = Math.hypot(vx, vy);
    // (a little lean toward where you are walking, and it stays there when you stop: it used to be 14 and to drift back, so stopping slid the view and turning round swept it)
    { const k = Math.min(1, spd / 36), mv = spd > 4, aimX = mv ? vx / spd * 8 * k : leanX, aimY = mv ? vy / spd * 5 * k : leanY;
      const e = Math.min(1, dt * 1.1); leanX += (aimX - leanX) * e; leanY += (aimY - leanY) * e; if (!camInit || jump) { leanX = 0; leanY = 0; } }
    let tx = ui.cam ? ui.cam.x : p.x + leanX, ty = ui.cam ? ui.cam.y : p.y + leanY - (E0 ? (p.el || 0) * ZK : 0);
    let bx0 = 0, by0 = -LV.hmax / S, bx1 = mapW, by1 = mapH;
    tx = (bx1 - bx0) <= vw ? (bx0 + bx1) / 2 : clamp(tx, bx0 + vw / 2, bx1 - vw / 2);
    ty = (by1 - by0) <= vh ? (by0 + by1) / 2 : clamp(ty, by0 + vh / 2, by1 - vh / 2);
    if (!camInit || jump) { camX = tx; camY = ty; camVX = camVY = 0; camInit = true; }   // (a new map, a teleport: no slide-in)
    else { const st = ui.cam ? 0.35 : 0.1; [camX, camVX] = damp(camX, tx, camVX, st, dt); [camY, camVY] = damp(camY, ty, camVY, st, dt); }
    shake = Math.max(0, shake - dt * 14); flash = Math.max(0, flash - dt * 2.4); flashT = Math.max(0, flashT - dt);
    const sk = root.RH_SETTINGS && root.RH_SETTINGS.shake === false ? 0 : shake;
    ax0 = Math.round(camX * S - W / 2 + (sk ? (Math.random() - 0.5) * sk : 0)); ay0 = Math.round(camY * S - H / 2 + (sk ? (Math.random() - 0.5) * sk : 0));
    stepParts(dt);
    ctx.fillStyle = '#0a0b14'; ctx.fillRect(0, 0, W, H);
    // floor, water, foam: the chunks in view (and the wall strips that rise into view from below)
    const gx = Math.round(X(0)), gy = Math.round(Y(0)), vx0 = ax0 / S, vy0 = ay0 / S, vx1 = (ax0 + W) / S, vy1 = (ay0 + H) / S;
    const cx0 = Math.max(0, Math.floor(vx0 / T / CH)), cx1 = Math.min(Math.ceil(g.w / CH) - 1, Math.floor(vx1 / T / CH)), cy0 = Math.max(0, Math.floor(vy0 / T / CH)), cy1 = Math.min(Math.ceil(g.h / CH) - 1, Math.floor((vy1 + LV.hmax / S) / T / CH));
    const vis = [];
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) { const c = getChunk(cx, cy, !LV.chunks.size || (cx === Math.floor(p.x / T / CH) && cy === Math.floor(p.y / T / CH))); if (c) vis.push(c); }
    for (const c of vis) {
      ctx.drawImage(c.fc, gx + c.ox, gy + c.oy);
      if (c.foam) {
        for (const [bx, by] of c.water) { const k = 0.5 + 0.5 * Math.sin(frame / 40 + bx * 0.3 + by * 0.7); ctx.globalAlpha = 0.1 + k * 0.22; ctx.fillStyle = k > 0.7 ? '#6c8a96' : '#3c5c68'; ctx.fillRect(gx + bx + Math.round(Math.sin(frame / 50 + by) * 2), gy + by, Math.round(1 + k * 2), 1); }
        ctx.globalAlpha = 0.6 + 0.25 * Math.sin(frame / 60 * 2.2); ctx.drawImage(c.foam, gx + c.ox + (frame % 120 < 60 ? 0 : 1), gy + c.oy); ctx.globalAlpha = 1;
      }
    }
    drawHum(g, gx, gy);
    const seen = Gm().objsIn(g, vx0 - 24, vy0 - 24, vx1 + 24, vy1 + 64);
    const isFlat = o => o.k === 'dig' || o.k === 'plate' || (o.k === 'exit' && o.live && (o.kind === 'manhole' || o.kind === 'stairsdown' || o.kind === 'shaft')) || (o.k === 'prop' && o.live && FLATK[o.kind]);
    for (const o of seen) if (isFlat(o) && !(o.el > 0.5)) drawFlat(g, o);
    // ground marks: shadows, aim lines, tail warnings
    for (const f of g.foes) groundMarks(g, f);
    drawParts('floor');
    // back to front
    const list = [];
    for (const c of vis) for (const r of c.rows) { list.push({ y: r.ty * T - 0.008, row: r, cn: c, top: true }); list.push({ y: (r.ty + 1) * T - 0.01, row: r, cn: c }); }
    const K = (o, dy) => keyOf(g, o, dy || 0);
    ambStep(g, dt);
    { const inV = (x, y) => x > vx0 - 30 && x < vx1 + 30 && y > vy0 - 30 && y < vy1 + 70;
      for (const c of AMB.cars) if (inV(c.x, c.y)) list.push({ y: keyOf(g, { x: c.x, y: c.y, el: 0 }, 0), f: () => drawCar(c) });
      for (const w of AMB.walkers) if (inV(w.x, w.y)) list.push({ y: keyOf(g, { x: w.x, y: w.y, el: w.L.z || 0 }, 0), f: () => drawWalker(w) });
      for (const bt of AMB.boats) if (inV(bt.x, bt.y)) list.push({ y: bt.y, f: () => drawBoat(bt) }); }
    for (const o of seen) {
      if (!o.live) continue;
      if (isFlat(o) && o.el > 0.5) list.push({ y: Math.floor((o.y + (o._zk || 0)) / T) * T + 0.001, f: () => drawFlat(g, o) });
      else if (o.k === 'push') list.push({ y: K(o, 3), f: () => drawPush(o) });
      else if (o.k === 'prop' && !o.wall && !FLATK[o.kind]) list.push({ y: K(o, (o.kind === 'drone' ? -40 : 0) + (D.props[o.kind] && D.props[o.kind].h ? D.props[o.kind].h / 2 - 1 : 0)), f: () => drawProp(g, o) });
      else if (o.k === 'npc') list.push({ y: K(o), f: () => drawNpc(g, o) });
      else if (o.k === 'chest' && Gm().cond(g, o.d.appear)) list.push({ y: K(o, o.h / 2), f: () => drawChest(o) });
      else if (o.k === 'door' && !o.open) list.push({ y: K(o, o.h / 2), f: () => drawDoor(o) });
      else if (o.k === 'sensor') list.push({ y: K(o), f: () => drawSensor(o) });
      else if (o.k === 'trap' && TRAPK[o.d.kind]) list.push({ y: K(o, o.d.kind === 'spikes' ? -((o.d.th || 1) * T) / 2 - 1 : o.d.kind === 'mist' || o.d.kind === 'acid' ? 60 : o.d.kind === 'laser' ? 0 : -3), f: () => drawTrap(o) });
      else if (o.k === 'exit' && o.kind === 'ladderup') list.push({ y: K(o), f: () => { const s = propSpr('ladderup'); ctx.globalAlpha = 0.18; ellipse(X(o.x), Y(o.y), 5 * S, 2.4 * S, '#fff2c0'); ctx.globalAlpha = 1; ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); } });
    }
    for (const f of g.foes) if (f.alive || (f.ai === 'relay')) list.push({ y: K(f), f: () => drawFoe(g, f) });
    const SU = g.suspect; if (SU && SU.map === g.mapId) list.push({ y: keyOf(g, { x: SU.x, y: SU.y, el: SU.el || 0 }, 0), f: () => {   // one who got away, out tonight
      const s = charSpr(SHAPE[SU.type] ? SU.type : 'suit', SU.face, SU.st === 'look' ? 0 : 1 + (Math.floor((SU.walk || 0) / 3.2) % 2), 8), x = X(SU.x), y = Y(SU.y) - (SU.el || 0) * S * ZK;
      shadow(SU.x, SU.y, 2.6); ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(y - s.oy));
      if (SU.st === 'look') { ctx.fillStyle = '#ff6ebe'; ctx.font = 'bold ' + Math.round(7 * S) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👁', x, y - 14 * S); ctx.textAlign = 'left'; } } });
    const fl = g.fallen; if (fl && fl.map === g.mapId) list.push({ y: keyOf(g, { x: fl.x, y: fl.y, el: fl.el }, 0) - 2, f: () => {
      const kind = SHAPE[fl.kind] ? fl.kind : 'clerk';
      if (fl.flee) {                                                                 // still standing: it sways, then it runs, and it's gone
        const now = performance.now(), t = fl.go ? (now - fl.go) / 1400 : 0; if (t >= 1) return;
        const d = t * t * 70, wx = fl.x + (fl.dx || 0) * d, wy = fl.y + (fl.dy || 0) * d, a = fl.go ? Math.atan2(fl.dy, fl.dx) : fl.face + Math.sin(now / 160) * 0.2;
        const s = charSpr(kind, a, fl.go ? 1 + (Math.floor(now / 110) % 2) : 0, 8); shadow(wx, wy, 3.2);
        ctx.globalAlpha = 1 - Math.max(0, t - 0.5) * 2; ctx.drawImage(s.can, Math.round(X(wx) - s.ox), Math.round(Y(wy) - fl.el * S * ZK - s.oy)); ctx.globalAlpha = 1; return;
      }
      const s = charSpr(kind, -Math.PI / 2, 0), x = X(fl.x), y = Y(fl.y) - fl.el * S * ZK; shadow(fl.x, fl.y, 3.4); ctx.save(); ctx.translate(Math.round(x), Math.round(y - 2)); ctx.rotate(Math.PI / 2); ctx.globalAlpha = 0.92; ctx.drawImage(s.can, -s.ox, -s.oy + 4 * S); ctx.restore(); } });
    for (const k of g.pickups) list.push({ y: K(k), f: () => drawPickup(k) });
    if (!ui.hide) list.push({ y: K(p), f: () => drawHero(g) });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) { if (it.row) drawRow(g, it.row, it.cn, it.top); else it.f(); }
    for (const s of g.shots) drawShot(s);
    for (const r of g.rings) drawRing(r);
    drawBirds(); drawSaucers(g); drawSkyDrones(g); drawClouds(g);
    for (const f of g.foes) if (f.alive && f.type === 'rex' && f.beamA != null && f.st === 'beam') drawBeam(f);
    for (const f of fx) drawFx(f);
    drawParts('air');
    drawCompass(g);
    grade(g);
    // the dark
    { const M2 = g.mc.M; if (M2.dayDark != null && M2.dayDark < (M2.dark || 0) - 0.05) {                    // dawn and dusk colour the open air
      const nk = Gm().nightK(g), tw = 1 - Math.abs(nk - 0.5) * 2; if (tw > 0.02) { ctx.globalAlpha = tw * 0.22; ctx.fillStyle = Gm().clockOf(g) < 720 ? '#ffb4a0' : '#ff7a3a'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } } }
    const dk = Gm().darkness(g); if (dk > 0.02) drawLights(g, dk);
    else if (flashT > 0) { ctx.globalAlpha = Math.min(0.8, flashT * 2); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if ((g.st.dose || 0) > 0.02) { ctx.globalAlpha = 0.28 * g.st.dose * (0.85 + 0.15 * Math.sin(frame / 40)); ctx.fillStyle = '#dcefe4'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }   // (the spray: everything goes soft)
    // labels above everything
    for (const f of g.foes) if (f.alive) foeTags(g, f);
    drawGuide(g, ui.guide);
    for (const f of floats) { const u = f.t / f.life; if (u > 0.85 && frame % 2) continue; text(f.s, X(f.x), Y(f.y) - f.z * S * ZK - u * 6 * S, f.k, f.col, '#141626'); }
    // obsession: a vignette that breathes, static when paranoid
    const ol = Gm().obsLevel(g); vign += ((ol === 2 ? 1 : ol === 1 ? 0.45 : 0) - vign) * Math.min(1, dt * 2);
    if (vign > 0.02) {
      const b = Math.round(W * 0.03 * vign * (1 + 0.3 * Math.sin(frame / 25)));
      ctx.fillStyle = 'rgba(40,0,50,0.35)'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); ctx.fillRect(0, 0, b, H); ctx.fillRect(W - b, 0, b, H);
      if (ol === 2 && frame % 97 < 4) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) ctx.fillRect(0, (frame * 37 + i * 53) % H, W, 1); }
    }
    if (flash > 0) { ctx.globalAlpha = Math.min(0.7, flash); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  function drawRow(g, r, cn, top) {
    const p = g.p, y = Math.round(Y(r.ty * T) - r.hm), x = Math.round(X(0)) + cn.ox;
    // fade whatever hides you: a wall south of you, a taller terrace, a bridge you're under
    const py = p.y + (p._zk || 0), pz = p.el || 0, E = elevOf(g), pti = E.any ? Gm().tileOf(g, p.x, py) : -1;
    const onLadder = pti >= 0 && E.ramp[pti] >= 0 && E.ramps[E.ramp[pti]].kind === 'ladder', tall = onLadder ? 0 : tallNear(g, p.x, r.ty, pz);
    const behind = tall > 0 && r.ty * T > py - T * 0.6 && r.ty * T - tall * ZK < py - pz * ZK + 2 && r.ty * T < py + LV.hmax / S / ZK + 12;
    if (behind) ctx.globalAlpha = 0.45;
    ctx.drawImage(top ? r.ct : r.cf, x, y);
    ctx.globalAlpha = 1;
  }
  // the tallest thing next to you in a row that is taller than where you stand (0 if none)
  function tallNear(g, x, ty, pz) {
    const tx = Math.floor(x / T); let best = 0;
    for (let k = -1; k <= 1; k++) {
      const X2 = tx + k; if (X2 < 0 || X2 >= g.w || ty < 0 || ty >= g.h) continue;
      const ch = g.grid[ty * g.w + X2]; if (ch === 'F' || ch === 'h') continue;
      const tz = Math.max(raisedTile(g, X2, ty) ? topZ(g, X2, ty) : 0, deckAt(g, X2, ty) || 0);
      if (tz > pz + 4) best = Math.max(best, tz);
    }
    return best;
  }
  // draw order for something standing at its feet: under a deck it goes before the deck; on a ladder, in front of the wall
  function keyOf(g, o, dy) {
    const y = o.y + (o._zk || 0) + dy, E = elevOf(g); if (!E.any) return y;
    const tx = Math.floor(o.x / T), ty = Math.floor((o.y + (o._zk || 0)) / T); if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return y;
    const i = ty * g.w + tx;
    if (E.ramp[i] >= 0 && E.ramps[E.ramp[i]].kind === 'ladder') return (ty + 1) * T + 0.01 + dy * 0.001;
    const zh = E.zhi[i]; if (zh === zh && (o.el || 0) < zh - 4) return ty * T - 0.009;
    return y;
  }
  function isWallNear(g, x, ty) { const tx = Math.floor(x / T); for (let k = -1; k <= 1; k++) if (tx + k >= 0 && tx + k < g.w && WALLS[g.grid[ty * g.w + tx + k]] && g.grid[ty * g.w + tx + k] !== 'F' && g.grid[ty * g.w + tx + k] !== 'h' && wallHeight(g, tx + k, ty) > 4) return true; return false; }
  function drawHum(g, gx, gy) {
    if (g.mapId !== 'station') return;
    const n = 40; ctx.fillStyle = '#c46bff';
    for (let i = 0; i < n; i++) { const tx = 1 + ((i * 7 + frame * 3) % 20), ty = 15 + ((i * 13 + (frame >> 2)) % 3); ctx.globalAlpha = 0.3 + 0.4 * hash2(i, frame >> 3, 2); ctx.fillRect(Math.round(X((tx + hash2(i, frame >> 2, 5)) * T)), Math.round(Y((ty + hash2(i, frame >> 2, 6)) * T)), 2, 1); }
    ctx.globalAlpha = 1;
  }
  function shadow(x, y, r) { ctx.globalAlpha = 0.42; ellipse(X(x) + 1, Y(y) + 1, r * S, r * S * 0.5, '#08081a'); ctx.globalAlpha = 1; }
  // the grim grade: the world drains of colour and the edges close in, a little more the deeper you sink
  let vigC = null;
  function grade(g) {
    const ob = clamp((g.st.obs || 0) / 100, 0, 1), stg = LV ? LV.stage : 0;
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(0.1 + ob * 0.35 + stg * 0.04, 0, 0.6); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.fillStyle = '#d2d4e0'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    if (!vigC || vigC.width !== W || vigC.height !== H) {
      const [c, x] = mk(W, H), gr = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.56);
      gr.addColorStop(0, 'rgba(4,4,14,0)'); gr.addColorStop(1, 'rgba(4,4,14,0.8)'); x.fillStyle = gr; x.fillRect(0, 0, W, H); vigC = c;
    }
    ctx.globalAlpha = clamp(0.5 + ob * 0.45, 0, 1); ctx.drawImage(vigC, 0, 0); ctx.globalAlpha = 1;
  }
  function treeKind(g, o) {
    const ti = Gm().tileOf(g, o.x, o.y); if (ti >= 0 && g.grid[ti] === 'I') return 'tree2s';
    const h = hash2(Math.round(o.x), Math.round(o.y), 77), city = g.mc.M.theme === 'street';
    return city ? (h < 0.62 ? 'tree' : h < 0.82 ? 'tree4' : h < 0.94 ? 'tree2' : 'tree3') : (h < 0.44 ? 'tree' : h < 0.74 ? 'tree2' : h < 0.88 ? 'tree4' : 'tree3');
  }
  // what a public screen shows: an eye that follows you, and an instruction. Hacked, it says something else
  const SCREEN_SAYS = ['STAY CALM', 'WE SEE YOU', 'ALL IS WELL', 'DO NOT LOOK UP', 'REPORT THE CURIOUS', 'SLEEP WELL'];
  function drawScreen(g, o) {
    const cx = X(o.x), yb = Y(o.y + 1), y0 = yb - 21.4 * S * ZK, y1 = yb - 7.6 * S * ZK, w = 11.4 * S, h = y1 - y0, freed = o.d.hackSet && g.st.flags[o.d.hackSet];
    const k = Math.max(1, Math.min(4, Math.floor(S / 2)));
    if (g.mapId === 'observation') {
      drawMirrorScreen(g, o, cx, y0, w, h, freed);
      return;
    }
    if (!g.st.flags.hum_solved) { if (frame % 240 < 200) text('COMING SOON', cx, y0 + h * 0.5, Math.max(1, k - 1), '#3a4658', null, null, true); return; }
    if (freed) {
      ctx.fillStyle = '#06140c'; ctx.fillRect(Math.round(cx - w), Math.round(y0), Math.round(w * 2), Math.round(h));
      if (frame % 40 < 30) text('LOOK UP', cx, y0 + h * 0.5, Math.max(1, Math.min(k * 2, Math.floor(w * 2 / 30))), '#7dffa0', null, null, true);
      return;
    }
    const p = g.p, dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, ey = y0 + h * 0.38, rx = 4.8 * S, ry = 2.5 * S;
    ellipse(cx, ey, rx, ry, '#e8eef4'); ellipse(cx + dx / d * rx * 0.42, ey + clamp(dy / d, -1, 1) * ry * 0.3, ry * 0.78, ry * 0.78, '#28303c'); ellipse(cx + dx / d * rx * 0.42, ey + clamp(dy / d, -1, 1) * ry * 0.3, ry * 0.3, ry * 0.3, d < 60 ? '#ff3028' : '#0a0c10');
    if (frame % 170 < 5) { ctx.fillStyle = '#08101c'; ctx.fillRect(Math.round(cx - rx - 1), Math.round(ey - ry - 1), Math.round(rx * 2 + 2), Math.round(ry * 2 + 2)); }
    text(SCREEN_SAYS[(Math.floor(frame / 150) + Math.round(o.x)) % SCREEN_SAYS.length], cx, y0 + h * 0.82, k, d < 60 ? '#ff5a50' : '#9ad0ff', null, null, true);
    ctx.globalAlpha = 0.1; ctx.fillStyle = '#9ad0ff'; for (let yy = Math.round(y0) + (frame >> 1) % 3; yy < y1; yy += 3) ctx.fillRect(Math.round(cx - w), yy, Math.round(w * 2), 1); ctx.globalAlpha = 1;
  }
  function drawMirrorScreen(g, o, cx, top, w, h, freed) {
    const alert = !freed && Gm().mirrorState(g) === 'alert';
    const bg = freed ? '#091e1a' : alert ? '#271621' : '#071726';
    const ink = freed ? '#9cf0bb' : alert ? '#ffc09a' : '#b6eef2';
    ctx.fillStyle = bg;
    ctx.fillRect(Math.round(cx - w), Math.round(top), Math.round(2 * w), Math.round(h));
    const word = freed ? (o.d.hackedText || 'LOOK UP') : alert ? 'SEEN' : (o.d.screenText || 'MIRROR');
    const scale = Math.max(1, Math.floor(Math.min(h / 11, (2 * w - 4) / (word.length * 4))));
    if (freed) {
      text(word, cx, top + h * 0.55, scale, ink, null, null, true);
      return;
    }
    const ey = top + h * 0.40, rx = w * 0.74, ry = h * 0.24;
    const dx = g.p.x - o.x, dy = g.p.y - o.y, distance = Math.hypot(dx, dy) || 1;
    const px = cx + dx / distance * rx * 0.51, py = ey + dy / distance * ry * 0.29;
    ellipse(cx, ey, rx, ry, alert ? '#9a4b45' : '#3b8297');
    ellipse(cx, ey - 0.3 * S, rx * 0.9, ry * 0.72, '#d5f0e4');
    ellipse(px, py, ry * 0.94, ry * 0.74, distance < 32 ? '#fca366' : '#4689a1');
    ellipse(px, py, ry * 0.45, ry * 0.63, '#152531');
    disc(px + S * 0.45, py - S * 0.55, Math.max(0.65, S * 0.42), '#fff4d1');
    if ((frame + Math.round(o.x)) % 190 < 7) {
      ctx.fillStyle = bg;
      ctx.fillRect(Math.round(cx - rx), Math.round(ey - ry - 1), Math.round(2 * rx + 1), Math.round(2 * ry + 2));
      line(cx - rx, ey, cx + rx, ey, ink);
    }
    text(word, cx, top + h * 0.84, scale, ink, null, null, true);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#71e4eb';
    for (let y = Math.round(top) + (frame >> 1) % 3; y < top + h; y += 3) ctx.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1);
    ctx.globalAlpha = 1;
  }
  // a camera's cone on the ground: red while it looks, brighter when it has you, nothing while it is blind or switched off
  function drawCamCone(g, o) {
    const G0 = Gm(); if (o.d.cam.if && !G0.cond(g, o.d.cam.if)) return;
    if (!G0.camOn(g, o)) { if (frame % 24 < 12) { ctx.fillStyle = '#7dffa0'; ctx.fillRect(Math.round(X(o.x)) - 1, Math.round(Y(o.y) - 15 * S * ZK), 2, 2); } return; }
    const cm = o.d.cam, a = G0.camAngle(g, o), L = cm.len || 36, hf = cm.half || 0.3, hot = (o.seenT || 0) > 0;
    ctx.globalAlpha = hot ? 0.34 : 0.15; ctx.fillStyle = hot ? '#ff3028' : '#ff5a50';
    ctx.beginPath(); ctx.moveTo(X(o.x), Y(o.y));
    const mirror = g.mapId === 'observation', rays = mirror ? 7 : 3;
    for (let k = -rays; k <= rays; k++) {
      const angle = a + hf * k / rays, dx = Math.cos(angle), dy = Math.sin(angle);
      let reach = L;
      if (mirror && !G0.los(g, o.x, o.y, o.x + dx * L, o.y + dy * L)) {
        let low = 0, high = L;
        for (let i = 0; i < 5; i++) {
          const mid = (low + high) / 2;
          if (G0.los(g, o.x, o.y, o.x + dx * mid, o.y + dy * mid)) low = mid;
          else high = mid;
        }
        reach = low;
      }
      ctx.lineTo(X(o.x + dx * reach), Y(o.y + dy * reach));
    }
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  function drawProp(g, o) {
    if (o.kind === 'dimsmoke') { if ((frame + Math.round(o.x)) % 13 === 0) puff(o.x + (Math.random() - 0.5) * 3, o.y - 2, { kind: 'dust', r: 1.1, gr: 2.4, vx: 1.6, vy: -7, life: 1.9 }); return; }   // somebody smoking
    if (o.kind === 'spot' || o.kind === 'ufohover' || (AMB && AMB.hide.has(o))) return;
    // every tree is one of a few kinds (oak, turning oak, pine, dead; snowy pines on snow), every third bush has berries
    const kind = o.kind === 'tree' ? (o._v || (o._v = treeKind(g, o))) : o.kind === 'bush' ? (o._v || (o._v = hash2(Math.round(o.x), Math.round(o.y), 78) > 0.66 ? 'bushb' : 'bush')) : o.kind;
    if (PROP_SH[kind]) shadow(o.x + 1.2, o.y + 1.4, PROP_SH[kind]);
    if (o.d && o.d.cam) drawCamCone(g, o);
    const s = propSpr(kind, o.d);
    let z = 0;
    if (o.kind === 'drone') { z = 14 + Math.sin(frame / 20) * 2; shadow(o.x, o.y, 2); }
    ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy - z * S * ZK));
    if (o.kind === 'bigscreen') drawScreen(g, o);
    if (o.kind === 'cinder_siren') {
      const pulse = 0.5 + 0.5 * Math.cos(frame / 18);
      ctx.globalAlpha = 0.28 + pulse * 0.45;
      ellipse(X(o.x), Y(o.y) - 21.9 * S * ZK, 2.4 * S, 1.7 * S, '#ffb869');
      ctx.globalAlpha = 1;
    }
    if (o.d && (o.d.glint ? Gm().cond(g, o.d.glint) : o.d.act && pays(g, o))) twinkle(X(o.x) - s.ox, Y(o.y) - s.oy, s.can.width, s.can.height, Math.round(o.x * 7 + o.y * 3));
  }
  // would using this right now hand over something new: a piece of evidence, or a thing you do not carry?
  // (the same walk through the script that the game does; checked a few times a second, not every frame)
  const many = v => v == null ? [] : Array.isArray(v) ? v : [v];
  function pays(g, o) {
    if (o._pt != null && frame - o._pt < 20 && frame >= o._pt) return o._pv;
    o._pt = frame; o._pv = false;
    const st = g.st;
    for (const n of D.scripts[o.d.act] || []) {
      if (n.once && st.flags[n.once]) continue;
      if (n.if && !Gm().cond(g, n.if)) continue;
      const d = n.do; if (!d || d.take || d.coinsNeed || d.coins < 0) break;
      if (many(d.clue).some(c => !st.clues[c])) o._pv = true;
      else if (many(d.give).some(it => { const I = D.items[it] || {}; return (I.stack || it === 'key' || it === 'heartc' || it === 'heartp') ? !!n.once : !st.items[it]; })) o._pv = true;
      break;
    }
    return o._pv;
  }
  // "look here": a small golden star that blooms and fades on the top of a prop, every couple of seconds
  function twinkle(x0, y0, w, h, seed) {
    const T2 = 130, f = frame + seed * 17, u = (f % T2) / 34; if (u >= 1) return;
    const k = Math.floor(f / T2), sx = Math.round(x0 + w * (0.22 + 0.56 * hash2(k, seed, 3))), sy = Math.round(y0 + h * (0.12 + 0.3 * hash2(k, seed, 5)));
    const a = Math.round(Math.sin(u * Math.PI) * 3.2);
    ctx.fillStyle = 'rgba(16,14,24,.55)'; ctx.fillRect(sx - a - 1, sy - 1, a * 2 + 3, 3); ctx.fillRect(sx - 1, sy - a - 1, 3, a * 2 + 3);
    ctx.fillStyle = '#ffd970'; ctx.fillRect(sx - a, sy, a * 2 + 1, 1); ctx.fillRect(sx, sy - a, 1, a * 2 + 1);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, 1, 1); if (a >= 2) { ctx.fillRect(sx - 1, sy, 3, 1); ctx.fillRect(sx, sy - 1, 1, 3); }
  }
  function drawPush(o) { shadow(o.x, o.y + 1, 3.4); const s = propSpr(o.kind === 'statue' ? 'guardian' : o.kind); ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); }
  const FLATK = { papers: 1, grate: 1, pentagram: 1, bloodpool: 1, bloodtrail: 1, chalk: 1, crater: 1, skid: 1, rug: 1 };   // props painted on the floor, under everything
  function drawFlat(g, o) {
    drawFlat0(g, o);
    // things lying on the floor get the same star as things standing on it
    if (o.k === 'prop' && o.d && (o.d.glint ? Gm().cond(g, o.d.glint) : o.d.act && pays(g, o))) twinkle(X(o.x) - 4 * S, Y(o.y) - 4.5 * S, 8 * S, 6 * S, Math.round(o.x * 7 + o.y * 3));
  }
  function drawFlat0(g, o) {
    const x = X(o.x), y = Y(o.y);
    if (o.k === 'dig') {
      const r = 2.8 * S;
      ellipse(x, y, r + 1, r * 0.6 + 1, o.live ? '#6a4a2c' : '#4a3020'); ellipse(x, y - 0.5, r, r * 0.6, o.live ? '#a07848' : '#5a3a26');
      if (o.live) { const k = r * 0.5; line(x - k, y - k * 0.6, x + k, y + k * 0.6, '#4a2c18', 0, 2); line(x - k, y + k * 0.6, x + k, y - k * 0.6, '#4a2c18', 0, 2); twinkle(x - r, y - r * 1.5, r * 2, r * 2.4, Math.round(o.x * 7 + o.y * 3)); }
      return;
    }
    if (o.k === 'plate') { const r = 3.4 * S; ellipse(x, y, r + 1, r * 0.8 + 1, '#101220'); ellipse(x, y, r, r * 0.8, o.on ? '#ffd23f' : '#c8a040'); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.32, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.72, o.on ? '#fff6c0' : '#8a6a20'); } disc(x, y, r * 0.3, o.on ? '#fff6c0' : '#e8c060'); return; }
    if (o.kind === 'manhole') { ellipse(x, y, 3.2 * S + 1, 2.3 * S + 1, '#101220'); ellipse(x, y, 3.2 * S, 2.3 * S, '#50545c'); for (let k = -2; k <= 2; k++) line(x - 2.4 * S, y + k * S * 0.6, x + 2.4 * S, y + k * S * 0.6, '#3a3c44'); return; }
    if (o.kind === 'shaft') {                       // a hole in the floor with a ladder going down into it
      const w = 6 * S, h = 5 * S, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
      ctx.fillStyle = '#5a5e68'; ctx.fillRect(x0 - 2, y0 - 2, Math.round(w) + 4, Math.round(h) + 4);
      ctx.fillStyle = '#101220'; ctx.fillRect(x0 - 1, y0 - 1, Math.round(w) + 2, Math.round(h) + 2);
      ctx.fillStyle = '#05060c'; ctx.fillRect(x0, y0, Math.round(w), Math.round(h));
      const rx = Math.round(1.6 * S); for (const sx of [x0 + rx, x0 + Math.round(w) - rx - 1]) { ctx.fillStyle = '#8a7a60'; ctx.fillRect(sx, y0 - Math.round(1.4 * S), 1, Math.round(h * 0.75) + Math.round(1.4 * S)); }
      for (let k = 0; k < 4; k++) { ctx.globalAlpha = 1 - k * 0.24; ctx.fillStyle = '#a89470'; ctx.fillRect(x0 + rx, y0 - Math.round(1.2 * S) + k * Math.round(1.3 * S), Math.round(w) - rx * 2, 1); } ctx.globalAlpha = 1;
      return;
    }
    if (o.kind === 'stairsdown') {                                  // a stairwell: a stone rim, and steps going down into the dark
      const w = Math.round(7.4 * S), sx = Math.round(x - w / 2), sy = Math.round(y - w / 2), n = 6;
      ctx.fillStyle = '#0c0d18'; ctx.fillRect(sx - 3, sy - 3, w + 6, w + 6);
      ctx.fillStyle = '#8e8c86'; ctx.fillRect(sx - 2, sy - 2, w + 4, w + 4); ctx.fillStyle = '#bcb8ae'; ctx.fillRect(sx - 2, sy - 2, w + 4, 1); ctx.fillRect(sx - 2, sy - 2, 1, w + 4);
      ctx.fillStyle = '#5e5c58'; ctx.fillRect(sx - 2, sy + w + 1, w + 4, 1); ctx.fillRect(sx + w + 1, sy - 2, 1, w + 4);
      ctx.fillStyle = '#08080f'; ctx.fillRect(sx, sy, w, w);
      for (let k = 0; k < n; k++) {
        const yy = sy + w - Math.round((k + 1) * w / n), sh = Math.round(w / n), dk = 1 - k / n * 0.86, ins = Math.round(k * S * 0.22);
        ctx.fillStyle = rgb(tint([136, 130, 120], dk)); ctx.fillRect(sx + ins, yy, w - ins * 2, sh - 1);
        ctx.fillStyle = rgb(tint([186, 180, 168], dk)); ctx.fillRect(sx + ins, yy + sh - 2, w - ins * 2, 1);
      }
      return;
    }
    if (o.kind === 'grate') { ctx.fillStyle = '#101220'; ctx.fillRect(Math.round(x - 3 * S), Math.round(y - 2.4 * S), Math.round(6 * S), Math.round(4.8 * S)); ctx.fillStyle = '#6a6e78'; for (let k = 0; k < 5; k++) ctx.fillRect(Math.round(x - 3 * S + 1 + k * 1.2 * S), Math.round(y - 2.4 * S + 1), 1, Math.round(4.8 * S) - 2); return; }
    if (o.kind === 'crater') {                                      // scorched ground where something came down hard
      const r = ((o.d && o.d.r) || 20) * S;
      ctx.globalAlpha = 0.5; ellipse(x, y, r, r * 0.66, '#1c1612'); ctx.globalAlpha = 0.62; ellipse(x, y, r * 0.72, r * 0.46, '#0e0b0a'); ctx.globalAlpha = 1;
      for (let k = 0; k < 22; k++) { const a = hash2(k, Math.round(o.x), 31) * TAU, d = r * (0.78 + hash2(k, Math.round(o.y), 32) * 0.4); ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.66, (1 + hash2(k, 3, 33) * 2) * S * 0.4, (1 + hash2(k, 4, 33)) * S * 0.3, k % 3 ? '#3a2c22' : '#57483a'); }
      if (fresh && o.d && o.d.smoke && frame % 7 === 0 && Math.random() < 0.6) puff(o.x + (Math.random() - 0.5) * 16, o.y + (Math.random() - 0.5) * 8, { kind: 'dust', r: 1.4, gr: 2.6, vx: 2, vy: -6, life: 1.5 });
      return;
    }
    if (o.kind === 'skid') {                                        // the furrow it ploughed on the way in
      const L = ((o.d && o.d.r) || 40) * S, n = Math.max(8, Math.round(L / (S * 2.4)));
      for (let k = 0; k < n; k++) { const u = k / (n - 1), px2 = x - L + u * L * 2, py2 = y + Math.sin(k * 1.3) * S * 0.6, w2 = S * (1.6 + (1 - u) * 1.6); ellipse(px2, py2 - w2 * 0.9, w2 * 1.5, w2 * 0.5, '#6a563e'); ellipse(px2, py2 + w2 * 0.9, w2 * 1.5, w2 * 0.5, '#5c4a36'); }
      for (let k = 0; k < n; k++) { const u = k / (n - 1), px2 = x - L + u * L * 2, py2 = y + Math.sin(k * 1.3) * S * 0.6, w2 = S * (1.6 + (1 - u) * 1.6); ellipse(px2, py2, w2 * 1.7, w2 * 0.8, '#2a2018'); }
      return;
    }
    if (o.kind === 'bloodpool' || o.kind === 'bloodtrail') {       // blood on the floor: a pool, or a smear leading somewhere
      const r = ((o.d && o.d.r) || 5) * S, trail = o.kind === 'bloodtrail', n = trail ? 8 : 5;
      for (let k = 0; k < n; k++) {
        const a = hash2(k, Math.round(o.x), 11) * TAU, d = trail ? (k / (n - 1) - 0.5) * r * 2.6 : hash2(k, Math.round(o.y), 12) * r * 0.6;
        const px2 = x + (trail ? d : Math.cos(a) * d), py2 = y + (trail ? Math.sin(k * 1.7) * r * 0.16 : Math.sin(a) * d * 0.7), rr = Math.max(2, r * (trail ? 0.2 + hash2(k, 4, 13) * 0.1 : 0.45 + hash2(k, 3, 13) * 0.4));
        ellipse(px2, py2, rr, rr * 0.7, '#3c0508'); ellipse(px2, py2 - 0.5, Math.max(1, rr - 1), Math.max(1, rr * 0.7 - 1), k % 3 ? '#6e0a10' : '#8c1018');
      }
      return;
    }
    if (o.kind === 'rug') {                                        // a rug: a border, a field, a pattern, a fringe at each end
      const d = o.d || {}, rw = (d.rw || 3) * T * S / 2, rh = (d.rh || 2) * T * S / 2, base = d.col || '#3a4a6a', edge = d.edge || '#c8a850', k = Math.round(o.x * 7 + o.y * 13) % 3;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(x - rw + 1), Math.round(y - rh + 1), Math.round(rw * 2), Math.round(rh * 2));
      ctx.fillStyle = edge; ctx.fillRect(Math.round(x - rw), Math.round(y - rh), Math.round(rw * 2), Math.round(rh * 2));
      ctx.fillStyle = base; ctx.fillRect(Math.round(x - rw + S), Math.round(y - rh + S), Math.round(rw * 2 - 2 * S), Math.round(rh * 2 - 2 * S));
      ctx.fillStyle = edge; ctx.globalAlpha = 0.55;
      if (k === 0) { for (let i = -2; i <= 2; i++) { const cx = x + i * rw * 0.36; ctx.beginPath(); ctx.moveTo(cx, y - rh * 0.5); ctx.lineTo(cx + rw * 0.14, y); ctx.lineTo(cx, y + rh * 0.5); ctx.lineTo(cx - rw * 0.14, y); ctx.fill(); } }
      else if (k === 1) { for (let i = 1; i < 4; i++) ctx.fillRect(Math.round(x - rw + 2 * S), Math.round(y - rh + i * rh / 2 - S * 0.3), Math.round(rw * 2 - 4 * S), Math.max(1, Math.round(S * 0.6))); }
      else { ctx.fillRect(Math.round(x - rw * 0.5), Math.round(y - rh * 0.5), Math.round(rw), Math.round(rh)); ctx.fillStyle = base; ctx.fillRect(Math.round(x - rw * 0.5 + S), Math.round(y - rh * 0.5 + S), Math.round(rw - 2 * S), Math.round(rh - 2 * S)); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#e8e0c8'; for (let i = 0; i < Math.round(rh * 2 / S); i += 2) { ctx.fillRect(Math.round(x - rw - S), Math.round(y - rh + i * S), Math.round(S), Math.max(1, Math.round(S * 0.5))); ctx.fillRect(Math.round(x + rw), Math.round(y - rh + i * S), Math.round(S), Math.max(1, Math.round(S * 0.5))); }
      return;
    }
    if (o.kind === 'chalk') {                                       // where somebody was found
      const u = S; ctx.strokeStyle = '#e8e8e0'; ctx.lineWidth = Math.max(1, Math.round(S * 0.3));
      ctx.beginPath(); ctx.arc(x - 4.4 * u, y, 1.1 * u, 0, TAU); ctx.stroke(); ctx.strokeRect(Math.round(x - 3.2 * u), Math.round(y - 1.2 * u), Math.round(4 * u), Math.round(2.4 * u));
      ctx.beginPath(); ctx.moveTo(x + 0.8 * u, y - 0.8 * u); ctx.lineTo(x + 4.6 * u, y - 1.6 * u); ctx.moveTo(x + 0.8 * u, y + 0.8 * u); ctx.lineTo(x + 4.8 * u, y + 1.2 * u);
      ctx.moveTo(x - 2.4 * u, y - 1.2 * u); ctx.lineTo(x - 1.4 * u, y - 3.2 * u); ctx.moveTo(x - 2.4 * u, y + 1.2 * u); ctx.lineTo(x - 3.4 * u, y + 3 * u); ctx.stroke();
      ellipse(x - 1.2 * u, y + 0.2 * u, 1.6 * u, 1.1 * u, '#5a080c');
      return;
    }
    if (o.kind === 'pentagram') {                                   // painted in blood, one point straight down
      const r = ((o.d && o.d.r) || 14) * S, pts = []; for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * TAU / 5; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, col] of [[Math.max(3, S * 0.9), '#3c0508'], [Math.max(1.5, S * 0.45), '#8c1018']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 1.24, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const k of [2, 4, 1, 3, 0]) ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
      }
      ctx.restore();
      for (let k = 0; k < 12; k++) { const a = hash2(k, Math.round(o.x), 21) * TAU, d = r * (0.3 + hash2(k, Math.round(o.y), 22) * 1.15); ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + hash2(k, 5, 23) * 2.4, 1 + hash2(k, 6, 23) * 1.2, k % 2 ? '#6e0a10' : '#4a060a'); }
      if (fresh && frame % 50 < 3) sparks(o.x + (Math.random() - 0.5) * 20, o.y + (Math.random() - 0.5) * 20, 1, '#ff4030', 6, 2);
      return;
    }
    if (o.kind === 'papers') { for (let k = 0; k < 7; k++) { const px2 = x + (hash2(k, Math.round(o.x), 1) - 0.5) * 9 * S, py2 = y + (hash2(k, Math.round(o.y), 2) - 0.5) * 5 * S; ctx.fillStyle = '#101220'; ctx.fillRect(Math.round(px2) - 1, Math.round(py2) - 1, 6, 5); ctx.fillStyle = k % 3 ? '#f4efe1' : '#ffb0c8'; ctx.fillRect(Math.round(px2), Math.round(py2), 4, 3); } }
  }
  function drawChest(o) { if (o.d.card) { if (o.open) return; const s = cardSpr(); ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); twinkle(X(o.x) - s.ox, Y(o.y) - s.oy, s.can.width, s.can.height, Math.round(o.x * 7 + o.y * 3)); return; }
    shadow(o.x, o.y + 1, o.big ? 5 : 3.5); const s = chestSpr(o.big, o.open); ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); if (!o.open) twinkle(X(o.x) - s.ox, Y(o.y) - s.oy, s.can.width, s.can.height, Math.round(o.x * 7 + o.y * 3)); }
  function drawDoor(o) { const s = doorSpr(o.d.look || o.kind, o.d.tw, o.d.th); ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); }
  // traps that cover ground (game.js hazardStep): what each looks like down, warning and up
  function drawTrap(o) {
    const d = o.d, ph = o.ph, w = T * S;
    if (d.kind === 'spikes') {
      for (let ty = d.y; ty < d.y + (d.th || 1); ty++) for (let tx = d.x; tx < d.x + (d.tw || 1); tx++) {
        const x0 = X(tx * T), y0 = Y(ty * T); ctx.fillStyle = '#2e3038'; ctx.fillRect(x0 + 1, y0 + 1, w - 2, w - 2);
        for (const [a, b] of [[0.28, 0.32], [0.72, 0.32], [0.28, 0.76], [0.72, 0.76]]) {
          const cx = x0 + a * w, cy = y0 + b * w;
          if (ph === 'up') { ctx.fillStyle = '#d8dce6'; ctx.beginPath(); ctx.moveTo(cx - 1.3 * S, cy); ctx.lineTo(cx + 1.3 * S, cy); ctx.lineTo(cx, cy - 4.6 * S * ZK); ctx.fill(); }
          else if (ph === 'warn') { ctx.fillStyle = frame % 6 < 3 ? '#c8ccd6' : '#8a8e98'; ctx.fillRect(cx - S * 0.6, cy - S * 1.1, S * 1.2, S * 1.2); }
          else { ctx.fillStyle = '#14161c'; ctx.fillRect(cx - S * 0.55, cy - S * 0.45, S * 1.1, S * 0.9); }
        }
      }
    } else if (d.kind === 'flames') {
      const x = X(o.x), y = Y(o.y), r = w * 0.42; ctx.fillStyle = '#24262c'; ctx.fillRect(x - r, y - r * 0.7, r * 2, r * 1.4); ctx.fillStyle = ph === 'down' ? '#4a4e58' : '#a05a30';
      for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * r * 0.4 - S * 0.3, y - r * 0.6, S * 0.6, r * 1.2);
      if (ph === 'warn' && fresh && frame % 5 === 0) puff(o.x + (Math.random() - 0.5) * 4, o.y, { kind: 'dust', r: 1, gr: 2.5, vy: -6, life: 0.8 });
      if (ph === 'up') { for (let k = 0; k < 4; k++) { const h = (4 + k * 4) * S * ZK, rr = (3.2 - k * 0.6) * S; ellipse(x + Math.sin(frame * 0.7 + k) * S, y - h, rr, rr * 1.35, ['#ff5a1e', '#ff8a28', '#ffc040', '#fff0a0'][k]); }
        if (fresh) puff(o.x + (Math.random() - 0.5) * 5, o.y, { kind: 'spark', z: 6, vz: 30, vx: (Math.random() - 0.5) * 10, life: 0.4, col: '#ffb040' }); }
    } else if (d.kind === 'laser' || d.kind === 'tripwire') {
      const lz = (d.kind === 'laser' ? 4.6 : 1.2) * S * ZK, ax = X((d.x + 0.5) * T), ay = Y((d.y + 0.5) * T) - lz, bx = X(((d.x2 != null ? d.x2 : d.x) + 0.5) * T), by = Y(((d.y2 != null ? d.y2 : d.y) + 0.5) * T) - lz;
      if (d.kind === 'laser') {
        for (const [px, py] of [[ax, ay], [bx, by]]) { ctx.fillStyle = '#2a2c34'; ctx.fillRect(px - 1.5 * S, py - S, 3 * S, lz + 2 * S); ctx.fillStyle = ph === 'down' ? '#601010' : '#ff3030'; ctx.fillRect(px - 0.7 * S, py - 0.3 * S, 1.4 * S, 1.4 * S); }
        if (ph === 'up') { ctx.globalAlpha = 0.35; line(ax, ay, bx, by, '#ff5050', 0, 4 * S); ctx.globalAlpha = 1; line(ax, ay, bx, by, '#ffd0d0', 0, Math.max(1, S)); }
        else if (ph === 'warn' && frame % 4 < 2) { ctx.globalAlpha = 0.55; line(ax, ay, bx, by, '#ff3030', 0, 1); ctx.globalAlpha = 1; }
      } else {
        if (o.cut) { line(ax, ay, ax + (bx - ax) * 0.18, ay + (by - ay) * 0.18, '#a0a4ac', 0, 1); line(bx, by, bx - (bx - ax) * 0.18, by - (by - ay) * 0.18, '#a0a4ac', 0, 1); }
        else line(ax, ay, bx, by, frame % 50 < 4 ? '#ffffff' : '#b8bcc6', 0, 1);
        for (const [px, py] of [[ax, ay], [bx, by]]) { ctx.fillStyle = '#6a5a40'; ctx.fillRect(px - S * 0.6, py - S * 0.6, S * 1.2, lz + S * 1.2); }
      }
    } else if (d.kind === 'acid') {
      if (o.off) return; const cx = X(o.mx == null ? o.x : o.mx), cy = Y(o.my == null ? o.y : o.my), r = (d.r || 3) * T * S;
      ctx.save(); ctx.globalAlpha = 0.22; ellipse(cx, cy, r * 0.8, r * 0.42, '#7a9a2a'); ctx.globalAlpha = 0.14; ellipse(cx, cy - 14 * S * ZK, r * 0.85, r * 0.5, '#9aa890');
      ctx.globalAlpha = 0.6; for (let k = 0; k < 16; k++) { const a = k * 2.399, rr = r * 0.75 * ((k * 0.37) % 1), px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.5, fall = ((frame * 3 + k * 7) % 24) / 24; line(px, py - (18 - fall * 18) * S * ZK, px - S * 0.6, py - (14 - fall * 18) * S * ZK, '#c8f0a0', 0, 1); }
      ctx.restore();
    } else if (d.kind === 'mist') {
      if (o.off) return; const cx = X(o.mx == null ? o.x : o.mx), cy = Y(o.my == null ? o.y : o.my), r = (d.r || 3) * T * S;
      ctx.save(); for (let k = 0; k < 5; k++) { const a = k * 1.3 + frame * 0.01, rx = r * (0.55 + 0.12 * Math.sin(frame * 0.02 + k)); ctx.globalAlpha = 0.1; ellipse(cx + Math.cos(a) * r * 0.35, cy + Math.sin(a) * r * 0.2 - 4 * S * ZK, rx, rx * 0.55, k % 2 ? '#cfe8d8' : '#e0d4f0'); } ctx.restore();
    } else if (d.kind === 'snare') {
      const x = X(o.x), y = Y(o.y), r = 3 * S; ellipse(x, y, r + 1, r * 0.6 + 1, '#1a1a1e');
      if (o.shut > 0) { ellipse(x, y - 1.4 * S * ZK, r * 0.7, r * 0.5, '#6a6e78'); ctx.fillStyle = '#a8aeb8'; ctx.fillRect(x - r * 0.7, y - 2 * S * ZK, r * 1.4, S); }
      else { ellipse(x, y, r, r * 0.6, '#5a5e68'); ellipse(x, y, r * 0.55, r * 0.33, '#2a2c32'); ctx.fillStyle = '#c8ccd6'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.fillRect(x + Math.cos(a) * r * 0.8 - S * 0.3, y + Math.sin(a) * r * 0.48 - S * 0.6, S * 0.6, S * 0.9); } }
    }
  }
  function drawSensor(o) { const s = propSpr('sensor'); ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy)); const lit = o.lit > 0; disc(X(o.x), Y(o.y) - 6 * S * ZK + 1, Math.max(1, S * 0.6), lit ? '#9ff8ff' : (frame % 50 < 25 ? '#ff4040' : '#601010')); }
  function drawPickup(k) {
    const x = X(k.x), y = Y(k.y) - k.z * S * ZK - 2;
    ctx.globalAlpha = 0.3; ellipse(x, Y(k.y) + 1, 1.6 * S, 0.8 * S, '#000'); ctx.globalAlpha = 1;
    if (k.kind === 'coin') { const w = (frame >> 3) % 4 === 1 ? 1 : 2; ctx.fillStyle = '#101220'; ctx.fillRect(Math.round(x - w - 1), Math.round(y - 4), w * 2 + 2, 8); ctx.fillStyle = k.n >= 5 ? '#ff9a3a' : '#ffd23f'; ctx.fillRect(Math.round(x - w), Math.round(y - 3), w * 2, 6); }
    else if (k.kind === 'heart' || k.kind === 'heartc') { const s = k.kind === 'heartc' ? 2 : 1; heartPx(x, y - 2, s); if (k.kind === 'heartc') twinkle(x - 3 * S, y - 5 * S, 6 * S, 7 * S, Math.round(k.x * 7 + k.y * 3)); }
  }
  function heartPx(x, y, s) {
    const rows = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];
    ctx.fillStyle = '#101220'; ctx.fillRect(Math.round(x - 4 * s - 1), Math.round(y - 3 * s - 1), 8 * s + 2, 6 * s + 2);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) if (rows[j][i] === '1') { ctx.fillStyle = j < 2 && i < 3 ? '#ffb0b8' : '#f03a50'; ctx.fillRect(Math.round(x - 4 * s + i * s), Math.round(y - 3 * s + j * s), s, s); }
  }
  function frameOf(e, t) { if (Math.hypot(e.mvx || 0, e.mvy || 0) > 2) return 1 + (Math.floor((e.walk || 0) / 3.2) % 2); return 0; }
  let heroHa = null;                                       // the way the hero was last drawn facing
  function drawHero(g) {
    const p = g.p, hat = !!g.st.items.hat, Wp = Gm().weaponOf(g), wid = Gm().hasWeapon(g) ? Wp.id : 'none', shape = (hat ? 'heroHat' : 'hero') + (wid !== 'bat' ? '_' + wid : '');   // (empty-handed until the bat is out of the closet)
    if (p.iframes > 0 && !p.down && frame % 6 < 3) return;
    let fr = frameOf(p), rot = 0;
    const swinging = p.swingT > 0 || p.spinT > 0;
    if (swinging) fr = 4;
    else if (p.charging && p.chargeT > 0.06) fr = 3;
    const x = X(p.x), y = Y(p.y);
    if (p.swim && !p.down) { drawSwimmer(p, shape, x, y); return; }
    shadow(p.x, p.y, 2.6);
    if (p.down) { ctx.save(); ctx.translate(Math.round(x), Math.round(y - 2)); ctx.rotate(Math.PI / 2); const s = charSpr(shape, -Math.PI / 2, 0); ctx.drawImage(s.can, -s.ox, -s.oy + 4 * S); ctx.restore(); return; }
    // which way the hero is drawn: where they are walking (or rolling); while swinging, where they swing
    const mv = Math.hypot(p.mvx || 0, p.mvy || 0) > 2, aiming = swinging || (p.charging && p.chargeT > 0.06);
    let ha = p.rollT > 0 ? Math.atan2(p.rdy, p.rdx) : !aiming && mv ? Math.atan2(p.mvy, p.mvx) : p.face;
    if (!aiming && !mv && p.rollT <= 0 && heroHa != null && Math.abs(Math.atan2(Math.sin(heroHa - p.face), Math.cos(heroHa - p.face))) < 0.8) ha = heroHa;
    heroHa = ha;
    let flip = 1, hop = 0;
    if (p.rollT > 0) { const u = 1 - p.rollT / P.roll.time; if (Math.abs(p.rdy) > Math.abs(p.rdx) * 1.4) { flip = Math.max(0.24, Math.abs(Math.cos(u * Math.PI))); hop = Math.sin(u * Math.PI) * 2.4 * S; } else rot = u * TAU * (p.rdx >= 0 ? 1 : -1); }
    const s = charSpr(shape, ha, fr, 8);
    // the bat swing (drawn behind when swinging upward)
    const up = Math.sin(batAngle(p, Wp)) < 0, guard = Wp.block && p.charging && !swinging && p.rollT <= 0, gUp = Math.sin(p.face) < -0.5;
    if (swinging && up) drawBat(p, Wp);
    if (guard && gUp) drawBrolly(p);
    if (rot) { ctx.save(); ctx.translate(Math.round(x), Math.round(y - 4 * S)); ctx.rotate(rot); ctx.drawImage(s.can, -s.ox, -s.oy + 4 * S); ctx.restore(); }
    else if (flip !== 1) { ctx.save(); ctx.translate(Math.round(x), Math.round(y - 4 * S - hop)); ctx.scale(1, flip); ctx.drawImage(s.can, -s.ox, -s.oy + 4 * S); ctx.restore(); }
    else ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(y - s.oy));
    if (swinging && !up) drawBat(p, Wp);
    if (guard && !gUp) drawBrolly(p);
    if (p.charging && p.chargeT >= P.spin.charge && frame % 8 < 4) { const a = p.face, bx = x + Math.cos(a + 0.9) * 4 * S, by = y - 6 * S + Math.sin(a + 0.9) * 2 * S; disc(bx, by, 1.5, '#fff6c0'); }
  }
  // how each weapon looks mid-swing: colour, grip, thickness, swoosh colour, and a few specials
  const WLOOK = {
    bat: { c: '#c49660', grip: '#46301e', w: 2, sw: '#fff6c0' },
    knife: { c: '#dfe4ee', grip: '#3c2c22', w: 1, sw: '#ffffff' }, pistol: { c: '#2c2e36', grip: '#1c1c20', w: 2, sw: '#ffe680' }, fists: { c: '#e0b090', grip: '#e0b090', w: 2, sw: '#ffe8d0' },
    paper: { c: '#f2eee2', grip: '#9a9aa8', w: 3, sw: '#ffffff', stripe: '#7a7a8a' },
    club: { c: '#c8ccd6', grip: '#2a2a30', w: 1, sw: '#e8f4ff', head: '#f0f4fc' },
    umbrella: { c: '#3a5ab8', grip: '#6a4428', w: 3, sw: '#c8d8ff' },
    whip: { c: '#3a3a44', grip: '#202024', w: 1, sw: '#d8f0ff', wavy: true, head: '#e0e4f0' },
    foilsword: { c: '#eef2fa', grip: '#8a8e9a', w: 2, sw: '#d8f4ff', shine: true },
    trowel: { c: '#e8c058', grip: '#7a4a28', w: 2, sw: '#fff0b0', head: '#f4d878' },
    bronze: { c: '#e8a050', grip: '#6a3a1a', w: 3, sw: '#ffe0a0', shine: true },
    plunger: { c: '#c49a64', grip: '#c49a64', w: 2, sw: '#ffb0a0', head: '#c83e32' },
    baguette: { c: '#d0964e', grip: '#b07a3a', w: 3, sw: '#ffe8b0' },
    chicken: { c: '#fad846', grip: '#f4cc3c', w: 3, sw: '#fff6a0', wavy: true, head: '#dc3228' },
    pan: { c: '#1a1a1e', grip: '#1a1a1e', w: 2, sw: '#d0d8e8', head: '#54586a' },
    noodle: { c: '#ff74b0', grip: '#ff74b0', w: 3, sw: '#ffc0e0', wavy: true },
    fish: { c: '#8ca6be', grip: '#6e88a4', w: 3, sw: '#d8f0ff', head: '#d6e2ea' },
  };
  // ---------------------------------------------------------------- the city moves (looks only: nothing here touches the game)
  // traffic that queues, gives way and stops for you (and honks), people on the pavements who step around lampposts
  // and wait for you to pass, pigeons that scatter, boats out at sea, cloud shadows drifting over the streets by day
  let AMB = null;
  const CAR_A = { e: -Math.PI / 2, w: Math.PI / 2, s: 0, n: Math.PI };
  const WALK_SHAPES = ['tourist', 'jogger', 'granny', 'kid', 'birder', 'mailman', 'clerk', 'gail', 'fisher', 'baker'];
  const laneLen = L => Math.hypot(L.x1 - L.x0, L.y1 - L.y0) * T;
  const lanePos = (L, u, len) => [(L.x0 + (L.x1 - L.x0) * u / len) * T, (L.y0 + (L.y1 - L.y0) * u / len) * T];
  function ambInit(g) {
    const M = g.mc.M, A0 = { g, mapId: g.mapId, cars: [], walkers: [], boats: [], flocks: [], birds: [], clouds: [] };
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const prep = L => { const len = laneLen(L); L.hx = (L.x1 - L.x0) * T / len; L.hy = (L.y1 - L.y0) * T / len; L.dir = Math.abs(L.hx) > Math.abs(L.hy) ? (L.hx > 0 ? 'e' : 'w') : (L.hy > 0 ? 's' : 'n'); return len; };
    for (const L of M.traffic || []) { const len = prep(L); for (let k = 0; k < L.n; k++) A0.cars.push({ L, len, u: (k + rnd() * 0.6) / L.n * len, col: Math.floor(rnd() * 4), v: (L.speed || 40) * (0.85 + rnd() * 0.3), sp: 0, honkT: 0, waitT: 0, x: 0, y: 0 }); }
    const shapes = WALK_SHAPES.filter(s => SHAPE[s]);
    for (const L of M.walkers || []) { const len = prep(L); for (let k = 0; k < L.n; k++) A0.walkers.push({ L, len, u: rnd() * len, s: rnd() < 0.5 ? 1 : -1, shape: (L.shapes && L.shapes.every(s => SHAPE[s]) ? L.shapes : shapes)[Math.floor(rnd() * (L.shapes && L.shapes.every(s => SHAPE[s]) ? L.shapes : shapes).length)], v: L.v ? L.v * (0.8 + rnd() * 0.4) : 8 + rnd() * 6, off: 0, offT: 0, walk: rnd() * 9, wait: 0, bump: 0, tries: 0, x: 0, y: 0, a: 0 }); }
    for (const L of M.boats || []) { const len = prep(L); for (let k = 0; k < L.n; k++) A0.boats.push({ L, len, u: (k + rnd()) / L.n * len, v: L.speed || 8, kind: L.kind || 'sailboat' }); }
    for (const o of g.objs) if (o.k === 'prop' && o.kind === 'pigeons') A0.flocks.push({ o, gone: 0 });
    if (M.outdoor && !['sewer', 'metro', 'hollow'].includes(M.theme)) for (let k = 0; k < 6; k++) A0.clouds.push({ x: rnd() * g.w * T, y: rnd() * g.h * T, r: 70 + rnd() * 80, v: 3 + rnd() * 4 });
    A0.saucers = []; for (let k = 0; k < (M.saucers || 0); k++) A0.saucers.push({ x: rnd() * g.w * T, y: rnd() * g.h * T, a: rnd() * TAU, v: 22 + rnd() * 16, t: rnd() * 20, hover: 0 });
    for (const o of g.objs) if (o.k === 'prop' && o.kind === 'ufohover') A0.saucers.push({ x: o.x, y: o.y, fixed: 1, t: rnd() * 20, hover: 1e9 });
    A0.drones = []; if (M.drones && (!M.dronesIf || g.st.flags[M.dronesIf])) for (let k = 0; k < M.drones; k++) A0.drones.push({ x: rnd() * g.w * T, y: rnd() * g.h * T, a: rnd() * TAU, v: 26 + rnd() * 14, t: rnd() * 20 });
    A0.hide = new Set();
    return A0;
  }
  function ambStep(g, dt) {
    if (!AMB || AMB.mapId !== g.mapId || AMB.g !== g) AMB = ambInit(g);
    dt = Math.min(dt, 0.1);
    const p = g.p, pz = p.el || 0, px = p.x, py = p.y + (p._zk || 0), cars = AMB.cars;
    for (const c of cars) { const q = lanePos(c.L, c.u, c.len); c.x = q[0]; c.y = q[1]; }
    for (const c of cars) {
      const L = c.L, vert = L.dir === 'n' || L.dir === 's';
      const ahead = (ox, oy, w, d) => { const dx = ox - c.x, dy = oy - c.y, f = dx * L.hx + dy * L.hy, s2 = Math.abs(-dx * L.hy + dy * L.hx); return f > 0 && f < (d || 17) && s2 < w; };
      let blocked = false, byP = false;
      if (pz < 4 && !p.down && ahead(px, py, 6.5, 16)) blocked = byP = true;
      if (!blocked) for (const o of cars) if (o !== c && (o.L === L || (vert && !(o.L.dir === 'n' || o.L.dir === 's'))) && ahead(o.x, o.y, 5.5, o.L === L ? 19 : 15)) { blocked = true; break; }
      if (!blocked) for (const w of AMB.walkers) if (!(w.L.z > 4) && ahead(w.x, w.y, 5, 12)) { blocked = true; break; }
      c.sp += ((blocked ? 0 : c.v) - c.sp) * Math.min(1, dt * (blocked ? 9 : 1.4));
      c.u += c.sp * dt; if (c.u > c.len) c.u -= c.len;
      if (byP) { c.waitT += dt; if (c.waitT > 0.6 && (c.honkT -= dt) <= 0) { c.honkT = 2.4; float(c.x, c.y, 'HONK!', '#ffe680', 1, 0.9, 9); if (R.onAmbient) R.onAmbient('honk', c.x, c.y); } }
      else { c.waitT = 0; c.honkT = 0; }
    }
    for (const w of AMB.walkers) {
      const L = w.L, b = lanePos(L, w.u, w.len), nx = -L.hy, ny = L.hx;
      const blockedAt = (off) => { const ax = b[0] + L.hx * w.s * 5 + nx * off, ay = b[1] + L.hy * w.s * 5 + ny * off; for (const o of Gm().objsIn(g, ax - 6, ay - 6, ax + 6, ay + 6)) if (o.live && (o.solid || o.k === 'npc') && !(Math.abs((o.el || 0) - (L.z || 0)) > 4) && Math.abs(o.x - ax) < o.w / 2 + 2 && Math.abs(o.y + (o._zk || 0) - ay) < o.h / 2 + 2) return true; return false; };
      const blk = blockedAt(w.off);
      if (Math.abs(pz - (L.z || 0)) < 4 && Math.hypot(px - (b[0] + L.hx * w.s * 5 + nx * w.off), py - (b[1] + L.hy * w.s * 5 + ny * w.off)) < 6) w.wait = 0.6;
      if (blk) { w.bump += dt; if (w.bump > 0.2) { w.bump = 0; w.offT = w.offT > 0 ? -6 : w.offT < 0 ? 0 : 6; if (++w.tries > 3) { w.s = -w.s; w.tries = 0; } } }
      else { w.tries = 0; if (w.offT !== 0 && (frame + w.u) % 60 < 1 && !blockedAt(0)) w.offT = 0; }
      w.off += (w.offT - w.off) * Math.min(1, dt * 3.5);
      w.moving = !blk && w.wait <= 0; if (w.wait > 0) w.wait -= dt;
      if (w.moving) { w.u += w.s * w.v * dt; w.walk += w.v * dt; if (w.u > w.len) { w.u = w.len; w.s = -1; } if (w.u < 0) { w.u = 0; w.s = 1; } }
      w.x = b[0] + nx * w.off; w.y = b[1] + ny * w.off; w.a = Math.atan2(L.hy * w.s, L.hx * w.s);
    }
    for (const bt of AMB.boats) { bt.u += bt.v * dt; if (bt.u > bt.len) bt.u -= bt.len; const q = lanePos(bt.L, bt.u, bt.len); bt.x = q[0]; bt.y = q[1]; }
    for (const f of AMB.flocks) {
      if (f.gone > 0) { f.gone -= dt; if (f.gone <= 0) AMB.hide.delete(f.o); continue; }
      if (Math.hypot(px - f.o.x, py - (f.o.y + (f.o._zk || 0))) < 22 && Math.abs(pz - (f.o.el || 0)) < 8) {
        f.gone = 18 + Math.random() * 10; AMB.hide.add(f.o);
        for (let k = 0; k < 9; k++) { const a = Math.atan2(f.o.y - py, f.o.x - px) + (Math.random() - 0.5) * 1.6; AMB.birds.push({ x: f.o.x + (Math.random() - 0.5) * 6, y: f.o.y + (Math.random() - 0.5) * 3, z: (f.o.el || 0) + 1, vx: Math.cos(a) * (30 + Math.random() * 25), vy: Math.sin(a) * (20 + Math.random() * 18), vz: 20 + Math.random() * 16, t: 0, ph: Math.random() * 6 }); }
        if (R.onAmbient) R.onAmbient('flap', f.o.x, f.o.y);
      }
    }
    for (const bd of AMB.birds) { bd.t += dt; bd.x += bd.vx * dt; bd.y += bd.vy * dt; bd.z += bd.vz * dt; bd.vz += 4 * dt; }
    AMB.birds = AMB.birds.filter(bd => bd.t < 3);
    for (const u of AMB.drones || []) {
      u.t += dt; u.a += Math.sin(u.t * 0.31 + u.v) * 0.5 * dt; u.x += Math.cos(u.a) * u.v * dt; u.y += Math.sin(u.a) * u.v * 0.7 * dt;
      if (u.x < -40) u.x = g.w * T + 30; else if (u.x > g.w * T + 40) u.x = -30; if (u.y < -40) u.y = g.h * T + 30; else if (u.y > g.h * T + 40) u.y = -30;
    }
    for (const u of AMB.saucers || []) {
      u.t += dt; if (u.fixed) continue; if (u.hover > 0) { u.hover -= dt; continue; }
      u.a += Math.sin(u.t * 0.23 + u.v) * 0.4 * dt; u.x += Math.cos(u.a) * u.v * dt; u.y += Math.sin(u.a) * u.v * 0.7 * dt;
      if (u.x < -60) u.x = g.w * T + 50; else if (u.x > g.w * T + 60) u.x = -50; if (u.y < -60) u.y = g.h * T + 50; else if (u.y > g.h * T + 60) u.y = -50;
      if (Math.random() < dt * 0.04) u.hover = 4 + Math.random() * 5;
    }
    for (const c of AMB.clouds) { c.x += c.v * dt; c.y += c.v * 0.3 * dt; if (c.x > g.w * T + c.r) c.x = -c.r; if (c.y > g.h * T + c.r) c.y = -c.r; }
  }
  const laneFade = (u, len) => Math.max(0, Math.min(1, Math.min(u, len - u) / 22));
  function carSpr(col, dir) { return sprite('mcar' + col + dir, () => mod('mcarm' + col, () => voxModel(carShape(CAR_COLS[col]), 9.4, 4.8, 6.6)), CAR_A[dir]); }
  function drawCar(c) {
    const a = laneFade(c.u, c.len); if (a <= 0) return;
    const s = carSpr(c.col, c.L.dir); ctx.globalAlpha = a;
    ctx.globalAlpha = a * 0.4; ellipse(X(c.x), Y(c.y) + 1, (c.L.dir === 'e' || c.L.dir === 'w' ? 9.5 : 5) * S, (c.L.dir === 'e' || c.L.dir === 'w' ? 3.4 : 6) * S, '#04050a'); ctx.globalAlpha = a;
    ctx.drawImage(s.can, Math.round(X(c.x) - s.ox), Math.round(Y(c.y) - s.oy)); ctx.globalAlpha = 1;
  }
  function drawWalker(w) {
    const s = charSpr(w.shape, w.a, w.moving ? 1 + (Math.floor(w.walk / 2.4) % 2) : 0), wy = Y(w.y) - (w.L.z || 0) * S * ZK;
    ctx.globalAlpha = 0.35; ellipse(X(w.x), wy + 0.5, 2.6 * S, 1.2 * S, '#04050a'); ctx.globalAlpha = 1;
    ctx.drawImage(s.can, Math.round(X(w.x) - s.ox), Math.round(wy - s.oy));
  }
  function drawBoat(bt) {
    const a = laneFade(bt.u, bt.len); if (a <= 0) return;
    const s = propSpr(bt.kind), bob = Math.round(Math.sin(frame / 22 + bt.u * 0.05) * 0.8 * S), x = Math.round(X(bt.x)), y = Math.round(Y(bt.y) - s.oy + bob);
    ctx.globalAlpha = a;
    if (bt.L.dir === 'w') { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(s.can, -s.ox, y); ctx.restore(); } else ctx.drawImage(s.can, x - s.ox, y);
    ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#9fc0cc'; for (let k = 1; k < 5; k++) ctx.fillRect(x + (bt.L.dir === 'w' ? 1 : -1) * (s.ox + k * 3 * S) - 1, Math.round(Y(bt.y)) + ((frame >> 3) + k) % 2, Math.round(2 * S), 1);   // a wake
    ctx.globalAlpha = 1;
  }
  function drawBirds() {
    for (const bd of AMB.birds) {
      const x = Math.round(X(bd.x)), y = Math.round(Y(bd.y) - bd.z * S * ZK), up = Math.sin(frame / 3 + bd.ph) > 0;
      ctx.globalAlpha = Math.min(1, 3 - bd.t); ctx.fillStyle = '#2a2c34';
      ctx.fillRect(x - 2, y + (up ? -1 : 0), 2, 1); ctx.fillRect(x + 1, y + (up ? -1 : 0), 2, 1); ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  let cloudC = null;
  // saucers over the back country: they wander, stop, shine a light on something, and move on. Some just hang over one
  // spot (a cow, mostly). Drawn only: nothing in the game knows about them
  function drawSaucers(g) {
    if (!AMB || !AMB.saucers || !AMB.saucers.length) return;
    const spr = propSpr('ufofly');
    for (const u of AMB.saucers) {
      const sx = X(u.x), sy = Y(u.y); if (sx < -90 || sx > W + 90 || sy < -70 || sy > H + 200) continue;
      const zh = ((u.fixed ? 30 : 46) + Math.sin(u.t * 1.4) * 2.5) * S * ZK;
      ctx.globalAlpha = 0.24; ellipse(sx, sy, 9 * S, 4 * S, '#05050c'); ctx.globalAlpha = 1;
      if (u.hover > 0) {
        ctx.globalAlpha = 0.14 + 0.05 * Math.sin(frame / 5); ctx.fillStyle = '#9dffb8';
        ctx.beginPath(); ctx.moveTo(sx - 2.2 * S, sy - zh + 2 * S); ctx.lineTo(sx + 2.2 * S, sy - zh + 2 * S); ctx.lineTo(sx + 7 * S, sy); ctx.lineTo(sx - 7 * S, sy); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.3; ellipse(sx, sy, 7 * S, 3 * S, '#9dffb8'); ctx.globalAlpha = 1;
      }
      ctx.drawImage(spr.can, Math.round(sx - spr.ox), Math.round(sy - spr.oy - zh));
    }
  }
  // patrol drones over the city, once the screens have gone up: a shadow, a red eye, a searchlight on the pavement
  function drawSkyDrones(g) {
    if (!AMB || !AMB.drones || !AMB.drones.length) return;
    for (const u of AMB.drones) {
      const sx = X(u.x), sy = Y(u.y); if (sx < -60 || sx > W + 60 || sy < -50 || sy > H + 200) continue;
      const zh = (34 + Math.sin(u.t * 1.7) * 1.5) * S * ZK, spr = charSpr('huntdrone', u.a, (frame >> 1) & 1);
      ctx.globalAlpha = 0.2; ellipse(sx, sy, 3.6 * S, 1.6 * S, '#05050c');
      ctx.globalAlpha = 0.1; ctx.fillStyle = '#ff4a40'; ctx.beginPath(); ctx.moveTo(sx - S, sy - zh + 4 * S); ctx.lineTo(sx + S, sy - zh + 4 * S); ctx.lineTo(sx + 4.6 * S, sy); ctx.lineTo(sx - 4.6 * S, sy); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.18; ellipse(sx, sy, 4.6 * S, 2 * S, '#ff4a40'); ctx.globalAlpha = 1;
      ctx.drawImage(spr.can, Math.round(sx - spr.ox), Math.round(sy - spr.oy - zh));
    }
  }
  function drawClouds(g) {
    if (!AMB || !AMB.clouds.length || Gm().nightK(g) > 0.6) return;
    if (!cloudC) { const [c, x] = mk(128, 128), gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(8,12,30,1)'); gr.addColorStop(0.6, 'rgba(8,12,30,0.6)'); gr.addColorStop(1, 'rgba(8,12,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); cloudC = c; }
    ctx.globalAlpha = 0.11;
    for (const c of AMB.clouds) { const r = c.r * S; ctx.drawImage(cloudC, Math.round(X(c.x) - r * 1.4), Math.round(Y(c.y) - r * 0.8), Math.round(r * 2.8), Math.round(r * 1.6)); }
    ctx.globalAlpha = 1;
  }
  // the guide arrow: where the task you follow wants you to go (a door, a ladder, a person, a thing)
  function drawGuide(g, ob) {
    if (!ob || g.p.down) return;
    const tx = X(ob.x), ty = Y(ob.y) - (ob.el || 0) * S * ZK - 13 * S, bob = Math.sin(frame / 7) * 1.4 * S;
    const L = W * 0.08, R2 = W * 0.86, Tt = H * 0.16, B2 = H * 0.8, inView = tx > L && tx < R2 && ty > Tt && ty < B2;
    const tri = (x, y, a, s2) => {                      // a gold arrowhead pointing along a
      const c = Math.cos(a), si = Math.sin(a), pts = [[s2, 0], [-s2 * 0.7, s2 * 0.75], [-s2 * 0.35, 0], [-s2 * 0.7, -s2 * 0.75]].map(([u, v]) => [x + u * c - v * si, y + u * si + v * c]);
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath();
      ctx.globalAlpha = 0.8; ctx.lineWidth = Math.max(1, S * 0.35); ctx.strokeStyle = '#141626'; ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.globalAlpha = 1;
    };
    ctx.globalAlpha = 0.78 + 0.22 * Math.sin(frame / 7);
    if (inView) { if (Math.hypot(ob.x - g.p.x, ob.y - g.p.y) > 10) tri(tx, ty + bob * 0.6, Math.PI / 2, 1.25 * S); }
    else {
      const cx = W / 2, cy = H / 2, dx = tx - cx, dy = ty - cy, k = Math.min(dx > 0 ? (R2 - cx) / dx : dx < 0 ? (L - cx) / dx : 1e9, dy > 0 ? (B2 - cy) / dy : dy < 0 ? (Tt - cy) / dy : 1e9);
      const ex = cx + dx * k, ey = cy + dy * k, a = Math.atan2(dy, dx);
      tri(ex - Math.cos(a) * 2 * S + Math.cos(a) * Math.sin(frame / 7) * S, ey - Math.sin(a) * 2 * S, a, 1.4 * S);
    }
    ctx.globalAlpha = 1;
  }
  function drawCompass(g) {
    if (!g.st.items.compass || g.p.down) return;
    const p = g.p; let best = null, bd = 1e9;
    for (const o of g.objs) {
      const hidden = (o.k === 'chest' && !o.open && Gm().cond(g, o.d.appear)) || (o.k === 'dig' && o.live) || (o.k === 'prop' && o.d && o.d.relay && !g.st.flags[o.d.relay]);
      if (!hidden) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; best = o; }
    }
    if (!best || bd < 14) return;
    const a = Math.atan2(best.y - p.y, best.x - p.x), pulse = 0.5 + 0.5 * Math.sin(frame / 9), r = (7 + pulse) * S;
    const x = X(p.x) + Math.cos(a) * r, y = Y(p.y) + Math.sin(a) * r * 0.6;
    ctx.globalAlpha = 0.55 + pulse * 0.35;
    for (let k = 0; k < 4; k++) { const w = 3 - k * 0.8; line(x - Math.cos(a) * k * 1.2 - Math.sin(a) * w, y - Math.sin(a) * k * 1.2 * 0.6 + Math.cos(a) * w * 0.6, x - Math.cos(a) * k * 1.2 + Math.sin(a) * w, y - Math.sin(a) * k * 1.2 * 0.6 - Math.cos(a) * w * 0.6, '#e8c860'); }
    ctx.globalAlpha = 1;
  }
  function drawSwimmer(p, shape, x, y) {
    const moving = Math.hypot(p.mvx, p.mvy) > 2, s = charSpr(shape, p.face, moving ? 1 + (Math.floor(p.walk / 2.4) % 2) : 0);
    const bob = Math.round(Math.sin(frame / 14) * 0.8), cut = Math.round(4.2 * S * ZK), hgt = s.oy - cut;
    ctx.globalAlpha = 0.45; ellipse(x, y + bob, 3.2 * S, 1.2 * S, '#0a1a24'); ctx.globalAlpha = 1;
    if (hgt > 0) ctx.drawImage(s.can, 0, 0, s.can.width, hgt, Math.round(x - s.ox), Math.round(y - s.oy + cut + bob), s.can.width, hgt);
    const u = (frame % 60) / 60; ctx.globalAlpha = 0.45 * (1 - u); ring(x, y + bob + 1, (2.8 + u * 3.2) * S, '#7e9ca8', 0.42); ctx.globalAlpha = 0.6; ring(x, y + bob + 1, 2.6 * S, '#5e7c88', 0.42); ctx.globalAlpha = 1;
    if (moving) { const a = Math.atan2(p.mvy, p.mvx) + Math.PI; ctx.fillStyle = '#7e9ca8'; for (const sg of [-1, 1]) for (let k = 1; k <= 3; k++) { if ((frame >> 2) % 3 === k - 1) continue; const aa = a + sg * 0.45; ctx.fillRect(Math.round(x + Math.cos(aa) * (2.5 + k * 1.6) * S), Math.round(y + bob + 1 + Math.sin(aa) * (1.2 + k * 0.7) * S), 2, 1); } }
  }
  function batAngle(p, W) {
    if (p.spinT > 0) return p.face + TAU * (1 - p.spinT / P.spin.time);
    const u = 1 - p.swingT / W.time; return p.swingA - W.arc / 2 + W.arc * Math.min(1, u * 1.4);
  }
  function drawBat(p, W) {
    const L = WLOOK[W.id] || WLOOK.bat, a = batAngle(p, W), x = X(p.x), y = Y(p.y) - 3.6 * S, r0 = 2.5 * S, r1 = (p.spinT > 0 ? W.spin.r - 2 : W.reach - 1.5) * S;
    // the swoosh
    const a0 = p.spinT > 0 ? a - 2.2 : p.swingA - W.arc / 2;
    for (let k = 0; k < 14; k++) { const aa = a0 + (a - a0) * k / 13, rr = r1 * 0.92; ctx.globalAlpha = 0.25 + 0.6 * k / 13; ctx.fillStyle = k > 10 ? '#ffffff' : L.sw; ctx.fillRect(Math.round(x + Math.cos(aa) * rr), Math.round(y + Math.sin(aa) * rr * 0.8), 2, 2); }
    ctx.globalAlpha = 1;
    const x0 = x + Math.cos(a) * r0, y0 = y + Math.sin(a) * r0 * 0.8, x1 = x + Math.cos(a) * r1, y1 = y + Math.sin(a) * r1 * 0.8;
    if (L.wavy) {                      // the antenna whip: a cable that ripples out to a shiny tip
      let px0 = x0, py0 = y0;
      for (let k = 1; k <= 16; k++) { const t = k / 16, rr = r0 + (r1 - r0) * t, aa = a + Math.sin(t * 8 - frame * 0.6) * 0.1 * t, px1 = x + Math.cos(aa) * rr, py1 = y + Math.sin(aa) * rr * 0.8; line(px0, py0, px1, py1, '#101220', 0, 3); line(px0, py0, px1, py1, L.c, 0, 1); px0 = px1; py0 = py1; }
      disc(px0, py0, 1.4, L.head); return;
    }
    line(x0, y0, x1, y1, '#101220', 0, L.w + 2); line(x0, y0, x1, y1, L.c, 0, L.w); line(x0, y0, x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25, L.grip, 0, L.w);
    if (L.stripe) line(x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8, L.stripe, 0, 1);
    if (L.head) disc(x1, y1, 1.6, L.head);
    if (L.shine) { const u = 0.4 + 0.5 * ((frame % 12) / 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u) - 1, 1, 1); }
  }
  // the umbrella, opened as a shield in front of you
  function drawBrolly(p) {
    const fx = Math.cos(p.face), fy = Math.sin(p.face), x = X(p.x) + fx * 4 * S, y = Y(p.y) - 3.4 * S + fy * 2.6 * S;
    const rx = (Math.abs(fy) * 4.6 + Math.abs(fx) * 1.6) * S, ry = (Math.abs(fx) * 4.2 + Math.abs(fy) * 2.4) * S * 0.8;
    ellipse(x, y, rx + 1, ry + 1, '#101220'); ellipse(x, y, rx, ry, '#3a5ab8');
    for (let k = -1; k <= 1; k++) line(x - fy * k * rx * 0.6, y + fx * k * ry * 0.6, x, y, '#2a4090');
    ellipse(x - rx * 0.3, y - ry * 0.35, Math.max(1, rx * 0.3), Math.max(1, ry * 0.2), '#7a9ae8'); disc(x, y, 1, '#e8e0d0');
  }
  function drawNpc(g, o) {
    if (o.d && o.d.cam) drawCamCone(g, o);   // (somebody keeping an eye on the room)
    shadow(o.x, o.y, 2.4);
    const s = charSpr(o.ch, o.face, 0);
    const bob = Math.sin(frame / 30 + o.x) > 0.95 ? 1 : 0;
    const raised = o.d.drawAbove && (!o.d.drawAboveWhen || Gm().cond(g, o.d.drawAboveWhen));
    const lift = raised ? o.d.drawAbove * S * ZK : 0;
    ctx.drawImage(s.can, Math.round(X(o.x) - s.ox), Math.round(Y(o.y) - s.oy - bob - lift));
    if (o.id === 'receipt_nell') {
      const handX = X(o.x) + 3 * S, canopyY = Y(o.y) - 13 * S - bob;
      line(handX, canopyY, handX, Y(o.y) - 4 * S, '#bca17a');
      ellipse(handX, canopyY, 6 * S, 3 * S, '#382842');
      ellipse(handX, canopyY - S, 5.5 * S, 2.8 * S, '#8a608f');
      line(handX, canopyY - 3 * S, handX + 3 * S, canopyY + S, '#bc91b4');
      disc(handX, canopyY - 3.5 * S, S * 0.6, '#dbc7a7');
    }
    if (Gm().target(g) === o && frame % 40 < 28) text('...', X(o.x), Y(o.y) - 13 * S - lift, 1, '#ffffff', '#141626');
  }
  function drawFoe(g, f) {
    if (f.ai === 'relay') { drawRelay(g, f); return; }
    if (!f.alive) return;
    const shape = foeShape(f, g);
    let z = 0, a = f.face, fr = frameOf(f);
    if (f.F.fly) { z = 1.5 + Math.sin(frame / 12 + f.x) * 0.8; }
    if (['wind', 'aim', 'windC', 'windT', 'lunge', 'charge', 'dash'].includes(f.st)) fr = (f.type === 'rat' || f.type === 'tvhead') ? fr : 3;
    if (f.stun > 0 || f.st === 'dazed' || f.st === 'stunned') a += Math.sin(frame * 0.6) * 0.15;
    if (f.type === 'rex' && f.st === 'core') { const s2 = charSpr('rex', Math.PI / 2, 3), hz = (11 + Math.sin(frame / 10) * 1.5) * S * ZK; ctx.globalAlpha = 0.85; ctx.drawImage(s2.can, Math.round(X(f.x) - s2.ox), Math.round(Y(f.y) - s2.oy - hz)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(frame / 5); ctx.drawImage(tintSpr(s2, '#ff3a7a'), Math.round(X(f.x) - s2.ox), Math.round(Y(f.y) - s2.oy - hz)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; return; }
    shadow(f.x, f.y, f.r * 1.15);
    const s = charSpr(shape, a, (f.type === 'tvhead' || f.type === 'relay') ? 0 : fr);
    const x = X(f.x), y = Y(f.y) - z * S * ZK;
    if (f.ai === 'phantom') { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(frame / 4); if (frame % 7 === 0) ctx.globalAlpha = 0.1; }
    if (f.st === 'break') { ctx.globalAlpha = frame % 4 < 2 ? 0.2 : 0.6; for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#ffffff' : '#7a8098'; ctx.fillRect(Math.round(x - 6 + Math.random() * 12), Math.round(y - 14 * S * ZK + Math.random() * 12 * S * ZK), 6, 1); } }
    ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(y - s.oy));
    ctx.globalAlpha = 1;
    // hit flash and telegraph tint
    const tele = ['wind', 'aim', 'windC', 'windT'].includes(f.st);
    if ((f.hurtT > 0 && frame % 4 < 2) || (tele && frame % 6 < 3)) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = tele ? 0.55 : 0.8; ctx.drawImage(tintSpr(s, tele ? '#ff3020' : '#ffffff'), Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    // what a sharp eye (or a paranoid one) sees: yellow eyes on a disguise
    if ((f.disguised || f.masked) && Gm().seesTrue(g) && frame % 50 < 30) { const hy = y - 8.2 * S * ZK * HS; ctx.fillStyle = '#ffd23f'; ctx.fillRect(Math.round(x - 1.5), Math.round(hy), 1, 1); ctx.fillRect(Math.round(x + 1.5), Math.round(hy), 1, 1); }
  }
  const tintCache = new Map();
  function tintSpr(s, col) {
    const k = s.can; let m = tintCache.get(k); if (!m) { m = {}; tintCache.set(k, m); }
    if (m[col]) return m[col];
    const [c, x] = mk(s.can.width, s.can.height); x.drawImage(s.can, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return m[col] = c;
  }
  function drawRelay(g, f) {
    const s = charSpr('relay', Math.PI / 2, 0), x = X(f.x), y = Y(f.y);
    ctx.globalAlpha = f.alive ? 1 : 0.55; ctx.drawImage(s.can, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1;
    if (f.alive && f.armed) { disc(x, y - 8 * S * ZK, 1.6 + (frame % 20 < 10 ? 1 : 0), '#e8b0ff'); if (fresh && frame % 6 === 0) sparks(f.x, f.y, 1, '#c46bff', 20, 8); }
    else if (!f.alive) { ctx.fillStyle = '#301830'; ctx.fillRect(Math.round(x - 1), Math.round(y - 8 * S * ZK), 3, 2); }
  }
  function groundMarks(g, f) {
    if (!f.alive) return;
    const F = f.F;
    if (f.st === 'aim') { const u = 1 - f.t / F.windup, len = 40 * S; line(X(f.x), Y(f.y) - 3 * S, X(f.x) + Math.cos(f.aimA) * len, Y(f.y) - 3 * S + Math.sin(f.aimA) * len, frame % (u > 0.6 ? 4 : 8) < 2 ? '#ff4030' : '#a01818', 2); }
    if (f.type === 'rex' && f.st === 'wind' && f.atk === 'tail') { ctx.globalAlpha = 0.3 + 0.4 * (1 - f.t / F.tail.windup); ring(X(f.x), Y(f.y), F.tail.r * S, '#ff4030', 0.6); ring(X(f.x), Y(f.y), F.tail.r * S - 1, '#ff4030', 0.6, 1, 0, 3); ctx.globalAlpha = 1; }
    if (f.type === 'rex' && f.st === 'wind' && f.atk === 'beam') { line(X(f.x), Y(f.y) - 4 * S, X(f.x) + Math.cos(f.face) * F.beam.len * S, Y(f.y) - 4 * S + Math.sin(f.face) * F.beam.len * S * 0.85, '#ff4030', 3); }
    if ((f.type === 'dale' && f.st === 'windC') || (f.type === 'rex' && f.st === 'wind' && (f.atk === 'slide' || f.atk === 'lunge'))) { const len = 26 * S; line(X(f.x), Y(f.y), X(f.x) + Math.cos(f.face) * len, Y(f.y) + Math.sin(f.face) * len, frame % 6 < 3 ? '#ff4030' : '#802020', 3); }
  }
  function foeTags(g, f) {
    const x = X(f.x), top = Y(f.y) - ((BOX[foeShape(f, g)] || [0, 0, 9])[2] * HS + 1.5) * S * ZK - (f.F.fly ? 3 * S : 0);
    if (['wind', 'aim', 'windC', 'windT'].includes(f.st) && frame % 8 < 6) text('!', x, top - 2, 1.4, '#ff4030', '#141626');
    else if (f.waking && g.wakeT > 0) text('!', x, top - 2 - Math.max(0, g.wakeT - 0.6) * 6 * S, 1.2, '#ffe680', '#141626');
    if (f.stun > 0 || f.st === 'dazed' || f.st === 'stunned') for (let k = 0; k < 3; k++) { const aa = frame / 8 + k * TAU / 3; ctx.fillStyle = '#ffe680'; ctx.fillRect(Math.round(x + Math.cos(aa) * 3 * S) - 1, Math.round(top + Math.sin(aa) * S), 3, 1); ctx.fillRect(Math.round(x + Math.cos(aa) * 3 * S), Math.round(top + Math.sin(aa) * S) - 1, 1, 3); }
    if (!f.boss && f.hp < f.maxHp && f.ai !== 'relay' && f.ai !== 'phantom') { const w = Math.round(5 * S), x0 = Math.round(x - w / 2); ctx.fillStyle = '#141626'; ctx.fillRect(x0 - 1, Math.round(top) + 3, w + 2, 3); ctx.fillStyle = '#ff5a5a'; ctx.fillRect(x0, Math.round(top) + 4, Math.round(w * f.hp / f.maxHp), 1); }
  }
  function drawShot(s) {
    if (s.kind === 'ghosttrain') {                      // an old night mail, the colour of breath on glass: you can see the rails through it
      const hw = 10.6 * S, d2 = 3.2 * S, hh = 9.6 * S * ZK, x0 = Math.round(X(s.x) - hw), x1 = Math.round(X(s.x) + hw), yb = Math.round(Y(s.y) + d2), yt = Math.round(Y(s.y) - d2 - hh), yf = Math.round(Y(s.y) + d2 - hh);
      const dir = s.vx >= 0 ? 1 : -1, a0 = 0.46 + 0.1 * Math.sin(frame / 11 + s.x * 0.02);
      ctx.globalAlpha = a0;
      ctx.fillStyle = '#b8e4f4'; ctx.fillRect(x0, yt, x1 - x0, yf - yt);
      ctx.fillStyle = '#e8fbff'; ctx.fillRect(x0, yt, x1 - x0, 1);
      ctx.fillStyle = '#7fb4cc'; ctx.fillRect(x0, yf, x1 - x0, yb - yf);
      ctx.fillStyle = '#4e7890'; ctx.fillRect(x0, yb - 1, x1 - x0, 1);
      if (s.lead) {                                       // the engine: a boiler, a funnel, a lamp
        const bx = dir > 0 ? x1 - Math.round(hw * 0.9) : x0, bw = Math.round(hw * 0.9), fx = dir > 0 ? x1 - Math.round(hw * 0.34) : x0 + Math.round(hw * 0.2), fw = Math.max(2, Math.round(1.6 * S));
        ctx.fillStyle = '#5f90a8'; ctx.fillRect(bx, yf + Math.round(hh * 0.2), bw, yb - yf - Math.round(hh * 0.2));
        ctx.fillStyle = '#b8e4f4'; ctx.fillRect(fx, yt - Math.round(2.6 * S), fw, Math.round(2.6 * S) + 1);
        ctx.globalAlpha = 1; ctx.fillStyle = '#f4ffff'; ctx.fillRect(dir > 0 ? x1 - 2 : x0, yf + Math.round(hh * 0.5), 2, 2); ctx.globalAlpha = a0;
        if (fresh && frame % 4 === 0) puff(s.x + dir * 6, s.y, { kind: 'dust', z: 13, r: 1.6, gr: 3.4, vx: -dir * 14, vy: 0, vz: 7, life: 1.5, col: '#d8f4ff' });
      } else {                                            // a carriage: every window lit, and somebody at each one
        const wy = yf + Math.round(hh * 0.18), wh = Math.max(2, Math.round(hh * 0.34)), ww = Math.max(2, Math.round(2 * S)), step = Math.max(ww + 2, Math.round(3.4 * S));
        let n = 0; for (let k = x0 + 3; k < x1 - ww - 2; k += step, n++) { ctx.fillStyle = '#f4ffe0'; ctx.fillRect(k, wy, ww, wh); if ((n + Math.round(s.id || 0)) % 3 !== 1) { ctx.fillStyle = '#1c3040'; ctx.fillRect(k + Math.floor(ww / 2) - (ww > 3 ? 1 : 0), wy + 1, ww > 3 ? 2 : 1, wh - 1); } }
      }
      ctx.globalAlpha = 1;
      return;
    }
    if (s.kind === 'train') {
      const hw = 10.6 * S, d2 = 3.2 * S, hh = 9 * S * ZK, x0 = Math.round(X(s.x) - hw), x1 = Math.round(X(s.x) + hw), yb = Math.round(Y(s.y) + d2), yt = Math.round(Y(s.y) - d2 - hh), yf = Math.round(Y(s.y) + d2 - hh);
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#04050a'; ctx.fillRect(x0, yb - Math.round(d2 * 1.6), x1 - x0, Math.round(d2 * 2)); ctx.globalAlpha = 1;
      ctx.fillStyle = '#0a0b12'; ctx.fillRect(x0 - 1, yt - 1, x1 - x0 + 2, yb - yt + 2);
      ctx.fillStyle = '#5c6a60'; ctx.fillRect(x0, yt, x1 - x0, yf - yt);
      ctx.fillStyle = '#6e7e72'; ctx.fillRect(x0, yt, x1 - x0, 1);
      ctx.fillStyle = '#3e5a48'; ctx.fillRect(x0, yf, x1 - x0, yb - yf);
      const wy = yf + Math.round(hh * 0.18), wh = Math.max(2, Math.round(hh * 0.3)), ww = Math.max(2, Math.round(2 * S)), step = Math.max(ww + 2, Math.round(3.4 * S));
      for (let k = x0 + 3; k < x1 - ww - 2; k += step) { ctx.fillStyle = (frame >> 3) % 7 === (k % 7) ? '#fff6d0' : '#ffdf90'; ctx.fillRect(k, wy, ww, wh); }
      ctx.fillStyle = '#b08a3c'; ctx.fillRect(x0, yf + Math.round(hh * 0.64), x1 - x0, 1);
      ctx.fillStyle = '#1a1c22'; for (const wx2 of [x0 + Math.round(hw * 0.35), x1 - Math.round(hw * 0.35)]) ctx.fillRect(wx2 - Math.round(S * 1.2), yb - 1, Math.round(S * 2.4), 2);
      if (s.lead) { const dir = s.vx >= 0 ? 1 : -1, hx = dir > 0 ? x1 - 2 : x0; ctx.fillStyle = '#ffffff'; ctx.fillRect(hx, yf + Math.round(hh * 0.45), 2, 2); ctx.fillStyle = '#c03030'; ctx.fillRect(dir > 0 ? x1 - 1 : x0, yf, 1, yb - yf); }
      return;
    }
    if (s.kind === 'boulder') {
      const r = s.r * S, x = X(s.x), y = Y(s.y) - r * 0.8;
      ctx.globalAlpha = 0.4; ellipse(x, Y(s.y) + 1, r, r * 0.45, '#08081a'); ctx.globalAlpha = 1;
      disc(x, y, r + 1, '#1a140c'); disc(x, y, r, '#8a7454'); disc(x - r * 0.3, y - r * 0.35, r * 0.4, '#a8916c');
      const a = s.y / (s.r * 1.4); for (const k of [0, 2.1, 4.2]) { const c = Math.cos(a + k); if (c > 0) line(x - r * 0.8, y + Math.sin(a + k) * r * 0.85, x + r * 0.8, y + Math.sin(a + k) * r * 0.85, '#5a4834'); }
      return;
    }
    const x = X(s.x), y = Y(s.y) - 3.5 * S;
    if (s.kind === 'card') { const a = frame * 0.4; ctx.fillStyle = '#101220'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 4); ctx.fillStyle = (frame >> 2) % 2 ? '#ffffff' : '#e0e4f0'; ctx.fillRect(Math.round(x) - 1 + (Math.cos(a) > 0 ? 0 : 1), Math.round(y) - 1, 3, 2); }
    else { const a = Math.atan2(s.vy, s.vx); line(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 2, y + Math.sin(a) * 2, '#101220', 0, 3); line(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 2, y + Math.sin(a) * 2, '#ffe680', 0, 1); }
  }
  function drawRing(r) {
    const x = X(r.x), y = Y(r.y), u = r.r / r.max;
    ctx.globalAlpha = 1 - u * 0.6;
    if (r.kind === 'hum') { const fr = r.gapW ? 1 - r.gapW / TAU : 1, a0 = (r.gapA || 0) + (r.gapW || 0) / 2; ring(x, y, r.r * S, '#c46bff', 0.6, fr, a0); ring(x, y, r.r * S + 1, '#f0d0ff', 0.6, fr, a0, 2); }
    else { ring(x, y - 3 * S, r.r * S, frame % 4 < 2 ? '#ffffff' : '#a0a8c0', 0.6, 1, frame * 0.1, 3); ring(x, y - 3 * S, r.r * S - 1, '#606880', 0.6, 1, 0, 5); }
    ctx.globalAlpha = 1;
  }
  function drawBeam(f) {
    const B = f.F.beam, x = X(f.x), y = Y(f.y) - 4 * S, x1 = x + Math.cos(f.beamA) * B.len * S, y1 = y + Math.sin(f.beamA) * B.len * S * 0.85;
    line(x, y, x1, y1, '#ff2040', 0, 5); line(x, y, x1, y1, '#ffd0d8', 0, 2);
    if (fresh && frame % 3 === 0) sparks(f.x + Math.cos(f.beamA) * B.len, f.y + Math.sin(f.beamA) * B.len, 2, '#ff6a8a', 20, 3);
  }
  function drawFx(f) {
    const u = f.t / f.life;
    if (f.kind === 'shock') { ctx.globalAlpha = 1 - u; ring(X(f.x), Y(f.y), f.r * S * (0.3 + u * 0.7), f.col, 0.6); ring(X(f.x), Y(f.y), f.r * S * (0.3 + u * 0.7) - 1, f.col, 0.6, 1, 0, 2); ctx.globalAlpha = 1; }
    else if (f.kind === 'pow') { ctx.globalAlpha = 1 - u; disc(X(f.x), Y(f.y) - 4 * S, (1 + u * 3) * S, '#ffffff'); ctx.globalAlpha = 1; }
  }
  R.dirty = () => { if (LV) LV.dirty = true; };

  // ---------------------------------------------------------------- thumbnails (forum images, evidence cards), icons, portraits
  // Both halves of the claim carry the same fork-tailed swallow stamp.
  function swallowStamp(ctx, left, top) {
    const rows = ['#..........#', '.##......##.', '..###..###..', '...######.##', '....#######.', '.....####...', '....###.....', '..##.#......'];
    ctx.fillStyle = '#65466e';
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') ctx.fillRect(left + x, top + y, 1, 1);
    });
  }
  function ringThumb(ctx, x, y, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 3, -2.4, 2.4); ctx.stroke();
    ctx.fillStyle = color; ctx.fillRect(x - 4, y, 2, 1);
  }
  function thumbScene(kind, c, x, w, h) {
    const sp = (shape, a, fr, cx, cy, k) => { const s = charSpr(shape, a, fr || 0); x.save(); x.translate(cx, cy); x.scale(k || 1, k || 1); x.drawImage(s.can, -s.ox, -s.oy); x.restore(); };
    const pr = (kind2, cx, cy, d2, k) => { const s = propSpr(kind2, d2); x.save(); x.translate(cx, cy); x.scale(k || 1, k || 1); x.drawImage(s.can, -s.ox, -s.oy); x.restore(); };
    const bg = (a, b) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(0, 0, w, h); };
    switch (kind) {
      case 'van': bg('#20283c', '#3a3c48'); x.fillStyle = '#54565e'; x.fillRect(0, h * 0.62, w, h); pr('van', w / 2, h * 0.86, null, 0.62); x.fillStyle = '#ffe9a0'; x.fillRect(4, 4, 2, 2); break;
      case 'anchor': bg('#1a3a7a', '#0a1a40'); sp('rex', Math.PI / 2, 0, w / 2, h * 1.25, 1.9); x.fillStyle = '#c01828'; x.fillRect(0, h - 9, w, 9); text('WAVE 9 NEWS', w / 2, h - 4.5, 1, '#ffffff', null, x, true); break;
      case 'tower': bg('#0a0e20', '#1a2040'); for (let i = 0; i < 20; i++) { x.fillStyle = '#fff'; x.fillRect(hash2(i, 1, 2) * w, hash2(i, 2, 2) * h * 0.6, 1, 1); } pr('tower', w / 2, h + 2, null, 0.42); x.fillStyle = '#e03030'; x.beginPath(); x.ellipse(w / 2, h * 0.45, w * 0.3, h * 0.4, 0, 0, TAU); x.lineWidth = 1; x.strokeStyle = '#e03030'; x.stroke(); break;
      case 'static': for (let j = 0; j < h; j++) for (let i = 0; i < w; i += 2) { const v = (hash2(i, j, 5) * 200 + 40) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, j, 2, 1); } text('3:33', w - 12, 7, 1, '#ffffff', '#000', x, true); break;
      case 'wave': x.fillStyle = '#081018'; x.fillRect(0, 0, w, h); x.fillStyle = '#40ff70'; for (let i = 0; i < w; i++) { const b = [23, 1, 22, 5, 9][Math.floor(i / w * 5)], v = Math.sin(i * (0.3 + b * 0.05)) * (i % 12 < 6 ? h * 0.3 : 3); x.fillRect(i, Math.round(h / 2 + v), 1, 1); } text('23 1 22 5 9', w / 2, h - 5, 1, '#40ff70', null, x, true); break;
      case 'logo': x.fillStyle = '#20283a'; x.fillRect(0, 0, w, h); x.fillStyle = '#4aa0e0'; for (let i = 0; i < w; i++) x.fillRect(i, Math.round(h * 0.38 + Math.sin(i / 5) * 3), 1, 2); text('WAVE 9', w / 2, h * 0.68, 2, '#ff5a7a', '#101220', x, true); break;
      case 'stub': x.fillStyle = '#f0e8d0'; x.fillRect(4, 6, w - 8, h - 12); x.fillStyle = '#c03030'; x.fillRect(4, 6, w - 8, 6); text('WAVE 9 LOT', w / 2, 20, 1, '#303040', null, x, true); text('VEHICLE 9', w / 2, 30, 1, '#303040', null, x, true); break;
      case 'cinder_roll': {
        bg('#242b30', '#40413c');
        x.fillStyle = '#d6cfac'; x.fillRect(8, 4, 48, 35);
        x.fillStyle = '#777663'; x.fillRect(14, 11, 36, 1);
        for (let y = 14; y < 31; y += 4) {
          x.fillRect(15, y, 18, 1);
          x.fillRect(37, y, 12, 1);
        }
        x.fillStyle = '#9c493c'; x.fillRect(50, 13, 1, 17);
        x.fillRect(48, 13, 3, 1); x.fillRect(48, 29, 3, 1);
        text('18', 24, 34, 1, '#3c4942', null, x, true);
        ringThumb(x, 47, 34, '#9c493c');
        break;
      }
      case 'cinder_log': {
        bg('#302a27', '#625547');
        x.fillStyle = '#314f58'; x.fillRect(7, 6, 50, 33);
        x.fillStyle = '#c8c5a8'; x.fillRect(12, 8, 39, 28);
        x.fillStyle = '#7b8a88'; x.fillRect(31, 8, 2, 28);
        for (let y = 12; y < 34; y += 4) {
          x.fillRect(15, y, 13, 1); x.fillRect(35, y, 12, 1);
        }
        ringThumb(x, 43, 27, '#426268');
        break;
      }
      case 'mirror_ticket': {
        bg('#33322b', '#766e54');
        x.fillStyle = '#e9e1bf'; x.fillRect(7, 11, w - 14, 23);
        x.fillStyle = '#ab6239'; x.fillRect(40, 15, 12, 13);
        x.fillStyle = '#e9b06a'; x.fillRect(41, 16, 10, 11);
        x.fillStyle = '#f5d292'; x.fillRect(42, 17, 2, 3);
        text('FARE', 24, 22, 1, '#293139', null, x, true);
        break;
      }
      case 'mirror_roll': {
        bg('#1b3545', '#45515d');
        x.fillStyle = '#ebead6'; x.fillRect(8, 6, 21, 31); x.fillRect(33, 9, 24, 29);
        text('084', 19, 25, 1, '#3d4a4d', null, x, true);
        x.fillStyle = '#b7baab'; x.fillRect(37, 23, 16, 1);
        for (const start of [11, 36]) {
          x.fillRect(start, 13, 14, 1); x.fillRect(start, 17, 9, 1);
          for (let k = 0; k < 6; k++) x.fillRect(start + k * 2, 31, 1, 3);
        }
        break;
      }
      case 'receipt_carbon': {
        bg('#302c44', '#514359');
        x.fillStyle = '#917caa'; x.fillRect(10, 6, w - 16, h - 9);
        x.fillStyle = '#efe7cf'; x.fillRect(7, 3, w - 16, h - 9);
        x.fillStyle = '#594568';
        for (let i = 11; i < w - 12; i += 4) x.fillRect(i, 13, 2, 1);
        text('SALT', w / 2, 9, 1, '#4a4653', null, x, true);
        // The number washed off this copy. Nell's rubbing is the other half of the claim.
        x.fillStyle = '#b9a5ab'; x.fillRect(29, 22, 15, 4); x.fillRect(33, 26, 10, 2);
        swallowStamp(x, 14, 18);
        for (let i = 7; i < w - 9; i += 5) x.clearRect(i, h - 7, 2, 1);
        break;
      }
      case 'receipt_post':
      case 'receipt_pencil': {
        bg('#d9cfb5', '#b9ac9b');
        x.fillStyle = '#aba08d';
        for (let j = 8; j < h; j += 7) x.fillRect(0, j, w, 1);
        swallowStamp(x, 12, 12);
        text('14', 18, 28, 1, '#65466e', null, x, true);
        if (kind === 'receipt_post') {
          // In the forum photo the poster's thumb obscures the tag number.
          ellipse(13, h, 14, 21, '#b87662', x);
          ellipse(14, h - 10, 8, 8, '#e9b599', x);
        }
        x.save();
        x.translate(w * 0.67, h / 2); x.rotate(-0.85);
        x.fillStyle = '#483354'; x.fillRect(-18, -3, 32, 6);
        x.fillStyle = '#b887ba'; x.fillRect(-18, -2, 31, 2);
        x.fillStyle = '#f2ce98'; x.beginPath(); x.moveTo(14, -3); x.lineTo(21, 0); x.lineTo(14, 3); x.fill();
        x.fillStyle = '#4a2f55'; x.fillRect(19, -1, 3, 2);
        x.restore();
        break;
      }
      case 'notes': x.fillStyle = '#f6f2e0'; x.fillRect(6, 3, w - 12, h - 6); x.fillStyle = '#9ab8e0'; for (let j = 10; j < h - 4; j += 5) x.fillRect(6, j, w - 12, 1); x.fillStyle = '#e04040'; x.fillRect(12, 3, 1, h - 6); text('CODE = TIME', w / 2 + 3, 14, 1, '#2a2a6a', null, x, true); text('3:33?!', w / 2 + 3, 26, 1, '#c02020', null, x, true); break;
      case 'tape': x.fillStyle = '#202024'; x.fillRect(6, 8, w - 12, h - 16); x.fillStyle = '#e8e0c8'; x.fillRect(10, 11, w - 20, 8); disc(w * 0.35, h * 0.62, 5, '#606060', x); disc(w * 0.65, h * 0.62, 5, '#606060', x); text('- R.', w / 2, 15, 1, '#c02020', null, x, true); break;
      case 'drone': bg('#0a0e20', '#18203a'); pr('drone', w / 2, h * 0.6, null, 2); for (let i = 0; i < 6; i++) { x.fillStyle = '#9dff7a'; x.fillRect(w * 0.2 + i * 6, h * 0.25 + (i % 2) * 4, 2, 2); } break;
      case 'lights': bg('#060818', '#141a30'); for (let i = 0; i < 7; i++) { x.fillStyle = '#9dff7a'; x.fillRect(w * 0.25 + i * 5, h * 0.3 + Math.sin(i) * 5, 2, 2); } x.fillStyle = '#183018'; x.fillRect(0, h * 0.75, w, h); break;
      case 'flyer': x.fillStyle = '#e8d8f0'; x.fillRect(5, 3, w - 10, h - 6); text('GALLERIA', w / 2, 12, 1, '#7a3a8a', null, x, true); text('COMING SOON', w / 2, 22, 1, '#303040', null, x, true); text('EVERYTHING', w / 2, 30, 1, '#c02020', null, x, true); break;
      case 'map': x.fillStyle = '#e8e0c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8bca0'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 1, h); for (let j = 0; j < h; j += 8) x.fillRect(0, j, w, 1); x.fillStyle = '#8ab0d0'; x.fillRect(0, h * 0.6, w, 4); text('X', w * 0.75, h * 0.3, 2, '#d02020', null, x, true); break;
      case 'dana': bg('#3a3a48', '#20202a'); sp('dana', Math.PI / 2, 0, w / 2, h * 1.25, 1.9); text('PRESS', w / 2, 6, 1, '#ffd23f', null, x, true); break;
      case 'pigeon': bg('#8ab0d8', '#c8d8e8'); x.fillStyle = '#202020'; x.fillRect(0, h * 0.5, w, 1); for (let i = 0; i < 6; i++) { const px2 = 6 + i * 9; x.fillStyle = '#6a6e7a'; x.fillRect(px2, h * 0.5 - 6, 6, 5); x.fillStyle = '#4a4e5a'; x.fillRect(px2 + 4, h * 0.5 - 8, 3, 3); } break;
      case 'micro': bg('#d8d0c0', '#b8b0a0'); x.fillStyle = '#e8e8ec'; x.fillRect(8, 8, w - 16, h - 18); x.fillStyle = '#202830'; x.fillRect(11, 11, w - 34, h - 24); text('3:33', w - 17, 16, 1, '#40ff70', null, x, true); break;
      case 'granny': bg('#3a3048', '#20182a'); sp('granny', Math.PI / 2, 0, w / 2, h * 1.25, 1.9); break;
      case 'posts': x.fillStyle = '#ffe'; x.fillRect(0, 0, w, h); for (let k = 0; k < 5; k++) { x.fillStyle = '#f0e0d6'; x.fillRect(3, 3 + k * 8, w - 6, 6); x.fillStyle = '#117743'; x.fillRect(5, 4 + k * 8, 10, 1); x.fillStyle = '#c00'; x.fillRect(18, 4 + k * 8, 14, 1); x.fillStyle = '#555'; x.fillRect(5, 6 + k * 8, w - 14, 1); } text('2 DAYS OLD', w / 2, h - 3, 1, '#c00', null, x, true); break;
      case 'log': x.fillStyle = '#f4efe1'; x.fillRect(4, 2, w - 8, h - 4); x.fillStyle = '#9ab8e0'; for (let j = 8; j < h - 4; j += 5) x.fillRect(4, j, w - 8, 1); text('T. PELL', w / 2, 14, 1, '#203070', null, x, true); text('4:50 PM', w / 2, 24, 1, '#203070', null, x, true); break;
      case 'grate': x.fillStyle = '#30343c'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a6e78'; for (let k = 4; k < w; k += 6) x.fillRect(k, 4, 2, h - 8); x.fillStyle = '#c8c8d0'; x.fillRect(w * 0.3, h * 0.7, 4, 3); x.fillRect(w * 0.6, h * 0.75, 4, 3); text('CUT', w / 2, 8, 1, '#ffd23f', null, x, true); break;
      case 'news': x.fillStyle = '#e8e0c8'; x.fillRect(0, 0, w, h); text('HERALD', w / 2, 6, 1, '#202020', null, x, true); x.fillStyle = '#202020'; x.fillRect(4, 10, w - 8, 1); text('PELL FINED', w / 2, 17, 1, '#202020', null, x, true); x.fillStyle = '#888'; for (let j = 23; j < h - 3; j += 3) x.fillRect(5, j, w - 10, 1); break;
      case 'laptop': x.fillStyle = '#1a1c24'; x.fillRect(0, 0, w, h); x.fillStyle = '#6ac8ff'; x.fillRect(6, 4, w - 12, h - 14); x.fillStyle = '#0a2a40'; for (let k = 0; k < 6; k++) x.fillRect(9, 7 + k * 4, 6 + (k * 7 % 20), 2); text('50 ACCTS', w / 2, h - 5, 1, '#ff6060', null, x, true); break;
      default: x.fillStyle = '#303040'; x.fillRect(0, 0, w, h);
    }
    // photo grain + border
    for (let i = 0; i < w * h / 18; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; x.fillRect(Math.random() * w | 0, Math.random() * h | 0, 1, 1); }
  }
  R.thumb = function (kind, w, h) {
    const [c, x] = mk(w || 64, h || 44);
    try { thumbScene(kind, c, x, c.width, c.height); } catch (e) { x.fillStyle = '#333'; x.fillRect(0, 0, c.width, c.height); }
    return c;
  };
  R.icon = function (item, size) {
    const s = iconSpr(item), [c, x] = mk(size || 24, size || 24);
    x.drawImage(s.can, Math.round(c.width / 2 - s.ox), Math.round(c.height / 2 - s.oy + s.can.height * 0.3));
    return c;
  };
  R.portrait = function (shape, size) {
    const [c, x] = mk(size || 40, size || 40);
    if (!SHAPE[shape]) return c;
    const s = charSpr(shape, Math.PI / 2, 0); x.save(); x.translate(c.width / 2, c.height * 1.45); x.scale(1.7, 1.7); x.drawImage(s.can, -s.ox, -s.oy); x.restore();
    return c;
  };
  // ---------------------------------------------------------------- the 3D build (render3d.js) borrows the art from here:
  // the models, the colours, the baked floor + wall strips and the effects. It draws nothing with this canvas's camera.
  R.kit = {
    T, ZK, HS, ART, get S() { return S; }, get TP() { return TP; }, get W() { return W; }, get H() { return H; }, get px() { return px; },
    get frame() { return frame; }, get fresh() { return fresh; }, get heroSig() { return HSIG; },
    tick(dt) { frameF += Math.min(0.1, dt || 1 / 60) * 60; const pf = frame; frame = Math.floor(frameF); fresh = frame !== pf; },
    SHAPE, BOX, HEADK: CHIBI.head, PROP, PROP_R, PROP_H, PROP_SH, PROP_LIGHT, FLATK, CAR_COLS, CAR_A, WLOOK, HANG, WALLS, WSTY, FOE_COLS, ICON, INK,
    carShape, vanShape, copShape, chestFn, cardFn, doorFn, scaled, foeShape, treeKind, frameOf, batAngle, pays, viv, OUT, SHADE, tint, mixc, hash2, vnoise, rnoise, E, box3,
    wallHeight, wallOwn, topZ, deckAt, facadeAt, wallStyle, facadeCol, wallFaceCol, cliffCol, roofCol, capCol, flatRoof, floorCol, stepCol, parapetCol, elevOf, raisedTile, eastShadow, walk,
    disc, ellipse, ring, line, text, mk, rgb, twinkle, heartPx,
    paintDoor, paintSign, paintDecal, setDH(v) { DH = v; },
    // the map's level data (lights, windows, the tallest thing), made ready for g
    ensureLV(g) { if (G !== g) R.reset(g); if (!LV || LV.mapId !== g.mapId || LV.S !== S || LV.g !== g || LV.night !== Gm().isNight(g)) mapLV(g); return LV; },
    get LV() { return LV; },
    bakeChunk(g, cx, cy) { R.kit.ensureLV(g); return bakeChunk(g, cx, cy); },
    bakeSteps(g, cx, cy) { R.kit.ensureLV(g); return bakeChunkSteps(g, cx, cy); },
    // a floor decal (blood, chalk, a dig spot, a plate, a manhole) painted into a chunk's floor canvas at (ox, oy)
    paintFlat(c2, ox, oy, g, o) { const c0 = ctx, a = ax0, b = ay0; ctx = c2; ax0 = ox; ay0 = oy; try { drawFlat0(g, o); } finally { ctx = c0; ax0 = a; ay0 = b; } },
    // draw with this module's 2D helpers on another context
    withCtx(c2, f) { const c0 = ctx; ctx = c2; try { return f(); } finally { ctx = c0; } },
    get parts() { return parts; }, get floats() { return floats; }, get fx() { return fx; },
    get shake() { return shake; }, set shake(v) { shake = v; }, get flash() { return flash; }, set flash(v) { flash = v; }, get flashCol() { return flashCol; }, get flashT() { return flashT; }, set flashT(v) { flashT = v; },
    stepParts, ambStep, get AMB() { return AMB; }, puff, sparks, float,
  };
  root.Render = R;
})(typeof window !== 'undefined' ? window : globalThis);
