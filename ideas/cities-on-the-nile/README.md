# Big cities on the banks of the Nile

Asked for on 2026-12-29: a city shouldn't look like one thing on the map and another once it opens, and there shouldn't be a
black screen in between. **The growing cities are in the game since 29 December 2026, after Yousef's "Put it in".** These drawings came first.

1. `1-all-nine-on-the-nile.jpg`: all nine cities on a shortened, wider Nile, at the size they'd be next to Thebes.
2. `2-one-way-down-into-thebes.jpg`: the view sinks from the map into the same city. The last picture is from the game.
3. `3-how-different-they-are.jpg`: six cities at one scale, each with its own shape.
4. `4-big-thebes-in-our-style.jpg`: Thebes on the real map in the map's own art style, today and big, then closer.
5. `5-endless-thebes-in-our-style.jpg`: the same style with about 10,000 houses, after "Looks great - why are we having to lose the
   endless feeling?" and "It can be a big map! It can be a big game!!!!!" Waiting for a verdict. The map gets longer to make room (about
   twice, a guess); in the picture the neighbouring cities are hidden. `mock-up-endless.js` draws it.

## The proposal with picture 4

Picture 4. Thebes is about 23 map units wide with 500 houses from the game's own parts, and it's the same city from the boat and
in the streets. People are about a third of today's size. The Thebes that can be visited now would be redone this way.
`mock-up-in-our-style.js` draws it; it was made on the branch with the wider Nile.

## Another idea from the same talk

A strong city pulls on the towns round it: young people leave a farming town for its guild or its army. The pharaoh can forbid
it, which pleases the older farmers, and displeases the young and the army. Not built.

## The first proposal

- One Thebes at every height, drawn simply from far away and in full close by, and loaded while the boat is on its way.
- The map is laid out again, because the cities take land that farms and new towns use now. Two or three cities fit in a view.
- People are tiny from high up. At today's size they'd be as tall as the temples, and a Thebes to match them would be 600 to
  800 map units wide, when all of Egypt is about 170.
- Thebes alone first, in a separate copy, tried on a phone before the other eight.

The shapes are rough guesses from what is known of each place, not researched plans. `mock-up.js` is the page that draws them: bundle
it with esbuild, open it with the pictures from `public/`, call `start(canvas, "/thebes/")`, and then `shot(...)`.

## Thebes that grows, on the real map

Built, and in the game now. Yousef's verdict on the drawings: 10,000 houses is too big
for every city, "maybe like one city ever gets that big", the Nile should be longer and "especially wider", and a city should
build up to its size.

- `src/map/great-city.js` is the plan. Every plot, street and square is fixed, with the size at which it is built, so nothing moves.
- `src/art/great-city.js` and `great-temple.js` draw it. Far houses are plain shapes, and near ones have doors and jars.
- `src/movement/city-people.js` is the crowd, and `src/rules/great-cities.js` is how fast it grows: about 28 good years from a
  small town (150 houses) to a great city (1,800). The numbers are guesses.
- `src/ui/city-view.js` brings the camera down into the same city for a stay, with no dark screen. `src/cities/`, the older
  Thebes with 10,000 houses, is still built but no longer opened.
- The fields of Thebes that the crews work are now on the west bank, across from the city.

Not done yet: what a stay changes (bread, the fight, painters, guild districts) can't be seen in the new city, battles there still
use the old plan, and the other eight cities are as they were. Not tried on a real phone.

## All nine cities that grow

Asked for on 2026-12-29: "I'd like to see what that looks like", a map where all the cities have grown the way Thebes does. A first
look, in the game too.

- `src/map/city-plan.js` makes a plan, `great-city.js` is the one for Thebes and `growing-cities.js` has the other eight and all
  that asks about any of them. Each stops at the river's arms, other towns, building sites, roads and its neighbours.
- At their biggest: Thebes about 1,800 houses, Memphis 310, Hermopolis and Bubastis 270, Herakleopolis 260, Edfu 200, Sais 190,
  Abydos and Elephantine 135. Claude's picks. Memphis is hemmed in by the palace, Giza and the old temple that is quarried.
