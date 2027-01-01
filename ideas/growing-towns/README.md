# Towns that grow into cities

**Status:** Yousef said "go ahead and build it", and asked for every way together ("put them all in together", 2026-12-31).
In the game since 2026-12-31 ("put all new things in"), and still rough. The speeds, the names, the places, the slow mine's number
and every line of dialogue are Claude's picks.

![A soldiers' town, a mining city, a caravan stop and a border fort](four-towns.jpg)

## Decided by Yousef

- The pharaoh never builds a town. Towns grow by themselves out of what the pharaoh does: a guild kept at work, a mine, a road.
- Pointing at one says why it's there and what its people are good at. There is nothing else to manage.
- A town beside a city makes that city better. It doesn't become a city.
- A town that gets big enough needs a governor, for a reason that fits its kind: two people who quarrel, trade so good that
  somebody has to work out what is owed, soldiers who raided a neighbour. The pharaoh picks the one the people like, one of their
  own people, or somebody unpopular who wants what the pharaoh wants. After that the town can be opened. Leaving it be isn't a choice.
- A mine without a road should be painfully slow. Its town finishes the metal.
- The small town beside a barracks should look like soldiers live there.

## Their gods and temples

Yousef asked whether small towns build temples by themselves on the way to becoming a city, from their own religion (2026-12-31).
They do now, in every far town. The steps and the choices of god are Claude's picks.

![Hathor's temple in a mining town, and Amun's in a mining city](town-temples.jpg)

- Settlers bring the god of the city they come from: that of the crews who work at the mine or guard the border, or else the nearest
  city. The town keeps that god even if the old city turns to another.
- If that city had stopped loving its god (a following below 45), or the pharaoh has banned him, the town finds its own: Hathor at a
  mine, Horus at a border fort, Khnum on a canal and Anubis on a caravan road.
- A shrine goes up at 5 plots of houses, a hall with pillars before it at 9, with the god's figure beside it, and the gate at 13. So
  it's a whole temple by the time the town asks for a governor. It's laid row by row, and people pray in front of whatever stands.
- While a god is banned, nothing is built for him, and the town won't say whom it prays to.
- The temple outlasts the people, until the sand covers the town. A town beside a city has none, because it uses that city's.
- The priestess who can govern a mining town belongs to whichever god the town has.
- Open: the temple gives nothing yet, and which side of its god a town loves doesn't show.

## Water

Yousef (typed, 2026-12-31): "I guess a true city can really only develop if there's water access too?", then that villages could shut
down without it, "Or rather they just don't grow past a certain size", and "You may get a notification every once in a while that
they'd love to have easier access to food/wetland". In the game since 2026-12-31 ("Put in"). The numbers, the well and the words are Claude's picks.

![A canal on its way to a village, and the same place years later](canal-to-a-village.jpg)

![A village that digs for water, and the same place once it has a pool](village-gets-water.jpg)

- A canal town has water. A town at a mine, on a caravan road or at the border has none, so it stops at 6 plots. Nobody leaves.
  Towns in older games that are already larger stay as they are, and don't grow until they have water.
- Somebody comes to ask, at most every 9 seasons from one town and every 5 from all of them. The pharaoh can have people dig (10 grain,
  2 gold, 3 seasons), send food (4 grain), or tell them to manage. Next time they remember which it was.
- Once there's water the same person comes back and asks what the well should be called. A garden or a palm is planted every season,
  and the town grows again.
- Or a canal. Yousef (typed, 2026-12-31), when Claude had written that these places were too far out for one: "Or dig a canal!!!!!"
  It stands beside the well as a choice. It costs no gold, but grain every season, and the further the town is, the longer it takes. It
  brings fields along its whole length, a little more to every harvest, and the same people, raids and mud as any other canal.
- Where one can run is in `src/map/town-canal-lines.js`: to 12 of the 15 dry towns. Three branch off another canal, which has to be
  there first (Khaset, Inet and Dehenet). Djuka, Djeseret and Shesmet have mines and rock between them and the river, so they only
  get the well, and whoever asks says why.
- Pharaohs really had wells dug on the roads to the gold mines (see the Kubban stela in `src/text/sebayt.js`).
- Three mining towns (Djuka, Khaset and Iner) used to stand partly in the Red Sea, because `isDry` doesn't know about it. They have moved.

## Trees

Yousef (by voice, 2026-12-31) asked whether the places are fixed, because mines and trees ought to come up anywhere, and for "a town
that builds up around a vividly treed area, and then they make sure that they keep on planting more and more of those trees". Then why
anybody would build a road there: "it would take them a long time to go and get the wood and come back with the wood. So instead I built
a road there. Now it takes shorter. And then the village starts to process the wood there." In the game since 2026-12-31 ("Put in"). The places,
numbers, names and words are Claude's picks.

![A road on its way to a wood, the first families there, and the same place years later](tree-town.jpg)

- The places are still fixed, so that nothing stands in anything else. There are nine far woods (`src/map/far-woods.js`), and chance picks
  which of them come up, and when. They used to come up in the same order in every game.
- The master builder can lay a road to any wood that has come up. It takes a builders' guild, like every road.
- With a road, woodcutters go to that wood first and leave the old ones alone. In a far wood without one they bring in half as much,
  because the rest of the time goes on carrying. That slows down woods that a guild planted in a valley, too.
- After three seasons the first families settle at the end of the road. They need no well, because there's water where trees grow.
- They cut what the wood can spare, plant more than they cut, and saw the trunks there, which makes them worth up to 40% more. Ten trees
  became 38 in twenty years in a test. Nobody ever takes the last four.
- If the road is left to the sand, or the wood is gone, the town empties like any other.
- Open: whether towns should be able to start anywhere at all, and not only in places that were chosen.

## The ways

| Id              | Starts                                                      | Gives                                                                 | Can become a city                      |
| --------------- | ----------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------- |
| `helper:<city>` | A whole, thriving guild at the work it was taught           | That guild works up to a quarter better. Soldiers also train the army | No. It empties first, as a warning     |
| `canal:<id>`    | A canal that is at least half clear of sand                 | Grain at every harvest                                                | At Wadi Tumilat, Sais and in the Fayum |
| `mine:<place>`  | A mine with people in it and a road                         | Settlers dig all year, and the metal is worth up to 30% more          | Yes                                    |
| `wood:<valley>` | A far wood of at least five trees, with a road to it        | Sawn acacia every season, and a wood that grows                       | Yes                                    |
| `stop:<road>`   | A soldiers' road that is at least half clear of sand        | Gold every season. Grows faster with a merchants' guild               | Yes                                    |
| `fort:<road>`   | The border end of such a road, while crews guard the border | Holds an army up for a season, and wears it down                      | Yes                                    |

- **Growing:** after three seasons of use the first houses go up, and never two towns within two seasons. About one plot of houses a
  season. At 14 to 15 plots a far town stops until it has a governor.
- **Emptying:** a helper loses two plots a season, a far town one. Ruins stay for twenty years, and people come back to them faster.
  A governor keeps some people there after the reason has gone, and Hathor's priestess the most.
- **Governors:** the one people like grows the town faster and brings less. Your own person and the unpopular one bring more and grow it
  slower. Whoever was passed over comes to court 6 to 11 months later.
- **The mine without a road:** the first two hundred bring half of what they did. A crowd still brings as much as before for everybody
  above that, so a gold rush doesn't leave the pharaoh poorer than the food it costs.

## Names

Most are old names, given from memory and not checked in a source: Per-Atum, Mer-wer, Imau, Kher-aha, Zauty, Tjaru, Baki and Miam were
real places, not always exactly where the town stands here. The rest are made of Egyptian words, such as Per-nub, "house of gold".

## Open

- The canal at Karnak has no town of its own, because the only free ground there belongs to the town beside Thebes.
- A new city can't be walked into like Memphis. It has a window and a governor.
- Nobody has played a whole reign with these numbers yet.
- Generic stories that fit any new city, and more for each kind.

## In the code

`src/growing-towns/`: `ways.js` why one starts, `towns.js` how it grows and empties, `season.js` what it gives, `scenes.js` and
`governor-text.js` the stories, `text.js` the names and the line on the map, `store.js` what is saved, `gods.js` whom they pray to and when the temple grows, `water.js` the asking and the digging. Where they stand is in
`src/map/growing-town-spots.js`. `src/art/growing-town-models.js` and `growing-town-marks.js` draw them, `town-temple-models.js` has the temples,
`src/movement/growing-town-people.js` moves their people and `src/ui/growing-town-info.js` has the names and the window.
To see each kind: `node tools/art-review/film.mjs --stills <folder> growing-helper-7 growing-mine-west`.
