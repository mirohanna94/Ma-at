// People who wait to see the pharaoh, and what happens when somebody else sees them.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { reignVerdict, claimsBeforeGods, finishReign, succession } = await import("../src/rules/reign.js");
const { savedGame } = await import("../src/rules/saving.js");
const { queueScene } = await import("../src/rules/chronicle.js");
const { crewsAskForMore } = await import("../src/rules/hungry-crews.js");
const { visit } = await import("../src/events/audiences.js");
const { line, nobodyAskedFor, sendToTheLine, stillWaiting } = await import("../src/audience/line.js");
const { handOver, leaveTo, standInFor } = await import("../src/audience/stand-in.js");
const { remember } = await import("../src/audience/what-if.js");
const { comesBack } = await import("../src/rules/later.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const asSaved = () => JSON.parse(JSON.stringify(now()));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Whatever is left in the queue is urgent, and is answered at random.
function answerUrgent() {
  for (let count = 0; now().q.length; count++) {
    assert.ok(count < 400, "scenes never run out");
    let scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
    } else if (scene.kind === "place") {
      const sites = scene.list.filter((site) => !site.ok || site.ok());
      sites.length && scene.pick(pick(sites).id);
    } else if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, true);
      succession();
    } else {
      while (scene?.opts) {
        scene = pick(scene.opts.filter((option) => !option.ok || option.ok())).f();
      }
    }
  }
}

function begin(seed) {
  dice = seed * 7919;
  newGame();
  followAdvice("vizier");
  answerUrgent();
}

const visitor = (more = {}) => {
  queueScene({
    who: "medjay",
    mood: "calm",
    text: "We need bread, Pharaoh. The men haven’t eaten.",
    opts: [
      {
        t: "Give them bread.",
        f: () => {
          now().grain -= 6;
          now().cities[0].folk += 6;
          return { text: "Thank you." };
        },
      },
      { t: "There’s nothing for you.", f: () => null },
    ],
    ...more,
  });
  nobodyAskedFor();
  sendToTheLine();
  return line.at(-1);
};

test("people wait, and what is urgent doesn't", () => {
  begin(1);
  queueScene({ who: "scribe", text: "Asked for.", opts: [] });
  queueScene({ who: "medjay", text: "Can wait.", opts: [], waits: 1 });
  queueScene({ kind: "battle", who: "eyes", waits: 1 });
  queueScene({ who: "general", text: "They’re here.", march: 1, waits: 1 });
  sendToTheLine();
  assert.deepEqual(
    line.map(({ scene }) => scene.text),
    ["Can wait."],
  );
  assert.equal(now().q.length, 3);
});

test("trying something out leaves nothing behind", () => {
  begin(2);
  const before = asSaved();
  const { cities, q } = now();
  const putBack = remember(now());
  now().grain = 1;
  now().q = [1];
  now().newThing = 1;
  delete now().gold;
  cities[2].folk = 0;
  cities.pop();
  putBack();
  assert.deepEqual(asSaved(), before);
  assert.ok(now().cities === cities && now().q === q);
});

test("a generous vizier gives bread, and a grasping one doesn't", () => {
  for (const [greedy, spent] of [
    [0, 6],
    [3, 0],
  ]) {
    begin(3);
    now().grain = 200;
    Object.assign(now().pers.vizier, { tr: [1, 1, 1, greedy, 0], honest: 1, greed: greedy / 3 });
    now().medjay ||= { n: "Sermontu", look: {} };
    const guest = visitor();
    const what = leaveTo(guest);
    assert.equal(200 - now().grain, spent, what);
    assert.match(what, greedy ? /nothing for you/ : /Give them bread/);
    assert.equal(line.length, 0);
  }
});

test("a crooked vizier says that it was given, keeps it, and is found out", () => {
  let robbed = 0;
  for (let seed = 1; seed < 40 && !robbed; seed++) {
    begin(seed);
    now().grain = 200;
    Object.assign(now().pers.vizier, { tr: [1, 1, 1, 3, 3], honest: 0.1, greed: 0.9 });
    const folk = now().cities[0].folk;
    const what = leaveTo(visitor());
    const due = now().later?.due.find((item) => item.name === "sent-away-at-the-door");
    if (now().grain < 200) {
      assert.match(what, /Give them bread/);
      assert.equal(now().cities[0].folk, folk, "nobody was fed");
      assert.equal(now().pers.vizier.caught, 1);
      robbed = due ? 1 : 0;
    }
  }
  assert.ok(robbed, "nobody ever comes back about it");
  assert.ok(comesBack("sent-away-at-the-door"));
});

test("the queen hears the children, and the vizier everybody else", () => {
  begin(5);
  assert.equal(standInFor("kid0"), "queen");
  assert.equal(standInFor("queen"), "queen");
  assert.equal(standInFor("noble3"), "vizier");
});

test("somebody who has lost their place while waiting is gone", () => {
  begin(6);
  visitor({ who: "general" });
  now().court.general = { n: "Somebody else" };
  assert.equal(stillWaiting().length, 0);
});

test("a game saved while people wait can be loaded, and the one being played doesn't change", () => {
  begin(7);
  for (let season = 0; season < 6; season++) {
    passSeason();
    nobodyAskedFor();
    sendToTheLine();
    answerUrgent();
  }
  visitor();
  const before = asSaved();
  const waiting = [...line];
  const saved = savedGame();
  assert.ok(saved);
  assert.deepEqual(asSaved(), before);
  assert.deepEqual([...line], waiting);
  newGame(JSON.parse(saved));
  assert.equal(line.length, 0);
  passSeason();
});

// Whole games in which most people are never seen.
for (let seed = 1; seed <= 5; seed++) {
  test(`game ${seed} goes on when the pharaoh sees hardly anybody`, () => {
    begin(seed + 100);
    let passed = 0;
    for (let season = 0; season < 60; season++) {
      visit(pick(["priest", "general", "governor", "queen", "doctor"]));
      sendToTheLine();
      answerUrgent();
      for (const guest of [...stillWaiting()]) {
        if (Math.random() < 0.4) {
          handOver(guest);
          passed++;
        } else if (Math.random() < 0.3) {
          line.splice(line.indexOf(guest), 1);
          now().q.push({ ...guest.scene, waits: 0 });
        }
        sendToTheLine();
        answerUrgent();
      }
      if (season % 5 === 0) {
        savedGame();
      }
      passSeason();
      crewsAskForMore();
      nobodyAskedFor();
      sendToTheLine();
      answerUrgent();
      followAdvice(pick(["vizier", "priest", "general", "governor"]));
      for (const key of ["grain", "stone", "gold", "wine", "people"]) {
        assert.ok(Number.isFinite(now()[key]) && now()[key] >= 0, `${key} is ${now()[key]}`);
      }
    }
    assert.ok(passed > 5);
  });
}
