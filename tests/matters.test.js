// Checks the matters people bring to court: every line can be said, decisions come back, and saves survive.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const matters = await import("../src/matters/matters.js");
const { fill, stranger } = await import("../src/matters/tools.js");
const { thief } = await import("../src/matters/thief.js");
const { quarrel } = await import("../src/matters/quarrel.js");
const { favour } = await import("../src/matters/favour.js");
const { short } = await import("../src/matters/short.js");
const { will } = await import("../src/matters/will.js");
const { oracle } = await import("../src/matters/oracle.js");
const { husband } = await import("../src/matters/husband.js");
const { runaway } = await import("../src/matters/runaway.js");
const { nobles } = await import("../src/matters/nobles.js");
const { AFTERWARDS } = await import("../src/matters/afterwards.js");
const { SMALL_THINGS } = await import("../src/matters/small-things.js");
const stateModule = await import("../src/rules/state.js");
const KINDS = [thief, quarrel, favour, short, will, oracle, husband, runaway, nobles];
const now = () => stateModule.state;

beforeEach(() => {
  dice = 7919;
  newGame();
  now().q = [];
  now().grain = 50;
});

function checkScene(scene) {
  assert.ok(scene.who && scene.mood && scene.text, "a scene needs somebody, a mood and words");
  assert.doesNotMatch(scene.text, /[{}]|undefined/);
  if (scene.who.startsWith("caller")) {
    assert.ok(findPerson(scene.who).n, "nobody called " + scene.who);
  }
  for (const option of scene.opts || []) {
    assert.doesNotMatch(option.t, /[{}]|undefined/);
  }
}

function answer(scene) {
  while (scene) {
    checkScene(scene);
    const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
    scene = options.length ? options[Math.floor(Math.random() * options.length)].f() : null;
  }
}

test("every line has the names and things it needs", () => {
  const linesIn = (value) =>
    typeof value === "string"
      ? [value]
      : value && typeof value === "object"
        ? Object.values(value).flatMap(linesIn)
        : [];
  for (const kind of KINDS) {
    for (let count = 0; count < 60; count++) {
      const { people, parts } = kind.make();
      const matter = { kind: kind.id, people, parts: { post: "vizier", ...parts, handler: "Khaemope" } };
      for (const line of linesIn(kind)) {
        assert.doesNotMatch(fill(matter, line), /[{}]|undefined/);
      }
    }
  }
});

test("each way of settling something says what comes of it, whatever was true", () => {
  for (const kind of KINDS) {
    const truths = Object.keys(kind.make().truth);
    for (const way in kind.ways) {
      const echoes = kind.echoes[way];
      assert.ok(echoes, `${kind.id}: ${way} never comes back`);
      for (const truth of truths) {
        assert.ok(truth in echoes || "any" in echoes, `${kind.id}: ${way} when ${truth}`);
      }
      if (!kind.ways[way].style) {
        continue; // only the pharaoh settles it this way
      }
      assert.ok(kind.reports[kind.ways[way].reports || way], `${kind.id}: nobody can report ${way}`);
    }
  }
});

test("hundreds of matters can be heard, handed on or left, and saved in between", () => {
  let cameBack = 0;
  for (let month = 0; month < 400; month++) {
    const place = month % 3 ? "court" : month % 9;
    const [first, second] = matters.mattersFor(place, 2);
    assert.ok(first && second && first.kind !== second.kind);
    for (const matter of [first, second]) {
      const names = Object.values(matter.people).map((person) => person.n);
      assert.equal(new Set(names).size, names.length, "two people with one name");
      assert.doesNotMatch(matters.headline(matter), /[{}]|undefined|\.$/);
    }
    answer(matters.openMatter(first));
    if (month % 4) {
      checkScene(matters.handBy(second, ["vizier", "priest", "general", "governor", "queen"][month % 5]));
    } else {
      matters.leaveIt(second);
    }
    now().matters = JSON.parse(JSON.stringify(now().matters));
    matters.mattersPassMonth();
    assert.ok(now().q.length <= 1);
    while (now().q.length) {
      cameBack++;
      answer(now().q.shift());
    }
    now().grain = Math.max(now().grain, 5);
  }
  assert.ok(cameBack > 230, "only " + cameBack + " came back");
  assert.ok(now().matters.known.length < 90, now().matters.known.length + " matters kept");
});

test("a city that is gone brings no matters, and old saves have none waiting", () => {
  now().cities[2].dead = 1;
  assert.deepEqual(matters.mattersFor(2, 2), []);
  delete now().matters;
  matters.mattersPassMonth();
  assert.deepEqual(now().matters.due, []);
  assert.equal(now().matters.month, 1);
});

