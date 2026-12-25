// node tools/pack.js out : the game as a few big files, for places that take only a few (en in js/, French in fr/)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..') + '/', out = path.resolve(process.argv[2]) + '/';
const h = fs.readFileSync(root + 'index.html', 'utf8'), l = h.match(/const FILES = '([^']+)'/)[1], F = l.split(' ');
for (const d of ['js', 'fr']) fs.mkdirSync(out + d, { recursive: true });
const size = (f) => fs.statSync(root + 'js/' + f.replace('*', '') + '.js').size, each = F.reduce((a, f) => a + size(f), 0) / 10, packs = [[]]; let n = 0;
for (const f of F) { if (n > each) { packs.push([]); n = 0; } packs[packs.length - 1].push(f); n += size(f); }
packs.forEach((p, i) => { for (const d of ['js', 'fr']) fs.writeFileSync(out + d + '/p' + (i + 1) + '.js', p.map(f => fs.readFileSync(root + (f[0] === '*' ? d : 'js') + '/' + f.replace('*', '') + '.js', 'utf8').replace(/\/\/# sourceMappingURL.*/g, '')).join('\n;\n')); });
fs.writeFileSync(out + 'index.html', h.replace(l, packs.map((p, i) => '*p' + (i + 1)).join(' ')));
for (const f of ['style.css', 'manifest.json', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(root + f, out + f);
console.log(packs.length, 'packs');
