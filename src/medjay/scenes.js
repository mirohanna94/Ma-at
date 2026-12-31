// Everybody who comes to the pharaoh about the Medjay, and their chief when he's sent for. How the streets are is worked out in
// streets.js, and the school for scouts is in scouts.js.
import { ask, enough } from "../events/asking.js";
import { enemyName, fill as fillMarch, marching, ENEMIES } from "../invasion/enemies.js";
import { note, queueScene, recordDeed } from "../rules/chronicle.js";
import { FACTIONS } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { chiefIsAt, medjayPerson, newChief, pleased } from "../rules/medjay.js";
import { pleaseCity } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { standingCities } from "../rules/city-moods.js";
import { CITIES } from "../text/cities.js";
import { FACTION_NAMES } from "../text/people.js";
import * as say from "./text.js";
import { armThem, whereToStand } from "./desert-raids.js";
import * as scouts from "./scouts.js";
import { areHard, arePatient, peopleAreAfraid, streets, streetsPassSeason, thievesAbout } from "./streets.js";

const WHO = "medjay";
const RATION = 4; // grain
const REST = 5; // seasons between two people who come about the Medjay
const COMES = 0.4; // how often, in a season when somebody could
const WORTH_HEARING = 28; // a plot this far along is talked about in the street

const nature = () => state.pers.medjay;
const fill = (text, facts = {}) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => ({ chief: medjayPerson().n, ...facts })[name] ?? whole);
const has = (grain) => () => state.grain >= grain;
const spend = (grain) => (state.grain -= grain);
const more = (what, change) => (streets()[what] = Math.max(0, Math.min(95, streets()[what] + change)));

const question = ({ t, text }, says = text, mood = "calm") => ({ t: fill(t), text: fill(says), mood });

// ---- The order ----

// Somebody who doesn't agree and keeps things to himself says yes, and says it a little too smoothly.
function hisAnswer(order) {
  const words = say.ORDERS[order];
  if (order === "own") {
    return ["pleased", words.any];
  }
  const agrees = is(nature(), "harsh") === (order === "harsh");
  if (!agrees && is(nature(), "guarded")) {
    return ["calm", words.guarded];
  }
  return [agrees ? "pleased" : "hurt", words[is(nature(), "harsh") ? "harsh" : "gentle"]];
}

const TAGS = { harsh: { mercy: -2, justice: 1 }, kind: { mercy: 2 }, own: undefined };
const DID = {
  harsh: "You told the Medjay to make people afraid of them",
  kind: "You told the Medjay to be patient with people",
};

export function giveOrder(order) {
  streets().order = order;
  if (DID[order]) {
    doDeed(DID[order], TAGS[order]);
  }
}

const orderOption = (order, again) => ({
  t: say.ORDERS[order][again ? "again" : "t"],
  tags: TAGS[order],
  f: () => {
    giveOrder(order);
    const [mood, text] = hisAnswer(order);
    return { who: WHO, mood, text };
  },
});

/** The first time that he asks for an order, a year after he introduced himself. */
export function whichWasRight() {
  const { open, yours, hard, patient } = say.WHICH_WAS_RIGHT;
  streets().asked = 1;
  return withQuestions({
    who: WHO,
    mood: "calm",
    text: open,
    asks: [question(yours, lineFor(nature(), yours)), question(hard), question(patient)],
    opts: ["harsh", "kind", "own"].map((order) => orderOption(order)),
  });
}

// ---- When the pharaoh sends for him ----

function howTheStreetsAre() {
  const words = say.HOW_ARE_THE_STREETS;
  const { crime, fear } = streets();
  const [mood, text] =
    crime > 48 ? ["hurt", words.thieves] : ["calm", crime < 26 ? words.quiet : words.usual];
  const hides = is(nature(), "guarded") && is(nature(), "harsh");
  const rest = peopleAreAfraid() ? (hides ? words.hides : words.afraid) : fear < 8 ? words.loved : "";
  return { mood, text: text + rest };
}

