// Checks that the map has the shape of the real Egypt, and that nothing stands in the water that was drawn around it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { beforeIsland, CITY_SPOTS, riverZ, SITE_SPOTS, workSpot } from "../src/map/geography.js";
import { cityLots } from "../src/map/city-lots.js";
import { DESERT_PLACES } from "../src/map/desert-spots.js";
import { easternHills, hillRoom, thebanHill, westernSand } from "../src/map/heights.js";
import { FARM_SPOTS, FIRST_FARM_SPOTS, freeLand, OSIRIS_SPOT, wasFreePlain } from "../src/map/land-spots.js";
import {
  CAMPS,
  PASTURES,
  YARDS,
  PLOT_DEPTH,
  PLOT_LENGTH,
  PLOT_START,
  PLOTS,
} from "../src/map/river-life-spots.js";
import { fieldEdge, riverHalfWidth, standsOnIsland } from "../src/map/river-shape.js";
import { SETTLEMENT_SPOTS } from "../src/map/settlement-spots.js";
import { WOODS } from "../src/map/wood-spots.js";
import {
  ARMS,
  coastAt,
  deltaGreen,
  dryStretch,
  farFromStreams,
  FAYUM,
  fayumGreen,
  isDry,
  OASES,
  oasisGreen,
  outInRedSea,
} from "../src/map/waters.js";

test("nothing stands in the arms of the river or in the lake", () => {
  const houses = Object.values(SETTLEMENT_SPOTS).flatMap((town) => town.houses);
  const things = [
    Object.values(FARM_SPOTS),
    Object.values(WOODS),
    houses,
    YARDS,
    PASTURES,
    CAMPS,
    DESERT_PLACES,
  ];
  for (const { x, z } of things.flat(2)) {
    assert.ok(isDry(x, z, 0.25), `something stands in the water at ${x}, ${z}`);
    assert.ok(outInRedSea(x, z) < 0, `something stands in the Red Sea at ${x}, ${z}`);
    assert.ok(x > coastAt(z), `something stands in the sea at ${x}, ${z}`);
  }
  CITY_SPOTS.forEach((city, index) => {
    const { buildings, statues, wall } = cityLots(index);
    for (const { x, z } of [...buildings, ...statues, ...wall]) {
      assert.ok(farFromStreams(x, z) > 0, `${city.n} would build in the water at ${x}, ${z}`);
    }
  });
  for (const site of Object.values(SITE_SPOTS).filter(({ d }) => d !== "ch" && d > 2)) {
    assert.ok(isDry(site.x, riverZ(site.x) + site.s * site.d, 0.8), site.n);
  }
});

test("farm roads and the strips of wheat between them lie on dry land from end to end", () => {
  for (const { x, side } of PLOTS) {
    const z = riverZ(x) + side * (riverHalfWidth(x) + PLOT_START + PLOT_DEPTH / 2);
    assert.ok(
      [-1, 0, 1].every((end) => isDry(x + (end * PLOT_LENGTH) / 2, z, 0.3)),
      `wheat in the water at ${x}`,
    );
  }
  let moved = 0;
  for (const { x, side } of FARM_SPOTS.delta.filter(({ row }) => row <= 0)) {
    const zAt = (at) => riverZ(at) + side * (fieldEdge(at) + 1.02);
    const at = dryStretch(x, zAt, 1);
    moved += at !== x;
    assert.ok(at === null || [-1, 0, 1].every((end) => isDry(at + end, zAt(at + end))), `a road at ${x}`);
  }
  assert.ok(moved > 0);
});

test("the Delta is a fan: narrow by Memphis, wide at the sea, and every arm reaches the coast", () => {
  const width = (x) => [...Array(70).keys()].filter((i) => deltaGreen(x, i - 35) > 0.5).length;
  assert.equal(width(4), 0);
  assert.ok(width(-3) < width(-10) && width(-10) < width(-20));
  assert.ok(width(-20) > 40);
  for (const { line } of ARMS) {
    const [x, z] = line.at(-1);
    assert.ok(x < coastAt(z));
  }
});

