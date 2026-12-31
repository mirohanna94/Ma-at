// Scenes about papyrus: the scribe warns that it's running out, tells you when it has, and finds out what went missing while
// nobody was writing it down. Somebody took it, and what people answer depends on who it was.
import { note } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { sendCrew } from "../rules/orders.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { GONE, LATER, LOW, RECOUNT } from "../text/papyrus.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text, opts) => ({ who, mood, text, ...(opts ? { opts } : {}) });
const scribe = (mood, text) => says("scribe", mood, text);

// ---- Running out ----

function whatToDo({ crew, buy, price }) {
  const makers = crew();
  return [
    ...(makers
      ? [
          {
            t: LOW.send,
            sub: "They eat 2 grain a season, and stay at it until you take them out",
            f: () => {
              sendCrew(makers, "scrolls");
              return scribe("pleased", LOW.sent);
            },
          },
        ]
      : []),
    {
      t: LOW.buy,
      sub: `Costs ${price} gold`,
      ok: () => state.gold >= price,
      f: () => {
        buy();
        return scribe("calm", LOW.bought);
      },
    },
    { t: LOW.later, f: () => scribe("calm", LOW.laterAnswer) },
    { t: LOW.pots, f: () => scribe("hurt", LOW.potsAnswer) },
  ];
}

export function papyrusIsLow(ways, left) {
  const before = state.papyrus.asked;
  state.papyrus.asked = 1;
  return {
    who: "scribe",
    mood: "hurt",
    text: fill(before ? LOW.openAgain : LOW.open, { when: LOW.when[Math.min(2, Math.floor(left))] }),
    asks: [LOW.use, LOW.who],
    opts: whatToDo(ways),
  };
}

export function papyrusIsGone(ways, { coming }) {
  return {
    who: "scribe",
    mood: "hurt",
    text: GONE.open + (coming ? GONE.coming : ""),
    asks: [GONE.far, GONE.taken],
    opts: coming
      ? [{ t: "Then we’ll wait for it.", f: () => null }, whatToDo(ways).find(({ t }) => t === LOW.buy)]
      : whatToDo(ways),
  };
}

// ---- Counting again ----

const inWords = ({ grain, gold }) =>
  [grain && `${grain} grain`, gold && `${gold} gold`].filter(Boolean).join(" and ");

// `truth` is who took it: the keeper of the stores, the captain who brings the grain, or a great many people.
export function countedAgain({ grain, gold, truth = whoTookIt() }) {
  const keeper = newGuest(RECOUNT.keeper, { f: 0 });
  const captain = newGuest(RECOUNT.captain, { f: 0 });
  const facts = {
    truth,
    grain,
    gold,
    keeper: guestPerson(keeper).n,
    captain: guestPerson(captain).n,
  };
  const guests = { keeper, captain };
  const words = (text) => fill(text, { ...facts, lost: inWords(facts) });
  const ask = (question) => ({ t: question.t, mood: "calm", text: words(question[truth]) });
  return {
    who: "scribe",
    mood: "hurt",
    text: words(RECOUNT.open),
    asks: [ask(RECOUNT.key), ask(RECOUNT.boat), ask(RECOUNT.kitchen)],
    opts: [
      { t: words(RECOUNT.blameKeeper), f: () => sentFor("keeper", facts, guests) },
      { t: words(RECOUNT.blameCaptain), f: () => sentFor("captain", facts, guests) },
      { t: RECOUNT.blameNobody, f: () => blameNobody(facts) },
    ],
  };
}

function whoTookIt() {
  const roll = random();
  return roll < 0.4 ? "keeper" : roll < 0.75 ? "captain" : "many";
}

function sentFor(role, facts, guests) {
  const who = guests[role];
  const blamed = { ...facts, blamed: facts[role], role, guest: who };
  if (facts.truth !== role) {
    return says(who, "afraid", RECOUNT.innocent[role], [
      {
        t: RECOUNT.sure,
        f: () => {
          doDeed("You took a man’s post from him for a theft at the stores", { justice: 1 });
          comeBackLater("papyrus-wrong-man", 3, blamed);
          return says(who, "hurt", RECOUNT.sureAnswer);
        },
      },
      {
        t: RECOUNT.sorry,
        f: () => {
          comeBackLater(facts.truth === "many" ? "papyrus-baskets" : "papyrus-goes-on", 2, facts);
          return says(who, "calm", RECOUNT.sorryAnswer);
        },
      },
    ]);
  }
  const punish = [
    {
      t: RECOUNT.back,
      unlike: "very harsh",
      sub: "Brings back about half of it",
      f: () => {
        state.grain += Math.round(facts.grain / 2);
        state.gold += Math.floor(facts.gold / 2);
        doDeed("You made a thief give back what he had left, and let him go home", { mercy: 2, justice: 1 });
        comeBackLater("papyrus-thief-at-home", 3, blamed);
        return says(who, "hurt", RECOUNT.backAnswer);
      },
    },
    {
      t: RECOUNT.mine,
      f: () => {
        doDeed("You sent the man who robbed your stores into the desert", { justice: 2, mercy: -1 });
        comeBackLater("papyrus-thief-in-the-desert", [3, 5], blamed);
        return says(who, "afraid", RECOUNT.mineAnswer);
      },
    },
  ];
  return says(who, "afraid", RECOUNT.guilty[role], [
    { t: RECOUNT.whyNow.t, f: () => says(who, "hurt", RECOUNT.whyNow[role], punish) },
    ...punish,
  ]);
}

