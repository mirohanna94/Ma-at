// A late game in which every canal is dug, every town has grown and every city is large and loves the pharaoh, to see whether
// anything stands in anything else and how much there is to draw. See things.js.
import { cutTheWay } from "../../src/canals/woods-in-the-way.js";
import { CANAL_LINES } from "../../src/map/canal-lines.js";
import { GROWING_SPOTS } from "../../src/map/growing-town-spots.js";
import { roadStore } from "../../src/roads/roads.js";
import { landMemory } from "../../src/rules/land.js";
import { state } from "../../src/rules/state.js";
import { inMemphis, memphisWith } from "./districts.js";

const TOWN_AT = 14;
function everything() {
  for (const id of Object.keys(CANAL_LINES)) {
    roadStore().list.push({ id, done: 1, sand: 0, fields: 1, begun: 1, reign: 1, king: "Pinedjem" });
    cutTheWay(id);
  }
  const towns = Object.keys(GROWING_SPOTS).map((id) => {
    const trade = id.startsWith("helper") ? { trade: "weavers" } : {};
    const size = id.startsWith("helper") ? 10 : TOWN_AT;
    return [id, { size, most: size, idle: 0, since: 1, ...trade }];
  });
  state.growingTowns = { used: {}, list: Object.fromEntries(towns) };
  landMemory().cities.forEach((city) => (city.built = 0.45));
  memphisWith(["builders", "weavers"]);
  state.cities.forEach((city) => (city.colour = { is: "purple" }));
}
const by = (id) => () => [GROWING_SPOTS[id].x, GROWING_SPOTS[id].z];

export const TOGETHER_THINGS = [
  {
    id: "together",
    group: "land",
    name: "Everything at once",
    forms: [
      ["From above", [50, 0], 46, 0.9],
      ["Behind Edfu", by("helper:7"), 13, 0.75],
      ["Behind Thebes", by("helper:4"), 13, 0.75],
      ["On the canal at Memphis", by("canal:memphis"), 13, 0.75],
      ["Memphis from the river", inMemphis(0, 2), 11, 0.4],
      ["Down in Memphis", inMemphis(-2.6, 1.6), 4.6, 0.5],
    ].map(([name, at, d, el]) => ({ name, set: everything, at, d, el })),
  },
];
