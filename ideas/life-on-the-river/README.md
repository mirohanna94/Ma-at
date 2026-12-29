# Life on the river

Asked for by Yousef on 28 December 2026: "The Nile should feel full of life with people constantly moving and working
and milling about throughout the seasons. Interacting with the environment, changing it." Also from that day: a couple
of donkeys leave a mine as the month turns, never a constant line, the same for every city, and a desert that looks
lived in.

What came next, the deep gold mine and a desert that fills in a good reign, is in [desert.md](desert.md).

In the game since 28 December 2026. What people do, and how much of it, was Claude's pick.

![Flood](flood.jpg) ![Sowing](sowing.jpg) ![Harvest](harvest.jpg)

## What people do, and what it changes

| Where            | Flood                                                            | Sowing                                                  | Harvest                                                             |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------- |
| Black land       | Under water. Reed boats fish over it                             | Ploughed or hoed furrow by furrow, a quarter each month | Cut the same way. Stubble, sheaves and a stack at the road are left |
| The bank         | Washing, fetching water, fishing, children and ibises            | The same, and the shaduf lifts water to the fields      | Washing, fetching water, fishing, children and ibises               |
| Brickyards       | Bricks are moulded, laid out to dry and stacked, more each month | The stacks shrink as a storeroom goes up                | The storeroom has a roof. Cows thresh beside it and the heap grows  |
| Masons' yards    | Eight people haul a block to a raft each month, on wet ground    | Blocks are dressed for the next flood                   | The same                                                            |
| Boatyards        | Keel, then ribs                                                  | Ribs                                                    | Planks                                                              |
| Potters, markets | A kiln, pots that pile up through the month, mats by the road    | The same                                                | The same                                                            |
| Open ground      | Herds, firewood, and travellers resting round a fire             | The same                                                | The same                                                            |
| Desert           | Herders' tents, wells, gazelles, and Medjay on patrol            | The same                                                | The same                                                            |

- **As a month turns**, donkeys leave the gold mine and every living city, load a boat and go home. Then the road is
  empty of them until the next month. The mine sends one donkey for each hundred people who dig there, up to four. A
  city sends one to three by its size. A mine that runs dry isn't in the game yet; when it is, it only has to lower
  `mineDonkeys()` in `src/movement/caravans.js`.
- **How many people are out** depends on how content the cities are (`howBusy()` in `src/movement/river-life.js`).
- **Farms, towns and buildings come first.** When one of them takes the land, the yard or herd there is gone.
- **Nobody works beside a city** that an enemy holds or is camped above, and a held city sends no donkeys.
- Everybody still stops to look when the royal barge goes by, and the ibises take off.
- None of it changes the numbers of the game, and nothing new is saved. The work shown comes from the season and month.

## Nothing goes through anything else

The owner of the game saw a boat sail through somebody who stood in the Nile, and a diver who only bobbed up and down (2026-12-29).

- Whatever is tied up or works at the bank asks for a **berth** of its own (`berth()` in `src/movement/river-traffic.js`).
  The royal barge's places are always kept free.
- Whatever sails uses `sail()`. Boats that go south keep to one side and boats that go north to the other. They look a few
  seconds ahead, steer around what is in the way, or wait. Anything new on the river should use one of these two.
- A festival's golden boat comes out only when the river is clear.
- `node tools/river-check/river-check.mjs 80` plays a very busy river in every season and lists what overlaps. Before: 2,348
  seconds in 240. After: about 11, and 5 on the wider river.
- **A wider Nile** (asked for 2026-12-29, tried out in a copy). The river was 1.15 to each side and is now 2.1, so the royal
  barge has the middle and every other boat keeps its own lane between it and the boats at the bank. With the barge sailing,
  no more boats leave their lanes than without it. `WIDER` in `src/map/geography.js` sets how far both banks have moved out,
  with everything that stands on them. Farms, trees and city lots keep their numbers, so saved games look the same. A new
  distance from the river that was measured on the old map needs `fromRiver()`.
- **The divers** (`src/movement/wreck-divers.js`) work from a reed raft beside the wreck. They fill their chests, jump in
  head first, stay out of sight, come up with what the boat carried, swim back and climb out, and the pile on the raft grows.

## What it costs to draw

At the usual zoom the map draws about a third more than before (755,000 triangles became 1,009,000 in a grown game). Since then nobody
is left out from high up; see [the desert and the whole map](desert.md). It hasn't been tried on a real phone.

## Where it comes from

The jobs follow tomb paintings and models: ploughing with cows and sowing behind (Sennedjem), reaping, threshing with
cattle and winnowing (Menna, Nakht), brickmaking (Rekhmire), hauling on a sledge with a man wetting the ground
(Djehutihotep), boatbuilding (Ti), and the shaduf (Ipuy).
