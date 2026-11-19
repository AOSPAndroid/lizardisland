// Exercise the Civic Mirror case with shipped maps, player inputs and saves.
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
const seed = 39;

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

// Start at the campaign point at which CALM 2.0 operates and the player has
// earned the Watch Floor deck. All case evidence is acquired during this run.
const kit = { flags: { day: true, hum_solved: true, seen_exchange: true }, items: { bat: true, camera: true, deck: true } };
const early = Game.newGame(seed, { map: 'avalon', at: 'mirror_arch' });
assert(!Game.threads(early).some(t => t.id === 'mirror_thread'));
for (let frame = 0; frame < 60 && !early.ui.length; frame++) Game.step(early, { my: -1 });
assert.equal(early.mapId, 'avalon');
assert(early.ui.some(panel => panel.type === 'talk' && panel.src === 'mirror_arch'),
  'Attempting to enter before the HUM goes quiet explains why the arch is closed');
let game = Game.newGame(seed, { st: kit });
const quest = () => Game.journal(game).find(q => q.id === 'city_looks_back');
const caseThread = Game.threads(game).find(t => t.id === 'mirror_thread');
assert(caseThread, 'The phone lists the case after the HUM goes quiet');
assert(Game.readThread(game, caseThread.id));
assert(quest() && !quest().done);
assert(Game.objective(game, 'city_looks_back'));

// An early appeal cannot produce the correction, even if the player knows what to say.
const district = 'observation';
assert(Game.travel(game, 'exchange'));
visit(game, district, 'mirror_inez');
assert(game.st.clues.mirror_claim);
visit(game, district, 'mirror_desk');
assert(!game.st.flags.mirror_verified);
visit(game, district, 'mirror_printout');
assert(!game.st.clues.mirror_forecast, 'The covers must be lifted before the printer can be read');
visit(game, district, 'mirror_gate');
assert(game.st.flags.mirror_access);
assert.equal(Game.mirrorState(game), 'offline', 'Using the deck blacks out this camera circuit');
visit(game, district, 'mirror_printout');
assert(game.st.clues.mirror_forecast);
visit(game, district, 'mirror_eighteen');
assert(game.st.flags.mirror_roll_read);
assert(Game.questions(game).some(q => q.open && /eighteen commuters/.test(q.q)));

visit(game, 'avalon'); // walk back out through the arch before fast travel
assert(Game.travel(game, 'home'));
assert(visit(game, 'home', 'board').some(panel => panel.ui === 'board'));
assert.equal(Game.connect(game, 'mirror_claim', 'mirror_forecast').id, 'h_mirror_appeal');
game = Game.load(Game.save(game), seed);
assert(game.st.hyps.h_mirror_appeal);
const prediction = DATA.hyps.h_mirror_appeal.fieldTest;
assert(!Game.cond(game, prediction.confirmed));

function appeal(label) {
  const panels = visit(game, district, 'mirror_desk');
  const choice = panels.flatMap(panel => panel.choices || []).find(c => c.t === label);
  assert(choice, 'The desk accepts the question ' + label);
  Game.choose(game, choice);
}
assert(Game.travel(game, 'exchange'));
appeal('Ask for a higher confidence score.');
assert(!game.st.flags.mirror_verified);
appeal('Ask for the punch number.');
assert(game.st.flags.mirror_verified);
assert(Game.cond(game, prediction.confirmed));
const beforeCorrection = game.st.obs;
visit(game, district, 'mirror_inez');
assert(game.st.flags.mirror_corrected);
assert(game.st.obs < beforeCorrection);
assert(quest().done);
game = Game.load(Game.save(game), seed);
assert(quest().done);
const obsession = game.st.obs;
visit(game, district, 'mirror_inez');
assert.equal(game.st.obs, obsession, 'Revisiting the witness does not repeat her reward');

const visitor = Game.newGame(seed, { map: district, at: 'door', st: {
  flags: kit.flags, items: { bat: true, camera: true },
} });
visit(visitor, district, 'mirror_gate');
assert(!visitor.st.flags.mirror_access, 'A visitor without the deck cannot open the printer');
assert.notEqual(Game.mirrorState(visitor), 'offline');

const covered = Game.newGame(seed, { map: district, at: { x: 6.5 * CONFIG.T, y: 21.5 * CONFIG.T }, st: kit });
for (let frame = 0; frame < 12 * 60; frame++) {
  Game.step(covered, Game.NONE);
  assert.equal(Game.mirrorState(covered), 'scanning', 'The western delivery walk stays out of camera sight');
}

// Park in the southern pole's sweep to exercise detection independently of the
// quest route, which may avoid that cone entirely.
const position = { x: 20.5 * CONFIG.T, y: 25.5 * CONFIG.T }; // paving east of the south pole
const observed = Game.newGame(seed, { map: district, at: position, st: kit });
assert.equal(Game.mirrorState(observed), 'scanning');
let tracking = false;
let spotted = false;
for (let frame = 0; frame < 8 * 60 && !spotted; frame++) {
  Game.step(observed, Game.NONE);
  if (Game.mirrorState(observed) === 'tracking') tracking = true;
  spotted = observed.events.some(e => e.type === 'spotted');
}
assert(tracking && spotted, 'Standing in the sweep first tracks the player and then raises the alarm');
assert.equal(Game.mirrorState(observed), 'alert');
assert(observed.foes.some(foe => foe.type === 'huntdrone' && foe.alert), 'The alarm dispatches a patrol');
console.log('PASS Civic Mirror: street doors, camera tracking and response, service deck, appeal, register, and save/load.');
