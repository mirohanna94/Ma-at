// Everybody who comes to the pharaoh about horses, and the keeper of the horses, who can be sent for through the commander.
import { capital } from "../army/words.js";
import { cheerEveryone } from "../rules/moods.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { stranger } from "../matters/tools.js";
import {
  addHorses,
  ENOUGH_RIDERS,
  grainForHorses,
  grownUp,
  haveHorses,
  horsesPassSeason,
  loseHorses,
  ridersReady,
  stable,
  stableStore,
} from "./horses.js";
import { DUTIES, HUNGER, KEEPER, LATER, NOTES, OFFER, READY, STABLE, YOUNG } from "./text.js";

const WHO = "stable"; // the keeper's id
const OFFERED_FROM = 7; // seasons into the game
const PRICE = 10; // grain
const WORDS = "no,one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve".split(",");
export const inWords = (number) => WORDS[number] ?? (number < 18 ? "about fifteen" : "more than twenty");

export function stablePerson() {
  const store = stableStore();
  store.keeper ??= stranger(KEEPER, { f: random() < 0.5 ? 1 : 0 });
  return store.keeper;
}

function fill(text, more = {}) {
  const { herd, young } = stable();
  const facts = {
    herd: inWords(herd),
    young: inWords(young),
    riders: inWords(ridersReady()),
    keeper: stablePerson().n,
    ...more,
  };
  return text.replace(/\{(\w+)\}/g, (_, name) => facts[name]);
}

const says = (text, mood = "calm", opts, more) => ({
  who: WHO,
  mood,
  text: fill(text, more),
  ...(opts ? { opts } : {}),
});

const choice = ({ t, sub, text, unlike }, does, { mood, ok, more, cost } = {}) => ({
  t: fill(t, more),
  unlike,
  ...((cost ?? sub) ? { sub: cost ?? sub } : {}),
  ...(ok ? { ok } : {}),
  f: () => {
    const answer = says(text, mood, null, more); // before it changes how many there are
    does();
    return answer;
  },
});

// ---- The first four ----

const offerComes = () => {
  const { asked, herd } = stable();
  return !asked && !herd && state.turn >= OFFERED_FROM && state.grain > 45 && random() < 0.3;
};

export function horsesOffered() {
  stableStore().asked = 1;
  const decide = [
    choice(
      OFFER.buy,
      () => {
        state.grain -= PRICE;
        addHorses(4);
        note(OFFER.buy.note, "good");
      },
      {
        mood: "pleased",
        cost: `Costs ${PRICE} grain, and they eat more every season`,
        ok: () => state.grain >= PRICE,
      },
    ),
    choice(OFFER.no, () => {}, { mood: "hurt" }),
  ];
  const questions = [OFFER.how, OFFER.use];
  const ask = (left) => [
    ...left.map((question) => ({
      t: question.t,
      f: () => says(question.text, "calm", ask(left.filter((other) => other !== question))),
    })),
    ...decide,
  ];
  return says(OFFER.come, "calm", ask(questions));
}

// ---- What the riders do ----

const giveDuty = (duty) => () => {
  stableStore().duty = duty;
  note(DUTIES[duty].note, "good");
};
const duties = () =>
  Object.keys(DUTIES)
    .filter((duty) => duty !== stable().duty)
    .map((duty) => choice(DUTIES[duty], giveDuty(duty), { mood: "pleased" }));

export const ridersAreReady = () => says(READY.come, "pleased", duties());

// ---- The young ones ----

const childWhoCould = () =>
  state.kids.find((child) => child.at !== "dead" && child.age >= 7 && child.age < 16);

export function youngOnes() {
  const slowly = () => {
    stableStore().slow = state.turn + 1;
    note(fill(YOUNG.slow.note), "good");
    comeBackLater("horses-slow", [4, 7]);
  };
  const child = childWhoCould();
  const more = child && {
    child: child.n,
    childHe: child.f ? "She" : "He",
    childHim: child.f ? "her" : "him",
  };
  return says(YOUNG.come, "calm", [
    choice(YOUNG.slow, slowly, { mood: "pleased" }),
    choice(
      YOUNG.fast,
      () => {
        const store = stableStore();
        store.young = Math.max(0, store.young - 1);
        grownUp(store);
        note(YOUNG.fast.note, "");
        comeBackLater("horses-fast", [2, 4]);
      },
      { mood: "hurt" },
    ),
    ...(child
      ? [
          choice(
            YOUNG.child,
            () => {
              stableStore().slow = state.turn + 1;
              child.love = Math.min(100, child.love + 10);
              note(fill(YOUNG.child.note, more), "good");
              comeBackLater("horses-child", [2, 5], { id: child.id, ...more });
            },
            { mood: "pleased", more },
          ),
        ]
      : []),
  ]);
}

