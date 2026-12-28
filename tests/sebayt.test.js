// The Sebayt: every page says what is real, names a source, and can be opened by playing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { KINDS, PAGES, PARTS } from "../src/text/sebayt.js";
import { FIRST_PAGES, pagesIn } from "../src/rules/sebayt.js";

test("every page is complete", () => {
  assert.equal(new Set(PAGES.map((page) => page.id)).size, PAGES.length, "two pages share an id");
  for (const page of PAGES) {
    assert.ok(page.real, `${page.id} says nothing real`);
    assert.ok(PARTS[page.part], `${page.id} is in no part`);
    assert.ok(page.from.length, `${page.id} has no source`);
    page.from.forEach(({ t, u }) => assert.ok(t && u.startsWith("https://"), `${page.id} has a bad source`));
    assert.ok(!page.wall || existsSync(`public/walls/${page.wall}.webp`), `no picture for ${page.id}`);
    for (const { key } of KINDS) {
      assert.doesNotMatch(page[key] || "", /\u2014|camel/i, `${page.id} breaks a rule of wording`);
    }
  }
});

test("every page is open at the start or brought up by words in the game", () => {
  const words = ["src/text", "src/events", "src/rules", "src/matters", "src/invasion"]
    .flatMap((folder) => readdirSync(folder).map((file) => `${folder}/${file}`))
    .filter((file) => !file.endsWith("/sebayt.js"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const missing = PAGES.filter((page) => page.opens !== "always" && !page.who && !page.opens.test(words)).map(
    (page) => page.id,
  );
  assert.deepEqual(missing, []);
});

test("words and people bring up their pages", () => {
  assert.deepEqual(pagesIn("Two of my Medjay were drinking at Thebes."), ["medjay"]);
  assert.ok(pagesIn("Sit here in the light.", "doctor").includes("grain-test"));
  assert.deepEqual(pagesIn("Good morning, Pharaoh."), []);
  assert.ok(FIRST_PAGES.includes("sebayt"));
});
