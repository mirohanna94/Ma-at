# A raid on Thebes, played live

A draft of how an attack on a city could look in the game, at true size, before the temple in
[the showcase](../egypt-showcase/). It is not in the game.

**Asked for (2026-12-29):** the little fighters on the map don't match the size of the buildings, and a battle should look
"either crazy real or not at all", like a movie, every time. A film was turned down, because it would be skipped after the
first time. A battle played live was liked, with one change: orders come from the general on the field, whom the player
controls "for those brief moments during battle", and not by royal decree. The people should look like those on the game's map.

**Not yet judged:** everything below.

## What happens

- About 220 Libyans come off the boats and run up the road of rams. 82 or 168 Egyptians wait for them before the temple.
- Everybody fights one man at a time. Each blow is chosen in the moment, and is stopped, dodged, or lands. Nobody's fall is
  recorded: a body falls by its weight, from where it was hit, over whoever lies there already.
- The general is asked twice. First: hold the line, run at them, or shut the temple gate. Then, once men with torches go
  round to the granary: save the grain, save the people, or stay. If the gate is shut: come out, or wait inside.
- A strong guard, a weapon makers' guild and a wall make a difference that shows in the end. The counts at the end are real.
- The camera chooses its own places. Dragging takes it over, and a button gives it back.

## How it is made

- `page/field.js` describes the city: road, line, wall, gate, market, granary, and what nobody can walk through. The battle and
  the camera read every place from there, so another city needs only its own description. The plan in `src/cities/`
  (thebes-plan.js, on the showcase's branch) has the same places and can take over from it.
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
- Small guard, no smiths: loses every time tried. Strong guard with smiths: wins with about 50 dead. Strong guard without:
  wins with over 100 dead. Running at them costs about twice as many men as holding the line.

## Guessed

Every number, all the words, how a general's character changes his choices (a proud one never offers to shut the gate, a greedy
one offers to carry out the gold instead of saving people), and where the guard and the wall stand.
Not tried on a real phone or graphics card, and the sound has not been heard by anybody yet.
