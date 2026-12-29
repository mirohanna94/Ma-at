// Taking a child who needs somebody, when there's nobody to come after the pharaoh. In the pharaoh's own time a stable
// master and his wife did it with a contract and witnesses.
import { ask } from "../events/asking.js";
import { note, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, newRoyalChild } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { ADOPT, ADOPTED_LATER, REMEMBERS } from "../text/marriage-her.js";
import { orphans } from "./people.js";
import { changeGrudge, childOf, ours, speakerOf, words } from "./store.js";

const THEBES = 4;

// ---- Choosing one

export function chooseChild() {
  const { people, past } = ours();
  const boy = past?.boy;
  const f = (kind) => ({ child: people[kind].n, age: people[kind].age, city: CITIES[people[kind].city].n });
  const meetings = orphans().map((kind) => ({
    t: ADOPT[kind].label(f(kind)),
    sub: ADOPT[kind].sub(f(kind)),
    f: () => meet(kind),
  }));
  const his = boyWords();
  return {
    who: "vizier",
    mood: "calm",
    text: ADOPT.text(),
    opts: [
      ...meetings,
      ...(boy && ["kept", "oasis"].includes(boy.fate)
        ? [
            {
              t: ADOPT.boy.label(his),
              sub: ADOPT.boy.sub(his),
              f: () => {
                adoptTheBoy();
                return {
                  mood: "calm",
                  text: ADOPT.askBoy(his),
                  opts: [{ t: ADOPT.askBoyLast, f: () => null }],
                };
              },
            },
          ]
        : []),
      ask(ADOPT.not, ADOPT.notText),
    ],
  };
}

function meet(kind) {
  const child = ours().people[kind];
  const f = { child: child.n, city: CITIES[child.city].n };
  const says = kind === "street" ? ADOPT.streetSays : ADOPT.citySays;
  const asked = {};
  const questions = [
    ["family", ADOPT.family, "hurt", kind === "street" ? ADOPT.familyStreet : ADOPT.familyCity],
    ["want", ADOPT.want, "calm", lineFor(child, ADOPT.wantText)],
  ];
  const opts = () => [
    ...questions
      .filter(([key]) => !asked[key])
      .map(([key, t, mood, text]) => ({
        t,
        f: () => {
          asked[key] = 1;
          return { mood, text, opts: opts() };
        },
      })),
    {
      t: ADOPT.take,
      f: () => {
        takeIn(kind);
        return {
          mood: "afraid",
          text: lineFor(child, ADOPT.took),
          opts: [{ t: ADOPT.tookLast, f: () => null }],
        };
      },
    },
    { t: ADOPT.other, f: chooseChild },
  ];
  return {
    who: speakerOf(kind),
    mood: "calm",
    text: lineFor(child, says)(f),
    opts: opts(),
  };
}

// ---- Bringing them in

function addChild(person, adopted) {
  const child = newRoyalChild(null, person.age, person.f);
  Object.assign(child, { n: person.n, tr: [...person.tr], adopted, love: 46, book: [] });
  if (person.id) {
    child.id = person.id;
    child.mother = person.mother;
  }
  child.book.push({
    y: state.year,
    r: state.reign,
    t: "Taken in by the pharaoh, with a contract and two witnesses.",
  });
  state.kids.push(child);
  ["gov", "priests"].forEach((faction) => shiftLoyalty(faction, 5));
  changeGrudge(-15); // somebody who wanted a child in the house has got one
  note(child.n + " is your child now, by contract.", "good");
  return child;
}

function takeIn(kind) {
  const { people } = ours();
  const person = people[kind];
  const child = addChild(person, kind);
  if (kind === "street") {
    shiftLoyalty("gov", -8);
    cheerEveryone(6);
    pleaseCity(THEBES, 10);
    doDeed("You took in an orphan from the streets of Thebes", { mercy: 2, kin: 1 });
    comeBackLater("adopted-street", [4, 7], { id: child.id });
  } else {
    shiftBond(person.city, 18);
    state.cities.forEach((city, index) => index !== person.city && shiftBond(index, -2));
    comeBackLater("adopted-city", [4, 7], { id: child.id, city: person.city });
  }
  shiftLoyalty("family", 8);
  person.taken = 1; // still the one who is speaking, and somebody else the next time
  comeBackLater("adopted-bed", [1, 2], { id: child.id });
}

