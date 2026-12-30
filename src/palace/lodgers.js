// People from the court who live in the palace: how they come, what they say in the evening, and how they go again.
// Whether somebody means well is never said. Their faces and their words are all there is to go by.
import { ask } from "../events/asking.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { FACTION_OF, FACTIONS } from "../rules/factions.js";
import { addFavour, addLove, heirsAlive } from "../rules/family.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { FACTION_NAMES } from "../text/people.js";
import { CITIES } from "../text/cities.js";
import { peopleHeard } from "./evenings.js";
import * as say from "./text.js";
import {
  freeRooms,
  hidesIt,
  isEnemy,
  isFriend,
  LODGERS,
  livesHere,
  lodgers,
  moveIn,
  moveOut,
  NEXT_TO_YOU,
  palace,
  roomOf,
  seasonsHere,
  warmth,
  warmTo,
} from "./store.js";

const MOST_LODGERS = 2;
const ASKS_AGAIN = 8; // seasons
const PLOTS_SEEN = 30;

const person = (post) => state.pers[post];
export const withNames = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const lineOf = (post, lines) =>
  withNames(lineFor(person(post), lines), { n: nameOfPost(post), eyes: nameOfPost("eyes") });

export const roomForMore = () => lodgers().length < MOST_LODGERS && freeRooms().length > 0;

function comesToLive(post, slot) {
  moveIn(post, slot);
  note(withNames(say.IN_NOTE, { n: nameOfPost(post) }), "odd");
  // Having one of them close leaves the others out, and they notice.
  const others = FACTIONS.filter((faction) => faction !== FACTION_OF[post] && faction !== "family");
  others.forEach((faction) => shiftLoyalty(faction, -2));
  comeBackLater("left-out-of-the-palace", [1, 3], { post, n: nameOfPost(post) });
}

function goesHome(post, change) {
  const n = nameOfPost(post);
  moveOut(roomOf(post));
  warmTo(post, change);
  palace().asked[post] = state.turn + ASKS_AGAIN;
  note(withNames(say.OUT_NOTE, { n }), "odd");
}

// ---- They ask you

// The fond ask because they like you, and a few of those who hate you ask as well.
const wouldAsk = (post) =>
  !livesHere(post) &&
  !(post === "general" && state.away) &&
  state.turn >= (palace().asked[post] || 0) &&
  (warmth(post) >= FOND || (isEnemy(post) && hidesIt(post)));
const FOND = 64;

export function somebodyAsks() {
  const asking = roomForMore() ? LODGERS.filter(wouldAsk) : [];
  if (!asking.length) {
    return false;
  }
  const post = pick(asking);
  palace().asked[post] = state.turn + ASKS_AGAIN;
  const free = freeRooms();
  const near = free.find((slot) => NEXT_TO_YOU.includes(slot));
  const far = free.find((slot) => !NEXT_TO_YOU.includes(slot));
  const means = isEnemy(post) ? say.MOVES_IN.glad : null;
  const take = (slot) => () => {
    warmTo(post, isEnemy(post) ? 1 : 6);
    comesToLive(post, slot);
    return {
      mood: "pleased",
      text: means ?? lineOf(post, { any: say.MOVES_IN.any, open: say.MOVES_IN.open }),
    };
  };
  queueScene({
    who: post,
    mood: "calm",
    text: lineOf(post, say.ASKS[post]),
    asks: [{ t: say.ASK_WHY.t, mood: "calm", text: say.ASK_WHY[post] }],
    opts: [
      ...(near ? [{ t: say.ANSWERS.near, f: take(near) }] : []),
      ...(far ? [{ t: say.ANSWERS.far, f: take(far) }] : []),
      ask(say.ANSWERS.no, say.TOLD_NO, { mood: "hurt", does: () => warmTo(post, -3) }),
    ],
  });
  return true;
}

// ---- You ask them

export function inviteOption() {
  if (!roomForMore() || (state.away && state.away.king)) {
    return [];
  }
  return [{ t: say.INVITE.t, f: chooseWhom }];
}

function chooseWhom() {
  const rooms = freeRooms().length;
  if (palace().invited === state.turn) {
    return { mood: "calm", unseen: true, who: "vizier", text: say.INVITE.already };
  }
  return {
    who: "vizier",
    unseen: true,
    mood: "calm",
    text:
      rooms > 1
        ? say.INVITE.text.replace("{rooms}", ["two rooms", "three rooms", "four rooms"][rooms - 2])
        : say.INVITE.one,
    opts: [
      ...LODGERS.filter((post) => !livesHere(post) && !(post === "general" && state.away)).map((post) => ({
        t: nameOfPost(post) + ".",
        sub: say.PEOPLE[post].title,
        f: () => youAsk(post),
      })),
      { t: say.INVITE.nobody, f: () => null },
    ],
  };
}

