// Scenes about acacia: how the woods should be cut, a furnace that wants the wood, a tree that a village ties its wishes in,
// the last trees before the desert, goats among the young ones, and a grove that somebody else planted. Most of them are
// heard of again some months later.
import { cityNear, GROVE_TREES, WILD_TREES } from "../map/wood-spots.js";
import {
  BURNS,
  cutAt,
  cutTheWoods,
  feedTheFurnaces,
  groveAt,
  groveGrown,
  GROWN,
  howWoodsAreCut,
  placesToPlant,
  plantAt,
  treesToCut,
  wildGrown,
  woods,
} from "../rules/acacia.js";
import { shiftBond } from "../rules/chronicle.js";
import { cityName } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import {
  FIRST,
  FURNACE,
  GOATS,
  HEIR,
  LAST,
  LATER_FIRST,
  LATER_FURNACE,
  LATER_GOATS,
  LATER_HEIR,
  LATER_LAST,
  LATER_TREE,
  LATER_VALLEY,
  TREE,
  VALLEY,
} from "../text/acacia.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text) => ({ who, mood, text });
const inCity = (text, city, more) => fill(text, { city: cityName({ city }), ...more });
const addAcacia = (amount) => {
  state.acacia = Math.round(((state.acacia || 0) + amount) * 10) / 10;
};

const plantTrees = (city, most, how) => plantAt(city, placesToPlant(city, how).slice(0, most));
// The youngest go first, because goats can reach the tops of them.
function eatTrees(city, most) {
  const trees = woods().trees[city];
  for (let i = 0; i < most; i++) {
    const young = trees.filter((age) => age > 0 && age < GROWN);
    if (!young.length) {
      return;
    }
    trees[trees.indexOf(Math.min(...young))] = 0;
  }
}

// ---- The first logs ----

export function firstLogs(city, decide) {
  const guest = newGuest(inCity(FIRST.cutter, city), { f: 0, old: 1 });
  return {
    who: guest,
    mood: "calm",
    look: { wood: city },
    text: inCity(FIRST.open, city),
    asks: FIRST.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: ["all", "few", "plant"].map((how) => ({
      t: FIRST[how],
      f: () => {
        decide(how);
        if (how !== "all") {
          doDeed("You had trees planted that you might not live to see", { kin: 1, old: 1 });
        }
        comeBackLater("acacia-cutter-again", [3, 5], { guest, how, city });
        return says(guest, how === "all" ? "calm" : "pleased", FIRST[how + "Answer"]);
      },
    })),
  };
}

// ---- The furnace ----

export function furnaceMaster(city) {
  const guest = newGuest(inCity(FURNACE.master, city), { f: 0 });
  return {
    who: guest,
    mood: "calm",
    text: FURNACE.open,
    asks: FURNACE.asks.map(({ t, text }) => ({
      t,
      mood: "calm",
      text: fill(text, { acacia: `${BURNS} acacia` }),
    })),
    opts: [
      {
        t: FURNACE.yes,
        sub: `Burns ${BURNS} acacia a season for each crew that works metal`,
        f: () => {
          feedTheFurnaces(true);
          comeBackLater("acacia-smoke", [2, 4], { city });
          return says(guest, "pleased", FURNACE.yesAnswer);
        },
      },
      { t: FURNACE.no, f: () => says(guest, "calm", FURNACE.noAnswer) },
    ],
  };
}

// ---- The tree that people tie things in ----

const OLD_TREE = 2;