// The child of the husband whom she had killed.
export function adoptTheBoy() {
  const { past } = ours();
  const child = addChild(past.boy, "boy");
  child.toldOfFather = "none";
  past.boy = { ...past.boy, fate: "adopted" };
  shiftLoyalty("family", 6);
  cheerEveryone(8);
  doDeed("You made your dead husband’s child your own", { mercy: 3, kin: 2 });
  comeBackLater("adopted-boy", [3, 6], { id: child.id }, { sure: true });
  return child;
}

export function boyWords() {
  const { past } = ours();
  const boy = past?.boy;
  return boy
    ? words(boy, { second: past.second, where: boy.fate === "kept" ? "In the palace" : "At the oasis" })
    : {};
}

// ---- What comes of it

const here = (id) => {
  const child = childOf(id);
  return child?.at === "home" ? child : null;
};

onLater({
  "adopted-bed": ({ id }) => {
    const child = here(id);
    if (!child) {
      return null;
    }
    const f = words(child);
    const lines = ADOPTED_LATER;
    return {
      who: "queen",
      mood: "calm",
      text: lines.bed(f),
      opts: [
        ask(lines.bedSay(f), lines.bedSaid(f), { mood: "pleased", does: () => addLove(child, 9) }),
        ask(lines.bedGive(f), lines.bedGave(f), { mood: "pleased", does: () => addLove(child, 13) }),
        ask(lines.bedLeave, lines.bedLeft(f), { mood: "hurt", does: () => addLove(child, -10) }),
      ],
    };
  },

  "adopted-street": ({ id }) => {
    const child = here(id);
    if (!child) {
      return null;
    }
    const f = words(child);
    const lines = ADOPTED_LATER;
    return {
      who: newGuest("Bakes for the brewery at Thebes", { f: 1, old: 1 }),
      mood: "afraid",
      text: lines.woman(f),
      opts: [
        ask(lines.womanStay(f), lines.womanStays(f), { mood: "pleased", does: () => addLove(child, 14) }),
        ask(lines.womanGold, lines.womanPaid(f), {
          mood: "hurt",
          sub: "Costs 1 gold",
          ok: () => state.gold >= 1,
          does: () => (state.gold -= 1),
        }),
        ask(lines.womanNo(f), lines.womanGoes, { mood: "hurt", does: () => addLove(child, -8) }),
      ].filter((option) => !option.ok || option.ok()),
    };
  },

  "adopted-city": ({ id, city }) => {
    const child = here(id);
    if (!child || state.cities[city].dead || state.cities[city].held) {
      return null;
    }
    const f = words(child, { city: CITIES[city].n });
    const lines = ADOPTED_LATER;
    return {
      who: "noble" + city,
      mood: "pleased",
      text: lines.father(f),
      opts: [
        ask(lines.fatherYes, lines.fatherYesText(f), {
          mood: "pleased",
          does: () => {
            shiftBond(city, 10);
            shiftLoyalty("gov", -7);
          },
        }),
        ask(lines.fatherNo(f), lines.fatherNoText(f), {
          mood: "hurt",
          does: () => {
            shiftBond(city, -9);
            shiftLoyalty("gov", 3);
          },
        }),
        ask(lines.fatherSee(f), lines.fatherSeeText(f), {
          mood: "hurt",
          does: () => {
            shiftBond(city, 5);
            addLove(child, 9);
          },
        }),
      ],
    };
  },

  "adopted-boy": ({ id }) => {
    const child = here(id);
    if (!child) {
      return null;
    }
    const f = words(child);
    const lines = ADOPTED_LATER;
    return {
      who: newGuest("A nurse", { f: 1 }),
      mood: "calm",
      text: lines.nurse(f),
      asks: [{ t: lines.nurseSay, mood: "hurt", text: lines.nurseSayText(f) }],
      opts: [
        ask(lines.nurseTruth(f), lines.nurseTruthText(f), { does: () => (child.toldOfFather = "truth") }),
        ask(lines.nurseLie, lines.nurseLieText(f), {
          mood: "hurt",
          does: () => (child.toldOfFather = "lie"),
        }),
      ],
    };
  },
});

// For the page that opens their own reign.
export function rememberedFrom(child) {
  return REMEMBERS[child.toldOfFather] || (child.adopted === "street" ? REMEMBERS.street : "");
}
