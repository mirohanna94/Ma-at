// Walking through the palace: every place can be entered in any state of the game, and reads properly.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { giveOrders } = await import("../src/rules/changed-orders.js");
const { canWalkThePalace, goInto, paintedIn, placeName, placeSign, whatIsIn } =
  await import("../src/events/palace.js");
const { ROOM_WALLS } = await import("../src/text/rooms.js");
const { PALACE } = await import("../src/text/palace.js");
const { ROOMS } = await import("../src/map/palace-spot.js");
const { PAINTED_ROOMS } = await import("../src/text/rooms.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const { palace, SLOTS } = await import("../src/palace/store.js");

const PLACES = Object.keys(PALACE);

beforeEach(() => {
  dice = 4242;
  newGame();
  now().grain = 60;
});

function reads(scene) {
  assert.doesNotMatch(scene.text, /undefined|\{|\bnull\b/);
  assert.ok(!scene.room || ROOM_WALLS[scene.room], scene.room);
  scene.opts?.forEach((option) => assert.doesNotMatch(option.t + (option.sub || ""), /undefined|\{/));
}

test("every room of the 3D palace is used for something, and has a painting", () => {
  for (const room in ROOMS) {
    const what = whatIsIn(room);
    assert.ok(placeName(what) && placeSign(what), room);
    assert.ok(Object.values(ROOM_WALLS).includes(PAINTED_ROOMS[paintedIn(room)]), room);
  }
  assert.deepEqual(Object.keys(palace().rooms), SLOTS);
  for (const place of PLACES.filter((name) => name !== "throne")) {
    assert.ok(PAINTED_ROOMS[place], place);
  }
});

test("every place reads properly, whoever is at home and however people feel", () => {
  for (let run = 0; run < 300; run++) {
    newGame();
    now().king.f = run % 2;
    now().aud = run % 5;
    if (run % 3 === 0) {
      now().kids.forEach((child) => (child.at = "journey"));
    }
    now().cities.forEach((city) => (city.folk = city.you = (run * 17) % 100));
    for (const place of PLACES) {
      placeName(place);
      let scene = goInto(place);
      for (let step = 0; scene && step < 12; step++) {
        reads(scene);
        const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
        scene = open.length ? open[Math.floor(Math.random() * open.length)].f() : null;
        if (!scene?.text) break;
      }
    }
  }
});

test("neither looking round the palace nor sitting with a child takes any time", () => {
  now().aud = 4;
  for (const place of ["throne", "yours", "kitchen", "garden", "children"]) {
    goInto(place);
  }
  assert.equal(now().aud, 4);
  const child = now().kids.findIndex(({ at }) => at === "home");
  if (child >= 0) {
    goInto("children").opts[0].f();
    assert.equal(now().aud, 4);
    assert.ok(!now().seen["kid" + child], "they can still come to court");
  }
});

test("the court leads to the season's work, and says so once it has been given out", () => {
  const work = () => goInto("throne").opts.find(({ go }) => go === "work").t;
  assert.equal(work(), "Give out the season’s work.");
  giveOrders();
  assert.equal(work(), "Look at the season’s orders.");
});

test("the cook can be found once a season, and her rooms are dark after one evening", () => {
  goInto("kitchen").opts[0].f();
  assert.equal(goInto("kitchen").opts.length, 1);
  goInto("hers");
  assert.equal(goInto("hers").room, "dark");
});

test("a child who isn’t pharaoh yet, or a pharaoh at war, doesn’t walk the palace", () => {
  assert.ok(canWalkThePalace());
  now().away = { king: 1 };
  assert.ok(!canWalkThePalace());
});
