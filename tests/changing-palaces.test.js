// Who lives in the palace: moving in, being thrown out, gifts that need a room, and the night with the knife.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { goInto, paintedIn, placeName, placeSign, whatIsIn } = await import("../src/events/palace.js");
const { personFor } = await import("../src/ui/people.js");
const { ROOMS } = await import("../src/map/palace-spot.js");
const { PAINTED_ROOMS, ROOM_WALLS } = await import("../src/text/rooms.js");
const { chance } = await import("../src/rules/later.js");
const { laterPassesMonth } = await import("../src/rules/later.js");
const { newHolder } = await import("../src/rules/characters.js");
const { rollNature } = await import("../src/rules/sliders.js");
const { matterStore } = await import("../src/matters/tools.js");
const store = await import("../src/palace/store.js");
const { heirPutsOut, inTheirRoom, somebodyAsks } = await import("../src/palace/lodgers.js");
const { giftGrows, giftIsOffered } = await import("../src/palace/gifts.js");
const { lodgerDoesHarm } = await import("../src/palace/harm.js");
const { knifeInTheNight } = await import("../src/palace/knife.js");
const { palacePassesSeason } = await import("../src/palace/palace-season.js");
const { EMPTY, GIFTS, KNIFE } = await import("../src/palace/text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });

const { FACTION_OF } = await import("../src/rules/factions.js");
const BRAVE_HIDER = [0, 1, 1, 1, 3];
const TIMID_HIDER = [3, 1, 1, 1, 3];
const GREEDY_HIDER = [1, 1, 1, 3, 3];

beforeEach(() => {
  dice = 90210;
  newGame();
  Object.assign(now(), { q: [], turn: 6, gold: 12, grain: 90 });
});

function readable(scene) {
  const person = personFor(scene.who);
  assert.ok(person?.n && person.look, "nobody is " + scene.who);
  assert.ok(!scene.room || ROOM_WALLS[scene.room], scene.room);
  for (const text of [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""])]) {
    assert.doesNotMatch(text, /undefined|\bnull\b|NaN|[{}]|\bking\b|camel|\u2014|loyal/i, text);
  }
  return scene;
}
// Goes through every answer to a scene, from the same state each time, to `deep` answers in a row.
function everyAnswer(make, deep = 4) {
  const before = structuredClone(now());
  const sameDice = dice;
  const walk = (path) => {
    dice = sameDice;
    stateModule.setState(structuredClone(before));
    let scene = make();
    let who = scene.who;
    for (const at of path) {
      scene = scene.opts[at].f();
      if (!scene) return;
      who = scene.who || who;
      scene = { who, ...scene };
    }
    readable(scene);
    if (path.length < deep) {
      (scene.opts || []).forEach((option, at) => (!option.ok || option.ok()) && walk([...path, at]));
    }
  };
  walk([]);
  stateModule.setState(before);
}
const take = (scene, words) => {
  const option = scene.opts.find(({ t }) => t.includes(words));
  assert.ok(option, words + " isn't among: " + scene.opts.map(({ t }) => t).join(" / "));
  const next = option.f();
  return next && readable({ who: scene.who, ...next });
};
function feels(post, much, tr) {
  if (tr) {
    now().pers[post] = { ...rollNature(), tr: [...tr], honest: tr[4] > 1 ? 0.2 : 0.9, greed: tr[3] / 3 };
  }
  if (FACTION_OF[post]) {
    now().fac[FACTION_OF[post]].L = much;
  } else {
    store.warmTo(post, much - store.warmth(post));
  }
}
const nobodyElse = (but) => {
  for (const post of store.LODGERS) {
    if (post !== but) now().pers[post] && (store.palace().asked[post] = 999);
  }
};

test("palaces differ from one pharaoh to the next, and the pharaoh always sleeps in the middle", () => {
  const seen = new Set();
  for (let reign = 1; reign < 40; reign++) {
    now().reign = reign;
    now().king.n = "Name " + reign * 13;
    const { rooms } = store.palace();
    seen.add(store.SLOTS.map((slot) => rooms[slot].is).join());
    assert.ok(store.roomOf("hers"));
    assert.equal(store.roomOf("yours"), "middle");
  }
  assert.ok(seen.size >= 5, "only " + seen.size);
});

test("an older game keeps its rooms where they were", () => {
  delete now().palace;
  assert.equal(whatIsIn("left"), "hers");
  assert.equal(whatIsIn("right"), "children");
  assert.equal(whatIsIn("wingBack"), "empty");
});

test("laying out a palace doesn't touch anybody else's dice", () => {
  now().reign++;
  const before = dice;
  store.palace();
  assert.equal(dice, before);
});

test("somebody who is fond of you asks for a room, and every answer reads properly", () => {
  for (const post of store.LODGERS) {
    now().q = [];
    store.palace().asked = {};
    feels(post, 90, [1, 1, 1, 1, 1]);
    nobodyElse(post);
    assert.ok(somebodyAsks(), post);
    assert.equal(now().q[0].who, post);
    const scene = now().q.pop();
    everyAnswer(() => scene, 3);
  }
});

