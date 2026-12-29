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

**Verdict on the second draft (spoken, 2026-12-29):** the people "aren't even running; they're just like kind of floating with
stiff legs", the way they hold their shields is "super janky", and they have "super flimsy arms". Trained soldiers have to look
like what was spent on them. Ordinary people may look poorer.

**Third draft (same day), not yet judged:** they run again, soldiers have a strong body and the people of the city a thin one,
shields are held close, and a guard stands and lowers its spears together, rank after rank.

**Verdict on its archers (typed, 2026-12-29):** "Firing arrows looks weird, wrong, flimsy, arm disappears into back". They stood
square to the enemy, so the drawing arm had to go through the body. `archer.js` is new: they stand side-on, take an arrow from a
quiver, set it on the string, draw to the cheek, hold and let go. The bow bends and has a string. Not yet judged.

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
  `archer.js` how he shoots, `arms.js` weapons and shields, `men.js` how they are drawn, `camera.js`, `effects.js`, `sound.js`, and `raid.js` for the rest.
- The page also needs the showcase's own files beside it (three.js, lib.js, land.js, city.js, temple.js, quarters.js, thebes.js,
  life.js, homes.js, guild-words.js, statues.json and tex/), as they were at commit 98500d5.
- `make-men/` makes the bodies and the moves again: `body.py`, `pack.py`, `moves.py`. The first lines of each say how.
- `shoot-steps.cjs` follows one man and lays the pictures side by side, and `measure-running.mjs` measures how well they run.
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
- The floating in the second draft was a comment put in the middle of a line of code, which switched off the line that tells a man
  how fast he goes. Every man slid along while standing. Still pictures didn't show it. Look at movement as a row of pictures
  0.05 seconds apart, and measure it: how much of the time a moving man is not running (now 1%), and how far the foot that stands
  slides (4.4 m/s in the second draft, 1.4 in the first, 0.4 now that the foot is held where it was put).
- The legs stood still again on 2026-12-29 ("bro their legs dont move in the raid"), for another reason. While the page waits for its
  button, time stands still, and a man's speed was worked out by dividing by that zero. It stayed broken for everybody who was
  there before the button was pressed. The tools start a battle without the waiting screen, so all of them missed it.
  `play-live.cjs` presses the button like a person and checks everybody's speed. Run it before every update of the page.
- An arm looks weak when its hand is told where to be in the world. The shield hand is now told where to be before his own chest,
  with the elbow down, so the shield moves with the man.
- There is no recording of an archer, so a shot is made from beats (`SHOT` in `archer.js`). What makes it look strong is the
  shoulder line lying along the arrow and the elbow behind it. The new shots leave the results of battles as they were (three
  raids for each row of the table below).
- Men on the gate towers stood inside the stone, because the towers are higher than the wall.
- With a wall, raiders chose the archers on top as the nearest enemy and ran on the spot against its foot, up to 1,400 seconds
  of it added up over a raid. Nobody goes after a man on the wall now, and the archers come down when hardly anybody is left below.
- The recorded knees never come straight. Turning the shins 18 degrees forward and the thighs 6 back takes the crouch away.
- Dead men of ours, on average over five raids each, always saving the grain (W: raids won):

  | Guard                       | Hold      | Run at them |
  | --------------------------- | --------- | ----------- |
  | Strong, no character        | 78, W5/5  | 140, W1/5   |
  | Strong, vicious             | 110, W5/5 | 56, W5/5    |
  | Strong, brothers            | 37, W5/5  | 155, W0/5   |
  | Strong, paid                | 65, W5/5  | 137, W2/5   |
  | Strong, paid late           | 91, W5/5  |             |
  | Small, brothers, smiths     | 44, W4/5  | 75, W0/5    |
  | Small, no character, smiths | 66, W2/5  | 74, W0/5    |
  | None, the people alone      | 101, W0/5 |             |

  Without weapon makers in the first five rows. The second draft's numbers were wrong, because nobody ran.

## Guessed

Every number, all the words, how a general's character changes his choices (a proud one never offers to shut the gate, a greedy
one offers to carry out the gold instead of saving people), and where the guard and the wall stand.
Not tried on a real phone or graphics card, and the sound has not been heard by anybody yet.