function youAsk(post) {
  palace().invited = state.turn;
  const base = { who: post, unseen: false };
  if (isFriend(post) && !(is(person(post), "guarded", true) && warmth(post) < FOND)) {
    return whichRoom(post, { ...base, mood: "pleased", text: lineOf(post, say.INVITED.yes) }, 5);
  }
  if (isEnemy(post)) {
    if (hidesIt(post)) {
      return whichRoom(post, { ...base, mood: "pleased", text: lineOf(post, say.INVITED.glad) }, 0);
    }
    return { ...base, mood: "hurt", text: lineOf(post, say.INVITED.cold) };
  }
  warmTo(post, 2); // it was kind to ask
  return { ...base, mood: "calm", text: lineOf(post, say.INVITED.apart) };
}

function whichRoom(post, scene, warmer) {
  const free = freeRooms();
  const near = free.find((slot) => NEXT_TO_YOU.includes(slot));
  const far = free.find((slot) => !NEXT_TO_YOU.includes(slot));
  const take = (slot) => () => {
    warmTo(post, warmer);
    comesToLive(post, slot);
    return null;
  };
  return {
    ...scene,
    opts: [
      ...(near ? [{ t: say.ANSWERS.near, f: take(near) }] : []),
      ...(far ? [{ t: say.ANSWERS.far, f: take(far) }] : []),
    ],
  };
}

onLater({
  "left-out-of-the-palace"({ post, n }) {
    if (!livesHere(post) || nameOfPost(post) !== n) {
      return null;
    }
    const jealous = ["governor", "priest", "general"]
      .filter((other) => other !== post && !livesHere(other) && !(other === "general" && state.away))
      .sort((one, other) => state.fac[FACTION_OF[one]].L - state.fac[FACTION_OF[other]].L)[0];
    if (!jealous) {
      return null;
    }
    const facts = { n };
    const { text, asks, same, sameText, mine, mineText } = say.LEFT_OUT;
    return {
      who: jealous,
      mood: "hurt",
      text: withNames(text, facts),
      opts: [
        ask(asks.t, asks.text, {
          mood: "hurt",
          opts: leftOutAnswers(),
        }),
        ...leftOutAnswers(),
      ],
    };
    function leftOutAnswers() {
      return [
        ask(same, sameText, { mood: "calm", does: () => warmTo(jealous, 5) }),
        ask(mine, withNames(mineText, facts), { mood: "hurt", does: () => warmTo(jealous, -5) }),
      ];
    }
  },
});

// ---- An evening in their room

// Whether what they tell you can be trusted.
const isTrue = (post) => !isEnemy(post) && (person(post).honest >= 0.35 || isFriend(post));

function whatTheySay(post) {
  const lines = say.COUNSEL.who;
  if (!isTrue(post)) {
    return lines.lie;
  }
  const worst = FACTIONS.filter((faction) => faction !== FACTION_OF[post]).sort(
    (one, other) => state.fac[other].plot - state.fac[one].plot,
  )[0];
  if (state.fac[worst].plot > PLOTS_SEEN) {
    state.fac[worst].exposed = 1; // the spymaster knows where to look
    const facts = { who: FACTION_NAMES[worst], eyes: nameOfPost("eyes") };
    return withNames(post === "eyes" ? lines.plotByEyes : lines.plot, facts);
  }
  const coldest = FACTIONS.filter((faction) => faction !== FACTION_OF[post]).sort(
    (one, other) => state.fac[one].L - state.fac[other].L,
  )[0];
  return state.fac[coldest].L < 50 ? lines[coldest] : lines.fine;
}

function whatTheyWouldDo(post) {
  const lines = say.COUNSEL.first;
  if (!isTrue(post)) {
    return lines.rest;
  }
  const unhappy = state.cities
    .map((city, index) => ({ city, index }))
    .filter(({ city }) => !city.dead && !city.held && city.folk < 40)
    .sort((one, other) => one.city.folk - other.city.folk)[0];
  if (state.grain < 25) {
    return lines.grain;
  }
  if (unhappy) {
    return withNames(lines.folk, { city: CITIES[unhappy.index].n });
  }
  if (state.dyke < 0.15) {
    return lines.dyke;
  }
  if (state.training < 0.08) {
    return lines.soldiers;
  }
  return state.heir == null && heirsAlive().length > 1 ? lines.heir : lines.rest;
}

