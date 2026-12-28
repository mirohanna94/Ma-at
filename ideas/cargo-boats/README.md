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

- **Boats.** You begin with two. Each load of gold or copper takes one, for a month or two. One boat takes one load a season.
- **Donkeys.** With no boat free they walk the river road for a season, so the city can only start work in the season after.
- **Building one** takes 20 beams of cedar, 20 bolts of linen and a season. The caravan fetches cedar from Byblos, for
  whatever you send. The weavers of Sais send linen for as long as they are at home.
- **Sinking.** The vizier brings the news. You decide about the cargo (divers, or not), the families, and the captain. The
  truth is fixed when she sinks: an unknown sandbank, an old boat nobody mended, or a captain who sailed after dark. A guarded
  captain lies about the last. His men, an oath and the divers can each tell you something, and none of it is certain.
- **Afterwards**, one to nine months later: what the divers found, the captain's wife, the brother of a drowned man, a captain
  who sails at night again, poles that mark the sandbanks, a man who mends nets, the widows. A captain who sails at night
  makes other boats likelier to sink until he's stopped, and the poles make it less likely.
- **Light goods** (papyrus and linen) go by felucca. They take no cargo boat, never sink and need nothing from the player. The
  list is `LIGHT` in `src/rules/boats.js`.
- **The boats** are in `src/art/sailing-boats.js`. Feluccas are all the small boats on the river, and also carry the soldiers
  and what the donkeys bring to the landings. The big cedar boats are the pharaoh's, and the quarry's when it sends stone.
  Fishermen and ferries use reed boats. Going south the cedar boats sail with the north wind. Going north the sail is rolled up and the crew row.
- **On the map:** donkeys with their load, boats tied up at Memphis, the boatyard, the wreck, and the divers beside it.

## Loading a boat, being tried out

[packing/index.html](packing/index.html) is a trial that isn't connected to the game.

- Asked for: goods have to fit on the boat, a bigger boat holds more, and running out of room is a reason to build another.
  She packs herself, and the player is asked only when something has to stay behind.
- Asked for: linen and papyrus are ruined in a sinking. Gold and stone can be brought up, at a loss and with danger to divers.
- Agreed: a square stands for weight, so stone is big, copper is middling, and gold and linen are small until there's a lot.
- Asked for: goods by donkey have no puzzle, and only take long.
- Dropped: a boat that tips over when the stone is all on one side.
- Still open: how much goes by felucca, and whether the player has a say in it.
- Made up for the trial: the sizes, a boat with 30 squares and a bigger one with 50, stone waiting on the quay because donkeys
  can't take it, and one more thing brought up on every dive, with more danger each time.

## Claude's choice, not reviewed

- A loaded boat has about 2 chances in 100 of sinking each month, more in the flood and more as it ages. After one has sunk,
  none can for six seasons.
- Nobody plans a route. Boats go first, and donkeys take the rest.
- Raw gold for the palace, grain, stone and wine still arrive by themselves.

## What the test games showed

`node tools/boats-over-time.mjs` plays 300 reigns in each way.

- A boat is lost in about half of all reigns, and almost never two.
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
