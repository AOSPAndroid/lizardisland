# Rabbit Hole 2:07

You can't sleep. It's 2:07 AM, there are eleven pigeons on one wire, and you own a ball of red string.

A 3D pixel-art mystery for phone and desktop, rebuilt from nothing on the themes of the first Rabbit Hole. There is one verb: **tie two things together**. String swings you between roofs, carries power to dead machines, ties up the men with no faces, and links two photographs on the evidence board. Every case has a true answer and a tempting one, and the last night ends one of three ways.

## Play

Open `index.html` from any web server, for example `python -m http.server` in this folder. On a phone, add it to the home screen: it then runs offline.

| | Phone | Keyboard and mouse |
|---|---|---|
| Walk | drag on the left | WASD or arrows |
| Turn the view | drag on the right | drag empty space |
| Swing | tap a ring | click a ring |
| Tie | drag from mark to mark, or tap a box, walk, tap the next | the same, with the mouse |
| Somersault | HOP | Space |
| See what the Burrow sees | hold LOOK | hold Shift |
| Use, reel in, board | on-screen buttons | E, R, B |

## How it's made

Plain JavaScript and three.js (in `js/three.min.js`). No build step, no image files and no sound files: models, textures, lettering, music and effects all come from code.

| File | What it does |
|---|---|
| `js/core.js` | helpers, save, input |
| `js/gfx.js` | the renderer: low-resolution HDR, wet reflections, bloom, outlines |
| `js/build.js`, `js/people.js` | props, rooms and characters |
| `js/world.js` | string, power, watchers, movement |
| `js/story.js`, `js/ui.js` | cases, clues, the Burrow, the board |
| `js/areas/` | home, Elm Street, WAVE 9, Platform 0, the Galleria, floor 33 |
| `tools/font.py` | builds the pixel font |
| `tools/bundle.py` | folds the game into one HTML file |

A work of fiction. The city, the station, the people and every theory in it are made up.
