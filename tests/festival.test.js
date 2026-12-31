// The festival of drunkenness: when it can be held, what it does to an angry city, that what people let slip is true, and
// everything that is heard of it for the next nine months.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 23;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const guilds = await import("../src/guilds/guilds.js");
const held = await import("../src/festival/held.js");
const rules = await import("../src/festival/rules.js");
const scenes = await import("../src/festival/scenes.js");
const text = await import("../src/festival/text.js");
const later = await import("../src/rules/later.js");
const { remembers, memoriesOf } = await import("../src/rules/city-moods.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { passSeason } = await import("../src/rules/season.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
later.chance.begins = later.chance.goesOn = 1;

const [BUBASTIS, MEMPHIS] = [0, 1];
const told = [];
held.onFestival((facts) => told.push(facts));
const heard = new Set();
const hear = (scene) => {
  if (scene) {
    heard.add(scene.text);
    assert.doesNotMatch(scene.text, /undefined|\{|—/, scene.text);
    (scene.opts || []).forEach((option) => heard.add(option.t));
    if (scene.who && !["vizier", "medjay"].includes(scene.who) && !scene.who.startsWith("kid")) {
      assert.ok(findPerson(scene.who), scene.who);
    }
  }
  return scene;
};

function start() {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), {
    q: [],
    gold: 40,
    grain: 100,
    wine: 40,
    linen: 9,
    season: 0,
    turn: 30,
    hungryYear: 0,
  });
  now().childhood = null;
  now().pers.priest.taken = 0;
  now().cities.forEach((city) => Object.assign(city, { folk: 55, you: 55, recalls: {}, hold: 0 }));
  const crew = cityCrews().find((one) => one.city === BUBASTIS);
  crew.place = null;
  return guilds.makeGuildOf(crew, "winemakers");
}
beforeEach(start);

const option = (scene, words) => {
  const found = scene.opts.find(({ t }) => t.includes(words));
  assert.ok(found, words + " in " + scene.opts.map(({ t }) => t).join(" / "));
  return found;
};
// Goes to the festival and sits down at each lamp. `answer` chooses what to say there.
function goThere(answer = () => 0, where = 0) {
  const scene = hear(
    hear(
      hear(scenes.theyAskForIt())
        .opts.filter(({ asking }) => !asking)
        [where].f(),
    ).opts[0].f(),
  );
  let next = hear(scene.opts[0].f());
  const lamps = [];
  for (let step = 0; step < 30 && next && next.text !== text.NIGHT.dawn; step++) {
    lamps.push(next);
    const which = next.opts.length > 1 ? answer(next) : 0;
    next = hear(next.opts[which].f());
  }
  assert.equal(next?.text, text.NIGHT.dawn);
  assert.equal(now().festival.last.part, "dawn");
  next.opts.forEach(({ f }) => hear(f()));
  return lamps;
}
function waitFor(months) {
  now().q = [];
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    later.laterPassesMonth(false);
  }
  return now().q[0];
}

test("the first time, the winemakers announce it in the words that were asked for", () => {
  const scene = hear(scenes.theyAskForIt());
  assert.equal(
    scene.text,
    "Great Pharaoh! My heart beams with pride as I announce to you that our wine has been found pleasing to the gods. With this wine, and your royal decree, we are ready to celebrate a festival of drunkenness.",
  );
  assert.match(findPerson(scene.who).r, /winemakers/);
  scene.opts.filter(({ asking }) => asking).forEach(({ f }) => hear(f()));
  for (const wine of ["hate", undefined]) {
    now().king.wine = wine;
    now().king.cups = 0;
    const night = hear(option(hear(scenes.theyAskForIt()), "Hold it at").f());
    night.opts[0].f();
    assert.equal(now().king.cups, wine ? 0 : 1, "it adds up, for a pharaoh who drinks");
  }
});

test("it takes a whole guild, wine, grain, open vineyards, the flood and a goddess who is allowed", () => {
  assert.ok(rules.canHold());
  const no = (change) => {
    const guild = start();
    change(guild);
    assert.ok(!rules.canHold(), String(change));
  };
  no((guild) => (guild.school = 1));
  no((guild) => (guild.how = "fading"));
  no((guild) => (guild.closed = 1));
  no(() => (now().wine = 2));
  no(() => (now().grain = 2));
  no(() => (now().dry = 1));
  no(() => (now().season = 1));
  held.askAboutGods({ isBanned: (god) => god === "hathor" });
  no(() => 0);
  held.askAboutGods({ isBanned: () => false });
});