export function treeOfOfferings(city) {
  const guest = newGuest(inCity(TREE.woman, city), { f: 1, old: 1 });
  const facts = { guest, city };
  return {
    who: guest,
    mood: "hurt",
    look: { wood: city },
    text: TREE.open,
    asks: TREE.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      {
        t: TREE.leave,
        unlike: "very doubting",
        f: () => {
          shiftBond(city, 5);
          doDeed("You left an old tree standing because a village asked you to", { gods: 2, mercy: 1 });
          comeBackLater("acacia-pods", [3, 5], facts);
          return says(guest, "pleased", TREE.leaveAnswer);
        },
      },
      {
        t: TREE.priest,
        sub: fill(TREE.priestSub, { acacia: OLD_TREE }),
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          addAcacia(OLD_TREE);
          shiftBond(city, -2);
          comeBackLater("acacia-stump", [2, 4], facts);
          return says(guest, "hurt", TREE.priestAnswer);
        },
      },
      {
        t: TREE.cut,
        unlike: "devout",
        sub: fill(TREE.cutSub, { acacia: OLD_TREE }),
        f: () => {
          addAcacia(OLD_TREE);
          shiftBond(city, -6);
          doDeed("You cut down a tree that a village prayed to", { gods: -2, mercy: -1, old: -1 });
          comeBackLater("acacia-stump", [2, 4], facts);
          return says(guest, "hurt", TREE.cutAnswer);
        },
      },
    ],
  };
}

// ---- The last trees ----

export function lastTrees(city) {
  const guest = newGuest(LAST.herder, { f: 0, old: 1 });
  const facts = { guest, city };
  const stop = (how) => ({
    t: LAST[how],
    f: () => {
      cutTheWoods(how);
      doDeed("You stopped cutting while there was still a wood to save", { old: 1, bread: 1 });
      comeBackLater("acacia-no-sand", [6, 9], facts);
      return says(guest, "pleased", LAST[how + "Answer"]);
    },
  });
  return {
    who: guest,
    mood: "calm",
    look: { wood: city },
    text: fill(LAST.open, { trees: wildGrown(city) * 10 }),
    asks: LAST.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      stop("few"),
      stop("plant"),
      {
        t: LAST.on,
        f: () => {
          comeBackLater("acacia-sand", [5, 8], facts);
          return says(guest, "hurt", LAST.onAnswer);
        },
      },
    ],
  };
}

// ---- Goats ----

const EATEN = 1; // eleven real trees

export function goatsInTheGrove(city) {
  const guest = newGuest(GOATS.boy, { f: 0, young: 1 });
  const facts = { guest, city };
  eatTrees(city, EATEN);
  return {
    who: guest,
    mood: "afraid",
    look: groveAt(city) ? { grove: city } : { wood: city },
    text: GOATS.open,
    asks: GOATS.asks.map((ask) => ({ mood: "afraid", ...ask })),
    opts: [
      {
        t: GOATS.fence,
        sub: GOATS.fenceSub,
        ok: () => (state.acacia || 0) >= 1,
        f: () => {
          addAcacia(-1);
          comeBackLater("acacia-nests", [3, 5], facts);
          return says(guest, "pleased", GOATS.fenceAnswer);
        },
      },
      {
        t: GOATS.guard,
        sub: GOATS.guardSub,
        ok: () => state.grain >= 1,
        f: () => {
          state.grain -= 1;
          doDeed("You gave a boy work to make up for what his goats had eaten", { justice: 2, mercy: 1 });
          comeBackLater("acacia-guard", [6, 9], facts);
          return says(guest, "pleased", GOATS.guardAnswer);
        },
      },
      {
        t: GOATS.take,
        unlike: "very gentle",
        f: () => {
          state.grain += 1;
          doDeed("You took a widow’s goats because they had eaten your trees", { mercy: -2, justice: 1 });
          comeBackLater("acacia-goat-mother", [1, 3], facts);
          return says(guest, "afraid", GOATS.takeAnswer);
        },
      },
    ],
  };
}

// ---- A grove that somebody else planted ----

const MORE = 6;

