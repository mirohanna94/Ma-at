// Poems and tales from a guild of scribes: how they come, how they're read, and lands abroad that ask for a copy.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
let dice = 7;
let fixed = null;
Math.random = () => fixed ?? (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf, guildsOf } = await import("../src/guilds/guilds.js");
const { laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { papyrus } = await import("../src/rules/papyrus.js");
const { nubia } = await import("../src/lands/nubia.js");
const { libya } = await import("../src/lands/libya.js");
const { canaan } = await import("../src/lands/canaan.js");
const { landPerson } = await import("../src/lands/all-lands.js");
const { eveningScroll, readAlone, theyBringIt, writingPassesSeason } =
  await import("../src/writings/scenes.js");
const { landsAskForScrolls, theyAsk } = await import("../src/writings/asked-for.js");
const { pagesOf, worksHere, writings, YEARS_FOR_ONE } = await import("../src/writings/writings.js");
const { ENDS_OF_DOOMED, pagePicture, WORK_IDS, WORKS } = await import("../src/writings/works.js");
const { ASKED, BRINGING, BRINGS, EVENING, HEARD, LANDS } = await import("../src/writings/talk.js");
const game = await import("../src/rules/state.js");
const now = () => game.state;
const scribes = () => guildsOf("scribes")[0];

function start() {
  fixed = null;
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], log: [], turn: 12, season: 0, gold: 10, grain: 200, cedar: 0 });
  delete now().childhood;
  cityCrews().forEach((crew) => {
    delete crew.guild;
    delete crew.place;
    crew.men = 200;
  });
  now().guilds.list = [];
  makeGuildOf(cityCrews()[0], "scribes");
  scribes().how = "thriving";
  papyrus().n = 20;
}
const seasons = (count) => {
  for (let season = 0; season < count; season++) {
    now().turn++;
    writingPassesSeason();
  }
};
const choose = (scene, t) => {
  const found = scene.opts.find((one) => one.t === t);
  assert.ok(found, `no “${t}” in: ${scene.opts.map((one) => one.t).join(" / ")}`);
  assert.ok(!found.ok || found.ok(), `“${t}” can’t be chosen`);
  return found.f();
};
function comesBack(months) {
  const { q } = now();
  q.length = 0;
  for (let month = 0; month < months && !q.length; month++) {
    matterStore().month++;
    laterPassesMonth();
  }
  return q[0];
}

test("a guild of scribes that does well for years brings a scroll, and then another", () => {
  start();
  seasons(YEARS_FOR_ONE * 3 - 1);
  assert.equal(now().q.length, 0);
  seasons(1);
  assert.deepEqual(worksHere(), ["songs"]);
  assert.equal(now().q[0].text, BRINGS.songs.open);
  seasons(YEARS_FOR_ONE * 3 * 20);
  assert.deepEqual(worksHere(), WORK_IDS, "each comes once, and then there are no more");
});

test("a school, or a guild that goes short, writes nothing, and what was begun is kept", () => {
  start();
  seasons(4);
  scribes().how = "struggling";
  seasons(12);
  assert.equal(writings().worked, 4);
  scribes().how = "thriving";
  scribes().school = 1;
  seasons(12);
  assert.equal(writings().worked, 4);
  delete scribes().school;
  now().away = { king: 1 };
  seasons(12);
  assert.equal(worksHere().length, 0, "it waits until the pharaoh is home");
  now().away = null;
  seasons(1);
  assert.equal(worksHere().length, 1);
});

test("every work can be brought, read and heard at home, and its pictures are there", () => {
  start();
  now().pers.queen ??= { n: "Nofret", tr: [1, 1, 1, 1, 1] };
  for (const work of WORK_IDS) {
    writings().have.push(work);
    const reading = choose(theyBringIt({ guild: scribes(), work }), BRINGING.read);
    assert.equal(reading.read.pages.length, WORKS[work].passages.length);
    assert.equal(new Set(reading.read.pages.map(({ key }) => key)).size, reading.read.pages.length);
    assert.ok(reading.read.done({ longest: WORKS[work].passages[0].key, at: 0 }).text);
    assert.ok(reading.read.done({ longest: null, at: 1 }).text);
    assert.ok(HEARD[work] && EVENING.heard[work].any);
    let gained = null;
    const [ask] = eveningScroll((mood, text, L) => ((gained = L), { mood, text }));
    const again = () =>
      choose(ask.f(), WORKS[work].n + ".").read.done({ longest: WORKS[work].passages[0].key });
    again();
    const first = gained;
    assert.equal(again().text, EVENING.again);
    assert.ok(first > gained);
    assert.equal(readAlone(work).read.done({ longest: null }), null);
  }
  for (let page = 0; page < 8; page++) {
    assert.ok(existsSync("public/" + pagePicture(page) + ".webp"));
  }
});

