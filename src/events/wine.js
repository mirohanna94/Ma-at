// Scenes about wine: what to write on the jars, a jar as old as one of the children, what is left from the pharaoh before, and
// the bad air in the room where new wine works. Most of them are heard of again some months later.
import { wineIsWorth } from "../guilds/benefits.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { BEST, cellar, countCellar, drink, goldFor, JARS, lotById } from "../rules/wine.js";
import {
  AIR,
  BEFORE,
  BIRTH,
  LABEL,
  LATER_AIR,
  LATER_BEFORE,
  LATER_BIRTH,
  LATER_LABEL,
  nameOfLot,
} from "../text/wine.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text) => ({ who, mood, text });
const calm = (asks, facts = {}) =>
  asks.map(({ t, text }) => ({ t: fill(t, facts), mood: "calm", text: fill(text, facts) }));
const answer = (t, who, mood, text, act, more) => ({
  t,
  ...more,
  f: () => {
    act?.();
    return says(who, mood, text);
  },
});

// The same people for as long as the game lasts: whoever has the vines, and whoever has the keys.
function sameGuest(place, role, more) {
  const guest = newGuest(role, more);
  const known = cellar()[place];
  if (known) {
    Object.assign(guestPerson(guest), known);
  } else {
    cellar()[place] = { ...guestPerson(guest) };
  }
  return guest;
}
const vintner = () => sameGuest("vintner", LABEL.vintner, { f: 0, old: 1 });
const keeper = () => sameGuest("keeper", LATER_BIRTH.cellarer, { f: 0, old: 1 });

// ---- What to write on the jars ----

const TREADERS = 2; // whose names there is room for

export function whatToWrite(id) {
  const guest = vintner();
  const lot = lotById(id);
  const treaders = Array.from({ length: TREADERS }, () => guestPerson(newGuest("", { f: 0, young: 1 })).n);
  const facts = { q: lot.q, id };
  const write = (t, text, name, act) => ({
    t,
    f: () => {
      act?.();
      comeBackLater(name, name === "wine-label-boast" ? [4, 8] : [3, 6], facts);
      return says(guest, name === "wine-label-boast" ? "hurt" : "pleased", text);
    },
  });
  return {
    who: guest,
    mood: lot.q === BEST ? "pleased" : "calm",
    text: LABEL.open[lot.q],
    asks: calm(LABEL.asks),
    opts: [
      write(LABEL.truth[lot.q], LABEL.truthAnswer[lot.q], "wine-label-true", () =>
        doDeed("You had the truth written on your wine jars", { truth: 1 }),
      ),
      ...(lot.q < BEST
        ? [
            write(LABEL.boast, LABEL.boastAnswer, "wine-label-boast", () => {
              lot.said = BEST;
              doDeed("You had “very good” written on wine that wasn’t", { truth: -1 });
            }),
          ]
        : []),
      write(LABEL.names, LABEL.namesAnswer, "wine-label-names", () => {
        lot.marked = fill(LABEL.marked, { names: [...new Set(treaders)].join(", ") });
        doDeed("You had the names of the grape treaders written on the jars", { mercy: 1, bread: 1 });
      }),
    ],
  };
}

// ---- A jar as old as one of the children ----

export function jarFromYourBirth(id, child) {
  const who = whoIs(child);
  const lot = lotById(id);
  return {
    who,
    mood: "pleased",
    text: fill(BIRTH.open, { label: nameOfLot(lot) }),
    asks: calm(BIRTH.asks),
    opts: [
      answer(BIRTH.drink, who, "pleased", BIRTH.drinkAnswer, () => addLove(child, 8)),
      answer(BIRTH.keep, who, "pleased", BIRTH.keepAnswer, () => {
        addLove(child, 5);
        comeBackLater("wine-frogs", [2, 5], { child: child.id });
      }),
      answer(BIRTH.pour, who, "calm", BIRTH.pourAnswer, () => {
        addLove(child, 5);
        doDeed("You and your child poured wine into the river to thank it", { gods: 1, kin: 1 });
      }),
    ],
  };
}

// ---- What is left from the pharaoh before ----

