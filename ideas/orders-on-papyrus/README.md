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

About the fourth version they said that you couldn't see how many units each city has or which one you're moving, that every working
group should have a seal of its own, and that the table had to look a lot more real. They suggested the scribe's office, where you
stand behind your scribe and see the scrolls being taken and opened.

## What the draft does (fifth version)

- You stand behind your scribe, in an office with scrolls along the wall. Five scrolls lie open on the table. Touch one and you
  lean in on two: the cities on the left, and that work on the right. The scribe pulls it open and pushes the other one aside. The
  others lie rolled up within reach, with the seals of whoever is in them.
- The cities scroll has the name of each city and then its groups, with "1 of 2 at home". Every group has a seal with the
  sign of its city and its trade, such as the builders of Memphis. It lies by the city while they farm at home. When
  they're sent out it lies at their work, and a dotted ring stays behind. Each seal is 200 people.
- Touch a seal, and the scribe picks it up. Every job then shows what it would come to with them. Touch a job, and the scribe
  presses the seal there and writes the order with a rush brush. Touch their city's grain to send them home.
- Taking people away makes their city's heap of grain smaller. A dotted line shows how big it could be.
- You never have to wait for the scribe: touch something else, and what's unfinished is finished at once.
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
  `npx esbuild ideas/orders-on-papyrus/table/main.js --bundle --minify --format=iife --charset=utf8 --loader:.bin=binary --loader:.glb=binary --outfile=ideas/orders-on-papyrus/draft/table.js`
- `making/strokes.py` turns the signs of Noto Sans Egyptian Hieroglyphs into pen strokes. `signs.txt` lists them.
- `making/numbers.mjs` works out the numbers. Run it again if the rules change: `node ideas/orders-on-papyrus/making/numbers.mjs`.
- `making/seals.py` makes a seal for every group. For more guilds, add them to `drawn`.
- `making/table.py` makes the table from the boards of a real coffin.
- `making/scribe.mjs` takes the scribe's body from the people in the game. The hands are the generic hands of the WebXR Input Profiles
  (MIT licence, Copyright (c) 2019 Amazon), with skin, nails and creases drawn by `table/scribe.js`.
- `making/cut.py` and `pictures.py` cut out the pictures. They expect the museum's pictures in `/tmp/pap/dl`.
- The words in hieroglyphs were put together by Claude and nobody who reads Egyptian has checked them.
- Letters: Fondamento (Open Font License).

All pictures are public domain, from the Metropolitan Museum of Art:

| Picture     | What it is                                                                                              | Object |
| ----------- | ------------------------------------------------------------------------------------------------------- | ------ |
| Papyrus     | A blank sheet, 664 to 332 BC, made lighter, with its holes filled                                       | 550134 |
| Table       | Coniferous boards from the coffin of Khety, about 1919 to 1800 BC                                       | 555675 |
| Seals       | Seal amulet of blue faience, about 1386 to 1347 BC. Recoloured, and the signs were drawn in by a script | 551390 |
| Tied scroll | Sealing of one of Heqanakht's letters, about 1956 to 1953 BC                                            | 572490 |
| Palette     | Palette of Smendes, High Priest of Amun, about 1000 BC                                                  | 545113 |
