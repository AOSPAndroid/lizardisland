// The French game. English is written straight into js/; every line of it has a French one in tools/fr/*.json.
//   node tools/french.js list   what still needs translating, as tools/fr/todo/*.json
//   node tools/french.js        writes fr/: the same files as js/ with the French put in
// Keys are the English, with ${0}, ${1} where a value goes. "-" means leave it alone. "file.js|English" is for that file only.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..') + path.sep, D = root + 'tools/fr/';
const parse = (() => { for (const p of [process.env.BABEL, 'playwright/lib/transform/babelBundle', 'C:/Users/adell/code/semag-lockdown-cohesion/node_modules/playwright/lib/transform/babelBundle']) try { if (p) return require(p).babelParse; } catch (e) { } throw Error('needs playwright, for its parser'); })();
const files = []; (function walk(d) { for (const f of fs.readdirSync(root + 'js/' + d)) if (fs.statSync(root + 'js/' + d + f).isDirectory()) walk(d + f + '/'); else if (f.endsWith('.js') && !/three|font/.test(f)) files.push(d + f); })('');
const code = (v) => !/[A-Za-z]{2}/.test(v) || !/^(the|a|an) [A-Z0-9]/.test(v) && (/^[#.a-z][\w#.:>\[\]=" *()-]*$/.test(v) && !/ [a-z’]+ [a-z’]+/.test(v) && !/[a-z] [a-z]/.test(v) || /^(Key|Digit|Arrow|Shift|Escape|Tab|Space|Enter|Backquote|Backspace|Backslash|Bracket|Cut$|Note$|BUTTON$|INPUT$|YOU$)/.test(v) || /^(--|_|&(amp|lt|gt)|\(pointer|px Cut|float |#if|#elif|if\(u|\.pol|transform |#hud|#lidc| (class=|on$|you$|blank$))/.test(v) || /^(<[^>]*>|\$\{\d+\}|\s)+$/.test(v) || /gl_|uniform |vec3|void |#include|(?:^|[\s;{"])--?[a-z]\w*:|^\w+\/[\w/-]+$|rgba?\(|\d+px|translate\(|^data:|^https?:|^image\/|^[a-z]+[A-Z]\w*$|^(M|m)-?[\d.]+[ ,]/.test(v));
const TK = (o) => o.quasis.map((q, i) => (i ? '${' + (i - 1) + '}' : '') + q.value.cooked).join('');
// every bit of writing in a file, first to last
// single small words are only taken for writing where the dictionary says so: "ui.js|places"
const find = (src, f) => {
  const out = [], see = (o, up, key) => {
    if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(x => see(x, up, key)); if (!o.type) return;
    if (o.type === 'StringLiteral') { if (!(up.type === 'MemberExpression') && (!code(o.value) || dict[f + '|' + o.value] !== undefined)) out.push({ o, k: o.value, key: up.type === 'ObjectProperty' && key === 'key' }); return; }
    if (o.type === 'Identifier' && up.type === 'ObjectProperty' && key === 'key' && !up.computed && !up.shorthand && up.reply && /^[A-Z][A-Z]+$/.test(o.name)) { out.push({ o, k: o.name, key: true }); return; }
    if (o.type === 'TemplateLiteral') { const k = TK(o); if (o.expressions.length ? !code(k.replace(/\$\{\d+\}/g, '')) : !code(k)) out.push({ o, k, t: 1 }); o.expressions.forEach(x => see(x, o, 'expressions')); return; }
    if (o.type === 'TaggedTemplateExpression') return;
    // a line on the board: ['a', 'fake']
    if (o.type === 'ArrayExpression' && o.elements.length > 1 && o.elements[0] && /^[ar]$/.test(o.elements[0].value || '')) for (const e of o.elements.slice(1)) if (e && e.type === 'StringLiteral' && code(e.value) && /^[a-z]{2,}$/.test(e.value)) out.push({ o: e, k: e.value });
    if (o.type === 'ObjectProperty' && o.value.type === 'ObjectExpression' && (o.key.name === 'reply')) o.value.properties.forEach(p => { p.reply = 1; });
    for (const k in o) if (k !== 'loc' && k !== 'extra' && o[k] && typeof o[k] === 'object') see(o[k], o, k);
  }; see(parse(src, 'x.js', false).program, {}, ''); return out.sort((a, b) => a.o.start - b.o.start);
};
const dict = {}; for (const f of fs.existsSync(D) ? fs.readdirSync(D) : []) if (f.endsWith('.json')) Object.assign(dict, JSON.parse(fs.readFileSync(D + f, 'utf8')));
const look = (f, k) => dict[f + '|' + k] ?? dict[k];
// a space before ! ? ; : in French never starts a line
const nb = (s) => s.replace(/ ([!?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const q1 = (s) => "'" + nb(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '') + "'", qt = (s) => nb(s).replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
if (process.argv[2] === 'list') {
  const seen = new Set(); fs.mkdirSync(D + 'todo', { recursive: true }); let tot = 0; for (const f of files) { const src = fs.readFileSync(root + 'js/' + f, 'utf8'), l = {}; for (const { o, k, t } of find(src, f)) if (look(f, k) === undefined && !seen.has(k)) { seen.add(k); l[k] = t && o.expressions.length ? o.expressions.map(x => src.slice(x.start, x.end).slice(0, 90)).join(' || ') : ''; } const n = Object.keys(l).length, c = Object.keys(l).join('').length; tot += c; const p = D + 'todo/' + f.replace(/\//g, '_') + 'on'; if (n) fs.writeFileSync(p, JSON.stringify(l, null, 0).replace(/","/g, '",\n"')); else if (fs.existsSync(p)) fs.unlinkSync(p); if (n) console.log(f.padEnd(20), n, c); } console.log('characters left', tot);
} else {
  // the odd place where the code itself reads the words
  const FIX = fs.existsSync(D + 'fix.js') ? require(D + 'fix.js') : {}; let miss = 0, bad = 0; const made = []; for (const f of files) {
    let src = fs.readFileSync(root + 'js/' + f, 'utf8'); let gone = 0; for (let [x, y] of (FIX.first || {})[f] || []) { if (Array.isArray(x)) { const a = src.indexOf(x[0]), b = src.indexOf(x[1], a); x = a < 0 || b < 0 ? '\0' : src.slice(a, b); } const n = src.split(x).length - 1; if (n !== 1) { console.log('first does not fit', f, n, String(x).slice(0, 80)); bad++; continue; } src = src.split(x).join('/*fr*/' + y + '/*en*/'); gone++; } const own = [...src.matchAll(/\/\*fr\*\/[^]*?\/\*en\*\//g)].map(m => [m.index, m.index + m[0].length]), l = find(src, f).filter(w => !own.some(([a, b]) => w.o.start >= a && w.o.end <= b)); const put = (a, b) => { // the source from a to b, with the French in
      let s = '', p = a; for (const w of l) { if (w.o.start < p || w.o.end > b) continue; const v = look(f, w.k); if (v === undefined) { miss++; if (process.argv[2] === '-v') console.log(f, JSON.stringify(w.k).slice(0, 120)); continue; } if (v === '-' || v === w.k) continue; const n = w.t ? w.o.expressions.length : 0, used = [...v.matchAll(/\$\{(\d+)\}/g)].map(m => +m[1]); if (used.some(i => i >= n) || new Set(used).size !== n) { if (n || used.length) { console.log('values wrong', f, w.k.slice(0, 90), '->', v.slice(0, 90)); bad++; continue; } }
        s += src.slice(p, w.o.start); gone++; if (w.t) s += '`' + v.split(/(\$\{\d+\})/).map(x => { const m = x.match(/^\$\{(\d+)\}$/); if (!m) return qt(x); const e = w.o.expressions[+m[1]]; return '${' + put(e.start, e.end) + '}'; }).join('') + '`'; else s += q1(v); p = w.o.end; } return s + src.slice(p, b); };
    let r = put(0, src.length); for (const [x, y] of FIX.all || []) r = r.replace(x, y); for (const [x, y, many] of FIX[f] || []) { if (r.split(x).length !== (many || 1) + 1) { console.log('fix does not fit', f, x.slice(0, 80)); bad++; continue; } r = r.split(x).join(y); gone++; }
    if (!gone) continue; parse(r, 'x.js', false); fs.mkdirSync(path.dirname(root + 'fr/' + f), { recursive: true }); fs.writeFileSync(root + 'fr/' + f, r); made.push(f); }
  // what the English said on each sign, for signs that come out longer (js/build.js squeezes them)
  { const m = {}; for (const [k, v] of Object.entries(dict)) { const e = k.replace(/^[\w\/]+\.js\|/, ''); if (v !== '-' && v !== e && e.length < 34 && !/[$<|\n]/.test(e) && e === e.toUpperCase() && v.length > e.length) m[nb(v)] = e; }
    const p = root + 'fr/build.js', b = made.includes('build.js') ? p : root + 'js/build.js'; fs.writeFileSync(p, fs.readFileSync(b, 'utf8') + '\nRH.EN = ' + JSON.stringify(m) + ';\n'); if (!made.includes('build.js')) made.push('build.js'); console.log(Object.keys(m).length, 'signs longer'); }
  console.log(made.length, 'files written,', miss, 'lines still English,', bad, 'wrong'); { const p = root + 'index.html', h = fs.readFileSync(p, 'utf8'), g = h.replace(/const FILES = '([^']+)'/, (_, l) => `const FILES = '${l.replace(/\*/g, '').split(' ').map(n => made.includes(n + '.js') ? '*' + n : n).join(' ')}'`); if (g !== h) fs.writeFileSync(p, g); } if (bad) process.exitCode = 1;
}
