# Cargo boats and donkeys

![Feluccas, and cedar boats sailing south, rowing north and tied up at Memphis](cedar-boats-and-feluccas.jpg)

Before the new boats:

![A wreck, boats tied up at Memphis, and donkeys on the road](on-the-map.jpg)

## Asked for

- Things should take resources, now that there are more of them: linen, and cedar that you have to trade for.
- A boat takes about a month to carry goods from town to town. Without cedar for boats, goods still move, but by donkey, and
  that takes about a season.
- Feluccas instead of the orange sailboats, and cargo on big cedar wood boats.
- Something like papyrus can move by felucca, and the player shouldn't have to worry about that kind of transport.
- So a boat sinking is a real event that you have to deal with, and you can still do everything without one.

## What is built

- **Boats.** You begin with your father's one old cedar boat. She takes metal first, one load of up to 30 bars at a time.
- **Feluccas** carry the rest, and what doesn't fit goes by donkey. See below.
- **Donkeys** walk the river road for a season, so the city can only start work in the season after.
- **Building one** takes 20 beams of cedar, 20 bolts of linen and a season. The caravan fetches cedar from Byblos, for
  whatever you send. The weavers of Sais send linen for as long as they are at home.
- **Sinking.** The vizier brings the news. You decide about the cargo (divers, or not), the families, and the captain. The
  truth is fixed when she sinks: an unknown sandbank, an old boat nobody mended, or a captain who sailed after dark. A guarded
  captain lies about the last. His men, an oath and the divers can each tell you something, and none of it is certain.
- **Afterwards**, one to nine months later: what the divers found, the captain's wife, the brother of a drowned man, a captain
  who sails at night again, poles that mark the sandbanks, a man who mends nets, the widows. A captain who sails at night
  makes other boats likelier to sink until he's stopped, and the poles make it less likely.
- **The boats** are in `src/art/sailing-boats.js`. Feluccas are all the small boats on the river, and also carry the soldiers
  and what the donkeys bring to the landings. The big cedar boats are the pharaoh's, and the quarry's when it sends stone.
  Fishermen and ferries use reed boats. Going south the cedar boats sail with the north wind. Going north the sail is rolled up and the crew row.
- **On the map:** donkeys with their load, boats tied up at Memphis, the boatyard, the wreck, and the divers beside it.

## Feluccas and the headman of the river

![Feluccas tied up at Memphis](feluccas-at-memphis.jpg)

Asked for:

- Without cedar boats Egypt relies on feluccas. There can be enough of them for fishing and for carrying.
- Hiring the fishermen is a good idea, but not town by town. Gold can bring more feluccas.
- About five at a time, from 3 or 4 acacia, 2 papyrus and 1 linen.
- They sink with wear and tear unless they're maintained, and mending them is a decision. The headman tells you if he likes
  you, asks rudely if he's gruff, says nothing and lets you drown, or loves you and uses his own material, and then you should
  find out somehow.

Built, with every number at the top of `src/rules/feluccas.js` so that it's easy to change. None of these has been reviewed:

- There are 20. The fishermen need 10. Each of the others carries 3 bars, 3 logs, 60 rolls or 6 bolts a season, and one cedar
  boat carries as much as ten.
- 10 deben hires the fishermen's boats too, for one season. The people eat a little more grain. Season after season they mind.
- 20 deben given to the headman is three more feluccas, and he likes you a little better.
- They're sound for a year after mending (10 logs and 5 bolts for 20 feluccas, or 10 deben). After one more season they begin to
  sink, one at a time and more each season, with what's on board, and people drown.
- One headman speaks for the whole river. What he thinks of the pharaoh is a hidden number that follows what the people think,
  what you decide, and what you say to him. Gruff or kind is his nature, and says nothing about that number.
- If he keeps quiet, there's a clue first: a child who saw a boy with a bucket, or wet papyrus. The feluccas also lie lower in
  the water on the map, and the wall stops saying that they were mended this year. Nothing says it outright.
- If you have him beaten for his tone, he stops telling you, until you say that you were wrong.
- After a drowning he can say why he kept quiet, and you can listen to him, replace him or punish him.
- Months later: a fish from a crew who'd been sitting on a rotten plank, his daughter, the headman you replaced, his new roof.

`node tools/feluccas-over-time.mjs 100` plays reigns with papyrus, linen, acacia and gold all being made:

| 300 reigns                | Feluccas, on average | By cedar boat | By felucca | By donkey | Drownings heard of in a reign |
| ------------------------- | -------------------- | ------------- | ---------- | --------- | ----------------------------- |
| Mends when asked          | 22                   | 13%           | 65%        | 22%       | none                          |
| Never mends               | 16                   | 13%           | 40%        | 47%       | 2.8                           |
| Mends, and builds as well | 30                   | 13%           | 77%        | 11%       | none                          |

The headman asks about 3.4 times in a reign, because the boats need it every year. He mends them himself in about one reign in
nine, since his love is hard to win. He only falls silent with a pharaoh who refuses him or is disliked.