export function plantedBefore(city) {
  const guest = newGuest(HEIR.cutter, { f: 0, old: 1 });
  const grove = woods().groves[city];
  grove.told = 1; // from now on its name is on the map
  const facts = { guest, city };
  const grown = groveGrown(city);
  const half = Math.ceil(grown / 2);
  const grownHere = () => treesToCut(city).filter((place) => place >= WILD_TREES);
  return {
    who: guest,
    mood: "pleased",
    look: { grove: city },
    text: inCity(HEIR.open, city, { by: grove.by, trees: grown * 10 }),
    asks: [
      { ...HEIR.asks[0], mood: "calm" },
      { t: HEIR.asks[1].t, mood: "calm", text: HEIR.asks[1][grove.f ? "she" : "he"] },
    ],
    opts: [
      {
        t: HEIR.half,
        sub: `Brings ${half} acacia, and costs 1 grain`,
        ok: () => state.grain >= 1,
        f: () => {
          state.grain -= 1;
          const places = grownHere()
            .sort((one, other) => (one % 2) - (other % 2))
            .slice(0, half);
          cutAt(city, places);
          plantAt(city, places);
          addAcacia(places.length);
          doDeed("You used half of a grove, and planted the other half again for your heir", {
            kin: 2,
            old: 1,
          });
          comeBackLater("acacia-grove-half", [4, 6], facts);
          return says(guest, "pleased", HEIR.halfAnswer);
        },
      },
      {
        t: HEIR.cut,
        sub: `Brings ${grown} acacia`,
        f: () => {
          const places = grownHere();
          cutAt(city, places);
          addAcacia(places.length);
          comeBackLater("acacia-grove-gone", [3, 5], facts);
          return says(guest, "calm", HEIR.cutAnswer);
        },
      },
      {
        t: HEIR.more,
        sub: "Costs 2 grain",
        ok: () => state.grain >= 2,
        f: () => {
          state.grain -= 2;
          plantTrees(city, MORE, "plant");
          doDeed("You left a grove standing, and planted more for whoever comes after you", {
            kin: 2,
            old: 2,
          });
          comeBackLater("acacia-grove-more", [4, 6], facts);
          return says(guest, "pleased", HEIR.moreAnswer);
        },
      },
    ],
  };
}

// ---- Trees that nobody planted ----

// The first pharaoh who hears of a valley decides about it, and so does each one after that, if there are trees left.
export function treesInValley(id) {
  const guest = newGuest(VALLEY.guest, { f: 1 });
  const valley = woods().valleys[id];
  const grown = wildGrown(id);
  const half = Math.ceil(grown / 2);
  const before = !valley.by ? "open" : valley.reign === state.reign ? "yours" : "theirs";
  const facts = { guest, id };
  const text = inCity(VALLEY[before], cityNear(id), { trees: grown * 10, by: valley.by });
  Object.assign(valley, { by: state.king.n, reign: state.reign, asked: state.turn });
  const take = (count) => {
    cutAt(id, treesToCut(id).slice(0, count));
    addAcacia(count);
  };
  return {
    who: guest,
    mood: "calm",
    look: { wood: id },
    text,
    asks: VALLEY.asks.map((ask) => ({ mood: "calm", ...ask })),
    opts: [
      {
        t: VALLEY.half,
        sub: `Brings ${half} acacia`,
        f: () => {
          take(half);
          comeBackLater("acacia-valley-half", [3, 6], facts);
          return says(guest, "calm", VALLEY.halfAnswer);
        },
      },
      {
        t: VALLEY.all,
        sub: `Brings ${grown} acacia`,
        f: () => {
          take(grown);
          comeBackLater("acacia-valley-gone", [3, 6], facts);
          return says(guest, "hurt", VALLEY.allAnswer);
        },
      },
      {
        t: VALLEY.leave,
        f: () => {
          doDeed("You left a valley of trees alone, though nobody would have known", { kin: 1, mercy: 1 });
          comeBackLater("acacia-valley-left", [3, 6], facts);
          return says(guest, "pleased", VALLEY.leaveAnswer);
        },
      },
    ],
  };
}

// ---- What comes of it months later ----

const DONKEYS_EAT = 2;
const SAND = 3; // grain that lies under it

const answer = (t, who, mood, text, act, more) => ({
  t,
  ...more,
  f: () => {
    act?.();
    return says(who, mood, text);
  },
});