test("the Fayum is west of the river by Shedet, and the oases are in the western desert", () => {
  const { x, z } = SETTLEMENT_SPOTS.crocodilopolis;
  assert.ok(fayumGreen(x, z - 2) > 0.9);
  // It lies by itself: there is a band of sand between it and the fields, and only the channel crosses it.
  for (const at of [22, 25, 28]) {
    const fields = riverZ(at) - fieldEdge(at);
    assert.ok(
      [1, 2, 3].every((away) => fayumGreen(at, fields - away) === 0),
      `no sand at ${at}`,
    );
  }
  assert.ok(FAYUM.z - FAYUM.deep > OASES.find(({ id }) => id === "bahariya").z + 5);
  const kharga = OASES.find(({ id }) => id === "kharga");
  assert.ok(oasisGreen(kharga.x, kharga.z) > 0.9);
  assert.equal(oasisGreen(kharga.x, -kharga.z), 0);
});

test("the hills are in the east, on the way to the Red Sea, and the west is sand", () => {
  let east = 0;
  let west = 0;
  for (let x = 0; x < 100; x += 0.5) {
    for (let away = 12; away < 32; away += 0.5) {
      east = Math.max(east, easternHills(x, riverZ(x) + away));
      west = Math.max(west, westernSand(x, riverZ(x) - away));
    }
    assert.ok(outInRedSea(x, 95) > -60);
  }
  assert.ok(east > 3 && west < 1, `${east} in the east and ${west} in the west`);
  assert.ok(thebanHill(65, riverZ(65) - 15) > 0.5, "the hill where the pharaohs are buried");
});

test("mines and desert wells keep level ground around them", () => {
  for (const { x, z } of [workSpot("mine"), workSpot("copper"), ...DESERT_PLACES]) {
    assert.equal(z > riverZ(x) ? hillRoom(x, z) : 0, 0);
  }
});

const middleOf = (id) => CITY_SPOTS.find((city) => city.id === id).x;

test("the cities stand along the river in their real order, with room between those on the same bank", () => {
  const order = ["sai", "bub", "mem", "her", "hrm", "abd", "wst", "edf", "ele"];
  const places = order.map(middleOf);
  assert.deepEqual(
    places,
    [...places].sort((one, other) => one - other),
  );
  for (const bank of [-1, 1]) {
    const along = CITY_SPOTS.filter((city) => city.s === bank && !standsOnIsland(city.x, riverZ(city.x))).map(
      (city) => city.x,
    );
    along
      .sort((one, other) => one - other)
      .slice(1)
      .forEach((x, i) => assert.ok(x - along[i] > 8, `cities at ${along[i]} and ${x} touch`));
  }
});

// Free ground, or ground that was kept for something before the move too.
const notNewlyBuiltOn = ({ x, z }) => freeLand(x, z, 0.3) || !wasFreePlain(x, beforeIsland(x, z), 0.3);

test("farms and trees kept their numbers when Abydos moved, and none stands in a city or on the ground of Osiris", () => {
  for (const [field, farms] of Object.entries(FARM_SPOTS)) {
    assert.equal(farms.length, FIRST_FARM_SPOTS[field].length);
    farms.forEach((farm, i) => {
      assert.equal(farm.side, FIRST_FARM_SPOTS[field][i].side);
      assert.ok(notNewlyBuiltOn(farm), `${field} farm ${i} stands on kept ground`);
    });
  }
  for (const [wood, trees] of Object.entries(WOODS)) {
    trees.forEach((tree, i) => assert.ok(notNewlyBuiltOn(tree), `tree ${i} of ${wood}`));
  }
  assert.equal(freeLand(OSIRIS_SPOT.x, OSIRIS_SPOT.z, 0), false);
  const { buildings, statues, wall } = cityLots(CITY_SPOTS.findIndex((city) => city.id === "abd"));
  for (const lot of [...buildings, ...statues, ...wall]) {
    const beside = Math.abs(lot.x - OSIRIS_SPOT.x) > 0.75 || Math.abs(lot.z - OSIRIS_SPOT.z) > 0.85;
    assert.ok(beside, "Abydos would build on Osiris");
  }
});
