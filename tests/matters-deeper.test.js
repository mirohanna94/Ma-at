// Checks what the pharaoh can do beyond asking: going to look, telling people what was seen, and hearing somebody who has
// just been punished.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { returning } = await import("../src/matters/familiar.js");
const { chance } = await import("../src/rules/later.js");
const stateModule = await import("../src/rules/state.js");
const matters = await import("../src/matters/matters.js");
const { LOOKS } = await import("../src/matters/looking-text.js");
const { PLEAS, PLEA_ECHOES } = await import("../src/matters/pleading-text.js");
const { fill } = await import("../src/matters/tools.js");
const now = () => stateModule.state;
const TRUTHS = {
  thief: ["greedy", "hungry", "framed", "other", "miscount", "spite"],
  quarrel: ["caller", "other", "both", "nobody"],
  short: ["measure", "crew", "captain", "sender"],
  will: ["neglected", "lied", "forged", "proud"],
  favour: ["useless", "gifted", "unwilling", "planted"],
  oracle: ["did", "paid", "stumbled", "told"],
  husband: ["himself", "stranger", "forgotten", "friend"],
  runaway: ["beaten", "love", "stole", "saw"],
  nobles: ["caller", "other", "both", "plot"],
};
const BRAVE_DOUBTER = [0, 1, 3, 1, 1];
const TIMID_BELIEVER = [3, 1, 0, 1, 1];

beforeEach(() => {
  dice = 4242;
  chance.begins = chance.goesOn = 1;
  newGame();
  Object.assign(now(), { q: [], grain: 50, gold: 20 });
});

function matterOf(kind, truth, tr) {
  now().matters = undefined;
  let matter;
  while (!matter) {
    matter = matters.mattersFor("court", 2).find((item) => item.kind === kind);
  }
  matter.truth = truth;
  for (const person of Object.values(matter.people)) {
    Object.assign(person, tr ? { tr: [...tr], brave: tr[0] < 2 ? 1 : 0, open: tr[4] < 2 ? 1 : 0 } : {});
  }
  return matter;
}
function check(scene) {
  assert.ok(scene.who && scene.mood && scene.text);
  for (const text of [scene.text, ...(scene.opts || []).map(({ t }) => t)]) {
    assert.doesNotMatch(text, /[{}]|undefined/);
  }
  return scene;
}
// Some choices sit behind "I have something to ask her".
const everyOption = ({ opts }) =>
  opts.flatMap((option) =>
    option.way === "more" ? option.f().opts.filter(({ way }) => way !== "else") : option,
  );
function choose(scene, ...names) {
  for (const name of names) {
    const option = everyOption(scene).find(({ way }) => way === name);
    assert.ok(option, `no ${name} among ${scene.opts.map(({ way }) => way)}`);
    scene = check(option.f());
  }
  return scene;
}
const knows = ({ learned }) => Boolean(learned.known || learned.culprit);

test("there is something to see for every truth, and time for only two of the three things", () => {
  for (const kind in LOOKS) {
    for (const truth of TRUTHS[kind]) {
      for (const spot in LOOKS[kind].spots) {
        assert.ok(
          LOOKS[kind].spots[spot].text[truth] || LOOKS[kind].spots[spot].text.any,
          `${kind} ${truth} ${spot}`,
        );
      }
      const matter = matterOf(kind, truth, BRAVE_DOUBTER);
      const arrived = choose(matters.openMatter(matter), "look");
      assert.equal(arrived.opts.length, 3);
      const first = choose(arrived, "spot");
      assert.deepEqual(
        first.opts.map(({ way }) => way),
        ["spot", "spot", "back"],
      );
      const second = choose(first, "spot");
      assert.ok(second.opts.some(({ way }) => way === "judge"));
      assert.ok(!knows(matter), "what you see never proves anything by itself");
      choose(first, "back");
    }
  }
});

test("told that you've been to look, some own up and some hold on", () => {
  for (const kind in LOOKS) {
    for (const [role, faced] of Object.entries(LOOKS[kind].faced)) {
      for (const truth of TRUTHS[kind]) {
        for (const tr of [BRAVE_DOUBTER, TIMID_BELIEVER]) {
          const matter = matterOf(kind, truth, tr);
          const back = choose(matters.openMatter(matter), "look", "spot", "back");
          const face = everyOption(back).filter(({ way }) => way === "face")[
            Object.keys(LOOKS[kind].faced).indexOf(role)
          ];
          check(face.f());
          assert.equal(
            knows(matter),
            faced.lying.includes(truth) && tr === TIMID_BELIEVER,
            `${kind} ${role} ${truth}`,
          );
        }
      }
    }
  }
});

test("the one who was wronged can be asked what they want, once it's known", () => {
  const matter = matterOf("quarrel", "caller", [1, 0, 1, 1, 1]);
  const known = choose(matters.openMatter(matter), "elder");
  const wish = choose(known, "wish");
  assert.match(wish.text, /not to be hard on/);
  assert.ok(!wish.opts.some(({ way }) => way === "wish"));
});

