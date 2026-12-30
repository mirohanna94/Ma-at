// Marrying again: the first wife's grudge, its signs, mending it, the night they come, and playing on as her.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { visit } = await import("../src/events/audiences.js");
const { goInto } = await import("../src/events/palace.js");
const { palaceAttack } = await import("../src/rules/war.js");
const { passSeason } = await import("../src/rules/season.js");
const { personFor } = await import("../src/ui/people.js");
const { finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { chance } = await import("../src/rules/later.js");
const { chooseBride, vizierAsks, wouldMeanIt } = await import("../src/marriage/again.js");
const { chooseChild, rememberedFrom } = await import("../src/marriage/adopting.js");
const { chooseHusband } = await import("../src/marriage/her-reign.js");
const { marriagePassesSeason } = await import("../src/marriage/marriage-season.js");
const { mendingOptions } = await import("../src/marriage/hurt.js");
const { ours } = await import("../src/marriage/store.js");
const { fateOf } = await import("../src/marriage/takes-it.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });

const GENTLE_OPEN = [1, 0, 1, 1, 0];
const HARSH_GUARDED = [1, 3, 2, 2, 3];

beforeEach(() => {
  dice = 7919;
  childless();
});

function childless(tr = GENTLE_OPEN) {
  newGame();
  Object.assign(now(), { q: [], kids: [], heir: null, turn: 5, gold: 20, grain: 200, grief: 0 });
  Object.assign(now().king, { t0: 0, left: 30, oath: "builder" });
  now().marriage = { reign: now().reign, people: {}, noChild: 1 };
  now().pers.queen.tr = [...tr];
  Object.assign(now().fac.family, { L: 72, plot: 0 });
}

const readable = (scene) => {
  const person = personFor(scene.who);
  assert.ok(person?.n && person.look, "nobody is " + scene.who);
  for (const text of [scene.text, person.r, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""])]) {
    assert.doesNotMatch(text, /undefined|\bnull\b|NaN|[{}]|\bking\b|camel|\u2014|\bhack/i, text);
  }
  return scene;
};
const take = (scene, words) => {
  const option = scene.opts.find(({ t, ok }) => t.includes(words) && (!ok || ok()));
  assert.ok(option, words + " isn't among: " + scene.opts.map(({ t }) => t).join(" / "));
  const next = option.f();
  return next && next.text ? readable({ who: scene.who, ...next }) : null;
};
// The next thing that the marriage brings, with whatever seasons have to go by first.
function next(most = 12) {
  for (let season = 0; season < most; season++) {
    now().turn++;
    now().fac.family.seen++;
    marriagePassesSeason();
    if (now().q.length) {
      return readable(now().q.shift());
    }
  }
  return null;
}

function marryAgain(how = "I’ll tell her myself", bride = 0) {
  const about = take(chooseBride(), chooseBride().opts[bride].t);
  const told = take(take(about, "Marry "), how);
  assert.equal(told.who, "queen");
  return told;
}

// As far as the child, who stays with the second wife.
function withChild(raise = "You’re the mother") {
  next(); // the wedding
  ours().signAt = 999; // she can begin to go quiet before the child is born, so she waits here
  const birth = next();
  ours().signAt = 0;
  assert.match(birth.who, /second/);
  return take(take(birth, "Hello"), raise);
}

const loseTheNight = () => {
  palaceAttack("family");
  const battle = now().q.shift();
  battle.done(false);
  return battle;
};
function nextReign() {
  finishReign(reignVerdict(), 1, true);
  now().q = [];
  succession();
}

test("the vizier asks three times at the most, and never when there's a child", () => {
  let asked = 0;
  for (let season = 0; season < 20; season++) {
    now().turn++;
    now().q = [];
    asked += vizierAsks() ? 1 : 0;
  }
  assert.equal(asked, 3);
  newGame();
  Object.assign(now(), { q: [], turn: 9 });
  assert.equal(vizierAsks(), false);
});

test("it hurts least from the pharaoh, and most from the vizier", () => {
  const depth = (how) => {
    childless();
    marryAgain(how);
    return ours().grudge;
  };
  const [self, after, you] = ["myself", "when it’s settled", "You tell her"].map(depth);
  assert.ok(self < after && after < you, [self, after, you].join());
});

test("no child comes of her evenings, but one comes of the second marriage", () => {
  marryAgain();
  withChild();
  const [baby] = now().kids;
  assert.equal(baby.age, 0);
  assert.equal(baby.mother, ours().people.second.n);
});

