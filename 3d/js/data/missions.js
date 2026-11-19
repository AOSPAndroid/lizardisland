// ============================================================================
// THE RABBIT HOLE: missions for the places added this week (Pleasant Acres, Lowe Bay, the Pale Harrow, Hallam, Highveil),
// and the IDs you steal to get into them. Each level door there wants something the right person carries: put them down
// and it drops where they fall (the foe's `carry` names a hidden card chest that appears then: game.js dropCard).
//   THE HEAD WARDEN (Pleasant Acres)   the HOA pass          -> the HOA office
//   THE FLOOR MANAGER (Lowe Bay)       a staff wristband     -> the Pier Arcade
//   THE RANGE SERGEANT (Pale Harrow)   the Bunker B key      -> the Blast Bunker
//   THE HEAD VERGER (Hallam)           the tower keys        -> the Hallam Clock
//   DR. STRATUS (Highveil)             his science badge     -> Hangar 9
//   (and THE DUTY OFFICER at Zone 51, the Hangar 3 keycard: zone51.js)
// Every person and firm here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  const Q = (id, title, req, steps) => D.quests.push({ id, title, req, side: false, steps: steps.map(([text, done, hint]) => ({ text, done, hint })) });
  const deny = (id, lines) => { D.scripts[id] = [{ say: lines }]; };

  Object.assign(D.items, {
    hoapass: { name: 'AN HOA ACCESS PASS', desc: 'Off the Head Warden\'s lanyard: "PLEASANT ACRES HOMEOWNERS\' ASSOCIATION. STAFF. THIS PASS REMAINS THE PROPERTY OF THE ASSOCIATION, AS DO YOU."' },
    staffband: { name: 'A STAFF WRISTBAND', desc: 'A rubber wristband from the Pier Arcade\'s floor manager: "STAFF. BACK OF HOUSE. KEEP SMILING (IT IS BEING MEASURED)."' },
    bunkerkey: { name: 'THE BUNKER B KEY', desc: 'A heavy brass key on a chain, off the Range Sergeant: "RANGE 3. BUNKER B. RETURN TO GUARDROOM." Nobody has returned it since 1983.' },
    towerkeys: { name: 'THE TOWER KEYS', desc: 'The Head Verger\'s ring of keys. The biggest says CLOCK. It is stamped HALLAM HERITAGE TRUST, 1983, under a coat of tea.' },
    scibadge: { name: 'DR. STRATUS\'S BADGE', desc: '"HIGHVEIL AERONAUTICAL SCIENCE. DR. STRATUS. HANGAR 9." The lanyard is warm and slightly damp. The photo is of a man with a very nice face.' },
  });
  deny('ac_hoadeny', ['The HOA office. A card reader with a little sign: "STAFF AND ASSOCIATION BUSINESS ONLY. RESIDENTS: PLEASE WAIT TO BE ADDRESSED."', 'The Head Warden walks the boulevard with the office pass on his lanyard.']);
  deny('lb_arcadedeny', ['The Pier Arcade\'s staff door. "STAFF WRISTBANDS ONLY BEYOND THIS POINT."', 'The floor manager does the rounds on the road north of the arcade, wristband and all.']);
  deny('hv_bunkerdeny', ['BUNKER B. A blast door, a keyhole the size of your thumb. "KEY HELD BY THE RANGE SERGEANT."', 'The Range Sergeant patrols east of the dry lake.']);
  deny('hl_clockdeny', ['The door of the Hallam Clock. Locked. A card: "THE CLOCK IS CLOSED TO VISITORS. KEYS: THE VERGER."', 'The Head Verger keeps to the minster, west of the square.']);

  Q('acres', 'PLEASANT ACRES: NOT BIRDS', { flag: 'acres_in' }, [
    ['Ask the mail carrier who reads the post.', { clue: 'acres_mail' }, 'The mail carrier, on the north-west streets of Pleasant Acres.'],
    ['Look at the dead bird by the lake.', { clue: 'bird_battery' }, 'The round lake in the south-east corner.'],
    ['Take the HOA pass off the Head Warden.', { item: 'hoapass' }, 'The Head Warden walks the boulevard west of the HOA office. Put him down: the pass is on his lanyard.'],
    ['Get into the HOA office.', { flag: 'hoa_in' }, 'The big building on the boulevard. The pass opens it.'],
    ['Find out what the birds cost.', { clue: 'roost_invoice' }, 'Inside the HOA office.'],
    ['Beat the HOA Chair.', { flag: 'hoa_boss' }, 'At the far end of the HOA office.'],
    ['Pin it on your board: THE BIRDS ARE BATTERY-POWERED.', { hyp: 'h_birds' }, 'Your evidence board at home: the dead bird and the invoice.'],
  ]);
  Q('lowebay', 'LOWE BAY: THE TIDE AND THE FEED', { flag: 'lowebay_in' }, [
    ['Ask the fisherman about the tides.', { clue: 'tide_table' }, 'On the promenade, by the stalls east of the pier.'],
    ['Read the sluice log.', { clue: 'sluice_log' }, 'The wheel on the Tidal Authority\'s wall, east along the promenade.'],
    ['Pin it on your board: THE TIDE IS ON A TIMETABLE.', { hyp: 'h_tide' }, 'Your evidence board at home.'],
    ['Take a staff wristband off the arcade\'s floor manager.', { item: 'staffband' }, 'He walks the road north of the arcade. Put him down and the wristband is yours.'],
    ['Get into the Pier Arcade.', { flag: 'arcade_in' }, 'The arcade at the top of the pier. The wristband opens the staff door.'],
    ['Find the phone farm.', { clue: 'phone_farm' }, 'Deep in the arcade, past the claw machines.'],
    ['Beat the Community Manager.', { flag: 'arcade_boss' }, 'At the back of the arcade.'],
    ['Pin it on your board: MOST OF SQUAWK IS BOTS.', { hyp: 'h_deadnet' }, 'Your evidence board: the phone farm and the posting schedule.'],
  ]);
  Q('harrow', 'THE PALE HARROW: NOTHING HAPPENED HERE', { flag: 'harrow_in' }, [
    ['Look at the motel clock.', { clue: 'harrow_clock' }, 'Windy Gap, over the motel office door.'],
    ['Read the Windy Gap weather log.', { clue: 'harrow_wind' }, 'The weather vane on the mast by the motel.'],
    ['Take the bunker key off the Range Sergeant.', { item: 'bunkerkey' }, 'He patrols east of the dry lake. Put him down: the key is on his belt.'],
    ['Get into the Blast Bunker.', { flag: 'blastbunker_in' }, 'Bunker B, at the end of the track that runs south-east.'],
    ['Watch the test film.', { clue: 'harrow_film' }, 'The film room in the bunker.'],
    ['Beat the Range Master.', { flag: 'blastbunker_boss' }, 'At the bottom of the bunker.'],
    ['Pin it on your board: THE TEST WAS THE HUM.', { hyp: 'h_harrow' }, 'Your evidence board: the film and the weather log.'],
  ]);
  Q('hallam', 'HALLAM: EIGHT HUNDRED YEARS OF TEA', { flag: 'hallam_in' }, [
    ['Look closely at the foundation stone.', { clue: 'hallam_stone' }, 'By the fountain in the market square.'],
    ['Find out what is in the barrels.', { clue: 'hallam_tea' }, 'The Heritage Trust works yard, east of the square.'],
    ['Pin it on your board: THE OLD TOWN IS NEW.', { hyp: 'h_oldtown' }, 'Your evidence board at home.'],
    ['Take the tower keys off the Head Verger.', { item: 'towerkeys' }, 'He keeps to the minster, west of the square. Put him down and take his keys.'],
    ['Climb the Hallam Clock.', { flag: 'clocktower_in' }, 'The clock tower at the top of Main Street.'],
    ['Find the missing tooth.', { clue: 'tower_gear' }, 'The gear loft, near the top.'],
    ['Beat the Horologist.', { flag: 'clocktower_boss' }, 'Behind the clock face.'],
    ['Pin it on your board: EVERY CLOCK STOPS AT 11:58.', { hyp: 'h_1158' }, 'Your evidence board: the missing tooth and the clock order.'],
  ]);
  Q('highveil', 'HIGHVEIL: WEATHER IMPROVEMENT', { flag: 'airbase_in' }, [
    ['Read the tank ledger.', { clue: 'spray_manifest' }, 'The tank farm, west of the apron.'],
    ['Talk to the pilot who looked up.', { flag: 'hb_pass' }, 'On the apron, by Hangar 8.'],
    ['Take Dr. Stratus\'s badge.', { item: 'scibadge' }, 'He walks the front of the science block. Hit him and his face comes off; put him down and the badge is yours.'],
    ['Get into Hangar 9.', { flag: 'hangar9_in' }, 'The hangar that says SCIENCE. The badge opens it.'],
    ['Find the cold room.', { clue: 'suit_rack' }, 'In Hangar 9, past the ready room.'],
    ['Find out who signs the flights.', { clue: 'flight_signoff' }, 'The flight office in Hangar 9.'],
    ['Beat Dr. Cirrus.', { flag: 'hangar9_boss' }, 'At the far end of Hangar 9.'],
    ['Pin it on your board: THE GOVERNMENT SIGNS THE SKY.', { hyp: 'h_skysigned' }, 'Your evidence board: the tank ledger and the flight plans.'],
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
