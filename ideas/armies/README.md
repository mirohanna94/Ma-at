# Armies that can turn on you

**Status:** asked for on 2026-12-29 ("Build it"). Built on a branch in `src/army/`, waiting for a verdict on the test copy.

## What was asked for

- A soldiers' guild has a base cost. Food and materials put into it make spearmen, archers and so on. One guild can train both at
  the same time if there's enough for both, and two cities can each have a guild and an army of their own.
- Soldiers can be sent to other cities.
- Somebody who has built up an army and threatened you is told to go, and answers that he's taking half of it with him.
- Somebody who has spent many seasons with the troops sees him try it and be killed as a traitor by the men.

## How it works

- "Your soldiers", beside the season's orders, is the stone where a guild is given what it needs for a hundred men. Grain feeds them,
  copper makes spearmen, acacia makes archers, and a friend of Kush gets Nubian archers. Spears that a smithy has made are used
  before copper is. They're ready next season, and eat 1 grain (400 sacks) a season for each hundred men, wherever they are.
- A thriving guild trains two companies at once, and one city keeps up five at the most.
- At Thebes they're under the commander at court. In any other city they're under its leader.
- Each company has two hidden numbers: what the men think of you, and of whoever leads them. The second one grows by itself every season.
  The first one fades. New orders under somebody else begin the second one again, so moving soldiers is one answer.
- Living in their camp for a week or a month is the other answer. There are nine evenings, with choices, and some come back months later.
  At the end somebody tells you what they saw, and they can be wrong. Only the man who lost his hand, months later, is always right.
- A leader with 180 men or more, who is bold and doesn't love you, comes to ask for something. You can give it, move the men (if they
  still obey you), say no, or tell them to go.
- Whoever is told to go says that half of the army is going too. You can let them ask, ask the men yourself, have them held, or back
  down. Then you wait, and the men choose. They kill the traitor, stay in silence, split, or all leave.
- Later: a soldier comes back, a letter comes, the one who left returns with an army, or a dead traitor's child asks for a ring.
- In battle, spears and bows together start further ahead, and one kind alone further back. Men who have seen a battle give one throw
  again. Nobody says "a four out of five" any more. They say "a strong army".
- Companies at a city help when it's attacked, help you on the night of a plot if they like you, and make an attack from abroad rarer.
- The map shows the camps, the men walking down to the boat, the boat on the river, and those who leave Egypt.

## What Claude chose, and nobody has ruled on

All of the numbers. Copper for spears and acacia for bows. Nubian archers through Kush. A month or two on the river. The home city going
on feeding them. The commander at Thebes and the city's leader elsewhere. Never being told whom the men would follow. Neighbours who send
gifts once you have five companies. Every scene.

## What whole games showed

`node tools/armies-over-time.mjs` plays 60 games of 20 years with scenes answered at random, and always sends a threatening leader away.

- With an army that nobody visits, a leader threatens you about 1.6 times in 20 years. A month in the camp every season makes that 0.5.
- An army didn't make Egypt hungrier: 11 to 12 short seasons in 20 years, with or without one, because those players only train when there's
  grain to spare.
- Two months in the camp were enough to have almost any leader killed, at first. That was too easy, so a month now counts for less, and
  the men have to think a good deal more of you before they'd kill for you.

How it ends for an ordinary leader with three companies, when you let them ask:

| Led them for | You never came            | You came for two months | You came for four months |
| ------------ | ------------------------- | ----------------------- | ------------------------ |
| 2 seasons    | about a third leave       | killed in 8 of 10       | killed nearly every time |
| 4 seasons    | about half leave          | killed in half          | killed in 9 of 10        |
| 8 seasons    | about three in four leave | four in ten leave       | killed in half           |
| 16 seasons   | nearly everybody leaves   | two in three leave      | four in ten leave        |

## Not done

- The live battle on the map (`src/movement/battle/`) doesn't know about the companies yet. The fights here are on the senet board.
- The scenes aren't on the script page.
- Nobody has tried it on a real phone.