export function jarsFromBefore(id) {
  const guest = keeper();
  const lot = lotById(id);
  const facts = { by: lot.by, jars: Math.round(lot.left * JARS), label: nameOfLot(lot) };
  const cost = { sub: "Costs 1 wine", ok: () => !!lotById(id) };
  return {
    who: guest,
    mood: "calm",
    text: fill(BEFORE.open, facts),
    asks: calm(BEFORE.asks, facts),
    opts: [
      answer(
        BEFORE.drink,
        guest,
        "pleased",
        BEFORE.drinkAnswer,
        () => {
          drink(lotById(id));
          shiftLoyalty("family", 6);
          comeBackLater("wine-empty-chair", 1);
        },
        cost,
      ),
      answer(
        BEFORE.tomb,
        guest,
        "calm",
        BEFORE.tombAnswer,
        () => {
          drink(lotById(id));
          doDeed("You sent old wine to be poured at " + lot.by + "’s tomb", { gods: 1, kin: 1, old: 1 });
          comeBackLater("wine-at-the-tomb", [1, 3]);
        },
        cost,
      ),
      answer(BEFORE.keep, guest, "pleased", BEFORE.keepAnswer, () =>
        doDeed("You kept the best wine for whoever comes after you", { kin: 1, old: 1 }),
      ),
    ],
  };
}

// ---- The room where the new wine works ----

const LOST = 1;

const loseSome = (id, amount) => {
  countCellar();
  const lot = lotById(id);
  if (lot) {
    drink(lot, amount);
  }
};

export function airInTheVatRoom(id) {
  const guest = newGuest(AIR.treader, { f: 0, young: 1 });
  const facts = { guest, id };
  return {
    who: guest,
    mood: "hurt",
    text: AIR.open,
    asks: calm(AIR.asks),
    opts: [
      answer(
        AIR.holes,
        guest,
        "calm",
        AIR.holesAnswer,
        () => {
          loseSome(id, LOST);
          doDeed("You broke open a room that was killing the people in it", { mercy: 2 });
          comeBackLater("wine-holes", [2, 4], facts);
        },
        { sub: `Costs ${LOST} wine` },
      ),
      answer(AIR.lamp, guest, "calm", AIR.lampAnswer, () => {
        doDeed("You made it a rule that nobody goes into the vat room alone", { mercy: 1 });
        comeBackLater("wine-rope", [3, 6], facts);
      }),
      answer(AIR.work, guest, "hurt", AIR.workAnswer, () => {
        doDeed("You sent people back into the room where two had died", { mercy: -2, bread: -1 });
        comeBackLater("wine-two-more", [1, 3], facts);
      }),
    ],
  };
}

// ---- What comes of it months later ----

const MERCHANT_PAYS = 1.5; // times what a ship would give

