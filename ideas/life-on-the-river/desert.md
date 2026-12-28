# The whole map alive, and a gold mine deep in the desert

Asked for by Yousef on 28 December 2026: "Are mines going _deep_ into desert?" and "I want the whole map to feel alive
during a successful reign". Later that day, about people vanishing when the map is zoomed out: they should stay visible,
or fade if they really must go.

Not in the game yet: a test copy came first. The places, their order and all the numbers are Claude's pick.

![The desert in a good reign](desert-good.jpg) ![The same desert after a bad one](desert-bad.jpg)

## The gold mine

It stood 7 steps from the river, just past the fields. Now it is 21 steps out, between red cliffs. A track winds from
behind the rocks down to the bank, past two wells. As the mine grows, the track gets thorn trees, a store at the river
end and a watchtower. Water is carried up from the well for as long as anybody digs, and the monthly donkeys walk the
whole way. The land where the mine used to be stays free of farms, so no farm in a saved game moves.

## What a good reign does

- **Ten places in the far desert** fill one after the other, on both sides: wells, springs in the west, Medjay posts and
  traders from the south. Each starts with a well and a tent, then gets trees and huts, then a garden or animals, and is
  finished with a shrine, a watchtower or a market.
- **Traders** cross the desert as the month turns, up to five companies.
- **The god comes out of the temple** in a golden boat in the second month of the flood and of the harvest, in cities
  where people are content (64 of 100 or more).
- **Flocks of birds** cross the country, one in a bad reign and up to seven in the best.

## What a bad reign does

The desert empties from the outside in, faster than it filled. Huts fall in, sand covers the wells, and only the piles of
stones along the ways are left. Vultures turn above a city that is dead or in despair (below 30 of 100). Nothing here
changes the numbers of the game.

## How fast

`src/rules/desert.js` compares how content the cities are, and how much farmland is lived in, with how far the desert has
come. It fills by at most 2 of 30 steps a season and empties by at most 5. Results of `node tools/desert-over-time.mjs 40`:

| Season | Random answers: desert lived in | Cities kept happy: desert lived in |
| -----: | ------------------------------: | ---------------------------------: |
|      3 |                             20% |                                20% |
|      6 |                             40% |                                40% |
|      9 |                             53% |                                60% |
|     12 |                             60% |                                80% |
|     15 |                             57% |                               100% |
|     30 |                             33% |                                67% |

So a good pharaoh sees all of it after about five years, and a careless one sees about half of it come and then go.

## People from high up

People used to vanish all at once above a certain height, and there were never more than 430. Now nobody is left out. The
nearest are drawn joint by joint, and the rest as small whole figures of a hundred triangles, up to 3,000. The change is
made a few people at a time while they are about 12 pixels tall. From very high they are drawn up to 1.6 times their size.
The whole of a full Egypt has about 850 people, and costs no more to draw than the usual view.

## Where it comes from

The mine follows the oldest map of a gold mine, the Turin papyrus, with its road, well and miners' houses. Jars left in
the sand and piles of stones really marked the desert ways. The two festivals are Opet, in the flood, and the Beautiful
Festival of the Valley, in the harvest. These come from general knowledge and were not looked up again.
