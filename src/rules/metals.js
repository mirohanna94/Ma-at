// Gold and copper after they are dug: bars go by boat to the cities where crews work metal, gold is refined there, and
// copper becomes weapons, or things for homes, crews and temples (copper-goods.js). Some of it can go missing on the way. Who is good at it is in workshops.js.
//
// Raw gold that nobody refines comes straight to the palace, as it always has. Copper that nobody works waits at the river.
import { CITY_SPOTS, PALACE_QUAY_X } from "../map/geography.js";
import { guardsAt } from "../medjay/escorts.js";
import { isHeldUp } from "../guilds/harbours.js";
import { furnaceBurns } from "../guilds/benefits.js";
import { boatsPassMonth, carryAway, comesInTime } from "./boats.js";
import { desertPace, desertRoadBrings } from "../roads/roads.js";
import { copperIsFound, richness, seamIdOf, seamOf } from "../mines/mines.js";
import { townFinishes } from "../growing-towns/store.js";
import { note, queueScene, recordDeed, shiftBond } from "./chronicle.js";
import { cityName, crewsOf, FULL_CREW } from "./city-crews.js";
import { doDeed } from "./feelings.js";
import { newGuest } from "./later.js";
import { withQuestions } from "./questions.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";
import { acaciaArrives, BURNS, burnForOneCrew, furnacesFed, HOTTER } from "./acacia.js";
import { giveOutGoods, platesPay } from "./copper-goods.js";
import { GOODS_NOTES } from "../text/copper-goods.js";
import { ACACIA_NOTES } from "../text/acacia.js";
import { linenArrives } from "./linen.js";
import { papyrusArrives, storesAreCounted } from "./papyrus.js";
import { METAL_SHOPS as SHOPS, practise, shopShare } from "./workshops.js";
import { CITIES } from "../text/cities.js";
import {
  ARMED,
  CRAFTSMEN,
  HERDER,
  LEADER,
  METAL_NOTES,
  QUALITY,
  RAIDED,
  REPORT,
  STOLEN,
} from "../text/metals.js";

// Where the track from each mine comes to the river.
const landing = (metal) => seamOf(metal).track.at(-1)[0];
export const LANDINGS = {
  get gold() {
    return landing("gold");
  },
  get copper() {
    return landing("copper");
  },
};

const CAN_WORK = { gold: 6, copper: 4 }; // what a full crew can work in a season
const REFINED = 1; // what a guild adds to the worth of raw gold, for each one of it
const HELPS_THE_ARMY = 1.5; // strength, out of five, if every soldier has the best weapons
const MOST_ARMED = 12; // hundreds of men
const HATES = 40; // how little a city's leader likes the pharaoh before a boat isn't safe there
const STEALS = 0.3; // how likely, for each such city that it passes
const RAIDS = 0.25;
const GUARDED = 0.2; // how much of that is left once Medjay ride along
const ASKS_TWICE = 5; // seasons before the herder comes back
const QUIET_AFTER = 4; // seasons between two scenes about missing metal
const WAGES = 1; // grain a season for the herders, and as much for the Medjay

const round = (number) => Math.round(number * 10) / 10;
const fill = (text, facts) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => (facts[name] === undefined ? whole : facts[name]));

// Missing in games saved before there was any copper.
function metals() {
  return (state.metals ??= { id: 0, loads: [], store: {}, heap: 0, arms: { men: 0, q: 0 } });
}
const look = () => state.metals || { loads: [], store: {}, heap: 0, arms: { men: 0, q: 0 } };

export const copperFound = () => !!look().found;
export const copperFromRock = (hands) => hands * richness("copper") * desertPace("copper");
export const mineCopper = (hands) =>
  round(copperFromRock(hands) * desertRoadBrings("copper") * townFinishes(seamIdOf("copper")));
export const loadsOnTheRiver = () => look().loads;
export const copperWaiting = () => look().heap;
export const metalIn = (city, metal) => look().store[city]?.[metal] || 0;
export const weapons = () => look().arms;

// All the copper there is, wherever it's waiting, and taking some of it.
export const copperHeld = () =>
  round(look().heap + Object.values(look().store).reduce((sum, here) => sum + (here.copper || 0), 0));
export function takeCopper(amount) {
  const { store } = metals();
  const fromHeap = Math.min(metals().heap, amount);
  metals().heap = round(metals().heap - fromHeap);
  amount -= fromHeap;
  for (const here of Object.values(store)) {
    const taken = Math.min(here.copper || 0, amount);
    here.copper = round((here.copper || 0) - taken);
    amount -= taken;
  }
}
export const inHundreds = (men) => Math.max(1, Math.round(men)) * 100;

