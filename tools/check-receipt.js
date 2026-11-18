// Play the side case through the shipped data, doors, interactions and save format.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, file] of page.matchAll(/<script src="(js\/[^"]+\.js)"/g)) {
  require(path.join(root, file));
  if (file === 'js/bots.js') break; // the later scripts need a browser
}

const { Game, Bots, CONFIG } = globalThis;
const seed = 23;
let game = Game.newGame(seed);
const journal = () => Game.journal(game).find(q => q.id === 'thursday_receipt');

// A bot leg ends on the actual use-button event. Crossing maps goes through
// the same street doors as a human player, including in the return direction.
function use(map, id) {
  const bot = Bots.make('decent', seed, { plan: [{ map, obj: id, done: () => false }] });
  for (let frame = 0; frame < 150 * 60; frame++) {
    Game.step(game, Bots.think(game, bot));
    const panels = game.ui.splice(0);
    if (game.mapId === map && game.events.some(e => e.type === 'act' && e.id === id)) return panels;
    assert(!game.p.down, 'Blacked out on the way to ' + id);
  }
  const position = [game.p.x, game.p.y].map(n => (n / CONFIG.T).toFixed(1));
  assert.fail(`Could not use ${map}/${id} from ${game.mapId} at ${position.join(', ')}`);
}

assert(Game.threads(game).some(thread => thread.id === 'receipt_thread'), 'New players can find the lead');
assert(use('home', 'computer').some(panel => panel.ui === 'forum'));
assert(Game.readThread(game, 'receipt_thread'));
assert(journal() && !journal().done);
assert(Game.objective(game, 'thursday_receipt'));
use('home', 'closet');

use('avalon', 'receipt_nell');
assert(game.st.clues.receipt_testimony);
use('lostproperty', 'receipt_window');
assert(!game.st.items.receipt_tin, 'The clerk needs a claim before releasing the tin');
use('avalon', 'receipt_carbon');
assert(game.st.clues.receipt_carbon);

assert(use('home', 'board').some(panel => panel.ui === 'board'));
assert.equal(Game.connect(game, 'receipt_testimony', 'receipt_carbon').id, 'h_receipt');
game = Game.load(Game.save(game), seed);
assert(game.st.hyps.h_receipt);
const prediction = globalThis.DATA.hyps.h_receipt.fieldTest;
assert(!Game.cond(game, prediction.confirmed));
assert(Game.objective(game, 'thursday_receipt'));

function claimNumber(label) {
  const panels = use('lostproperty', 'receipt_window');
  const choice = panels.flatMap(panel => panel.choices || []).find(c => c.t === label);
  assert(choice, 'The clerk offers ' + label);
  Game.choose(game, choice);
}
claimNumber('Ask for forty-one.');
assert(!game.st.items.receipt_tin);
assert(!Game.cond(game, prediction.confirmed));
claimNumber('Ask for fourteen.');
assert(game.st.items.receipt_tin);
assert(game.st.flags.receipt_collected);
assert(Game.cond(game, prediction.confirmed));
game = Game.load(Game.save(game), seed);
assert.equal(game.mapId, 'lostproperty');
assert(game.st.items.receipt_tin);

const beforeReturn = game.st.obs;
use('avalon', 'receipt_nell');
assert(game.st.flags.receipt_returned);
assert(game.st.obs < beforeReturn, 'Giving Nell the tin reduces obsession');
assert(!game.st.items.receipt_tin);
assert(journal().done);
assert(Game.questions(game).some(question => question.open && /fish van/.test(question.q)));
const rewardState = () => [game.st.obs, game.st.pieces || 0, game.st.maxHp, game.st.coins, Object.keys(game.st.items).sort()];
const awarded = rewardState();
game = Game.load(Game.save(game), seed);
use('avalon', 'receipt_nell');
assert.deepEqual(rewardState(), awarded, 'A second visit cannot collect the reward again');
use('lostproperty', 'receipt_window');
assert(!game.st.items.receipt_tin, 'A completed claim cannot collect the tin again');
assert(journal().done);
const phoneChoices = () => use('lostproperty', 'office_phone').flatMap(panel => panel.choices || []);
const dial706 = choice => choice.do && choice.do.set === 'office_call_returned';
assert(!phoneChoices().some(dial706), 'The extension must be discovered');
use('lostproperty', 'office_umbrellas');
const extension = phoneChoices().find(dial706);
assert(extension, 'The umbrella rack unlocks the forgotten extension');
const pieces = game.st.pieces || 0;
Game.choose(game, extension);
assert(game.st.flags.office_call_returned);
assert.equal(game.st.pieces, pieces + 1);
game = Game.load(Game.save(game), seed);
assert(!phoneChoices().some(dial706), 'A repeat call cannot award another heart piece');
console.log('PASS The Thursday Receipt: street route, evidence, wrong and right claims, saved progress, and optional umbrella return.');
