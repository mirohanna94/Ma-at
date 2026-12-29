# Orders on papyrus

A draft of the season's orders as papyrus scrolls on a table instead of four standing stones. Not in the game. Waiting for Yousef.

Try it: https://claude.ai/artifact/9yA6qYX6MYMp1BbybrzVWM or open `draft/index.html` through a small web server.

## Why

Yousef said that the stones look like a menu in disguise, that the etching at the top of them doesn't look good, and that
the winged sun is good. The picture in mind was something taller, with hieroglyphs written down it, that moves. They asked
for papyrus with handwritten ink, where a sign looks like it's being written when you put it down.

They liked the first version. They weren't sure about pulling it sideways on a laptop, or about the pieces of stone that stood
for the cities (which looked like ripped paper), and it didn't show what anything costs. Whether papyrus or stone is better
is still open. Then they asked for the seals to change with what a city's people specialise in.

About the second version they said that the resource is spent where you place people, so that part should stay in your hands.
They asked to see how many workers each city has, and for the grain to go down each time you take somebody away, more in a
green place than in a dry one.

The third version was bad on a phone, and "you completely forget what you saw on one scroll when you look at the next". They
asked for real scrolls on a table that you zoom up to: five of them, the cities and the four kinds of work. "Typically you see
2 scrolls: the cities scroll, and the scroll with the orders you're working on", and then all of them next to each other before
you finalize. The special work of a guild is on the scrolls only while that guild is active. At least one of its groups has to be
there, and others can help, "as if they're being directed by the experts".

## What the draft does (fourth version)

- Five scrolls lie on a real 3D table. You begin with all of them in view. Touch one and you lean in on two: the cities on the
  left, and that work on the right. The other three lie rolled up within reach, with the seals of whoever is in them.
- The cities scroll never leaves: each group of 200 people, what they're doing, and their city's heap of grain. Take people away
  and the heap gets smaller. A dotted line shows how big it could be.
- Touch a city to pick up its seal. Every job then shows what it would come to with them, on whichever scroll you open. Touch a job,
  and the seal is pressed there, the brush strikes out the old order and writes the new one. Touch their grain to send them home.
- Guild work is in blue ink, with a blue ring for the experts. The rule and its numbers come from the guilds' branch
  (`claude/project-thread-22hfxf`): a raid, a wall round a city, a cedar boat. Everything else stays open to anybody.
- "Look at all five" steps back. "Seal the season" rolls them up. The draft then jumps two years, so that you see a guild's work
  come and go with it. "Another Egypt" shows how the land differs from game to game (`ideas/city-land/`).
- An order stands until you change it. This is Claude's suggestion, and the live game already carries orders over.

The numbers are the game's own, for one sample sowing season, except for guild work. The harvest is for a normal flood. The coil of
rope is a hundred sacks, as in the game.

Left out: the people who want something, and guarding the border. Nobody has tried it on a real laptop or phone yet, only in a
browser at those sizes.

## How it's made

- `table/` is the code. `draft/table.js` is made from it, with three.js:
  `npx esbuild ideas/orders-on-papyrus/table/main.js --bundle --minify --format=iife --charset=utf8 --outfile=ideas/orders-on-papyrus/draft/table.js`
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
| Brush      | The brush from the palette of Smendes, High Priest of Amun, about 1000 BC                               | 545113 |
| City seals | Seal amulet of blue faience, about 1386 to 1347 BC. Recoloured, and the signs were drawn in by a script | 551390 |
| Clay       | Sealing of one of Heqanakht's letters, about 1956 to 1953 BC                                            | 572490 |
