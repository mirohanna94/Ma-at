// The headman of the river, who speaks for all the fishermen and their feluccas: how he is met, what he does when the
// feluccas need mending, and what comes of it. src/rules/feluccas.js decides whether he speaks and how.
//
//   kind     he likes the pharaoh well enough, and tells them
//   rude     so does he, but he's gruff
//   silent   he says nothing. Somebody else may notice, and then he can be asked. If not, somebody drowns
//   loves    he mends them with his own wood, and the scribe lets it slip
import { goalName } from "../rules/boats.js";
import { note } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import {
  anotherHeadman,
  attitude,
  canGive,
  canHire,
  canMend,
  canPayForMending,
  feluccas,
  FISHING,
  GIFT,
  giveGold,
  headman,
  HIRE,
  hireFishermen,
  isGruff,
  likes,
  MEND_FOR_GOLD,
  mendFeluccas,
  mendingTakes,
  payForMending,
  spareFeluccas,
} from "../rules/feluccas.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { inUnits } from "../text/amounts.js";
import { CLUE, DROWNED, MEET, MENDING, RIVER_LATER, ROLE, SLIP, TOO_MUCH } from "../text/headman.js";

const FEEDING = 1; // grain
const ROOF = { acacia: 1, linen: 0.5 };
const QUIET = 3; // seasons after one drowning has been spoken of before the next is
const OFTEN = 2; // seasons in a row that the fishermen were hired, before he holds it against you
const CHILD_SPEAKS = [5, 12];

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text, opts) => ({ who, mood, text, ...(opts ? { opts } : {}) });
const costs = (amounts) => ({
  sub: `Costs ${Object.entries(amounts)
    .map(([thing, amount]) => `${amount} ${thing}`)
    .join(" and ")}`,
  ok: () => Object.entries(amounts).every(([thing, amount]) => (state[thing] || 0) >= amount),
});
const pay = (amounts) => {
  for (const thing in amounts) {
    state[thing] = Math.round((state[thing] - amounts[thing]) * 10) / 10;
  }
};

// The same man each time, until there's another headman.
export function heComes() {
  const head = headman();
  const guest = newGuest(ROLE, { f: 0, old: 1 });
  if (head.person) {
    Object.assign(guestPerson(guest), head.person);
  } else {
    head.person = { ...guestPerson(guest) };
  }
  return guest;
}
export const way = () => (isGruff() ? "rude" : "kind");
const questions = (asks) => asks.map((ask) => ({ t: ask.t, mood: "calm", text: ask[way()] }));

// ---- The first time ----

export function meetTheHeadman() {
  const guest = heComes();
  const how = way();
  return withQuestions({
    who: guest,
    mood: "calm",
    text: fill(MEET[how], { all: feluccas().n, fishing: FISHING, spare: spareFeluccas() }),
    asks: questions(MEET.asks),
    opts: [
      {
        t: MEET.promise,
        f: () => {
          likes(8);
          feluccas().promised = 1;
          return says(guest, "pleased", MEET.promised[how]);
        },
      },
      {
        t: MEET.gold,
        ...costs({ gold: GIFT.gold }),
        ok: canGive,
        f: () => {
          giveGold();
          likes(8);
          return says(guest, "pleased", MEET.golden[how]);
        },
      },
      {
        t: MEET.order,
        f: () => {
          likes(-10);
          return says(guest, "hurt", MEET.ordered[how]);
        },
      },
    ],
  });
}

export function tooMuchToCarry() {
  const guest = heComes();
  const how = way();
  return withQuestions({
    who: guest,
    mood: "calm",
    text: TOO_MUCH[how],
    asks: questions(TOO_MUCH.asks),
    opts: [
      {
        t: TOO_MUCH.hire,
        ...costs({ gold: HIRE }),
        ok: canHire,
        f: () => {
          hireFishermen();
          return says(guest, "calm", TOO_MUCH.hired[how]);
        },
      },
      {
        t: TOO_MUCH.gold,
        ...costs({ gold: GIFT.gold }),
        ok: canGive,
        f: () => {
          giveGold();
          return says(guest, "pleased", MEET.golden[how]);
        },
      },
      { t: TOO_MUCH.wait, f: () => says(guest, "calm", TOO_MUCH.waits[how]) },
    ],
  });
}

// ---- They need mending ----

// `after(who paid)` is what is said once it's settled.
function waysToMend(guest, after) {
  const settled = (mend) => () => {
    mend();
    likes(12);
    comeBackLater("river-mended", [3, 5], {});
    return after(guest);
  };
  return [
    { t: MENDING.store, ...costs(mendingTakes()), ok: canMend, f: settled(mendFeluccas) },
    { t: MENDING.gold, ...costs({ gold: MEND_FOR_GOLD }), ok: canPayForMending, f: settled(payForMending) },
  ];
}