const standing = (city) => !state.cities[city].dead && !state.cities[city].held;
const workersIn = (shop) => crewsOf(shop).filter((crew) => standing(crew.city));
// Copper is worked by two trades, so weapons and everything else are made of the same bars.
const workersOf = (metal) =>
  Object.keys(SHOPS)
    .filter((shop) => SHOPS[shop] === metal)
    .flatMap(workersIn);

export const qualityOf = (q) => QUALITY.find(([below]) => q < below)[1];

// What a crew will make this season of the metal that will have reached it. Once the season is over, nothing more comes.
export function shopMakes(crew, seasonIsOver) {
  const metal = SHOPS[crew.place];
  const coming = look()
    .loads.filter(
      (load) => !seasonIsOver && load.metal === metal && load.to === crew.city && comesInTime(load),
    )
    .reduce((sum, load) => sum + load.n, 0);
  const shared = (metalIn(crew.city, metal) + coming) / sameShop(crew);
  const used = Math.min(shared, (CAN_WORK[metal] * crew.men) / FULL_CREW);
  const share = shopShare(crew, crew.place);
  return { used: round(used), made: round(used * (metal === "gold" ? 1 + REFINED * share : 1)), share };
}

// Each furnace that has acacia to burn gets more out of the same bars. The first ones at work are the first to get it.
export function shopWillMake(shop) {
  let fed = furnacesFed();
  let total = 0;
  for (const other in SHOPS) {
    for (const crew of workersIn(other)) {
      const { used, made } = shopMakes(crew);
      const more = used >= 0.1 && fed-- > 0 ? round(made * HOTTER) : made;
      total += other === shop ? more : 0;
    }
  }
  return round(total);
}

// Two crews of one city share what comes there.
const sameShop = (crew) => {
  const all = workersOf(SHOPS[crew.place]).filter(({ city }) => city === crew.city);
  return all.length - all.indexOf(crew);
};

// The strength that weapons add to this many hundreds of soldiers.
export function weaponsHelp(men) {
  const { arms } = look();
  return arms.men && men ? Math.min(1, arms.men / men) * arms.q * HELPS_THE_ARMY : 0;
}

export const commanderOnWeapons = () =>
  weapons().men >= 1 ? " " + ARMED.find(([below]) => weapons().q < below)[1] : "";

// `q` is how sharp they are. Returns how many hundreds of men got one.
export function addWeapons(men, q) {
  const { arms } = metals();
  const before = arms.men;
  arms.q = (before * arms.q + men * q) / (before + men || 1);
  arms.men = round(Math.min(MOST_ARMED, before + men));
  return round(arms.men - before);
}
export function takeWeapons(men) {
  const { arms } = metals();
  const taken = round(Math.min(arms.men, men));
  arms.men = round(arms.men - taken);
  return taken;
}

// Spears break, and the dead leave theirs behind.
export function weaponsAfterBattle(won) {
  if (state.metals) {
    state.metals.arms.men = round(state.metals.arms.men * (won ? 0.8 : 0.5));
  }
}

export const TO_THE_PALACE = "palace";
export const goalOf = ({ to }) => (to === TO_THE_PALACE ? PALACE_QUAY_X : CITY_SPOTS[to].x);

export function newLoad(load) {
  const added = { id: ++metals().id, months: load.of, ...load };
  metals().loads.push(added);
  return added;
}
export function removeLoad(load) {
  metals().loads = metals().loads.filter((other) => other !== load);
}

// Papyrus sets out from a city, and metal from where the track to its mine reaches the river. What doesn't fit on one boat
// goes on another, and in the end by donkey (boats.js).
export function sendLoad(metal, amount, to, fromCity) {
  const from = fromCity === undefined ? LANDINGS[metal] : CITY_SPOTS[fromCity].x;
  for (let waiting = round(amount); waiting > 0;) {
    const { left, months, ...carried } = carryAway(metal, waiting, from, to);
    newLoad({ metal, to, from, of: months, ...carried });
    waiting = round(left);
  }
}

// For metal that comes to a city by itself, such as what divers have brought up. If nobody works it any more, it goes on
// from there as anything else would.
export function receive(metal, amount, city) {
  const store = (metals().store[city] ??= { gold: 0, copper: 0 });
  store[metal] = round((store[metal] || 0) + amount);
}