- Hermopolis is square inside a brick wall, Abydos has its temple in steps, and each has its own stone, god and house colours.
- Not done: visits, raids and riots in the other eight still use their old places, a new wall of a city's own isn't drawn, and a
  city that has moved to a new site or died looks as it did before. Whether another city could become the great one is open.

## People in the streets, and a country that fits its cities

Asked for on 2026-12-29: people "walking through the little cities that we're making", and "this is obviously going to affect the
way that everything else looks, like the farmland and the way that the smaller towns look out in the desert, even the
unclickable ones". In the game.

- `src/map/city-ways.js` works out where people can walk, against everything that will ever stand in a city, and
  `src/movement/city-people.js` sends them from their doors to the market, the temple, the river and home. 80 to 190 people in a
  small city, about 1,000 in Thebes. `tests/growing-cities.test.js` checks that no way goes through a wall. People who belong to
  something else and pass through a city are not drawn while they would be inside a house.
- People outside the cities used to be five to seven times as big as those inside. `src/art/small-scenes.js` draws whole scenes
  (a farm, a yard, a camp, a harvest) smaller around their own middle, and several of them where there was one. Saved games know
  farms, houses and fields by number, and those haven't changed.
- A farm is now a hamlet of up to four houses, and a small town has four times as many houses. Their temples stay big, so that
  they can be told apart from high up.
- Still at the old size: crews at the quarry, mine and building sites, the royal barge, the pharaoh's cedar boats and acacias.
- The stones for the dead are now placed outside the ground that a city can grow over.

## Three ways to break down

Asked for on 2026-12-29: "will we have them raising and breaking down? From the outside in?", and for a revolt "a totally
different look", where "the fires begin from the cities. Spread out." In the game.

- A raid burns in from the side the enemy came from: Kush from the south, the coast from the north, Libya from the desert. 60% of
  the houses burn when a city falls, and a city wall comes down on that side.
- A revolt begins beside the temple, around the granary and the leader's house, and spreads outwards. 12% burns in the first
  season, 7% more in each that nobody calms, and never more than 45%. A city wall stays whole.
- Hunger burns nothing. The families at the edge leave first, their roofs fall and the sand comes in, and after some years
  the sand has covered them. This follows how the city grows and shrinks already.
- However small the town, the fires stay inside it, and each starts, grows and dies in one place. At first they jumped, because
  new houses were chosen while the fire spread.
- The temple stands through all three. Building begins again from the middle out once the city is free and calm, and takes about
  four years. The walls stay black for about three more.
- `src/rules/city-harm.js` has the rules and the numbers, which are guesses, `src/map/city-harm.js` which house goes when,
  `src/art/city-harm.js` and `city-ruins.js` draw it. Raiders who are beaten off burn nothing yet.
- To settle when the live raids (PR 59) come in: that branch has its own flames and smoke for a city that falls, which a growing
  city doesn't need, and its fighters have to find their way around these ruins.

## Built, not popping up (2026-12-29)

Yousef: "the way things pop out of the ground, im not crazy about that - like verything should be bbuilt, it should feel tactile".
In the game.

- A season's houses are built all through its four months (`src/art/city-pace.js`). One house takes about two seasons.
- Walls go up a row at a time (`src/art/being-built.js`, from the guilds branch). A mason and two carriers lay each brick by hand,
  from a heap that goes down (`src/movement/builders-at-work.js`, for every building in the game). They come out of a house next
  door and go home when it's done. `src/movement/city-builders.js` picks the houses near the middle of the view.
- A bigger temple goes up around the old one in about four seasons, and the old one is taken down inside it. Blocks go up on a rope.
  Nobody prays there meanwhile. Houses in its way are taken down row by row, and so are houses that fall in after a raid.
- Trees in the way of a canal are felled, dragged off and chopped up (`src/movement/tree-felling.js`, from the guilds branch).
- Not done: nobody is seen at the city wall, the markets or the small temples while they go up. Houses that are rebuilt after a
  raid have no builders yet. (They have since the next change.)

## Houses that really break (2026-12-29)

Yousef, about the statue that is pulled down: "should be able to break randomly in different ways", then "take a snapshot of the
physics result and put that as flat geometry", and "apply same trick to other things". In a copy, not live, waits for a verdict.