## Loading a boat (in the game, decided 2026-12-29)

The puzzle of fitting goods into the hold is dropped. The player has fun deciding what goes where, not packing.

- Decided: the boats always load themselves, and feluccas are never asked about. Whoever wants to can step in at the quay until
  she leaves, and swap goods between boats or take something off to make room. Somebody comes only when it's really important,
  and whether they do depends on what they think of the pharaoh.
- On the map: the boat sails to where the goods are waiting and ties up. People carry each bar, bale or bundle on board on
  their heads, and a scribe counts. Taking something off makes them carry it back. She leaves when the first month is over, so
  loading takes no extra time. A worn boat lies lower in the water, and nobody says so.
- At the quay: tap a boat that's being loaded, or the button with the boats at court. Every boat shows her age, what is on her
  and how much room is left. Tap something, then where it should go. The harbour master says when she's full.
- What is taken off goes by felucca, and by donkey if they have no room.
- The harbour master (`src/rules/harbour-master.js`) is one person, kind or gruff by nature. They come only when at least 10
  deben of gold is about to leave on a boat that hasn't been mended for four years, and only if they like the pharaoh. You can
  mend her first, send half of the gold another way, or let her go.
- One boat can carry several things. By itself she only takes something along if it would have to walk otherwise and lies on
  her way. Everything on board is lost with her, and the news names all of it.
- Claude's choice, not reviewed: every number, the words, and the signs on the seals (`src/art/goods-signs.js`), which nobody who
  reads the script has checked.
- Code: `src/rules/loading.js`, which knows nothing about how it's drawn, `src/movement/quayside.js`, `src/ui/quay-view.js`,
  `src/events/harbour.js`.

### The packing trial, dropped

![The cedar boat beside the quay, half loaded](loading-at-the-quay.jpg)

[packing](packing/) is a trial that isn't connected to the game. `node ideas/cargo-boats/packing/build.mjs out.html` builds it
into one page. `rules.js` holds how things fit, `models.js` and `textures.js` the goods, the boat and the quay, `scene.js` the
light and the camera, and `main.js` the loading and the voyage. The water, the people and the palms are the game's own.

- The verdict on the first version was that the way it works feels fine and that it looked hideous. It was a flat drawing with
  a grid. So the loading is the same now, but it happens at the quay itself, and the goods lie on the paving until they go on
  board. The verdict on the new look: much better, but the divers had to be shown.
- The goods follow the tribute painted in Rekhmire's tomb at Thebes: copper in slabs with four corners to hold them by, and
  gold in rings, heaped in baskets. The stone has a mason's mark in red. The mast is down while she's loaded.

- Asked for: goods have to fit on the boat, a bigger boat holds more, and running out of room is a reason to build another.
  She packs herself, and the player is asked only when something has to stay behind.
- Asked for: linen and papyrus are ruined in a sinking. Gold and stone can be brought up, at a loss and with danger to divers.
- Agreed: a square stands for weight, so stone is big, copper is middling, and gold and linen are small until there's a lot.
- Asked for: goods by donkey have no puzzle, and only take long.
- Dropped: a boat that tips over when the stone is all on one side.
- Made up for the trial: the sizes, a boat with 30 squares and a bigger one with 50, stone waiting on the quay because donkeys
  can't take it, and one more thing brought up on every dive, with more danger each time.

![Divers and a reed raft at the wreck](divers-at-the-wreck.jpg)

- The divers are in `divers.js`: a reed raft comes out, two men swim down and tie a rope around one thing, and two others haul
  it onto the raft. If one drowns, he sinks out of sight and a new man comes with the raft next time.
  Opening the built page with `?hold` stops the clock, and `trial.run(seconds)` moves it on, for taking pictures.

### Boats come in bow first (asked for 2026-12-31)

Yousef saw boats slide sideways when they docked, "all boats that dock". Every boat now turns in to the bank and leaves it the way
her bow points: `src/movement/landing.js` has the one bend that they all use, and a boat that steers in the river turns her bow
first and then goes that way (`sail` in `src/movement/river-traffic.js`). The stone boat goes round in half a circle before she
rows home, instead of turning on the spot. `tools/river-check` finds any boat that goes sideways.

### How much stone a boat carries (in the game since 2026-12-30)

