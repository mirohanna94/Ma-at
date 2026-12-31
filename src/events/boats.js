// When a cargo boat sinks: the news, the divers, the families, the captain, and what comes of it months later.
//
// What really happened is decided when she sinks (src/rules/boats.js). It may have been the river, an old boat that nobody
// mended, or a captain who sailed after dark, and he may lie about the last. His men and the divers know more than he says.
import { note, shiftBond } from "../rules/chronicle.js";
import { boatsKnown, fleet, goalName, isMended } from "../rules/boats.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { receive } from "../rules/metals.js";
import { withQuestions } from "../rules/questions.js";
import { random, rollTraits } from "../rules/random.js";
import { state } from "../rules/state.js";
import { BOAT_NOTES, CAPTAIN, DIVERS, LATER, SUNK } from "../text/boats.js";
import { CITIES } from "../text/cities.js";

const HEAVY = ["gold", "copper", "stone"]; // what the river doesn't spoil
const RAISED = [0.4, 0.85];
const DIVER_DROWNS = 0.2;
const FEEDING = 2; // grain
const DIVING = 1;
const PAYS_THE_WIFE = 1; // gold
const POLES = 2; // grain

const CITY = ["home", "near"];

const has = (thing, amount) => () => state[thing] >= amount;
const costs = (thing, amount) => ({ sub: `Costs ${amount} ${thing}`, ok: has(thing, amount) });

const words = (facts) => (text) =>
  text.replace(/\{(\w+)\}/g, (whole, name) =>
    name === "to" ? goalName(facts.to) : CITY.includes(name) ? CITIES[facts[name]].n : (facts[name] ?? whole),
  );

// What else was on board, in words: "0.5 copper and 1 linen".
const list = (goods) =>
  goods
    .map(({ thing, n }) => `${n} ${thing}`)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");
function alsoLost({ also = [] }) {
  const sank = also.filter(({ thing }) => HEAVY.includes(thing));
  const spoiled = also.filter(({ thing }) => !HEAVY.includes(thing));
  return (
    (sank.length ? " " + SUNK.alsoSank.replace("{also}", list(sank)) : "") +
    (spoiled.length ? " " + SUNK.alsoSpoiled.replace("{also}", list(spoiled)) : "")
  );
}

const folkFeel = ({ home }, change) => {
  const city = state.cities[home];
  city.folk = Math.max(0, Math.min(100, city.folk + change));
};
const standing = (city) => !state.cities[city].dead && !state.cities[city].held;

// Returns whether somebody has come to say so.
export function boatIsMissed(queue) {
  const news = state.fleet?.news;
  if (!news || (state.away && state.away.king)) {
    return false;
  }
  // Then the news stops being on its way, once the view has gone to where it happened (src/ui/land-news.js).
  delete state.fleet.news;
  queue({ ...boatHasSunk(news), look: { sinks: news } });
  return true;
}