- Each of the 32 kinds of house is broken for real in two ways (`src/art/break-once.js`, from the statues' branch, with `collapses`
  added for houses). `src/art/fallen-houses.js` keeps where the pieces were, so a whole quarter can fall in at once.
- A burned house falls in with a cloud of dust, and its heap stays until people come. They carry it off piece by piece, and
  builders put the house up again row by row, in about two seasons. The streets between the heaps stay open.
- Houses that people leave in hungry years don't fall in like this. Their roofs go and the sand comes in, as before.

## People carry the torches (2026-12-29)

Asked for after the breaking houses were shown: "surely that'll be done by actual people throwing torches and stuff, right?"
In the game since 2026-12-29.

- **A raid.** One band comes in from the open on the side of its own country, in that country's clothes, runs through the streets
  and throws torches onto the roofs. They run back the way they came, some with loot. The wall on that side breaks when the first
  of them reaches it.
- **A revolt.** People come out of their own houses with torches, meet before the temple and shout, then go and burn houses near it.
- A house catches fire when its torch lands. It burns for five seconds, blackening, and then falls in. Houses between those catch
  fire from the ones next to them.
- Whoever lives there runs home and stays in. Builders leave their work, and people beside the city run away along the river
  (`src/movement/runaways.js`).
- `src/map/torch-ways.js` plans the whole night at once: who throws at which house, along which streets, and when.
  `src/movement/torch-bearers.js` draws it. The first torch of a raid lands at `FIRE` in `src/movement/raid-clock.js`, so the
  words on the map and the fall of Osiris fit it. The scene lasts 25 seconds.
- Not done: raiders who are beaten off never get as far as this, and nobody fights them in the streets yet.

## Walking into the other eight cities

Asked for on 2026-12-30: "Each one should be enterable like Thebes. With quarters and stuff". Memphis is built, waiting for a
verdict, and the other seven wait for it: "Do Memphis. Show me Memphis. And then let's talk about if this approach is gonna work."
(2026-12-31). What was built is under "Memphis, the first one" below.

Before that, all nine could be sailed to and had a stay, but only Thebes brought the camera down into the streets and puts signs on its
places. The other eight are a list of places in a window over the map (`src/events/city-stay.js`, where `visitThebes` is the only
city with `drawn`). `src/ui/city-view.js` is written for Thebes alone: its places, `GREAT_CITY`, and its flights. All nine already
grow on the map, so each can be entered where it stands.

### Guilds shape the city

Asked for on 2026-12-30: each city should feel distinct, "perhaps having a guild does a lot to shape what a city's insides looks
like", so that "we should just make the guilds about the city designs". One district is designed for each guild, and the guilds a
city has decide how it looks. Built for Memphis.

- Most of the drawing exists. `src/cities/quarters.js` and `more-quarters.js` have a quarter for every trade, made for the older
  Thebes, which is no longer opened. They have to be brought into the growing cities, in their style and at their size. What the
  masters say is in `src/text/guild-quarters.js`.
- Suggested, not decided: a city keeps its own god's temple and its own land, so that two cities with the same guild still differ,
  and a district grows or empties as its guild rises or fades.
- Suggested, not decided: one sign for each guild that can be seen across the map, which could be where its district begins.
  Weavers: dyed cloth on roofs. Smiths: smoke, and a glow at night. Winemakers: green arbours and stacked jars. Papyrus makers:
  pale sheets drying. Boatmen: a half-built hull on the bank. Woodcutters: log piles. Builders: ramps and scaffolding. Artisans:
  half-carved statues. Miners: donkey trains and heaps of ore. Merchants: awnings and foreign boats. Soldiers: shields along the
  walls. Scribes: a quiet court of people writing. Physicians: a herb garden with people waiting. Keepers of the dead: bare white
  walls, and a line of lamps at night.
- Open: what a city without a guild looks like inside. Without an answer to that, the young cities would still look alike.

### The god shapes it too

Asked for on 2026-12-30: each god has three facets, picked differently in each game, for a city and for a person. A city can love
Hathor for wine or for another reason, so the god is only "a bit of a tell". What a city's people love in their god also changes
how the city looks: a warrior town of Osiris differs from a warrior town of another god. Built for Memphis. Which facets there are
belongs to the plan for people's own gods. How they look belongs here.

