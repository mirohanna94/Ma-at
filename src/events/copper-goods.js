// Scenes about copper: a first mirror, chisels that come back too light, copper from a tomb, bowls that the commander wants for
// spears, spears that a smith wants for bowls, and what the schools teach about coppersmiths. Most are heard of again later.
import { note } from "../rules/chronicle.js";
import { copperGoods, giveOutGoods, goodsOut, takeBack } from "../rules/copper-goods.js";
import { isWarriorTown, movesCity, standingCities, townsTakeIt } from "../rules/city-moods.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { addWeapons, inHundreds, receive, takeWeapons, weapons } from "../rules/metals.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import {
  BEATEN,
  TOWNS_SAY,
  CHEAP,
  CHISELS,
  FETCH,
  LATER_BEATEN,
  LATER_CHEAP,
  LATER_CHISELS,
  LATER_FETCH,
  LATER_MIRROR,
  LATER_SCHOOL,
  MIRROR,
  SCHOOL,
} from "../text/copper-goods.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text) => ({ who, mood, text });
const calm = (asks, facts = {}) => asks.map(({ t, text }) => ({ t, mood: "calm", text: fill(text, facts) }));
const answer = (t, who, mood, text, act, more) => ({
  t,
  ...more,
  f: () => {
    act?.();
    return says(who, mood, text);
  },
});
const nameOf = (city) => CITIES[city].n;
const standing = (city) => !state.cities[city].dead && !state.cities[city].held;

// The same master for as long as the game lasts.
function master() {
  const guest = newGuest(MIRROR.smith, { f: 0 });
  const known = copperGoods().master;
  if (known) {
    Object.assign(guestPerson(guest), known);
  } else {
    copperGoods().master = { ...guestPerson(guest) };
  }
  return guest;
}

// ---- The first mirror ----

export function firstMirror(city) {
  const guest = master();
  return {
    who: guest,
    mood: "pleased",
    text: MIRROR.open,
    asks: calm(MIRROR.asks),
    opts: [
      answer(MIRROR.well, guest, "pleased", MIRROR.wellAnswer, () => {
        pleaseCity(city, 6);
        comeBackLater("copper-mirror-well", [2, 5], { city });
      }),
      answer(MIRROR.hers, guest, "pleased", MIRROR.hersAnswer, () => {
        doDeed("You gave a mirror to the woman who had polished it", { justice: 1, mercy: 1 });
        comeBackLater("copper-mirror-hers", [3, 6], { city });
      }),
      answer(MIRROR.keep, guest, "calm", MIRROR.keepAnswer, () => {
        shiftLoyalty("family", 3);
        comeBackLater("copper-mirror-keep", [1, 4]);
      }),
    ],
  };
}

// ---- Chisels that come back too light ----

const LOST_TOOLS = 1; // what goes with a man who knew how to use them

export function lighterChisels(city) {
  const facts = { city: nameOf(city) };
  const guest = newGuest(fill(CHISELS.role, facts), { f: 0 });
  return {
    who: guest,
    mood: "hurt",
    text: CHISELS.open,
    asks: calm(CHISELS.asks),
    opts: [
      answer(CHISELS.punish, guest, "calm", CHISELS.punishAnswer, () => {
        doDeed("You took a stonecutter off the work for stealing crumbs of copper", {
          justice: 1,
          mercy: -2,
        });
        comeBackLater("copper-chisel-punish", [2, 5], { city });
      }),
      answer(
        CHISELS.feed,
        guest,
        "pleased",
        CHISELS.feedAnswer,
        () => {
          state.grain -= 1;
          doDeed("You fed a thief’s nine children", { mercy: 2, bread: 1 });
          comeBackLater("copper-chisel-feed", [2, 5], { city });
        },
        { sub: "Costs 1 grain", ok: () => state.grain >= 1 },
      ),
      answer(CHISELS.quiet, guest, "calm", CHISELS.quietAnswer, () => {
        comeBackLater("copper-chisel-quiet", [1, 3], { city });
      }),
    ],
  };
}

