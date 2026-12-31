// The enemy's stone. When Egypt loses a battle abroad, the enemy puts up a stone with the pharaoh on the ground in it. Years
// later a trader says where it is, and the pharaoh, or a later one, can go and find it. One also goes up in a city that the
// enemy has taken. What is done with it comes back months later. The words are in src/text/enemy-stone.js.
import { ENEMY_STONE_SPOTS } from "../map/foreign-lands.js";
import { addTrust } from "../rules/cities.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import {
  enemyPutsUpStone,
  findStone,
  standStoneIn,
  stoneAbroad,
  stoneStandsIn,
  takeStoneFrom,
  turnStoneIn,
} from "../rules/enemy-stones.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, guestPerson, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { spendMonth } from "../rules/time.js";
import { ENEMIES } from "../invasion/enemies.js";
import { clamp } from "../lib/maths.js";
import { CITIES } from "../text/cities.js";
import {
  ARMY_FINDS,
  CHILD_HEARD,
  CITY_STONE,
  ENDINGS,
  FOUND,
  LATER_STONE,
  RUMOUR,
  STONE_LANDS,
  VISIT_STONE,
} from "../text/enemy-stone.js";
import { enemyStoneWall } from "../text/walls.js";

const THEBES = CITIES.findIndex((city) => city.id === "wst");
const YEARS_LATER = [18, 36]; // months until somebody speaks of a stone abroad
const LANDS = { kush: "nubia", libya: "libya", coast: "canaan" };
const CARVING = 1; // hundreds of blocks to carve a stone again

const capital = (text) => text[0].toUpperCase() + text.slice(1);
const isYou = (stone) => stone.reign === state.reign;
const whose = (stone) => (isYou(stone) ? "you" : "before");
const landOf = ({ foe }) => state.lands?.[LANDS[foe]];

function shiftTie(stone, change) {
  const land = landOf(stone);
  if (land) {
    land.tie = clamp(land.tie + change, 0, 100);
  }
}

function fillFor(stone) {
  const city = stone.city === undefined ? {} : { city: CITIES[stone.city].n, god: godOf(stone.city).g };
  const he = stone.f ? "she" : "he";
  const words = {
    ...STONE_LANDS[stone.foe],
    ...city,
    king: stone.king,
    whom: isYou(stone) ? "you" : stone.king,
    he,
    his: stone.f ? "her" : "his",
  };
  words.He = capital(he);
  words.Whom = isYou(stone) ? "I" : stone.king;
  return (text) => text.replace(/\{(\w+)\}/g, (whole, word) => words[word] ?? whole);
}

// ---- A battle lost abroad

export function enemyStoneAbroad({ foe, led }) {
  if (stoneAbroad(foe)) {
    return; // they already have one, and one is enough
  }
  const stone = enemyPutsUpStone({ foe, led });
  comeBackSurely("enemy-stone", YEARS_LATER, { stone: stone.id, heir: 1 });
}

const going = (stone, { t, sub, text }) => ({
  t,
  sub,
  f: () => {
    spendMonth();
    note(fillFor(stone)(RUMOUR.go.note));
    queueScene(foundStone(stone));
    return { mood: "calm", text };
  },
});

function rumour(stone) {
  stone.known = 1;
  const fill = fillFor(stone);
  const { people } = STONE_LANDS[stone.foe];
  const ask = ({ t, text }) => ({ t, mood: "calm", text });
  return withQuestions({
    who: newGuest(RUMOUR.role, { f: 0 }),
    mood: "afraid",
    wall: enemyStoneWall(stone.foe),
    text: fill(RUMOUR[whose(stone)]),
    asks: [
      ask(RUMOUR.long),
      ask({ t: RUMOUR.people.t, text: fill(people) }),
      ...(isYou(stone) && !stone.led ? [ask(RUMOUR.home)] : []),
    ],
    opts: [
      going(stone, RUMOUR.go),
      {
        t: RUMOUR.send.t,
        f: () => {
          stone.end = "broken";
          shiftLoyalty("army", 4);
          shiftTie(stone, -14);
          note(fill(RUMOUR.send.note), "good");
          comeBackLater("enemy-stone-pieces", [6, 12], { stone: stone.id });
          return { who: "general", mood: "pleased", text: RUMOUR.send.text };
        },
      },
      {
        t: RUMOUR.leave.t,
        f: () => {
          comeBackLater("enemy-stone-child", [12, 24], { stone: stone.id, heir: 1 });
          return { mood: "calm", text: RUMOUR.leave.text };
        },
      },
    ],
  });
}