test("somebody greedy says the thief is gone, and it comes out", () => {
  let told = 0;
  for (let count = 0; count < 80; count++) {
    now().pers.governor.kind = "slimy";
    const matter = matters.mattersFor("court", 2).find((item) => item.kind === "thief");
    if (!matter) {
      continue;
    }
    assert.match(matters.handBy(matter, "governor").text, /sent .* away/);
    for (let month = 0; month < 8; month++) {
      matters.mattersPassMonth();
    }
    told += now().q.filter((scene) => scene.text.includes("has had a share")).length;
    now().q = [];
  }
  assert.ok(told > 3);
});

test("small things have callers with a name", () => {
  for (const thing of SMALL_THINGS) {
    assert.ok(thing.who || stranger(thing.caller).n);
    assert.doesNotMatch(thing.title, /\.$/);
  }
});

// Plays a hearing over and over, until every way through it has been tried.
function* everyThief() {
  const { truth } = thief.make();
  for (const secret of Object.keys(truth)) {
    for (let nature = 0; nature < 16; nature++) {
      now().matters = undefined;
      let matter;
      while (!matter) {
        matter = matters.mattersFor("court", 2).find((item) => item.kind === "thief");
      }
      matter.truth = secret;
      matter.people.accused.brave = nature & 1;
      matter.people.accused.open = (nature >> 1) & 1;
      matter.people.caller.open = (nature >> 2) & 1;
      matter.people.fellow.brave = (nature >> 3) & 1;
      yield matter;
    }
  }
}

test("a theft can be asked about to the end, whatever is true and whoever they are", () => {
  for (const matter of everyThief()) {
    let scene = matters.openMatter(matter);
    const asked = [];
    for (let steps = 0; steps < 20; steps++) {
      checkScene(scene);
      const next = scene.opts.find((option) => !["watch", "judge"].includes(option.way));
      if (!next) {
        break;
      }
      asked.push(next.way);
      scene = next.f();
    }
    assert.ok(asked.length >= 2, `only ${asked} when ${matter.truth}`);
    assert.ok(matter.learned.culprit, `nothing came out when ${matter.truth}, after ${asked}`);
    const judge = scene.opts.find((option) => option.way === "judge").f();
    checkScene(judge);
    for (const option of judge.opts) {
      assert.ok(thief.ways[option.way], option.way);
    }
    checkScene(judge.opts[0].f());
    assert.equal(matter.settled, 1);
  }
});

test("asked to wait, a theft comes back in a month with the answer", () => {
  for (const matter of everyThief()) {
    matters
      .openMatter(matter)
      .opts.find((option) => option.way === "watch")
      .f();
    now().q = [];
    now().matters = JSON.parse(JSON.stringify(now().matters));
    matters.mattersPassMonth();
    const back = now().q.pop();
    checkScene(back);
    assert.match(back.text, /watched/);
    answer(back);
    assert.equal(now().matters.known.find((item) => item.id === matter.id).settled, 1);
  }
});

test("advice names a choice that can be made, and follows what has come out", () => {
  for (const matter of everyThief()) {
    for (const kind of ["kind", "soldier", "slimy"]) {
      now().pers.queen.kind = kind;
      now().grain = 50;
      matter.learned = {};
      let scene = matters.openMatter(matter);
      while (scene) {
        const advice = matters.adviceFrom(matter, "queen");
        checkScene(advice);
        const judge = scene.opts.find((option) => option.way === "judge");
        if (judge) {
          const ways = [...scene.opts, ...judge.f().opts].map((option) => option.way);
          assert.ok(ways.includes(advice.way), `${advice.way} is not one of ${ways}`);
        }
        const next = scene.opts.find((option) => !["watch", "judge"].includes(option.way));
        scene = next && next.f();
      }
    }
  }
});

