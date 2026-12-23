# Rabbit Hole 2:07

It's 2:07 AM. You read a thread that says the pigeons are charging. You go and look. They are.

Every theory on the board is true. Nobody believes a word of it. Each one opens another, further down, and there's no bottom.

## How it goes

1. **Read the Burrow**, an anonymous imageboard full of people who are right.
2. **Go and look.** New Avalon is a city built down the inside of a giant hole, so you jump. Anywhere else, you fly from New Avalon International: Cairo, Not Nevada, the edge of the map, the bottom of the Bermuda Triangle, the moon (it's a studio) and some woods.
3. **Photograph the evidence**, and tie any two photographs together with red string.
4. **It's true**, and it comes up out of the hole to prove it.
5. **Post it.** They tell you to take your meds, and somebody links another thread.

There are 24 written theories in 17 places. After that the game works out new ones from the ones you've proved, with a new place for each, for as long as you keep going. Some of the people you talk to are reptilians in human masks, and the masks slip.

## Play

Open `index.html` from any web server, for example `python -m http.server` in this folder. On a phone, add it to the home screen: it then runs offline. **Admin mode** on the title screen goes anywhere and starts anything, on a save of its own.

| | Phone | Keyboard and mouse |
|---|---|---|
| Walk | drag on the left | WASD or arrows |
| Turn the view | drag on the right | drag empty space |
| Swing | tap a ring | click a ring |
| Tie | drag from mark to mark, or tap a box, walk, tap the next | the same, with the mouse |
| Somersault (a low roll when somebody's fighting you) | HOP / ROLL | Space |
| See what's really there | hold LOOK | hold Shift |
| Use, reel in | on-screen buttons | E, R |
| Burrow, board | on-screen buttons | F, B |

## How it's made

Plain JavaScript and three.js (in `js/three.min.js`). No build step, no image files and no sound files: models, textures, lettering, music and effects all come from code.

| File | What it does |
|---|---|
| `js/core.js` | helpers, save, input |
| `js/gfx.js` | the renderer: full colour, printed like a comic, on a curved world |
| `js/build.js`, `js/people.js` | props and characters, masks included |
| `js/theories.js` | the theories, and the machine that makes more of them |
| `js/world.js` | string, power, watchers, movement |
| `js/places.js`, `js/sets.js` | how a floor is put together, the obstacles, the 17 places, the fall, the flight, the things that come up |
| `js/evidence.js` | the 77 things worth photographing |
| `js/burrow.js`, `js/ui.js` | the Burrow, the departures board, the evidence board |
| `js/areas/home.js` | your room |
| `tools/type.py` | builds the lettering |
| `tools/bundle.py` | folds the game into one HTML file (`fr` after it for the French one) |
| `js/arms.js` | the weapons: models, tricks, the rack, where each one is lying |
| `js/stance.js` | how each weapon is held and carried, and its combos |
| `tools/french.js` | writes `fr/`, the French copy of `js/`, from the dictionary in `tools/fr/`. Run it after any change in `js/`; `list` puts what still needs French in `tools/fr/todo/` |

A work of fiction. The city, its people and every theory in it are made up.
