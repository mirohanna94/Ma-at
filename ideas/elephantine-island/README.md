# A wider Nile, and Elephantine on its island

Asked for on 2026-12-29: a wider Nile, so that there is room for boats in both directions, and an island in it. Built on a
branch, not in the game yet. Which island, and everything about how it looks, is Claude's pick.

- **The river** is 6.3 across instead of 4.2 (2.3 in the live game). `WIDER` in `src/map/geography.js` is half of what was added.
- **Beside the island** each bank stands up to 1.75 further out, so each arm is about as wide as the whole live river.
  Boats going south take the eastern arm and boats going north the western one. The royal barge takes the eastern arm, where
  the quay is, and has its middle.
- **The island** is `src/map/island.js` (shape, boulders, palms, the way round it) and `src/art/island.js` (what it looks
  like): granite that the river has rounded at its southern end, palms and a sandy point in the north, reeds, and the
  stair on which the height of the river is read. South of it lies the First Cataract, with rocks and white water.
- **Elephantine** stays a small town, because it can't grow over the water: about 40 houses at first and 190 at most. The palms
  make way for houses as it grows. Its stone for the dead stands at the northern end. Its work crews camp on the banks.

Real: Elephantine is an island at the foot of the First Cataract, its town stood at the southern end, and it had stairs with
marks for the height of the flood. In the game the town lies in the middle, so that it's seen from the east, and the stair is
north of it.

## Saved games

Farms, woods and house lots are known by number, so they are still laid out as if there were no island
(`beforeIsland`), and then moved out with the bank they stand on (`besideIsland`). All of them were compared before and after:
none got another number. Elephantine's own buildings have new places on the island, as many as before.

## Checked

`node tools/river-check/river-check.mjs 75` plays a busy river in three seasons and now looks at the island too: no boat
touched the island or a boulder. The longest that a boat waited for another was 4 seconds.

Not done: a family that leaves Elephantine in anger doesn't go by boat yet, so nobody is seen leaving. Not tried on a real phone.