// ---- Copper out of a tomb ----

const TOMB_COPPER = 3;

export function cheapCopper(city) {
  const facts = { city: nameOf(city) };
  const guest = newGuest(CHEAP.role, { f: 0 });
  return {
    who: guest,
    mood: "pleased",
    text: CHEAP.open,
    asks: calm(CHEAP.asks),
    opts: [
      answer(
        CHEAP.buy,
        guest,
        "pleased",
        fill(CHEAP.buyAnswer, facts),
        () => {
          state.gold -= 1;
          receive("copper", TOMB_COPPER, city);
          doDeed("You bought copper and didn’t ask which tomb it came from", {
            gods: -2,
            justice: -1,
            wealth: 1,
          });
          comeBackLater("copper-cheap-buy", [3, 7], { city });
        },
        { sub: CHEAP.buySub, ok: () => state.gold >= 1 },
      ),
      answer(CHEAP.trace, guest, "afraid", CHEAP.traceAnswer, () => {
        doDeed("You had a robbed tomb found by the copper that came out of it", { justice: 2, gods: 1 });
        comeBackLater("copper-cheap-trace", [1, 3]);
      }),
      answer(CHEAP.away, guest, "calm", CHEAP.awayAnswer),
    ],
  };
}

// ---- Bowls into spears, and spears into bowls ----

const WASTED = 0.85; // what is left of a thing that has been melted twice
const SPEARS_WERE_GOOD = 0.8; // how much use the bowls are, next to those of a guild
const ROUGH = 0.45; // how good a spear is that used to be a bowl
const GIVEN = 0.6; // the part of them that people bring by themselves
const HATED = -22; // by towns that lose their plates, if there are a lot of them
const RESPECTED = 9; // by warrior towns
const MANY = 4; // tens of bars

// The town whose people have most to lose, and a warrior town.
function twoTowns() {
  const cities = standingCities();
  const richest = (list) =>
    [...list].sort((one, other) => state.cities[other].folk - state.cities[one].folk)[0];
  return {
    warriors: richest(cities.filter(isWarriorTown)),
    others: richest(cities.filter((city) => !isWarriorTown(city))),
  };
}

// Shown over the town on the map, and kept in the record.
function townSays(towns, city, text, bad) {
  if (city !== undefined) {
    towns.push({ city, says: text, bad });
    note(`${nameOf(city)}: ${text}`, bad ? "bad" : "good");
  }
}

function bowlsBecomeSpears(share) {
  const taken = takeBack("homes", goodsOut("homes") * share);
  const men = addWeapons(taken * WASTED, ROUGH);
  note(`Bowls, razors and mirrors have been made into weapons for ${inHundreds(men)} men.`);
  return taken;
}

export function bowlsForSpears() {
  const who = "general";
  const men = inHundreds(goodsOut("homes") * WASTED);
  const { warriors, others } = twoTowns();
  const city = others ?? warriors;
  const towns = [];
  return {
    who,
    mood: "afraid",
    text: FETCH.open,
    look: { towns },
    asks: calm(FETCH.asks, { men }),
    opts: [
      answer(
        FETCH.take,
        who,
        "pleased",
        FETCH.takeAnswer,
        () => {
          const share = Math.min(1, bowlsBecomeSpears(1) / MANY);
          copperGoods().taken = state.turn;
          townsTakeIt(RESPECTED, HATED * share, "copperTaken");
          townSays(towns, others, TOWNS_SAY.taken.others, 1);
          townSays(towns, warriors, TOWNS_SAY.taken.warriors);
          shiftLoyalty("army", 6);
          doDeed("You took the bowls out of people’s homes to make spears", { mercy: -1, soldiers: 2 });
          comeBackLater("copper-fetch-take", [2, 5], { city });
        },
        { sub: "Warrior towns will respect it. The others will hate it" },
      ),
      answer(
        FETCH.ask,
        who,
        "calm",
        FETCH.askAnswer,
        () => {
          bowlsBecomeSpears(GIVEN * Math.min(1, state.cities[city].you / 60));
          shiftLoyalty("army", 2);
          comeBackLater("copper-fetch-ask", [1, 4], { city });
        },
        { sub: "You get more if people like you" },
      ),
      answer(FETCH.no, who, "hurt", FETCH.noAnswer, () => {
        townsTakeIt(-8, 5, "copperKept");
        townSays(towns, warriors, TOWNS_SAY.kept.warriors, 1);
        shiftLoyalty("army", -5);
      }),
    ],
  };
}

