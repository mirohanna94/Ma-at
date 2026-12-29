// A temple that has been destroyed. The one who keeps its keys comes to court, and the pharaoh can build a greater temple on
// the same ground, have the old one mended, or put up a small stone for what was lost. What comes of it is heard of months
// later. The words are in src/text/lost-temple.js.
import { clamp } from "../lib/maths.js";
import { recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { addBond, addFolk } from "../rules/cities.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, guestAgain, guestPerson, newGuest, onLater } from "../rules/later.js";
import {
  buildGreater,
  canBeReached,
  greaterCost,
  hasItsStone,
  isDestroyed,
  nearestCity,
  OLD_BLOCKS,
  putUpLossStone,
  STONE_COSTS,
  stoneAt,
  templeAtSite,
} from "../rules/lost-temples.js";
import { cheerEveryone } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { canMend, mend, mendingCost } from "../rules/upkeep.js";
import { CITIES } from "../text/cities.js";
import {
  HOME_AGAIN,
  LOST,
  STILL_NOTHING,
  STONE_READ,
  UNDER_FLOOR,
  YEARS_AFTER,
} from "../text/lost-temple.js";
import { nameOfMonument } from "../text/upkeep.js";

const LANDS = { kush: "nubia", libya: "libya", coast: "canaan" };
const CONTENT = 50;
const BREAD_FOR_ALL = 3; // grain

const capital = (text) => text[0].toUpperCase() + text.slice(1);

function fillFor(building) {
  const foe = building.foe ?? "the enemy";
  const words = {
    temple: nameOfMonument({ type: "temple", at: building.at }),
    king: building.king,
    city: CITIES[nearestCity(building)].n,
    foe,
    Foe: capital(foe),
    saved: OLD_BLOCKS,
  };
  return (text) => text.replace(/\{(\w+)\}/g, (whole, word) => words[word] ?? whole);
}

function shiftTie(enemy, change) {
  const land = state.lands?.[LANDS[enemy]];
  if (land) {
    land.tie = clamp(land.tie + change, 0, 100);
  }
}

// The same person every time, and the one who carries the god home in the end.
function keeperOf(building) {
  building.keeper ??= guestPerson(newGuest(LOST.role, { f: 0, old: 1 }));
  return guestAgain(building.keeper);
}

// ---- What becomes of it

const says = (who, mood, text, does) => () => {
  does?.();
  return { who, mood, text };
};

function chooseBlocks(building, keeper) {
  const { greater } = LOST;
  const fill = fillFor(building);
  const begin = (stones, tags) => () => {
    if (!buildGreater(building, stones)) {
      return;
    }
    doDeed(fill("You promised a greater temple where {temple} had stood"), tags);
    addFolk(state.cities[nearestCity(building)], 5);
    comeBackLater("temple-under-floor", [2, 4], { at: building.at, king: building.king });
  };
  const costs = (stones) => "Takes " + greaterCost(building, stones) + " stone while it’s being built";
  return {
    who: keeper,
    mood: "pleased",
    text: greater.text,
    opts: [
      {
        t: greater.inside.t,
        sub: costs("inside") + ". " + fill(greater.inside.sub),
        f: says(keeper, "pleased", greater.inside.text, begin("inside", { gods: 2 })),
      },
      {
        t: greater.front.t,
        sub: costs("front"),
        f: says(keeper, "pleased", greater.front.text, begin("front", { gods: 2, old: 1 })),
      },
    ],
  };
}

const greaterOption = (building, keeper, t) => ({
  t,
  sub: state.site ? LOST.greater.busy : "Takes " + greaterCost(building) + " stone while it’s being built",
  ok: () => !state.site,
  f: () => chooseBlocks(building, keeper),
});

const STONE_DEEDS = {
  plain: { tags: { old: 2 } },
  foe: { tags: { soldiers: 1, truth: 1 }, tie: -6 },
  names: { tags: { mercy: 2, kin: 1 } },
  fault: { tags: { truth: 3 }, priests: -4 },
  god: { tags: { gods: 1 }, lie: 1 },
};

// Who comes about what is written on it.
const READERS = {
  plain: "temple-stone-plain",
  foe: "temple-stone-foe",
  names: "temple-stone-names",
  fault: "temple-stone-fault",
  god: "temple-stone-god",
};

function chooseWords(building, keeper) {
  const { stone } = LOST;
  const fill = fillFor(building);
  const cut = (kind) => ({
    t: stone[kind].t,
    f: says(keeper, kind === "god" || kind === "foe" ? "calm" : "pleased", stone[kind].text, () => {
      const { tags, tie, priests, lie } = STONE_DEEDS[kind];
      putUpLossStone(building, kind);
      if (lie) {
        recordDeed("lie");
      }
      doDeed(
        fill("You put up a stone for {temple}"),
        tags,
        lie && {
          lie: {
            witnesses: ["priests"],
            tags: { truth: -2 },
            found: fill("You had something written at {temple} that never happened"),
          },
        },
      );
      if (tie) {
        shiftTie(building.enemy, tie);
      }
      if (priests) {
        shiftLoyalty("priests", priests);
      }
      addFolk(state.cities[nearestCity(building)], 3);
      const facts = { at: building.at, king: building.king };
      comeBackLater(READERS[kind], [2, 5], { ...facts, foe: building.foe, enemy: building.enemy });
      comeBackLater("temple-still-nothing", [9, 14], { ...facts, guest: guestAgain(building.keeper) });
    }),
  });
  const kinds = building.torn ? ["plain", "foe", "names", "god"] : ["plain", "fault", "god"];
  return { who: keeper, mood: "calm", text: stone.text, opts: kinds.map(cut) };
}

/** The keeper of a temple that has been destroyed asks what will become of it. */
export function lostTemple(building) {
  const keeper = keeperOf(building);
  const fill = fillFor(building);
  const { ask, mend: again, stone, leave } = LOST;
  const glad = state.cities[nearestCity(building)].folk > CONTENT;
  building.told = 1;
  return withQuestions({
    who: keeper,
    mood: "hurt",
    text: fill(building.torn ? LOST.foe : LOST.sand),
    asks: [
      {
        t: ask.built.t,
        mood: "calm",
        text: fill(building.r === state.reign ? ask.built.own : ask.built.others),
      },
      { t: ask.people.t, mood: glad ? "pleased" : "calm", text: glad ? ask.people.glad : ask.people.sour },
      { t: ask.god.t, mood: "calm", text: ask.god.text },
    ],
    opts: [
      greaterOption(building, keeper, LOST.greater.t),
      {
        t: again.t,
        sub: "Costs " + mendingCost(building) + " stone",
        ok: () => canMend(building),
        f: says(keeper, "pleased", again.text, () => {
          mend(building);
          addFolk(state.cities[nearestCity(building)], 3);
        }),
      },
      ...(hasItsStone(building)
        ? []
        : [
            {
              t: stone.t,
              sub: "Costs " + STONE_COSTS + " stone",
              ok: () => state.stone >= STONE_COSTS,
              f: () => chooseWords(building, keeper),
            },
          ]),
      { t: leave.t, f: says(keeper, "hurt", leave.text) },
    ],
  });
}

/** The next temple that lies in ruins and that nobody has spoken about yet, if there's one that people can get to. */
export const untoldTemple = () =>
  state.built.find((building) => isDestroyed(building) && !building.told && canBeReached(building));

/** When the greater temple is finished, the god is brought back to it. */
export function greaterTempleStands(building) {
  comeBackSurely("temple-god-home", 1, { at: building.at, guest: keeperOf(building), heir: 1 });
}

// ---- Months later

const greaterAt = (at) => {
  const temple = templeAtSite(at);
  return temple?.great && !isDestroyed(temple) ? temple : null;
};

const answered = (who, words, mood, does, more) => ({
  t: words.t,
  ...more,
  f: says(who, mood, words.text, does),
});

function furthestCity(building) {
  const near = CITIES[nearestCity(building)];
  const alive = CITIES.filter((_, index) => !state.cities[index].dead);
  return alive.sort((one, other) => Math.abs(other.x - near.x) - Math.abs(one.x - near.x))[0].n;
}

// Somebody comes about what the stone says.
function readsStone(kind, act) {
  return ({ at, king, foe, enemy }) => {
    const stone = stoneAt(at);
    if (stone?.says !== kind) {
      return null;
    }
    const { role, text, opts } = STONE_READ[kind];
    const child = kidsAtHome().find(({ age }) => age >= 5 && age <= 13);
    if (!role && !child) {
      return null;
    }
    const who = role ? newGuest(role, { f: kind === "foe" || kind === "fault" ? 0 : 1 }) : whoIs(child);
    const fill = fillFor({ at, king, foe });
    const near = nearestCity({ at });
    return {
      who,
      mood: kind === "names" || kind === "foe" ? "hurt" : "calm",
      text: fill(text),
      opts: opts.map((option, i) =>
        answered(who, option, option.love < 0 || (kind === "foe" && !i) ? "hurt" : "pleased", () => {
          const tags = ["truth", "justice", "kin"].filter((tag) => option[tag]);
          if (tags.length) {
            doDeed(
              fill("You spoke about the stone at {temple}"),
              Object.fromEntries(tags.map((tag) => [tag, option[tag]])),
            );
          }
          addFolk(state.cities[near], option.folk ?? 0);
          addBond(state.cities[near], option.bond ?? 0);
          shiftLoyalty("army", option.soldiers ?? 0);
          shiftLoyalty("priests", option.priests ?? 0);
          if (option.love) {
            addLove(child, option.love);
          }
          act?.(i, { stone, enemy });
        }),
      ),
    };
  };
}

onLater({
  "temple-under-floor": ({ at, king }) => {
    if (!(state.site?.great && state.site.at === at) && !greaterAt(at)) {
      return null;
    }
    const { role, text, ask, back, wall, take } = UNDER_FLOOR;
    const mason = newGuest(role, { f: 0 });
    return withQuestions({
      who: mason,
      mood: "calm",
      text: fillFor({ at, king })(text),
      asks: [{ ...ask, mood: "pleased" }],
      opts: [
        answered(mason, back, "pleased", () => doDeed(back.did, { gods: 1, old: 2 })),
        answered(mason, wall, "pleased", () => {
          doDeed(wall.did, { truth: 1, old: 1 });
          addFolk(state.cities[nearestCity({ at })], 3);
        }),
        answered(
          mason,
          take,
          "hurt",
          () => {
            state.gold += 1;
            doDeed(take.did, { wealth: 1, old: -2, gods: -1 });
          },
          { sub: take.sub },
        ),
      ],
    });
  },

  "temple-god-home": ({ at, guest }) => {
    const temple = greaterAt(at);
    if (!temple) {
      return null;
    }
    const { text, sister, let: goIn, feast, enough } = HOME_AGAIN;
    const heardOfAgain = (does) => () => {
      does?.();
      comeBackLater("temple-years-after", [9, 14], { at, guest });
    };
    return withQuestions({
      who: guest,
      mood: "pleased",
      text: text.replace("{stones}", HOME_AGAIN[temple.stones ?? "inside"]),
      asks: [{ ...sister, mood: "calm" }],
      opts: [
        answered(
          guest,
          goIn,
          "pleased",
          heardOfAgain(() => {
            doDeed(goIn.did, { mercy: 2 }, { to: { priests: -3 } });
          }),
        ),
        answered(
          guest,
          feast,
          "pleased",
          heardOfAgain(() => {
            state.grain -= BREAD_FOR_ALL;
            doDeed(feast.did, { bread: 2, gods: 1 });
            cheerEveryone(2);
          }),
          { sub: feast.sub, ok: () => state.grain >= BREAD_FOR_ALL },
        ),
        answered(guest, enough, "pleased", heardOfAgain()),
      ],
    });
  },

  "temple-years-after": ({ at, guest }) => {
    const temple = greaterAt(at);
    if (!temple) {
      return null;
    }
    const inFront = temple.stones === "front";
    const { rail, fence, broom } = YEARS_AFTER;
    const near = () => state.cities[nearestCity(temple)];
    return {
      who: guest,
      mood: "calm",
      text: (inFront ? YEARS_AFTER.kept : YEARS_AFTER.plain).replace("{far}", furthestCity(temple)),
      opts: inFront
        ? [
            answered(guest, rail, "pleased", () => addFolk(near(), 4)),
            answered(guest, fence, "calm", () => shiftLoyalty("priests", 3)),
          ]
        : [
            answered(guest, broom, "pleased", () => {
              addFolk(near(), 3);
              shiftLoyalty("priests", 2);
            }),
          ],
    };
  },

  "temple-stone-plain": readsStone("plain"),
  "temple-stone-foe": readsStone("foe", (i, { stone, enemy }) => {
    if (i) {
      stone.also = 1;
    }
    shiftTie(enemy, i ? 8 : -2);
  }),
  "temple-stone-names": readsStone("names", (i, { stone }) => {
    stone.named = i ? 1 : 2;
  }),
  "temple-stone-fault": readsStone("fault", (i, { stone }) => {
    if (i) {
      stone.also = 1;
    }
  }),
  "temple-stone-god": readsStone("god"),

  "temple-still-nothing": ({ at, guest }) => {
    const temple = templeAtSite(at);
    if (!isDestroyed(temple) || !stoneAt(at) || !canBeReached(temple)) {
      return null;
    }
    const { text, build, bring, let: sing } = STILL_NOTHING;
    return {
      who: guest,
      mood: "calm",
      text: fillFor(temple)(text),
      opts: [
        greaterOption(temple, guest, build.t),
        answered(guest, bring, "pleased", () => {
          doDeed(bring.did, { gods: 2 });
          addFolk(state.cities[nearestCity(temple)], 4);
        }),
        answered(guest, sing, "pleased", () => addFolk(state.cities[nearestCity(temple)], 2)),
      ],
    };
  },
});