test("they ask once a year, and only again when a city is angry or it has been a long time", () => {
  assert.ok(rules.theyWouldAsk());
  hear(scenes.theyAskForIt());
  assert.ok(!rules.theyWouldAsk());
  now().year++;
  now().turn += 3;
  assert.ok(!rules.theyWouldAsk());
  now().cities[MEMPHIS].folk = 30;
  assert.ok(rules.theyWouldAsk());
  assert.match(hear(scenes.theyAskForIt()).text, /I was at Memphis/);
  assert.match(hear(scenes.theyAskForIt({ yours: 1 })).text, /You want us to hold it/);
  now().cities[MEMPHIS].folk = 55;
  now().year++;
  now().turn += 9;
  now().hungryYear = 1;
  assert.match(hear(scenes.theyAskForIt()).text, /a warm year.*haven’t eaten/s);
  ["hungry", "any"].forEach((kind) => {
    now().hungryYear = kind === "hungry" ? 1 : 0;
    assert.equal(hear(option(scenes.theyAskForIt(), "Not this year").f()).text, text.WHERE.noAnswer[kind]);
  });
});

test("it lifts an angry city the most, half as much soon after, and hardly at all in a hungry year", () => {
  const change = (folk, before = () => 0) => {
    start();
    const city = now().cities[MEMPHIS];
    city.folk = folk;
    before(city);
    rules.holdFestival(MEMPHIS, rules.SMALL);
    return city.folk - folk;
  };
  const angry = change(24);
  assert.ok(angry > 20, String(angry));
  assert.ok(change(60) < angry / 2);
  assert.ok(Math.abs(change(24, (city) => (city.drank = now().turn - 3)) - angry / 2) < 2.5);
  assert.ok(change(24, () => (now().hungryYear = 1)) < angry / 2.5);
  assert.ok(memoriesOf(now().cities[MEMPHIS]).some(({ key, liked }) => key === "festivalHeld" && !liked));
  start();
  const others = now().cities.map(({ folk }) => folk);
  rules.holdFestival(MEMPHIS, rules.GREAT);
  assert.ok(now().cities.every(({ folk }, i) => folk > others[i]));
});

test("whoever listens hears where it was held, and when", () => {
  told.length = 0;
  rules.holdFestival(MEMPHIS, rules.SMALL);
  rules.holdFestival(MEMPHIS, rules.GREAT);
  assert.deepEqual(told, [
    { god: "hathor", city: MEMPHIS, size: 1, turn: 30 },
    { god: "hathor", city: null, size: 2, turn: 30 },
  ]);
  assert.equal(held.lastFestival().size, 2);
});

const plots = { priests: "priest", army: "general", gov: "governor", family: "queen" };
test("a plot that is spoken of is a real one, and each answer to it matters", () => {
  for (const faction in plots) {
    for (const which of [0, 1, 2]) {
      start();
      now().fac[faction].plot = 40;
      const plot = now().fac[faction];
      const lamps = goThere((scene) => (scene.text.length > 200 && scene.opts.length === 3 ? which : 0));
      const mask = text.SLIPS.plot.open[faction].split("{n}")[0].slice(0, 40);
      assert.ok(
        lamps.some((scene) => scene.text.startsWith(mask)),
        faction,
      );
      if (which < 2) {
        assert.equal(plot.exposed, 1);
        assert.equal(!!rules.peopleAreCareful(), which === 1);
      } else {
        assert.ok(!plot.exposed);
        now().later.due = now().later.due.filter(({ name }) => name === "festival-cloak");
        const cloak = waitFor(2);
        assert.match(hear(cloak).text, new RegExp(nameOfPost(plots[faction])));
        hear(cloak.opts[0].f());
        assert.equal(plot.exposed, 1);
      }
    }
  }
});

test("nobody speaks of a plot that isn't there", () => {
  for (let i = 0; i < 60; i++) {
    start();
    Object.values(now().fac).forEach((faction) => (faction.plot = 0));
    now().kids = [];
    const all = goThere(() => i % 2)
      .map((scene) => scene.text)
      .join("\n");
    assert.doesNotMatch(all, /fish pond|a horse cost|clinks|mice|lie\./);
  }
});