test("the other matters can be asked about to the end, and their advice can be followed", () => {
  for (const kind of KINDS.filter((item) => item.asks)) {
    for (const secret of Object.keys(kind.make().truth)) {
      if (secret === "plot") {
        continue; // nobody by day gives that away, see night.test.js
      }
      for (let round = 0; round < 12; round++) {
        now().matters = undefined;
        now().gold = 9;
        let matter;
        while (!matter) {
          matter = matters.mattersFor("court", 2).find((item) => item.kind === kind.id);
        }
        matter.truth = secret;
        now().pers.queen.kind = ["kind", "soldier", "slimy"][round % 3];
        let scene = matters.openMatter(matter);
        let asked = 0;
        while (scene) {
          checkScene(scene);
          if (!scene.opts.some((option) => option.way === "judge")) {
            scene = scene.opts[round % scene.opts.length].f(); // at the temple, or out looking
            continue;
          }
          const advice = matters.adviceFrom(matter, "queen");
          checkScene(advice);
          const judge = scene.opts.find((option) => option.way === "judge").f();
          checkScene(judge);
          const ways = [...scene.opts, ...judge.opts].map((option) => option.way);
          assert.ok(ways.includes(advice.way), `${kind.id}, ${secret}: ${advice.way} is not one of ${ways}`);
          const questions = scene.opts.filter((option) => !["judge", "send", "field"].includes(option.way));
          if (!questions.length) {
            break;
          }
          asked++;
          scene = questions[Math.floor(Math.random() * questions.length)].f();
        }
        assert.ok(asked >= 3 && matter.learned.known, `${kind.id}, ${secret}: nothing came out`);
      }
    }
  }
});

test("somebody sent for comes a month later and says what they know", () => {
  for (const secret of Object.keys(short.make().truth)) {
    now().matters = undefined;
    let matter;
    while (!matter) {
      matter = matters.mattersFor("court", 2).find((item) => item.kind === "short");
    }
    matter.truth = secret;
    const heard = matters
      .openMatter(matter)
      .opts.find((option) => option.way === "hear")
      .f();
    if (heard.opts.some((option) => option.way === "send")) {
      checkScene(heard.opts.find((option) => option.way === "send").f());
    }
    now().q = [];
    now().matters = JSON.parse(JSON.stringify(now().matters));
    matters.mattersPassMonth();
    const back = now().q.pop();
    assert.match(back.text, /^You sent for me/);
    answer(back);
    assert.equal(now().matters.known.find((item) => item.id === matter.id).settled, 1);
  }
});

test("everything that comes later follows from something, and has words", () => {
  const linesIn = (value) =>
    typeof value === "string"
      ? [value]
      : value && typeof value === "object"
        ? Object.values(value).flatMap(linesIn)
        : [];
  for (const [path, echo] of Object.entries(AFTERWARDS)) {
    const [, before, step] = path.match(/^(.*)[.~](\w+)$/);
    const [kindName, way, truth] = before.split(".");
    const small = kindName === "small" && SMALL_THINGS.find((thing) => thing.id === way);
    const kind = KINDS.find((item) => item.id === kindName);
    let came;
    if (path.includes("~")) {
      came = small.opts[truth];
    } else {
      came = AFTERWARDS[before] || (small ? small.opts[truth].echo : kind.echoes[way][truth]);
    }
    assert.ok(came, path + " follows from nothing");
    assert.ok(step === "then" ? !came.opts : came.opts[step], path + " follows an answer that isn't there");
    assert.ok(!echo.opts || echo.opts.some((option) => !option.cost), path + " needs an answer that is free");
    assert.ok(echo.months[0] >= 1 && echo.months[1] <= 12, path);
    const { people, parts } = kind
      ? kind.make()
      : { people: { caller: stranger("Somebody") }, parts: { thing: way } };
    const matter = { kind: kindName, people, parts: { post: "vizier", ...parts, handler: "Khaemope" } };
    for (const line of linesIn(echo)) {
      assert.doesNotMatch(fill(matter, line), /[{}]|undefined/, path);
    }
  }
});

test("one decision can come back a second and a third time, and survives a save", () => {
  let longest = 0;
  for (let count = 0; count < 150; count++) {
    now().matters = undefined;
    now().grain = 50;
    now().gold = 20;
    let matter;
    while (!matter) {
      matter = matters.mattersFor("court", 2).find((item) => item.kind === KINDS[count % 5].id);
    }
    answer(matters.openMatter(matter));
    let heard = 0;
    for (let month = 0; month < 40; month++) {
      now().matters.plots = [];
      now().matters = JSON.parse(JSON.stringify(now().matters));
      const waiting = now().matters.due.length;
      matters.mattersPassMonth();
      const scenes = now().q.splice(0);
      if (waiting && scenes.length) {
        heard += now().matters.known.find((item) => item.id === matter.id).settled ? 1 : 0;
      }
      scenes.forEach(answer);
    }
    longest = Math.max(longest, heard);
  }
  assert.ok(longest >= 3, "came back only " + longest + " times");
});

