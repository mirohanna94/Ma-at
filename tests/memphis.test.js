// Memphis, the first city after Thebes that you walk into: the ground of its quarters, who gets them, what the signs say, and that
// statues and houses keep out of them.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { visitCity } from "../src/events/city-visits.js";
import { cityBelief } from "../src/gods/belief-store.js";
import { guildStore, makeGuildOf } from "../src/guilds/guilds.js";
import { TRADE_IDS } from "../src/guilds/trades.js";
import { CITY_SPOTS } from "../src/map/geography.js";
import { GREAT_CITY } from "../src/map/great-city.js";
import { cityPlans } from "../src/map/growing-cities.js";
import { insideOf } from "../src/ui/inside-cities.js";
import { inAYard, YARD } from "../src/map/district-ground.js";
import { inTheWay } from "../src/map/statue-ground.js";
import { cityCrews } from "../src/rules/city-crews.js";
import { cityForStatues } from "../src/rules/city-growth.js";
import { landMemory } from "../src/rules/land.js";
import { MEMPHIS } from "../src/rules/masons.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { GOD_FACETS } from "../src/text/god-facets.js";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { BoxGeometry } = await import("three");
const { models } = await import("../src/art/shapes.js");
const { FACET_CORNERS } = await import("../src/districts/facet-corner.js");
const { keepInTown, placeAt, signReach } = await import("../src/ui/city-stroll.js");
const { quartersNow, shownFacet } = await import("../src/districts/quarters-now.js");
const { TRADE_BUILDINGS } = await import("../src/districts/trade-buildings.js");

models.palmA ??= models.palmB ??= models.palmC ??= new BoxGeometry().toNonIndexed(); // the real ones come with the page
const plan = cityPlans[MEMPHIS];

function guildsOf(...trades) {
  guildStore().list = guildStore().list.filter(({ city }) => city !== MEMPHIS);
  const crews = cityCrews().filter(({ city }) => city === MEMPHIS);
  return trades.map((trade, i) => {
    if (!crews[i]) {
      crews[i] = { ...crews[0], id: 900 + i, guild: undefined };
      cityCrews().push(crews[i]);
    }
    return Object.assign(makeGuildOf(crews[i], trade), { how: "thriving" });
  });
}
function signsOf() {
  let scene = visitCity(MEMPHIS);
  while (scene && !scene.opts.some(({ at }) => at)) {
    scene = scene.opts.at(-1).f();
  }
  return scene;
}
const everyWord = (scene) => [scene.text, ...(scene.opts ?? []).flatMap(({ t, sub }) => [t, sub])].join(" ");

const begin = () => {
  newGame();
  state.kids = [];
  state.q = [];
  state.aud = 4;
  state.cities[MEMPHIS].stage = 0;
  landMemory().cities[MEMPHIS].built = 0.45;
};
beforeEach(begin);

test("no house, tree or street stands in a yard, and each has streets of its own", () => {
  for (const town of cityPlans.filter(({ index }) => index !== GREAT_CITY)) {
    const { id } = CITY_SPOTS[town.index];
    assert.equal(town.yards.length, 2, id);
    for (const { x, z } of [...town.plots, ...town.trees]) {
      assert.ok(!inAYard(town, ...town.toPlan(x, z)), id);
    }
    for (const { side, u, v } of town.yards) {
      assert.ok(town.plots.filter(({ district }) => district === side).length > 5, `${id} ${side}`);
      assert.ok(town.reachedAt(u, v) < 0.45, `${id} never reaches its ${side} yard`);
    }
  }
});

test("everything that has a sign stands apart in every town", () => {
  for (const { index } of cityPlans.filter((town) => ![GREAT_CITY, MEMPHIS].includes(town.index))) {
    const { spots } = insideOf(index);
    const all = Object.entries(spots);
    for (const [i, [name, one]] of all.entries()) {
      for (const [other, two] of all.slice(i + 1)) {
        const apart = Math.hypot(one.u - two.u, one.v - two.v);
        assert.ok(apart > 1, `${CITY_SPOTS[index].id}: ${name} and ${other}`);
      }
    }
  }
});

