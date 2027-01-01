// The Sebayt: every page says what is real, names a source, and can be opened by playing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { KINDS, PAGES, PARTS } from "../src/text/sebayt.js";
import { visit } from "../src/events/audiences.js";
import { newGame } from "../src/rules/new-game.js";
import { FIRST_PAGES, isHidden, pageOfStory, pagesIn } from "../src/rules/sebayt.js";
import { state } from "../src/rules/state.js";
import { SCRIBE_STORIES } from "../src/text/stories.js";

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

test("every page that isn’t one of the scribe’s is open at the start or brought up by words in the game", () => {
  const words = [
    "src/text",
    "src/events",
    "src/rules",
    "src/matters",
    "src/invasion",
    "src/mines",
    "src/roads",
    "src/canals",
    "src/families",
    "src/festival",
    "src/guilds",
    "src/writings",
  ]
    .flatMap((folder) => readdirSync(folder).map((file) => `${folder}/${file}`))
    .filter((file) => !file.endsWith("/sebayt.js"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const missing = PAGES.filter(
    (page) => !page.story && page.opens !== "always" && !page.who && !page.opens.test(words),
  ).map((page) => page.id);
  assert.deepEqual(missing, []);
});

test("words and people bring up their pages", () => {
  assert.deepEqual(pagesIn("Two of my Medjay were drinking at Thebes."), ["medjay"]);
  assert.ok(pagesIn("Sit here in the light.", "doctor").includes("grain-test"));
  assert.deepEqual(pagesIn("Good morning, Pharaoh."), []);
  assert.ok(FIRST_PAGES.includes("sebayt"));
});

test("a story stays hidden until the scribe has told it in this game", () => {
  newGame();
  const stories = Object.keys(SCRIBE_STORIES);
  const hidden = () => stories.filter((story) => isHidden(pageOfStory(story)));
  assert.deepEqual(hidden(), stories);
  // The words of a story, from anybody else, don't open it.
  for (const { t, h, how } of Object.values(SCRIBE_STORIES)) {
    assert.ok(pagesIn(t + h + how).every((id) => !isHidden(id)));
  }
  const { story } = visit("scribe");
  assert.deepEqual(
    hidden(),
    stories.filter((other) => other !== story),
  );
  state.TK = {}; // as at the start of each reign
  assert.ok(!isHidden(pageOfStory(story)), "forgotten by the next reign");
  newGame();
  assert.deepEqual(hidden(), stories, "still open in a new game");
});

test("no other page gives one of the scribe's stories away", () => {
  for (const page of PAGES.filter((item) => !item.story)) {
    assert.notEqual(page.part, "stories", `${page.id} is listed with the stories`);
    assert.doesNotMatch(
      JSON.stringify(page),
      /tiye|harem|akhenaten|hatshepsut|kadesh|pepi|amenemh|strike/i,
      `${page.id} gives a story away`,
    );
  }
});
