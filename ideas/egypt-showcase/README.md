# What Egypt could look like

**Thebes from this draft is now in the game** (`src/cities/`, `src/events/thebes.js`), after "put it all in" on 29 December 2026.
There it costs real goods, moves what people feel, shows the guilds you really have, and people come back years later. The other
eight cities are planned at the same detail, each with its own shape and one at a time (Memphis next). Battles are planned to
happen in these streets, and `src/cities/thebes-plan.js` holds the layout for them.

The rest was a draft to look at, and isn't part of the game. It came from a wish for a giant temple like Karnak, for wilder things in cities and
deserts, for things in different states, and for life. Nothing here is approved for the game yet.

The verdict on the look was yes: this is the level wanted, for the scale and density of the people and for the day and night
cycles. Walking through on foot is not wanted. A camera flight is, and so is a try at using the city itself as the menu, on
Thebes only.

Private copy to look at: https://claude.ai/artifact/A42dtrgLzr8tNMgtfGo9H4

## What is in it

| Place                                                  | States                                                   |
| ------------------------------------------------------ | -------------------------------------------------------- |
| Giant temple and its hall of 134 columns, after Karnak | in its glory, being built, just robbed, lost to the sand |
| City, streets, feast of Amun, harbour                  | any day, festival, after a raid, lost to the sand        |
| Temple under the cliffs, after Hatshepsut's            | in its glory, lost to the sand                           |
| Giants in the rock, after Abu Simbel                   | in its glory, being built, lost to the sand              |
| Desert fortress                                        | in its glory, attacked, lost to the sand                 |
| Moving a statue, granite quarry                        | at work                                                  |
| Painters' village, with a funeral on the road          | any day                                                  |
| Pyramids                                               | new, being built, stripped and worn                      |
| Oasis                                                  | any day                                                  |

**Season change** is a flight of 38 seconds for each season: the river, the crowded city, a night, a sunrise over the
fields and a sunset behind the pyramids. The fields are flooded, green or ripe. The page opens with it, and a tap skips it.

**Tap on Thebes** has no menu apart from the city. Signs mark what can be tapped, somebody comes out to talk, and the city
shows what was decided:

| Tap                                                  | Who talks                                                               | What you then see                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Granary, where the full bins are the count           | Granary scribe                                                          | a bin empties, and donkeys leave or people come for grain |
| Temple of Amun                                       | A priest                                                                | poles and painters on the tower, or people bringing gifts |
| Where people live                                    | A baker, the women at the well, a girl who draws, two men with a donkey | see below                                                 |
| The two guild quarters                               | The master of each guild                                                | see below                                                 |
| Harbour                                              | Harbour master                                                          | a boat leaves for Byblos                                  |
| The mayor, waiting with families whose street may go | The mayor                                                               | the families cheer, or go                                 |

### Where people live

Asked for: visit the homes and not only the guilds, taste the bread, talk to locals, stop a fight, inspire a child.

- Tasting the bread leads to a sack that gets lighter every month. You can have the measures checked, or bring a full sack.
- In the quarrel you ask both men and a neighbour, look at the donkey, and then judge. Who is right is drawn by chance each time
  the page opens, and a wrong judgement is held against you.
- The girl can be sent to a guild that stands in your Thebes, given the reed pen that you sign orders with, or told to stop drawing.
- The women at the well talk about what you decided about the grain, the sixty families and the guilds.
- "Let ten years go by" shows what became of it, after the earlier wish that a visit pays off years later.
- Real: grit from the grindstones was in the bread and wore teeth down. The people and what they say are made up.

### Guild quarters

Liked: the tappable Thebes. Not liked: a single street with one awning for each guild. Asked for instead: a whole quarter for
each guild, so that one player's Thebes looks different from another's because of what they chose to specialize in.

- Thebes has ground for two quarters, because a big city holds two guilds at most. Each is about 170 metres across, with
  18 workshops, about 80 homes, a gate and a yard for the guild's great work.
