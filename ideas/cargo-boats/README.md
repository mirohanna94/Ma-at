# Cargo boats and donkeys

![A wreck, boats tied up at Memphis, and donkeys on the road](on-the-map.jpg)

## Asked for

- Things should take resources, now that there are more of them: linen, and cedar that you have to trade for.
- A boat takes about a month to carry goods from town to town. Without cedar for boats, goods still move, but by donkey, and
  that takes about a season.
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
- **On the map:** donkeys with their load, boats tied up at Memphis, the boatyard, the wreck, and the divers beside it.

## Claude's choice, not reviewed

- Donkeys carry at most 30 deben of gold or 30 bars of copper to a city in a season, about half of what a crew can work. If they
  were only slower, a boat would hardly ever be worth its cedar: once the first load is through, just as much arrives.
- A loaded boat has about 2 chances in 100 of sinking each month, more in the flood and more as it ages. After one has sunk,
  none can for six seasons.
- Nobody plans a route. Boats go first, and donkeys take the rest.
- Raw gold for the palace, grain, stone and wine still arrive by themselves.

## What the test games showed

`node tools/boats-over-time.mjs` plays 300 reigns in each way.

- A boat is lost in about half of all reigns, and almost never two.
- With donkeys only, the army had weapons for about 160 men on average, and 230 with boats. Gold hardly changed, because gold
  that the donkeys can't take goes to the palace unrefined.
- Replacing a lost boat made little difference within the same reign. It matters for the next pharaoh, and when more goods
  have to travel.

## Real, and made up

See the page “Boats, donkeys and wood” in `src/text/sebayt.js`. The main thing: ordinary cargo boats were built from Egyptian
acacia, so needing cedar is a rule of the game and not history.