- Suggested, not decided: the guild decides which districts stand there, and the god's facet decides what runs through all of them:
  colours, what hangs over doors, small shrines, animals in the streets, and what people do in front of the temple. Then each
  guild and each facet is drawn once, and nobody has to draw every pair.
- Suggested example, a warrior town of Osiris. If they love him for the dead, there are stones for the fallen with lamps at night.
  If they love him for the grain that comes back, there are green beds and barley at the doors of the barracks.
- Asked: "do the people as a whole have a slider?" Today a city only has what it thinks of the pharaoh and what it remembers
  (`src/rules/city-moods.js`). It has no character of its own. Suggested, not decided: the facet is that character, so the look of
  a town is the clue to it, and nothing is shown as a number.

## Memphis, the first one (2026-12-31)

In the game since 2026-12-31 ("put all new things in"), and still rough. Nothing in the other cities changed.

- **Going in.** The camera comes down low over the river, with the pyramids behind, and then over the town, where there are signs on
  the places (`src/ui/city-view.js`, `src/events/walk-into-city.js`).
- **Going through it yourself.** Yousef, on a call (2026-12-31, words as the speech recognition heard them): "in the spirit of diegetic
  menus, it would be really cool if the camera pulled in, and then you just got to like go through the city [...] and you could stop
  where you wanted to. Spend time there. Spend some time with the art and playing whatever you want." So the town is the menu: you
  drag or use the arrow keys, tap a place to stop at it, and stay as long as you like. A sign lights up only while you're near its
  place, and tapping that starts what happens there. Further up you see the whole town and all of its signs (`src/ui/city-stroll.js`).
  Thebes still has signs for everything at once.
- **The royal barge** moors beside the town, because it's as long as a street and hid the quarter behind it (`mooringSpot`).
- **Guild quarters.** Two yards of the town belong to guilds. A yard is empty ground until a guild has one, and then it's that
  trade's: ovens and smoke for the smiths, dyed cloth for the weavers, and so on for all fourteen (`src/districts/`). It rises in
  stages with the guild and empties when the guild goes. This answers the open question above only in part: a young Memphis still
  looks like itself because of its temple, its pyramids and what it loves in Ptah, but that has to be found for each other city.
- **Ptah.** What Memphis loves in him shows at a shrine in the open square, and small at the gates of the yards and at the market
  (`src/districts/facet-corner.js`).
- **Statues** the pharaoh places keep clear of the yards, and gardens make way for them.

### Raising how it looks

Yousef, after seeing pictures of another game: "Don't ape their style completely. Just up our fidelity", and "Think laptop. We can
scale down to a phone version later". An ordinary laptop or MacBook is the measure.

- **Light:** a stronger sun and less light from the sky, only while you're in the town (`src/art/daylight.js`).
- **Ground:** paving before the temple and down to the landing, trodden lanes, and shade at the foot of every wall, drawn once into
  a picture (`src/art/city-ground.js`).
- **The bank:** stone courses, a landing with steps, mooring posts and two obelisks (`src/art/stone-quay.js`).
- **Plants:** sycamores, bushes, garden beds, papyrus, rushes, and jars and benches at the walls (`src/map/town-gardens.js`).
- **Sky:** haze at the horizon, blue above it and thin drifting clouds, only seen from low down (`src/art/sky.js`).
- Things with a finger instead of a mouse get fewer of these (`src/art/detail.js`), and if the game runs slowly the picture gets a
  little less sharp by itself (`src/art/steady-speed.js`).
- Not done: clouds' shadows over the land, soft shade in every corner, and the same look for the rest of the map.
- Not tested on a real laptop.
- Real Egyptian carvings on the temple instead of block figures (Yousef: "Your temple does not have proper Egyptian drawings on it"):
  `src/art/temple-carvings.js`, made by `tools/carve-walls/ptah_temple.py`. The old pharaoh's temple next door has them too.
