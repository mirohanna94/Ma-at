// Every wall the game can show has its picture.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { CITIES } from "../src/text/cities.js";
import { BUILDINGS } from "../src/text/places.js";
import { buildingWall, everyWall, templeWall } from "../src/text/walls.js";

const exists = (name) => assert.ok(existsSync(`public/walls/${name}.webp`), `no picture for ${name}`);

test("every temple, building and scene has its wall", () => {
  CITIES.forEach((city) => exists(templeWall(city.id)));
  for (const type in BUILDINGS) {
    for (let reign = 1; reign <= 5; reign++) {
      exists(buildingWall({ type, r: 1 }, reign));
      const later = { k: "", r: 2 };
      exists(buildingWall({ type, r: 1, hacked: later }, reign));
      exists(buildingWall({ type, r: 1, over: later }, reign));
      exists(buildingWall({ type, r: 1, over: later, hacked: later }, reign));
    }
  }
  for (const folder of ["src/events", "src/rules"]) {
    for (const file of readdirSync(folder)) {
      for (const [, name] of readFileSync(`${folder}/${file}`, "utf8").matchAll(/wall: "([\w-]+)"/g)) {
        exists(name);
      }
    }
  }
});

test("every wall picture is loaded early", () => {
  const pictures = readdirSync("public/walls").map((file) => file.replace(".webp", ""));
  assert.deepEqual(everyWall().sort(), pictures.sort());
});
