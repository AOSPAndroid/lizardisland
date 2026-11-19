// Watch the autopilot play the chapter headless: node tools/play.js [decent|sloppy] [seed] [ledger]
// Prints each task as it starts, every black-out, and the totals. Handy after content edits.
'use strict';
require('../js/config.js'); require('../js/data/world.js'); require('../js/data/story.js'); require('../js/data/city.js'); require('../js/data/levels.js'); require('../js/data/builder.js'); require('../js/data/branches.js'); require('../js/data/branches2.js'); require('../js/data/story2.js'); require('../js/data/story3.js'); require('../js/data/layers.js'); require('../js/data/stacks.js'); require('../js/data/midtown.js'); require('../js/data/ambient.js'); require('../js/data/hq.js'); require('../js/data/country.js'); require('../js/data/societies.js'); require('../js/data/govexp.js'); require('../js/data/chemtrails.js'); require('../js/data/cryptids.js'); require('../js/data/links.js'); require('../js/data/exchange.js'); require('../js/data/grim.js'); require('../js/data/maze.js'); require('../js/data/ufo.js'); require('../js/data/tech.js'); require('../js/data/deeper.js'); require('../js/data/alive.js'); require('../js/data/online.js'); require('../js/data/grid.js'); require('../js/data/clones.js'); require('../js/data/phone.js'); require('../js/data/rails.js');
require('../js/data/lostproperty.js'); require('../js/data/receipt.js');
require('../js/data/observation.js'); require('../js/data/observation-story.js');
require('../js/data/cinder.js'); require('../js/data/cinder-story.js'); require('../js/data/casework.js');
require('../js/game.js'); require('../js/bots.js');
const G = globalThis.Game, B = globalThis.Bots;
const skill = process.argv[2] || 'decent', seed = +(process.argv[3] || 1);
const g = G.newGame(seed), b = B.make(skill, seed * 7 + 1);
if (process.argv[4] === 'ledger') b.plan = B.LEDGER;   // node tools/play.js decent 1 ledger: the Stolen Ledger instead of Chapter 1
let last = null, deaths = 0;
for (let i = 0; i < 60 * 60 * 45; i++) {
  G.step(g, B.think(g, b));
  while (g.ui.length) B.ui(g, b, g.ui.shift());
  if (g.p.down) { deaths++; console.log('  DOWN ' + Math.round(g.t) + 's in ' + g.mapId + '/' + (g.room || '-')); G.revive(g, false); }
  const t = B.currentTask(g, b), k = t ? (t.obj || t.room || t.flash || t.sensors || 'coins') + ' @' + (t.map || 'street') : 'DONE';
  if (k !== last) { console.log(String(Math.round(g.t)).padStart(5) + 's  ' + k.padEnd(24) + ' map=' + g.mapId + ' $' + g.st.coins + ' obs=' + Math.round(g.st.obs) + ' hp=' + g.p.hp + '/' + g.st.maxHp); last = k; }
  if (!t) break;
}
console.log('end ' + Math.round(g.t) + 's, black-outs ' + deaths + ', clues ' + Object.keys(g.st.clues).length + ', hyps ' + Object.keys(g.st.hyps).length);