export function boatHasSunk(facts) {
  const say = words(facts);
  const heavy = HEAVY.includes(facts.thing);
  const vizier = (mood, text, opts) => ({ who: "vizier", mood, text: say(text), opts });
  folkFeel(facts, -4);

  const captainWaits = () => [
    { t: SUNK.hear, f: () => captainSpeaks(facts) },
    {
      t: SUNK.forgive,
      f: () => {
        judged(facts, "trusted");
        return vizier("calm", SUNK.forgiven);
      },
    },
  ];
  const families = () => [
    {
      t: SUNK.feed,
      unlike: "very grasping",
      ...costs("grain", FEEDING),
      f: () => {
        state.grain -= FEEDING;
        shiftBond(facts.home, 4);
        folkFeel(facts, 6);
        doDeed("You fed the families of the men who drowned with the " + facts.boat, { bread: 2, kin: 1 });
        comeBackLater("boat-families-fed", [3, 5], facts);
        return vizier("pleased", SUNK.fed, captainWaits());
      },
    },
    {
      t: SUNK.words,
      f: () => {
        folkFeel(facts, 1);
        comeBackLater("boat-families-unfed", [3, 5], facts);
        return vizier("calm", SUNK.said, captainWaits());
      },
    },
    {
      t: SUNK.nothing,
      unlike: "very gentle",
      f: () => {
        shiftBond(facts.home, -5);
        doDeed("You had nothing to say to the families of the men who drowned", { mercy: -2, bread: -1 });
        comeBackLater("boat-families-unfed", [2, 4], facts);
        return vizier("hurt", SUNK.silence, captainWaits());
      },
    },
  ];
  const [drowned, goods] = SUNK.asks;
  const waiting = facts.thing === "stone" ? { ...goods, t: SUNK.whoWaits, text: SUNK.builders } : goods;
  const asks = heavy ? [drowned, waiting] : [drowned];
  return withQuestions({
    who: "vizier",
    mood: "hurt",
    text: say(SUNK[(heavy ? "open" : "ruined") + (facts.saved ? "InTime" : "")]) + alsoLost(facts),
    asks: asks.map((ask) => ({ ...ask, t: say(ask.t), text: say(ask.text) })),
    opts: heavy
      ? [
          {
            t: say(SUNK.dive),
            ...costs("grain", DIVING),
            f: () => {
              state.grain -= DIVING;
              facts.dived = 1;
              comeBackSurely("boat-divers", 1, facts);
              return vizier("calm", SUNK.dived, families());
            },
          },
          { t: SUNK.leave, f: () => vizier("calm", SUNK.left, families()) },
        ]
      : [{ t: SUNK.onlyFamilies, f: () => vizier("calm", SUNK.onlyFamiliesSaid, families()) }],
  });
}

// ---- The captain ----

// A guarded man who sailed at night says that it was the river. An open one can't keep it to himself.
function captainSpeaks(facts) {
  const tr = rollTraits();
  const guest = newGuest(words(facts)(CAPTAIN.role), { f: 0 });
  const man = newGuest(words(facts)("One of the men from the {boat}"), { f: 0 });
  const say = words(facts);
  const lies = facts.cause === "night" && tr[4] > 1;
  facts.captain = guest;
  facts.lied = lies ? 1 : 0;
  // Being frightened says nothing about whether he's lying.
  const timid = tr[0] > 1;
  const mood = timid ? "afraid" : "hurt";
  // The other man may be too frightened to say what he saw, and says the same if he saw nothing.
  const saw = random() < (facts.cause === "night" ? 0.6 : 0.75) ? facts.cause : "unsure";
  const { men, lived, swear } = CAPTAIN.asks;
  const reply = (feeling, text) => ({ who: guest, mood: feeling, text: say(text) });
  const oath = !lies ? swear.honest : tr[2] <= 1 ? swear.liarDevout : swear.liar;
  let mended = false;

  const verdicts = () => [
    {
      t: CAPTAIN.trust,
      f: () => {
        judged(facts, "trusted");
        doDeed("You gave the captain of the " + facts.boat + " another boat", { mercy: 1 });
        return reply("pleased", CAPTAIN.trusted);
      },
    },
    {
      t: CAPTAIN.dismiss,
      f: () => {
        judged(facts, "dismissed");
        return reply("hurt", CAPTAIN.dismissed);
      },
    },
    {
      t: CAPTAIN.punish,
      unlike: "very gentle",
      f: () => {
        judged(facts, "punished");
        doDeed("You sent the captain of the " + facts.boat + " to cut stone", { mercy: -2 });
        return reply("hurt", CAPTAIN.punished);
      },
    },
  ];
  const mend = {
    t: CAPTAIN.mend,
    ...costs("grain", 1),
    ok: () => !mended && state.grain >= 1 && fleet().boats.length > 0,
    f: () => {
      mended = true;
      state.grain -= 1;
      fleet().boats.forEach(isMended);
      return { ...reply(mood, CAPTAIN.mended), opts: verdicts() };
    },
  };
  return withQuestions({
    who: guest,
    mood,
    text: say(
      (timid ? CAPTAIN.timid : CAPTAIN.brave) +
        CAPTAIN[lies ? "river" : facts.cause === "old" && facts.warned ? "warned" : facts.cause],
    ),
    asks: [
      { t: men.t, ...men[saw], who: man },
      { ...lived, text: say(lived.text) },
      { t: swear.t, mood: lies && tr[2] <= 1 ? "afraid" : "calm", text: oath },
    ].map((ask) => ({ ...ask, text: say(ask.text) })),
    opts: [...verdicts(), mend],
  });
}