test("she raises the child and means it, or says so and doesn't", () => {
  for (const [tr, how, means] of [
    [GENTLE_OPEN, "myself", "meant"],
    [HARSH_GUARDED, "You tell her", "lied"],
  ]) {
    childless(tr);
    marryAgain(how);
    const go = withChild("bring");
    assert.equal(wouldMeanIt(), means === "meant");
    take(take(go, "now"), "I’d like you to bring");
    assert.equal(ours().raise, means);
    assert.equal(!!ours().peace, means === "meant");
  }
});

test("left alone she gives three signs, and only then do they come", () => {
  childless(HARSH_GUARDED);
  marryAgain("You tell her");
  withChild();
  const signs = [next(), next(), next()];
  assert.deepEqual(
    signs.map(({ who }) => who),
    ["queen", "general", "eyes"],
  );
  assert.ok(now().fac.family.plot <= 100);
  take(signs[1], "Give him the place");
  const battle = loseTheNight();
  assert.match(battle.text, /archers on the stairs/);
  assert.equal(now().usurp, "partner");
});

test("a brother who is kept far away isn't on the stairs", () => {
  childless(HARSH_GUARDED);
  marryAgain("You tell her");
  withChild();
  next();
  take(next(), "Leave him in Kush");
  palaceAttack("family");
  const far = now().q.shift();
  assert.doesNotMatch(far.text, /archers/);
  ours().brother = "near";
  palaceAttack("family");
  assert.equal(now().q.shift().cfg.foe, far.cfg.foe + 1);
});

test("the right words end it, and the wrong ones only help a little", () => {
  childless(HARSH_GUARDED);
  marryAgain("when it’s settled");
  withChild();
  next();
  const before = ours().grudge;
  const talk = () => mendingOptions()[0].f();
  take({ who: "queen", ...talk() }, "I was afraid of dying");
  assert.ok(ours().grudge < before && ours().grudge > before - 10);
  assert.ok(!ours().peace);
  now().turn++;
  take({ who: "queen", ...talk() }, "in front of the whole court");
  assert.ok(ours().grudge < 50, "too little for a plot");
  now().fac.family.seen = -20; // you go on sitting with her
  assert.equal(next(12), null, "and nothing more comes of it");
  assert.ok(ours().peace);
});

test("sending her away gives the second wife her place", () => {
  marryAgain();
  withChild();
  const first = now().consort;
  const second = ours().people.second.n;
  const option = mendingOptions().find(({ t }) => t.includes("live somewhere else"));
  take(take(readable({ who: "queen", ...option.f() }), "The house at the Fayum"), "Watch");
  assert.notEqual(now().consort, first);
  assert.equal(now().consort, second);
  assert.equal(personFor("queen").n, second);
});

test("how gentle she is decides what becomes of the child", () => {
  const fate = (gentle, raised) => fateOf({ tr: [1, gentle, 1, 1, 1] }, raised);
  assert.deepEqual(
    [0, 1, 2, 3].map((notch) => fate(notch)),
    ["kept", "kept", "oasis", "dead"],
  );
  assert.equal(fate(3, true), "oasis");
});

function playAsHer(tr) {
  childless(tr);
  marryAgain("You tell her");
  withChild();
  next();
  take(next(), "Give him the place");
  next();
  const { consort, king } = now();
  Object.assign(ours(), { grudge: 80 });
  loseTheNight();
  nextReign();
  assert.equal(now().king.n, consort);
  assert.notEqual(now().king.n, king.n);
  now().q = [];
}

test("the player goes on as her, the next morning, with her brother beside her", () => {
  for (const [notch, fate] of [
    [1, "kept"],
    [2, "oasis"],
    [3, "dead"],
  ]) {
    playAsHer([1, notch, 2, 2, 3]);
    assert.equal(now().king.f, true);
    assert.equal(now().kids.length, 0);
    assert.equal(ours().past.boy.fate, fate);
    assert.equal(personFor("queen").r, "Your brother");
    assert.ok(now().deeds.some((deed) => deed.k === "blood" && deed.r === now().reign));
    now().lines.forEach((line) => assert.doesNotMatch(line, /undefined/));
    assert.ok(next().opts.length > 1);
  }
});