// The plot that people in the street have noticed something of. Frightened people keep it to themselves.
const plotInTheStreet = () =>
  peopleAreAfraid()
    ? null
    : FACTIONS.filter(
        (faction) => state.fac[faction].plot > WORTH_HEARING && !state.fac[faction].exposed,
      ).sort((one, other) => state.fac[other].plot - state.fac[one].plot)[0];

function whatPeopleSay() {
  const words = say.WHAT_DO_PEOPLE_SAY;
  if (peopleAreAfraid()) {
    return { mood: "hurt", text: words.nothing };
  }
  const faction = arePatient() || random() < 0.35 ? plotInTheStreet() : null;
  if (faction) {
    state.fac[faction].exposed = 1;
    return { mood: "afraid", text: fill(words.plot, { plotters: FACTION_NAMES[faction] }) };
  }
  return { mood: "calm", text: words.little };
}

function anotherChief() {
  const { sure, because, go, stay } = say.ANOTHER_CHIEF;
  return withQuestions({
    who: WHO,
    mood: "hurt",
    text: sure,
    asks: [question(because)],
    opts: [
      {
        t: go.t,
        f: () => {
          const before = medjayPerson().n;
          // He says goodbye himself, and only then has somebody else taken his place.
          return {
            who: WHO,
            mood: "hurt",
            text: go.text,
            opts: [
              {
                t: "Go in peace.",
                f: () => {
                  newChief();
                  pleased(-10);
                  note(fill(go.note, { chief: before, next: medjayPerson().n }), "");
                  return null;
                },
              },
            ],
          };
        },
      },
      ask(stay.t, stay.text, { mood: "calm", does: () => pleased(-5) }),
    ],
  });
}

// ---- The school ----

const beginWith = (pupils) => {
  const { t, sub, text } = say.SCHOOL.pupils[pupils];
  return {
    t,
    sub,
    unlike: pupils === "thieves" ? "very harsh" : undefined,
    f: () => {
      scouts.beginSchool(pupils);
      note(say.SCHOOL_NOTES.begun, "good");
      if (pupils === "sons") {
        pleased(12);
      } else if (pupils === "desert") {
        pleased(-4);
      }
      return { who: WHO, mood: pupils === "sons" ? "pleased" : "calm", text };
    },
  };
};

function schoolOffer() {
  const { open, learn, need, whom, later } = say.SCHOOL;
  return withQuestions({
    who: WHO,
    mood: "calm",
    text: open,
    asks: [question(learn), question(need)],
    opts: [
      {
        t: "Build it.",
        sub: scouts.costText(),
        ok: scouts.canPay,
        f: () => ({
          who: WHO,
          mood: "pleased",
          text: whom,
          opts: Object.keys(say.SCHOOL.pupils).map(beginWith),
        }),
      },
      ask(later.t, later.text, { who: WHO }),
    ],
  });
}

function whatScoutsSaw() {
  const { march, grudge, quiet } = say.SCHOOL.seen;
  if (marching()) {
    return { mood: "afraid", text: fillMarch(march, { foe: enemyName() }) };
  }
  return state.grudge
    ? { mood: "calm", text: fill(grudge, { foe: ENEMIES[state.grudge.foe].n }) }
    : { mood: "calm", text: quiet };
}

function schoolOptions() {
  const { t, building, grow, seen } = say.SCHOOL;
  if (!scouts.school()) {
    return [{ t, asking: 1, f: schoolOffer }];
  }
  return [
    ...(scouts.schoolLevel() ? [{ t: seen.t, asking: 1, f: whatScoutsSaw }] : []),
    ...(scouts.beingBuilt()
      ? [{ t: "How is the school?", asking: 1, f: () => ({ mood: "calm", text: building }) }]
      : []),
    ...(scouts.mayGrow()
      ? [
          {
            t: grow.t,
            sub: scouts.costText(),
            ok: scouts.canPay,
            f: () => {
              const text = grow[scouts.schoolLevel() + 1];
              scouts.growSchool();
              return { mood: "pleased", text };
            },
          },
        ]
      : []),
  ];
}

