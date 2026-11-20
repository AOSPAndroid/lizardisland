// THE RABBIT HOLE: does any data file replace something an earlier file defined? (An item, a clue, a theory, a script, a
// text, a map, a foe, a task id, an object id on a map.) Loading order is sim.js's. Changing a thing in place is fine and
// is how the files are meant to extend each other; swapping it for a new one by reusing its id is nearly always a mistake
// (it is how a new theory once quietly deleted THE HUM HAS A ROOT). Known, deliberate replacements are listed in ALLOW.
// node tools/clash.js    (sim.js runs it too)
'use strict';
const fs = require('fs'), path = require('path');
const ALLOW = new Set(require('./clash-allow.json'));
function run() {
  const reqs = [...fs.readFileSync(path.join(__dirname, 'sim.js'), 'utf8').split('\n').filter(l => /^require\(/.test(l)).join(' ').matchAll(/require\('\.\.\/(js\/[^']+)'\)/g)].map(m => m[1]);
  const out = [], seenQ = new Map(); let snap = null, objN = {};
  const tables = () => { const D = globalThis.DATA, C = globalThis.CONFIG; return D ? { items: D.items, clues: D.clues, hyps: D.hyps, scripts: D.scripts, reads: D.reads, maps: D.maps, foes: C && C.foes } : {}; };
  for (const r of reqs) {
    require(path.join(__dirname, '..', r));
    const T = tables(), D = globalThis.DATA, file = r.replace(/^js\/(data\/)?/, '');
    if (snap) for (const t in T) for (const k in snap[t] || {}) if (T[t] && T[t][k] !== snap[t][k] && !ALLOW.has(t + '.' + k)) out.push(file + ' replaces ' + t + '.' + k);
    if (D && D.quests) for (const q of D.quests) { if (!seenQ.has(q)) { if ([...seenQ.values()].includes(q.id) && !ALLOW.has('quest.' + q.id)) out.push(file + ' reuses the task id ' + q.id); seenQ.set(q, q.id); } }
    if (D && D.maps) for (const m in D.maps) { const objs = D.maps[m].objs || [], ids = new Set(); for (let i = 0; i < objs.length; i++) { const o = objs[i]; if (!o.id || o.if || o.show) continue; const key = o.k + ':' + o.id; if (i >= (objN[m] || 0) && ids.has(key) && !ALLOW.has('obj.' + m + '.' + o.id)) out.push(file + ' reuses the object id ' + o.id + ' on ' + m); ids.add(key); } objN[m] = objs.length; }
    snap = {}; for (const t in T) { snap[t] = {}; for (const k in T[t] || {}) snap[t][k] = T[t][k]; }
  }
  return out;
}
module.exports = { run };
if (require.main === module) { const out = run(); for (const l of out) console.log(l); console.log(out.length ? out.length + ' replacements not on the list' : 'no file replaces what an earlier file defined'); }
