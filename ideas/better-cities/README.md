# Better cities

The nine cities were a few plain boxes inside a wall. Now each is a packed town with a temple, and the rich ones look rich.

![Before and after](before-and-after.jpg)

![All nine cities](all-nine-cities.jpg)

**Asked for by Yousef:** "The city itself too, it looks super rudimentary", then "Same for all cities. With some variance
based on how rich a city should be."

**What the houses follow:** two town houses painted in tombs, copied by the Metropolitan Museum's artists: a red-framed
door, latticed windows in blue and red set high up, and three-cornered hoods on the roof that catch the wind. Town houses
were narrow and tall, with a lot of life on the roof, so roofs have shades, jars, drying mats and stair heads.

**What the temples follow:** two sloping towers with the pharaoh striking his enemies, a court with columns, a high hall
and a low holy room, all in one line. Abydos has no towers, because the temple of Seti there has terraces and pillars.

## How rich each city is

The order is Claude's judgement for about 1070 BC, from what the cities were known for. No list of their wealth survives
that covers all nine.

| Wealth | City          | Why                                               | What only it has                                   |
| ------ | ------------- | ------------------------------------------------- | -------------------------------------------------- |
| 5      | Thebes        | Amun's estate was the richest in Egypt            | Obelisks, four masts, rams along the way, gold     |
| 4      | Memphis       | The old capital and its workshops                 | White walls with niches, two seated pharaohs       |
| 3      | Bubastis      | Farmland, wine and a famous festival              | Water and trees round the temple, two cats         |
| 3      | Hermopolis    | Thoth's temple and its scribes                    | Two great baboons, a pen case set on end           |
| 3      | Herakleopolis | It guards the river, and grew powerful soon after | The thickest walls, with extra towers              |
| 2      | Abydos        | Holy, but it lived off pilgrims                   | A white terraced temple, the backbone of Osiris    |
| 2      | Sais          | A weaving town, not yet the capital it became     | Dyed cloth on the roofs, vats, the arrows of Neith |
| 2      | Edfu          | A country temple and its soldiers                 | Shields on the wall, two falcons                   |
| 1      | Elephantine   | A small island town at the border                 | Red rocks, steps down to measure the flood         |

Wealth sets how high the walls, gate, houses and temple are, how many houses are limewashed, and how much paint and gold
there is. It doesn't change during a game. The houses outside the walls already grow and shrink with the city.

## What each city is known for

**Asked for by Yousef:** "maybe specialist cities can reflect that in their city design?" The trades are the ones that each
city's children already learn during a stay (`src/text/lessons.js`).

| City          | Trade                    | Its quarter                                              | On the roofs    |
| ------------- | ------------------------ | -------------------------------------------------------- | --------------- |
| Bubastis      | Wine                     | Rows of vines, a treading vat, jars                      | Vines on frames |
| Memphis       | Masons                   | A gate half built, with its scaffold and ramp            |                 |
| Herakleopolis | Canals                   | A canal through the town, a bridge, buckets on poles     |                 |
| Hermopolis    | Papyrus and scribes      | A papyrus pool, a scribes' hall with scrolls             | Papyrus sheets  |
| Thebes        | Tomb painters            | A painted practice wall, pots of colour, a gilded shrine |                 |
| Sais          | Weavers                  | Looms, dye vats, long cloths                             | Dyed cloth      |
| Abydos        | Name stones for the dead | Rows of name stones and small white chapels              |                 |
| Edfu          | Copper                   | Furnaces, ingots, spears                                 | Copper ingots   |
| Elephantine   | Granite                  | A quarry with an obelisk still lying in it               |                 |

If a city can learn another trade one day, its quarter could change with it. That is not built.

**Waiting for a verdict.**

Code: `src/art/city-parts.js` has walls, houses and columns. `src/art/city-buildings.js` puts each city together, and
`CITY_LOOKS` in it holds the wealth. `src/art/city-trades.js` has the trades. Each city is one mesh.
