// Where a canal can run to a town that grew far from the river (src/growing-towns/). Each keeps clear of the mines, the cities and
// the other canals. Three mining towns have none, because there are mines and rock all the way between them and the river.
// Only the cliffs and the wild animals keep clear of these lines, so they aren't in canal-lines.js. Saved games keep only how far each has come.
import { riverZ } from "./geography.js";
import { riverHalfWidth } from "./river-shape.js";

const fromBank = (x, side) => [x, riverZ(x) + side * (riverHalfWidth(x) - 0.2)];

// `after` is the canal that it branches off, which has to be there first.
const RUNS = {
  "mine:first": {
    line: [fromBank(34.5, 1), [34.5, 15.5], [34.5, 18.4], [37, 19.2], [42.6, 23.6]],
  },
  "mine:copper": { line: [fromBank(22, 1), [22, 13], [21.6, 16], [23.4, 18.6], [24.2, 22]] },
  // Off the one to the first mine, where that turns.
  "mine:west": {
    line: [
      [34.7, 18],
      [33, 20],
      [30.3, 22.8],
      [29.5, 24.7],
    ],
    after: "to:mine:first",
  },
  "mine:thebes": {
    line: [
      [64.8, 22.2],
      [65, 24],
      [66.4, 26],
      [68, 26.2],
      [69.5, 27.7],
    ],
    after: "karnak",
  },
  "mine:south": {
    line: [
      fromBank(98, 1),
      [98.2, 7],
      [98.5, 10.5],
      [97.8, 13.5],
      [92.8, 19.3],
      [90.6, 20.2],
      [88.5, 24.3],
      [86, 26.4],
      [82.7, 26.4],
    ],
  },
  "mine:far": {
    line: [fromBank(108, 1), [109, 5.5], [109.5, 11.5], [110.3, 13], [110.3, 18], [108.6, 20], [108.4, 22.2]],
  },
  // Out of the lake in the Fayum.
  "stop:libya": {
    line: [
      [19.7, -24.7],
      [18, -26],
      [11.5, -26.5],
      [7, -27.5],
      [3.3, -28.4],
    ],
  },
  "stop:coast": {
    line: [
      [-13.6, 25.8],
      [-12, 27.5],
      [-12, 29],
      [-11.2, 31.6],
      [-7.3, 33.5],
    ],
  },
  "stop:kush": { line: [fromBank(89.5, 1), [89.8, 5.5], [89.5, 8.7]] },
  "fort:libya": {
    line: [
      [-12.6, -28.4],
      [-6, -35],
      [-5, -35.4],
      [-2.1, -38.2],
    ],
    after: "sais",
  },
  "fort:coast": {
    line: [
      [-16.1, 26.3],
      [-15.4, 28],
      [-15.5, 38],
    ],
  },
  "fort:kush": { line: [fromBank(101.2, 1), [100.8, 5], [100.6, 8], [100.5, 10.4]] },
};

const lengthOf = (line) =>
  line.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - line[i][0], z - line[i][1]), 0);
const AS_LONG_AS_ANOTHER = 20; // on the map. A canal of this length is as much work as the one behind Edfu
const SHORTEST = 0.4;

export const canalTo = (town) => "to:" + town;
/** By the id of the canal: { town, after, line, long }. `long` is how much work it is, as in src/roads/roads.js. */
export const TOWN_CANALS = Object.fromEntries(
  Object.entries(RUNS).map(([town, { line, after }]) => [
    canalTo(town),
    {
      town,
      after,
      line,
      long: Math.max(SHORTEST, Math.round((lengthOf(line) / AS_LONG_AS_ANOTHER) * 10) / 10),
    },
  ]),
);
export const TOWN_CANAL_LINES = Object.fromEntries(
  Object.entries(TOWN_CANALS).map(([id, { line }]) => [id, line]),
);
