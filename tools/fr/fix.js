// The few places where it isn't a matter of swapping one line for another. first: before the lines are looked up
const fs = require('fs'), made = fs.readFileSync(__dirname + '/made.js', 'utf8').trimEnd() + '\n';
module.exports = {
  first: { 'theories.js': [[['const ADJ = [', '// ---- the board: a web of nodes.'], made + '\n']] },
  // YOU is a word the code uses to know who's talking, so it only changes where it's painted on something
  all: [[/'en-GB'/g, "'fr-FR'"], [/'“' \+/g, "'«\u00a0' +"], [/(\+ '[.,!?…]?)”/g, '$1\u00a0»'], [/\b(tx|tf|fitx?|text|rm)\(((?:[Bq], |-?\d+, -?\d+, )?)'YOU'/g, "$1($2'TOI'"], [/'BOB', 'JO', 'YOU', 'ANN'/g, "'BOB', 'JO', 'TOI', 'ANN'"], [/'YOU', 'YOU'\]\[i\]/g, "'TOI', 'TOI'][i]"], [/'HOR', 'YOU'/g, "'HOR', 'TOI'"], [/\[i\] : 'YOU', 0/g, "[i] : 'TOI', 0"], [/\[ser \? 'YOU'/g, "[ser ? 'TOI'"], [/, 'YOU'\]\[i\], 0/g, ", 'TOI'][i], 0"], [/, 'YOU'\]\); for/g, ", 'TOI']); for"]],
  'ui.js': [['${esc(who)}', '${esc(who === \'YOU\' ? \'TOI\' : who)}', 2], ['? \'on\' : \'off\')', '? \'oui\' : \'non\')', 3]],
  'phone.js': [['/^[A-Z]/i.test(n) && !/UNKNOWN|NUMBER/.test(n)', '/^[A-ZÀ-Ü]/i.test(n) && !/INCONNU|NUMÉRO/.test(n)']],
  'lands/citywork.js': [["S().btn || 'no'", "S().btn || 'zéro'"], ['/^([A-Z][A-Z0-9 .,’&?-]*): ', '/^([A-ZÀ-ÜŒ][A-ZÀ-ÜŒ0-9 \\u00a0.,’&?-]*): ']],
  'lands/city40.js': [["? 'them' : 'one'", "? 'les boutons' : 'le bouton'"]],
  'areas/grid.js': [['*Something looks out through the eyes. It’s frightened. It’s somebody.', '*Quelque chose regarde à travers les yeux. C’est terrifié. C’est quelqu’un.']],
  'areas/home.js': [['*It’s eating your cereal. It looks up, and carries on.', '*Il mange tes céréales. Il lève les yeux, et il continue.']],
  'audio.js': [['DAD: 124', 'PAPA: 124']],
  'lands/cairo.js': [["T1() > 1, 'in'", "T1() > 1, 'rentrer'"], [": 'out', ", ": 'sortir', "], ["{ t: 'in', tip: 'eg", "{ t: 'rentrer', tip: 'eg"]],
  'lands/rooms.js': [["who = isK() ? 'KEITH' : 'YOU'", "who = isK() ? 'KEITH' : 'TOI'"]],
  'lands/woods.js': [['VICAR: [', 'PASTEUR: ['], ['/OWL|TREASURER|SECRETARY|MEMBER/', '/HIBOU|TRÉSORIER|SECRÉTAIRE|MEMBRE/']]
};