test("she can adopt the child she spared, and he remembers what he was told", () => {
  playAsHer([1, 1, 2, 2, 3]);
  take(next(), "my own child");
  const [child] = now().kids;
  assert.equal(child.adopted, "boy");
  assert.equal(now().kids.length, 1);
  assert.match(rememberedFrom(child), /Nobody ever told you/);
  child.toldOfFather = "truth";
  assert.match(rememberedFrom(child), /had your father killed/);
});

test("anybody without a child can take one in, from the street or from a city", () => {
  for (const nth of [0, 1]) {
    childless();
    const child = take(chooseChild(), chooseChild().opts[nth].t);
    take(take(child, "What would you like most"), "Come and live here");
    assert.equal(now().kids.length, 1);
    assert.equal(personFor("kid0").n, now().kids[0].n);
    let scenes = 0;
    for (let month = 0; month < 9; month++) {
      mattersPassMonth();
      now()
        .q.splice(0)
        .filter(({ opts, who }) => opts && (/guest|noble|queen/.test(who) || false))
        .forEach((scene) => (readable(scene), scenes++));
    }
    assert.ok(scenes >= 2, "it's heard of again");
  }
});

test("a new husband wants an heir, and can end as she did", () => {
  playAsHer([1, 2, 2, 2, 3]);
  next();
  const man = take(chooseHusband(), chooseHusband().opts[1].t);
  take(man, "Marry ");
  assert.equal(personFor("queen").r, "Your husband");
  now().pers.queen.tr = [...HARSH_GUARDED];
  take(next(), "put through that again");
  Object.assign(ours(), { grudge: 70 });
  const signs = [next(), next(), next()];
  signs.forEach((scene) => assert.match(scene.who, /queen|eyes/));
  const her = now().king.n;
  const him = now().consort;
  assert.match(loseTheNight().text, /key to the garden door/);
  nextReign();
  assert.equal(now().king.n, him);
  assert.equal(now().king.f, false);
  assert.equal(now().kids.length, 1);
  assert.ok(now().lines[0].includes(her));
});

test("winning the night brings her in front of you, and every answer leaves somebody in her place", () => {
  for (const [words, stays] of [
    ["only one answer", false],
    ["Take a boat", false],
    ["Untie", true],
  ]) {
    childless(HARSH_GUARDED);
    marryAgain("You tell her");
    withChild();
    next();
    next();
    const first = now().consort;
    palaceAttack("family");
    now().q.shift().done(true);
    take(readable(now().q.shift()), words);
    assert.equal(now().consort === first, stays);
    assert.ok(personFor("queen").n);
  }
});

test("the second wife can be visited, and warns you", () => {
  childless(HARSH_GUARDED);
  marryAgain("You tell her");
  withChild();
  next();
  const passage = readable(goInto("hers"));
  const room = take(passage, "Go to " + ours().people.second.n);
  assert.match(take(room, "How do you get on").text, /garden stairs/);
  assert.match(take(goInto("hers"), "Go to " + ours().people.second.n).text, /lamp is out/);
});

test("saves from before this have no marriage, and play on", () => {
  delete now().marriage;
  now().kids = [];
  assert.ok(visit("queen"));
  passSeason();
  assert.ok(ours().people);
});

test("many games of nothing but this story always read properly and end", () => {
  const ends = { peace: 0, plot: 0 };
  for (let run = 0; run < 150; run++) {
    dice = 101 + run * 7919;
    childless([run % 4, (run >> 1) % 4, (run >> 2) % 4, (run >> 3) % 4, (run >> 4) % 4]);
    for (let season = 0; season < 40; season++) {
      now().turn++;
      now().fac.family.seen++;
      marriagePassesSeason();
      const extra =
        Math.random() < 0.06
          ? mendingOptions().map((option) => ({ who: "queen", text: "", opts: [option] }))
          : [];
      for (let scene of [...now().q.splice(0), ...extra]) {
        for (let step = 0; scene; step++) {
          assert.ok(step < 80);
          if (scene.text) {
            readable(scene);
          }
          const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
          const said = open.length ? open[Math.floor(Math.random() * open.length)].f() : null;
          scene = said && said.text ? { who: scene.who, ...said } : null;
        }
      }
      if (now().fac.family.plot >= 100) {
        ends.plot++;
        loseTheNight();
        nextReign();
        now().q = [];
      }
      now().king.left = 30;
    }
    ends.peace += ours().peace ? 1 : 0;
  }
  assert.ok(ends.plot > 5 && ends.peace > 5, JSON.stringify(ends));
});
