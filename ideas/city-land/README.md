# Land that differs from city to city

Built on a branch with the third papyrus draft. Not live, and not yet judged by Yousef.

## What was asked

When you take people out of a city, you should see its grain go down. Taking them from Edfu shouldn't feel the same as taking
them from Sais or another green place. But the Delta shouldn't be the best farmland in every game: the cities should be able
to change, and it needn't be true to history.

## What the game did before

Every crew that was away cost the same, 4 in 100 of the whole harvest (about 12 hundred sacks in a normal year), wherever it
came from. So it didn't matter for the grain which city you sent. That's also why choosing a farming area hardly mattered.

## The rule now

`src/rules/city-land.js`. The land isn't a trade that a city learns. It's how good the ground is, and everybody can farm it.

- Each city's land is a number, where 1 is ordinary, and a new game has 9 in all. A third of it follows the real country and
  the rest is luck, so Sais and Herakleopolis are often green, and sometimes they aren't.
- Each area's harvest is shared between its cities by their land. When all of a city's people are away it loses 40 in 100 of
  its own harvest. With everybody in Egypt away, that comes to what it was before.
- A guild's people grow 0.4 of what ordinary people do when they're at home, so taking one of them away costs less grain. Yousef asked
  for this, and for no text that explains it.
- Land goes to sand by 3 in 100 a season while all of a city's people are away, and comes back slowly once some are home.
- When the river leaves a city (already in the game), its land dries out too.
- Canals that turn dry land green are being built on another branch. `canalGreens` in the file is where they come in.
- Games that were saved before get the real country.

The player hears when a city's land becomes noticeably better or worse. The grain of each city is only shown in the papyrus
draft. The stones in the live game don't show it yet, so this rule shouldn't go live without a place that does.

## What the test games say

`node tools/city-land-over-time.mjs`

```
In hundreds of sacks, in a normal year with everybody at home:
  harvest: 280 to 336, most often about 312
  a crew costs  29.5 from the best land,   2.8 from the worst
  Bubastis         8.5 to  84.2   the best land in 17% of games
  Memphis          6.2 to  70.1   the best land in 6% of games
  Herakleopolis    8.1 to  91.9   the best land in 22% of games
  Hermopolis       6.4 to  77.9   the best land in 12% of games
  Thebes           6.4 to  75.6   the best land in 8% of games
  Sais            10.2 to  90.0   the best land in 24% of games
  Abydos           7.3 to  73.7   the best land in 6% of games
  Edfu             5.9 to  62.7   the best land in 2% of games
  Elephantine      5.6 to  61.2   the best land in 2% of games
After 24 seasons of the vizier's plans:   1.1 of 9 cities have noticeably different land (average change 0.06, ordinary land is 1)
After 24 seasons of the general's plans:   1.1 of 9 cities have noticeably different land (average change 0.07, ordinary land is 1)
After 24 seasons of the governor's plans:   1.1 of 9 cities have noticeably different land (average change 0.07, ordinary land is 1)
```

A crew from the best land costs about ten times as much grain as one from the worst, and before it was the same for all.
Over eight years neglect changes about one city by a step. That's slow, and the canals and the river are meant to do the rest.
In `tools/crews-and-grain.mjs` a normal year brought in 78 with these rules and 76 before, and reigns lasted as long.

All the numbers are Claude's choice.
