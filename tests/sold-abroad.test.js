// What thriving guilds make beyond the pharaoh's share: the merchants sell it, pay tax on it, and sometimes keep some of it back.
import assert from "node:assert/strict";
import { test } from "node:test";
let dice = 5;
let fixed = null;
Math.random = () => fixed ?? (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf, guildsOf } = await import("../src/guilds/guilds.js");
const { merchantsComeHome } = await import("../src/guilds/year.js");
const { abroadPays, sellAbroad } = await import("../src/guilds/sold-abroad.js");
const { FIRST_SALE, HARBOUR_COUNTED, MERCHANT_CAUGHT, NOT_ALL_OF_IT, REMEMBERS } =
  await import("../src/guilds/sold-abroad-text.js");
const { natureOfMaster } = await import("../src/mines/shut-mines.js");
const { laterPassesMonth, chance } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { giveOutGoods, makeFromCopper, platesPay } = await import("../src/rules/copper-goods.js");
const game = await import("../src/rules/state.js");
const now = () => game.state;
const MAKERS = ["weavers", "winemakers", "papyrusmakers", "smiths"];

function start(...trades) {
  fixed = null;
  Object.assign(chance, { begins: 1, goesOn: 1 });
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], log: [], turn: 12, season: 0, gold: 0, dust: 0, grain: 200 });
  now().cities.forEach((city) => (city.bond = 50));
  cityCrews().forEach((crew) => {
    delete crew.guild;
    delete crew.place;
    crew.men = 200;
  });
  now().guilds.list = [];
  trades.forEach((trade, i) => makeGuildOf(cityCrews()[i], trade));
  trades.forEach((trade) => Object.assign(guildsOf(trade)[0], { how: "thriving" }));
  if (trades.includes("merchants")) {
    natureOfMaster(guildsOf("merchants")[0]).tr = [0, 0, 0, 0, 0];
  }
}
const merchants = () => guildsOf("merchants")[0];
const greedy = () => (natureOfMaster(merchants()).tr = [0, 0, 0, 3, 3]);
const earned = () => Math.round((now().gold + (now().dust || 0)) * 100) / 100;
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

test("each thriving guild pays tax through the merchants, and a city that loves you sends more", () => {
  start("merchants");
  merchantsComeHome();
  assert.equal(earned(), 1);
  start("merchants", ...MAKERS);
  merchantsComeHome();
  assert.equal(earned(), 7);
  start("merchants", ...MAKERS);
  now().cities.forEach((city) => (city.bond = 80));
  merchantsComeHome();
  assert.equal(earned(), 10);
  assert.ok(now().log.some(({ t }) => /linen from/.test(t)));
});

test("a guild that goes short has nothing to sell, and without merchants nobody pays", () => {
  start("merchants", ...MAKERS);
  guildsOf("smiths")[0].how = "struggling";
  assert.equal(sellAbroad(merchants()).tax, 4.5);
  start(...MAKERS);
  const stores = { linen: now().linen, wine: now().wine };
  merchantsComeHome();
  assert.equal(earned(), 0);
  assert.deepEqual({ linen: now().linen, wine: now().wine }, stores);
  assert.equal(now().log.filter(({ t }) => /nobody there knows/.test(t)).length, 1);
});

test("plates bring in gold, and merchants get half as much again", () => {
  start("smiths");
  makeFromCopper("abroad");
  assert.equal(giveOutGoods(2, 1, 0), "abroad");
  assert.equal(platesPay(2, 1), 3);
  assert.equal(abroadPays(), 1);
  start("merchants");
  assert.equal(platesPay(2, 1), 4.5);
});

test("the first tax is brought to court, and can be given back", () => {
  start("merchants", "weavers");
  now().gold = 10;
  merchantsComeHome();
  const [scene] = now().q;
  assert.doesNotMatch(scene.text, /[{}]/);
  assert.equal(choose(scene, FIRST_SALE.give).text, FIRST_SALE.giveAnswer);
  now().q.length = 0;
  merchantsComeHome();
  assert.equal(now().q.length, 0, "an honest master has nothing else to say");
});

test("a grasping master hides a third, unless good scribes count", () => {
  start("merchants", ...MAKERS);
  greedy();
  assert.equal(sellAbroad(merchants()).tax, 4);
  assert.equal(merchants().hid, 2);
  makeGuildOf(cityCrews()[5], "scribes");
  assert.equal(sellAbroad(merchants()).tax, 6);
  now().guilds.sells = 1;
  merchantsComeHome();
  const [scene] = now().q;
  assert.equal(scene.text, NOT_ALL_OF_IT.scribes);
  const before = earned();
  const master = choose(scene, NOT_ALL_OF_IT.bring);
  assert.equal(choose(master, MERCHANT_CAUGHT.forgive).text, MERCHANT_CAUGHT.forgiveAnswer);
  assert.equal(earned(), before + 2);
  assert.equal(merchants().hid, undefined);
  const again = comesBack(16);
  assert.equal(again.text, REMEMBERS.open);
  assert.equal(choose(again, REMEMBERS.yours).text, REMEMBERS.yoursAnswer);
});

test("without scribes, somebody who sold to them wonders, and the harbour can be counted", () => {
  start("merchants", ...MAKERS);
  greedy();
  now().guilds.sells = 1;
  fixed = 0.1;
  merchantsComeHome();
  const [scene] = now().q;
  assert.match(scene.text, /my cousin/);
  assert.doesNotMatch(scene.text, /[{}]/);
  choose(scene, NOT_ALL_OF_IT.count);
  fixed = 0.9;
  const report = comesBack(10);
  assert.equal(report.text, HARBOUR_COUNTED.found);
  const old = merchants().master.n;
  const answer = choose(choose(report, HARBOUR_COUNTED.bring), MERCHANT_CAUGHT.dismiss);
  assert.doesNotMatch(answer.text, /[{}]/);
  assert.notEqual(merchants().master.n, old);
});

test("a master who was left alone goes on hiding, even from good scribes", () => {
  start("merchants", "weavers", "smiths", "scribes");
  greedy();
  merchants().hid = 2;
  now().guilds.sells = 1;
  merchantsComeHome();
  choose(now().q[0], NOT_ALL_OF_IT.leave);
  now().q.length = 0;
  merchantsComeHome();
  assert.equal(merchants().hid, 3);
  assert.equal(now().q.length, 0);
});
