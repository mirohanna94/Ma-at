# Orders on papyrus

A draft of the season's orders as one long papyrus instead of four standing stones. Not in the game. Waiting for Yousef.

Try it: https://claude.ai/artifact/9yA6qYX6MYMp1BbybrzVWM or open `draft/index.html` through a small web server.

## Why

Yousef said that the stones look like a menu in disguise, that the etching at the top of them doesn't look good, and that
the winged sun is good. The picture in mind was something taller, with hieroglyphs written down it, that moves. They asked
for papyrus with handwritten ink, where a sign looks like it's being written when you put it down.

## What the draft does

- One scroll that you pull sideways. War, Building, The land and The desert follow each other, each under a winged sun.
- Every job is a ruled column with red signs at the top, as in the Book of the Dead of Nauny. Our own letters are below.
- Each city is a flake of limestone, which scribes used for notes. Touch it to a column, or drag it there. The brush dips in
  the palette and writes the city's name, stroke by stroke, and runs dry between dips.
- Tap a name to wash it off. A faint trace stays, as it did on real papyrus.
- The clay seal rolls the scroll up. Break it to open it again.

Left out: the people who want something, what each job costs and brings, the other crews of a city. A column holds three.

## How it's made

- `making/strokes.py` turns the signs of Noto Sans Egyptian Hieroglyphs into pen strokes. `signs.txt` lists them.
- `making/cut.py` and `pictures.py` cut out the pictures. They expect the museum's pictures in `/tmp/pap/dl`.
- The words in hieroglyphs were put together by Claude and nobody who reads Egyptian has checked them.
- Letters: Fondamento (Open Font License). Table: ambientCG Wood099 (CC0).

All pictures are public domain, from the Metropolitan Museum of Art:

| Picture     | What it is                                                                 | Object                 |
| ----------- | -------------------------------------------------------------------------- | ---------------------- |
| Papyrus     | A blank sheet, 664 to 332 BC, made lighter, with its holes filled          | 550134                 |
| Winged sun  | Stela of Pakeshi, 721 to 525 BC. The left wing is mirrored over a crack    | 550789                 |
| Palette     | Palette of Smendes, High Priest of Amun, about 1000 BC, and its brush      | 545113                 |
| Flakes      | Limestone flakes from about 1300 to 1080 BC, with the old ink taken off    | 561392, 573248, 561385 |
| Seal        | Sealing of a priest, 210 to 180 BC. Too late for the game, so replace it   | 551298                 |
