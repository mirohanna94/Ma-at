// Checks what plotters do before the night they come, and that a pharaoh who notices can undo it.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { visit } = await import("../src/events/audiences.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { palaceAttack } = await import("../src/rules/war.js");
const { newHolder } = await import("../src/rules/characters.js");
const { plotPace, plottersOnTheNight, plottersPassSeason, readyToStrike } =
  await import("../src/rules/plotters.js");
const say = await import("../src/text/plotters.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const BOLD = [0, 3, 2, 1, 1];
const TIMID = [3, 1, 2, 1, 1];
const TIMID_AND_GUARDED = [3, 1, 2, 1, 3];
const random = Math.random;

function plotLedBy(tr, plot, faction = "army", post = "general") {
  now().pers[post].tr = tr;
  Object.assign(now().fac[faction], { L: 20, plot });
  return now().fac[faction];
}

// Lets seasons pass for the plotters alone, until something is true.
function until(happened) {
  for (let season = 0; season < 40 && !happened(); season++) {
    plottersPassSeason();
  }
  assert.ok(happened(), "it never happened");
}

const choose = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no option with: " + words);
  return option.f();
};

beforeEach(() => {
  dice = 7919;
  Math.random = random;
  newGame();
  Object.assign(now(), { q: [], aud: 3, taster: null });
  Object.values(now().fac).forEach((faction) => Object.assign(faction, { L: 70, plot: 0 }));
});

test("bold and harsh plotters go faster, and strike before everything is ready", () => {
  plotLedBy(BOLD, 85);
  const bold = plotPace("army");
  assert.ok(readyToStrike("army"));
  plotLedBy(TIMID, 85);
  assert.ok(plotPace("army") < bold);
  assert.ok(!readyToStrike("army"));
});

test("nobody prepares anything while the plot is small, or once they have come round to you", () => {
  plotLedBy(BOLD, 25);
  for (let season = 0; season < 20; season++) {
    plottersPassSeason();
  }
  plotLedBy(BOLD, 60).L = 60;
  for (let season = 0; season < 20; season++) {
    plottersPassSeason();
  }
  assert.equal(now().q.length, 0);
  assert.ok(!now().fac.army.door && !now().fac.army.friends);
});

test("they find friends among those who are unhappy, and the friends come on the night", () => {
  const plot = plotLedBy(BOLD, 40);
  now().fac.gov.L = 40;
  until(() => plot.friends);
  assert.equal(plot.friends, "gov");
  assert.ok(
    now().log.some((entry) => entry.t.includes("the governors") && entry.t.includes("commander’s men")),
  );
  palaceAttack("army");
  const battle = now().q.find((scene) => scene.kind === "battle");
  assert.equal(battle.cfg.foe, 5);
  assert.match(battle.text, /the governors among them/);
  assert.equal(now().fac.gov.exposed, 1);
});

test("friends who have been won back stay at home", () => {
  const plot = plotLedBy(BOLD, 90);
  plot.friends = "gov";
  now().fac.gov.L = 70;
  assert.equal(plottersOnTheNight("army").more, 0);
});

test("a bought guard opens the door, until the spy is asked about him", () => {
  const plot = plotLedBy(TIMID, 40);
  until(() => plot.door);
  assert.ok(plottersOnTheNight("army").guard < 0);
  now().seen = {};
  const found = choose(visit("eyes"), "Watch the commander");
  const answer = choose(found, "Can I trust the men");
  assert.equal(answer.text, say.DOOR_ASK.no);
  assert.ok(
    answer.opts.some((option) => option.t.startsWith("Seize")),
    "the talk goes on",
  );
  assert.equal(plottersOnTheNight("army").guard, 0);
});

test("the timid send poison, and the bold send a man with a bow", () => {
  for (const [tr, attempt] of [
    [TIMID, "figs"],
    [BOLD, "arrow"],
  ]) {
    const plot = plotLedBy(tr, 60);
    delete plot.tried;
    now().q = [];
    until(() => plot.tried);
    assert.ok(Object.values(say.ATTEMPTS[attempt]).includes(now().q[0].text));
  }
});

test("somebody guarded leaves nothing behind that points to them", () => {
  const plot = plotLedBy(TIMID_AND_GUARDED, 60);
  until(() => plot.tried);
  assert.equal(choose(now().q[0], "How did it get").text, say.HOW_IT_CAME.nobody);
  now().q = [];
  delete plot.tried;
  now().pers.general.tr = TIMID;
  until(() => plot.tried);
  assert.equal(choose(now().q[0], "How did it get").text, say.HOW_IT_CAME.army);
});

test("they try only once, and you can be hurt by it", () => {
  let hurt = 0;
  for (let game = 0; game < 60; game++) {
    newGame();
    now().taster = null;
    now().q = [];
    const plot = plotLedBy(BOLD, 60);
    until(() => plot.tried);
    hurt += now().king.ill ? 1 : 0;
    const tries = now().q.length;
    for (let season = 0; season < 10; season++) {
      plottersPassSeason();
    }
    assert.equal(now().q.length, tries);
  }
  assert.ok(hurt > 10 && hurt < 45, "hurt in " + hurt);
});

test("the Medjay at the door undo a bought guard and make the night safer", () => {
  const plot = plotLedBy(BOLD, 60);
  plot.door = 1;
  until(() => plot.tried);
  choose(now().q[0], "Medjay");
  assert.ok(plottersOnTheNight("army").guard > 0);
  now().turn += 5;
  assert.equal(plottersOnTheNight("army").guard, 0);
});

test("questioning people can find out who it was", () => {
  const plot = plotLedBy(BOLD, 60);
  until(() => plot.tried);
  const scene = now().q[0];
  Math.random = () => 0.1;
  assert.match(choose(scene, "Question everybody").text, /the commander’s men/);
  assert.equal(plot.exposed, 1);
  assert.equal(now().aud, 2);
  assert.equal(choose(scene, "Who knew").text, say.WHO_KNEW.army);
});

test("whoever takes over from a plotter has to begin again", () => {
  const plot = plotLedBy(BOLD, 40);
  until(() => plot.door);
  const before = nameOfPost("general");
  newHolder("general");
  assert.notEqual(nameOfPost("general"), before);
  Object.assign(plot, { plot: 31, L: 60 });
  plottersPassSeason();
  assert.ok(!plot.door && !plot.friends);
});