test("everything else that they let slip is true too, and can be answered in every way", () => {
  const CITY = MEMPHIS;
  const kinds = {
    hold: () => (now().cities[CITY].hold = 2),
    memory: () => remembers(CITY, "grainTaken", 0),
    lie: () => (now().feel = { mem: {}, spied: {}, lies: [{ id: 1, tags: {}, knows: [], gained: {} }] }),
    thief: () => Object.assign(now().pers.priest, { taken: 4, caught: 0 }),
    child: (i) => {
      const child = now().kids[0];
      Object.assign(child, { age: 16, at: "home", wine: i % 2 ? "drink" : undefined });
      delete child.followed;
    },
  };
  for (const kind in kinds) {
    for (let i = 0; i < 40; i++) {
      start();
      now().cities[CITY].folk = 45;
      now().kids.forEach((child) => (child.age = 5));
      kinds[kind](i);
      goThere((scene) => i % scene.opts.length);
    }
  }
  assert.ok(memoriesOf(now().cities[CITY]).length);
});

test("those who weren't there hear about it from the Medjay, or from the vizier", () => {
  for (let i = 0; i < 12; i++) {
    for (const words of ["Medjay on the bank", "At home"]) {
      start();
      now().fac.army.plot = i % 2 ? 40 : 0;
      now().cities[MEMPHIS].you = [10, 40, 90][i % 3];
      now().cities[MEMPHIS].folk = 42;
      const where = hear(scenes.theyAskForIt())
        .opts.filter(({ asking }) => !asking)[0]
        .f();
      const after = hear(option(where, words).f());
      assert.equal(now().festival.last.part, "whole");
      after.opts.forEach(({ f }) => hear(f()));
      after.opts.filter(({ asking }) => asking).forEach(({ f }) => hear(f()));
    }
  }
});

test("after somebody has been taken away, people talk about the fishing", () => {
  rules.theyWereListenedTo(MEMPHIS);
  for (const which of [0, 1]) {
    const lamps = goThere(() => which);
    assert.equal(lamps[0].text, text.CAREFUL.open);
    now().turn++;
  }
});

test("what comes of it can be heard to the end", () => {
  const facts = { city: MEMPHIS, faction: "army", name: nameOfPost("general") };
  now().fac.army.plot = 40;
  for (const name of ["widow", "rope", "cloak", "born", "couple", "hushed"]) {
    const come = () => {
      later.stillToCome().length = 0;
      later.comeBackLater("festival-" + name, 1, facts);
      return waitFor(2);
    };
    come().opts.forEach((_, i) => {
      const scene = hear(come());
      hear(scene.opts[i].f());
      if (name === "widow" && i === 1) {
        assert.equal(now().festival.rope, 1);
      }
    });
  }
  const before = now().people * 100 - (now().short || 0);
  later.comeBackLater("festival-born", 1, facts);
  waitFor(2).opts[0].f();
  assert.equal(now().people * 100 - now().short, before + 10);
  now().cities[MEMPHIS].dead = 1;
  later.comeBackLater("festival-widow", 1, facts);
  assert.equal(waitFor(2), undefined);
});

test("the winemakers come to the door by themselves when the river rises", () => {
  now().season = 2;
  now().king.left = 20;
  passSeason();
  assert.equal(now().season, 0);
  assert.ok(now().q.some((scene) => scene.text === text.ASKS_YOU.first));
});

test("nothing that was written is never said", () => {
  const lines = (words) =>
    typeof words === "string"
      ? [words]
      : typeof words === "object"
        ? Object.values(words).flatMap(lines)
        : [];
  const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  const all = [...heard].join("\n");
  const { NOTES, ...spoken } = text;
  const roles = new Set([
    ...lines(text.LATER.role),
    ...lines(text.SLIPS.plot.role),
    ...text.STORIES.map(({ role }) => role),
    ...Object.values(text.SLIPS).flatMap(({ role }) => (typeof role === "string" ? [role] : [])),
    text.CAREFUL.role,
  ]);
  const silent = lines(spoken).filter(
    (line) => !roles.has(line) && !/^(Costs|Fewer people)/.test(line) && !all.includes(known(line)),
  );
  assert.deepEqual(silent, []);
  lines(text).forEach((line) => assert.doesNotMatch(line, /\bking\b|—|camel|hack/i));
  assert.ok(NOTES);
});

test("somebody at a lamp can give their own god away", async () => {
  const { whatIsHeard } = await import("../src/festival/slips.js");
  const line = { who: "vizier", mood: "calm", text: "By Anubis, that's good.", answers: [] };
  held.askAboutGods({ letsSlip: (city) => (city === MEMPHIS ? line : null) });
  const said = (city) => whatIsHeard(city, 3).map((next) => next().text);
  assert.ok(said(MEMPHIS).includes(line.text));
  assert.ok(!said(BUBASTIS).includes(line.text));
  held.askAboutGods({ letsSlip: () => null });
});