function answersToMending(guest, how) {
  return [
    ...waysToMend(guest, () => says(guest, "pleased", MENDING.stored[how])),
    {
      t: MENDING.wait,
      f: () => {
        likes(feluccas().promised ? -14 : -9);
        return says(guest, "hurt", MENDING.waits[how]);
      },
    },
  ];
}

export function asksToMend(how, again) {
  const guest = heComes();
  const answers = () => answersToMending(guest, how);
  const beaten = {
    t: MENDING.beaten,
    unlike: "very gentle, very open",
    f: () => {
      headman().silenced = 1;
      likes(-30);
      doDeed("You had the headman of the river beaten for how he spoke to you", { mercy: -2, truth: -2 });
      comeBackLater("river-daughter", [2, 4], {});
      return says("scribe", "hurt", MENDING.beat);
    },
  };
  const laugh = {
    t: MENDING.laugh,
    f: () => {
      likes(12);
      return says(guest, "pleased", MENDING.laughed, answers());
    },
  };
  return withQuestions({
    who: guest,
    mood: how === "rude" ? "hurt" : "calm",
    text: again ? MENDING.again[how] : MENDING[how],
    asks: questions(MENDING.asks),
    opts: [
      ...answers(),
      ...(how === "rude"
        ? [{ t: MENDING.tone, f: () => says(guest, "calm", MENDING.minded, [...answers(), beaten, laugh]) }]
        : []),
    ],
  });
}

// ---- He says nothing ----

const reason = () => (headman().silenced ? "silenced" : (feluccas().row || 0) >= OFTEN ? "hired" : "people");

export function somethingIsWrong() {
  const child = state.kids.find(
    ({ at, age }) => at === "home" && age >= CHILD_SPEAKS[0] && age <= CHILD_SPEAKS[1],
  );
  const by = child ? "child" : "scribe";
  const who = child ? "kid" + state.kids.indexOf(child) : "scribe";
  return {
    who,
    mood: "calm",
    text: CLUE[by],
    opts: [
      { t: CLUE.ask, f: askHim },
      { t: CLUE[by + "Drop"], f: () => says(who, "calm", CLUE[by + "Dropped"]) },
    ],
  };
}

function askHim() {
  const guest = heComes();
  const how = way();
  return withQuestions({
    who: guest,
    mood: "hurt",
    text: CLUE[how],
    asks: [{ t: CLUE.why, mood: "hurt", text: CLUE.because[reason()] }],
    opts: [
      ...waysToMend(guest, () => {
        delete headman().silenced;
        return says(guest, "calm", CLUE.mended[how]);
      }),
      {
        t: CLUE.leaves,
        f: () => {
          likes(-6);
          return says(guest, "hurt", CLUE.left);
        },
      },
    ],
  });
}

// ---- He mended them himself ----

export function heMendedThem() {
  const scribe = (mood, text) => says("scribe", mood, text);
  const repaid = (amounts, text) => () => {
    pay(amounts);
    likes(6);
    doDeed("You paid back a man who had mended your boats with his own roof", { justice: 2, bread: 1 });
    comeBackLater("river-roof", [2, 4], {});
    return scribe("pleased", text);
  };
  return withQuestions({
    who: "scribe",
    mood: "calm",
    text: SLIP.open,
    asks: SLIP.asks,
    opts: [
      { t: SLIP.back, ...costs(ROOF), f: repaid(ROOF, SLIP.backed) },
      { t: SLIP.gold, ...costs({ gold: 1 }), f: repaid({ gold: 1 }, SLIP.golded) },
      {
        t: SLIP.visit,
        f: () => {
          likes(4);
          cheerEveryone(2);
          return says(heComes(), "pleased", SLIP.visited[way()]);
        },
      },
      {
        t: SLIP.quiet,
        f: () => {
          likes(-4);
          return scribe("calm", SLIP.quieted);
        },
      },
    ],
  });
}

// ---- Somebody has drowned ----

// Returns whether somebody has come to say so.
export function feluccaIsMissed(queue) {
  const store = state.feluccas;
  const news = store?.news;
  if (!news || !news.dead || state.turn < (store.calm || 0) || (state.away && state.away.king)) {
    return false;
  }
  delete store.news;
  store.calm = state.turn + QUIET;
  queue(peopleDrowned(news));
  return true;
}

const COUNTS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (number) => COUNTS[number] ?? String(number);
const capital = (text) => text[0].toUpperCase() + text.slice(1);

