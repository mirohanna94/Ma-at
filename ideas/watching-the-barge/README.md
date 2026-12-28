# Watching the barge

When the royal barge sails, people along the river notice.

![The crowd at the dock of Bubastis](bubastis.jpg)

**Asked for:** children wave at the barge as it passes, and workers stop to watch it go. People come up to the dock as it
passes, and don't just stand along the whole river. The trip home is slower, so that the season can be seen changing.

**Built on a branch:**

- Every city has a stone dock. When the barge is coming, three children run onto it from beside the wall and wave,
  townspeople come out of the gate, and farmers walk over from the fields nearby. When it has gone, they all go home.
  The children have shaved heads and a sidelock, as in the tombs. Palace people meet the barge at its own dock.
- Workers further off put their work down and turn to follow it. A few shade their eyes or wave. Soldiers stand at attention.
- People sent to fields on the other bank cross in reed boats instead of wading (`src/movement/ferries.js`).
- Nobody comes out in a city that hates the pharaoh or is rioting. This is one more way to see how a city feels.
- The trip home at the end of a season takes about twice as long. The crops change as the barge reaches them, and the
  flood and the grass change slowly along the way (`src/movement/season-turn.js`).
- A child and the partner talk on the way home, in a small panel with their face. What they say fits the season, what the
  boat is passing and who they are, and somebody who has turned cold doesn't admire the view. Lines are in
  `src/text/on-the-water.js`, and `src/rules/on-the-water.js` picks them. They change nothing in the game. Asked for on
  2026-12-28; the lines are waiting for a verdict.

It uses the [serious workers](../serious-workers/).

**Proposed:** each pharaoh names their barge. Real ones had names, such as Sneferu's "Praise of the Two Lands" and
Amenhotep III's "Shining Sun-disc".

Code: `src/movement/barge-watchers.js`, `src/movement/noticing.js` and the watching poses in `src/movement/poses.js`.
