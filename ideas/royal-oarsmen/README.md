# The oarsmen of the royal barge

**Asked for on 2026-12-30:** the oarsmen of the royal barge were ugly. Each was three boxes, with no arms, and the oars moved by
themselves.

![They stand half up to reach for the water](rowing.jpg)

**Built, waiting for a verdict:**

- Twelve real people row, with the same bodies as everybody else on the map. They wear white cloth, with blue ribbons on one
  side of the barge and red ones on the other.
- They row the way old Egyptian carvings are usually read: half standing to reach for the water, and then falling back on the
  bench with all their weight. That reading is from memory and wasn't looked up for this.
- Nobody is quite in time, and no stroke is quite like the last. Now and then somebody misses the water and falls on his back,
  looks round to see who saw it, and joins in again.
- With the wind behind them they row out, rest on their oars under sail (they drink, stretch, wave, or tap the man in front, who
  turns round and laughs), and row in again. At the quay the oars lie along the side.
- One man beats time with two sticks as the blades go in, and an old one steers with both steering oars. The pharaoh under the
  roof was boxes too, and is now a person, a man or a woman as in the game.
- The barge is slightly wider and the cabin narrower, so that there's room for them. There are six benches on each side instead of
  seven oars, because people need more room than boxes.

Code: `src/movement/rowing.js` (what they do, moment by moment), `src/movement/barge-crew.js` (their places, the oars, the
splashes), `bargeLooks` in `src/movement/looks.js`. `tests/barge-crew.test.js` measures that hands stay on the oars, blades are in
the water while they pull, and nothing jumps.
