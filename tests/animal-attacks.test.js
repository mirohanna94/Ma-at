// Wild animals that attack people: who is safe from them, what everybody says, and what each answer does.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addCompany } from "../src/army/companies.js";
import { askAbout, animalsAreSeen } from "../src/events/animal-warnings.js";
import {
  allAreOut,
  animalsCome,
  animalsGather,
  animalsPassMonth,
  animalsPassSeason,
  beastsNow,
  beastStore,
  canSendSoldiers,
  gatherings,
  watchOver,
} from "../src/rules/animal-attacks.js";
import { feluccas } from "../src/rules/feluccas.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { state } from "../src/rules/state.js";
import { CITY_SPOTS } from "../src/map/geography.js";
import { COURT } from "../src/text/people.js";

const ATTACKS = [
  { kind: "crocodile", place: "delta" },
  { kind: "hippo", place: "middle" },
  { kind: "hyena", place: "thebes" },
  { kind: "mine", place: "mine" },
  { kind: "walls", place: "city", city: 3 },
];

function begin(soldiers = 0) {
  newGame();
  Object.assign(state, { q: [], turn: 12, gold: 20, away: 0 });
  Object.assign(state.at, { barracks: soldiers, border: 0, mine: 1 });
  state.news = [];
}

const now = () => beastsNow().at(-1);
const answersOf = (scene) => scene.opts.filter(({ ok }) => !ok || ok());
const find = (scene, words) => scene.opts.find(({ t }) => t.includes(words));

function check(scene) {
  assert.ok(
    COURT[scene.who] || findPerson(scene.who) || /^noble[0-8]$/.test(scene.who),
    "nobody is " + scene.who,
  );
  for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub ?? "-"])]) {
    assert.ok(text && !/[{}]|undefined|\bking\b|camel/i.test(text), text);
  }
  return scene;
}

test("without soldiers people die, and the city's leader comes with every kind of attack", () => {
  for (const attack of ATTACKS) {
    for (const again of [0, 1]) {
      begin();
      if (again) {
        beastStore().came[attack.kind] = 1;
      }
      animalsCome(attack);
      assert.ok(now().alone && !now().met);
      const scene = check(state.q.shift());
      const asked = check(scene.opts[0].f());
      assert.equal(asked.opts.length, 4);
      for (const answer of [...asked.opts]) {
        if (!answer.ok || answer.ok()) {
          check(answer.f() ?? state.q.shift());
        }
      }
    }
  }
});

test("four hundred men in the barracks keep all of Egypt safe, but not while they are abroad", () => {
  begin(4);
  for (const attack of ATTACKS) {
    animalsCome(attack);
    assert.ok(now().met);
  }
  assert.equal(state.q.length, 0);
  state.away = 1;
  assert.equal(watchOver(0, 0), 0);
});

test("one company makes its own city safe, and the next city a little safer", () => {
  begin();
  addCompany("spear", 3);
  assert.equal(watchOver(CITY_SPOTS[3].x, 3), 1);
  const next = watchOver(CITY_SPOTS[2].x, 2);
  assert.ok(next > 0 && next < 1);
  assert.equal(watchOver(CITY_SPOTS[5].x, 5), 0);
});

test("they get bolder in every season without soldiers, and shyer with them", () => {
  begin();
  state.turn = 1;
  animalsPassSeason();
  const alone = beastStore().bold;
  assert.ok(alone > 0);
  state.at.barracks = 4;
  animalsPassSeason();
  assert.ok(beastStore().bold < alone);
});

test("soldiers can only be sent if there are any, and they drive the animals off at once", () => {
  begin();
  animalsCome(ATTACKS[4]);
  const send = state.q[0].opts.find(({ t }) => t.includes("send soldiers"));
  assert.equal(send.ok(), false);
  state.at.barracks = 1;
  assert.equal(send.ok(), true);
  send.f();
  assert.equal(now().met, 1);
});

test("they gather first, for all of a month at least, and only then they strike", () => {
  for (const attack of ATTACKS) {
    begin();
    animalsGather(attack);
    animalsPassMonth();
    assert.equal(gatherings().length, 1);
    assert.equal(beastsNow().length, 0);
    animalsPassMonth();
    animalsPassMonth();
    assert.equal(gatherings().length, 0);
    assert.equal(now().alone, 1);
  }
});

test("months that nobody used don't take away the chance to stop those that have only just come", () => {
  begin();
  animalsGather(ATTACKS[0]);
  for (let month = 0; month < 4; month++) {
    animalsPassMonth(true);
  }
  assert.equal(gatherings().length, 1);
});

