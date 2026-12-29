// Checks that the map has the shape of the real Egypt, and that nothing stands in the water that was drawn around it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CITY_SPOTS, riverZ, SITE_SPOTS, workSpot } from "../src/map/geography.js";
import { cityLots } from "../src/map/city-lots.js";
import { DESERT_PLACES } from "../src/map/desert-spots.js";
import { easternHills, hillRoom, thebanHill, westernSand } from "../src/map/heights.js";
import { FARM_SPOTS } from "../src/map/land-spots.js";
import { CAMPS, PASTURES, YARDS } from "../src/map/river-life-spots.js";
import { fieldEdge } from "../src/map/river-shape.js";
import { SETTLEMENT_SPOTS } from "../src/map/settlement-spots.js";
import { WOODS } from "../src/map/wood-spots.js";
import {
  ARMS,
  coastAt,
  deltaGreen,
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
  assert.ok(oasisGreen(64, -28.6) > 0.9);
  assert.equal(oasisGreen(64, 28), 0);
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