export function spearsForBowls(city) {
  const facts = { city: nameOf(city) };
  const guest = master();
  const melt = (share, soldiersMind) => () => {
    const men = takeWeapons(weapons().men * share);
    const { next } = copperGoods();
    copperGoods().next = "homes";
    giveOutGoods(men * WASTED, SPEARS_WERE_GOOD, city);
    copperGoods().next = next;
    shiftLoyalty("army", soldiersMind);
    // The smith's own town has asked for this, so it doesn't mind.
    for (const town of standingCities()) {
      if (isWarriorTown(town) && town !== city) {
        movesCity(town, soldiersMind, "spearsMelted");
      }
    }
    note(`The weapons of ${inHundreds(men)} men have been made into bowls, razors and mirrors.`, "good");
    comeBackLater("copper-beaten", [2, 5], { city });
  };
  return {
    who: guest,
    mood: "calm",
    text: fill(BEATEN.open, facts),
    asks: calm(BEATEN.asks),
    opts: [
      answer(BEATEN.half, guest, "pleased", BEATEN.halfAnswer, melt(0.5, -3)),
      answer(BEATEN.all, guest, "afraid", BEATEN.allAnswer, melt(1, -10), {
        sub: "Your soldiers will have no copper weapons",
      }),
      answer(BEATEN.none, guest, "calm", BEATEN.noneAnswer, () => shiftLoyalty("army", 2)),
    ],
  };
}

// ---- What the schools teach about coppersmiths ----

export function smithsSon(city) {
  const guest = master();
  return {
    who: guest,
    mood: "hurt",
    text: SCHOOL.open,
    asks: calm(SCHOOL.asks),
    opts: [
      answer(SCHOOL.strike, guest, "afraid", SCHOOL.strikeAnswer, () => {
        doDeed("You had an old text taken out of the schools", { old: -1, mercy: 1 });
        comeBackLater("copper-school-strike", [2, 5], { city });
      }),
      answer(SCHOOL.visit, guest, "pleased", SCHOOL.visitAnswer, () => {
        doDeed("You sent the sons of scribes to spend a day at a furnace", { justice: 1 });
        comeBackLater("copper-school-visit", [1, 3], { city });
      }),
      answer(SCHOOL.boy, guest, "calm", SCHOOL.boyAnswer),
    ],
  };
}

// ---- What comes of it months later ----

// Two answers, and what each one does.
function comesTo(words, facts, person, acts, moods = ["pleased", "pleased"], who, mood = "calm") {
  const guest = who ?? newGuest(fill(words.role, facts), person);
  return {
    who: guest,
    mood,
    text: fill(words.open, facts),
    opts: ["first", "second"].map((key, i) =>
      answer(words[key], guest, moods[i], fill(words[key + "Answer"], facts), acts[i]),
    ),
  };
}
const cheers = (amount) => () => cheerEveryone(amount);
// Nobody comes from a city that is lost.
const from = (tell) => (facts) =>
  standing(facts.city) ? tell(facts.city, { city: nameOf(facts.city) }) : null;