- In the trial the 3 blocks of stone were only made up. The boat has room for 4, and the bigger one for 6.
- Real: ostraca from the time of Ramesses II list ten boats that brought 64 blocks of sandstone from Gebel el-Silsila in one
  day, five to seven on each, about 15 to 20 tons a boat
  ([Digital Karnak](https://digitalkarnak.ucsc.edu/wp-content/uploads/2020/11/Construction.pdf)). Another reading of them is 12
  to 20 tons, on boats about 9 to 13 m long and 3 to 4 m wide.
- Before this, stone was counted in hundreds of blocks and arrived from the quarry by itself. A temple took 1,900 blocks, which
  is our own guess.
- Turned down: one big block in the hold standing for 100, and after that four big blocks a trip.
- Decided (2026-12-29): "pallets of like little stones". The real model is the talatat of Akhenaten's builders,
  all of one size, [about 27 by 27 by 54 cm](https://en.wikipedia.org/wiki/Talatat) or
  [52 by 25 by 22 cm](https://www.penn.museum/sites/expedition/the-akhenaten-temple-project-and-karnak-excavations). In sandstone
  that's about 60 kg by our own sum, so one strong man can lift one. A pharaoh of 1070 BC no longer built this way.
- Now: 36 small blocks a trip, in the two stacks of 18 you can count on her deck (`src/art/small-blocks.js`), and 11 trips a
  season (a guess, and the number that sets the pace). 1 stone is 100 blocks again, and a temple takes 1,900. That's about two
  tons a trip, far below what a real boat could take. Obelisks and statues still travel whole.
- Changed (2026-12-31, in the game): 15 trips in the flood and 7 in each of the other seasons, instead of 11 all year. Why, and what
  it does: [Guilds that work together](../guilds/README.md#guilds-that-work-together).
- Feluccas take no building stone. No source was found for what a felucca could carry, so this is a choice for the game.
- The rules are in `src/rules/stone-boats.js`. `TRIPS`, at the top, sets the pace. What is cut waits at Aswan (`atQuarry`)
  until a boat has room. Metal goes first, and she fetches stone in the months that are left. Without a boat it all waits.
- Fetching stone is half as dangerous as another journey, because she's empty on the way back. Only one trip's blocks go
  down with her, and divers can bring up some of them. What hurts is having no boat until there's cedar for another.
- Not in the game yet: the bigger boat.

`node tools/stone-over-time.mjs` played 150 reigns in each way, with two crews building and one cutting:

| One boat                     | Seasons for a temple (middle, slowest tenth) | Boats lost in a reign |
| ---------------------------- | -------------------------------------------- | --------------------- |
| With 10 trips of 40 blocks   | 3, 4                                         | 0.8                   |
| Also carrying copper         | 4, 5                                         | 0.5                   |
| Never replaced once she sank | 4, 6                                         | 0.7                   |
| With 8 trips                 | 4, 4                                         | 0.8                   |
| With 6 trips                 | 4, 5                                         | 0.8                   |

- That's quicker than the five that were worked out, because stone also comes from tax and gifts, a game begins with
  some, and good masons waste less.
- A second boat only helps when there's metal to carry or more than one crew cutting. Otherwise the builders are the limit.
- Fetching stone at full danger lost a boat more than once in most reigns, so it was halved.

### A boat goes down (in the game, asked for 2026-12-29)

- Asked for: a more dramatic wreck that suits the newer look of people, boats and river. When the news comes, the view goes
  to where she was. She runs onto a sandbank, leans over and breaks in two, the mast falls, and the crew jump and swim for the
  bank. As many of them drown as the vizier then says. It takes 17 seconds, and a tap goes on to the news.
- What slides off her deck is what she carried, drawn as it was packed (`CARGO` in `metal-boats.js`). Linen, papyrus and wood
  float off, and gold, copper and stone go down. Divers then work beside the same wreck.
- Code: `src/movement/boat-sinks.js`, `src/art/wreck-models.js`, `watchHerSink` in `src/ui/land-news.js`.

## Claude's choice, not reviewed

- A loaded boat has about 2 chances in 100 of sinking each month, more in the flood and more as it ages. After one has sunk,
  none can for six seasons.
- Nobody plans a route. Boats go first, and donkeys take the rest.
- Raw gold for the palace, grain and wine still arrive by themselves. So does stone from the old temple, which is close by.

## What the test games showed

`node tools/boats-over-time.mjs` plays 300 reigns in each way.

- A boat is lost in about half of all reigns, and almost never two.
- These games were played before the feluccas, with two boats at the start and light goods moving by themselves.
- With donkeys only, the army had weapons for about 160 men on average, and 230 with boats. Only the longer journey does
  that. Donkeys once had a limit of 3 (30 bars) for a load, and it never applied: in 6,172 loads none was over 2. The limit
  is gone, since donkeys should only take longer, and the numbers stayed exactly the same.
- So today's loads are tiny, and a boat would never be full. Choosing what to leave behind needs heavier goods, such as stone
  for buildings, before it means anything in the game.
- Replacing a lost boat made little difference within the same reign. It matters for the next pharaoh, and when more goods
  have to travel.

## Real, and made up

See the page “Boats, donkeys and wood” in `src/text/sebayt.js`. The main thing: ordinary cargo boats were built from Egyptian
acacia, so needing cedar is a rule of the game and not history. The felucca's slanted sail is also too early: the first signs
of it anywhere are from about the 2nd century AD ([Lateen](https://en.wikipedia.org/wiki/Lateen)). They were asked for,
and the Sebayt says so. The cedar boats have the wide square sail of the time.