// Standing in front of it. Whoever sits beside it doesn't know who you are, until you say what you want done.
function foundStone(stone) {
  const fill = fillFor(stone);
  const keeper = newGuest(STONE_LANDS[stone.foe].keeper, { f: 0 });
  const you = isYou(stone);
  const { break: hammer, turn, take, leave } = ENDINGS;
  const look = { ...ENEMY_STONE_SPOTS[stone.foe], d: 16 };
  const says = (words) => fill((!you && words.textBefore) || words.text);
  const end = (how, words, acts) => () => {
    endStone(stone, how, fill(words.note));
    acts();
    return { who: keeper, mood: how === "left" ? "calm" : "hurt", text: says(words) };
  };
  const breaking = (words, tie, later) => ({
    t: words.t,
    f: () => {
      endStone(stone, "broken", fill(hammer.note));
      shiftLoyalty("army", 5);
      shiftTie(stone, tie);
      cheerEveryone(1);
      comeBackLater(later, [4, 8], { guest: keeper, stone: stone.id });
      return { who: keeper, mood: later === "enemy-stone-mother" ? "pleased" : "hurt", text: words.text };
    },
  });
  return withQuestions({
    who: keeper,
    mood: "calm",
    wall: enemyStoneWall(stone.foe),
    text: fill(FOUND.open),
    look,
    asks: [
      { t: FOUND.who.t, mood: "calm", text: fill(FOUND.who[whose(stone)]) },
      { t: FOUND.true.t, mood: "calm", text: FOUND.true.text },
      { t: FOUND.writing.t, mood: "hurt", text: FOUND.writing.text },
    ],
    opts: [
      {
        t: hammer.t,
        f: () => ({
          who: keeper,
          mood: "afraid",
          text: says(hammer),
          opts: [
            breaking(hammer.keep, -4, "enemy-stone-mother"),
            breaking(hammer.all, -12, "enemy-stone-swept"),
          ],
        }),
      },
      {
        t: fill(turn.t),
        unlike: "very open",
        sub: turn.sub,
        f: end("turned", turn, () => {
          recordDeed("lie");
          shiftTie(stone, -8);
          comeBackLater("enemy-stone-soldier", [4, 8], { stone: stone.id });
        }),
      },
      ...takingHome(stone, take, look, () => ({ who: keeper, mood: "afraid", text: says(take) })),
      {
        t: leave.t,
        f: end("left", leave, () => {
          shiftTie(stone, 6);
          comeBackLater("enemy-stone-ruler", [6, 10], { stone: stone.id });
        }),
      },
    ],
  });
}

// Someone who left it standing can still come back for it, so only the other endings are final.
function endStone(stone, how, words) {
  if (how !== "left") {
    stone.end = how;
  }
  note(words, how === "left" ? undefined : "good");
}

const thebesStands = () => !state.cities[THEBES].dead && !state.cities[THEBES].held;

// `look` is the look of the scene that the option is in.
function takingHome(stone, { t, sub }, look, answer) {
  if (!thebesStands()) {
    return [];
  }
  return [
    {
      t,
      sub,
      f: () => {
        endStone(stone, "home", fillFor(stone)(ENDINGS.take.note));
        standStoneIn(THEBES, stone);
        look.sentTo = THEBES;
        shiftLoyalty("army", -3);
        doDeed("You stood up a stone at Thebes that shows Egypt beaten", { truth: 2 });
        comeBackLater("enemy-stone-home", [2, 5], { stone: stone.id });
        return answer();
      },
    },
  ];
}

// The army that won there comes across it.
export function armyFindsStone(foe) {
  const stone = stoneAbroad(foe);
  if (!stone) {
    return;
  }
  stone.known = 1;
  const fill = fillFor(stone);
  const { break: hammers, take, leave } = ARMY_FINDS;
  const look = { ...ENEMY_STONE_SPOTS[stone.foe], d: 16 };
  queueScene({
    who: "general",
    mood: "calm",
    wall: enemyStoneWall(foe),
    text: fill(ARMY_FINDS.text),
    look,
    opts: [
      {
        t: hammers.t,
        f: () => {
          endStone(stone, "broken", fill(hammers.note));
          shiftLoyalty("army", 5);
          shiftTie(stone, -4);
          comeBackLater("enemy-stone-pieces", [6, 12], { stone: stone.id });
          return { mood: "pleased", text: hammers.text };
        },
      },
      ...takingHome(stone, take, look, () => ({ mood: "hurt", text: take.text })),
      {
        t: leave.t,
        f: () => {
          shiftLoyalty("army", -2);
          shiftTie(stone, 5);
          return { mood: "calm", text: leave.text };
        },
      },
    ],
  });
}

