// Checks that the scroll of families keeps up when the pharaoh marries again, adopts, or is followed by the wife.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 7919;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { newRoyalChild } = await import("../src/rules/family.js");
const { brides, makeBrother, orphans } = await import("../src/marriage/people.js");
const { secondTakesHerPlace } = await import("../src/marriage/hurt.js");
const { ours } = await import("../src/marriage/store.js");
const { finishReign, succession } = await import("../src/rules/reign.js");
const { adoptTheBoy, chooseChild } = await import("../src/marriage/adopting.js");
const { chooseHusband } = await import("../src/marriage/her-reign.js");
const { placeOf } = await import("../src/families/kinship.js");
const { layOutTree } = await import("../src/families/layout.js");
const families = await import("../src/families/families.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const nameOf = (id) => families.personById(id).n;

// The tree of everybody can be drawn, and nobody in it hangs from somebody who isn't there.
function scroll() {
  const all = families.familiesNow();
  for (const id of Object.values(all.holders)) {
    layOutTree(families.treeAround(id), families.parentsShown, families.partnerShown);
  }
  for (const person of Object.values(all.people)) {
    for (const other of [...(person.up || []), person.wed].filter(Boolean)) {
      assert.ok(all.people[other], person.n + " points to nobody");
    }
  }
  return all;
}

function marriedAgain(seed = 7919) {
  dice = seed;
  newGame();
  Object.assign(now(), { q: [], kids: [], heir: null, gold: 20 });
  now().marriage = { reign: now().reign, people: {}, noChild: 1 };
  scroll();
  const second = brides()[0];
  ours().people.second = second;
  Object.assign(ours(), { second: 1, wed: now().turn });
  makeBrother();
  const child = newRoyalChild(now().king.tr, 0, false);
  child.mother = second.n;
  ours().child = child.id;
  now().kids.push(child);
  return { second, child, first: now().consort };
}

test("a second wife's child is hers in the scroll, and she comes from the house of her city", () => {
  const { second, child } = marriedAgain();
  const { holders, people } = scroll();
  const [father, mother] = people[holders["kid" + child.id]].up;
  assert.equal(father, holders.king);
  assert.equal(nameOf(mother), second.n);
  assert.equal(people[people[mother].up[0]].up[0], people[holders["city" + second.city]].up[0]);
});

test("the second wife who takes the first one's place is the same person, and the first isn't dead", () => {
  const { second, child, first } = marriedAgain();
  const before = scroll().people[scroll().holders["kid" + child.id]].up[1];
  families.setFate("queen", "dismiss");
  secondTakesHerPlace();
  const { holders, people } = scroll();
  assert.equal(holders.queen, before);
  assert.equal(nameOf(holders.queen), second.n);
  assert.equal(people[holders.king].wed, before);
  assert.equal(families.ageOf(before), second.age);
  assert.ok(!Object.values(people).some(({ n, dead }) => n === first && dead));
});

test("a wife who takes the throne sits beside her brother, not a husband, and can marry later", () => {
  for (const nature of [
    [1, 0, 1, 1, 0],
    [1, 2, 1, 1, 0],
    [1, 3, 1, 1, 0],
  ]) {
    const { child, first } = marriedAgain();
    now().pers.queen.tr = nature;
    const her = scroll().holders.queen;
    now().usurp = "partner";
    finishReign?.();
    succession();
    let { holders, people } = scroll();
    assert.equal(nameOf(holders.king), first);
    assert.equal(holders.king, her);
    assert.deepEqual(people[holders.queen].up, people[her].up);
    assert.notEqual(people[her].wed, holders.queen);
    assert.equal(placeOf("queen"), "your brother");
    const { boy } = ours().past;
    const left = Object.values(people).find(({ n }) => n === child.n);
    assert.equal(!!left?.dead, boy.fate === "dead");
    if (boy.fate !== "dead") {
      adoptTheBoy();
      ({ holders, people } = scroll());
      assert.equal(people[holders["kid" + child.id]].taken, "boy");
      assert.deepEqual(people[holders["kid" + child.id]].up, [holders.king]);
    }
    const brother = holders.queen;
    const list = chooseHusband();
    const about = list.opts[0].f();
    about.opts[0].f();
    ({ holders, people } = scroll());
    assert.equal(people[holders.king].wed, holders.queen);
    assert.ok(!people[brother].dead);
    assert.equal(placeOf("queen"), "your husband");
  }
});

test("an adopted child hangs from the pharaoh, and the scroll says where they came from", () => {
  for (const kind of ["street", "city"]) {
    marriedAgain();
    now().kids = [];
    orphans();
    const { n } = ours().people[kind];
    const meeting = chooseChild()
      .opts.find(({ t }) => t.includes(n))
      .f();
    meeting.opts.find(({ t }) => !/\?/.test(t)).f();
    const child = now().kids.at(-1);
    assert.equal(child.n, n);
    const { holders, people } = scroll();
    assert.equal(people[holders["kid" + child.id]].taken, kind);
    assert.ok(people[holders["kid" + child.id]].up.includes(holders.king));
  }
});

test("a pharaoh who was somebody's cousin before the crown knows it, and is never called undefined", () => {
  marriedAgain();
  scroll();
  assert.equal(placeOf("king"), "the pharaoh");
  const all = scroll();
  const [tie] = all.ties;
  tie.b = all.holders.king;
  delete tie.known;
  assert.ok(scroll().ties.includes(tie) && tie.known);
});
