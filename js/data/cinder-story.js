// The Eighteenth Name. The Annex kept accounts of posts; the town kept accounts of work.
(function (root) {
  'use strict';
  const D = root.DATA;
  D.forum.threads.splice(3, 0, {
    id: 'cinder_thread', board: 'lc', no: 4423128, req: { flag: 'hum_solved' },
    title: 'eighteen researchers gone in eight months?',
    onRead: { set: 'cinder_lead' },
    op: { img: 'cinder_roll', text: 'My aunt clipped this after the Pale Harrow nuclear test. Quiet Mile was the survey town. The paper says eighteen researchers disappeared from the project over eight months. She pencilled a question under it: “Who actually went round and knocked?”' },
    posts: [
      { text: 'They surveyed the fallout for the council. My mum remembers the little houses by the siren. She says you could borrow a cup of sugar in any of them without knocking.' },
      { text: 'The civil records went to Cinder Annex. Approach through the covered delivery walk on the west side of Civic Mirror. There’s a transfer door inside for Quiet Mile.' },
      { req: { flag: 'mirror_roll_read' }, text: 'Civic Mirror has eighteen on a list too. Has anybody got a date or a name that actually occurs in both sets of records?' },
      { req: { flag: 'cinder_closed' }, text: 'OP here. The Annex sent me the amended sheet. My aunt drew a little tick under her question. She asked if I’d drive her round to knock on a few more doors.' },
    ],
  });

  D.portraits['EM MARR'] = 'tech';
  D.items.cinder_statement = {
    name: 'EM’S SIGNED CORRECTION',
    desc: 'A folded half sheet. Em Marr has signed the line that says “Appeared in person.” She has ruled through the box for her address. Take it to the payroll roll in Cinder Annex.',
  };
  Object.assign(D.clues, {
    cinder_payroll: {
      kind: 'doc', title: 'THE EIGHT-MONTH PAYROLL', img: 'cinder_roll',
      text: 'The public roll marks eighteen researchers missing from March to October. Under the pasted strip the original entries say POST CLOSED. Wages for line 18, E. MARR, still went out as maintenance hours, stamp 0618.',
    },
    cinder_maintenance: {
      kind: 'doc', title: 'THE SIREN KEEPERS’ BOOK', img: 'cinder_log',
      text: 'Three hands took turns with stamp 0618 after the survey closed. E.M. still signs for the siren. Her entries carry the same nick in the stamp. A job is pencilled in for today at the foot of the siren ladder.',
    },
  });
  D.hyps.h_cinder_shift = {
    a: 'cinder_payroll', b: 'cinder_maintenance', title: 'STAMP 0618 WAS USED AFTER CLOSURE',
    text: 'Somebody changed eighteen payroll closures into eighteen missing-person entries. The service book records people working through that same period. Three of them shared a stamp. To learn whether E.M. is Em Marr, you’ll have to meet her.',
    fieldTest: {
      prompt: 'At the Quiet Mile siren, find the keeper on today’s shift. Will she sign her full name beside the nicked 0618 stamp?',
      confirmed: { flag: 'cinder_witnessed' },
      result: 'You steadied the ladder while Em Marr fitted a gasket. At the bottom, she signed beside the chipped 0618 stamp herself.',
    },
  };

  D.scripts.cinder_roll = [
    { if: { flag: 'cinder_closed' }, say: ['Someone has put a clean window in the docket sleeve so Em’s own words face out. Seventeen cards still carry the old stamp.'] },
    { if: { item: 'cinder_statement' }, say: [
      'The roll runs under a glass plate. Beside it are eighteen individual correction sleeves. Your folded sheet fits one sleeve exactly.',
    ], choices: [
      { t: 'Mark all eighteen found.', say: ['You turn the sheet over. One signature. Seventeen empty sleeves. You put the rubber stamp down.'] },
      { t: 'File Em’s signed correction.', say: ['You slide her sheet over line 18. The town clerk’s outgoing tray has a hearing-aid battery, two peppermint wrappers and a date stamp. You date the office copy and push it through to the public counter.', 'Through the glass, where the big red word used to be, you can read Em’s small, unsteady capitals. STILL HERE.'],
        do: { set: 'cinder_closed', take: 'cinder_statement', obs: -4 } },
    ] },
    { if: { noClue: 'cinder_payroll' }, say: [
      'Buff fanfold paper. A red bracket runs from March to October. Eighteen payroll lines are stamped RESEARCHER MISSING. The pasted heading has curled back from the last few lines.',
      'Underneath, in the original type, every one says POST CLOSED. Two forwarding slips fell into the fold. Somebody packed up and left an address. Fifteen envelopes in the pocket were never opened.',
      'Line 18 is E. MARR. The survey wages stop, but smaller payments carry on under “municipal maintenance”, charged to stamp 0618. You take a carbon of the two overlapping headings.',
    ], do: { clue: 'cinder_payroll' } },
    { say: ['The old heading shows through the new strip in the light. The correction sleeves each have room for one person’s statement.'] },
  ];
  D.scripts.cinder_log = [
    { if: { noClue: 'cinder_maintenance' }, say: [
      'The blue oilcloth cover leaves a square of clean wood when you lift it. Rows of dates run straight past the October closure. One hand prints. One loops the G the wrong way. One draws a ladder alongside every entry.',
      'All three used stamp 0618, a circle with a nick in its rim. Under today’s date the ladder hand wrote “E.M. / siren head / replace perished gasket before rain”.',
      'In the back flap there’s an unsigned pay envelope from Bellwether, the next town over, posted after its survey office closed. The stamp on that one is 0618 too. You copy the entries and leave the envelope where you found it.',
    ], do: { clue: 'cinder_maintenance' } },
    { say: ['The book is open to today’s little pencil ladder. Somebody has left room on the line for the time the work is finished.'] },
  ];
  D.scripts.cinder_witness = [
    { if: { flag: 'cinder_closed' }, who: 'EM MARR', say: ['It looked like me on the public copy? Even with that wobble in the M? Good. My sister will recognise the wobble.'] },
    { if: { flag: 'cinder_witnessed' }, who: 'EM MARR', say: ['The payroll roll has a sleeve for corrections. My sister’s been asking to see the public copy since she was twelve. Leave the address crossed out like I wrote it.'] },
    { if: { hyp: 'h_cinder_shift' }, say: [
      'A woman in grey overalls has a rubber ring dangling from one wrist. The ladder foot skids a finger’s width on the wet concrete. She nudges it back with her heel. “Give us a hand there, will you?”',
    ], choices: [
      { t: 'Read the stencil from here.', say: ['You can make out PROPERTY OF PALE HARROW on the toolbox. That tells you who bought the box. She still has both hands full.'] },
      { t: 'Hold the ladder.', say: [
        'You brace the foot with your boot and take the rail in both hands. She seats the new gasket, gives the nut a quarter turn, and climbs down backwards into the crook of your arm.',
        '@EM MARR: Em Marr. On paper I studied the weather. In practice I kept the gauges from leaking. Dan took the stamp on Tuesdays. Osa took it out to Bellwether while the office was open. After they shut? I couldn’t tell you.',
        '@YOU: She presses 0618 into a folded correction sheet. The same nick splits the circle. Beside it she writes her full name and STILL HERE. She draws one line through the address box.',
        '@EM MARR: My sister keeps that clipping in her good cutlery drawer. Put this where she can ask for a copy. Just my line, mind.',
      ], do: { set: 'cinder_witnessed', give: 'cinder_statement' } },
    ] },
    { say: ['A pair of boots sticks out below the siren hood. The keeper calls down, “My hands are full up here. If it’s about a job, look in the blue service book. I write everything down.”'] },
  ];
  D.quests.push({
    id: 'eighteenth_name', title: 'THE EIGHTEENTH NAME', side: true,
    req: { any: [{ flag: 'cinder_lead' }, { flag: 'cinder_visited' }, { flag: 'cinder_pilot_on' }, { clue: 'cinder_payroll' }] },
    steps: [
      { text: 'Find the records circuit in Cinder Annex.', done: { flag: 'cinder_pilot_on' }, hint: 'In Civic Mirror, the covered delivery walk on the west side ends at a door marked CINDER. Inside, find the pilot switch.' },
      { text: 'Raise the archive shutter.', done: { flag: 'cinder_lit' }, hint: 'With the pilot light on, operate the archive circuit in the Annex.' },
      { text: 'Check the original roll.', done: { clue: 'cinder_payroll' }, hint: 'Read the payroll behind the archive shutter. Look under the public heading.' },
      { text: 'Read the service book in Quiet Mile.', done: { clue: 'cinder_maintenance' }, hint: 'Use the north transfer door in Cinder Annex. The blue book is at the siren maintenance desk in Quiet Mile.' },
      { text: 'Trace the eighteenth name.', done: { hyp: 'h_cinder_shift' }, hint: 'On the board at home, put the eight-month payroll beside the siren keepers’ book.' },
      { text: 'Meet the keeper on today’s shift.', done: { flag: 'cinder_witnessed' }, hint: 'Go to the foot of the siren ladder in Quiet Mile and give the person on it a hand.' },
      { text: 'Enter the keeper’s correction.', done: { flag: 'cinder_closed' }, hint: 'Take the signed sheet back to the payroll in Cinder Annex. Em gave permission to change one entry.' },
    ],
  });
  D.asks.push({ when: { flag: 'cinder_closed' }, q: 'Who carried the shared stamp to Bellwether after its survey office closed?' });
})(typeof window !== 'undefined' ? window : globalThis);