// One more thing to do on a visit to that country, once it's known that the stone is there.
export function stoneOnVisit(foe) {
  const stone = stoneAbroad(foe);
  return stone?.known ? [{ t: fillFor(stone)(VISIT_STONE[whose(stone)]), go: () => foundStone(stone) }] : [];
}

// ---- A city that was lost

export function enemyStoneInCity(foe, city) {
  const stone = enemyPutsUpStone({ foe, city });
  comeBackSurely("enemy-stone-drawn", 3, { stone: stone.id, heir: 1 });
}

function drawnForYou(stone) {
  const { drawn, who, believe, promise, keep, up } = CITY_STONE;
  if (!state.cities[stone.city].held) {
    return null;
  }
  stone.known = 1;
  standStoneIn(stone.city, stone);
  const fill = fillFor(stone);
  note(fill(up), "bad");
  const answer = ({ t, text, unlike }, does) => ({
    t,
    unlike,
    f: () => {
      does();
      return { mood: "hurt", text };
    },
  });
  return withQuestions({
    who: "eyes",
    mood: "hurt",
    wall: enemyStoneWall(stone.foe),
    text: fill(drawn),
    asks: [
      { t: who.t, mood: "calm", text: fill(who.text) },
      { t: believe.t, mood: "hurt", text: believe.text },
    ],
    opts: [
      answer(promise, () => {
        stone.promised = state.reign;
        addTrust(state.cities[stone.city], 4);
      }),
      answer(keep, () => shiftLoyalty("army", 2)),
    ],
  });
}

// Called when the city is Egypt's again. `how` is fought, bought, emptied or settled.
export function enemyStoneRemains(city, how) {
  const stone = (state.enemyStones ?? []).find((one) => one.city === city && !one.end);
  if (!stone) {
    return;
  }
  if (stone.known) {
    comeBackSurely("enemy-stone-remains", 2, { stone: stone.id, how, heir: 1 });
  } else {
    stone.end = "never";
  }
}

function stoneRemains(stone, how) {
  const { city } = stone;
  if (state.cities[city].dead || state.cities[city].held || !stoneStandsIn(city, stone)) {
    return null;
  }
  const fill = fillFor(stone);
  const settled = how === "settled";
  const promised = !settled && stone.promised === state.reign;
  const { back, tried, carver, break: hammers, turn, leave } = CITY_STONE;
  const who = "noble" + city;
  const look = { city };
  const kind = settled ? "settled" : promised ? "promised" : "any";
  const finish = (ending, words, acts, text = words.text) => {
    return () => {
      stone.end = ending;
      note(fill(words.note), ending === "left" ? undefined : "good");
      acts();
      return { who, mood: ending === "left" ? "calm" : "pleased", text: fill(text) };
    };
  };
  const trust = (change) => addTrust(state.cities[city], change);
  return withQuestions({
    who,
    mood: "calm",
    wall: enemyStoneWall(stone.foe),
    text: fill(back[kind]),
    look,
    asks: [
      { t: tried.t, mood: "pleased", text: tried.text },
      { t: carver.t, mood: "hurt", text: carver.text },
    ],
    opts: [
      {
        t: hammers.t,
        f: finish(
          "broken",
          hammers,
          () => {
            takeStoneFrom(city, stone);
            trust(promised ? 12 : 8);
            shiftLoyalty("army", 3);
            cheerEveryone(1);
          },
          kind === "any" ? hammers.text : hammers[kind],
        ),
      },
      {
        t: turn.t,
        unlike: how === "fought" ? undefined : turn.unlike,
        sub: turn.sub,
        ok: () => state.stone >= CARVING,
        f: finish("turned", turn, () => {
          state.stone = Math.round((state.stone - CARVING) * 10) / 10;
          turnStoneIn(city, stone);
          trust(4);
          // It's only true if somebody fought for the city.
          if (how !== "fought") {
            recordDeed("lie");
          }
        }),
      },
      {
        t: leave.t,
        f: finish("left", leave, () => {
          trust(-4);
          doDeed(fill("You left the enemy’s stone standing at {city}"), { truth: 2 });
          comeBackLater("enemy-stone-years", [12, 24], { stone: stone.id, heir: 1 });
        }),
      },
    ],
  });
}

// ---- What comes of it months later

function comesTo(
  name,
  stone,
  who,
  acts,
  { mood = "calm", moods = ["pleased", "calm"], answers = who, ...more } = {},
) {
  const words = LATER_STONE[name] ?? CITY_STONE[name];
  const fill = fillFor(stone);
  return {
    who,
    mood,
    text: fill(words.open),
    ...more,
    opts: ["first", "second"].map((key, i) => ({
      t: fill(words[key]),
      f: () => {
        acts[i]();
        return { who: answers, mood: moods[i], text: fill(words[key + "Answer"]) };
      },
    })),
  };
}