export function peopleDrowned(news) {
  const cargo = news.thing ? inUnits(fill(DROWNED.cargo, news)) : "";
  const facts = { near: goalName(news.near), count: news.count, cargo, dead: inWords(news.dead) };
  // Whoever warned the pharaoh comes himself.
  const warned = feluccas().asked !== undefined && attitude() !== "silent";
  const guest = warned ? heComes() : "vizier";
  const how = way();
  const text = fill(
    warned ? DROWNED.told[how] : DROWNED[news.count > 1 ? "silentMany" : "silent"],
    facts,
  ).replace("There were one drowned", "One of them drowned");
  const next = (mood, reply) =>
    warned
      ? says(guest, mood, reply, answersToMending(guest, how))
      : says(guest, mood, reply, [
          { t: DROWNED.send, f: whyHeSaidNothing },
          { t: DROWNED.noHeadman, f: () => says("vizier", "hurt", DROWNED.noHeadmanSaid) },
        ]);
  likes(-8);
  return withQuestions({
    who: guest,
    mood: "hurt",
    text: capital(text),
    asks: warned ? [] : DROWNED.asks,
    opts: [
      {
        t: DROWNED.feed,
        unlike: "very grasping",
        ...costs({ grain: FEEDING }),
        f: () => {
          pay({ grain: FEEDING });
          likes(9);
          doDeed("You fed the families of the fishermen who drowned", { bread: 2, kin: 1 });
          return next("calm", warned ? DROWNED.headmanFed[how] : DROWNED.fed);
        },
      },
      {
        t: DROWNED.nothing,
        unlike: "very gentle",
        f: () => {
          likes(-10);
          doDeed("You had nothing to say about the fishermen who drowned", { mercy: -2 });
          return next("hurt", warned ? DROWNED.headmanSaid[how] : DROWNED.said);
        },
      },
    ],
  });
}

function whyHeSaidNothing() {
  const guest = heComes();
  const how = way();
  const { could } = DROWNED;
  return withQuestions({
    who: guest,
    mood: "hurt",
    text: DROWNED.confront[how],
    asks: [
      { t: CLUE.why, mood: "hurt", text: CLUE.because[reason()] },
      { t: could.t, mood: "hurt", text: could[headman().tr[0] > 1 ? "timid" : "brave"] },
    ],
    opts: [
      {
        t: DROWNED.speak,
        f: () => {
          delete headman().silenced;
          likes(25);
          doDeed("You asked a man who had kept quiet to tell you the truth from now on", {
            truth: 2,
            mercy: 1,
          });
          return says(guest, "calm", DROWNED.speaks[how], answersToMending(guest, how));
        },
      },
      {
        t: DROWNED.replace,
        f: () => {
          const { person } = headman();
          anotherHeadman();
          note("The river people have chosen another headman.");
          comeBackLater("river-old-headman", [3, 6], { person });
          return says(guest, "hurt", DROWNED.replaced);
        },
      },
      {
        t: DROWNED.punish,
        unlike: "very gentle",
        f: () => {
          anotherHeadman();
          likes(-12);
          doDeed("You sent the headman of the river to cut stone, because he let his people drown", {
            justice: 2,
            mercy: -2,
          });
          note("The river people have chosen another headman.");
          return says(guest, "hurt", DROWNED.punished);
        },
      },
    ],
  });
}

// ---- Months later ----

onLater({
  "river-mended": () => {
    const lines = RIVER_LATER.mended;
    const guest = heComes();
    return withQuestions({
      who: guest,
      mood: "pleased",
      text: lines[way()],
      asks: [{ t: lines.ask.t, mood: "calm", text: lines.ask[way()] }],
      opts: [{ t: lines.eat, f: () => says(guest, "pleased", lines.eaten) }],
    });
  },
  "river-daughter": () => {
    if (!headman().silenced) {
      return null; // he's speaking again
    }
    const lines = RIVER_LATER.daughter;
    const guest = newGuest(lines.role, { f: 1, young: true });
    return withQuestions({
      who: guest,
      mood: "hurt",
      text: lines.open,
      asks: [lines.what],
      opts: [
        {
          t: lines.sorry,
          unlike: "very harsh",
          f: () => {
            delete headman().silenced;
            likes(24);
            doDeed("You told a man that you had been wrong to have him beaten", { truth: 2, mercy: 2 });
            return says(guest, "pleased", lines.sorried);
          },
        },
        { t: lines.keep, f: () => says(guest, "hurt", lines.kept) },
      ],
    });
  },
  "river-old-headman": ({ person }) => {
    const lines = RIVER_LATER.old;
    const guest = newGuest(lines.role, { f: 0, old: 1 });
    Object.assign(guestPerson(guest), person, { r: lines.role });
    likes(12); // the new one has sworn to speak up
    return withQuestions({
      who: guest,
      mood: "calm",
      text: lines.open,
      asks: [lines.why],
      opts: [
        { t: lines.thank, f: () => says(guest, "calm", lines.thanked) },
        {
          t: lines.help,
          unlike: "very harsh",
          ...costs({ gold: 1 }),
          f: () => {
            pay({ gold: 1 });
            likes(8);
            doDeed("You gave work to a man who was sorry for what he had done", { mercy: 2 });
            return says(guest, "pleased", lines.helped);
          },
        },
      ],
    });
  },
  "river-roof": () => {
    const lines = RIVER_LATER.roof;
    const guest = heComes();
    return {
      who: guest,
      mood: "pleased",
      text: lines[way()],
      opts: [{ t: lines.smile, f: () => says(guest, "pleased", lines.smiled) }],
    };
  },
});
