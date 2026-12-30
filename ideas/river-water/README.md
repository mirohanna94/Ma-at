# River water

Asked for by Yousef on 28 December 2026: cartoon-like water in the manner of Wind Waker, with more depth to it. White lines
and foam close to the shore, deeper water further out, fish in the river, and fishermen by the shore, but only while there
are feluccas.

In the game. The colours, the kinds of fish and how many there are were Claude's pick.

![The first version and the second](before-and-after.jpg)

## What Yousef said

The first version had three flat blues and a pale perch with an outline. Yousef liked the water but found it too much like a
children's TV show, called the big fish terrible and the small ones inoffensive, and said that it only looked like gradients
of blue: it should look truly deep, not photoreal, in the art style that the game has. The version below is the answer, and
went into the game on 2026-12-29. The picture shows the version before it above the new one.

## What it does

- **A bed under the water.** The shader follows the eye down until it meets the bed of the river: a sandy shelf, a ledge,
  and then a long way down. The far side of the bed is seen face on, and the near side falls away out of sight. Water takes
  the light out of it with depth, the red first, until only dark water is left. There are weeds and sunlight on the bed.
- **Ripples** on the surface, which bend what is seen below them, and thin foam at the banks with a faint line further out.
- **A bank of mud** between the fields and the river. It hides the jagged edge that the ground had there, so the foam has a
  clean line to follow.
- **The flood** is shallow over the fields, and the river can still be seen running deep through the middle.
- **Fish**: shoals of tilapia and mullet, and single Nile perch as long as a man. The bigger kinds are soft dark shapes. They keep clear of the royal barge, and some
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

## Telling the floods apart

Built 2026-12-29 on a branch, waiting for a verdict. On film a fair, a good and a too-high flood looked almost the same, so
each now has its own look (`FLOOD_LOOKS` in `src/art/water.js`, `floodEdge` in `src/map/river-shape.js`):

- Too low: pale water that stops short, with dry mud where the outer fields are.
- Fair: clear and shallow, to the end of the fields.
- Good: dark green with the black mud that feeds the fields.
- Too high: thick and brown, up to the walls of the cities and over their docks, with roofs, planks, sheaves and jars
  drifting north (`src/movement/flood-wreckage.js`). Nobody washes or draws water at the bank.

It is only how the map looks. No number in the game changed.

## Wakes behind the boats

Asked for 2026-12-30: "boats in nile should leave a wake as they pass through - bigger b oat bigger wake". Built on a branch,
waiting for a verdict.

- Two white lines open out from the bow, short crests peel off them, and white water churns at the stern. It stays where it was
  made, spreads, and is gone some seconds after the boat has stopped.
- Length, width and strength follow from how big the boat is and how fast it goes (`src/movement/wake-size.js`).
- Every boat that is noted in `src/movement/boats-afloat.js` has one by itself (`src/movement/wakes.js`,
  `src/art/wake-look.js`). A new kind of boat only has to be noted there. What is tied up is noted too, and has none.

## Where a channel leaves the river

Mended 2026-12-30, after a glitch was seen beside Herakleopolis. A channel lies higher than the river, so its water now opens out
at the bank and runs over the edge (`src/art/river-mouths.js`), the ground beside a city no longer ends in a step, and the old
city channels are hidden once houses stand on them, because pieces of them were left lying at the side.

## What it was made after

Looked at for the idea only. Nothing was copied: Wind Waker HD (broken foam at a beach, with a second line further out),
Survival Kids (thin lines that follow a coast, from above), Parkitect and Croakwood by Texel Raptor.

## What it costs to draw

Drawn without a graphics card at the size of a phone, a frame took 194 ms, and 171 ms with the old river. It hasn't been tried on a real
phone.
