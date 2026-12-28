// Checks the stone behind people: blue for the royal family alone, and every stone and paint in the stylesheet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { groundFor, pieceOfStone } from "../src/art/grounds.js";

const others = ["priest", "general", "governor", "vizier", "eyes", "scribe", "doctor", "trader", "folk"];

test("only the royal family has the blue", () => {
  for (const who of ["queen", "kid0", "kin12", "king"]) {
    assert.equal(groundFor(who), "royal");
  }
  for (const who of [...others, "noble3", "holy0", "caller7_thief", "staffcook"]) {
    assert.notEqual(groundFor(who, "Hori"), "royal", who);
  }
});

test("every stone is in the stylesheet, and somebody keeps theirs", async () => {
  const style = await readFile(new URL("../src/page/style.css", import.meta.url), "utf8");
  const names = ["Hori", "Nub", "Tiya", "Pay", "Roma", "Kaya", "Sebi", "Wia"];
  const used = [
    ...others.map((who) => groundFor(who)),
    ...names.map((name) => groundFor("caller1_other", name)),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((city) => groundFor("noble" + city)),
  ];
  for (const ground of new Set(used)) {
    assert.ok(style.includes(`#pic[data-ground="${ground}"]`), ground);
  }
  assert.equal(groundFor("caller1_thief", "Hori"), groundFor("caller99_other", "Hori"));
});

test("everybody at court has a piece of stone of their own, and a new one each season", () => {
  const pieces = ["Hori", "Nub", "Tiya", "Pay", "Roma", "Kaya", "Sebi", "Wia"].map((name) =>
    pieceOfStone(name, 3),
  );
  assert.equal(new Set(pieces).size, pieces.length);
  assert.notEqual(pieceOfStone("Hori", 3), pieceOfStone("Hori", 4));
  assert.ok(pieces.every((piece) => piece >= 0 && piece < 1));
});
