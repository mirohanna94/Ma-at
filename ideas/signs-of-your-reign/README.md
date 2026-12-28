# Signs of your reign

**Status:** the idea is approved. The verdict on the mock-up was “the right idea, but times a million”, so it is being
built into the game itself across all of Egypt. That version is waiting for a verdict.

## In the game

`src/rules/land.js` decides what the land remembers, and changes no other number in the game. `src/map/land-spots.js` says
where things can stand, `src/art/land-marks.js` turns the memory into a list of things, `src/art/living-land.js` makes them
rise and sink, and `src/ui/land-news.js` shows what changed at the end of a season. The words are in `src/text/land.js`.

| Place                     | Grows                                                                                          | Left alone                                |
| ------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Farms                     | 132 of them, spreading from the three fields. A village after 4½ years of work                 | Weeds, then empty, ruined, under sand     |
| Canals                    | Ten ditches, with green land and palms beyond the fields                                       | They fill with sand                       |
| Cities                    | Up to 46 houses and shops outside the walls, by how the people live and what they think of you | Houses empty and fall in, outermost first |
| Quarry                    | Six shelves cut into the granite, huts, an unfinished obelisk                                  | It stays cut                              |
| Mine                      | Six shafts, waste heaps, huts, and donkeys carrying gold to the river                          | Sand, then ruined huts                    |
| Vineyard, ovens, barracks | More rows, a press; more ovens and bakers’ houses; tents, houses, a wall, towers               | The vines die                             |
| Monuments                 | The masons’ own village beside the building site                                               | It empties when the work ends             |
| Stores                    | Open grain bins, stone blocks, gold and wine beside the palace show exactly what you have      |                                           |

The open bins hold 10 grain each and replace the domed silos.

`node tools/land-over-time.mjs` plays with the advisers’ plans. Over five games there were about 34 farms after two years,
70 after four, and after eight years some 70 farms and 60 villages. By year twelve nearly every farm is a village. Farms
open at three or four a season in a field with all its hands, because at one a season nothing looked different from one
turn to the next. A farm takes four and a half years to become a village, because at seven years most reigns ended before
the first one appeared.

## The mock-up

Open `index.html` to watch ten sample years. `rules.js` holds growth and neglect, `land.js`
draws it, and `reign.js` is the sample.

## Approved

- Farmhouses on worked farms, grain you can see in store, a mine where gold is dug, and a new mark every turn.

## Proposed in the mock-up

- **Farms:** a reed hut, a farmhouse after 1 working season, palms and animals after 2, a second house after 6 and a
  village after 12. Left alone, weeds come after 1 season, the house goes dark after 3 and the roof falls in after 6. The
  flood doesn't count.
- **Grain:** open bins that hold 12 grain each, and people queuing when it runs low.
- **Mine:** the hill is cut deeper with each season dug. Sand fills it when it is left.
- **Army:** shown as tents.
- Labels at the end of each season say what changed.

The food and harvest numbers are placeholders.

[Open the page online](https://claude.ai/artifact/K91hvKCaVVGrJTnyECCQZA) (private)