function blameNobody(facts) {
  if (facts.truth === "many") {
    doDeed("You didn’t punish the people who took grain from your stores", { mercy: 2, bread: 1 });
    cheerEveryone(3);
    comeBackLater("papyrus-baskets", [2, 3], facts);
    return scribe("pleased", RECOUNT.nobodyTrue);
  }
  comeBackLater("papyrus-goes-on", 2, facts);
  return scribe("calm", RECOUNT.nobodyFalse);
}

// ---- What comes of it months later ----

const truthOf = (facts) =>
  fill(LATER[{ keeper: "truthKeeper", captain: "truthCaptain", many: "truthMany" }[facts.truth]], facts);

onLater({
  "papyrus-baskets": () => {
    const grain = 2;
    return {
      who: "scribe",
      mood: "pleased",
      text: fill(LATER.basket, { grain }),
      asks: [LATER.basketAsk],
      opts: [
        {
          t: LATER.keepIt,
          sub: `Brings ${grain} grain`,
          f: () => {
            state.grain += grain;
            return scribe("pleased", LATER.keptIt);
          },
        },
        {
          t: LATER.giveIt,
          unlike: "very grasping",
          f: () => {
            doDeed("You left the returned grain out for the hungry", { bread: 2, mercy: 1 });
            return scribe("pleased", LATER.gaveIt);
          },
        },
      ],
    };
  },
  "papyrus-goes-on": (facts) => {
    const grain = Math.min(2, state.grain);
    state.grain -= grain;
    return {
      who: "scribe",
      mood: "hurt",
      text: fill(LATER.escaped, { ...facts, truth: truthOf(facts), grain }),
      opts: [
        {
          t: LATER.punishNow,
          sub: "Brings back some of it",
          f: () => {
            state.grain += Math.round((facts.grain + grain) / 3);
            doDeed("You took the post of the man who robbed your stores", { justice: 2 });
            return scribe("calm", LATER.punished);
          },
        },
        {
          t: LATER.letGo,
          unlike: "very harsh",
          f: () => {
            doDeed("You forgave a man who had robbed your stores twice", { mercy: 2, justice: -1 });
            return scribe("calm", LATER.wentFree);
          },
        },
      ],
    };
  },
  "papyrus-wrong-man": (facts) => ({
    who: "scribe",
    mood: "hurt",
    text: fill(LATER.wrong, { ...facts, truth: truthOf(facts) }),
    asks: [{ t: fill(LATER.hisWords.t, facts), mood: "hurt", text: LATER.hisWords.text }],
    opts: [
      {
        t: LATER.restore,
        unlike: "very guarded",
        f: () => {
          doDeed("You said in front of everybody that you had blamed the wrong man", {
            justice: 2,
            truth: 2,
          });
          return scribe("pleased", LATER.restored);
        },
      },
      {
        t: LATER.pay,
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold--;
          doDeed("You paid a man you had wrongly blamed", { mercy: 1 });
          return scribe("calm", LATER.paid);
        },
      },
      {
        t: LATER.leave,
        unlike: "very open",
        f: () => {
          doDeed("You let an innocent man go on being called a thief", { justice: -3, truth: -1 });
          return scribe("hurt", LATER.left);
        },
      },
    ],
  }),
  "papyrus-thief-at-home": (facts) => ({
    who: "scribe",
    mood: "calm",
    text: fill(LATER.boats, facts),
    opts: [
      {
        t: LATER.thank,
        unlike: "very harsh",
        f: () => {
          doDeed("You gave honest work to a man who had once robbed you", { mercy: 2 });
          return scribe("pleased", LATER.thanked);
        },
      },
      { t: fill(LATER.watch, facts), f: () => scribe("calm", LATER.watched) },
    ],
  }),
  "papyrus-thief-in-the-desert": (facts) => ({
    who: "scribe",
    mood: "hurt",
    text: fill(LATER.family, facts),
    opts: [
      {
        t: LATER.bringBack,
        unlike: "very harsh",
        f: () => {
          doDeed("You brought a thief home from the desert before his time", { mercy: 2 });
          note(facts.blamed + " has come home from the desert to his wife.", "good");
          return scribe("pleased", LATER.broughtBack);
        },
      },
      {
        t: LATER.stay,
        unlike: "very gentle",
        f: () => {
          doDeed("You left a thief in the desert for as long as he owed", { justice: 1, mercy: -2 });
          return scribe("calm", LATER.stayed);
        },
      },
    ],
  }),
});