test("every trade has buildings and things for its roofs, and every love of Ptah has a corner", () => {
  for (const trade of TRADE_IDS) {
    const { hall, more, done, main, roofs } = TRADE_BUILDINGS[trade];
    assert.ok(hall().length && more().length && done().length && roofs.length === 3, trade);
    assert.ok(Math.abs(main.x) + main.wide / 2 <= YARD.wide, trade);
  }
  for (const [n, { id }] of GOD_FACETS.ptah.sides.entries()) {
    cityBelief(MEMPHIS).side = n;
    assert.equal(shownFacet(MEMPHIS), id);
    assert.ok(FACET_CORNERS[id].corner().length && FACET_CORNERS[id].token().length);
  }
});

test("a guild keeps its quarter when the one beside it is gone", () => {
  const [first, second] = guildsOf("weavers", "smiths");
  const before = quartersNow(MEMPHIS);
  assert.deepEqual([before.south.guild, before.north.guild], [first, second]);
  guildStore().list = guildStore().list.filter((guild) => guild !== first);
  const after = quartersNow(MEMPHIS);
  assert.equal(after.south, null);
  assert.equal(after.north.guild, second);
});

test("the signs are those of Memphis, and a guild in trouble needs you", () => {
  const [, smiths] = guildsOf("weavers", "smiths");
  smiths.how = "struggling";
  const scene = signsOf();
  assert.equal(scene.signs, "all");
  const signs = Object.fromEntries(scene.opts.filter(({ at }) => at).map((one) => [one.at, one]));
  assert.equal(signs.temple.sign, "Temple of Ptah");
  assert.equal(signs.south.sign, "Weavers’ quarter");
  assert.ok(signs.north.needs && !signs.south.needs);
  assert.ok(Object.values(signs).every(({ sign }) => sign && !/[{}]|undefined/.test(sign)));
});

test("what a guild says in Memphis names neither Thebes nor Amun", () => {
  for (const trade of TRADE_IDS) {
    begin();
    Object.assign(state, { grain: 200, gold: 60, stone: 40, cedar: 30, linen: 30, acacia: 20 });
    guildsOf(trade);
    const scene = signsOf()
      .opts.find(({ at }) => at === "south")
      .f();
    assert.ok(!/Thebes|Amun|[{}]/.test(everyWord(scene)), trade + ": " + everyWord(scene));
  }
});

test("a statue can stand in the town, but not in a yard or on the god’s corner", () => {
  const at = ({ u, v }) => {
    const { x, z } = plan.toMap(u, v);
    return inTheWay(cityForStatues(MEMPHIS), x, z, 0.5);
  };
  plan.yards.forEach((yard) => assert.equal(at(yard), "house"));
  assert.ok(at(plan.shrines.corner));
  assert.equal(at({ u: plan.shrines.corner.u, v: plan.shrines.corner.v - 1.2 }), null);
});

test("whoever goes through the town stays in it, and never ends up inside the temple", () => {
  const bounds = { u0: -9, v0: 0, u1: 9, v1: 11 };
  const block = { u0: -4, u1: 4, v0: 4 };
  assert.deepEqual(keepInTown([20, -3], bounds, block), [9, 0]);
  assert.deepEqual(keepInTown([0.5, 4.5], bounds, block), [0.5, 4]);
  assert.deepEqual(keepInTown([-3.8, 9], bounds, block), [-4, 9]);
  assert.deepEqual(keepInTown([3.8, 9], bounds, block), [4, 9]);
  assert.deepEqual(keepInTown([6, 3], bounds, block), [6, 3]);
});

test("a tap means the nearest place, and signs further off show from higher up", () => {
  const places = [
    { at: "temple", u: 0, v: 3 },
    { at: "south", u: 3, v: 2 },
  ];
  assert.equal(placeAt([0.4, 2.6], places).at, "temple");
  assert.equal(placeAt([2.6, 2], places).at, "south");
  assert.equal(placeAt([-5, 8], places), null);
  assert.ok(signReach(5) < 3 && signReach(12.5) > 12);
});
