# River water

Asked for by Yousef on 28 December 2026: cartoon-like water in the manner of Wind Waker, with more depth to it. White lines
and foam close to the shore, deeper water further out, fish in the river, and fishermen by the shore, but only while there
are feluccas.

Built on a branch, waiting for a verdict. The colours, the kinds of fish and how many there are were Claude's pick.

![Before and after](before-and-after.jpg)

## What it does

- **Three tones**, pale green at the bank to dark blue in the middle, with uneven edges between them.
- **Foam** along both banks and the coast, with holes in it, which swells and shrinks. A thin broken line further out keeps
  running in. From high up the foam stays a thin white line along the river.
- **A net of light** on the bottom where it is shallow, and a few long white lines where it is deep.
- **A bank of mud** between the fields and the river. It hides the jagged edge that the ground had there, so the foam has a
  clean line to follow.
- **The flood** is shallow over the fields, and the river can still be seen running deep through the middle.
- **Fish**: shoals of tilapia and mullet, and single Nile perch as long as a man. They keep clear of the royal barge, and some
  swim out over the fields in the flood.
- **Fishermen** cast nets from feluccas and reed boats, and sit on the bank with a rod. How many are out follows
  `shareFishing()` in `src/rules/feluccas.js`: all of them with ten feluccas or more, fewer below that, and nobody when there
  are none or when the pharaoh has hired them to carry goods.

None of it changes the numbers of the game, and nothing new is saved.

## Where it is

`src/art/water-look.js` paints the water, `src/art/water.js` makes its shapes, `src/map/shoreline.js` says where the shore is,
`src/art/fish-models.js` and `src/movement/fish.js` are the fish, and `src/movement/river-banks.js` has the fishermen.

A shape of water gets foam when it has the attribute `shore`: how far a corner is from the middle, how far the shore is from
the middle, and how wide the flat shallows are. Water without it only gets ripples.

## What it was made after

Looked at for the idea only. Nothing was copied: Wind Waker HD (broken foam at a beach, with a second line further out),
Survival Kids (thin lines that follow a coast, from above), Parkitect and Croakwood by Texel Raptor.

## What it costs to draw

Drawn without a graphics card at the size of a phone, a frame took 183 ms, and 176 ms before. It hasn't been tried on a real
phone.