// Shares metal out among the crews who can work it. Returns what is left over.
function share(metal, amount) {
  let crews = workersOf(metal);
  const room = Object.fromEntries(crews.map((crew) => [crew.id, (CAN_WORK[metal] * crew.men) / FULL_CREW]));
  const each = {};
  for (; amount > 0.05 && crews.length; crews = crews.filter((crew) => room[crew.id] > 0.05)) {
    const part = amount / crews.length;
    for (const crew of crews) {
      const taken = Math.min(part, room[crew.id]);
      room[crew.id] -= taken;
      amount -= taken;
      each[crew.city] = (each[crew.city] || 0) + taken;
    }
  }
  return { each, left: Math.max(0, amount) };
}

// How much of this season's gold comes to the palace as it was dug. The rest is for the refiners.
export const goldForThePalace = (dug) =>
  state.metals || workersOf("gold").length ? share("gold", dug).left : dug;

// Which city, if any, helps itself to a load on its way past.
function whoStoleFrom(load) {
  const goal = CITY_SPOTS[load.to].x;
  const passed = CITIES.map((place, city) => city).filter((city) => {
    const { x } = CITY_SPOTS[city];
    return city !== load.to && standing(city) && (x - load.from) * (x - goal) < 0;
  });
  return passed.find(
    (city) => state.cities[city].bond < HATES && random() < STEALS * (metals().guard ? GUARDED : 1),
  );
}

function arrives(load) {
  if (load.metal === "papyrus") {
    papyrusArrives(load);
    return;
  }
  if (load.metal === "linen") {
    linenArrives(load);
    return;
  }
  if (load.metal === "acacia") {
    acaciaArrives(load);
    return;
  }
  const store = (metals().store[load.to] ??= { gold: 0, copper: 0 });
  const raid =
    load.metal === "copper" &&
    metals().herders === "angry" &&
    random() < RAIDS * (metals().guard || guardsAt("copper") ? GUARDED : 1);
  const thief = raid || load.n < 0.5 ? undefined : whoStoleFrom(load);
  if (raid || thief !== undefined) {
    const lost = Math.max(0.1, round(load.n * (0.25 + random() * 0.25)));
    const facts = { metal: load.metal, to: load.to, thief: thief ?? null, lost, left: load.n };
    load.n = round(load.n - lost);
    facts.came = load.n;
    // With nobody to write down what went on board, nobody knows that some of it is gone.
    if (!storesAreCounted()) {
      store[load.metal] = round(store[load.metal] + load.n);
      return;
    }
    note(
      fill(METAL_NOTES[raid ? "raided" : "stolen"], {
        ...facts,
        city: CITIES[load.to].n,
        thief: raid ? "" : CITIES[thief].n,
      }),
      "bad",
    );
    // Not every loss needs a hearing, and a new one replaces one that hasn't been heard yet.
    if (state.turn >= (metals().quiet || 0)) {
      metals().news = facts;
    }
  }
  store[load.metal] = round(store[load.metal] + load.n);
}

// Once a month, whatever the pharaoh is doing.
export function metalsMove() {
  if (!state.metals) {
    return;
  }
  state.metals.loads = boatsPassMonth(state.metals.loads);
  for (const load of state.metals.loads) {
    if (isHeldUp(load)) {
      continue; // the harbour is closed
    }
    load.months--;
    if (load.months <= 0) {
      arrives(load);
    }
  }
  state.metals.loads = state.metals.loads.filter((load) => load.months > 0);
}

// Returns whether somebody has come to say that metal is missing.
export function metalsAreMissed() {
  const facts = state.metals?.news;
  if (!facts || (state.away && state.away.king)) {
    return false;
  }
  delete state.metals.news;
  if (facts.thief !== null && !standing(facts.thief)) {
    return false;
  }
  state.metals.quiet = state.turn + QUIET_AFTER;
  queueScene(facts.thief === null ? donkeysStopped(facts) : boatIsLighter(facts));
  return true;
}

// As a season ends: the crews work what has reached them, and what was dug sets off. `dug` is gold and copper.
export function metalsPassSeason(dug) {
  if (!state.metals && !workersOf("gold").length) {
    return;
  }
  if (state.away && state.away.king) {
    // No months pass at court while the pharaoh is at war, but the boats still sail.
    for (let month = 0; month < MONTHS; month++) {
      metalsMove();
    }
  }
  const { store } = metals();
  for (const shop in SHOPS) {
    const metal = SHOPS[shop];
    for (const crew of workersIn(shop)) {
      workMetal(crew, shop, metal, store);
    }
  }
  sendOnWhatIsLeft(store);
  const gold = share("gold", dug.gold).each;
  for (const city in gold) {
    sendLoad("gold", gold[city], +city);
  }
  const copper = share("copper", dug.copper + metals().heap);
  metals().heap = round(copper.left);
  for (const city in copper.each) {
    sendLoad("copper", copper.each[city], +city);
  }
  if (metals().guard && metals().loads.some((load) => load.to !== TO_THE_PALACE)) {
    state.grain = Math.max(0, state.grain - WAGES);
  }
  if (dug.copper && metals().herders === "paid") {
    state.grain = Math.max(0, state.grain - WAGES);
  }
}

