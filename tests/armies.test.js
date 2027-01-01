// The army that the soldiers' guilds train: what it costs, where it stands, whom it follows, and everything that people say.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 19;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { passSeason } = await import("../src/rules/season.js");
const { chance, laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { matterStore } = await import("../src/matters/tools.js");
const { armyStrength, callBattle } = await import("../src/rules/battle.js");
const { grainEaten } = await import("../src/rules/work.js");
const { sendAwayOption, sendNobleAwayOption } = await import("../src/rules/characters.js");
const { goToWar } = await import("../src/lands/war-council.js");
const { visit } = await import("../src/events/audiences.js");
const guilds = await import("../src/guilds/guilds.js");
const army = await import("../src/army/companies.js");
const training = await import("../src/army/training.js");
const season = await import("../src/army/army-season.js");
const character = await import("../src/army/character.js");
const standoff = await import("../src/army/standoff.js");
const camp = await import("../src/army/camp.js");
const { campText } = await import("../src/army/words.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const { THEBES } = army;
const [, MEMPHIS, , , , SAIS, , EDFU] = Array(9).keys();
const rich = () => Object.assign(now(), { gold: 90, grain: 300, stone: 90, acacia: 60, q: [] });
function start() {
  newGame();
  beginTowns();
  cityCrews();
  rich();
  now().metals = { id: 0, loads: [], store: {}, heap: 40, arms: { men: 0, q: 0 }, found: 1 };
  now().guilds.list = [];
  cityCrews().forEach((crew) => delete crew.guild);
}
const makeGuild = (city) =>
  Object.assign(
    guilds.makeGuildOf(
      cityCrews().find((crew) => crew.city === city),
      "soldiers",
    ),
    { how: "thriving" },
  );
const troops = (city, count, feelings) =>
  Array.from({ length: count }, (_, i) => army.addCompany(i % 2 ? "bow" : "spear", city, feelings));

const heard = new Set();
const hear = (text) => {
  heard.add(inUnits(text));
  assert.doesNotMatch(text, /\{\w+\}|undefined|NaN|null|\bcamel/i, text);
};
// Plays a scene to its end. `pick` chooses among the answers, and questions come first.
function talk(scene, pick = (options) => options[Math.floor(Math.random() * options.length)], who) {
  for (let steps = 0; scene && steps < 60; steps++) {
    hear(scene.text);
    who = scene.who ?? who;
    assert.ok(findPerson(who) ?? who, "nobody is called " + who);
    const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
    if (!options.length) {
      return;
    }
    options.forEach((option) => hear(option.t) ?? (option.sub && hear(option.sub)));
    scene = pick(options).f();
  }
}
const choose = (...words) => {
  const left = [...words];
  return (options) => {
    const found = options.find((option) => left[0] && option.t.includes(left[0]));
    if (found) {
      left.shift();
    }
    return found ?? options.at(-1);
  };
};

test("one guild trains spearmen and archers at the same time, if there's enough for both", () => {
  start();
  makeGuild(EDFU);
  const { grain, acacia } = now();
  assert.ok(training.train(EDFU, "spear") && training.train(EDFU, "bow"));
  assert.equal(training.whyNot(EDFU, "bow"), "busy");
  assert.equal(now().grain, grain - 6);
  assert.equal(now().acacia, acacia - 1);
  now().turn++;
  training.recruitsAreReady();
  assert.deepEqual(
    army.companiesAt(EDFU).map(({ kind }) => kind),
    ["spear", "bow"],
  );
  assert.match(campText(EDFU), /spearmen and one of archers/);
  now().acacia = 0;
  assert.deepEqual(training.whyNot(EDFU, "bow"), [["acacia", 1]]);
  assert.equal(training.whyNot(EDFU, "spear"), null, "no acacia is needed for a spear");
});

test("two cities with a guild each train an army each, under different leaders", () => {
  start();
  makeGuild(EDFU);
  makeGuild(SAIS);
  assert.ok(training.train(EDFU, "bow") && training.train(SAIS, "spear"));
  now().turn++;
  training.recruitsAreReady();
  assert.equal(army.companiesAt(EDFU)[0].kind, "bow");
  assert.equal(army.companiesAt(SAIS)[0].kind, "spear");
  assert.notEqual(army.leaderOf(EDFU).n, army.leaderOf(SAIS).n);
  assert.equal(training.whyNot(MEMPHIS, "spear"), "guild");
});

test("companies travel by river, eat wherever they are, and meet a new leader", () => {
  start();
  const eaten = grainEaten();
  const [company] = troops(EDFU, 1, { his: 80 });
  assert.equal(grainEaten(), eaten + 1);
  assert.ok(season.sendCompany(company, SAIS));
  assert.ok(!season.sendCompany(company, EDFU), "not while they're on the river");
  assert.equal(army.companiesAt(SAIS).length, 0);
  for (let month = company.way.months; month; month--) {
    mattersPassMonth();
  }
  assert.equal(army.companiesAt(SAIS).length, 1);
  assert.equal(company.his, army.NEW_LEADER, "they don't know the new leader yet");
  assert.equal(grainEaten(), eaten + 1);
});

test("the army is stronger with companies at Thebes, and both kinds are worth more than one", () => {
  start();
  now().at.barracks = 1;
  const before = armyStrength();
  troops(THEBES, 5);
  assert.ok(armyStrength() > before);
  callBattle({ foe: 3, text: "", done() {} });
  const mixed = now().q.pop();
  now().armies.companies.forEach((company) => (company.kind = "bow"));
  callBattle({ foe: 3, text: "", done() {} });
  const bows = now().q.pop();
  assert.ok(mixed.cfg.lead > bows.cfg.lead);
  assert.doesNotMatch(mixed.text, /\d/, "nobody gives the army a number");
  const men = army.menIn(army.companies());
  mixed.done(false);
  assert.ok(army.menIn(army.companies()) < men);
});

// Everything that a leader who is told to go could lead to, by what the men think.
function toldToGo(city, feelings, answer = "go and ask them") {
  start();
  troops(city, 3, feelings);
  const general = city === THEBES;
  const option = general ? sendAwayOption("general") : sendNobleAwayOption(city);
  const name = army.leaderOf(city).n;
  const words = general ? ["done nothing wrong", "leave Egypt"] : ["leave Egypt"];
  talk(option.f(), choose(...words, answer, "Wait."), army.leaderOf(city).who);
  return { name, men: army.menIn(army.companiesAt(city)), left: now().armies.left };
}

test("men who hardly know the pharaoh follow whoever fed them", () => {
  for (const city of [THEBES, EDFU]) {
    const { men, left, name } = toldToGo(city, { you: 40, his: 75 });
    assert.ok(left?.gone >= 200, "most of them go");
    assert.equal(men, 300 - left.gone);
    assert.notEqual(army.leaderOf(city).n, name, "somebody else has the place");
  }
});

test("about half of them go when they care for both", () => {
  const shares = Array.from(
    { length: 60 },
    () => (toldToGo(EDFU, { you: 48, his: 50 }).left?.gone ?? 0) / 300,
  );
  const mean = shares.reduce((sum, share) => sum + share, 0) / shares.length;
  assert.ok(mean > 0.4 && mean < 0.6, String(mean));
});

test("a pharaoh who lived with the men sees the traitor killed by them", () => {
  for (const city of [THEBES, EDFU]) {
    const { men, left, name } = toldToGo(city, { you: 85, his: 40, shared: "hand" });
    assert.equal(left, undefined);
    assert.equal(men, 300);
    assert.notEqual(army.leaderOf(city).n, name);
    assert.ok([...heard].some((text) => text.includes("while the doctor cut it")));
  }
});

test("somebody without soldiers goes as before, and backing down keeps them where they are", () => {
  start();
  talk(sendNobleAwayOption(EDFU).f(), choose("leave Egypt"));
  assert.equal(now().armies, undefined);
  const { name, men } = toldToGo(EDFU, { you: 40, his: 75 }, "I spoke too soon");
  assert.equal(army.leaderOf(EDFU).n, name);
  assert.equal(men, 300);
});

test("a few months in the camp turn the men from the leader to the pharaoh", () => {
  start();
  const list = troops(EDFU, 2, { you: 42, his: 50 });
  for (let month = 0; month < 3; month++) {
    talk(
      camp.visitCamp(EDFU, "month"),
      (options) =>
        options.find(({ t }) =>
          /Pass me|Laugh|I’ll hold|spades|Leave the donkey|Say nothing|change places|Give him bread|weigh them|mat will/.test(
            t,
          ),
        ) ?? options.at(-1),
    );
    rich();
  }
  assert.ok(army.feelingOf(list).you > 75);
  assert.ok(list[0].shared);
});

test("a leader with many men and little love for the pharaoh comes to say so", () => {
  start();
  troops(EDFU, 3, { you: 40, his: 70 });
  Object.assign(now().cities[EDFU].noble, { tr: [0, 3, 1, 3, 1] });
  now().cities[EDFU].bond = 20;
  let came = 0;
  for (let i = 0; i < 30 && !came; i++) {
    standoff.leadersCountTheirMen();
    came = now().q.length;
  }
  assert.equal(came, 1);
  now().q = [];
  standoff.leadersCountTheirMen();
  assert.equal(now().q.length, 0, "not again so soon");
});

test("companies march with the army and come home with it", () => {
  start();
  troops(THEBES, 3);
  now().at.barracks = 0;
  talk(goToWar(), choose("gold of Kush", "You do"));
  assert.equal(season.companiesAbroad().length, 3);
  assert.ok(now().away);
  for (let i = 0; i < 2; i++) {
    now().q = [];
    passSeason();
  }
  const battle = now().q.find(({ kind }) => kind === "battle");
  now().q = [];
  battle.done(true);
  assert.equal(season.companiesAbroad().length, 0);
  assert.ok(army.companiesAt(THEBES).every(({ fights }) => fights === 1));
});

// Somebody who leads the men in one way, whoever they are.
const leads = (city, way) => Object.assign(character.leading(city), { way });

test("men become like whoever leads them, and one who keeps their pay is never loved for it", () => {
  for (const [way, kind] of [
    ["cares", "brothers"],
    ["cruel", "vicious"],
    ["keepsPay", "paid"],
  ]) {
    start();
    const list = troops(EDFU, 2);
    leads(EDFU, way);
    for (let i = 0; i < 9; i++) {
      season.armyPassesSeason(false);
      now().turn++;
    }
    assert.equal(character.characterOf(list), kind);
    assert.ok(way === "cares" ? list[0].his > 40 : list[0].his < army.NEW_LEADER, way);
  }
});

test("gold that is sent to the men stops at a leader who keeps it", () => {
  for (const [way, arrives] of [
    ["plain", true],
    ["keepsPay", false],
  ]) {
    start();
    const list = troops(EDFU, 2);
    leads(EDFU, way);
    const { gold } = now();
    season.sendPay(EDFU);
    season.sendPay(EDFU);
    assert.equal(now().gold, gold - 2, "once a season, and it costs the same either way");
    assert.equal(character.paidLately(list[0]), arrives);
  }
});

test("the men love you for sending away somebody they hate, and miss somebody good", () => {
  const thinks = (way, his, ...words) => {
    start();
    const list = troops(EDFU, 3, { you: 56, his });
    leads(EDFU, way);
    const { who } = army.leaderOf(EDFU);
    talk(standoff.toldToGo(EDFU), choose(...words), who);
    return list[0];
  };
  const glad = thinks("cruel", 8, "Go back to your fires");
  assert.ok(glad.you > 66 && !glad.sad);
  const sorry = thinks("cares", 45, "go and ask them", "Wait.");
  assert.ok(sorry.you < 56 && character.missTheirLeader([sorry]));
});

test("each kind of men has a battle that suits it and one that doesn't", () => {
  start();
  const [one] = troops(THEBES, 1);
  const lead = (kind, defend, paid) => {
    Object.assign(one, { nature: { vicious: 0, brothers: 0, paid: 0, [kind]: 70 }, paid });
    return character.characterInBattle([one], defend).lead;
  };
  assert.ok(lead("vicious", false) > 0 && lead("vicious", true) < 0);
  assert.ok(lead("brothers", false) < 0 && lead("brothers", true) > 0);
  assert.ok(lead("paid", false, now().turn) > 0 && lead("paid", false, now().turn - 9) < 0);
  delete one.nature;
  assert.equal(
    lead.length && character.characterInBattle([one], true).lead,
    0,
    "soldiers from an older save",
  );
});

test("games saved before there were companies go on, and a random reign can begin", async () => {
  start();
  delete now().armies;
  for (let i = 0; i < 6; i++) {
    passSeason();
    now().q = [];
  }
  assert.deepEqual(army.companies(), []);
  JSON.parse(JSON.stringify(now()));
});

test("everybody can be heard to the end, and nothing that was written is never said", async () => {
  const text = await import("../src/army/standoff-text.js");
  const camps = await import("../src/army/camp-text.js");
  const { LEADER_NOTES: said, ...leaders } = await import("../src/army/leader-text.js");
  const { PAY: pay, KINDS_OF_MEN: kinds, ...before } = await import("../src/army/character-text.js");
  const words = await import("../src/army/text.js");
  const battles = () => {
    for (let i = 0; i < 20 && now().q.length; i++) {
      const scene = now().q.shift();
      if (scene.kind === "battle") {
        hear(scene.text);
        scene.done(Math.random() < 0.5);
      } else {
        talk(scene);
      }
    }
  };
  for (let game = 0; game < 3000; game++) {
    start();
    now().at.barracks = game % 3;
    const city = [THEBES, EDFU, SAIS, MEMPHIS][game % 4];
    const you = Math.random() * 60 + 30;
    troops(city, 1 + (game % 4), {
      you,
      his: Math.random() * 90,
      shared: Object.keys(camps.MEMORIES)[game % 10],
      nature: { vicious: 0, brothers: 0, paid: 0, [["vicious", "brothers", "paid"][game % 7]]: 60 },
      paid: game % 2 ? now().turn : -9,
      sad: game % 11 ? -1 : now().turn + 1,
    });
    const { person } = army.leaderOf(city);
    person.tr.forEach((_, i) => (person.tr[i] = Math.floor(Math.random() * 4)));
    if (city !== THEBES && game % 2) {
      now().cities[city].noble.f = 1;
    }
    now().king.f = game % 5 === 0 ? 1 : 0;
    const who = army.leaderOf(city).who;
    callBattle({ foe: 3, text: "", companies: army.companiesAt(city), defend: game % 4 > 1, done() {} });
    battles();
    if (game % 3 === 0) {
      talk(camp.campInTheCity(city, { weeksLeft: 1 + (game % 2), takeAll() {} }));
      talk(camp.visitCamp(city, "month"));
    } else if (game % 3 === 1) {
      talk(standoff.theyThreatenYou(city));
    } else {
      talk((who === "general" ? sendAwayOption("general") : sendNobleAwayOption(city)).f(), undefined, who);
    }
    battles();
    if (game % 6 === 0) {
      army.companies().forEach((company) => (company.abroad = now().turn));
    }
    for (let month = 0; month < 24 && stillToCome().length; month++) {
      rich();
      matterStore().month++;
      season.armyPassesMonth();
      laterPassesMonth(false);
      battles();
      if (month % 4 === 3) {
        now().turn++;
        season.armyPassesSeason(game % 7 === 0);
      }
    }
  }
  const lines = (one) => (typeof one === "string" ? [one] : one ? Object.values(one).flatMap(lines) : []);
  const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  const all = [...heard].join("\n");
  const elsewhere = /^(role|unlike|remember|notUnder|later|place|deed|mood|who)$/;
  const spoken = (one) =>
    typeof one !== "object" || !one
      ? one
      : Object.fromEntries(
          Object.entries(one)
            .filter(([key]) => !elsewhere.test(key))
            .map(([key, value]) => [key, spoken(value)]),
        );
  const { STANDOFF_NOTES: notes, ...scenes } = text;
  const { CAMP_NOTES: more, MEMORIES: memories, ...evenings } = camps;
  const silent = [scenes, evenings, leaders, before]
    .map(spoken)
    .flatMap(lines)
    .filter((line) => !all.includes(inUnits(known(line))));
  assert.deepEqual([...new Set(silent)], []);
  [scenes, evenings, leaders, before, said, pay, kinds, notes, more, memories, words]
    .flatMap(lines)
    .forEach((line) => assert.doesNotMatch(line, /—|camel|\bhack/i));
});

test("the commander offers the gold of Kush, and the spymaster looks at the men of Kush", () => {
  start();
  troops(THEBES, 6);
  const commander = visit("general");
  const gold = commander.opts.find((option) => option.t === "I want the gold of Kush.");
  hear(gold.sub);
  assert.ok(gold.f());
  start();
  troops(THEBES, 6);
  const spymaster = visit("eyes");
  const look = spymaster.opts.find((option) => option.t === "Find out how strong the men of Kush are.");
  hear(look.f().text);
});