- Soft shade in corners and under roofs: `src/art/soft-shade.js`, only down in the town, and never on a phone or a tablet.
- Walls up close: plaster with bare brick, or cut stone (`closeWalls` in `src/art/worn.js`).
- **Moving the gardens yourself** (rough, 2026-12-31). Asked for by the owner: "natural growth but the option to micromanage?"
  and, on having people carry things, "I'm ok with it being a gamified thing". So trees, palms, bushes, pools and beds are
  picked up, dropped and turned at once, with no cost and no bonus. A place is refused if something stands there, if a house
  will, or if it would shut a street. Big things like statues are still planned and hauled by people.
  Not yet: houses, statues that stand already, other towns.
- Trees and gardens after tomb paintings (Yousef on the round trees and bushes: "straight outta Kenney", and "I like the palms"):
  `src/art/leafy.js`. Tall garden trees, sycamore figs with fruit on the wood, forked dom palms, lotus pools, beds of little
  squares, cornflowers and mandrakes. Sources: `walled-garden.jpg` and `garden-pool.jpg` in `ideas/tomb-paintings/`.
- The look stays stylized and never aims for photoreal (Yousef, after going through Memphis).

## The ground under a city (2026-12-31)

Yousef, about a clip of boats: "What's happening with the crazy shift in color on the land". Built, waiting for a yes.

- Each city stood on one flat, plain orange floor with a dead-straight edge, laid over the painted sand. The floor now has the
  same worn sand look and colour as the desert, and thins out at the edge that the city has reached (`floorMaterial` in
  `src/art/great-city.js`).
- The same work found that the green land of the delta, the Fayum and Nubia had turned to bare sand in the live game. It was
  painted by replacing a line of the worn look, and that line changed when the sails were redone. Both now use `WEARS_DOWN`
  from `src/art/worn.js`, and `tests/worn.test.js` fails if it goes missing.

## The other seven open too (2026-12-31)

Yousef: "i think it's time to do the other cities". Two steps were agreed. Yousef said to put it all in on 2027-01-01,
after two more temples.

- **Step one, built.** Bubastis, Herakleopolis, Hermopolis, Sais, Abydos, Edfu and Elephantine can be walked into like Memphis:
  paved streets, a stone quay, Egyptian gardens that can be moved, a market, and two yards that go to the town's own guilds.
  `src/map/district-ground.js` says where the yards are, `src/map/town-gardens.js` finds room for the gardens by itself, and
  `src/ui/inside-cities.js` works out the signs and the camera from the plan, so a new city only needs its yards.
- The yards take ground near the landing, so the smallest towns begin with fewer houses than before, Sais with 16.
- The gates of the temples show the frieze and the pharaoh. Ptah himself is only on the walls of Memphis.
- **Step two, begun with Thoth's.** Temples by type of god, about ten for about thirty gods, going with the god that a city has now and not
  with the city, since a city may change its god. Thoth's at Hermopolis first. Then a landmark or two for each city.
- Thoth's (`src/art/temple-of-writing.js`): no gate with towers, but a deep porch of thick columns, as Hermopolis really had later,
  with great baboons before it, a moon on top and a house of scrolls behind. Any city that turns to him gets it, and Hermopolis
  loses it if it turns to another. A first rough look, no verdict yet. The change isn't seen being built yet: it happens while
  nobody looks.
- Yousef on the first look: "Baboons need work" (2027-01-01). Sculpted again by `tools/statues/town_statues.py`, with the body of a
  real statue (Met 1971.51) and the mane of an older one (Cleveland 1988.154).
  Yousef's answer to the new ones: "Yes" (2027-01-01).
- Yousef, the same day: "Make 2 more temples then add it all". `src/art/temples-by-god.js` lists the kinds.
  - Bastet's (`src/art/temple-of-joy.js`), for gods of joy and of the home: low and open, water on both sides and trees around
    it, as Herodotus saw it, columns with the face of Hathor, painted cats and two great cats of bronze.
  - Horus's (`src/art/temple-of-the-sky.js`), for gods of the sky and of the pharaoh: the highest gate, a sun with wings over the
    door, tall masts and two great falcons of dark stone.
- The palms nearest to these temples are gone, because they hid the statues, and people walk round the statues.
- The gods of Herakleopolis, Sais and Elephantine still have the plain gate. Each could take one of the kinds that are there, or
  get its own.