onLater({
  "acacia-valley-half": ({ guest, id }) => ({
    who: guest,
    mood: "calm",
    look: { wood: id },
    text: LATER_VALLEY.half,
    opts: [
      answer(LATER_VALLEY.good, guest, "pleased", LATER_VALLEY.goodAnswer),
      answer(
        LATER_VALLEY.water,
        guest,
        "pleased",
        LATER_VALLEY.waterAnswer,
        () => {
          state.grain -= 1;
          plantTrees(id, 3, "few");
        },
        { sub: "Costs 1 grain", ok: () => state.grain >= 1 },
      ),
    ],
  }),
  "acacia-valley-gone": ({ guest, id }) => ({
    who: guest,
    mood: "hurt",
    look: { wood: id },
    text: LATER_VALLEY.gone,
    opts: [
      answer(
        LATER_VALLEY.plant,
        guest,
        "pleased",
        LATER_VALLEY.planted,
        () => {
          state.grain -= 1;
          plantTrees(id, 6, "few");
          doDeed("You sent water into the desert for some young trees", { kin: 1, mercy: 1 });
        },
        { sub: "Costs 1 grain", ok: () => state.grain >= 1 },
      ),
      answer(LATER_VALLEY.wood, guest, "hurt", LATER_VALLEY.woodAnswer),
    ],
  }),
  "acacia-valley-left": ({ guest, id }) => ({
    who: guest,
    mood: "pleased",
    look: { wood: id },
    text: LATER_VALLEY.left,
    opts: [
      answer(LATER_VALLEY.taste, guest, "pleased", LATER_VALLEY.tasted, () => cheerEveryone(1)),
      answer(LATER_VALLEY.sell, guest, "calm", LATER_VALLEY.sold, () => bringGold(1), {
        sub: "Brings 1 gold",
      }),
    ],
  }),
  "acacia-grove-half": ({ guest, city }) => ({
    who: guest,
    mood: "pleased",
    look: { grove: city },
    text: LATER_HEIR.half,
    opts: [
      answer(LATER_HEIR.name, guest, "pleased", LATER_HEIR.named, () => cheerEveryone(1)),
      answer(LATER_HEIR.quiet, guest, "calm", LATER_HEIR.quieted),
    ],
  }),
  "acacia-grove-gone": ({ guest, city }) => ({
    who: guest,
    mood: "calm",
    look: { grove: city },
    text: LATER_HEIR.gone,
    opts: [
      answer(
        LATER_HEIR.again,
        guest,
        "pleased",
        LATER_HEIR.planted,
        () => {
          state.grain -= 1;
          plantTrees(city, GROVE_TREES, "plant");
          doDeed("You planted a grove again where you had cut one down", { kin: 1, old: 1 });
        },
        { sub: "Costs 1 grain", ok: () => state.grain >= 1 },
      ),
      answer(LATER_HEIR.barley, guest, "hurt", LATER_HEIR.sown),
    ],
  }),
  "acacia-grove-more": ({ guest, city }) => ({
    who: guest,
    mood: "pleased",
    look: { grove: city },
    text: LATER_HEIR.more,
    opts: [
      answer(LATER_HEIR.child, guest, "pleased", LATER_HEIR.childAnswer, () => cheerEveryone(1)),
      answer(LATER_HEIR.work, guest, "calm", LATER_HEIR.workAnswer),
    ],
  }),
  "acacia-cutter-again": ({ guest, how, city }) =>
    // The orders may have been changed since.
    howWoodsAreCut() !== how
      ? null
      : {
          who: guest,
          mood: "calm",
          text: inCity(LATER_FIRST[how], city),
          opts: [
            answer(LATER_FIRST.yes[how], guest, "pleased", LATER_FIRST.yesAnswer[how], () =>
              doDeed("You were kind about a small thing at the edge of the desert", { mercy: 1 }),
            ),
            answer(
              LATER_FIRST.no[how],
              guest,
              "calm",
              LATER_FIRST.noAnswer[how],
              () => {
                if (how === "plant") {
                  bringGold(1);
                  eatTrees(city, DONKEYS_EAT);
                }
              },
              how === "plant" ? { sub: "Brings 1 gold" } : {},
            ),
          ],
        },
  "acacia-smoke": ({ city }) => ({
    who: "scribe",
    mood: "calm",
    text: LATER_FURNACE.open,
    opts: [
      answer(
        LATER_FURNACE.move,
        "scribe",
        "pleased",
        LATER_FURNACE.moved,
        () => {
          state.grain -= 1;
          shiftBond(city, 3);
        },
        { sub: "Costs 1 grain", ok: () => state.grain >= 1 },
      ),
      answer(
        LATER_FURNACE.pay,
        "scribe",
        "pleased",
        LATER_FURNACE.paid,
        () => {
          state.linen -= 1;
          shiftBond(city, 3);
        },
        { sub: "Costs 1 linen", ok: () => (state.linen || 0) >= 1 },
      ),
      answer(LATER_FURNACE.leave, "scribe", "hurt", LATER_FURNACE.left, () => shiftBond(city, -3)),
    ],
  }),
  "acacia-pods": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_TREE.left,
    opts: [answer(LATER_TREE.take, guest, "pleased", LATER_TREE.taken, () => cheerEveryone(2))],
  }),
  "acacia-stump": ({ city }) => ({
    who: "scribe",
    mood: "calm",
    text: inCity(LATER_TREE.stump, city),
    opts: [
      answer(LATER_TREE.plant, "scribe", "pleased", LATER_TREE.planted, () => {
        plantTrees(city, 1);
        shiftBond(city, 4);
        doDeed("You planted a young tree beside the one that you’d cut down", { gods: 1, mercy: 1 });
      }),
      answer(LATER_TREE.dig, "scribe", "hurt", LATER_TREE.dug, () => {
        shiftBond(city, -4);
        doDeed("You had the last of a holy tree dug out of the ground", { gods: -2 });
      }),
    ],
  }),
  "acacia-sand": ({ city }) => {
    state.grain = Math.max(0, state.grain - SAND);
    return {
      who: "vizier",
      mood: "hurt",
      look: { wood: city },
      text: inCity(LATER_LAST.sand, city),
      opts: [
        answer(
          LATER_LAST.dig,
          "vizier",
          "calm",
          LATER_LAST.dug,
          () => {
            state.grain -= 2;
            shiftBond(city, 4);
            doDeed("You dug a village out of the sand", { bread: 2, mercy: 1 });
          },
          { sub: "Costs 2 grain", ok: () => state.grain >= 2 },
        ),
        answer(LATER_LAST.leave, "vizier", "hurt", LATER_LAST.left, () => shiftBond(city, -6)),
      ],
    };
  },
  "acacia-no-sand": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_LAST.grateful,
    opts: [answer(LATER_LAST.good, guest, "pleased", LATER_LAST.sat, () => cheerEveryone(1))],
  }),
  "acacia-nests": () => ({
    who: "scribe",
    mood: "calm",
    text: LATER_GOATS.fence,
    opts: [
      answer(LATER_GOATS.wait, "scribe", "pleased", LATER_GOATS.waited, () =>
        doDeed("You let the birds hatch before your trees were watered", { mercy: 1 }),
      ),
      answer(LATER_GOATS.step, "scribe", "calm", LATER_GOATS.stepped),
    ],
  }),
  "acacia-guard": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER_GOATS.guard,
    opts: [
      answer(LATER_GOATS.someday, guest, "calm", LATER_GOATS.somedayAnswer, () =>
        doDeed("You told a child the truth when a lie would have been easier", { truth: 1 }),
      ),
      answer(LATER_GOATS.yours, guest, "pleased", LATER_GOATS.yoursAnswer, () =>
        doDeed("You gave a boy a crooked tree of his own", { mercy: 1, kin: 1 }),
      ),
    ],
  }),
  "acacia-goat-mother": () => {
    const guest = newGuest(LATER_GOATS.motherIs, { f: 1 });
    return {
      who: guest,
      mood: "hurt",
      text: LATER_GOATS.mother,
      opts: [
        answer(LATER_GOATS.back, guest, "pleased", LATER_GOATS.gaveBack, () =>
          doDeed("You gave a widow back her goats", { mercy: 2, bread: 1 }),
        ),
        answer(LATER_GOATS.some, guest, "calm", LATER_GOATS.gaveSome, () =>
          doDeed("You gave a widow back two of her goats", { mercy: 1 }),
        ),
        answer(LATER_GOATS.none, guest, "hurt", LATER_GOATS.gaveNone, () =>
          doDeed("You wouldn’t give a widow back her goats", { mercy: -2 }),
        ),
      ],
    };
  },
});
