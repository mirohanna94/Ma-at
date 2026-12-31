// Wild animals that come after people. Crocodiles, hippos and hyenas come to the fields, each in its own season, and lions to
// the mines and to the walls of a city. First they gather, for a month or more, where anybody can see them on the map, and
// whoever likes the pharaoh comes and says so (src/events/animal-warnings.js). If nobody does anything, they strike. A few
// soldiers nearby are enough to keep them off, but those who are sent to one place can't be at another in the same season. In
// a long peace without any, the animals get bolder. The numbers and simulated games are in ideas/wildlife/README.md.
import { AT_WAR, companies, companiesAt, strengthOfCompanies } from "../army/companies.js";
import { ENOUGH_RIDERS, ridersGuard, ridersReady } from "../horses/horses.js";
import { clamp } from "../lib/maths.js";
import { CITY_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { ANSWERS, ATTACKS, HUNTS, SIGNS, WHERE, WHY } from "../text/animal-attacks.js";
import { CITIES } from "../text/cities.js";
import { goHunting, tellOfHunt } from "./animal-hunts.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { crewsAt } from "./city-crews.js";
import { peopleDie } from "./deaths.js";
import { doDeed } from "./feelings.js";
import { pleaseCity } from "./moods.js";
import { deedPullsKing } from "./nature.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import { FIELDS } from "./work.js";

const FIRST_TURN = 4;
const SEASONS_BETWEEN = 2;
const CHANCE = 0.12; // that they gather somewhere in a season, when they aren't bold at all
const BOLD_CHANCE = 0.14; // and this much more when they are as bold as they get
const SECOND = 0.4; // in the same season they gather at a second place as well, or
const BOLD_SECOND = 0.2; // more often when they're bold
const MONTHS_FIRST = [2, 3]; // how long they gather before they strike
const BOLDER = 0.13; // each season without any soldiers in Egypt
const TAMED = 0.3; // each season with enough of them
const ENOUGH = 0.36; // the strength of one company, which is enough for one place
const CREW_HELPS = 0.3; // for each hundred in the barracks, who are sent wherever they're needed
const NEARBY = 16; // along the river: companies in the next city come over, but they come late
const IN_THE_FIELDS = ["crocodile", "hippo", "hyena"]; // in the flood, at planting and in the harvest
const EATEN = 3; // grain, by hippos and hyenas
export const STAYING_HOME = 2; // grain, for people who can't work while the animals are there
export const HUNTERS = { gold: 1 };
const HUNT = { hurt: 0.2, seasons: 2 };

// Missing in games saved before the animals came: `bold` 0 to 1, `last` the turn they last gathered, `near` where they are
// gathering, `now` where they have come or were driven off, and `sent` how many places soldiers were sent to this season.
const NOTHING = () => ({
  bold: 0,
  last: 0,
  count: 0,
  near: [],
  now: [],
  came: {},
  sent: { turn: 0, many: 0 },
});
export function beastStore() {
  if (!state.beasts?.near) {
    state.beasts = { ...NOTHING(), ...state.beasts, now: [] };
  }
  return state.beasts;
}
export const beastsNow = () =>
  (state.beasts?.near ? state.beasts.now : []).filter((attack) => attack.turn === state.turn);
export const gatherings = () => state.beasts?.near ?? [];
// Lions go round it and nobody was there to stop them, so everybody stays inside until the season is over.
export const isCircled = (city) =>
  beastsNow().some((now) => now.kind === "walls" && now.alone && now.city === city);

// Each hundred men from the barracks, each company and the riders can go to one place in a season.
const atHome = () => companies().filter((company) => company.at !== AT_WAR && !company.way);
const parties = () =>
  (state.away ? 0 : Math.ceil(state.at.barracks || 0)) +
  atHome().length +
  (ridersReady() >= ENOUGH_RIDERS ? 1 : 0);
const sentOut = () => (state.beasts?.sent?.turn === state.turn ? state.beasts.sent.many : 0);
export const canSendSoldiers = () => parties() > sentOut();
export const allAreOut = () => parties() > 0 && !canSendSoldiers();
// How much of them is still at home to watch over anything.
const stillHere = () => (parties() ? clamp(1 - sentOut() / parties(), 0, 1) : 1);

const barracks = () => (state.away ? 0 : (state.at.barracks || 0) * CREW_HELPS);
const enough = (strength) => clamp(strength, 0, 1);

// How well all of Egypt is watched over, from 0 to 1.
export const watchOverEgypt = () =>
  enough(barracks() + ridersGuard() + strengthOfCompanies(atHome()) / ENOUGH / 2) * stillHere();
// And one place: by the companies that stand there, those in the next city, the border guards, and the men in the barracks.
export function watchOver(x, city) {
  const nearby = atHome().filter(
    (company) => company.at !== city && Math.abs(CITY_SPOTS[company.at].x - x) < NEARBY,
  );
  const border = crewsAt("border") && Math.abs(WORK_SPOTS.border[0] - x) < NEARBY ? 0.5 : 0;
  const here = strengthOfCompanies(companiesAt(city)) / ENOUGH;
  const others = strengthOfCompanies(nearby) / ENOUGH / 2 + barracks() + ridersGuard();
  return enough(here + border + others * stillHere());
}

const standing = () =>
  state.cities.map((_, i) => i).filter((i) => !state.cities[i].dead && !state.cities[i].held);
const nearestCity = (x) =>
  standing().sort((one, other) => Math.abs(CITY_SPOTS[one].x - x) - Math.abs(CITY_SPOTS[other].x - x))[0];

// Where they could come this season: in the fields always, and at a mine only when somebody works there.
function placesToCome() {
  const fields = FIELDS.map((place) => ({ kind: IN_THE_FIELDS[state.season], place }));
  const mines = Object.keys(WHERE)
    .filter((place) => state.at[place] > 0)
    .map((place) => ({ kind: "mine", place }));
  const walls = standing().map((city) => ({ kind: "walls", place: "city", city }));
  const taken = gatherings();
  const free = (spot) =>
    !taken.some(
      (other) => other.place === spot.place && (other.city === spot.city || spot.city === undefined),
    );
  return [fields, fields, mines, walls].map((list) => list.filter(free)).filter((list) => list.length);
}

const words = (dead) => (dead === 10 ? "ten people" : dead === 20 ? "twenty people" : `${dead} people`);
const capital = (text) => text[0].toUpperCase() + text.slice(1);
export function fillAttack(text, { city, place, dead = 0 }) {
  const facts = { city: CITIES[city].n, where: WHERE[place], dead: words(dead), Dead: capital(words(dead)) };
  const told = text.replace(/\{(\w+)\}/g, (_, name) => facts[name]);
  return state.cities[city].noble.f ? told.replace("my wife says", "my husband says") : told;
}

export function animalsPassSeason() {
  const store = beastStore();
  store.now = [];
  const watch = watchOverEgypt();
  store.bold = clamp(store.bold + (1 - watch) * BOLDER - watch * TAMED, 0, 1);
  if (
    state.turn < FIRST_TURN ||
    state.turn - store.last < SEASONS_BETWEEN ||
    !standing().length ||
    random() > CHANCE + store.bold * BOLD_CHANCE
  ) {
    return;
  }
  animalsGather(pick(pick(placesToCome())));
  if (random() < SECOND + store.bold * BOLD_SECOND) {
    animalsGather(pick(pick(placesToCome())));
  }
}

// They come and look, and wait. Everybody who watches the map can see it.
export function animalsGather({ kind, place, city }) {
  const store = beastStore();
  const x = city === undefined ? WORK_SPOTS[place][0] : CITY_SPOTS[city].x;
  const gathering = {
    id: ++store.count,
    kind,
    place,
    city: city ?? nearestCity(x),
    since: state.turn,
    months: 0,
    due: randInt(...MONTHS_FIRST),
  };
  store.near.push(gathering);
  store.last = state.turn;
  return gathering;
}

// Call once a month. `closing` is for the months of the last season that the pharaoh didn't use: whatever has only just begun
// to gather waits for the new season.
export function animalsPassMonth(closing = false) {
  for (const gathering of [...gatherings()]) {
    if ((closing && gathering.since === state.turn) || ++gathering.months < gathering.due) {
      continue;
    }
    if (gathering.kept) {
      theyGoAway(gathering);
      note(fillAttack(ANSWERS.keep.over, gathering));
    } else {
      animalsCome(gathering);
    }
  }
}

function theyGoAway(gathering) {
  const store = beastStore();
  store.near = store.near.filter((other) => other !== gathering);
}

// From gathering to striking, or to running away from soldiers. The map goes on drawing it by its id.
function onTheMap(attack, more) {
  const store = beastStore();
  theyGoAway(attack);
  const now = { ...attack, id: attack.id ?? ++store.count, turn: state.turn, ...more };
  store.now.push(now);
  return now;
}

export function animalsCome({ city, ...where }) {
  const store = beastStore();
  const { kind, place } = where;
  const x = kind === "walls" ? CITY_SPOTS[city].x : WORK_SPOTS[place][0];
  const near = city ?? nearestCity(x);
  const text = ATTACKS[kind];
  const gathering = store.near.find(({ id }) => id === where.id);
  if (gathering) {
    theyGoAway(gathering);
  }
  if (random() < watchOver(x, near)) {
    const attack = onTheMap({ ...where, city: near }, { met: 1 }); // there are soldiers in front of them
    store.bold = Math.max(0, store.bold - 0.2);
    note(fillAttack(text.stopped, attack), "good");
    return;
  }
  const attack = onTheMap({ ...where, city: near }, { alone: 1 }); // nobody goes near them until the season is over
  const dead = peopleDie(random() < 0.3 + store.bold * 0.3 ? 20 : 10, state.at[place] > 0 ? place : null);
  pleaseCity(attack.city, attack.told ? -8 : -3);
  spoil(attack);
  if (!dead) {
    note(fillAttack(text.lucky, attack) + " " + text.loss, "bad");
    return;
  }
  note(fillAttack(text.dead, { ...attack, dead }) + " " + text.loss, "bad");
  const again = store.came[kind];
  store.came[kind] = 1;
  if (state.q.length < 2) {
    queueScene(theyAskForHelp({ ...attack, dead }, attack, again));
  }
}

// What is lost besides people.
function spoil({ kind, city }) {
  if (kind === "crocodile" && state.feluccas) {
    state.feluccas.n = Math.max(0, state.feluccas.n - 1);
  } else if (kind === "hippo" || kind === "hyena") {
    state.grain = Math.max(0, state.grain - EATEN);
  } else if (kind === "mine") {
    state.gold = Math.max(0, state.gold - 1);
  } else if (kind === "walls") {
    pleaseCity(city, -5);
  }
}

// ---- What can be done while they are only gathering ----

export function sendSoldiers() {
  const store = beastStore();
  store.sent = { turn: state.turn, many: sentOut() + 1 };
}

export function driveOff(gathering) {
  const store = beastStore();
  sendSoldiers();
  onTheMap(gathering, { met: 1 });
  store.bold = Math.max(0, store.bold - 0.25);
  pleaseCity(gathering.city, 12);
  shiftLoyalty("army", 1);
}

// Gives the attack or the gathering, with how the hunt goes in `hunt`.
export function payHunters(attack) {
  const store = beastStore();
  state.gold -= HUNTERS.gold;
  const hunt = goHunting(attack);
  if (!hunt.won) {
    return Object.assign(attack, { hunt });
  }
  store.bold = Math.max(0, store.bold - 0.15);
  return store.now.includes(attack) ? Object.assign(attack, { hunt, alone: 0 }) : onTheMap(attack, { hunt });
}
export const canPayHunters = () => state.gold >= HUNTERS.gold;

// Nobody goes there until the animals have lost interest, and they have to be fed without having worked.
export function keepAway(gathering) {
  state.grain -= STAYING_HOME;
  gathering.kept = 1;
  beastStore().bold = Math.min(1, beastStore().bold + 0.05);
}
export const canKeepAway = () => state.grain >= STAYING_HOME;

export const huntersGo = ({ kind }) =>
  HUNTS.starts[kind === "crocodile" || kind === "hippo" ? "river" : "land"];

function theyAskForHelp(attack, shown, again) {
  const store = beastStore();
  const teller = attack.told && whoWarned ? whoWarned(attack) : null;
  const who = teller?.who ?? "noble" + attack.city;
  const said = (text) => fillAttack(text, attack);
  const gone = () => {
    const now = store.now.find(({ id }) => id === shown.id);
    if (now) {
      now.met = 1;
    }
  };
  const { soldiers, hunt, pay, wait } = ANSWERS;
  const answers = [
    {
      t: soldiers.t,
      ok: canSendSoldiers,
      f: () => {
        gone();
        sendSoldiers();
        store.bold = Math.max(0, store.bold - 0.4);
        pleaseCity(attack.city, 12);
        shiftLoyalty("army", 2);
        doDeed(said(soldiers.deed), { mercy: 1, justice: 1 });
        note(said(soldiers.note), "good");
        return { who, mood: "pleased", text: said(soldiers.text) };
      },
    },
    {
      t: hunt.t,
      unlike: "timid",
      sub: "You could be hurt",
      f: () => {
        const now = store.now.find(({ id }) => id === shown.id);
        const look = now && { hunt: now.id }; // seen first, and heard of afterwards
        if (now) {
          Object.assign(now, { hunt: { won: 1, killed: 1, dead: 0 }, alone: 0 });
        }
        store.bold = Math.max(0, store.bold - 0.4);
        pleaseCity(attack.city, 16);
        shiftLoyalty("army", 4);
        deedPullsKing("hunts");
        doDeed(said(hunt.deed), { mercy: 1 });
        if (random() < HUNT.hurt) {
          state.king.left -= HUNT.seasons;
          state.king.hurt = 1;
          note(said(hunt.hurt), "bad");
          state.q.unshift({ who, look, mood: "afraid", text: said(hunt.lost) });
          return null;
        }
        note(said(hunt.note), "good");
        state.q.unshift({ who, look, mood: "pleased", text: said(hunt.won) });
        return null;
      },
    },
    {
      t: pay.t,
      sub: `Costs ${HUNTERS.gold} gold`,
      ok: () => state.gold >= HUNTERS.gold,
      f: () => {
        doDeed(said(pay.deed), { mercy: 1 });
        const hunted = payHunters(store.now.find(({ id }) => id === shown.id) ?? shown);
        const again = (done) =>
          answers.map((answer) => ({
            ...answer,
            f: () => {
              done();
              return answer.f();
            },
          }));
        state.q.unshift(tellOfHunt(who, hunted, said, again));
        return { who, mood: "calm", text: said(huntersGo(attack)) };
      },
    },
    {
      t: wait.t,
      f: () => {
        store.bold = Math.min(1, store.bold + 0.15);
        pleaseCity(attack.city, -6);
        doDeed(said(wait.deed), { mercy: -1 });
        note(said(wait.note), "bad");
        return { who, mood: "hurt", text: said(wait.text) };
      },
    },
  ];
  const back = (text) => ({ who, mood: "calm", text, opts: answers });
  const why = {
    t: WHY.t,
    f: () => back(allAreOut() ? WHY.out : canSendSoldiers() ? WHY.some : WHY.none),
  };
  const signs = {
    t: SIGNS.t,
    f: () => back(SIGNS[attack.kind] + (attack.silent ? " " + SIGNS.silent : "")),
  };
  return {
    who,
    mood: "afraid",
    text: said(teller?.text ?? ATTACKS[attack.kind][again ? "again" : "come"]),
    opts: [attack.told ? why : signs, ...answers],
  };
}

// Whoever warned the pharaoh comes back himself. src/events/animal-warnings.js knows who that was and what he says.
let whoWarned = null;
export const onWarned = (named) => (whoWarned = named);
