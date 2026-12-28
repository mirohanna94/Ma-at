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

## What cities build by themselves

**Asked for by Yousef on 2026-12-28:** more statues "as additional flavor for other parts of cities", models for
"libraries, lighthouses, schools, granaries, masonries, barracks, archery ranges", and "they build statues on their own in
cities sometimes, extend their borders". In the game since 2026-12-28.

![Hermopolis, Bubastis and Herakleopolis after about thirteen years](cities-grown.jpg)

![The new models](new-models.jpg)

- A city with houses outside its walls and people who are content puts up something of its own about every five seasons. Which
  thing comes next depends on the city and on what happened: a hungry year makes people want a granary, a well-trained army or
  an enemy who took the city makes them want a barracks. Hermopolis wants books, Edfu soldiers, Memphis masons.
- The House of Life, where books were kept, comes after a school, and the archery range after a barracks.
- Statues stand beside the gate. A city that loves the pharaoh puts one up of them without being asked. If it comes to
  hate them, it pulls the statue down and leaves it lying there. It leaves earlier pharaohs in peace.
- At fifteen houses a city starts a second, wider wall, two pieces a season. Houses that are in the way move further out. Memphis
  has the river and the pyramids on both sides and no room for one.
- An unhappy, rioting or captured city builds nothing. None of this changes the numbers of the game.

`node tools/cities-over-time.mjs 30 45` plays 30 games with random answers. After five seasons a city has one thing of its own,
after fifteen about three, after thirty about six or seven, and the second wall is finished after five to eight years. Statues of
the pharaoh are rare there, about one a game, because random answers seldom make a city love anybody.

| Model                          | After                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Granary                        | The long stores with rounded roofs behind the temple of Ramesses II in Thebes                           |
| Archery range                  | Copper slabs shaped like a stretched hide, the target in carvings of Amenhotep II                       |
| House of Life                  | The real name for the place where temple books were copied. How it looks here is a guess                |
| Fire tower                     | **A stretch.** The first lighthouse we know of, at Alexandria, is about 800 years younger than the game |
| School, barracks, masons' yard | Everyday mud-brick buildings. Nothing in particular                                                     |

Statues, all measured from photographs that the Metropolitan Museum marks public domain:

| Statue              | Real one                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| Pharaoh on a throne | [Seated Statue of Hatshepsut](https://www.metmuseum.org/art/collection/search/544450), limestone, 29.3.2 |
| Sphinx              | [Sphinx of Hatshepsut](https://www.metmuseum.org/art/collection/search/544442), granite, 31.3.166        |
| Sakhmet             | [Statue of the Goddess Sakhmet](https://www.metmuseum.org/art/collection/search/544484), 15.8.2          |
| Scribe              | [Haremhab as a Scribe of the King](https://www.metmuseum.org/art/collection/search/544692), 23.10.1      |
| Kneeling pharaoh    | [Large Kneeling Statue of Hatshepsut](https://www.metmuseum.org/art/collection/search/544449), 29.3.1    |

Code: `src/rules/city-growth.js` decides, `src/map/city-lots.js` has the ground, `src/art/city-works.js` and
`src/art/town-statues.js` the models, `src/text/city-growth.js` the words. `tools/statues/town_statues.py` makes the statues.

## A city that hates you stops work

**Asked for by Yousef on 2026-12-28:** in a city that hated the pharaoh, people were "just kind of standing in the doorway", and
it wasn't clear what that meant. In the game since 2026-12-28.

![Edfu has stopped work](stopped-work.jpg)

- People sit down in the road in front of the gate with folded arms, behind a heap of tools and empty baskets, and somebody
  speaks to them. When the royal barge goes by they turn their backs on it.
- Others throw mud at the fallen statue of the pharaoh. Where there was no statue, they pull down the poles from beside the gate.
- One family after another leaves along the river with everything it owns on a donkey. The city sends no donkeys to your boats.
- The map says so in words when it starts and when it ends, and so does the note that opens when you tap the city's name.
- The idea is old: in year 29 of Ramesses III, the men who cut the royal tombs weren't given their grain, stopped work and sat
  down at the temples ([the strikes at Deir el-Medina](https://en.wikipedia.org/wiki/Deir_el-Medina_strikes)). The mud, the poles
  and the heap of tools are our own.
- The road along the river now bends round the cities, because travellers used to walk through walls and buildings.
- None of this changes the numbers of the game. A city in open revolt still has its own crowd, with smoke.

Code: `src/movement/angry-city.js`, `src/art/angry-city-models.js`, `refusesToWork` in `src/rules/cities.js`.

## More serious models

Yousef asked on 2026-12-28 for the models to look more serious. What made them look like toys: big slabs of bright blue
and orange, perfectly flat colour, ruler-straight blocks, mint-green palms, and a sailing boat that looked like a modern
yacht. The Meketre models in New York (Met 20.3.11 and 20.3.9, both public domain) show the opposite: one or two earth
colours, uneven plaster, and paint only on doors and people.

![Before and now](before-and-now.jpg)

- **Worn surfaces:** `src/art/worn.js` gives everything mottled plaster, runs down the walls, faint rows of brick, flaked
  blue paint, slightly crooked walls, and shadow in the corners. New buildings go through `aged()` and use `builtMaterial`.
- **Calmer colours:** `src/art/palette.js`. Roofs are mud, and colour is only on edges and columns. Awnings are reed mats.
- **New models:** date palms (`palm-model.js`), wooden Nile boats after the ones from Meketre's tomb and papyrus boats
  (replaced since by the feluccas, cedar boats and reed boats in `sailing-boats.js`), cattle, goats, donkeys, horses and dogs (`animal-models.js`), and layered rock (`rock-model.js`).
- **Cost:** the game draws about a fifth more triangles, and opened about a second later on a slow computer without a
  graphics card. It hasn't been tried on a real phone.

## The rest

The cities, their wealth and their trades are in the game. No verdict on the ranking yet.

Code: `src/art/city-parts.js` has walls, houses and columns. `src/art/city-buildings.js` puts each city together, and
`CITY_LOOKS` in it holds the wealth. `src/art/city-trades.js` has the trades. Each city is one mesh.
