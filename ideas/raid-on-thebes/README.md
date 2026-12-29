# A raid on Thebes, played live

A draft of how an attack on a city could look in the game, at true size, before the temple in
[the showcase](../egypt-showcase/). It is not in the game.

**Asked for (2026-12-29):** the little fighters on the map don't match the size of the buildings, and a battle should look
"either crazy real or not at all", like a movie, every time. A film was turned down, because it would be skipped after the
first time. A battle played live was liked, with one change: orders come from the general on the field, whom the player
controls "for those brief moments during battle", and not by royal decree. The people should look like those on the game's map.

**Verdict on the first draft (spoken, 2026-12-29):** "I actually really like the raid on Thebes." The scale, the fighting in the
gateway, the run for the granary, the choices and the cutting camera were liked. Wanted: nobody "jankily running into a wall",
more kinds of clashes between fighters, more decisions, holding or rushing that turns out differently "depending on the nature
of your army", and a city without an army that defends itself.

**Second draft (same day), not yet judged:** all of those are in.

## What happens

- About 220 Libyans come off the boats and run up the road of rams. 82 or 168 Egyptians wait for them before the temple.
- Everybody fights one man at a time. Each blow is chosen in the moment, and is stopped, dodged, or lands. Nobody's fall is
  recorded: a body falls by its weight, from where it was hit, over whoever lies there already.
- Two men who come close lock weapons, shove shield against shield, kick, grab the other's arm and stab, tear a shield away, or
  run each other over (`clash.js`). A man who is knocked down can be finished on the ground, or gets up again.
- The general is asked three to five times. How to meet them: hold, run at them, shut the gate. When torches go round: the grain,
  the people, or stay (a greedy one: the gold). When their chief comes: meet him alone, every bow on him, or ignore him. When half
  the men are down: back to the gate, archers to axes, or stand. When they run: chase them, take the last alive, or let them go.
  If the general falls, somebody else speaks for the men.
- What the men are like changes what an order does. **Vicious** men are best at rushing, break out of a line, and chase without
  being told. **Brothers** hold best, step in for each other and pull each other up, and rush badly. **Paid** men are steady, but
  slip away if they weren't paid, and may keep the gold they carry. The words are agreed with the armies (`src/army/character.js`).
- With no guard, about a hundred people of the city stand in the road with axes, clubs and torches. They lose, unless they shut
  themselves in and let the granary burn.
- A strong guard, a weapon makers' guild and a wall make a difference that shows in the end. The counts at the end are real.
- The camera chooses its own places. Dragging takes it over, and a button gives it back.

## How it is made

- `page/field.js` describes the city: road, line, wall, gate, market, granary, and what nobody can walk through. The battle and
  the camera read every place from there, so another city needs only its own description. The plan in `src/cities/`
  (thebes-plan.js, on the showcase's branch) has the same places and can take over from it.
- `ways.js` finds the way round what stands in between, on a plan of the ground (`thebes-ground.json`), which `read-ground.cjs`
  reads from the city itself.
- `war.js` is the story and the choices, `battle.js` who fights whom, `soldier.js` one man's body, `fall.js` how he falls,
  `arms.js` weapons and shields, `men.js` how they are drawn, `camera.js`, `effects.js`, `sound.js`, and `raid.js` for the rest.
- The page also needs the showcase's own files beside it (three.js, lib.js, land.js, city.js, temple.js, quarters.js, thebes.js,
  life.js, homes.js, guild-words.js, statues.json and tex/), as they were at commit 98500d5.
- `make-men/` makes the bodies and the moves again: `body.py`, `pack.py`, `moves.py`. The first lines of each say how.
- `shoot-raid.cjs` plays a raid and takes pictures of it, `shoot-screens.cjs` takes the screen with its words on a computer and
  a phone, and `shoot-studio.cjs` looks at one man or one fight.

## Where things come from

- Bodies: MakeHuman, free for any use (CC0), through the Python package anny.
- Moves: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF
  EIA-0196217. It may be used in things that are sold, but the recordings may not be sold by themselves.
- Clothes and colours follow the people on the game's map (`src/art/people-models.js`). Sounds are made in the page.

## Findings

- Joint weights that add up to 0.99 look right at the middle of the world and smear a man a metre long 100 metres away. Divide
  by their sum.
- With archers who hit too often, the battle is over before anybody meets. They now hit about one man in five arrows.
- Men ran against walls because they went straight for their goal, the list of walls was missing half the city, and their legs
  moved with what they wanted instead of with how far they got. All three had to change.
- Dead men of ours, on average over three or four raids each, always saving the grain (W: raids won):

  | Guard                     | Hold      | Run at them |
  | ------------------------- | --------- | ----------- |
  | Strong, no character      | 117, W3/4 | 150, W0/4   |
  | Strong, vicious           | 137, W1/3 | 93, W3/3    |
  | Strong, brothers          | 52, W3/3  | 158, W0/3   |
  | Strong, paid              | 93, W4/4  | 151, W0/3   |
  | Small, brothers, smiths   | 55, W2/3  | 74, W0/3    |
  | Small, no character, smiths | 74, W0/4 | 74, W0/4   |

  Without weapon makers in the first four rows. Small guards of plain soldiers need a wall as well. The people alone lost all six.
## Guessed

Every number, all the words, how a general's character changes his choices (a proud one never offers to shut the gate, a greedy
one offers to carry out the gold instead of saving people), and where the guard and the wall stand.
Not tried on a real phone or graphics card, and the sound has not been heard by anybody yet.
