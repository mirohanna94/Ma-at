// Who the pharaoh is decides what he can say: what is hidden, what only some think of, and that real choices are left.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { passSeason } = await import("../src/rules/season.js");
const { ENDS } = await import("../src/rules/sliders.js");
const { offered } = await import("../src/rules/what-you-would-say.js");
const { onlyFromYou } = await import("../src/events/only-from-you.js");
const { visit } = await import("../src/events/audiences.js");
const { mattersPassMonth, mattersFor, openMatter, handBy } = await import("../src/matters/matters.js");
const { comeBackSurely, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { LATER, SAYINGS } = await import("../src/text/only-from-you.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const MIDDLE = [1, 2, 1, 2, 1];
// A pharaoh who is at the end of one slider: somebody "timid" has a 3 there, and somebody "brave" a 0.
const somebody = (word, far = true) => {
  const slider = ENDS.findIndex((ends) => ends.includes(word));
  const end = ENDS[slider].indexOf(word);
  return MIDDLE.map((notch, index) => (index === slider ? (end ? (far ? 3 : 2) : far ? 0 : 1) : notch));
};
const said = (options) => offered(options).map((option) => option.t);
const one = (t, more) => ({ t, f: () => null, ...more });

beforeEach(() => {
  dice = 7919;
  newGame();
  beginTowns();
  now().q = [];
  Object.assign(now(), { grain: 60, gold: 30, stone: 30 });
});

test("somebody timid never sees the bold answer, and only somebody devout thinks of the devout one", () => {
  const options = [
    one("I’ll lead them.", { unlike: "timid" }),
    one("Go."),
    one("Stay."),
    one("Pray.", { only: "very devout" }),
  ];
  now().king.tr = somebody("timid");
  assert.deepEqual(said(options), ["Go.", "Stay."]);
  now().king.tr = somebody("brave");
  assert.deepEqual(said(options), ["I’ll lead them.", "Go.", "Stay."]);
  now().king.tr = somebody("devout");
  assert.deepEqual(said(options), ["I’ll lead them.", "Go.", "Stay.", "Pray."]);
});

test("the tags of a deed hide it from its opposite, the worst from all who lean away and a mild one from nobody", () => {
  const options = [
    one("Kill him.", { tags: { mercy: -3 } }),
    one("Beat him.", { tags: { mercy: -2 } }),
    one("Scold him.", { tags: { mercy: -1 } }),
    one("Let him go.", { tags: { mercy: 1 } }),
  ];
  now().king.tr = somebody("gentle");
  assert.deepEqual(said(options), ["Scold him.", "Let him go."]);
  now().king.tr = somebody("gentle", false);
  assert.deepEqual(said(options), ["Beat him.", "Scold him.", "Let him go."]);
  now().king.tr = somebody("harsh");
  assert.equal(said(options).length, 4);
});

test("two real answers are always left, the likeliest ones, and questions don't count", () => {
  now().king.tr = somebody("gentle");
  const options = [
    one("Why?", { asking: 1 }),
    one("Kill him.", { tags: { mercy: -3 } }),
    one("Beat him.", { tags: { mercy: -2 } }),
    one("Let him go.", { tags: { mercy: 2 } }),
  ];
  assert.deepEqual(said(options), ["Why?", "Beat him.", "Let him go."]);
  assert.deepEqual(said([options[1]]), ["Kill him."]);
});

function reads(scene) {
  assert.ok(scene.text && scene.mood, "a scene needs words and a mood");
  assert.doesNotMatch(scene.text, /[{}]|undefined|\bking\b/);
}

test("everything that only some would say can be said, answered, and heard of again", () => {
  const known = new Set();
  for (const saying of SAYINGS) {
    const word = saying.only.replace("very ", "");
    assert.ok(LATER[saying.id], saying.id + " is never heard of again");
    now().king.tr = somebody(word);
    const others = SAYINGS.filter((other) => other !== saying && other.to === saying.to);
    others.forEach((other) => (now().TK["only-" + other.id] = 1));
    const mine = onlyFromYou(saying.to).find((option) => option.t === saying.t);
    assert.ok(mine, saying.id + " isn't offered to somebody " + word);
    const slider = ENDS.findIndex((ends) => ends.includes(word));
    now().king.tr = somebody(ENDS[slider].find((end) => end !== word));
    assert.ok(!onlyFromYou(saying.to).some((option) => option.t === saying.t));
    now().king.tr = somebody(word);
    const answer = mine.f();
    reads(answer);
    for (const option of answer.opts) {
      const next = option.f();
      if (next) {
        reads(next);
      }
    }
    assert.ok(!onlyFromYou(saying.to).some((option) => option.t === saying.t), "once in a reign");
    comeBackSurely("only-" + saying.id, 0, {});
    now().q = [];
    matterStore().month++;
    for (
      let month = 0;
      month < 5 && !now().q.some(({ text }) => known.add(text) && wordsOf(saying.id).includes(text));
      month++
    ) {
      laterPassesMonth(false);
    }
    const echo = now().q.find(({ text }) => wordsOf(saying.id).includes(text));
    assert.ok(echo, saying.id + " didn't come back");
    echo.opts.forEach((option) => {
      const next = option.f();
      next && reads(next);
    });
    now().TK = {};
  }
});
const wordsOf = (id) => {
  const { text } = LATER[id];
  return typeof text === "string" ? [text] : Object.values(text);
};

test("a judgement that only comes to the pharaoh is never made by anybody else", () => {
  const tries = { offered: 0 };
  for (let count = 0; count < 250; count++) {
    now().king.tr = somebody(ENDS.flat()[count % 10]);
    const [first, second] = mattersFor("court", 2);
    if (first.kind !== "small") {
      let scene = openMatter(first);
      const judge = scene.opts.find((option) => option.way === "judge");
      scene = judge.f();
      const own = scene.opts.find((option) => option.only);
      if (own) {
        tries.offered++;
        assert.doesNotMatch(own.t, /[{}]|undefined/);
        reads(own.f());
      }
    }
    assert.doesNotMatch(handBy(second, "vizier").text, /undefined/);
  }
  assert.ok(tries.offered > 15, "only " + tries.offered + " times");
});

test("whoever the pharaoh is, every scene leaves something to choose", () => {
  let scenes = 0;
  let hidden = 0;
  for (const word of ENDS.flat()) {
    dice = 7919 * (1 + ENDS.flat().indexOf(word));
    newGame();
    beginTowns();
    const answer = (scene) => {
      for (let count = 0; scene?.opts?.length && count < 40; count++) {
        now().king.tr = somebody(word);
        const possible = scene.opts.filter((option) => (!option.ok || option.ok()) && !option.only);
        const left = offered(scene.opts);
        const real = (list) => list.filter((option) => !option.asking).length;
        assert.ok(real(left) >= Math.min(2, real(possible)), scene.text);
        scenes++;
        hidden += possible.filter((option) => !left.includes(option)).length;
        scene = left.length ? left[Math.floor(Math.random() * left.length)].f() : null;
      }
    };
    const everybody = () => {
      for (let count = 0; now().q.length && count < 200; count++) {
        const scene = now().q.shift();
        if (scene.kind === "end") {
          return true;
        }
        if (scene.kind === "battle") {
          scene.done(Math.random() < 0.6, 0);
        } else if (scene.kind === "place") {
          const sites = scene.list.filter((site) => !site.ok || site.ok());
          sites.length && scene.pick(sites[0].id);
        } else {
          answer(scene);
        }
      }
      return false;
    };
    for (let season = 0; season < 8; season++) {
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        everybody();
      }
      for (const who of ["priest", "general", "governor", "queen", "vizier"]) {
        answer(visit(who));
      }
      if (everybody()) {
        break;
      }
      passSeason();
      if (everybody()) {
        break;
      }
    }
  }
  assert.ok(scenes > 800 && hidden > 40, `${scenes} scenes, ${hidden} hidden`);
});
