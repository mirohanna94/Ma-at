// Sleeping on a court case: guests, talks at night, seizing somebody, plotters, and evenings that take no time.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { evenings, guestsCouldBePlotters, nobleGuestsAreWary } = await import("../src/evening/hosting.js");
const { guestLamps, nightNow, whoIsUp, withNight } = await import("../src/evening/night.js");
const { isUp, sitWith } = await import("../src/evening/visits.js");
const { goInto } = await import("../src/events/palace.js");
const { kindOf, mattersFor, openMatter } = await import("../src/matters/matters.js");
const { chance, comesBack } = await import("../src/rules/later.js");
const { newGame } = await import("../src/rules/new-game.js");
const stateModule = await import("../src/rules/state.js");
const { GUEST_SIGNS, CHILD_VIEWS } = await import("../src/text/night.js");
const { REPORTS } = await import("../src/text/night-spy.js");
const now = () => stateModule.state;
const KINDS = ["thief", "quarrel", "favour", "short", "will", "oracle", "husband", "runaway", "nobles"];

beforeEach(() => {
  dice = 4242;
  fresh();
});

function fresh() {
  newGame();
  chance.begins = chance.goesOn = 1;
  Object.assign(now(), { q: [], grain: 50, gold: 20 });
  evenings().taught = 1;
  const child = now().kids.find(({ at }) => at === "home");
  if (child) {
    child.age = 12;
  }
}

function caseOf(kind, truth) {
  let matter;
  while (!matter) {
    now().matters = undefined;
    matter = mattersFor("court", 2).find((item) => item.kind === kind);
  }
  matter.truth = truth || matter.truth;
  return matter;
}

const open = (matter) => withNight(matter, openMatter(matter));
const byWay = (scene, name) => scene.opts.find(({ way }) => way === name);
const byWords = (scene, words) => scene.opts.find(({ t }) => t.includes(words));
function take(scene, words) {
  const option = byWords(scene, words);
  assert.ok(option, `no "${words}" among ${scene.opts?.map(({ t }) => t)}`);
  return check(option.f());
}
function check(scene) {
  if (scene) {
    assert.ok(scene.who && scene.mood && scene.text, JSON.stringify(scene));
    for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""])]) {
      assert.doesNotMatch(text, /[{}]|undefined|NaN/);
    }
  }
  return scene;
}
const stay = (matter) => take(check(byWay(open(matter), "night").f()), "stay in my halls");
const goHome = (matter) => check(byWay(open(matter), "night").f().opts.at(-2).f());

test("a night takes no month, comes once, and the hearing goes on in the morning", () => {
  for (const kind of KINDS) {
    const matter = caseOf(kind);
    const months = now().aud;
    const night = goHome(matter);
    assert.equal(night.room, "yours");
    assert.equal(nightNow(), matter);
    const morning = take(night, "Put out the lamp");
    assert.equal(nightNow(), null);
    assert.equal(now().aud, months);
    assert.ok(byWay(morning, "judge") && !byWay(morning, "night"), kind);
  }
});

test("only nobles are asked to stay, and there's always a sign to see when they do", () => {
  assert.ok(!byWords(byWay(open(caseOf("quarrel")), "night").f(), "my halls"));
  for (const [truth, sign, lamps] of [
    ["caller", "quarrel", 2],
    ["plot", "plot", 1],
  ]) {
    const night = stay(caseOf("nobles", truth));
    assert.ok(night.text.includes(GUEST_SIGNS[sign]));
    assert.equal(guestLamps(), lamps);
    assert.ok(whoIsUp().includes("guests"));
  }
});

test("everything at night can be said, in any kind of case, whatever is true", () => {
  for (const kind of KINDS) {
    for (const truth of Object.keys(REPORTS[kind])) {
      for (let round = 0; round < 40; round++) {
        fresh();
        now().fac.family.L = [10, 45, 80][round % 3];
        now().fac.army.L = [15, 50, 80][round % 3];
        now().pers.eyes.tr = [round % 4, 1, 2, 3 - (round % 4), round % 4];
        let scene = open(caseOf(kind, truth));
        for (let step = 0; scene && scene.opts && step < 40; step++) {
          check(scene);
          assert.ok(scene.opts.length <= 8, `${kind}: ${scene.opts.map(({ t }) => t)}`);
          const night = byWay(scene, "night");
          const possible = scene.opts.filter((option) => !option.ok || option.ok());
          scene = (night || possible[Math.floor(Math.random() * possible.length)]).f();
        }
        check(scene);
      }
    }
  }
});

