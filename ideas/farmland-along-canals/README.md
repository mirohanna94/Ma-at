# Farmland along the canals, and towns that are proud of farming

**Asked for on 31 December 2026. The joins with the river and the fields along every canal are in the game since
then ("put all new things in"), and still rough. Side ditches are drawn, but nobody can order one yet. The rest is a plan.**

## Built to look at: the canal behind Edfu

Yousef approved this piece on 31 December 2026, and then said how: "Don't ape their style completely / Just up our fidelity".
It's made for a laptop screen first. A lighter version for phones comes later.

- `src/map/ditch-lines.js`: where the three ditches run, and the level ground beside them.
- `src/canals/side-ditches.js`: a season of digging, spreading and drying. **Nothing calls it yet**, and nobody can order a ditch.
  A canal has ditches only if it is given `ditches: [{ done, green }]`, as the film does (`tools/art-review/ditches.js`).
- `src/art/side-ditches.js`: the trench, its banks, the last earth at the mouth, and the water.
- `src/art/green-land.js`: the living land. Every small piece has its own growth, which only changes slowly. It also replaces the
  flat green that Edfu's canal had, with or without ditches.
- `src/movement/ditch-crew.js`: the same people dig, open the mouth, watch the water come and then farm. Two children race
  the water, and ibises fly over to the new mud.

Yousef, after the clip: "The way canals meet the river doesn't look great". So every canal, and the arms of the Nile too, now has
a mouth: the banks curve out into the river's own, and the two waters run into each other (`src/map/mouth-lines.js`,
`src/art/river-mouths.js`). Film: `node tools/art-review/film.mjs --stills <folder> canal-mouths`. Field
workers opposite Memphis and near Abydos stood in the water once a canal was dug. Now they work beside it.

Yousef then saw "a clear demarcation in water rather than flow from one area into another". So a canal now starts with the
river's own colour and depth and gets shallower over some distance, its waves turn in from the river and run along it, and no
foam crosses where two arms part (`currentAt` in `src/map/mouth-lines.js`, `runs` in `src/art/water-look.js`). Not ruled on.
Film: `canal-flow`.

Left if it's liked: ordering a ditch, the season's step, trees in the way, how a shaduf is put up, houses built as the green
grows, and what it brings in grain. Film: `node tools/art-review/film.mjs <folder> side-ditches`.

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

## The green along every canal

Yousef, on the picture of the canal at Karnak: "The canals look better. But the growth around the canal looks really cheap."
That was the old flat green. Now every canal has the small fields, crops and soft edges made for Edfu
(`src/art/green-land.js`), with reeds and papyrus at the water, palms in groups, and the sycamore figs and dom palms of Memphis
(`src/art/leafy.js`, drawn after tomb gardens). Not
ruled on. The strip of grass along the whole river has a mottled look and a ragged edge now (`src/art/fields.js`), and yards and
camps have bare ground round them. Still rough: the mud at the mouth is lighter than further on. A town that grows over the fields takes them.
With every canal dug, every town grown and every city large (`tools/art-review/together.js`) there is about 1.6 times as much to draw
as before; nobody has tried it on a real laptop.

Yousef on that picture: "Very much Right direction and it should happen gradually. With labour." So nothing turns green by
itself any more, apart from the grass and reeds at the water. Families make one small field after another, from the water
outward: they turn the earth, carry water to it, sow it, and only then does it come up (`src/canals/making-fields.js`,
`src/movement/field-makers.js`). All the fields of a canal take twelve seasons, Claude's pick. `fields` on a canal is how far
they are, and a canal in an older game has them all. The road along the river has a path through the fields and a bridge
over each canal. The extra harvest comes in with
the fields (`madeOf`), and so does the green round the cities on the canal. That was picked without Yousef, who can change it. Film:
`canal-fields`.

## Sending people to open fields, and more workers (in the game, 2027-01-01)

Yousef (spoken): "if you're in a jam and you want to boom your Egypt with food, I think we should give you the options to do
that." On workers: "giving people maximum of 100 new workers a year feels not like a lot." On people retiring: "I like the warning
that people are going to retire, especially if it's timed", and "a generation after a boom, which you also caused".

All numbers below are Claude's picks:

- **Open fields by the … canal** is one job on the scroll of the land. It's there only while a canal has land without fields
  (`src/canals/opening-fields.js`). Alone, the families need twelve seasons. With one group it's about five, with two three, with
  three two. A group eats 3 grain a season there, is missed from its own fields, and goes home when everything is sown.
- **More workers.** A good year brings 100 to 300 people and not just 100. Families also settle on finished fields, up to 300 a
  year. Without canals there's still room for 2,000, and each canal adds about 300 to 500 (`src/canals/settlers.js`). They have
  new fields to work in, so the harvest grows with them, and they eat from the day they come. The groups with seals come from
  the cities, not from this number, so a city whose canal has all its fields sends one more group.
- **A generation later.** If 300 or more came in one year, two in three of them stop together 18 seasons later, about one reign
  (`src/rules/generations.js`). A headman comes to court a year before, says which year they came in, and you can ask for one
  more year. The sheet of the workers counts the seasons until then.

Nobody has played this through a long game, so how fast Egypt grows now is a guess. Picture: `crews-in-fields`.
