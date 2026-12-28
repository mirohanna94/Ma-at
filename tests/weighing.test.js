// The hall of the weighing has all its pictures, and the scribe writes about the pharaoh rather than to them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { inScribesWords } from "../src/text/scribe-words.js";

test("every picture in the hall is there and used", async () => {
  globalThis.matchMedia ??= () => ({ matches: false });
  const { HALL_PICTURES } = await import("../src/ui/weighing-scene.js");
  const pictures = readdirSync("public/hall").map((file) => file.replace(".webp", ""));
  assert.deepEqual([...HALL_PICTURES].sort(), pictures.sort());
});

test("the scribe says his or her, not your", () => {
  const his = (text) => inScribesWords(text, 0);
  assert.equal(his("Your oath is kept."), "His oath is kept.");
  assert.equal(inScribesWords("Your oath is kept.", 1), "Her oath is kept.");
  assert.equal(his("You broke a plot before it broke you."), "He broke a plot before it broke him.");
  assert.equal(
    his("Any rules Sais now. The crowd chose, and you agreed."),
    "Any rules Sais now. The crowd chose, and he agreed.",
  );
  assert.equal(his("Any eats your food before you do now."), "Any eats his food before he does now.");
  assert.equal(inScribesWords("They’ve named the canal after you.", 1), "They’ve named the canal after her.");
});

test("no note in the rules or events leaves a you in the book", () => {
  for (const folder of ["src/events", "src/rules"]) {
    for (const file of readdirSync(folder)) {
      for (const [, text] of readFileSync(`${folder}/${file}`, "utf8").matchAll(/\bnote\(([^;]*?)\);/g)) {
        assert.doesNotMatch(inScribesWords(text, 0), /\b(you|your|yours|yourself)\b/i);
      }
    }
  }
});
