// The vision that shows the pharaoh another oath: when it comes, and what comes of taking it or not.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { chance, laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { offered } = await import("../src/rules/what-you-would-say.js");
const { visionInTheNight } = await import("../src/rules/visions.js");
const { OATHS } = await import("../src/text/oaths.js");
const { ACCEPT, REFUSE, SUPPER } = await import("../src/text/visions.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

// Somebody whom each oath fits.
const FOR = {
  warrior: [0, 3, 2, 2, 1],
  pious: [2, 1, 0, 2, 1],
  giver: [2, 0, 2, 0, 1],
  builder: [2, 2, 2, 3, 3],
};

beforeEach(() => {
  newGame();
  beginTowns();
  now().q = [];
  now().turn = 10;
});

function dream(old, fits) {
  Object.assign(now().king, {
    oath: old,
    oathAt: 5,
    met: 0,
    changed: 0,
    brk: 0,
    lean: [0, 0, 0, 0, 0],
    tr: [...FOR[fits]],
  });
  now().q = [];
  visionInTheNight();
  return now().q.shift();
}
const answer = (scene, t) => scene.opts.find((option) => option.t === t).f();
const reads = ({ text }) => assert.doesNotMatch(text, /undefined|[{}]|\bking\b/);
const wake = (scene) => scene.opts[0].f().opts[0].f();

function monthsLater(name) {
  stillToCome().forEach((item) => item.name === name && (item.at = 0));
  matterStore().month++;
  now().q = [];
  laterPassesMonth(false);
  return now().q[0];
}

for (const old of Object.keys(OATHS)) {
  for (const fits of Object.keys(OATHS).filter((oath) => oath !== old)) {
    test(`somebody who swore as a ${old} and became a ${fits} can take the new oath or keep the old one`, () => {
      const end = wake(dream(old, fits));
      assert.ok(end.text.includes(OATHS[fits].n));
      const morning = answer(end, ACCEPT.t);
      assert.equal(now().king.oath, fits);
      [morning, ...morning.opts.map((option) => option.f())].forEach(reads);
      const later = monthsLater("oath-sworn-again");
      [later, ...later.opts.map((option) => option.f())].forEach(reads);

      newGame();
      beginTowns();
      now().turn = 10;
      reads(answer(wake(dream(old, fits)), REFUSE.t));
      assert.equal(now().king.oath, old);
      const kept = monthsLater("oath-kept");
      [kept, ...kept.opts.map((option) => option.f())].forEach(reads);
    });
  }
}

test("it doesn't come to somebody whom the old oath still fits, nor too soon, nor twice", () => {
  assert.equal(dream("pious", "pious"), undefined);
  assert.ok(dream("pious", "builder"));
  visionInTheNight();
  assert.equal(now().q.length, 0);
  Object.assign(now().king, { changed: 0, oathAt: 8 });
  visionInTheNight();
  assert.equal(now().q.length, 0);
});

test("only somebody very doubting puts it down to supper, and everybody can accept or refuse", () => {
  const says = (tr) => {
    const end = wake(dream("pious", "builder"));
    now().king.tr = tr;
    return offered(end.opts).map((option) => option.t);
  };
  assert.deepEqual(says([1, 1, 0, 1, 0]), [ACCEPT.t, REFUSE.t]);
  assert.deepEqual(says([2, 2, 3, 3, 3]), [ACCEPT.t, REFUSE.t, SUPPER.t]);
});
