// The whole open-air world, stitched (js/data/atlas.js), as one PNG: node tools/atlas.js [out.png] [pixels per tile]
// Every outdoor map in its place, the sea between, and each region's name in the game's sign font. No dependencies.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(__dirname, '..');
for (const f of fs.readFileSync(path.join(ROOT, 'tools/sim.js'), 'utf8').split('\n').slice(6, 12).join('\n').match(/require\('[^']+'\)/g).map(x => x.slice(9, -2))) require(path.resolve(ROOT, 'tools', f));
const D = globalThis.DATA, G = globalThis.Game, A = D.atlas;
const OUT = process.argv[2] || path.join(ROOT, 'atlas.png'), K = Math.max(1, +(process.argv[3] || 3));
// the MAP app's tile colours and the signs' 3x5 font, read from the game's own files
const MAPCOL = Function('return ' + fs.readFileSync(path.join(ROOT, 'js/main.js'), 'utf8').match(/const MAPCOL = (\{[^}]*\});/)[1])();
const FONT = Function('return ' + fs.readFileSync(path.join(ROOT, 'js/render.js'), 'utf8').match(/const FONT = (\{[\s\S]*?\});/)[1])();
const [bx0, by0, bx1, by1] = A.bounds, W = (bx1 - bx0) * K, H = (by1 - by0) * K, px = Buffer.alloc(W * H * 3);
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const put = (x, y, c, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; a = a == null ? 1 : a; px[i] = px[i] * (1 - a) + c[0] * a; px[i + 1] = px[i + 1] * (1 - a) + c[1] * a; px[i + 2] = px[i + 2] * (1 - a) + c[2] * a; };
const box = (x0, y0, w, h, c, a) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(x, y, c, a); };
box(0, 0, W, H, [18, 40, 58]);                                                     // the sea
const hidden = {}; for (const w of D.worlds) if (w.unmapped) for (const m of w.maps) hidden[m] = 1;   // a town that isn't on any map
for (const id in A.pos) {
  if (hidden[id]) continue;
  const mc = G.compiled(id), [ox, oy] = A.pos[id];
  for (let ty = 0; ty < mc.h; ty++) for (let tx = 0; tx < mc.w; tx++) {
    const c = rgb(MAPCOL[mc.grid[ty * mc.w + tx]] || '#6c6a70'), sx = (ox - bx0 + tx) * K, sy = (oy - by0 + ty) * K;
    for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) { const n = ((tx * 7 + ty * 13 + dx * 3 + dy * 5) % 9) / 9 * 0.08 - 0.04; put(sx + dx, sy + dy, c.map(v => Math.max(0, Math.min(255, v * (1 + n))))); }
  }
}
// text in the sign font, S pixels a dot, on a dark plate
const text = (s, cx, cy, S, col) => {
  s = s.toUpperCase(); const w = s.length * 4 * S - S, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - 2.5 * S);
  box(x0 - 2 * S, y0 - 2 * S, w + 4 * S, 9 * S, [8, 9, 20], 0.82);
  [...s].forEach((ch, k) => { const f = FONT[ch] || FONT[' '] || '000000000000000'; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (f[r * 3 + c] === '1') box(x0 + (k * 4 + c) * S, y0 + r * S, S, S, col); });
};
for (const w of D.worlds) {
  const ms = w.maps.filter(m => A.pos[m]); if (!ms.length) continue;
  let cx = 0, cy = 0; for (const m of ms) { cx += (A.pos[m][0] - bx0 + A.size[m][0] / 2) * K; cy += (A.pos[m][1] - by0 + A.size[m][1] / 2) * K; }
  text(w.name + (w.unmapped ? ' (NOT ON ANY MAP)' : ''), cx / ms.length, cy / ms.length, Math.max(2, K), w.unmapped ? [150, 160, 190] : [244, 236, 216]);
}
text('THE RABBIT HOLE - THE WORLD ABOVE GROUND', W / 2, 8 * K, Math.max(2, K), [255, 210, 120]);
// PNG: 8-bit RGB, no filter
const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const len = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); len.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync(OUT, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', OUT, W + 'x' + H, Object.keys(A.pos).length + ' maps');
