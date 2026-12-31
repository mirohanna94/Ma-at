# Farmland along the canals, and towns that are proud of farming

**Asked for on 31 December 2026. A plan. Nothing is built.**

The wish: as the population grows you need more land to farm, so you dig canals, and fields grow in patches along them. The whole
area around a canal should turn green, not only the town at its end. And some towns should be proud of their farming, without
a guild for it and without a family drama in every house.

## What the game does today

- Seven canals, each with a green strip of fixed width (`GREEN` in `src/art/canals.js`). Four also turn the land between the
  canal and the river green (`ENCLOSES` in `src/map/canal-lines.js`).
- The grain is counted for the cities on a canal's list (`src/canals/canals.js`). Only the Fayum canal adds fields where there
  is no city.
- `state.souls`, the number of people in Egypt, has no effect on how much grain is eaten (`grainEaten` in `src/rules/work.js`).
  So nothing makes the player need more land.
- There is no grain tax that the player sets.

## The plan

1. More people eat more. Families camp at the edge of the fields with nowhere to plant, before anybody says a word.
2. After the main canal, the builders dig side ditches, one at a time, where the player chooses. Each opens a patch of land.
3. Green spreads from each ditch over several seasons: wet mud, grass, crops, palms, a few houses. Every town nearby gains.
4. Without farmers, or with mud in the ditch, the sand comes back from the outer edge.
5. Digging costs grain, new fields need farmers, and herders lose their grazing.

Proud farming towns: a few in each game, with no label. They keep their children while harvests are good and the grain tax is
fair (one choice a year). Squeezed, the young leave for the guilds, which fill up, and then fields go to sand. One headman comes to
say that his fields are empty: early if he likes the pharaoh, and too late if he doesn't.

To build first: the canal behind Edfu with three side ditches. Then the appetite, then the proud towns.

## From the trailer of Dynasty of the Sands

Its canal goes from cracked ground to a trench to grass to water, with an antelope beside it. Worth taking: the dry ground
before, plants of different heights, animals that come for the water. Theirs is a strip along the ditch, it appears in under
a second in the trailer, and nobody is seen digging.