// A theft in which everybody has been given their sliders, already asked about once.
function theftWith(truth, accused, caller = accused) {
  now().matters = undefined;
  let matter;
  while (!matter) {
    matter = matters.mattersFor("court", 2).find((item) => item.kind === "thief");
  }
  const nature = ({ devout, brave }) => ({ tr: [brave ? 0 : 3, 1, devout, 1, 0], brave, open: 1 });
  Object.assign(matter.people.accused, nature(accused));
  Object.assign(matter.people.caller, nature(caller));
  matter.truth = truth;
  return { matter, scene: choose(matters.openMatter(matter), "hear") };
}
// Some choices sit behind "I have something to ask her".
const everyOption = ({ opts }) =>
  opts.flatMap((option) =>
    option.way === "more" ? option.f().opts.filter(({ way }) => way !== "else") : option,
  );
function choose(scene, ...names) {
  for (const name of names) {
    checkScene(scene);
    const option = everyOption(scene).find(({ way }) => way === name);
    assert.ok(option, `no ${name} among ${scene.opts.map(({ way }) => way)}`);
    scene = option.f();
  }
  checkScene(scene);
  return scene;
}
const VERY_DEVOUT = 0;
const VERY_DOUBTING = 3;

test("somebody guilty who fears the god can't swear, and somebody who doubts him can", () => {
  const devout = theftWith("greedy", { devout: VERY_DEVOUT, brave: 1 });
  choose(devout.scene, "swear", "go");
  assert.equal(devout.matter.learned.culprit, "accused");

  const doubting = theftWith("greedy", { devout: VERY_DOUBTING, brave: 1 });
  assert.match(choose(doubting.scene, "swear", "go").text, /I took none/);
  assert.equal(doubting.matter.learned.culprit, undefined);
});

test("talking about the god is enough to break some people, without an oath", () => {
  const { matter, scene } = theftWith("greedy", { devout: VERY_DEVOUT, brave: 0 });
  const asked = choose(scene, "believe");
  assert.equal(matter.learned.culprit, undefined);
  assert.match(choose(asked, "hold").text, /It was me/);
  assert.equal(matter.learned.culprit, "accused");
});

test("an honest person who fears the god shakes, and nothing is given away by it", () => {
  const { matter, scene } = theftWith("miscount", { devout: VERY_DEVOUT, brave: 0 });
  const oath = choose(scene, "swear", "go");
  assert.match(oath.text, /lost the words/);
  assert.equal(matter.learned.culprit, undefined);
  assert.match(choose(oath, "judge").text, /has sworn/);
});

test("the accuser can be made to swear as well, once the accused has", () => {
  const { matter, scene } = theftWith("framed", { devout: 1, brave: 1 }, { devout: VERY_DEVOUT, brave: 1 });
  assert.equal(everyOption(scene).filter(({ way }) => way === "swear").length, 1);
  const sworn = choose(scene, "swear", "go");
  choose(sworn, "swear", "go");
  assert.equal(matter.learned.culprit, "caller");
});

test("the accuser can be punished as the thief before anything is proved, rightly or wrongly", () => {
  for (const truth of Object.keys(thief.make().truth).filter((one) => one !== "hungry")) {
    for (const way of ["turn", "callerPays"]) {
      const { matter } = theftWith(truth, { devout: 1, brave: 1 });
      matter.learned = {};
      choose(matters.openMatter(matter), "judge", "blame", way);
      assert.equal(matter.settled, 1);
    }
  }
  const timid = theftWith("framed", { devout: 2, brave: 0 });
  choose(timid.scene, "judge", "blame");
  assert.equal(timid.matter.learned.culprit, "caller");
});

test("an oath comes back when it was true and did no good, or was false and believed", () => {
  const heard = { wronged: 0, falsely: 0 };
  for (let round = 0; round < 60; round++) {
    const lying = round % 2;
    const { matter, scene } = theftWith(lying ? "greedy" : "miscount", { devout: VERY_DOUBTING, brave: 1 });
    choose(scene, "swear", "go", "judge", lying ? "leave" : "sack");
    matter.id = 1000; // the oath is what comes back every other time
    now().matters.due.forEach((due) => (due.id = 1000));
    now().q = [];
    for (let month = 0; month < 12; month++) {
      matters.mattersPassMonth();
    }
    for (const back of now().q) {
      checkScene(back);
      heard.falsely += /darkness by day/.test(back.text);
      heard.wronged += /every word of it was true/.test(back.text);
    }
  }
  assert.ok(heard.wronged > 5 && heard.falsely > 5, JSON.stringify(heard));
});
