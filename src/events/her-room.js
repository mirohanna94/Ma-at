// An evening in the rooms of the pharaoh's wife. Some evenings you hear her praying
// from outside the door. Then, or straight away, you go in and talk.
// `room` on a scene is the picture behind it (src/ui/palace-room.js). The words are in src/text/her-room.js.
// What she decides comes from how she really feels. What her face says comes from loyaltyShown, and the two can differ.
import { eveningScroll } from "../writings/scenes.js";
import { clamp } from "../lib/maths.js";
import { cannotHaveChild } from "../marriage/store.js";
import { queueScene, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { followPerson, loyaltyOf, loyaltyShown, memoriesOf, spyFindings } from "../rules/feelings.js";
import { FACTION_LEADER } from "../rules/factions.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import * as say from "../text/her-room.js";
import { ask, enough } from "./asking.js";
import { tooSoonForAnother } from "./hathor.js";

const GROWN_UP = 21; // she and the pharaoh are both grown up long before anybody is sent away
const PLOTTING = 22;
const SUBJECTS_IN_AN_EVENING = 3;
const LIKES_YOU = 58;
const LOVES_YOU = 75;
const TOO_OLD = 56;
const MOST_CHILDREN = 5;
const MINDS = -3; // a memory this bad is still between you

const filled = (text, facts) => text.replace(/\{(\w+)\}/g, (all, name) => facts[name] ?? all);
const loyalty = () => loyaltyOf("family");
const nature = () => state.pers.queen;
const plotting = () => state.fac.family.plot > PLOTTING;

const manner = () => {
  const shown = loyaltyShown("family");
  return shown > 62 ? "warm" : shown > 40 ? "polite" : "cold";
};
const MOODS = { warm: "pleased", polite: "calm", cold: "hurt" };

// What there is between you in this reign. Kept in TK, which is emptied when a reign ends.
function ours() {
  if (!state.TK.room) {
    const homes = state.cities
      .map((city, index) => (city.dead || city.held ? -1 : index))
      .filter((i) => i >= 0);
    state.TK.room = { home: pick(homes.length ? homes : [0]), said: [], refused: 0 };
  }
  return state.TK.room;
}

const stillThere = (index) => !state.cities[index].dead && !state.cities[index].held;
const homeCity = () => CITIES[ours().home].n;

// Nearly every memory begins with "You", so she can say it to your face.
const isDeed = (memory) => /^You /.test(memory.text);

// The worst thing you've done lately that she hasn't forgiven.
export function whatSheMinds() {
  return (
    memoriesOf("family")
      .filter(
        (memory) => isDeed(memory) && memory.v <= MINDS && !memory.forgiven && state.turn - memory.t <= 4,
      )
      .sort((one, other) => one.v - other.v)[0] || null
  );
}

const deedOf = (memory) => memory.text.replace(/^You /, "you ").replace(/\.$/, "");
const whyOf = (memory) => say.WHY_SHE_MINDS[memory.why] || say.WHY_SHE_MINDS.any;

// A child who died so lately that she can't think of anything else. Edfu asks the same thing.
const lostChild = () =>
  tooSoonForAnother()
    ? state.kids
        .filter((child) => child.at === "dead")
        .sort((one, other) => (other.diedTurn ?? 0) - (one.diedTurn ?? 0) || other.died - one.died)[0]
    : null;

// ---- The prayer

function whomSheSuspects() {
  const room = ours();
  if (!room.suspect) {
    room.suspect = chooseSuspect();
  }
  return room.suspect;
}

// She's right a little more often than not. If she's plotting, she wants you rid of the man who might find her out.
function chooseSuspect() {
  if (plotting()) {
    return "eyes";
  }
  const others = ["priests", "army", "gov"];
  const guilty = [...others].sort((one, other) => state.fac[other].plot - state.fac[one].plot)[0];
  if (state.fac[guilty].plot > 10 && random() < 0.6) {
    return FACTION_LEADER[guilty];
  }
  return pick(["priest", "general", "governor", "eyes"]);
}

// Which prayer it is tonight. The first ones push everything else out of her mind.
export function whatShePraysFor() {
  if (plotting()) {
    return is(nature(), "guarded") ? "plotGuarded" : "plotOpen";
  }
  if (lostChild()) {
    return "child";
  }
  if (state.due) {
    return "due";
  }
  if (whatSheMinds()) {
    return "grudge";
  }
  const love = loyalty();
  const { said, promised } = ours();
  const youngest = Math.min(...state.kids.filter((child) => child.at === "home").map((child) => child.age));
  const fits = [
    ...(love >= LIKES_YOU ? ["warm"] : love >= 40 ? ["middling"] : ["cold"]),
    ...(stillThere(ours().home) && !promised ? ["home"] : []),
    ...(love >= 40 ? ["suspects"] : []),
    ...(love >= 50 && canHaveChild() && youngest >= 3 && youngest < 12 ? ["longing"] : []),
  ];
  const fresh = fits.filter((key) => !said.includes(key));
  return pick(fresh.length ? fresh : fits);
}

function prayer(key) {
  const child = lostChild();
  const minds = whatSheMinds();
  return say.PRAYERS[key]({
    child: child?.n,
    little: child?.age < 4,
    he: child?.f ? "she" : "he",
    him: child?.f ? "her" : "him",
    his: child?.f ? "her" : "his",
    why: minds?.why,
    city: homeCity(),
    stopped: ours().refused > 1,
    name: key === "suspects" ? nameOfPost(whomSheSuspects()) : "",
  });
}

// She prays when something weighs on her, and on some other evenings. The first time in a reign she always does.
export function isPraying() {
  if (!ours().said.length) {
    return true;
  }
  return random() < (lostChild() || state.due || whatSheMinds() ? 0.6 : 0.3);
}

// Outside her door. `greeting` is how she looks and what she says when you
// come in, and `family` what you can say about the children.
export function atHerDoor(greeting, family, { again } = {}) {
  // On a second evening in the same season, you talk and go home.
  const night = { close: 0, subjects: 0, used: [], family, askedToStay: again ? 1 : 0 };
  const goIn = (scene) => ({ who: "queen", room: "room", ...scene, opts: subjects(night) });
  if (!isPraying()) {
    return goIn(greeting);
  }
  const key = whatShePraysFor();
  const { said } = ours();
  if (!said.includes(key)) {
    said.push(key);
  }
  const words = prayer(key);
  const knock = {
    t: "Knock, and go in.",
    f: () => goIn(greeting),
  };
  const goAway = {
    t: "Leave her to it. Have some figs sent up in the morning.",
    f: () => {
      shiftLoyalty("family", 2);
      return null;
    },
  };
  return {
    who: "queen",
    room: "door",
    unseen: true,
    letter: 1,
    mood: "calm",
    text: words.first,
    opts: [
      {
        t: "Listen a little longer.",
        f: () => {
          night.close++;
          if (key !== "plotGuarded" && random() < 0.3) {
            return caught(goIn);
          }
          return {
            unseen: true,
            letter: 1,
            mood: "calm",
            text: words.more,
            opts: [knock, goAway],
          };
        },
      },
      knock,
      goAway,
    ],
  };
}

function caught(goIn) {
  const how = manner();
  shiftLoyalty("family", how === "cold" ? -3 : 0);
  return {
    who: "queen",
    room: "room",
    mood: { warm: "pleased", polite: "calm", cold: "angry" }[how],
    text: say.CAUGHT[how],
    opts: [
      {
        t: say.WHAT_IT_COST.t,
        f: () => goIn({ mood: how === "cold" ? "hurt" : "calm", text: say.WHAT_IT_COST.text }),
      },
    ],
  };
}

// ---- In the room

function subjects(night) {
  const room = ours();
  const asksAboutHome = !room.promised && !room.wall && room.refused < 2 && stillThere(room.home);
  // The name of each subject, what you say, and what she answers.
  const all = [
    ["rule", "What do you make of the way I’ve been ruling?", ruling],
    ["dream", "Have you been sleeping well?", herDream],
    ["mine", "I had a dream last night.", yourDream],
    ...(asksAboutHome ? [["home", `What do you hear from ${homeCity()}?`, home]] : []),
    ["warning", "Is there anybody I should be careful of?", warning],
  ];
  const left =
    night.subjects < SUBJECTS_IN_AN_EVENING ? all.filter(([name]) => !night.used.includes(name)) : [];
  return [
    ...left.map(([name, t, begin]) => ({
      t,
      f: () => {
        night.subjects++;
        night.used.push(name);
        return begin(night);
      },
    })),
    ...(left.length && night.family.some((option) => !option.ok || option.ok())
      ? [aboutTheFamily(night)]
      : []),
    ...(state.king.age >= GROWN_UP && !night.askedToStay
      ? [{ t: say.STAY.ask, f: () => askToStay(night) }]
      : []),
    ...(night.read ? [] : eveningScroll((mood, text, L) => readToHer(night, mood, text, L))),
    enough("Sleep well."),
  ];
}

function readToHer(night, mood, text, L) {
  night.read = 1;
  night.subjects++;
  return { ...she(night, mood, text, { L, close: L ? 1 : 0 }), room: "room" };
}

const aboutTheFamily = (night) => ({
  t: "Let’s talk about the family.",
  f: () => ({
    mood: MOODS[manner()],
    text: "Yes, let’s. I’ve been saving some of it up. Where do you want to begin?",
    opts: [...night.family, { t: "Something else first.", f: () => goesOn(night) }],
  }),
});

function goesOn(night) {
  const how = manner();
  const late = night.subjects >= SUBJECTS_IN_AN_EVENING;
  return {
    who: "queen",
    mood: MOODS[how],
    text: late ? say.LATE[how] : pick(say.GOES_ON[how]),
    opts: subjects(night),
  };
}

// Something she says, after which the evening goes on.
function she(night, mood, text, { opts = [], close = 0, L = 0 } = {}) {
  night.close += close;
  if (L) {
    shiftLoyalty("family", L);
  }
  return { who: "queen", mood, text, opts: opts.length ? opts : subjects(night) };
}

// ---- How you rule

function ruling(night) {
  const minds = whatSheMinds();
  if (minds) {
    return is(nature(), "guarded") || plotting()
      ? keepsItIn(night, minds)
      : saysIt(night, minds, say.RULING.open);
  }
  if (state.grain < 16) {
    return she(night, "afraid", say.RULING.hungry, { close: 1 });
  }
  const good = memoriesOf("family")
    .filter((memory) => isDeed(memory) && memory.v >= 3 && state.turn - memory.t <= 4)
    .sort((one, other) => other.v - one.v)[0];
  return she(night, "pleased", good ? filled(say.RULING.praise, { deed: deedOf(good) }) : say.RULING.well, {
    close: 1,
  });
}

function keepsItIn(night, minds) {
  return she(night, "calm", say.RULING.hidden, {
    opts: [
      {
        t: "That isn’t what I asked you.",
        f: () =>
          plotting() || night.close + (loyalty() >= 50 ? 1 : 0) < 1
            ? she(night, "calm", say.RULING.stillHidden)
            : saysIt(night, minds, say.RULING.hiddenMore),
      },
      { t: "I’m glad to hear it.", f: () => goesOn(night) },
    ],
  });
}

// Which answer she can accept depends on who she is. A promise is always worth something, until you break it.
function accepts(kind) {
  if (kind === "sorry") {
    return !is(nature(), "harsh", true);
  }
  if (kind === "reason") {
    return is(nature(), "harsh");
  }
  return is(nature(), "devout");
}

function saysIt(night, minds, words) {
  const answer = (kind) => ({
    t: say.ANSWERS[kind].t,
    f: () => {
      if (!accepts(kind)) {
        return she(night, "hurt", say.ANSWERS[kind].bad, { L: -1 });
      }
      forgive(minds);
      return she(night, "calm", say.ANSWERS[kind].good, { L: 5, close: 2 });
    },
  });
  return she(night, "hurt", filled(words, { deed: deedOf(minds), why: whyOf(minds) }), {
    opts: [
      answer("sorry"),
      answer("reason"),
      answer("gods"),
      {
        t: say.ANSWERS.promise.t,
        f: () => {
          forgive(minds);
          ours().word = state.turn;
          comeBackLater("her-promise", 3, { from: state.turn }, { sure: true });
          return she(night, "calm", say.ANSWERS.promise.text, { L: 2, close: 1 });
        },
      },
      {
        t: say.ANSWERS.mine.t,
        f: () => she(night, "hurt", say.ANSWERS.mine.text, { L: -5, close: -2 }),
      },
    ],
  });
}

function forgive(memory) {
  memory.forgiven = 1;
  memory.v /= 2;
}

// ---- Dreams

function herDream(night) {
  const room = ours();
  room.dreams = room.dreams || [];
  const left = say.HER_DREAMS.filter((dream) => !room.dreams.includes(dream.key));
  if (!left.length) {
    return she(
      night,
      "calm",
      "Like a stone, for once. I didn’t dream about anything, and I was quite sorry. I’d got used to having something to tell you.",
    );
  }
  const dream = pick(left);
  room.dreams.push(dream.key);
  return she(night, dream.key === "fire" ? "afraid" : "calm", dream.text, {
    opts: dream.opts.map((option) => ({
      t: option.t,
      f: () =>
        she(night, option.L < 0 ? "hurt" : "pleased", option.text, { L: option.L, close: option.warm }),
    })),
  });
}

function yourDream(night) {
  return she(
    night,
    "calm",
    "Did you? Tell me, and tell me all of it, because you always leave out the part that matters. What did you see?",
    {
      opts: say.YOUR_DREAMS.map((dream) => ({
        t: dream.t,
        f: () =>
          she(night, "calm", dream.text, {
            opts: dream.after.map((option) => ({
              t: option.t,
              f: () => she(night, "pleased", option.text, { L: option.L, close: option.warm }),
            })),
          }),
      })),
    },
  );
}

// ---- Her family

function home(night) {
  const room = ours();
  return she(night, "calm", filled(say.HOME.ask, { city: homeCity() }), {
    opts: [
      {
        t: filled(say.HOME.go, { city: homeCity() }),
        f: () => {
          room.promised = 1;
          comeBackLater("her-home", 11, { city: room.home, from: state.turn }, { sure: true });
          return she(night, "pleased", say.HOME.goText, { L: 5, close: 2 });
        },
      },
      {
        t: say.HOME.wall,
        sub: say.HOME.wallSub,
        ok: () => state.stone >= 2,
        f: () => {
          state.stone -= 2;
          room.wall = 1;
          shiftBond(room.home, 5);
          return she(night, "pleased", say.HOME.wallText, { L: 3, close: 1 });
        },
      },
      {
        t: say.HOME.no,
        f: () => {
          room.refused++;
          return she(night, "hurt", room.refused > 1 ? say.HOME.stops : say.HOME.noText, { L: -2 });
        },
      },
    ],
  });
}

// ---- Who she thinks is dangerous

function warning(night) {
  const who = whomSheSuspects();
  const words = say.WARNING[who];
  const faction = Object.keys(FACTION_LEADER).find((key) => FACTION_LEADER[key] === who);
  const answers = [
    ...(faction
      ? [
          {
            t: say.WARNING.watch,
            unlike: "very open",
            f: () => {
              queueScene({ who: "eyes", mood: "calm", text: followPerson(faction), standing: spyFindings() });
              return she(night, "afraid", say.WARNING.watchText, { L: 1, close: 1 });
            },
          },
        ]
      : []),
    { t: say.WARNING.trust, f: () => she(night, "calm", say.WARNING.trustText) },
    { t: say.WARNING.thanks, f: () => she(night, "calm", say.WARNING.thanksText, { L: 1, close: 1 }) },
  ];
  return she(night, "afraid", filled(words.text, { name: nameOfPost(who) }), {
    opts: [{ t: say.WARNING.ask, f: () => she(night, "afraid", words.why, { opts: answers }) }, ...answers],
  });
}

// ---- Staying the night. She decides, and it takes more than one kind word.

const canHaveChild = () =>
  !cannotHaveChild() &&
  !state.due &&
  state.king.age >= GROWN_UP &&
  state.king.age < TOO_OLD &&
  state.kids.filter((child) => child.at !== "dead").length < MOST_CHILDREN;

export function whyNotTonight(night) {
  if (lostChild() || state.grief > 0) {
    return "grief";
  }
  if (state.due) {
    return "due";
  }
  if (plotting() && is(nature(), "guarded")) {
    return null; // somebody who is lying to you doesn't make a point of it
  }
  if (whatSheMinds()) {
    return "grudge";
  }
  if (plotting() || loyalty() < LIKES_YOU) {
    return "cold";
  }
  return night.subjects < 1 || night.close < 3 ? "quick" : null;
}

function askToStay(night) {
  const no = whyNotTonight(night);
  if (no === "quick" || no === "grudge") {
    night.askedToStay = no === "grudge" ? 0 : night.subjects >= SUBJECTS_IN_AN_EVENING;
    return she(night, no === "grudge" ? "hurt" : "calm", say.NOT_TONIGHT[no]);
  }
  night.askedToStay = 1;
  if (no) {
    return she(night, no === "cold" ? "hurt" : "calm", say.NOT_TONIGHT[no], {
      opts:
        no === "cold"
          ? [enough(say.NOT_TONIGHT.go)]
          : [
              {
                t: say.NOT_TONIGHT.stay,
                f: () => {
                  shiftLoyalty("family", 6);
                  return null;
                },
              },
              enough(say.NOT_TONIGHT.go),
            ],
    });
  }
  return she(night, "pleased", say.STAY.yes, {
    opts: say.STAY.lines.map((line) => ({
      t: line.t,
      f: () => (line.wrong ? she(night, "hurt", line.text, { L: -2, close: -3 }) : lampGoesOut(line.text)),
    })),
  });
}

function lampGoesOut(text) {
  return {
    who: "queen",
    mood: "pleased",
    text,
    opts: [
      {
        t: say.STAY.light,
        f: () => {
          shiftLoyalty("family", 7);
          mayHaveChild();
          return {
            who: "queen",
            room: "dark",
            unseen: true,
            mood: "pleased",
            text: say.STAY.dark,
            opts: [enough(say.STAY.goodnight)],
          };
        },
      },
    ],
  };
}

// About one time in four, a little more if she loves you, and less when you're older.
export function chanceOfChild() {
  if (!canHaveChild()) {
    return 0;
  }
  return clamp(0.22 + (loyalty() >= LOVES_YOU ? 0.08 : 0) - (state.king.age > 46 ? 0.12 : 0), 0, 1);
}

function mayHaveChild() {
  if (random() < chanceOfChild()) {
    state.due = state.turn + 3;
    comeBackLater("her-news", [2, 3], {}, { sure: true });
  }
}

// ---- What you hear of months later

const scene = (who, mood, text, opts, more) => ({ who, mood, text, opts, ...more });
const inHerRoom = { room: "room" };

onLater({
  "her-promise": ({ from }) => {
    const again = memoriesOf("family")
      .filter((memory) => isDeed(memory) && memory.t >= from && memory.v <= MINDS && !memory.forgiven)
      .sort((one, other) => one.v - other.v)[0];
    if (again) {
      return scene(
        "queen",
        "hurt",
        filled(say.PROMISE.broken, { deed: deedOf(again) }),
        [
          ask(say.PROMISE.again, say.PROMISE.againText, {
            does: () => (forgive(again), shiftLoyalty("family", 2)),
          }),
          ask(say.PROMISE.forgets, say.PROMISE.forgetsText, {
            mood: "hurt",
            does: () => shiftLoyalty("family", -7),
          }),
        ],
        inHerRoom,
      );
    }
    return scene(
      "queen",
      "pleased",
      say.PROMISE.kept,
      [
        ask(say.PROMISE.thanks, say.PROMISE.thanksText, {
          mood: "pleased",
          does: () => shiftLoyalty("family", 8),
        }),
        ask(say.PROMISE.forgets, say.PROMISE.forgetsText, { does: () => shiftLoyalty("family", 3) }),
      ],
      inHerRoom,
    );
  },

  "her-home": ({ city, from }) => {
    if (!stillThere(city)) {
      return null;
    }
    const words = { city: CITIES[city].n };
    const prayedThere = CITIES[city].id === "edf" && state.king.edfu?.turn >= from;
    if (prayedThere || (state.cities[city].seen ?? -1) >= from) {
      return scene(
        "queen",
        "pleased",
        filled(say.HOME.went, words),
        [
          ask(say.HOME.post, say.HOME.postText, {
            mood: "pleased",
            does: () => {
              shiftLoyalty("family", 8);
              shiftLoyalty("gov", -4);
              shiftBond(city, 6);
            },
          }),
          ask(say.HOME.noPost, say.HOME.noPostText, { does: () => shiftLoyalty("family", 4) }),
        ],
        inHerRoom,
      );
    }
    ours().promised = 0;
    ours().refused++;
    return scene(
      "queen",
      "hurt",
      filled(say.HOME.forgot, words),
      [
        ask(say.HOME.sorry, say.HOME.sorryText, { mood: "hurt", does: () => shiftLoyalty("family", -4) }),
        ask(say.HOME.busy, say.HOME.busyText, { mood: "hurt", does: () => shiftLoyalty("family", -9) }),
      ],
      inHerRoom,
    );
  },

  "her-news": () => {
    if (!state.due) {
      return null;
    }
    ours().guess = pick(["boy", "girl"]);
    comeBackLater("grain-test", 1, {}, { sure: true });
    const which = ask(say.NEWS.which, say.NEWS.whichText);
    return scene(
      "queen",
      "pleased",
      say.NEWS.text,
      [
        ask(say.NEWS.joy, say.NEWS.joyText, {
          mood: "pleased",
          does: () => shiftLoyalty("family", 5),
          opts: [which, enough("I’ll tell the vizier.")],
        }),
        ask(say.NEWS.afraid, say.NEWS.afraidText, {
          does: () => shiftLoyalty("family", 5),
          opts: [which, enough("Then we’ll be afraid together.")],
        }),
        which,
      ],
      inHerRoom,
    );
  },

  "grain-test": () => {
    const { guess } = ours();
    if (!state.due || !guess) {
      return null;
    }
    comeBackLater("grain-wrong", 10, { guess, kids: state.kids.length }, { sure: true });
    const why = ask(say.GRAIN.why, say.GRAIN.whyText, { opts: [enough(say.GRAIN.thanks)] });
    return scene("doctor", "pleased", filled(say.GRAIN.text, { sign: say.GRAIN[guess] }), [
      ask(say.GRAIN.sure, say.GRAIN.sureText, { opts: [why, enough(say.GRAIN.thanks)] }),
      why,
      enough(say.GRAIN.thanks),
    ]);
  },

  "grain-wrong": ({ guess, kids }) => {
    const baby = state.kids[kids];
    if (!baby || baby.at !== "home" || !!baby.f === (guess === "girl")) {
      return null;
    }
    return scene("doctor", "calm", filled(say.GRAIN.wrong, { said: "a " + guess }), [
      ask(say.GRAIN.wrongAnswer, say.GRAIN.wrongText, { mood: "pleased" }),
    ]);
  },
});