test("the doomed prince ends as the pharaoh wants", () => {
  start();
  writings().have.push("doomed");
  const scene = () =>
    choose(theyBringIt({ guild: scribes(), work: "doomed" }), BRINGING.read).read.done({ longest: "doom" });
  choose(scene(), BRINGING.end.leave);
  assert.equal(pagesOf("doomed").length, WORKS.doomed.passages.length);
  choose(scene(), BRINGING.end.dog);
  assert.equal(pagesOf("doomed").at(-1), ENDS_OF_DOOMED.dog);
});

test("a land asks for a scroll, a copy costs papyrus, and a gift comes back months later", () => {
  for (const [land, store] of Object.entries({ nubia, libya, canaan })) {
    start();
    Object.assign(store(), { met: 1, tie: 50 });
    writings().have.push("sinuhe");
    fixed = 0;
    landsAskForScrolls();
    fixed = null;
    const [scene] = now().q;
    assert.equal(scene.who, LANDS[land].who);
    assert.ok(!/[{}]/.test(scene.text), scene.text);
    assert.ok(landPerson(LANDS[land].ruler));
    choose(scene, ASKED.yes);
    assert.equal(papyrus().n, 19.5);
    assert.equal(store().tie, 64);
    const [thing] = LANDS[land].gift;
    const had = now()[thing] + (thing === "gold" ? now().dust || 0 : 0);
    const thanks = comesBack(12);
    assert.ok(thanks.text.includes(HEARD.sinuhe));
    assert.ok(!/[{}]/.test(thanks.text));
    assert.ok(now()[thing] + (thing === "gold" ? now().dust || 0 : 0) > had);
    now().q.length = 0;
    now().turn += 20;
    fixed = 0;
    landsAskForScrolls();
    assert.equal(now().q.length, 0, "it already has that one");
  }
});

test("nobody asks if they haven’t met you, are ruled by you, or can’t stand you", () => {
  start();
  writings().have.push("sinuhe");
  fixed = 0;
  [{ met: 0 }, { met: 1, tie: 10 }, { met: 1, tie: 60, under: { gov: {} } }].forEach((how) => {
    [nubia, libya, canaan].forEach((store) => Object.assign(store(), how));
    landsAskForScrolls();
    assert.equal(now().q.length, 0);
  });
});

test("whoever is told to come to Egypt comes, or is too proud to", () => {
  start();
  writings().have.push("songs");
  Object.assign(canaan(), { met: 1, tie: 70 });
  choose(theyAsk("canaan", "songs"), ASKED.come);
  const guest = comesBack(12);
  assert.equal(guest.who, "landcprince");
  const left = choose(guest, ASKED.hear).read.done({ longest: "goose" });
  choose(left, ASKED.takeHome);
  assert.equal(canaan().tie, 86);
  assert.deepEqual(writings().sent.canaan, ["songs"]);

  Object.assign(canaan(), { tie: 30 });
  choose(theyAsk("canaan", "songs"), ASKED.come);
  assert.equal(comesBack(12), undefined);
  assert.equal(canaan().tie, 27);
  assert.match(now().log[0].t, /never answered/);
});

test("without papyrus or scribes there’s no copy, and the prince of Byblos hears that he’s in one", () => {
  start();
  writings().have.push("songs", "wenamun");
  Object.assign(canaan(), { met: 1, tie: 50 });
  papyrus().n = 1;
  fixed = 0;
  landsAskForScrolls();
  const [scene] = now().q;
  assert.match(scene.text, /a prince of Byblos in it/);
  assert.equal(scene.opts.find(({ t }) => t === ASKED.yes).ok(), false);
});