- Six of the fourteen guilds are drawn: artists, smiths, weavers, boatmen, winemakers and scribes.
- A quarter is empty, young, thriving or fading. Its master takes one order, and the great work is then finished.
- "Another pharaoh's Thebes" shows the same city with other guilds.
- The prices to start a guild are the game's. The orders, their costs and all the words are made up for the draft.
- In the real cities that have been dug up, workshops were often mixed in among the houses
  ([Amarna Project](https://www.amarnaproject.com/amarna-the-place/main-city/)). A quarter for each guild is the game's own idea.
- Proposed, not decided: Thebes and Memphis at this size with two quarters, and a small city such as Edfu at about a quarter
  of it with one. Only the city you visit is drawn.

Nothing in Thebes is saved or counted.

The hour can be changed everywhere, and the city can be made fuller or emptier.

## What we learned about density

- The main map draws all of Egypt at once, so each city is tiny. This draft draws one region at true size. The likeliest
  use is a place you visit, not the main map.
- At the starting setting there are about 10,200 houses and 11,900 people, or 14,200 people at the festival.
- That works because people are moved by the graphics card, have three levels of detail, and are drawn in batches. Houses
  are drawn in blocks of 170 metres with a simple form far away.
- It takes about 800 draw calls for the temple and city, with roughly 2.4 million triangles in view and more at the festival.
- **Not measured:** the speed on a real phone or graphics card. It was only opened in a browser with no graphics card. The
  page shows its pictures a second, and draws less when they fall below 27.

## What is real and what is a guess

- The hall's column count and heights, and light coming only from high windows, follow the
  [Karnak hypostyle hall project](https://www.memphis.edu/hypostyle/). The front gate is the second pylon, as it was around
  1070 BC, with rows of ram sphinxes ([Digital Karnak](https://digitalkarnak.ucsc.edu/)).
- The 172 men on four ropes, and the man pouring water, follow the painting in the tomb of Djehutihotep.
- The great temple grew over the old town, and houses were probably kept back from it
  ([UCLA Encyclopedia of Egyptology](https://escholarship.org/uc/item/1q346284)), so there is open ground around its walls. The
  granary and workshops on that ground are a guess.
- The pyramids stand far closer to the temple than they really do.
- The temple has two wall pictures, so the same scene doesn't stand side by side. They show the pharaoh with Amun, Isis, Hathor,
  Horus and Anubis, Seth killing a serpent, and incense for the boats of Amun, Mut and Khonsu. The winged Ma'at is only beside one
  doorway, at the end of the hall. Several scenes come from tombs or from other temples, and one is from about 500 BC, so this is
  the right kind of wall but not a copy of Karnak's.
- The city plan, the fortress, the oasis and how each place falls apart are guesses. Distances between places are far
  shorter than the real ones.
- The great temple of the giants and the cliff temple were older than 1070 BC, so "being built" shows an earlier time.

## Files

- `page/`: the page. `main.js` holds the list of places, the camera, the light and the buttons. `temple.js`, `city.js`,
  `desert.js` and `land.js` build the places, `life.js` the people, animals, smoke and lamps, and `lib.js` the shared tools. `flyover.js` is the season flight, and `thebes.js` the places and people to tap.
  `quarters.js` builds the guild quarters, and `guild-words.js` holds what their masters say. `homes.js` is the square between
  the houses, with its people and their words.
- `page/three.js` is not kept here. Run `npm ci`, then
  `cp ../../node_modules/three/build/three.module.min.js page/three.js` from this folder.
- `page/statues.json` comes from the game's own statues: `node export-statues.mjs`.
- `page/tex/` comes from museum pictures: `python3 make-textures.py <folder of originals> page/tex`. See [credits](credits.md).
- `run.cjs` plays with the page and reports errors. `shoot.cjs` takes pictures:
  `node shoot.cjs <folder> 1000x600 temple:new:10 hall:sand`. It also takes `film:<season>:<seconds>`
  and `visit:<place>:<answer number>`. `taps.cjs` taps every place in Thebes and gives every answer:
  `node taps.cjs 0` to `2` do the places, and `3` to `5` the quarters. `guild:<trade>:<young, thriving, thriving+ or fading>`
  takes a picture of a quarter. `node wander.cjs 45 1` gives thousands of answers at random and reports errors.
