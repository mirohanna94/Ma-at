// People on the map don't all look alike: skin, hair, build and clothes.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import * as looks from "../src/movement/looks.js";

const shapes = JSON.parse(
  await readFile(new URL("../src/assets/people/shapes.json", import.meta.url), "utf8"),
);
const NUMBERS = Array.from({ length: 256 }, (_, number) => number);
const CROWDS = {
  workers: (number) => looks.workerLook(number, "farm"),
  "workers at the mine": (number) => looks.workerLook(number, "mine"),
  soldiers: looks.soldierLook,
  townsmen: looks.manLook,
  women: looks.womanLook,
  widows: looks.widowLook,
  children: looks.childLook,
};
const describe = (look) =>
  [
    look.skin.getHexString(),
    ...look.wears.map(({ part, colour, style }) => part + colour.getHexString() + style),
  ].join();

for (const [name, lookOf] of Object.entries(CROWDS)) {
  test(`every part that the ${name} wear has been made`, () => {
    for (const number of NUMBERS) {
      const look = lookOf(number);
      assert.ok(look.body in shapes.parts, look.body);
      look.wears.forEach(({ part }) => assert.ok(part in shapes.parts, part));
    }
  });

  test(`the ${name} don't look alike, and each looks the same every time`, () => {
    assert.ok(new Set(NUMBERS.map((number) => describe(lookOf(number)))).size > 200);
    NUMBERS.forEach((number) => assert.equal(lookOf(number), lookOf(number)));
    NUMBERS.slice(1).forEach((number) =>
      assert.notEqual(describe(lookOf(number)), describe(lookOf(number - 1))),
    );
  });
}

test("there are several sorts of soldier", () => {
  const wearing = (part) =>
    NUMBERS.filter((number) => looks.soldierLook(number).wears.some((worn) => worn.part === part));
  ["man.flap", "man.sash2", "man.feather"].forEach((part) => assert.ok(wearing(part).length > 30, part));
});

test("people who draw soldiers get soldiers, and workers again afterwards", () => {
  const before = looks.workerLook(3, "farm");
  looks.asSoldiers(() => assert.equal(looks.workerLook(3, "farm"), looks.soldierLook(3)));
  assert.equal(looks.workerLook(3, "farm"), before);
});
