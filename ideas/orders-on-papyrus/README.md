# Orders on papyrus

A draft of the season's orders as one long papyrus instead of four standing stones. Not in the game. Waiting for Yousef.

Try it: https://claude.ai/artifact/9yA6qYX6MYMp1BbybrzVWM or open `draft/index.html` through a small web server.

## Why

Yousef said that the stones look like a menu in disguise, that the etching at the top of them doesn't look good, and that
the winged sun is good. The picture in mind was something taller, with hieroglyphs written down it, that moves. They asked
for papyrus with handwritten ink, where a sign looks like it's being written when you put it down.

They liked the first version. They weren't sure about pulling it sideways on a laptop, or about the pieces of stone that stood
for the cities (which looked like ripped paper), and it didn't show what anything costs. Whether papyrus or stone is better
is still open. Then they asked for the seals to change with what a city's people specialise in.

About the second version they said that the resource is spent where you place people, so that part should stay in your hands.
They asked for the scroll to open city by city, with how many workers each city has, and for the grain to go down each time
you take somebody away, more in a green place than in a dry one.

## What the draft does (third version)

- The scroll opens on the nine cities, from north to south. Each shows its groups of 200 people, what they do now, and what
  that eats and brings, in red.
- At the foot is the city's harvest, as a heap of grain. Take people away and the heap gets smaller. A dotted line shows how
  big it could be.
- An order stands until you change it, so a season is a move or two. This is Claude's suggestion, and the live game already
  carries orders over in the same way.
- Touch a group and the scroll turns to the jobs, with that city's seal in your hand. Every job shows what it would come to.
  Press the seal onto one, and the scroll turns back: the brush strikes out the old order and writes the new one.
- "See it job by job" is the scroll of the second version, where you can place several seals after each other.
- "Another Egypt" shows how the land differs from game to game (`ideas/city-land/`). "Two years later" shows the seals of
  cities that have learned a trade. "On to the next season" comes up when the scroll is closed. These are for the draft.
- On a laptop the whole scroll is open. On a phone you pull it sideways.

The numbers are the game's own, for one sample sowing season, and "the next season" keeps them. The harvest is for a normal
flood. The coil of rope is a hundred sacks, as in the game.

Left out: the people who want something. Nobody has tried it on a real laptop or phone yet, only in a browser at those sizes.

## How it's made

- `making/strokes.py` turns the signs of Noto Sans Egyptian Hieroglyphs into pen strokes. `signs.txt` lists them.
- `making/numbers.mjs` works out the numbers. Run it again if the rules change: `node ideas/orders-on-papyrus/making/numbers.mjs`.
- `making/seals.py` makes the seals and the clay. For more guilds, add them to `drawn`.
- `making/cut.py` and `pictures.py` cut out the pictures. They expect the museum's pictures in `/tmp/pap/dl`.
- The words in hieroglyphs were put together by Claude and nobody who reads Egyptian has checked them.
- Letters: Fondamento (Open Font License). Table: ambientCG Wood099 (CC0).

All pictures are public domain, from the Metropolitan Museum of Art:

| Picture    | What it is                                                                                              | Object |
| ---------- | ------------------------------------------------------------------------------------------------------- | ------ |
| Papyrus    | A blank sheet, 664 to 332 BC, made lighter, with its holes filled                                       | 550134 |
| Winged sun | Stela of Pakeshi, 721 to 525 BC. The left wing is mirrored over a crack                                 | 550789 |
| Palette    | Palette of Smendes, High Priest of Amun, about 1000 BC, and its brush                                   | 545113 |
| City seals | Seal amulet of blue faience, about 1386 to 1347 BC. Recoloured, and the signs were drawn in by a script | 551390 |
| Clay       | Sealing of one of Heqanakht's letters, about 1956 to 1953 BC                                            | 572490 |