function workMetal(crew, shop, metal, store) {
  const { used, made: plain, share } = shopMakes(crew, true);
  if (used < 0.1) {
    return; // nothing to practise on
  }
  const hot = furnacesFed() > 0;
  const made = hot ? round(plain * HOTTER) : plain;
  if (hot) {
    burnForOneCrew();
    note(fill(ACACIA_NOTES.hotter, { city: cityName(crew), acacia: furnaceBurns(BURNS) }), "good");
  }
  store[crew.city][metal] = round(store[crew.city][metal] - used);
  const facts = { city: cityName(crew), craftsmen: CRAFTSMEN[shop] };
  if (metal === "gold") {
    bringGold(made);
    note(fill(METAL_NOTES.refined, { ...facts, raw: used, gold: made }), "good");
  } else if (shop === "crafts") {
    const what = giveOutGoods(made, share, crew.city);
    const gold = what === "abroad" ? platesPay(made, share) : 0;
    bringGold(gold);
    note(fill(GOODS_NOTES.made[what], { ...facts, copper: used, gold }), "good");
  } else {
    addWeapons(made, share); // a guild's are the sharpest
    note(fill(METAL_NOTES.made, { ...facts, quality: qualityOf(share), men: inHundreds(made) }), "good");
  }
  const better = practise(crew, shop);
  if (better) {
    note(fill((shop === "crafts" ? GOODS_NOTES : METAL_NOTES)[better], facts), "good");
  }
}

// Part of a gold is kept back until it makes a whole one, as at the mine.
export function bringGold(amount) {
  const total = Math.round(((state.dust || 0) + amount) * 100) / 100;
  state.gold += Math.floor(total);
  state.dust = Math.round((total % 1) * 100) / 100;
}

// The crew that a load was meant for has been sent somewhere else.
function sendOnWhatIsLeft(store) {
  for (const city in store) {
    const here = store[city];
    const worked = (metal) => workersOf(metal).some((crew) => crew.city === +city);
    if (here.gold && !worked("gold")) {
      bringGold(here.gold);
      note(fill(METAL_NOTES.asDug, { city: CITIES[city].n }));
      here.gold = 0;
    }
    if (here.copper && !worked("copper") && standing(+city)) {
      const { each, left } = share("copper", here.copper);
      here.copper = round(left);
      for (const goal in each) {
        sendLoad("copper", each[goal], +goal, +city);
      }
    }
  }
}

// ---- How copper is found ----

const says = (who, mood, text) => ({ who, mood, text });

export function copperPassSeason() {
  const { found, looking, herder } = look();
  if (found) {
    return;
  }
  if (looking) {
    if (looking <= state.turn) {
      queueScene(reportOnTheHill());
    }
  } else if (state.turn >= (herder ?? 2) && state.q.length < 3 && random() < 0.7) {
    queueScene(herderComes());
  }
}

export function herderComes() {
  const before = metals().herder !== undefined;
  const who = newGuest(HERDER.role, { f: 0 });
  metals().herder = state.turn + ASKS_TWICE;
  return withQuestions({
    who,
    mood: "calm",
    text: before ? HERDER.again : HERDER.open,
    asks: [HERDER.water, HERDER.why],
    opts: [
      {
        t: HERDER.send,
        sub: "Costs 2 grain",
        ok: () => state.grain >= 2,
        f: () => {
          state.grain -= 2;
          metals().looking = state.turn + 1;
          return says(who, "pleased", HERDER.sent);
        },
      },
      { t: HERDER.no, f: () => says(who, "calm", HERDER.gone) },
    ],
  });
}

const madeKnown = () => {
  metals().found = 1;
  copperIsFound();
  note(METAL_NOTES.found, "good");
};

