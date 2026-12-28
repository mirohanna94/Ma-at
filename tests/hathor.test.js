// The night at Hathor's house: the refusal, the trip, what is prayed for, and what comes of it months later.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { visit } = await import("../src/events/audiences.js");
const { edfuPassesSeason } = await import("../src/events/hathor.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { childDies, births } = await import("../src/rules/family.js");
const { chance } = await import("../src/rules/later.js");
const { newGame } = await import("../src/rules/new-game.js");
const { inTheirNames } = await import("../src/rules/people-names.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { COURT } = await import("../src/text/people.js");
const { growChildren } = await import("./older-children.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const HEARTS = { loves: [80, 0], apart: [50, 0], turned: [20, 0], plotting: [20, 40] };
const MOODS = ["pleased", "calm", "hurt", "afraid", "angry"];

beforeEach(() => {
  dice = 7919;
  Object.assign(chance, { begins: 1, goesOn: 1 });
  begin();
});

function begin({ heart = "loves", dies = true, woman = false, little = false } = {}) {
  newGame();
  growChildren(now());
  Object.assign(now(), { q: [], aud: 4, turn: 10, grain: 60, gold: 20, wine: 9, stone: 20, barge: 1 });
  now().king.age = 30;
  now().king.f = woman ? 1 : 0;
  [now().fac.family.L, now().fac.family.plot] = HEARTS[heart];
  if (dies) {
    now().kids[1].age = little ? 1 : 8;
    childDies(now().kids[1], "the fever");
    now().turn += 3;
  }
  now().fac.family.L = HEARTS[heart][0];
}

const find = (scene, words) => {
  const option = scene.opts.find(({ t, ok }) => t.includes(words) && (!ok || ok()));
  assert.ok(option, words + " isn't among: " + scene.opts.map(({ t }) => t).join(" / "));
  return option;
};
const say = (scene, words) => {
  const reply = find(scene, words).f();
  return reply && { who: scene.who, ...reply };
};

function talkAtHome() {
  now().seen = {};
  let scene = visit("queen");
  // His wife is in her own rooms, where the family is one of the things to talk about.
  if (!now().king.f) {
    scene = scene.room === "door" ? say(scene, "Knock") : scene;
    scene = say(scene, "about the family");
  }
  now().q = now().q.filter(({ kind }) => kind === "sail");
  return scene;
}

function setSail() {
  say(talkAtHome(), "sail to Edfu");
  const trip = now().q.find(({ kind }) => kind === "sail");
  now().q = [];
  const scene = trip.arrive();
  now().q = [];
  return scene;
}

// From the boat to the moment the pharaoh stands at the door.
function toTheDoor({ boat = 0, crown = 0, gift = "Nothing" } = {}) {
  let scene = setSail();
  const heard = [scene];
  const go = (option) => heard.push((scene = { who: scene.who, ...option.f() }));
  go(scene.opts[boat]);
  go(scene.opts[0]);
  go(scene.opts[0]);
  go(scene.opts[crown]);
  go(scene.opts[0]);
  go(scene.opts[0]);
  go(scene.opts[0]);
  go(scene.opts[0]);
  go(scene.opts[0]);
  go(find(scene, gift));
  go(scene.opts[0]);
  return { scene, heard };
}

function check(scene) {
  assert.ok(MOODS.includes(scene.mood), "no mood for: " + scene.text);
  assert.doesNotMatch(inTheirNames(scene.text), /undefined|NaN|\[object|[{}]|function/);
  assert.ok(COURT[scene.who] || /^kid\d/.test(scene.who) || findPerson(scene.who), "nobody is " + scene.who);
  for (const option of scene.opts || []) {
    assert.ok(option.t);
    assert.doesNotMatch(option.t, /undefined|[{}]/);
  }
  assert.ok((scene.opts || []).length <= 6);
}

const month = () => {
  now().later = JSON.parse(JSON.stringify(now().later));
  now().matters.plots = [];
  now().matters.due = [];
  mattersPassMonth();
  return now()
    .q.splice(0)
    .filter(({ opts }) => opts);
};

test("another child can't be spoken of right after a burial, and the month isn't lost on it", () => {
  now().king.f = 1; // his wife is asked in her rooms instead, see her-room.test.js
  now().turn -= 3;
  const scene = talkAtHome();
  assert.ok(!scene.opts.some(({ t }) => t.includes("Edfu")));
  const reply = say(scene, "another child");
  assert.equal(reply.opts.length, 3);
  assert.ok(reply.text.includes(now().kids[1].n));
  assert.ok(!now().due);
  assert.ok(!now().TK.baby);
  say(reply, "heirs");
  now().turn += 3;
  for (let season = 0; season < 6; season++) {
    edfuPassesSeason();
  }
  assert.equal(now().q.length, 0, "nobody asks after that");
  find(talkAtHome(), "Edfu");
});

test("two seasons after a burial, the great wife asks to go, and the trip takes a month", () => {
  for (let tries = 0; tries < 20 && !now().q.length; tries++) {
    edfuPassesSeason();
  }
  const [scene] = now().q.splice(0);
  check(scene);
  assert.equal(scene.who, "queen");
  const months = now().aud;
  check(say(say(scene, "sure"), "sail"));
  assert.equal(now().aud, months - 1);
  assert.equal(now().q[0].kind, "sail");
  edfuPassesSeason();
  assert.equal(now().q.length, 1, "it only happens once");
});

test("nobody is sent when there's no month left, or Edfu is lost", () => {
  const offered = () => talkAtHome().opts.some(({ t, ok }) => t.includes("sail to Edfu") && ok());
  assert.ok(offered());
  now().aud = 1;
  assert.ok(!offered());
  begin();
  now().cities[7].held = { turn: 1 };
  assert.ok(!offered());
});

test("every way through the night has words, for a man and for a woman on the throne", () => {
  for (const heart in HEARTS) {
    for (const dies of [true, false]) {
      for (const woman of [true, false]) {
        for (const boat of [0, 1, 2]) {
          for (const way of ["back to the boat", "sit down", "on the way home", "back stairs"]) {
            begin({ heart, dies, woman, little: boat === 1 });
            const { scene, heard } = toTheDoor({ boat, crown: boat % 2 });
            heard.forEach(check);
            const secret = say(scene, "listen");
            check(secret);
            if (way === "back stairs" && heart !== "plotting") {
              continue;
            }
            const reply = say(secret, way);
            if (reply) {
              check(reply);
              (reply.opts || []).forEach((option) => {
                const last = option.f();
                if (last) {
                  check({ who: "queen", ...last });
                }
              });
            }
            for (let count = 0; count < 16; count++) {
              for (const later of month()) {
                check(later);
                for (const option of later.opts) {
                  const answer = option.f();
                  if (answer) {
                    check({ who: later.who, ...answer });
                  }
                }
              }
            }
          }
        }
      }
    }
  }
});

test("somebody who has turned prays for a long reign, and says something else alone", () => {
  begin({ heart: "plotting" });
  const { scene, heard } = toTheDoor();
  assert.ok(heard.some(({ text }) => text.includes("live for ever")));
  const secret = say(scene, "listen");
  assert.match(secret.text, /leave a door open/);
  const reply = say(secret, "sit down");
  say(reply, "Who asked");
  assert.equal(now().fac.family.plot, 0);
});

test("what is given makes no difference to whether there's a child", () => {
  const children = (gift) => {
    dice = 7919;
    let count = 0;
    for (let round = 0; round < 200; round++) {
      begin();
      say(toTheDoor({ gift }).scene, "back to the boat");
      count += now().due ? 1 : 0;
    }
    return count;
  };
  assert.ok(Math.abs(children("Gold") - children("Nothing")) < 25);
});

test("a promised statue is asked for twice, and can be sent", () => {
  say(toTheDoor({ gift: "statue" }).scene, "back to the boat");
  const letters = [];
  for (let count = 0; count < 16; count++) {
    for (const scene of month()) {
      if (scene.letter) {
        letters.push(scene);
        say(scene, letters.length === 1 ? "on her way" : "Send the statue");
      }
    }
  }
  assert.equal(letters.length, 2);
  assert.equal(now().king.edfu.sent, 1);
  assert.equal(now().gold, 16);
});

test("the baby is shown with the words for Edfu, or the statue is asked about", () => {
  const seen = new Set();
  for (let round = 0; round < 60; round++) {
    begin();
    say(toTheDoor({ gift: "statue" }).scene, "back to the boat");
    if (!now().due) {
      continue;
    }
    now().turn = now().due;
    births();
    const scenes = now().q.splice(0);
    scenes.forEach(check);
    if (now().king.edfu.born) {
      assert.match(scenes[0].text, /sneezed/);
      seen.add("born");
    } else {
      assert.match(scenes[1].text, /Did you ever send it/);
      check({ who: "queen", ...say(scenes[1], "Yes") });
      assert.ok(now().later.due.some(({ name }) => name === "edfu-lie"));
      seen.add("lost");
    }
  }
  assert.equal(seen.size, 2);
});
