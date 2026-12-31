// Checks what comes back from the family, the staff and the court, months after you decided it.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const characters = await import("../src/rules/characters.js");
const { goOn } = await import("../src/rules/follow-ups.js");
const { chance, comeBackLater, comesBack, laterPassesMonth } = await import("../src/rules/later.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance
const { matterStore } = await import("../src/matters/tools.js");
const { formerly, inTheirNames, nameOfPost } = await import("../src/rules/people-names.js");
const { staffPassSeason } = await import("../src/rules/staff.js");
const { FOLLOW_UPS } = await import("../src/text/follow-ups.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

beforeEach(() => {
  dice = 7919;
  newGame();
  staffPassSeason();
  now().q = [];
  now().gold = now().grain = 60;
});

function waitFor(months) {
  now().q = [];
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  return now().q[0];
}

function followAll(scene) {
  assert.ok(scene.text && scene.mood);
  assert.doesNotMatch(scene.text, /undefined|\{|—/);
  for (const option of scene.opts || []) {
    const next = option.f();
    if (next) {
      followAll(next);
    }
  }
}

const factsFor = () => ({
  child: now().kids[0].id,
  cat: "Onion",
  job: "cook",
  name: now().staff.cook.n,
  faction: "priests",
});
const FAMILY =
  "stableFather stableBoyReturns granaryNumber bowmaker bowmakerReturns figTrees bekParents bekFindsOut nursesSong whyYouOrderedIt catByTheWall catForgotten songHeard".split(
    " ",
  );
const COURT =
  "breadSentHome breadIsBurnt kitchenBoy kitchenBoysMother letterFromExile familyWantsTheBody theyWereInnocent".split(
    " ",
  );

for (const name of [...FAMILY, ...COURT]) {
  test(`${name} comes back and can be followed to every end`, () => {
    for (let count = 0; count < 8; count++) {
      now().fac.priests.plot = 60;
      now().cities[now().staff.cook.home].noble.greed = count % 2;
      now().staff.cook.L = 60;
      comeBackLater(name, 2, { ...factsFor(), guilty: count % 2 });
      now().q = [];
      const scene = waitFor(3);
      assert.ok(scene, name);
      followAll(scene);
      now().later.due = [];
    }
  });
}

test("a child who has died doesn't come back, and nor does a servant who has left", () => {
  comeBackLater("songHeard", 1, { child: "nobody" });
  comeBackLater("breadSentHome", 1, { job: "cook", name: "Nobody" });
  assert.equal(waitFor(5), undefined);
});

test("every follow-up a talk with a child promises exists", () => {
  for (const line of Object.values(FOLLOW_UPS).flat()) {
    assert.ok(!line.later || comesBack(line.later[0]), line.later && line.later[0]);
  }
  const yes = goOn(now().kids[0], "stableFather").find((option) => option.t.startsWith("Yes"));
  yes.f();
  assert.match(waitFor(3).text, /stable boy’s father/);
});

const choose = (scene, words) => scene.opts.find((item) => item.t.includes(words)).f();
const sendAway = (words) => {
  const fates = choose(characters.sendAwayOption("priest").f(), "nothing wrong");
  const three = choose(choose(fates, words), "decided");
  choose(three.opts[0].f(), "place is yours");
  // What comes out later about the new one is tested in successors.test.js.
  now().later.due = now().later.due.filter((item) => item.name !== "heardMoreAbout");
};

test("somebody innocent who was exiled writes, and somebody innocent who was killed is found out to be so", () => {
  const priest = nameOfPost("priest");
  sendAway("leave Egypt");
  assert.match(waitFor(9).text, new RegExp("letter for you from " + formerly(priest)));
  const next = nameOfPost("priest");
  now().fac.priests.plot = 0;
  sendAway("put to death");
  let scene = waitFor(9);
  if (/take him home/.test(scene.text)) {
    scene = waitFor(9); // somebody of his family came for him first
  }
  assert.match(scene.text, new RegExp("about " + formerly(next)));
});

test("a plotter in exile goes on plotting, unless somebody stops the money", () => {
  now().fac.priests.plot = 60;
  sendAway("leave Egypt");
  const scene = waitFor(9);
  assert.match(scene.text, /Byblos/);
  now().fac.priests.plot = 20;
  choose(scene, "Pay the trader");
  assert.ok(now().fac.priests.plot < 20);
});

test("whoever took over a job asks about the last one, but not if they have gone too", () => {
  sendAway("dismissed");
  assert.match(waitFor(3).text, /kept most of it in the head/);
  sendAway("dismissed");
  characters.newHolder("priest");
  assert.equal(waitFor(3), undefined);
});

test("somebody who has been replaced is still called by their own name", () => {
  const priest = nameOfPost("priest");
  sendAway("leave Egypt");
  assert.notEqual(nameOfPost("priest"), priest);
  const plain = (text) => inTheirNames(text).replaceAll("\u200c", "");
  assert.ok(plain(waitFor(9).text).includes(priest));
  assert.ok(now().log.some((entry) => plain(entry.t).includes("You sent " + priest + " into exile")));
});