onLater({
  "wine-label-boast": () => {
    const guest = newGuest(LATER_LABEL.priest, { f: 0 });
    return {
      who: guest,
      mood: "calm",
      text: LATER_LABEL.boast,
      opts: [
        answer(LATER_LABEL.admit, guest, "pleased", LATER_LABEL.admitted, () => {
          for (const lot of cellar().lots) {
            lot.said = Math.min(lot.said ?? lot.q, lot.q);
          }
          doDeed("You owned up to what you’d had written on your wine", { truth: 2 });
        }),
        answer(LATER_LABEL.blame, guest, "hurt", LATER_LABEL.blamed, () => {
          delete cellar().vintner;
          doDeed("You let your vintner take the blame for your own boast", { truth: -2, justice: -1 });
        }),
      ],
    };
  },
  "wine-label-true": ({ q, id }) => {
    countCellar();
    const lot = lotById(id);
    if (!lot) {
      return null;
    }
    const guest = newGuest(LATER_LABEL.merchant, { f: 0 });
    const gold = Math.max(1, Math.round(goldFor(lot) * wineIsWorth() * MERCHANT_PAYS));
    return {
      who: guest,
      mood: "pleased",
      text: LATER_LABEL.truth[q],
      opts: [
        answer(
          LATER_LABEL.sell,
          guest,
          "pleased",
          LATER_LABEL.sold,
          () => {
            loseSome(id, 1);
            bringGold(gold);
          },
          { sub: `Costs 1 wine, and brings ${gold} gold` },
        ),
        answer(LATER_LABEL.keep, guest, "pleased", LATER_LABEL.kept, () => cheerEveryone(1)),
      ],
    };
  },
  "wine-label-names": () => {
    const guest = newGuest(LATER_LABEL.mother, { f: 1, old: 1 });
    return {
      who: guest,
      mood: "calm",
      text: LATER_LABEL.names,
      opts: [
        answer(LATER_LABEL.show, guest, "pleased", LATER_LABEL.shown, () =>
          doDeed("You held the lamp for a woman who wanted to see her son’s name", { mercy: 2 }),
        ),
        answer(LATER_LABEL.give, guest, "pleased", LATER_LABEL.given, () => cheerEveryone(1)),
      ],
    };
  },
  "wine-frogs": ({ child: id }) => {
    const child = state.kids.find((one) => one.id === id && one.at !== "dead");
    if (!child) {
      return null;
    }
    const guest = keeper();
    return {
      who: guest,
      mood: "calm",
      text: LATER_BIRTH.frog,
      opts: [
        answer(LATER_BIRTH.allow, guest, "pleased", LATER_BIRTH.allowed, () => addLove(child, 4)),
        answer(LATER_BIRTH.scrub, guest, "calm", LATER_BIRTH.scrubbed, () => addLove(child, -2)),
      ],
    };
  },
  "wine-empty-chair": () => ({
    who: "queen",
    mood: "calm",
    text: LATER_BEFORE.drink,
    opts: [
      answer(LATER_BEFORE.leaveCup, "queen", "pleased", LATER_BEFORE.leftCup, () =>
        shiftLoyalty("family", 3),
      ),
      answer(LATER_BEFORE.drinkCup, "queen", "pleased", LATER_BEFORE.drankCup, () =>
        shiftLoyalty("family", 3),
      ),
    ],
  }),
  "wine-at-the-tomb": () => {
    const guest = keeper();
    return {
      who: guest,
      mood: "calm",
      text: LATER_BEFORE.tomb,
      opts: [
        answer(LATER_BEFORE.tell, guest, "pleased", LATER_BEFORE.told, () => cheerEveryone(1)),
        answer(
          LATER_BEFORE.carve,
          guest,
          "pleased",
          LATER_BEFORE.carved,
          () => {
            state.gold -= 1;
            doDeed("You had an old pharaoh’s name cut deeper", { old: 2, kin: 1 });
          },
          { sub: "Costs 1 gold", ok: () => state.gold >= 1 },
        ),
      ],
    };
  },
  "wine-holes": () => {
    const guest = vintner();
    return {
      who: guest,
      mood: "calm",
      text: LATER_AIR.holes,
      opts: [
        answer(LATER_AIR.sing, guest, "pleased", LATER_AIR.sang, () => cheerEveryone(1)),
        answer(LATER_AIR.thank, guest, "hurt", LATER_AIR.thanked, () =>
          doDeed("You made a proud man thank the one who had been right", { justice: 1, mercy: 1 }),
        ),
      ],
    };
  },
  "wine-rope": ({ guest }) => ({
    who: guest,
    mood: "calm",
    text: LATER_AIR.lamp,
    opts: [
      answer(LATER_AIR.cut, guest, "pleased", LATER_AIR.cutUp, () => cheerEveryone(1)),
      answer(LATER_AIR.use, guest, "calm", LATER_AIR.hung),
    ],
  }),
  "wine-two-more": ({ id }) => {
    const guest = newGuest(AIR.treader, { f: 0 });
    return {
      who: guest,
      mood: "hurt",
      text: LATER_AIR.work,
      opts: [
        answer(
          LATER_AIR.close,
          guest,
          "calm",
          LATER_AIR.closed,
          () => {
            state.grain -= 1;
            loseSome(id, 1);
            doDeed("You closed the vat room and fed the families of those who died there", {
              mercy: 1,
              bread: 1,
            });
          },
          { sub: "Costs 1 grain and 1 wine", ok: () => state.grain >= 1 },
        ),
        answer(LATER_AIR.send, guest, "hurt", LATER_AIR.sent, () => {
          note("Soldiers were sent into the vat room for the wine. Not all of them came out.", "bad");
          doDeed("You sent soldiers after wine into a room that kills", { mercy: -2 }, { to: { army: -5 } });
        }),
      ],
    };
  },
});
