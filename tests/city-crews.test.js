// Crews with a home: their trades, their dead, and the quarrels between them.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const orders = await import("../src/rules/orders.js");
const { changeCrews, crewsCarryOn, sendCrew } = orders;
const crewRules = await import("../src/rules/city-crews.js");
const {
  cityCrews,
  cityCrewsPassSeason,
  crewById,
  crewsAtHome,
  crewsOf,
  crewWorth,
  handsInTheFields,
  harvestFromHome,
} = crewRules;
const { peopleDie } = await import("../src/rules/deaths.js");
const { armyStrength } = await import("../src/rules/battle.js");
const { forecastHarvest } = await import("../src/rules/work.js");
const { giveOrders, patienceLost, startChanging } = await import("../src/rules/changed-orders.js");
const quarrels = await import("../src/rules/quarrels.js");
const { crewsWhoClash, foremanComes, quarrelsPassMonth, somebodyDied, visitTheSite, whyTheyClash } = quarrels;
const { faithOf, newcomersArrive } = await import("../src/gods/faith.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { CREW_PLACES } = orders;
const { CREW_TRADES, FOREMAN_SAYS } = await import("../src/text/city-crews.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const [BUBASTIS, MEMPHIS, HERAKLEOPOLIS, , THEBES, SAIS, , EDFU] = Array(9).keys();
const crewFrom = (city, nth = 0) => cityCrews().find((crew) => crew.city === city && crew.nth === nth);

function start() {
  newGame();
  beginTowns();
  now().q = [];
  now().season = 0;
  now().site = { type: "temple", at: "karnak", p: 0, c: 19 };
}

test("every city sends a crew, Thebes sends two, and a city that grows sends another", () => {
  start();
  assert.equal(cityCrews().length, 10);
  assert.equal(cityCrews().filter((crew) => crew.city === THEBES).length, 2);
  now().land.cities[SAIS].size = 25;
  cityCrewsPassSeason();
  assert.equal(cityCrews().length, 11);
  now().land.cities[SAIS].size = 21;
  cityCrewsPassSeason();
  assert.equal(cityCrews().length, 11);
  now().land.cities[SAIS].size = 15;
  now().cities[EDFU].dead = 1;
  cityCrewsPassSeason();
  assert.equal(cityCrews().length, 9);
});

test("crews are best at their own trade, and changeCrews sends the one that suits", () => {
  start();
  const masons = crewFrom(MEMPHIS);
  assert.ok(crewWorth(masons, "site") > crewWorth(crewFrom(BUBASTIS), "site"));
  makeGuildOf(crewFrom(HERAKLEOPOLIS), "builders");
  crewFrom(HERAKLEOPOLIS).love = 100;
  changeCrews("canals", 1);
  assert.equal(crewsOf("canals")[0].city, HERAKLEOPOLIS);
  sendCrew(crewFrom(EDFU), "barracks");
  const spears = armyStrength();
  sendCrew(crewFrom(EDFU), null);
  sendCrew(crewFrom(BUBASTIS), "barracks");
  assert.ok(armyStrength() <= spears);
  for (const place of CREW_PLACES) {
    assert.ok(FOREMAN_SAYS.other[place], place);
  }
});

test("crews who are away aren't there to sow or to cut, and in the flood nothing is lost", () => {
  start();
  now().season = 2;
  now().planted = { delta: 5, middle: 4, thebes: 4, away: 0 };
  now().guilds = []; // a guild's people don't farm as well
  crewsCarryOn();
  const full = forecastHarvest();
  assert.equal(handsInTheFields(), 1);
  crewsAtHome()
    .slice(0, 5)
    .forEach((crew) => sendCrew(crew, "canals"));
  assert.ok(forecastHarvest() < full * 0.95);
  assert.ok(Math.abs(orders.harvestBecauseOfHome() - full * harvestFromHome()) <= 2);
  cityCrews().forEach((crew) => (crew.place = "canals"));
  now().planted.away = 10;
  assert.ok(Math.abs(handsInTheFields() - 0.6) < 0.001);
});

test("the dead are missed at home", () => {
  start();
  const crew = crewFrom(EDFU);
  sendCrew(crew, "mine");
  const { bond } = now().cities[EDFU];
  const { people } = now();
  assert.equal(peopleDie(60, "mine"), 60);
  assert.equal(crew.men, 140);
  assert.equal(now().people, people);
  assert.ok(now().cities[EDFU].bond < bond);
  assert.ok(crewWorth(crew) < 0.85);
  sendCrew(crew, null);
  cityCrewsPassSeason();
  assert.equal(crew.men, 150);
});

// Memphis and Sais at one building, with priests who couldn't be more different.
function rivals(rich = [1, 1, 1, 3, 1]) {
  start();
  faithOf(MEMPHIS).tr = rich;
  faithOf(SAIS).tr = [1, 0, 1, 0, 0];
  sendCrew(crewFrom(MEMPHIS), "site");
  sendCrew(crewFrom(SAIS), "site");
  faithOf(MEMPHIS).came = faithOf(SAIS).came = null;
  now().quarrel = { one: crewFrom(MEMPHIS).id, other: crewFrom(SAIS).id, place: "site", step: 1, next: 1 };
}

test("crews of priests who are opposites clash, and work worse for it", () => {
  rivals([1, 3, 1, 3, 3]);
  const worse = crewWorth(crewFrom(MEMPHIS));
  now().quarrel = null;
  assert.ok(worse < crewWorth(crewFrom(MEMPHIS)));
  assert.ok(crewsWhoClash());
  assert.deepEqual(whyTheyClash(MEMPHIS, SAIS), { reason: "gold", rich: MEMPHIS, plain: SAIS });
  faithOf(MEMPHIS).tr = [1, 3, 1, 1, 3];
  assert.equal(whyTheyClash(MEMPHIS, SAIS).reason, "harsh");
  newcomersArrive(SAIS);
  faithOf(SAIS).came.from = MEMPHIS;
  assert.equal(whyTheyClash(SAIS, MEMPHIS).reason, "singers");
});

test("left alone it goes from a complaint to a death in two months, and then both are home", () => {
  rivals([1, 3, 1, 3, 3]);
  now().quarrel = null;
  for (let month = 0; month < 30 && !now().quarrel; month++) {
    matterStore().month++;
    quarrelsPassMonth();
  }
  const steps = [];
  for (let month = 0; month < 2; month++) {
    steps.push(now().quarrel.step);
    matterStore().month++;
    assert.equal(quarrelsPassMonth(), true);
  }
  steps.push(now().quarrel.step);
  assert.deepEqual(steps, [1, 2, 3]);
  matterStore().month++;
  assert.equal(quarrelsPassMonth(), false);
  now().q.pop().opts[0].f();
  assert.equal(crewsOf("site").length, 0);
  assert.equal(now().quarrel, null);
});

test("moving a crew because of the news isn't wavering, but the crew minds", () => {
  rivals();
  giveOrders();
  now().orders.doubt = 3;
  foremanComes();
  const { love } = crewFrom(MEMPHIS);
  startChanging();
  sendCrew(crewFrom(SAIS), "canals");
  giveOrders();
  assert.equal(now().orders.doubt, 3);
  assert.equal(patienceLost(), 3);
  assert.equal(crewFrom(MEMPHIS).love, love);
});

// Every answer to every question, for every reason, and nothing left unfilled.
test("every way through a quarrel can be played", () => {
  const seen = new Set();
  const play = (begin) => {
    const paths = [[]];
    let count = 0;
    while (paths.length && count++ < 4000) {
      const path = paths.pop();
      begin();
      let scene = begin.scene();
      for (const index of path) {
        scene = scene.opts[index].f();
      }
      if (!scene) {
        continue;
      }
      assert.doesNotMatch(scene.text, /\{|undefined/);
      if (scene.who) {
        const person = scene.who.startsWith("foreman") ? findPerson(scene.who) : {};
        assert.ok(person, scene.who);
      }
      seen.add(scene.text);
      for (const option of scene.opts || []) {
        assert.doesNotMatch(option.t + (option.sub || ""), /\{|undefined/);
      }
      if (path.length < 6) {
        (scene.opts || []).forEach((option, index) => {
          if (!option.ok || option.ok()) {
            paths.push([...path, index]);
          }
        });
      }
    }
  };
  const priests = { gold: [1, 1, 1, 3, 1], harsh: [1, 3, 1, 1, 1], singers: [1, 1, 1, 1, 1] };
  for (const reason in priests) {
    const begin = () => {
      rivals(priests[reason]);
      if (reason === "singers") {
        newcomersArrive(SAIS);
        faithOf(SAIS).came.from = MEMPHIS;
      }
    };
    const visit = () => visitTheSite(crewById(now().quarrel.one), crewById(now().quarrel.other));
    for (const scene of [visit, somebodyDied]) {
      begin.scene = scene;
      play(begin);
    }
  }
  const begin = () => rivals();
  begin.scene = foremanComes;
  play(begin);
  assert.ok(seen.size > 30, String(seen.size));
});

test("people left at home send in what their city is good for, and nothing once they have gone", () => {
  start();
  now().cities.forEach((city) => (city.bond = 50));
  const home = crewRules.madeAtHome();
  assert.ok(home.grain > 0 && home.gold > 0 && home.stone > 0 && home.wine > 0);
  sendCrew(crewFrom(HERAKLEOPOLIS), "canals");
  assert.equal(home.grain - crewRules.madeAtHome().grain, 1);
  const before = now().grain;
  cityCrewsPassSeason();
  cityCrewsPassSeason();
  assert.ok(now().grain - before >= Math.floor(crewRules.madeAtHome().grain * 2));
  for (const crew of cityCrews()) {
    sendCrew(crew, "canals");
  }
  assert.deepEqual(Object.values(crewRules.madeAtHome()), [0, 0, 0, 0, 0]);
});

test("every trade has something to do at home, and something to find", () => {
  for (const { home, homeNote, find } of Object.values(CREW_TRADES).flat()) {
    assert.ok(homeNote && Object.keys(home).length === 1 && Object.values(home)[0] <= 1);
    assert.match(find.text, /\{things\}/);
    assert.ok(Object.keys(find.gives).every((thing) => typeof now()[thing] === "number"));
  }
});

test("a city that loves the pharaoh sends a tribute, which is more than its tax", () => {
  start();
  const crew = crewFrom(EDFU);
  now().cities.forEach((city) => (city.bond = 50));
  const tax = crewRules.paysFromHome(crew).gold;
  now().cities[EDFU].bond = 80;
  assert.ok(crewRules.paysFromHome(crew).gold > tax);
  assert.deepEqual(crewRules.citiesSendingTribute(), ["Edfu"]);
  cityCrewsPassSeason();
  const words = now()
    .log.map(({ t }) => t)
    .join(" ");
  assert.match(words, /paid their taxes/);
  assert.match(words, /Edfu sent more than its tax, as a tribute/);
});

test("a quarrel that has killed somebody waits for the pharaoh, and gets no worse", () => {
  rivals();
  now().quarrel.step = 3;
  now().quarrel.next = 0;
  assert.equal(quarrelsPassMonth(), false);
  assert.equal(now().quarrel.step, 3);
  assert.ok(crewWorth(crewFrom(MEMPHIS)) > 0);
});