test("whoever moves in has a room with their name on it, and the others hear of it", () => {
  feels("general", 90, [0, 1, 1, 1, 1]);
  nobodyElse("general");
  somebodyAsks();
  take(now().q.pop(), "beside mine");
  const room = store.roomOf("general");
  assert.ok(
    store.NEXT_TO_YOU.includes(room) || !store.freeRooms().some((one) => store.NEXT_TO_YOU.includes(one)),
  );
  assert.equal(placeName("general"), "The commander");
  matterStore().month += 5;
  laterPassesMonth();
  const scene = now().q.pop();
  assert.ok(scene, "nobody minded");
  everyAnswer(() => scene, 3);
});

test("those who don’t like you say no, unless they hide it", () => {
  const ask = (post) => {
    store.palace().invited = -1;
    const whom = take(goInto("yours"), "Ask somebody");
    return take(whom, personFor(post).n);
  };
  feels("priest", 50, [1, 1, 1, 1, 1]);
  assert.match(ask("priest").text, /distance|rather not|better not/);
  feels("priest", 20, [1, 1, 1, 1, 0]);
  assert.ok(!ask("priest").opts);
  feels("priest", 20, BRAVE_HIDER);
  assert.equal(ask("priest").mood, "pleased");
  feels("priest", 80, [1, 1, 1, 1, 1]);
  const yes = ask("priest");
  yes.opts[0].f();
  assert.ok(store.livesHere("priest"));
});

test("nobody can be asked twice in a season, and there’s room for two", () => {
  feels("priest", 80, [1, 1, 1, 1, 1]);
  const whom = take(goInto("yours"), "Ask somebody");
  take(whom, personFor("priest").n).opts[0].f();
  assert.match(take(goInto("yours"), "Ask somebody").text, /already this season/);
  store.moveIn("eyes", store.freeRooms()[0]);
  assert.ok(!goInto("yours").opts.some(({ t }) => t.includes("Ask somebody")));
});

test("an evening with each of them, friend or enemy", () => {
  for (const post of store.LODGERS) {
    for (const much of [95, 15]) {
      for (const tr of [BRAVE_HIDER, [1, 1, 1, 1, 0]]) {
        newGame();
        now().q = [];
        feels(post, much, tr);
        store.moveIn(post, store.freeRooms()[0]);
        everyAnswer(() => ({ ...inTheirRoom(post) }), 3);
        inTheirRoom(post);
        assert.match(inTheirRoom(post).text, /lamp is out/);
      }
    }
  }
});

test("a friend who lives here tells you who is plotting, and an enemy tells you to sleep", () => {
  now().fac.gov.plot = 60;
  feels("general", 90, [1, 1, 1, 1, 0]);
  store.moveIn("general", store.freeRooms()[0]);
  take(inTheirRoom("general"), "saying about me");
  assert.equal(now().fac.gov.exposed, 1);
  newGame();
  now().fac.gov.plot = 60;
  feels("general", 10, BRAVE_HIDER);
  store.moveIn("general", store.freeRooms()[0]);
  assert.match(take(inTheirRoom("general"), "saying about me").text, /Nothing but good/);
  assert.ok(!now().fac.gov.exposed);
});

test("whoever is thrown out leaves an empty room, with their painting and a few of their things", () => {
  for (const post of store.LODGERS) {
    newGame();
    feels(post, 70);
    const room = store.freeRooms()[0];
    store.moveIn(post, room);
    const before = store.warmth(post);
    take(take(inTheirRoom(post), "go back to your own"), "You’ve done nothing");
    assert.equal(whatIsIn(room), "empty");
    assert.equal(paintedIn(room), post);
    assert.ok(store.warmth(post) < before);
    readable(goInto("empty", room));
    assert.ok(EMPTY[post].includes("{n}"));
  }
});

test("somebody who loses their place at court doesn’t live here any more", () => {
  const room = store.freeRooms()[0];
  store.moveIn("vizier", room);
  newHolder("vizier");
  assert.equal(whatIsIn(room), "empty");
  readable(goInto("empty", room));
  store.settleRooms();
  assert.equal(store.palace().rooms[room].is, "empty");
});

test("the heir puts somebody out, and you can have them brought back", () => {
  const child = now().kids[0];
  Object.assign(child, { age: 15, at: "home", tr: [0, 3, 1, 1, 1] });
  now().heir = 0;
  for (const much of [80, 20]) {
    feels("general", much, BRAVE_HIDER);
    const room = store.freeRooms()[0];
    store.moveIn("general", room);
    now().turn += 4;
    for (let i = 0; i < 60 && !heirPutsOut(); i++);
    const scene = now().q.pop();
    assert.equal(whatIsIn(room), "empty");
    everyAnswer(() => scene, 3);
    take(scene, "carry it all back");
    assert.equal(whatIsIn(room), "general");
    store.moveOut(room);
  }
});