/** A month at court with him. */
export function talkWithChief() {
  const { L: liking } = streets();
  const greeting = say.HE_COMES[liking > 62 ? "warm" : liking < 40 ? "cold" : "even"];
  const orders = () => ({
    mood: "calm",
    text: say.GIVE_ORDERS.text,
    opts: [
      ...["harsh", "kind", "own"]
        .filter((other) => other !== streets().order)
        .map((other) => orderOption(other, true)),
      { t: say.ANOTHER_CHIEF.t, f: anotherChief },
      ask(say.GIVE_ORDERS.none.t, say.GIVE_ORDERS.none.text),
    ],
  });
  const answers = () => [
    { t: say.HOW_ARE_THE_STREETS.t, asking: 1, f: () => ({ ...howTheStreetsAre(), opts: answers() }) },
    { t: say.WHAT_DO_PEOPLE_SAY.t, asking: 1, f: () => ({ ...whatPeopleSay(), opts: answers() }) },
    { t: say.GIVE_ORDERS.t, asking: 1, f: orders },
    ...whereToStand(),
    ...armThem(),
    ...schoolOptions(),
    ...(streets().L < 80
      ? [
          ask(say.FEED_THEM.t, say.FEED_THEM.text, {
            mood: "pleased",
            sub: `Costs ${RATION} grain`,
            ok: has(RATION),
            does: () => {
              spend(RATION);
              pleased(14);
              doDeed("You sent grain home with the chief of the Medjay", { bread: 1, justice: 1 });
            },
          }),
        ]
      : []),
    enough("That’s all. Go safely."),
  ];
  return {
    who: WHO,
    mood: liking > 62 ? "pleased" : liking < 40 ? "hurt" : "calm",
    text: greeting,
    opts: answers(),
  };
}

/** For the vizier: he can have him fetched from Thebes in the months when he isn't at court. */
export const sendForChief = () =>
  chiefIsAt() === "home"
    ? [
        ask(say.SEND_FOR_HIM.t, say.SEND_FOR_HIM.text, {
          sub: say.SEND_FOR_HIM.sub,
          does: () => (state.medjay.here = state.turn),
        }),
      ]
    : [];

// ---- What hard men bring ----

function theBoysHand() {
  const { who, open, did, chief, help, men, stop, quiet } = say.THE_BOYS_HAND;
  const guest = newGuest(who, { f: 1 });
  const guilty = random() < 0.5;
  const later = (how) => comeBackLater("medjay-boy", [4, 8], how === "men" ? { how } : { how, guest });
  return withQuestions({
    who: guest,
    mood: "hurt",
    text: open,
    asks: [
      question(did, did[guilty ? "yes" : "no"], "hurt"),
      question(chief, is(nature(), "gentle") ? chief.gentle : chief.any),
    ],
    opts: [
      ask(help.t, help.text, {
        sub: help.sub,
        ok: has(3),
        does: () => {
          spend(3);
          doDeed(help.deed, { mercy: 2, kin: 1 });
          later("help");
        },
      }),
      ask(men.t, men.text, {
        tags: { justice: 2, mercy: 1 },
        does: () => {
          pleased(-12);
          streets().manner -= 0.25;
          more("fear", -10);
          doDeed(men.deed, { justice: 2, mercy: 1 });
          later("men");
        },
      }),
      ...(streets().order === "harsh"
        ? [
            ask(stop.t, stop.text, {
              tags: { mercy: 2 },
              does: () => {
                streets().order = "own";
                streets().manner -= 0.4;
                more("fear", -12);
                doDeed(stop.deed, { mercy: 2, truth: 1 });
              },
            }),
          ]
        : []),
      ask(quiet.t, quiet.text, {
        mood: "hurt",
        tags: { mercy: -3 },
        does: () => {
          recordDeed("scorn");
          more("fear", 12);
          doDeed(quiet.deed, { mercy: -3 });
        },
      }),
    ],
  });
}

