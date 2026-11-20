// ============================================================================
// THE RABBIT HOLE: a primer for the first night. Two sticky threads at the top of /lc/ on the Burrow (the first thing on
// your computer): NEW HERE? READ THIS FIRST (what you are doing and how digging works: evidence, the board, theories,
// the phone, the eye, sleeping, help) and WHO'S WHO IN NEW AVALON (the people you meet, explained; more replies appear
// as you meet more of them). Same voice as the rest of the board. Everyone here is invented.
// ============================================================================
(function (root) {
  'use strict';
  const D = root.DATA;
  D.forum.threads.unshift(
    { id: 'howto', board: 'lc', no: 4400001, calm: true, title: '[STICKY] NEW HERE? READ THIS FIRST', onRead: { set: 'read_howto' },
      op: { img: 'static', text: 'Welcome to the Burrow, anon. You can\'t sleep, it\'s 2 a.m., and you\'ve noticed something. Good.\nNew anons keep asking the same questions, so here are the answers. (Pinned by nobody. There are no mods. There is barely a server.)' },
      posts: [
        { text: 'WHAT\'S GOING ON: a reporter called DANA VOX (WAVE 9, the TV station) went missing nine days ago. Live at eleven she promised to play, the next night, what the station broadcasts at 3:33 a.m. while the city sleeps: not static, a voice. The next night she was gone and they ran a weather report.\nRead the DANA VOX IS MISSING thread under this one. That\'s where it starts. Then go and look for yourself.' },
        { text: 'EVIDENCE: anything that matters goes in your file. A note in a drawer, a photo, something somebody lets slip, a post in here with a [Pin to board] or [Save image] link on it. You\'ll see EVIDENCE: pop up when you get one.\nYou can flick through it any time on your phone (EVIDENCE).' },
        { text: 'THEORIES: the corkboard by your bed. Pin two pieces of evidence that belong together and they become a THEORY. A theory is how you move forward: it tells you who to lean on or where to go next.\nPin two things that DON\'T belong together and you just look crazier. Happens to all of us.' },
        { text: 'THE ARROW: the gold arrow on the street points at whatever your current task needs. Your tasks are on your phone (TASKS), each with a hint. Every place you find has its own list of jobs.' },
        { text: 'THE PHONE (top left) has everything: TASKS, the MAP (the whole world: once you\'ve been somewhere you can go back), POCKETS, EVIDENCE, THE WEB (every boss you\'ve beaten and who they answer to), the news feed nobody believes, and your messages.\nPeople will call you. Some of them should not have your number.' },
        { text: 'THE EYE at the top of the screen is your OBSESSION. The deeper you dig, the more you notice, and some things only show themselves to people who are properly obsessed.\nSleep in your own bed to save, get your hearts back and calm down a bit.' },
        { text: 'FIGHTING: your bat is in your bedroom closet. Swing, roll out of the way at the last second, and use the camera flash on anything wearing a face that isn\'t its own.\nWhen a boss goes down they TALK, and they always name somebody above them. Write it down. Everybody answers to somebody.' },
        { text: 'DAY AND NIGHT: the city changes after dark. Different people are out. So are different things. Some doors only open at night, and some only in the day.' },
        { text: 'STUCK? The payphone on Main St is the Burrow hotline (it plays an ad first, sorry). And once you find Dana, she\'ll text you on a burner (DEAD DROP on your phone) and tell you what your evidence adds up to. She\'s better at it than any of us.' },
        { text: 'nobody will believe you. that\'s not a bug. keep digging' },
        { req: { flag: 'rescued' }, text: 'update for the new anons: someone got Dana out. there\'s a lot more under this city than one missing reporter. check your TASKS and follow the arrow' },
      ] },
    { id: 'whoswho', board: 'lc', no: 4400002, calm: true, title: '[STICKY] WHO\'S WHO IN NEW AVALON (UPDATED)', onRead: { set: 'read_whoswho' },
      op: { text: 'Who\'s who, for the new anons. I add people as they turn up.\n(I am not a cop. Why do you ask?)', img: 'dana' },
      posts: [
        { text: 'DANA VOX: investigative reporter at WAVE 9. Lives in Maple Court on Elm Block. Was doing a story about the 3:33 dead air on her own station: thirty-three neighbours who wake at 3:33 and stopped dreaming, and the old weatherman who said so on air and vanished. Said she had it on tape. Smart, stubborn, hasn\'t posted in nine days. If anybody finds her, she\'s the one to show what you\'ve got.' },
        { text: 'REX VARNISH: WAVE 9\'s night anchor. Has had the same face since 1986. Exactly the same face. Watch him blink.' },
        { text: 'OFFICER PRUITT: the cop standing on Dana\'s front door at Maple Court. Says there\'s nothing to see. Says it loudly. Somebody on Elm Block swears he was holding the street door the night she went, not guarding it.' },
        { text: 'BENNY: runs the Kwik Stop on Main St. Foil, snacks, "hobby" lockpick kits behind the counter. Doesn\'t ask questions. Doesn\'t answer them either.' },
        { text: 'TIN TOM: the old man on the bench by the pond in Elm Park. Makes tinfoil hats. Bring him foil. They actually work (on the hum, anyway).' },
        { text: 'OLD WREN: feeds the pigeons. The pigeons report back. If she likes you, four hundred eyes are watching your back.' },
        { req: { flag: 'rescued' }, text: 'UPDATE: DANA\'S BACK. Says Rex was never the source, only a relay, and the hum goes a lot deeper. She\'s on a burner now. If she texts you (DEAD DROP), answer.' },
        { req: { flag: 'dead_benny' }, text: 'BENNY: gone. The Kwik Stop is still open. Nobody knows who\'s behind the counter now. rip benny' },
        { req: { flag: 'mob_seen' }, text: 'THE SALT FAMILY: the harbour mob. If a black car pulls up next to you, that\'s them. Somebody at the top is paying them to make you stop. Don\'t stop.' },
        { req: { flag: 'precinct_in' }, text: 'DETECTIVE BRINE: the one cop at the Central Precinct who still writes things down. He has an old case he can\'t let go of. Ask him about 0618.' },
        { req: { any: [{ flag: 'contannex_in' }, { flag: 'airbase_in' }, { flag: 'commandhouse_in' }] }, text: 'THE BUREAU OF CONTINUITY: grey suits, case numbers, couriers. Their job is to make sure nothing happened. They keep the record straight by changing it.' },
        { req: { flag: 'airbase_in' }, text: 'THE FLIGHT SCIENTISTS at Highveil: very polite, very calm, don\'t eat anything from the ground. Don\'t stand too close. Don\'t look at their necks.' },
        { req: { flag: 'z51_heard' }, text: 'WALT FERRIS: the trucker with the sandwich board on the square. Says he saw lights go down into Zone 51 and lost an hour off his clock. Walt is not crazy. Probably.' },
        { req: { flag: 'met_merle' }, text: 'MERLE: retired locksmith, also on the square. If it has a lock, a dial, some wires or a pocket, Merle can teach you how to get into it.' },
      ] },
  );
})(typeof window !== 'undefined' ? window : globalThis);