test("each kind has a child's view, and reports only about people who can be followed", () => {
  for (const kind of KINDS) {
    assert.ok(CHILD_VIEWS[kind].any);
    const matter = caseOf(kind);
    for (const truth of Object.keys(kindOf(matter).make().truth)) {
      const report = REPORTS[kind][truth];
      assert.ok(report && matter.people[report.who], `${kind} ${truth}`);
    }
  }
});

test("whoever is followed is reported on, and can be told so in the morning", () => {
  Object.assign(now().pers.eyes, { tr: [1, 1, 1, 1, 1], honest: 1 });
  const matter = caseOf("thief", "greedy");
  matter.people.accused.tr = [3, 1, 0, 1, 1];
  let night = take(goHome(matter), "your spymaster");
  night = take(take(night, `${matter.people.accused.n} followed`), "Go, then");
  matter.night.spy.how = "true";
  const report = take(night, "Put out the lamp");
  assert.match(report.text, /to sell/);
  const room = take(report, "Thank you");
  const morning = take(room, "Put out the lamp");
  assert.equal(byWay(morning, "confront") !== undefined, true);
  check(byWay(morning, "confront").f());
  assert.ok(matter.learned.known || matter.learned.culprit);
});

test("only a pharaoh who keeps asking nobles to stay can be plotted against that way", () => {
  assert.equal(guestsCouldBePlotters(), 0);
  evenings().hosted = 2;
  assert.equal(guestsCouldBePlotters(), 0);
  evenings().hosted = 3;
  assert.ok(guestsCouldBePlotters() > 0);
  evenings().attacked = 1;
  assert.equal(guestsCouldBePlotters(), 0);
});

test("loyal guards stop plotters, and lax ones let the reign end", () => {
  const attacked = (army, staff) => {
    fresh();
    now().fac.army.L = army;
    now().fac.family.L = staff;
    now().folk = staff;
    now().cities.forEach((city) => (city.folk = staff));
    const night = stay(caseOf("nobles", "plot"));
    return byWords(night, "Put out the lamp").f();
  };
  assert.match(check(attacked(90, 90)).text, /all over/);
  assert.ok(!now().dead && !now().over);
  assert.equal(attacked(5, 5), null);
});

test("a guest can be seized before morning, and nobles are wary afterwards, longer if you were wrong", () => {
  const until = (truth) => {
    fresh();
    const matter = caseOf("nobles", truth);
    const seize = take(stay(matter), "seized");
    check(byWords(seize, matter.people.other.n).f());
    assert.ok(matter.settled && nobleGuestsAreWary());
    assert.ok(!byWords(byWay(open(caseOf("nobles")), "night").f(), "my halls"));
    return evenings().waryUntil - now().turn;
  };
  assert.ok(until("caller") < until("other"));
});

test("whoever you're married to teaches it once, when you first go to decide", () => {
  evenings().taught = 0;
  const matter = caseOf("quarrel");
  const whisper = check(byWay(open(matter), "judge").f());
  assert.equal(whisper.who, "queen");
  assert.ok(take(whisper, "Give me a night").opts.length);
  assert.notEqual(byWay(open(caseOf("quarrel")), "judge").f().who, "queen");
});

test("what was said at night is heard of again", () => {
  assert.ok(comesBack("child-judges") && comesBack("night-report-wrong"));
});

test("evenings take no time, once a month each, and nobody can be won by sitting there", () => {
  const months = now().aud;
  for (const who of ["queen", "eyes"]) {
    assert.ok(isUp(who));
    check(sitWith(who));
    assert.ok(!isUp(who));
  }
  assert.equal(now().aud, months);
  assert.ok(!now().seen.queen, "she can still come to court");
  now().aud--;
  assert.ok(isUp("queen"));
  assert.ok(goInto("yours").opts.some(({ t }) => t.includes("your spymaster")));
  now().fac.family.L = 50;
  let scene = sitWith("queen");
  for (let step = 0; scene && scene.opts && step < 20; step++) {
    assert.ok(!scene.opts.some(({ t }) => /stay the night/i.test(t)));
    scene = scene.opts[0].f();
  }
  assert.ok(now().fac.family.L <= 53);
});
