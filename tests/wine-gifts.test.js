// Wine as a present: what each taste makes of it, what can be found out beforehand, and what is heard of it months later.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 17;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const gifts = await import("../src/events/wine-gifts.js");
const { giftMoves, TASTES, tasteOf } = await import("../src/rules/taste.js");
const { pressWine } = await import("../src/rules/wine.js");
const { rollNature } = await import("../src/rules/sliders.js");
const later = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { visit } = await import("../src/events/audiences.js");
const { visitCity } = await import("../src/events/city-visits.js");
const { visitTrader, willBring } = await import("../src/rules/trade.js");
const guilds = await import("../src/guilds/guilds.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { winePassesSeason } = await import("../src/rules/wine-season.js");
const { goTo } = await import("./stay-helper.js");
const text = await import("../src/text/wine-gifts.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
later.chance.begins = later.chance.goesOn = 1;

const POSTS = ["priest", "general", "governor"];
const heard = new Set();
const hear = (scene) => {
  if (scene) {
    heard.add(scene.text);
    (scene.opts || []).forEach((option) => heard.add(option.t));
  }
  return scene;
};

beforeEach(() => {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], gold: 40, grain: 100, wine: 0 });
  now().childhood = null;
  Object.assign(pressWine(30), { q: 2, said: 2 });
  later.stillToCome();
});

const gift = (who) => gifts.giftOptions(who)[0].f();
const pour = (who) => gift(who).opts[0].f();
const loyalty = (who) => now().fac[{ priest: "priests", general: "army", governor: "gov" }[who]].L;
function waitFor(months) {
  now().q = [];
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    later.laterPassesMonth(false);
  }
  return now().q[0];
}

test("everybody keeps the taste that they have, and there are people of every kind", () => {
  const counts = {};
  for (let i = 0; i < 400; i++) {
    const person = rollNature();
    const taste = tasteOf(person);
    assert.equal(tasteOf(person), taste);
    counts[taste] = (counts[taste] || 0) + 1;
  }
  TASTES.forEach((taste) => assert.ok(counts[taste] > 60, taste + " " + counts[taste]));
});

test("wine pleases some and offends others, and a second jar soon after does less", () => {
  for (const who of POSTS) {
    for (const [cup, sign] of [
      ["likes", 1],
      ["offended", -1],
      ["gold", 1],
    ]) {
      now().pers[who].cup = cup;
      delete now().pers[who].given;
      Object.values(now().fac).forEach((faction) => (faction.L = 50));
      hear(gift(who));
      now().cellar.lots = [];
      now().wine = 0;
      const thin = Object.assign(pressWine(5), { q: 1, said: 3 });
      if (cup === "likes") {
        hear(pour(who));
        assert.ok(loyalty(who) < 50, "the label doesn't help once it's open");
        Object.values(now().fac).forEach((faction) => (faction.L = 50));
        delete now().pers[who].given;
      }
      thin.q = 2;
      hear(pour(who));
      assert.equal(Math.sign(loyalty(who) - 50), sign, who + " " + cup);
      hear(gift(who).opts.at(-2).f());
    }
  }
  const person = { ...rollNature(), cup: "likes" };
  const first = giftMoves(person, "wine", 10);
  person.given = 10;
  assert.equal(giftMoves(person, "wine", 11), first / 2);
  assert.ok(giftMoves(person, "wine", 20, { quality: 1 }) < 0, "thin wine is an insult");
  assert.ok(giftMoves(person, "wine", 20, { labelled: true }) > first);
});

test("a gift that lands takes something off a plot", () => {
  now().pers.general.cup = "likes";
  now().fac.army.plot = 40;
  pour("general");
  assert.ok(now().fac.army.plot < 40);
});

test("the vizier has watched them all, and is left guessing by those who give nothing away", () => {
  for (const [open, kind] of [
    [0, "knows"],
    [3, "guesses"],
  ]) {
    for (const cup of TASTES) {
      now().pers.priest.cup = cup;
      now().pers.priest.tr[4] = open;
      const scene = hear(hear(gifts.whoLikesWine().f()).opts[0].f());
      const line = text.WHO_LIKES_IT[kind][cup];
      assert.ok(scene.text.includes(line.split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0]));
      hear(scene.opts[0].f());
    }
  }
  const spoken = visit("vizier");
  assert.ok(spoken.opts.some(({ t }) => t === text.WHO_LIKES_IT.t));
});

