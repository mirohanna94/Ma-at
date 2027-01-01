# The scribe's tablet

The top corner of the screen is a scribe's whitewashed writing board with five things from the stores on it.

**Status: built, waiting for a verdict.**

## Asked for

- Show the most important things at the top, always, with drawn icons in place of hieroglyphs. Pointing at one explains it.
- The player chooses which five, for example papyrus in place of acacia.
- The bar is a real thing in the world: a little tablet that is written again every season.
- Resources stay real numbers everywhere. Before you send workers you know what they will bring in and what it's good for.

## How it works

- Click a thing on the tablet, and a second board shows everything else that could be written there.
- At the turn of the season the scribe's hand washes the board and writes it again. In between, only what changed is rewritten.
- Copper and weapons can be chosen once copper has been found, and horses once there are some.
- Without papyrus nobody counts, so the amounts are guesses with a ~ in front.
- On the scrolls in the scribe's room, a place that nobody works in says what an ordinary group would bring there. Linen,
  stone, copper and acacia also say what they're good for. Papyrus already said so. Phones only have room for the amount.

## Where it is

`src/ui/tablet.js` (the board and the hand), `src/rules/stores.js` (the five, saved as `tablet`), `src/text/tablet.js`,
`src/art/goods-icons.js`, `src/scribe/worth.js`. How the pictures were made: `tools/scribes-tablet/`.

## The bar at the bottom

Asked for on 2027-01-01: make it look better, and let it go away and come back with a click. It was a slab of
sandstone first. Then Yousef asked for a finer look for both, so it is now the same whitewashed board as the tablet, with the next
step in red ink. An arrow on top puts it away, and a small “What next?” board brings it back.
A computer remembers how it was left. On a phone it starts put away. The “Your Egypt” box, zoomed out, also stays closed until
you press its name. Both are in `src/ui/what-next.js`.