function nobodySaw() {
  const { open, why, promise, press, leave } = say.NOBODY_SAW;
  const city = pick(standingCities());
  const gone = Math.min(state.grain, 6);
  spend(gone);
  note(
    `Grain was carried out of the store at ${CITIES[city].n} on four nights, and nobody saw anything.`,
    "bad",
  );
  return withQuestions({
    who: "vizier",
    mood: "hurt",
    text: fill(open, { city: CITIES[city].n }),
    asks: [question(why)],
    opts: [
      ask(promise.t, promise.text, {
        mood: "pleased",
        does: () => {
          more("fear", -14);
          pleaseCity(city, 6);
          doDeed(promise.deed, { mercy: 1, truth: 1 });
        },
      }),
      ask(press.t, press.text, {
        tags: { mercy: -2 },
        does: () => {
          state.grain += Math.floor(gone / 2);
          more("fear", 12);
          pleaseCity(city, -10);
          doDeed(press.deed, { mercy: -2, justice: 1 });
        },
      }),
      ask(leave.t, leave.text, { does: () => more("crime", 3) }),
    ],
  });
}

// ---- What patient men bring ----

const THIEVES = ["Khamwese", "Pabaki", "Sennefer"];

function threeTimes() {
  const { who, open, why, hard, work, chief } = say.THREE_TIMES;
  const guest = newGuest(who, { f: 0 });
  const reason = random() < 0.6 ? "hungry" : "dice";
  return withQuestions({
    who: guest,
    mood: "angry",
    text: fill(open, { thief: pick(THIEVES) }),
    asks: [question(why, why[reason])],
    opts: [
      ask(hard.t, hard.text, {
        tags: { mercy: -1, justice: 2 },
        does: () => {
          more("crime", -8);
          doDeed(hard.deed, { mercy: -1, justice: 2 });
        },
      }),
      ask(work.t, work.text, {
        sub: work.sub,
        ok: has(2),
        tags: { mercy: 2 },
        does: () => {
          spend(2);
          doDeed(work.deed, { mercy: 2, bread: 1 });
          comeBackLater("medjay-key", [3, 7], { guest, reason });
        },
      }),
      ask(chief.t, chief.text, {
        does: () => {
          streets().manner += 0.25;
          streets().order = "own";
          doDeed(chief.deed, { justice: 1 });
        },
      }),
    ],
  });
}

function sheHeard() {
  const faction = plotInTheStreet();
  const { who, open, sure, why, safe, thank } = say.SHE_HEARD;
  state.fac[faction].exposed = 1;
  return withQuestions({
    who: newGuest(who, { f: 1 }),
    mood: "afraid",
    text: fill(open, { plotters: FACTION_NAMES[faction] }),
    asks: [question(sure, sure.text, "afraid"), question(why)],
    opts: [
      ask(safe.t, safe.text, { does: () => doDeed(safe.deed, { mercy: 1, kin: 1 }) }),
      ask(thank.t, thank.text, { mood: "afraid" }),
    ],
  });
}

// ---- Months later ----