const standsAbroad = (stone) => stone && !stone.end;
const goodTurn = (stone, change) => () => {
  shiftTie(stone, change);
  doDeed("You were kind to a mother whose son had died fighting you", { mercy: 2 });
};

onLater({
  "enemy-stone": ({ stone: id }) => {
    const stone = findStone(id);
    return standsAbroad(stone) && !stone.known ? rumour(stone) : null;
  },

  "enemy-stone-child": ({ stone: id }) => {
    const stone = findStone(id);
    const child = kidsAtHome().find(({ age }) => age >= 5 && age <= 13);
    if (!standsAbroad(stone) || !child) {
      return null;
    }
    const { go, yes, no } = CHILD_HEARD;
    const answer = ({ t, text }, love, deed) => ({
      t,
      f: () => {
        addLove(child, love);
        if (deed) {
          recordDeed(deed);
        }
        return { mood: love > 0 ? "calm" : "hurt", text };
      },
    });
    return {
      who: whoIs(child),
      mood: "afraid",
      text: fillFor(stone)(CHILD_HEARD[whose(stone)]),
      opts: [going(stone, go), answer(yes, 4), answer(no, -3, "lie")],
    };
  },

  "enemy-stone-pieces": ({ stone: id }) =>
    comesTo(
      "pieces",
      findStone(id),
      newGuest(LATER_STONE.pieces.role, { f: 0 }),
      [() => cheerEveryone(1), () => {}],
      { mood: "pleased", moods: ["calm", "hurt"] },
    ),

  "enemy-stone-mother": ({ guest, stone: id }) => {
    const stone = findStone(id);
    return comesTo("mother", stone, guest, [goodTurn(stone, 10), () => shiftTie(stone, 3)], {
      letter: 1,
      answers: "vizier",
    });
  },

  "enemy-stone-swept": ({ guest, stone: id }) => {
    const stone = findStone(id);
    return comesTo("swept", stone, guest, [goodTurn(stone, 8), () => {}], {
      letter: 1,
      mood: "hurt",
      moods: ["calm", "hurt"],
      answers: "vizier",
    });
  },

  "enemy-stone-soldier": ({ stone: id }) => {
    const stone = findStone(id);
    const soldier = newGuest(fillFor(stone)(LATER_STONE.soldier.role), { f: 0, old: 1 });
    return comesTo(
      "soldier",
      stone,
      soldier,
      [
        () => {
          shiftLoyalty("army", 5);
          recordDeed("heard", 1);
          shiftTie(stone, 5);
        },
        () => shiftLoyalty("army", -3),
      ],
      { moods: ["calm", "hurt"] },
    );
  },

  "enemy-stone-home": ({ stone: id }) => {
    const stone = findStone(id);
    if (!stoneStandsIn(THEBES, stone)) {
      return null;
    }
    return comesTo("home", stone, "general", [
      () => {
        state.fac.army.amb = clamp(state.fac.army.amb - 0.15, 0, 1.6);
        shiftLoyalty("army", 3);
      },
      () => {
        takeStoneFrom(THEBES, stone);
        shiftLoyalty("army", 4);
      },
    ]);
  },

  "enemy-stone-ruler": ({ stone: id }) => {
    const stone = findStone(id);
    const land = landOf(stone);
    if (!standsAbroad(stone) || land?.under) {
      return null;
    }
    const ruler = newGuest(STONE_LANDS[stone.foe].title, { f: 0 });
    Object.assign(guestPerson(ruler), {
      look: ENEMIES[stone.foe].look,
      ...(land ? { n: land.king.n } : {}),
    });
    return comesTo("ruler", stone, ruler, [() => shiftTie(stone, 10), () => shiftTie(stone, 14)], {
      moods: ["calm", "pleased"],
    });
  },

  "enemy-stone-drawn": ({ stone: id }) => drawnForYou(findStone(id)),
  "enemy-stone-remains": ({ stone: id, how }) => stoneRemains(findStone(id), how),

  "enemy-stone-years": ({ stone: id }) => {
    const stone = findStone(id);
    const { city } = stone;
    if (state.cities[city].dead || state.cities[city].held || !stoneStandsIn(city, stone)) {
      return null;
    }
    return comesTo("years", stone, newGuest(fillFor(stone)(CITY_STONE.years.role), { old: 1 }), [
      () => addTrust(state.cities[city], 8),
      () => {
        takeStoneFrom(city, stone);
        addTrust(state.cities[city], 10);
        cheerEveryone(1);
      },
    ]);
  },
});
