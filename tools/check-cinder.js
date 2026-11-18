// Play The Eighteenth Name through the shipped maps, puzzle, evidence board and dialogue.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, script] of html.matchAll(/<script src="(js\/[^"]+\.js)"/g)) {
  require(path.join(root, script));
  if (script === 'js/bots.js') break;
}

const { Game, Bots, DATA, CONFIG } = globalThis;
const seed = 41;

function visit(game, map, id) {
  const bot = Bots.make('decent', seed, { plan: [{ map, obj: id, done: () => false }] });
  for (let frame = 0; frame < 180 * 60; frame++) {
    Game.step(game, Bots.think(game, bot));
    const panels = game.ui.splice(0);
    assert(!game.p.down, 'Player blacked out on the way to ' + id);
    if (game.mapId === map && (!id || game.events.some(event => event.type === 'act' && event.id === id))) {
      return panels;
    }
  }
  const tile = [game.p.x, game.p.y].map(n => (n / CONFIG.T).toFixed(1));
  assert.fail(`Could not use ${map}/${id} from ${game.mapId} at ${tile.join(', ')}`);
}

// Begin in the Exchange after the main campaign unlocks Observation.
// The test obtains the roster lead, both clues and the signed correction on foot.
const kit = { flags: { day: true, hum_solved: true, seen_exchange: true }, items: { bat: true, camera: true } };
let game = Game.newGame(seed, { map: 'avalon', at: 'exchange', st: kit });
const quest = () => Game.journal(game).find(q => q.id === 'eighteenth_name');
visit(game, 'observation', 'mirror_eighteen');
assert(game.st.flags.mirror_roll_read);
assert(Game.threads(game).some(t => t.id === 'cinder_thread'));
Game.readThread(game, 'cinder_thread');
assert(quest() && !quest().done);
assert(Game.objective(game, 'eighteenth_name'));

visit(game, 'cinder', 'cinder_archive'); // throw the second switch first
assert(!game.st.flags.cinder_lit);
const shutterIsClosed = () => {
  const shutter = game.objs.find(obj => obj.id === 'cinder_shutter');
  return !shutter.open && shutter.tiles.every(tile => game.block[tile]);
};
assert(shutterIsClosed());
const originalDark = Game.darkness(game);
visit(game, 'cinder', 'cinder_pilot');
assert(game.st.flags.cinder_pilot_on);
game = Game.load(Game.save(game), seed);
assert.equal(game.mapId, 'cinder');
assert(game.st.flags.cinder_pilot_on);
assert(!game.st.flags.cinder_lit);
assert(shutterIsClosed());
visit(game, 'cinder', 'cinder_archive');
assert(game.st.flags.cinder_lit);
assert(game.objs.find(obj => obj.id === 'cinder_shutter').open);
assert(Game.darkness(game) < originalDark, 'Restoring archive power illuminates the records');
visit(game, 'cinder', 'cinder_roll');
assert(game.st.clues.cinder_payroll);
visit(game, 'quietmile', 'cinder_log');
assert(game.st.clues.cinder_maintenance);
visit(game, 'quietmile', 'cinder_witness');
assert(!game.st.flags.cinder_witnessed, 'Meeting the witness alone cannot verify the field prediction');

visit(game, 'cinder');
visit(game, 'observation');
assert(Game.travel(game, 'home'));
assert(visit(game, 'home', 'board').some(panel => panel.ui === 'board'));
assert.equal(Game.connect(game, 'cinder_payroll', 'cinder_maintenance').id, 'h_cinder_shift');
game = Game.load(Game.save(game), seed);
const prediction = DATA.hyps.h_cinder_shift.fieldTest;
assert(game.st.hyps.h_cinder_shift);
assert(!Game.cond(game, prediction.confirmed));
assert(Game.travel(game, 'exchange'));

function choose(map, object, label) {
  const choices = visit(game, map, object).flatMap(panel => panel.choices || []);
  const choice = choices.find(c => c.t === label);
  assert(choice, 'Available choice: ' + label);
  Game.choose(game, choice);
}

choose('quietmile', 'cinder_witness', 'Read the stencil from here.');
assert(!game.st.flags.cinder_witnessed);
assert(!game.st.items.cinder_statement);
choose('quietmile', 'cinder_witness', 'Hold the ladder.');
assert(game.st.items.cinder_statement);
assert(game.st.flags.cinder_witnessed);
assert(Game.cond(game, prediction.confirmed));
assert(!quest().done, 'Witnessing the shift does not file the archive correction');
game = Game.load(Game.save(game), seed);
assert.equal(game.mapId, 'quietmile');
assert(game.st.items.cinder_statement);
choose('cinder', 'cinder_roll', 'Mark all eighteen found.');
assert(!quest().done);
assert(game.st.items.cinder_statement);
const before = game.st.obs;
choose('cinder', 'cinder_roll', 'File Em’s signed correction.');
assert(game.st.flags.cinder_closed);
assert(!game.st.items.cinder_statement);
assert(quest().done);
assert(game.st.obs < before);

game = Game.load(Game.save(game), seed);
const after = game.st.obs;
visit(game, 'cinder', 'cinder_roll');
assert(quest().done);
assert.equal(game.st.obs, after, 'The archived correction cannot award its benefit twice');
visit(game, 'observation');
console.log('PASS The Eighteenth Name: street route, archive switches, Quiet Mile, board, witness, signed correction and saves.');