onLater({
  "medjay-boy": ({ how, guest }) => {
    const words = say.THE_BOY_LATER;
    if (how === "help") {
      return {
        who: guest,
        mood: "pleased",
        text: words.help,
        opts: [
          {
            t: words.helpEnd,
            f: () => {
              note(words.helpNote, "good");
              return null;
            },
          },
        ],
      };
    }
    return withQuestions({
      who: WHO,
      mood: "calm",
      text: words.men,
      asks: [question(words.menAsk)],
      opts: [
        ask(words.menEnd.t, words.menEnd.text, { mood: "pleased", does: () => pleased(6) }),
        ask(words.menBack.t, words.menBack.text, { does: () => (streets().manner += 0.1) }),
      ],
    });
  },
  "medjay-key": ({ guest, reason }) => {
    const words = say.THREE_TIMES_LATER;
    if (reason === "hungry") {
      return {
        who: guest,
        mood: "pleased",
        text: words.hungry,
        opts: [
          {
            t: words.hungryEnd,
            f: () => {
              note(words.hungryNote, "good");
              more("crime", -5);
              return null;
            },
          },
        ],
      };
    }
    return {
      who: guest,
      mood: "hurt",
      text: words.dice,
      opts: [
        ask(words.diceFind.t, words.diceFind.text, { does: () => (streets().manner += 0.15) }),
        ask(words.dicePay.t, words.dicePay.text, {
          sub: words.dicePay.sub,
          ok: has(3),
          does: () => {
            spend(3);
            doDeed(words.dicePay.deed, { justice: 1, bread: 1 });
          },
        }),
      ],
    };
  },
  "medjay-pupil": () => (scouts.schoolLevel() ? aPupil() : null),
});

function aPupil() {
  const { pupils } = scouts.school();
  const words = say.PUPILS[pupils];
  const start = (young, f) => ({
    who: newGuest(words.who, { f, young, old: young ? 0 : 1 }),
    mood: pupils === "desert" ? "hurt" : "calm",
    text: fill(words.open),
    asks: [question(words.ask)],
  });
  if (pupils === "desert") {
    const { fetch, oxen } = words;
    return withQuestions({
      ...start(true, 1),
      opts: [
        ask(fetch.t, fetch.text, {
          mood: "hurt",
          tags: { justice: 2, kin: -1 },
          does: () => doDeed(fetch.deed, { justice: 2, kin: -1 }),
        }),
        ask(oxen.t, oxen.text, {
          mood: "pleased",
          tags: { mercy: 2 },
          does: () => doDeed(oxen.deed, { mercy: 2, kin: 1 }),
        }),
      ],
    });
  }
  if (pupils === "sons") {
    const { home, again } = words;
    return withQuestions({
      ...start(false, 0),
      opts: [
        ask(home.t, home.text, {
          does: () => {
            pleased(-8);
            doDeed(home.deed, { truth: 2, justice: 1 });
          },
        }),
        ask(again.t, again.text, {
          mood: "pleased",
          does: () => {
            pleased(8);
            doDeed(again.deed, { mercy: 2, kin: 1 });
          },
        }),
      ],
    });
  }
  const { show, punish } = words;
  return withQuestions({
    ...start(true, 0),
    opts: [
      ask(show.t, show.text, {
        mood: "pleased",
        does: () => {
          FACTIONS.forEach((faction) => (state.fac[faction].door = 0)); // whoever had bought a way in has to begin again
          note(show.note, "good");
        },
      }),
      ask(punish.t, punish.text, {
        mood: "hurt",
        tags: { mercy: -2 },
        does: () => doDeed(punish.deed, { mercy: -2 }),
      }),
    ],
  });
}

// ---- Every season ----

// Nobody comes twice in one reign about the same thing.
const VISITS = {
  boy: [areHard, theBoysHand],
  nobody: [() => peopleAreAfraid() && state.grain > 10, nobodySaw],
  three: [() => arePatient() && thievesAbout(), threeTimes],
  heard: [() => arePatient() && !!plotInTheStreet(), sheHeard],
};

export function policePassSeason() {
  streetsPassSeason();
  if (scouts.schoolPassesSeason() === "opened") {
    comeBackSurely("medjay-pupil", [4, 9]);
  }
  const chief = streets();
  if (!state.medjay || state.q.length > 1 || state.turn - (chief.spoke ?? -REST) < REST) {
    return;
  }
  chief.visits ??= {};
  const ready = Object.keys(VISITS).filter((name) => chief.visits[name] !== state.reign && VISITS[name][0]());
  if (ready.length && random() < COMES) {
    const name = ready.includes("heard") ? "heard" : pick(ready);
    chief.visits[name] = state.reign;
    chief.spoke = state.turn;
    queueScene(VISITS[name][1]());
  }
}
