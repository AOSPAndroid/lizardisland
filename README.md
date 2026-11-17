# Lizard Island (working name; the folder is still `flat-earth`)

A landscape, twin-stick brawler for TikTok mini games, in the pixel-voxel look of Contrail and Secret Island,
built around a high skill ceiling. Hits don't take HP: they add **damage %**, and the more % you have, the farther
hits throw you. You are only out when you fall off the edge.

- **PLAY (story):** a secret island run by lizard people and aliens. Each level, guards drop in by waves;
  knock them all into the sea. You have 2 ❤️ per level (a fall = parachute back in at 0 %). 12 levels, then the
  island loops with tougher guards.
- **🌍 ARENA:** 8 fighters on a flat disc floating in space (on the world turtle); the edge crumbles until one is left.
- **⚔️ DUEL:** 1v1 on a small disc.

Silly, harmless conspiracy theme (lizard people, greys, flat earth, tinfoil hats, men in black, Bigfoot).
The island has no owner and there are no real people or groups in it.

## The island (story)

| Lv | Level | Ground | Guards |
| --- | --- | --- | --- |
| 1 | The Beach | round sand island, palms | lizard guards |
| 2 | The Docks | land + three narrow wooden piers | + spitter (lobs acid) |
| 3 | Palm Grove | beach | + brute (shotgun, heavy) |
| 4 | **Sergeant Scales** | boss arena, 4 pillars | stomps; lizard guards keep coming |
| 5 | The Jungle | ponds inside the island | + grey drone (charged ray, light) |
| 6 | Crop Circles | wheat field with crop circles | drones |
| 7 | The Cliffs | five plateaus joined by rope bridges | mixed |
| 8 | **Commander Zorp** | UFO arena | rides a saucer, gravity wells, drones |
| 9-11 | Bunker, Hangar, Lab | metal base with pits and walls | everything |
| 12 | **The Lizard King** | throne room | shotgun + tinfoil-style dome, adds |

Guards hit you softer than you hit them (`CONFIG.story.foeDmg/foeKb`) and are light, so a few good hits send them
flying; the danger is getting surrounded. Stars: clear, no falls, under par time. Rewarded ads (simulated):
+1 ❤️ before a level, keep going (+1 ❤️) after the last fall, x3 coins, try a locked fighter.

## Play

- **Left thumb**: floating move stick (WASD / arrows on a PC).
- **Right thumb**: drag to aim (you see the shot's path), let go to fire. Drag back to the middle to cancel.
  A quick **tap** fires at the nearest enemy, but it aims where they are, not where they'll be, so hand aim
  wins against anyone who moves (mouse on a PC: hold to aim, release to fire).
- **ROLL** (Space / Shift): a dodge with invulnerability for the whole roll. It is also the way back: when you're
  knocked over the edge you run on air for a moment (cartoon style). Roll back to the ground before you drop.
- **★ Super** (E / Q / right click): charged by dealing damage. Drag from the button to aim it, tap for auto.
- **Ammo pips** under your feet reload one at a time, so every shot counts.
- Crates drop a **donut** (-25 %) or a **battery** (+45 super). Stone walls block shots and break.

| Fighter | Weapon | Super | Notes |
| --- | --- | --- | --- |
| Truther (free) | 3-bolt burst blaster | Tinfoil Dome: reflects shots back, pushes people away | all-rounder |
| Agent (150) | 5-pellet shotgun | Flashy Thing: a cone that dazes (then shotgun them off) | fast, heavy, quick roll |
| Grey (300) | ray, hold to charge (more damage + knockback) | Gravity Well: a vortex you can drop **past the edge** to suck people off | light, flies far |
| Bigfoot (450) | lobbed rock, lands where you aim, breaks walls | Stomp: leap and shockwave; also a way back from the void | heavy |

Modes: **PLAY** (8 fighters, ~70 s) and **1v1 DUEL** (small disc). Bots get tougher as your trophies (🌍) climb
(`CONFIG.tiers`). Simulated rewarded ads: parachute back in after a fall (once a match, 3+ left), x3 coins,
try a locked fighter for one match.

## Skill ceiling (what `tools/sim.js` checks)

Bots have skills that can be switched off one by one, so the sim measures what each skill is worth in 1v1:

- veterans beat rookies ~86%, regulars ~75%; veterans beat regulars ~75%
- rolling out of shots: 88% vs the same bot without rolls
- leading moving targets: 63% vs no leading; hand aim vs tap aim: 64%
- rolling back from the edge: ~60%; supers in bot hands: ~50-59% (small, reported, not checked)
- all four fighters 43-55% in duels; average place 3.9-5.0 in the 8-player mode
- falls happen at ~115% damage (median); matches end in ~70 s

## The island in the sim (decent thumb, 16 runs per level)

Levels 1-3 100%, L4 Scales 56%, L5-7 63-81%, L8 Zorp 50%, L9-11 50-75%, L12 the King 25%. A first-timer clears the
beach 94% of the time but only 25% of levels 4-12 (vs 58%). No level stalls; clears take 45-95 s.

## Run

- `python tools/serve.py` (port 8821, caching off, on all interfaces) and open the printed address, in a
  landscape window or a phone turned sideways (portrait shows a rotate prompt; `?anyorient` turns it off).
- `node tools/sim.js` after any change to `js/config.js`, `js/game.js` or `js/bots.js` (`STATS=1` for more,
  `N=2` for bigger samples).
- Debug: `FE.paused = true; FE.advance(seconds)` steps the game in a hidden browser tab;
  `?autopilot` lets a bot play your seat.

## Files

| File | What |
| --- | --- |
| `js/config.js` | every number: modes, crumble steps, knockback, heroes, bot skills, tiers, rewards |
| `js/game.js` | pure deterministic rules (seeded, fixed 60 Hz, no DOM): disc, crumble, shots, knockback, edge, supers |
| `js/bots.js` | bots: target choice, movement scoring (edge, cracks, range, strafing), leading, dodge rolls, edge saves, supers |
| `js/render.js` | drawing: baked disc top + crust patched as tiles fall, voxel sprites, the turtle, aim previews |
| `js/audio.js` | synthesized sound |
| `js/main.js` | input (twin sticks, buttons, mouse/keys), loop, screens, save, heroes, simulated ads |
| `tools/sim.js` | the balance checks |

## Not done

- Not played by a human yet; the touch controls were only tested with synthetic events.
- Cocos port, real ads, clip mode for the TikTok ad, sound mix, art pass by Codex.
- Bots don't use walls as cover on purpose, and there's no online play (`game.js` is deterministic, so it could be).
- Island levels are fixed shapes per zone with random cover; no story text or cutscenes yet; final name not picked.