test("a gift begins in the corner of your own room, and grows until it has a room", () => {
  const values = { shrine: [2, 1, 0, 1, 2], scrolls: [2, 1, 2, 1, 0], guards: [0, 1, 2, 1, 2] };
  for (const gift in values) {
    newGame();
    Object.assign(now(), { q: [], turn: 6, training: 0.1 });
    now().king.tr = values[gift];
    assert.ok(giftIsOffered(), gift);
    let scene = now().q.pop();
    assert.equal(scene.who, GIFTS[gift].giver);
    everyAnswer(() => scene, 2);
    const says = (words) => take(scene, words);
    says(GIFTS[gift].yes);
    assert.equal(store.palace().corner.is, gift);
    assert.ok(!giftGrows(), "not at once");
    now().turn += 3;
    assert.ok(giftGrows());
    scene = now().q.pop();
    everyAnswer(() => scene, 2);
    says(GIFTS[gift].growsYes);
    readable(goInto("yours"));
    now().turn += 3;
    assert.ok(giftGrows());
    scene = now().q.pop();
    everyAnswer(() => scene, 2);
    says(GIFTS[gift].roomYes);
    assert.ok(store.roomOf(gift));
    assert.ok(!store.palace().corner);
    everyAnswer(() => ({ ...goInto(gift) }), 2);
    now().reign++;
    now().king.n += "x";
    assert.ok(store.roomOf(gift), "the next pharaoh finds it there");
  }
});

test("a pharaoh who cares for none of it is brought nothing", () => {
  now().king.tr = [3, 1, 3, 1, 3];
  now().training = 0;
  now().temple = 0;
  assert.ok(!giftIsOffered());
});

test("without children their room is free, and a newborn gets one even if the house is full", () => {
  now().kids.forEach((child) => (child.at = "gone"));
  store.settleRooms();
  assert.ok(!store.roomOf("children"));
  assert.equal(store.freeRooms().length, 3);
  store.moveIn("general", store.freeRooms()[0]);
  store.moveIn("eyes", store.freeRooms()[0]);
  store.moveIn("shrine", store.freeRooms()[0]);
  feels("general", 90);
  feels("eyes", 45);
  now().kids[0].at = "home";
  const madeWay = store.settleRooms();
  assert.equal(madeWay.is, "eyes");
  assert.ok(store.roomOf("children") && store.livesHere("general"));
});

test("an enemy in the house steals, poisons or comes with a knife, by who they are", () => {
  const seen = {};
  for (const [how, tr] of Object.entries({ gold: GREEDY_HIDER, cup: TIMID_HIDER, knife: BRAVE_HIDER })) {
    for (const post of ["vizier", "eyes"]) {
      newGame();
      Object.assign(now(), { q: [], turn: 6, gold: 12 });
      feels(post, 10, tr);
      store.moveIn(post, store.freeRooms()[0]);
      now().turn += 3;
      for (let i = 0; i < 60 && !lodgerDoesHarm(); i++);
      const scene = now().q.pop();
      assert.ok(scene, how + post);
      everyAnswer(() => scene, 3);
      seen[how] = scene.text;
      assert.equal(how === "gold", now().gold < 12);
    }
  }
  assert.equal(new Set(Object.values(seen)).size, 3);
});

test("a brave friend in the next room hears the man with the knife", () => {
  const beside = store.NEXT_TO_YOU[0];
  store.palace().rooms[beside] = { is: "empty" };
  feels("eyes", 95, [0, 1, 1, 1, 1]);
  store.moveIn("eyes", beside);
  for (let i = 0; i < 30; i++) {
    assert.ok(!knifeInTheNight("priest").hurt);
  }
  store.moveOut(beside);
  const hurt = (from) => Array.from({ length: 400 }, () => knifeInTheNight(from).hurt).filter(Boolean).length;
  const far = hurt("priest");
  feels("priest", 10, BRAVE_HIDER);
  store.moveIn("priest", beside);
  assert.ok(hurt("priest") > far + 30, "somebody in the next room is a worse enemy");
  assert.ok(KNIFE.heard.includes("{n}"));
});

test("a long time in one house: nothing breaks, and it doesn't change every season", () => {
  const kinds = new Set();
  let changes = 0;
  let seasons = 0;
  for (let game = 0; game < 120; game++) {
    newGame();
    now().q = [];
    for (let season = 0; season < 24; season++) {
      now().turn++;
      seasons++;
      const before = JSON.stringify(store.palace().rooms);
      palacePassesSeason();
      for (let scene; (scene = now().q.shift());) {
        for (let step = 0; scene?.text && step < 8; step++) {
          const who = scene.who;
          const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
          if (!open.length) break;
          scene = open[Math.floor(Math.random() * open.length)].f();
          scene = scene && { who, ...scene };
        }
      }
      changes += before !== JSON.stringify(store.palace().rooms);
      for (const room in ROOMS) {
        kinds.add(whatIsIn(room));
        assert.ok(PAINTED_ROOMS[paintedIn(room)], paintedIn(room));
        assert.ok(placeName(whatIsIn(room)) && placeSign(whatIsIn(room)));
      }
    }
  }
  assert.ok(kinds.size >= 12, [...kinds].join());
  assert.ok(changes / seasons < 0.34 && changes / seasons > 0.04, "changes " + changes / seasons);
});