const horseTale = (act) => (facts) => (haveHorses() ? act(facts) : null);
onLater({
  "horses-slow": horseTale(() =>
    says(LATER.slow, "pleased", [choice(LATER.slowEnd, () => {}, { mood: "pleased" })]),
  ),
  "horses-fast": horseTale(() =>
    says(LATER.fast, "hurt", [
      choice(LATER.fastKeep, () => shiftLoyalty("army", -1), { mood: "pleased" }),
      choice(LATER.fastKill, () => loseHorses(1 / Math.max(1, stable().herd)), { mood: "hurt" }),
    ]),
  ),
  "horses-child": horseTale(({ id, ...more }) =>
    state.kids.some((child) => child.id === id && child.at !== "dead")
      ? says(LATER.child, "calm", [choice(LATER.childEnd, () => {}, { mood: "pleased", more })], more)
      : null,
  ),
});

// ---- When there isn't enough ----

export function horsesOrPeople() {
  const { feed, share, eat } = HUNGER;
  return says(HUNGER.come, "afraid", [
    choice(
      feed,
      () => {
        state.grain = Math.max(0, state.grain - grainForHorses());
        stableStore().thin = 0;
        cheerEveryone(-5);
        shiftLoyalty("army", 2);
        doDeed(feed.deed, { bread: -3, soldiers: 1 });
        note(feed.note, "bad");
      },
      { mood: "hurt" },
    ),
    choice(share, () => {
      loseHorses(0.4);
      cheerEveryone(2);
      doDeed(share.deed, { bread: 2, mercy: 1 });
      note(share.note, "bad");
    }),
    choice(
      eat,
      () => {
        cheerEveryone(3);
        shiftLoyalty("army", -4);
        doDeed(eat.deed, { bread: 3, soldiers: -1 });
        note(fill(eat.note), "bad");
        Object.assign(stableStore(), { herd: 0, young: 0, riders: 0, duty: null, slow: 0, keeper: null });
      },
      { mood: "hurt" },
    ),
  ]);
}

// ---- Every season ----

export function stablePassesSeason(hungry) {
  if (offerComes() && state.q.length < 2) {
    queueScene(horsesOffered());
    return;
  }
  const news = horsesPassSeason(hungry);
  if (news === "learned") {
    note(YOUNG.slow.done, "good");
  } else if (news === "hunger") {
    // Asked once a year. In between, those that can't be fed grow fewer.
    const store = stableStore();
    if (store.fed !== state.year) {
      store.fed = state.year;
      queueScene(horsesOrPeople());
    } else {
      loseHorses(0.25);
      note(NOTES.starved, "bad");
    }
  } else if (news && state.q.length < 3) {
    queueScene(news === "ready" ? ridersAreReady() : youngOnes());
  }
}

// ---- When the pharaoh sends for the keeper ----

function howTheyAre() {
  const { thin, young } = stable();
  const ready = ridersReady();
  const text = thin ? "hungry" : !ready ? "none" : ready < ENOUGH_RIDERS ? "learning" : "well";
  return STABLE[text] + (young ? STABLE.young : "");
}

export const stableOption = () =>
  haveHorses()
    ? [
        {
          t: STABLE.t,
          f: () =>
            says(howTheyAre(), stable().thin ? "hurt" : "calm", [
              ...(ridersReady() >= ENOUGH_RIDERS
                ? [{ t: STABLE.duty.t, f: () => says(READY.change, "calm", duties()) }]
                : []),
              { t: STABLE.fine.t, f: () => null },
            ]),
        },
      ]
    : [];

export function horsesTaken(number) {
  if (number) {
    note(NOTES.taken.replace("{Some}", capital(inWords(number))), "good");
  }
}
export const horsesBought = (number) => note(NOTES.bought.replace("{some}", inWords(number)), "good");