test("the leader of a city can be given a jar, and the visit goes on", () => {
  for (const cup of TASTES) {
    Object.assign(now(), { aud: 3, aboard: null, seen: {} });
    const city = now().cities[1];
    Object.assign(city, { stage: 0, bond: 50, folk: 60, seen: -9 });
    city.noble.cup = cup;
    const house = goTo(visitCity(1), "leader’s house");
    const find = (words) => house.opts.find(({ t }) => t === words);
    hear(house);
    hear(find(text.ASK_THE_CUPS.t).f());
    const opened = hear(find(text.GIVE.t).f());
    hear(opened.opts.at(-1).f());
    const before = city.bond;
    const after = hear(opened.opts[0].f());
    const moved = city.bond - before;
    if (cup === "likes") {
      now().cellar.lots.forEach((lot) => (lot.q = 1));
      hear(opened.opts[0].f());
      now().cellar.lots.forEach((lot) => (lot.q = 2));
    }
    assert.equal(Math.sign(moved), cup === "offended" ? -1 : 1);
    assert.ok(after.opts.length && !after.opts.some(({ t }) => t === text.GIVE.t));
  }
});

test("what comes of it can be heard to the end, for everybody, and not if they are gone", () => {
  const everyWay = (scene, then) => scene.opts.forEach((_, i) => then(i));
  for (const [who, name] of [
    ["general", () => nameOfPost("general")],
    ["noble4", () => now().cities[4].noble.n],
  ]) {
    const { comeBackLater, comesBack } = later;
    for (const key of ["likes", "drinks", "sober", "worse", "offended", "water", "gold", "jar"]) {
      assert.ok(comesBack("wine-gift-" + key));
      const come = () => {
        now().later.due = [];
        comeBackLater("wine-gift-" + key, 1, { who, name: name() });
        return waitFor(2);
      };
      everyWay(come(), (i) => {
        const scene = hear(come());
        Object.assign(now(), { gold: 40, wine: 5 });
        const said = hear(scene.opts[i].f());
        assert.doesNotMatch(said.text, /undefined|\{|—/);
      });
    }
    now().later.due = [];
    comeBackLater("wine-gift-likes", 1, { who, name: "Nobody" });
    assert.equal(waitFor(2), undefined);
  }
});

test("a guild's wine buys more, and more again once scribes have labelled it", () => {
  const plain = willBring("cedar", "wine");
  const other = willBring("cedar", "linen");
  assert.equal(plain, other);
  const crew = (city) => cityCrews().find((one) => one.city === city);
  guilds.makeGuildOf(crew(0), "winemakers");
  const guild = willBring("cedar", "wine");
  assert.ok(guild > plain);
  assert.equal(willBring("cedar", "linen"), other);
  hear(
    visitTrader()
      .opts.find(({ t }) => t === "Wine.")
      .f(),
  );
  guilds.makeGuildOf(crew(3), "scribes");
  assert.ok(willBring("grain", "wine") > 11 * 1.5, willBring("grain", "wine") + " " + guild);
  now().cellar.goes = "abroad";
  now().dust = 0;
  const { gold } = now();
  winePassesSeason();
  assert.ok(now().gold + now().dust >= gold + 1.7);
});

test("nothing that was written is never said", () => {
  const lines = (words) => (typeof words === "string" ? [words] : Object.values(words).flatMap(lines));
  const all = [...heard].join("\n");
  const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  const never = /^(Who at court|Costs|Wine from|Servant|Wine seller|Cook in)/;
  const silent = lines(text).filter((line) => !never.test(line) && !all.includes(known(line)));
  assert.deepEqual(silent, []);
  lines(text).forEach((line) => assert.doesNotMatch(line, /\bking\b|—|camel|hack/i));
});