export function inTheirRoom(post) {
  const n = nameOfPost(post);
  const { isUp, sits } = peopleHeard(post);
  if (!isUp) {
    return {
      who: "vizier",
      unseen: true,
      room: post,
      mood: "calm",
      text: withNames(say.ROOM.dark.any, { n }),
      opts: [outOption(post), { t: "Go back.", f: () => null }],
    };
  }
  const again = sits();
  if (!again && !isEnemy(post)) {
    warmTo(post, 2);
  }
  const asked = {};
  const { who, first, home } = say.COUNSEL;
  const questions = () => [
    ...[
      ["who", who.t, () => whatTheySay(post)],
      ["first", first.t, () => whatTheyWouldDo(post)],
      [
        "home",
        home.t,
        () => (isEnemy(post) && !hidesIt(post) ? say.COUNSEL.homeCold : lineOf(post, home[post])),
      ],
    ]
      .filter(([key]) => !asked[key])
      .map(([key, t, says]) => ({
        t,
        f: () => {
          asked[key] = 1;
          return { mood: "calm", text: says(), opts: questions() };
        },
      })),
    outOption(post),
    { t: say.COUNSEL.bye, f: () => null },
  ];
  return {
    who: post,
    room: post,
    mood: isEnemy(post) && !hidesIt(post) ? "hurt" : "calm",
    text: isEnemy(post) && random() < 0.6 ? say.ROOM.cold.any : say.ROOM.hello[post],
    opts: questions(),
  };
}

const outOption = (post) => ({
  t: say.OUT.t,
  f: () => ({
    who: post,
    unseen: false,
    mood: "hurt",
    text: say.OUT.text,
    opts: [
      ask(say.OUT.nothing, say.OUT.nothingText, { mood: "hurt", does: () => goesHome(post, -7) }),
      ask(say.OUT.trust, say.OUT.trustText, { mood: "hurt", does: () => goesHome(post, -14) }),
      ask(say.OUT.stay, say.OUT.stayText, { mood: "calm", does: () => warmTo(post, -3) }),
    ],
  }),
});

// ---- The heir puts somebody out

const OLD_ENOUGH = 13;

export function heirPutsOut() {
  const heir = state.kids[state.heir];
  if (!heir || heir.at !== "home" || heir.age < OLD_ENOUGH || !(is(heir, "harsh") || is(heir, "brave"))) {
    return false;
  }
  const lodger = lodgers()
    .filter((post) => seasonsHere(post) >= 2)
    .sort((one, other) => warmth(one) - warmth(other))[0];
  if (!lodger || random() > (isEnemy(lodger) ? 0.45 : 0.18)) {
    return false;
  }
  const n = nameOfPost(lodger);
  const facts = { n, child: heir.n, age: heir.age };
  const { text, why, sawIt, noReason, back, backText, undo, undoText } = say.HEIR;
  const slot = roomOf(lodger);
  const since = palace().rooms[slot].since;
  goesHome(lodger, -4);
  note(withNames(say.HEIR.note, facts), "odd");
  const answers = () => [
    ask(back, backText, {
      mood: "pleased",
      does: () => {
        addLove(heir, 6);
        addFavour(heir, 4);
        warmTo(lodger, -10);
      },
    }),
    ask(undo, undoText, {
      mood: "hurt",
      does: () => {
        moveIn(lodger, slot);
        palace().rooms[slot].since = since;
        warmTo(lodger, 9);
        addLove(heir, -8);
        addFavour(heir, -5);
      },
    }),
  ];
  queueScene({
    who: "kid" + state.heir,
    mood: "angry",
    text: withNames(lineFor(heir, text), facts),
    opts: [
      {
        t: withNames(why, facts),
        f: () => ({
          mood: "hurt",
          text: withNames(isEnemy(lodger) ? sawIt : noReason, facts),
          opts: answers(),
        }),
      },
      ...answers(),
    ],
  });
  return true;
}

// ---- What somebody does who came to live here because they hate you. Those who lead a group at court plot with it instead
// (src/rules/plotters.js), and are already past the guard.

export const wantsHarm = () =>
  ["vizier", "eyes"].find((post) => livesHere(post) && isEnemy(post) && seasonsHere(post) >= 2);

export { goesHome };
