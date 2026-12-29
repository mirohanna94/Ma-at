# Orders on papyrus

A draft of the season's orders as papyrus scrolls round a scribe on the floor instead of four standing stones. Not in the game. Waiting for Yousef.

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

They liked the fifth version's animation, but it was "very, very quick and fluid", and they wanted it more tactile. A city should have
one row: its name, an icon for each group you can move, and the food that they bring in if they stay, going down as you take them
out. Craftsmen should bring in less food than farmers, and nothing should say so: you see it when the grain drops less. They doubted
that a royal scribe would work at a wooden table, and they were right. Scribes are mostly shown cross-legged on the ground, writing
on their laps. The scrolls lie on the ground instead, so that you can read them. They also asked for people from court to come in with
suggestions, in a tone that depends on how they feel about you.

## What the draft does (sixth version)

- You stand behind your scribe, who sits cross-legged on a mat on an alabaster floor. Five scrolls lie in a bow round them. Touch one
  and you lean in on two: the cities on the left, and that work on the right. The others lie rolled up within reach.
- Each city has a row: its name, a seal for each of its groups, and its heap of grain. A seal has the sign of the city and of the
  trade, with its own colour. Each one is 200 people. The sample game has more groups than a new game does (20, not 10), so that you
  can see cities with one to four of them.
- Touch a seal, and the scribe takes hold of it and lifts it out. The city's grain drops at once. Every job shows what it would come
  to with them. Touch a job, and the scribe leans on the seal there, dips the brush and writes. The empty place in the row then has
  the sign and a word for where they went. Touch it to call them home.
- A guild's people grow 0.4 of what farmers do (`CRAFTSMEN_FARM` in `src/rules/city-crews.js`). This is in the game's rules on this
  branch, not live. In a year with a fair flood the harvest comes to 74 where it was 78.
- Once a season somebody from court comes in after an order and asks for certain people at a certain job. Two of the four mean well
  and ask for people who won't be missed in the fields. The others ask for the farmers you can least spare. The draft
  never says which is which. You can agree, refuse, or go on working, and then they leave. See `table/court.js`.
- You never have to wait for the scribe: touch something else, and what's unfinished is finished at once.
- You can't send more people than there's grain to feed.
- Guild work is in blue ink, with a blue ring for the experts. The rule and its numbers come from the guilds' branch
  (`claude/project-thread-22hfxf`): a raid, a wall round a city, a cedar boat. Everything else stays open to anybody.
- "Look at all five" steps back. "Seal the season" rolls them up. The draft then jumps two years, so that you see a guild's work
  come and go with it. "Another Egypt" shows how the land differs from game to game (`ideas/city-land/`).

What is real: Khafre's valley temple is paved with alabaster. The palace at Malqata had painted plaster floors, so a stone floor in an
office is borrowed from the temple.

The numbers are the game's own, for one sample sowing season, except for guild work. The harvest is for a normal flood. The coil of
rope is a hundred sacks, as in the game.

Left out: guarding the border, and the real people of the court with their real feelings. Nobody has tried it on a real laptop or phone yet, only in a
browser at those sizes.

## How it's made

- `table/` is the code. `draft/table.js` is made from it, with three.js:
  `npx esbuild ideas/orders-on-papyrus/table/main.js --bundle --minify --format=iife --charset=utf8 --loader:.bin=binary --loader:.glb=binary --outfile=ideas/orders-on-papyrus/draft/table.js`
- `making/strokes.py` turns the signs of Noto Sans Egyptian Hieroglyphs into pen strokes. `signs.txt` lists them.
- `making/numbers.mjs` works out the numbers. Run it again if the rules change: `node ideas/orders-on-papyrus/making/numbers.mjs`.
- `making/seals.py` makes a seal for every group. For more guilds, add them to `drawn`.
- `making/floor.py` makes the floor from photographs of two alabaster vessels.
- `making/scribe.mjs` takes the scribe's body from the people in the game. The hands are the generic hands of the WebXR Input Profiles
  (MIT licence, Copyright (c) 2019 Amazon), with skin, nails and creases drawn by `table/scribe.js`.
- `making/cut.py` and `pictures.py` cut out the pictures. They expect the museum's pictures in `/tmp/pap/dl`.
- The words in hieroglyphs were put together by Claude and nobody who reads Egyptian has checked them.
- Letters: Fondamento (Open Font License).

The faces are the game's own (`public/faces/`). The floor is Egyptian alabaster from the Cleveland Museum of Art (CC0): a flask with a lid
(94064) and a bowl (96313). The other pictures are public domain, from the Metropolitan Museum of Art:

| Picture     | What it is                                                                                              | Object |
| ----------- | ------------------------------------------------------------------------------------------------------- | ------ |
| Papyrus     | A blank sheet, 664 to 332 BC, made lighter, with its holes filled                                       | 550134 |
| Seals       | Seal amulet of blue faience, about 1386 to 1347 BC. Recoloured, and the signs were drawn in by a script | 551390 |
| Tied scroll | Sealing of one of Heqanakht's letters, about 1956 to 1953 BC                                            | 572490 |
| Palette     | Palette of Smendes, High Priest of Amun, about 1000 BC                                                  | 545113 |