test("somebody punished can be heard alone, and how that ends is what comes back", () => {
  const cases = [
    ["short", "captain", "whip", [1, 1, 1, 3, 1], "take", "bribed"],
    ["short", "captain", "whip", TIMID_BELIEVER, "soften", "guilty"],
    ["thief", "framed", "sack", BRAVE_DOUBTER, "soften", "honest"],
  ];
  for (const [kind, truth, way, tr, answer, ending] of cases) {
    const matter = matterOf(kind, truth, tr);
    let scene = choose(matters.openMatter(matter), "judge", way);
    if (scene.opts.some((option) => option.way === "hear")) {
      scene = choose(scene, way); // sent away unheard, they ask to be heard first
    }
    choose(scene, "alone", answer);
    assert.equal(now().matters.due.filter(({ id }) => id === matter.id).length, 1);
    now().q = [];
    for (let month = 0; month < 12; month++) {
      matters.mattersPassMonth();
    }
    const expected = PLEA_ECHOES[ending].text.replace(/\bP(?=\})/g, kind === "short" ? "captain" : "accused");
    const back = now().q.find(({ text }) => text === fill(matter, expected));
    assert.ok(back, `${ending} never came back`);
    check(back);
  }
});

test("only somebody grasping offers a bribe, and holding firm changes nothing", () => {
  const matter = matterOf("short", "captain", TIMID_BELIEVER);
  const alone = choose(matters.openMatter(matter), "judge", "whip", "alone");
  assert.ok(!alone.opts.some(({ way }) => way === "take"));
  assert.notEqual(alone.text, PLEAS.grasping);
  const due = JSON.stringify(now().matters.due);
  const firm = choose(alone, "firm");
  assert.equal(firm.opts, undefined);
  assert.equal(JSON.stringify(now().matters.due), due);
});

test("a hearing never offers more choices than a phone has room for", () => {
  for (const kind in TRUTHS) {
    for (let round = 0; round < 60; round++) {
      let scene = matters.openMatter(matterOf(kind, TRUTHS[kind][round % TRUTHS[kind].length]));
      for (let step = 0; scene && scene.opts && step < 15; step++) {
        const ways = scene.opts.map(({ way }) => way);
        assert.ok(ways.length <= 7, `${kind}: ${ways}`);
        scene = scene.opts[Math.floor(Math.random() * scene.opts.length)].f();
      }
    }
  }
});

// Settles a first matter, lets the months pass, and waits for somebody from it to come back.
function comesBack(kind, truth, way, tr) {
  const first = matterOf(kind, truth, tr);
  let scene = choose(matters.openMatter(first), "judge", way);
  if (scene.opts && scene.opts.some((option) => option.way === "hear")) {
    choose(scene, way);
  }
  now().matters.due = [];
  now().matters.month += returning.after;
  now().matters.past = now().matters.past.filter(({ id }) => id === first.id);
  returning.chance = 1;
  for (let count = 0; count < 60; count++) {
    const matter = matters.mattersFor("court", 1)[0];
    if (matter.familiar) {
      now().matters = JSON.parse(JSON.stringify(now().matters));
      return { first, matter: now().matters.known.find(({ id }) => id === matter.id) };
    }
  }
  throw new Error("nobody came back");
}

test("people come back as themselves, and remember how it went", () => {
  const cases = [
    ["short", "sender", "replace", "wronged"],
    ["short", "captain", "replace", "caught"],
    ["short", "captain", "forgive", "fooled"],
    ["quarrel", "other", "caller", "fooled"],
    ["thief", "framed", "sack", "wronged"],
    ["will", "lied", "stands", "wronged"],
  ];
  for (const [kind, truth, way, how] of cases) {
    const { first, matter } = comesBack(kind, truth, way, BRAVE_DOUBTER);
    const { role } = matter.familiar;
    const before = Object.values(first.people).find(({ n }) => n === matter.people[role].n);
    assert.deepEqual(matter.people[role].look, before.look);
    assert.match(matters.headline(matter), /is back$/);
    const hows = { short: ["captain"], quarrel: ["caller"], thief: ["accused"], will: ["left"] }[kind];
    if (first.people[hows[0]] === before) {
      assert.equal(matter.familiar.how, how, `${kind} ${truth} ${way}`);
    }
    const names = Object.values(matter.people).map(({ n }) => n);
    assert.equal(new Set(names).size, names.length);
    check(matters.openMatter(matter));
  }
});

test("reminded, somebody who lied to you once may not manage it twice", () => {
  for (const [tr, ownsUp] of [
    [[1, 0, 1, 1, 1], true],
    [[1, 3, 3, 1, 1], false],
  ]) {
    const { matter } = comesBack("short", "captain", "forgive", tr);
    const matterKind = matter.kind;
    const { role } = matter.familiar;
    matter.truth = { short: "captain", will: "neglected", quarrel: role, oracle: "paid" }[matterKind];
    if (matterKind === "quarrel") {
      matter.truth = role === "caller" ? "other" : "caller"; // so that they're the one lying
    }
    const reply = choose(matters.openMatter(matter), "familiar", "trust");
    check(reply);
    assert.equal(knows(matter), ownsUp && matterKind !== "will", `${matterKind} ${role}`);
  }
});

test("nobody comes back twice from one hearing, or before some months have passed", () => {
  const { matter } = comesBack("short", "sender", "replace", BRAVE_DOUBTER);
  for (let count = 0; count < 40; count++) {
    const next = matters.mattersFor("court", 1)[0];
    assert.ok(!next.familiar || next.id === matter.id);
  }
});