onLater({
  "copper-mirror-well": from((city, facts) =>
    comesTo(LATER_MIRROR.well, facts, { f: 0, old: 1 }, [cheers(1), () => pleaseCity(city, 4)]),
  ),
  "copper-mirror-hers": from((city, facts) =>
    comesTo(LATER_MIRROR.hers, facts, { f: 1 }, [cheers(1), () => pleaseCity(city, 4)]),
  ),
  "copper-mirror-keep": () => {
    const child = kidsAtHome().find((one) => one.age >= 5 && one.age <= 12);
    return child
      ? comesTo(
          LATER_MIRROR.keep,
          {},
          null,
          [() => addLove(child, 5), () => addLove(child, 6)],
          undefined,
          whoIs(child),
        )
      : null;
  },
  "copper-chisel-punish": from((city, facts) =>
    comesTo(
      LATER_CHISELS.punish,
      facts,
      { f: 0 },
      [
        () => doDeed("You gave a stonecutter his work back", { mercy: 2 }),
        () => {
          takeBack("tools", LOST_TOOLS);
          pleaseCity(city, -4);
        },
      ],
      ["pleased", "hurt"],
      undefined,
      "hurt",
    ),
  ),
  "copper-chisel-feed": from((city, facts) =>
    comesTo(LATER_CHISELS.feed, facts, { f: 0 }, [() => pleaseCity(city, 5), cheers(1)]),
  ),
  "copper-chisel-quiet": from((city, facts) =>
    comesTo(
      LATER_CHISELS.quiet,
      facts,
      { f: 0 },
      [
        () => doDeed("You let a thief pay you back one crumb at a time", { mercy: 1 }),
        () => pleaseCity(city, 5),
      ],
      ["pleased", "hurt"],
    ),
  ),
  "copper-cheap-buy": from((city, facts) =>
    comesTo(
      LATER_CHEAP.buy,
      facts,
      { f: 1, old: 1 },
      [
        () => doDeed("You owned up to buying what was stolen from a tomb", { truth: 2, gods: 1 }),
        () => {
          pleaseCity(city, -5);
          doDeed("You told a widow that she couldn’t trust what she read", { truth: -2 });
        },
      ],
      ["pleased", "calm"],
      undefined,
      "afraid",
    ),
  ),
  "copper-cheap-trace": () =>
    comesTo(
      LATER_CHEAP.trace,
      {},
      { f: 0 },
      [
        cheers(0.5),
        () => doDeed("You gave a dead woman back what had been taken from her", { gods: 2, old: 1 }),
      ],
      ["calm", "calm"],
    ),
  "copper-fetch-take": from((city, facts) =>
    comesTo(
      LATER_FETCH.take,
      facts,
      { f: 1, old: 1 },
      [() => pleaseCity(city, 4), () => doDeed("You told a woman the truth about her mirror", { truth: 2 })],
      ["calm", "calm"],
      undefined,
      "hurt",
    ),
  ),
  "copper-fetch-ask": from((city, facts) =>
    comesTo(LATER_FETCH.ask, facts, { f: 0 }, [
      cheers(1),
      () => {
        cheerEveryone(1);
        doDeed("You promised that people would get their copper back", { justice: 1 });
      },
    ]),
  ),
  "copper-beaten": from((city, facts) =>
    comesTo(LATER_BEATEN, facts, null, [cheers(1), () => shiftLoyalty("army", 4)], undefined, master()),
  ),
  "copper-school-strike": from((city, facts) =>
    comesTo(
      LATER_SCHOOL.strike,
      facts,
      { f: 0, old: 1 },
      [() => shiftLoyalty("gov", 4), () => shiftLoyalty("gov", -3)],
      ["pleased", "calm"],
    ),
  ),
  "copper-school-visit": from((city, facts) =>
    comesTo(
      LATER_SCHOOL.visit,
      facts,
      null,
      [
        () => pleaseCity(city, 5),
        () => doDeed("You had a smith’s son write for the schools", { justice: 1, mercy: 1 }),
      ],
      undefined,
      master(),
    ),
  ),
});
