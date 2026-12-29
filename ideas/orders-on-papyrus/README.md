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

## What the draft does (second version)

- One scroll. On a laptop all of it is open at once. On a phone you pull it sideways. War, Building, The land and The desert
  follow each other, each under a winged sun, and every job is a ruled column.
- Each city has a round seal of blue or green faience. Press it onto a column, or drag it there. It leaves its mark in clay,
  and the brush writes the city's name below, stroke by stroke, and runs dry between dips.
- A city without a guild has its own sign on its seal. With a guild, the guild's sign (`src/guilds/text.js`) stands below it.
  "See the seals two years later" shows them after more cities have learned a trade, and Memphis has changed from building to
  metal. That button is only for the draft.
- Red ink is for grain and results: what a city eats at each job, and at the foot of a column what its orders eat and bring.
  With a seal in your hand, every column shows what it would come to with that city there.
- Tap a name to take it off. A faint trace stays, as it did on real papyrus.
- The lump of clay rolls the scroll up and closes it. Break it to open the scroll again.

The numbers are the game's own, for one sample sowing season. The coil of rope is a hundred sacks, as in the game.

Left out: the people who want something, and the other crews of a city. A column holds three. Nobody has tried it on a real
laptop or phone yet, only in a browser at those sizes.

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