function judged(facts, verdict) {
  facts.verdict = verdict;
  const guilty = facts.cause === "night";
  if (verdict === "trusted" && guilty) {
    fleet().careless = 1;
  }
  const next = {
    trusted: guilty ? "boat-captain-again" : facts.cause === "river" ? "boat-poles" : null,
    dismissed: "boat-nets",
    punished: guilty ? "boat-brother" : "boat-wife",
  }[verdict];
  if (next) {
    comeBackLater(next, verdict === "punished" ? [3, 5] : [4, 9], facts);
  }
}

// ---- Months later ----

const answers = (who, facts, choices) =>
  choices.map(([t, text, does, more]) => ({
    t,
    ...more,
    f: () => {
      does?.();
      return { who, mood: "calm", text: words(facts)(text) };
    },
  }));
const lose = (thing, amount) => (state[thing] = Math.max(0, state[thing] - amount));

function release(facts) {
  facts.verdict = "released";
}

onLater({
  "boat-divers": (facts) => {
    const say = words(facts);
    const share = RAISED[0] + random() * (RAISED[1] - RAISED[0]);
    const parts = facts.thing === "stone" ? 100 : 10; // whole blocks, or whole bars
    facts.found = Math.max(1 / parts, Math.round(facts.lost * share * parts) / parts);
    if (facts.thing === "stone") {
      state.stone = Math.round((state.stone + facts.found) * 100) / 100;
    } else {
      receive(facts.thing, facts.found, facts.to);
      for (const { thing, n, to } of facts.also || []) {
        if (HEAVY.includes(thing)) {
          receive(thing, Math.round(n * share * 10) / 10, to);
        }
      }
    }
    note(say(BOAT_NOTES.raised), "good");
    const drowned = random() < DIVER_DROWNS;
    const innocent = facts.cause !== "night";
    const vizier = (mood, text) => ({ who: "vizier", mood, text: say(text) });
    return withQuestions({
      who: "vizier",
      mood: drowned ? "hurt" : "calm",
      text: say(DIVERS.open) + (drowned ? " " + DIVERS.drowned : ""),
      opts: [
        {
          t: DIVERS.what,
          f: () => ({
            ...vizier(innocent ? "calm" : "hurt", DIVERS[facts.cause]),
            opts: [
              ...(innocent && facts.verdict === "punished"
                ? [
                    {
                      t: DIVERS.wrongly,
                      unlike: "very guarded",
                      f: () => {
                        release(facts);
                        // His wife was going to ask for him.
                        state.later.due = state.later.due.filter(
                          (item) => !(item.name === "boat-wife" && item.facts.captain === facts.captain),
                        );
                        doDeed("You let the captain go when you learned that he’d told the truth", {
                          justice: 2,
                          truth: 2,
                        });
                        return vizier("pleased", DIVERS.letGo);
                      },
                    },
                  ]
                : []),
              ...(facts.lied && facts.verdict === "trusted"
                ? [
                    {
                      t: DIVERS.lied,
                      f: () => {
                        fleet().careless = 0;
                        doDeed("You found out that a captain had lied about the men he drowned", {
                          justice: 1,
                          truth: 1,
                        });
                        return vizier("calm", DIVERS.removed);
                      },
                    },
                  ]
                : []),
              { t: DIVERS.enough, f: () => null },
            ],
          }),
        },
        { t: DIVERS.enough, f: () => null },
      ],
    });
  },

  "boat-wife": (facts) => {
    if (facts.verdict !== "punished") {
      return null;
    }
    const lines = LATER.wife;
    const who = newGuest(lines.role, { f: 1 });
    return withQuestions({
      who,
      mood: "hurt",
      text: words(facts)(lines.open),
      asks: [lines.how],
      opts: answers(who, facts, [
        [
          lines.free,
          lines.freed,
          () => doDeed("You let a captain go home from the quarry", { mercy: 2, justice: 1 }),
        ],
        [
          lines.pay,
          lines.paid,
          () => {
            lose("gold", PAYS_THE_WIFE);
            doDeed("You paid a captain for the months that you had taken from him", { justice: 3, mercy: 1 });
          },
          costs("gold", PAYS_THE_WIFE),
        ],
        [
          lines.keep,
          lines.kept,
          () => doDeed("You kept an honest captain in the quarry", { justice: -2, mercy: -2 }),
        ],
      ]),
    });
  },

  "boat-brother": (facts) => {
    const lines = LATER.brother;
    const who = newGuest(lines.role, { f: 0 });
    return {
      who,
      mood: "hurt",
      text: words(facts)(lines.open),
      opts: answers(who, facts, [
        [
          lines.free,
          lines.freed,
          () => doDeed("You let a guilty captain go once a drowned man’s brother asked", { mercy: 2 }),
        ],
        [
          lines.keep,
          lines.kept,
          () => doDeed("You remembered the men that a captain had drowned", { justice: 1 }),
        ],
      ]),
    };
  },

  "boat-captain-again": (facts) => {
    if (!boatsKnown() || !fleet().careless) {
      return null; // he has already lost his boat
    }
    const lines = LATER.again;
    const who = newGuest(lines.role, { f: 0 });
    return withQuestions({
      who,
      mood: "afraid",
      text: words(facts)(lines.open),
      asks: [lines.sure],
      opts: answers(who, facts, [
        [lines.stop, lines.stopped, () => (fleet().careless = 0)],
        [
          lines.order,
          lines.ordered,
          () => {
            fleet().careless = 0;
            doDeed("You told your captains that their lives matter more than being on time", { mercy: 2 });
          },
        ],
        [lines.leave, lines.left, () => doDeed("You let a captain go on sailing in the dark", { mercy: -2 })],
      ]),
    });
  },

  "boat-poles": (facts) => {
    const lines = LATER.poles;
    return {
      who: "governor",
      mood: "pleased",
      text: words(facts)(lines.open),
      opts: answers("governor", facts, [
        [
          lines.pay,
          lines.paid,
          () => {
            lose("grain", POLES);
            fleet().marked = 1;
            note(
              "Poles with red cloths mark the sandbanks along the river now, so fewer boats will be lost.",
              "good",
            );
          },
          costs("grain", POLES),
        ],
        [lines.thank, lines.thanked],
      ]),
    };
  },

  "boat-nets": (facts) => {
    if (!standing(facts.near)) {
      return null;
    }
    const lines = LATER.nets;
    return {
      who: "vizier",
      mood: "calm",
      text: words(facts)(lines.open),
      opts: answers("vizier", facts, [
        [lines.back, lines.came, () => doDeed("You gave a captain his boat back", { mercy: 1 })],
        [lines.leave, lines.left],
      ]),
    };
  },

  "boat-families-fed": (facts) => {
    if (!standing(facts.home)) {
      return null;
    }
    const lines = LATER.fed;
    const who = newGuest(lines.role, { f: 1 });
    return withQuestions({
      who,
      mood: "pleased",
      text: words(facts)(lines.open),
      asks: [{ t: lines.son, mood: "hurt", text: lines.boat }],
      opts: answers(who, facts, [[lines.keep, lines.kept, () => shiftBond(facts.home, 2)]]),
    });
  },

  "boat-families-unfed": (facts) => {
    if (!standing(facts.home)) {
      return null;
    }
    const lines = LATER.unfed;
    return {
      who: "vizier",
      mood: "hurt",
      text: words(facts)(lines.open),
      opts: answers("vizier", facts, [
        [
          lines.pay,
          lines.paid,
          () => {
            lose("grain", FEEDING);
            folkFeel(facts, 4);
            doDeed("You fed the families of drowned boatmen, though it was late", { bread: 1, kin: 1 });
          },
          costs("grain", FEEDING),
        ],
        [
          lines.refuse,
          lines.refused,
          () => {
            lose("gold", 1);
            folkFeel(facts, -4);
          },
          {}, // so that there is always something to answer
        ],
        [lines.nothing, lines.sailed, () => folkFeel(facts, -4)],
      ]),
    };
  },
});