export function reportOnTheHill() {
  return withQuestions({
    who: "vizier",
    mood: "pleased",
    text: REPORT.open,
    asks: [REPORT.what, REPORT.risk],
    opts: [
      {
        t: REPORT.pay,
        sub: "Costs 1 grain in each season that people dig there",
        f: () => {
          metals().herders = "paid";
          madeKnown();
          doDeed("You paid the desert herders for their water", { justice: 2, bread: 1 });
          return says("vizier", "pleased", REPORT.paid);
        },
      },
      {
        t: REPORT.dig,
        sub: "Costs 6 grain",
        ok: () => state.grain >= 6,
        f: () => {
          state.grain -= 6;
          metals().herders = "left";
          madeKnown();
          doDeed("You dug a well of your own and left the herders theirs", { justice: 1 });
          return says("vizier", "calm", REPORT.dug);
        },
      },
      {
        t: REPORT.take,
        unlike: "very gentle",
        sub: "Costs nothing, for now",
        f: () => {
          metals().herders = "angry";
          madeKnown();
          doDeed("You took the desert herders’ only well", { mercy: -2, justice: -2, wealth: 1 });
          return says("vizier", "hurt", REPORT.took);
        },
      },
    ],
  });
}

// ---- When some of it is missing ----

const pleaseMedjay = () => {
  metals().guard = 1;
};

export function boatIsLighter(facts) {
  const leader = "noble" + facts.thief;
  const words = (text) =>
    fill(text, {
      ...facts,
      city: CITIES[facts.to].n,
      thief: CITIES[facts.thief].n,
      noble: state.cities[facts.thief].noble.n,
    });
  return withQuestions({
    who: "vizier",
    mood: "hurt",
    text: words(STOLEN.open),
    asks: [{ ...STOLEN.captain, text: words(STOLEN.captain.text) }],
    opts: [
      { t: words(STOLEN.ask), f: () => leaderAnswers(facts, leader, words) },
      ...(metals().guard
        ? []
        : [
            {
              t: STOLEN.guard,
              sub: "Costs 1 grain in each season that a boat carries metal",
              f: () => {
                pleaseMedjay();
                return says("vizier", "calm", STOLEN.guarded);
              },
            },
          ]),
      { t: STOLEN.leave, f: () => says("vizier", "calm", words(STOLEN.left)) },
    ],
  });
}

function leaderAnswers(facts, leader, words) {
  const { thief, lost, metal, to } = facts;
  const admits = state.cities[thief].noble.honest > 0.5;
  const giveBack = (text) => {
    const store = (metals().store[to] ??= { gold: 0, copper: 0 });
    store[metal] = round(store[metal] + lost);
    note(words(METAL_NOTES[text]), "good");
  };
  const why = admits ? LEADER.why.admits : LEADER.why.denies;
  return withQuestions({
    who: leader,
    mood: admits ? "hurt" : "calm",
    text: admits ? LEADER.admits : LEADER.denies,
    asks: [{ t: LEADER.why.t, mood: admits ? "hurt" : "calm", text: why }],
    opts: admits
      ? [
          {
            t: LEADER.keep,
            unlike: "very harsh",
            f: () => {
              shiftBond(thief, 16);
              state.cities[thief].folk = Math.min(100, state.cities[thief].folk + 6);
              doDeed("You let a poor city keep what it had taken from you", { mercy: 2, bread: 1 });
              return says(leader, "pleased", LEADER.kept);
            },
          },
          {
            t: LEADER.back,
            f: () => {
              giveBack("returned");
              shiftBond(thief, -4);
              doDeed("You made a city give back what it had taken", { justice: 1 });
              return says(leader, "hurt", LEADER.sent);
            },
          },
        ]
      : [
          {
            t: words(LEADER.search),
            f: () => {
              giveBack("hidden");
              shiftBond(thief, -8);
              doDeed("You found out who was robbing your boats", { justice: 2, truth: 1 });
              return says(leader, "afraid", LEADER.searched);
            },
          },
          {
            t: LEADER.drop,
            f: () => {
              shiftBond(thief, 5);
              return says(leader, "pleased", LEADER.dropped);
            },
          },
        ],
  });
}

export function donkeysStopped(facts) {
  const words = (text) => fill(text, facts);
  return withQuestions({
    who: "vizier",
    mood: "afraid",
    text: words(RAIDED.open),
    asks: [RAIDED.many],
    opts: [
      {
        t: RAIDED.pay,
        sub: "Costs 1 grain in each season that people dig there",
        f: () => {
          metals().herders = "paid";
          doDeed("You paid the desert herders for their water", { justice: 1, bread: 1 });
          return says("vizier", "pleased", RAIDED.paid);
        },
      },
      {
        t: RAIDED.soldiers,
        unlike: "very generous, gentle",
        sub: "You need soldiers in the barracks",
        ok: () => state.at.barracks > 0,
        f: () => {
          metals().herders = "gone";
          recordDeed("thirst");
          doDeed("You drove the desert herders away from their well", { mercy: -3, justice: -2 });
          return says("vizier", "hurt", RAIDED.cleared);
        },
      },
      { t: RAIDED.leave, f: () => says("vizier", "calm", RAIDED.left) },
    ],
  });
}