test("whoever likes the pharaoh warns them, and whoever doesn't says nothing", () => {
  for (const attack of ATTACKS) {
    for (const liked of [true, false]) {
      for (const gruff of [-3, 3]) {
        begin();
        feluccas().head.love = liked ? 60 : 10;
        feluccas().head.tr[1] = gruff;
        state.cities.forEach((city) => (city.bond = liked ? 70 : 20));
        const gathering = animalsGather(attack);
        assert.equal(
          animalsAreSeen((scene) => state.q.push(scene)),
          liked,
        );
        assert.equal(state.q.length, liked ? 1 : 0);
        if (liked) {
          check(state.q.shift());
        }
        // Nothing is done, so it happens. Those who warned come back, and the others are asked why they didn't.
        animalsCome(gathering);
        const scene = check(state.q.shift());
        check(scene.opts[0].f());
        assert.equal(scene.opts[0].t.includes("Did nobody"), !liked);
      }
    }
  }
});

test("every answer to a warning works, from whoever speaks it and from the map", () => {
  for (const attack of ATTACKS) {
    for (const from of ["map", "warning"]) {
      for (let which = 0; which < 6; which++) {
        begin(1);
        feluccas().head.love = 60;
        state.cities.forEach((city) => (city.bond = 70));
        const gathering = animalsGather(attack);
        let scene = askAbout(gathering);
        if (from === "warning") {
          animalsAreSeen((warning) => (scene = warning));
        }
        const answer = answersOf(check(scene))[which];
        if (answer) {
          check(answer.f());
        }
      }
    }
  }
});

test("hunters who are paid are seen first, it goes in different ways, and people are happier for it", () => {
  const seen = new Set();
  for (let i = 0; i < 400; i++) {
    begin();
    const attack = ATTACKS[i % ATTACKS.length];
    const strikes = i % 2;
    let answers;
    if (strikes) {
      animalsCome(attack);
      answers = state.q.shift().opts[0].f();
    } else {
      answers = askAbout(animalsGather(attack));
    }
    const { id, city } = strikes ? now() : gatherings()[0];
    const moods = state.cities.map(({ folk }) => folk);
    const gold = state.gold;
    check(find(answers, "unters").f());
    assert.ok(state.gold < gold);
    const told = check(state.q.shift());
    assert.deepEqual(told.look, { hunt: id });
    const { hunt } = [...beastsNow(), ...gatherings()].find((one) => one.id === id);
    seen.add([hunt.won, hunt.killed, hunt.dead].join());
    assert.ok(state.cities[city].folk > moods[city], `${JSON.stringify(hunt)} left ${city} no happier`);
    if (hunt.won) {
      assert.ok(!gatherings().length && !beastsNow().some(({ alone }) => alone));
    } else {
      assert.ok(hunt.dead && !hunt.killed);
    }
    for (const answer of told.opts.filter(({ ok }) => !ok || ok())) {
      const next = answer.f();
      if (next) {
        check(next);
      }
    }
  }
  assert.ok(
    ["1,0,0", "1,1,0", "1,1,1", "1,2,0", "0,0,1", "0,0,2"].every((way) => seen.has(way)),
    [...seen].join(" "),
  );
});

test("soldiers in time save everybody, but they can only be in one place in a season", () => {
  begin(1);
  const [first, second] = [animalsGather(ATTACKS[0]), animalsGather(ATTACKS[2])];
  find(askAbout(first), "Send soldiers").f();
  assert.equal(now().met, 1);
  assert.deepEqual(gatherings(), [second]);
  assert.equal(canSendSoldiers(), false);
  assert.ok(allAreOut());
  assert.equal(find(askAbout(second), "Send soldiers").ok(), false);
  check(find(askAbout(second), "Why can’t we").f());
  assert.equal(watchOver(CITY_SPOTS[second.city].x, second.city), 0);
  state.turn++;
  assert.ok(canSendSoldiers());
});

test("people who stay at home are fed, and nobody dies", () => {
  begin();
  const grain = state.grain;
  const gathering = animalsGather(ATTACKS[1]);
  find(askAbout(gathering), "Keep everybody").f();
  assert.ok(state.grain < grain);
  animalsPassMonth();
  animalsPassMonth();
  animalsPassMonth();
  assert.equal(gatherings().length, 0);
  assert.equal(beastsNow().length, 0);
});

test("a game saved before the animals came goes on, and so does one from before they gathered", () => {
  for (const beasts of [
    undefined,
    { bold: 0.4, last: 9, now: { kind: "mine", place: "mine", turn: 12 }, came: {} },
  ]) {
    begin();
    state.beasts = beasts;
    assert.deepEqual(beastsNow(), []);
    animalsPassMonth();
    animalsPassSeason();
    assert.ok(Array.isArray(state.beasts.now));
  }
});
