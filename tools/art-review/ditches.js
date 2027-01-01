// The canal behind Edfu with its side ditches, for the review page. See things.js.
import { cutTheWay } from "../../src/canals/woods-in-the-way.js";
import { nearDitch } from "../../src/map/ditch-lines.js";
import { WOODS } from "../../src/map/wood-spots.js";
import { roadOf, roadStore } from "../../src/roads/roads.js";
import { treesAt, woods } from "../../src/rules/acacia.js";
import { atNewFields } from "../../src/movement/crews-in-fields.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { sendCrew } from "../../src/rules/orders.js";
import { isSpecialist } from "../../src/rules/own-trade.js";
import { state } from "../../src/rules/state.js";

const EDFU = 7;
const dug =
  (...ditches) =>
  () => {
    roadStore().list.push({ id: "edfu", done: 1, sand: 0, begun: 1, reign: 1, king: "Pinedjem", ditches });
    cutTheWay("edfu");
    // The builders cut whatever stands where a ditch will run.
    treesAt(EDFU);
    WOODS[EDFU].forEach(({ x, z }, place) => {
      if ([0, 1, 2].some((index) => nearDitch(index, x, z).far < 0.7)) {
        woods().trees[EDFU][place] = -1;
      }
    });
  };
// Between the fields of six people out of three groups.
const middleOfCrews = () => {
  const spots = [0, 1, 2, 3, 4, 5].map((group) => atNewFields(group, 0));
  return [0, 1].map((way) => spots.reduce((sum, spot) => sum + spot[way], 0) / spots.length);
};
const full = { done: 1, green: 1 };
export const DITCH_THINGS = [
  {
    id: "side-ditches",
    group: "land",
    name: "The canal behind Edfu",
    forms: [
      {
        name: "A ditch is finished and the water comes",
        set: dug(full, { done: 0.8 }, { done: 1, green: 0.45 }),
        // The digging goes on when the film begins, and after that the green.
        last: () => Object.assign(roadOf("edfu").ditches[1], full),
        ...{
          at: [74.1, -13.8],
          d: 8.6,
          el: 0.66,
          az: 2.75,
          seconds: 36,
          wait: 30, // the gust that lifts the sand has passed by then
          rate: 12,
        },
      },
      {
        name: "Nobody clears the mud",
        set: dug(full, full, full),
        last: () => roadOf("edfu").ditches.forEach((ditch) => (ditch.green = 0.12)),
        ...{ at: [73, -12.5], d: 15, el: 0.75, az: 3, seconds: 12, rate: 12 },
      },
      { name: "All green", set: dug(full, full, full), at: [73, -12], d: 19, el: 0.8, az: 3.14 },
      { name: "Close", set: dug(full, { done: 0.6 }, full), at: [73.9, -13.2], d: 8, el: 0.55, az: 2.8 },
    ],
  },
  {
    id: "canal-fields",
    group: "land",
    name: "Families make the fields beside a canal",
    forms: [
      ["The first years", 0.1, 0.16, 11],
      ["Close", 0.1, 0.16, 6.5],
      ["The first season", 0, 0.05, 11],
      ["Four years later", 1, 1, 11],
    ].map(([name, fields, later, d]) => ({
      name,
      set: () =>
        roadStore().list.push({
          ...{ id: "karnak", done: 1, sand: 0, fields },
          begun: 1,
          reign: 1,
          king: "Pinedjem",
        }),
      then: () => (roadOf("karnak").fields = later),
      ...{ at: [71.7, d > 8 ? 9 : 10.6], d, el: 0.8, az: 0, seconds: 12, wait: 30, rate: 12 },
    })),
  },
  {
    id: "crews-in-fields",
    group: "land",
    name: "People are sent to open the fields beside a canal",
    forms: [
      ["Three groups", 8.5],
      ["From further away", 11],
    ].map(([name, d]) => ({
      name,
      set: () => {
        roadStore().list.push({
          ...{ id: "karnak", done: 1, sand: 0, fields: 0.12 },
          ...{ begun: 1, reign: 1, king: "Pinedjem" },
        });
        const farmers = cityCrews().filter((crew) => !isSpecialist(crew));
        farmers.slice(-3).forEach((crew) => sendCrew(crew, "newFields"));
      },
      then: () => (roadOf("karnak").fields = 0.3),
      at: middleOfCrews,
      ...{ follows: true, d, el: 0.75, az: 0, seconds: 12, wait: 24, rate: 12 },
    })),
  },
  {
    id: "canal-flow",
    group: "land",
    name: "The river running into a canal",
    forms: [
      ["edfu", 74.7, -6.5, 7],
      ["karnak", 71.7, 8, 7],
      ["karnak", 71.7, 10, 12],
    ].map(([id, x, z, d]) => ({
      name: `${id}, ${d}`,
      set: () => roadStore().list.push({ id, done: 1, sand: 0, begun: 1, reign: 1, king: "Pinedjem" }),
      ...{ at: [x, z], d, el: 0.8, az: z < 0 ? 3.14 : 0, seconds: 8, rate: 15 },
    })),
  },
  {
    id: "canal-mouths",
    group: "land",
    name: "Where canals leave the river",
    forms: [
      ["edfu", 74.7, -4.4],
      ["karnak", 71.6, 5],
      ["memphis", 13.7, 4.5],
      ["arm", 59.3, -4],
      ["fayum", 33.6, -4],
      ["memphis", -1.6, 13.5],
      ["sais", -15, -15.4],
      ["fayum", 29.6, -14.6],
      ["karnak", 71.6, 5, 0],
    ].flatMap(([id, x, z, season = 1]) => [
      {
        name: `${id}, ${x}${season ? "" : ", in the flood"}`,
        set() {
          state.season = season;
          roadStore().list.push({ id, done: 1, sand: 0, begun: 1, reign: 1, king: "Pinedjem" });
        },
        ...{ at: [x, z], d: 9, el: 0.75, az: z < 0 ? 3.14 : 0 },
      },
    ]),
  },
];
