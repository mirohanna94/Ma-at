// Wild animals that come after people. Crocodiles, hippos and hyenas come to the fields, each in its own season, and lions to
// the mines and to the walls of a city. A few soldiers nearby are enough to keep them off. In a long peace without any, the
// animals get bolder every season. The numbers and what simulated games showed are in ideas/wildlife/README.md.
import { AT_WAR, companies, companiesAt, strengthOfCompanies } from "../army/companies.js";
import { ridersGuard } from "../horses/horses.js";
import { clamp } from "../lib/maths.js";
import { CITY_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { ANSWERS, ATTACKS, WHERE, WHY } from "../text/animal-attacks.js";
import { CITIES } from "../text/cities.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { crewsAt } from "./city-crews.js";
import { peopleDie } from "./deaths.js";
import { doDeed } from "./feelings.js";
import { pleaseCity } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { FIELDS } from "./work.js";

const FIRST_TURN = 4;
const SEASONS_BETWEEN = 3;
const CHANCE = 0.05; // in a season, when they aren't bold at all
const BOLD_CHANCE = 0.2; // and this much more when they are as bold as they get
const BOLDER = 0.13; // each season without any soldiers in Egypt
const TAMED = 0.3; // each season with enough of them
const ENOUGH = 0.36; // the strength of one company, which is enough for one place
const CREW_HELPS = 0.3; // for each hundred in the barracks, who are sent wherever they're needed
const NEARBY = 16; // along the river: companies in the next city come over, but they come late
const IN_THE_FIELDS = ["crocodile", "hippo", "hyena"]; // in the flood, at planting and in the harvest
const HUNTERS = { gold: 1, win: 0.7 };
const HUNT = { hurt: 0.2, seasons: 2 };

// Missing in games saved before the animals came: `bold` 0 to 1, `last` the turn they last came, `now` where they are.
export const beastStore = () => (state.beasts ??= { bold: 0, last: 0, now: null, came: {} });
export const beastsNow = () => (state.beasts?.now?.turn === state.turn ? state.beasts.now : null);
// Lions go round it and nobody was there to stop them, so everybody stays inside until the season is over.
export const isCircled = (city) => {
  const now = beastsNow();
  return !!now && now.kind === "walls" && !!now.alone && now.city === city;
};

const barracks = () => (state.away ? 0 : (state.at.barracks || 0) * CREW_HELPS);
const enough = (strength) => clamp(strength, 0, 1);
const atHome = () => companies().filter((company) => company.at !== AT_WAR && !company.way);

// How well all of Egypt is watched over, from 0 to 1.
export const watchOverEgypt = () =>
  enough(barracks() + ridersGuard() + strengthOfCompanies(atHome()) / ENOUGH / 2);
// And one place: by the companies that stand there, those in the next city, the border guards, and the men in the barracks.
export function watchOver(x, city) {
  const nearby = atHome().filter(
    (company) => company.at !== city && Math.abs(CITY_SPOTS[company.at].x - x) < NEARBY,
  );
  const border = crewsAt("border") && Math.abs(WORK_SPOTS.border[0] - x) < NEARBY ? 0.5 : 0;
  return enough(
    strengthOfCompanies(companiesAt(city)) / ENOUGH +
      strengthOfCompanies(nearby) / ENOUGH / 2 +
      border +
      barracks() +
      ridersGuard(),
  );
}
export const canSendSoldiers = () => barracks() > 0 || atHome().length > 0;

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
  return [fields, fields, mines, walls].filter((list) => list.length);
}

const words = (dead) => (dead === 10 ? "ten people" : dead === 20 ? "twenty people" : `${dead} people`);
const capital = (text) => text[0].toUpperCase() + text.slice(1);
function fill(text, { city, place, dead = 0 }) {
  const facts = { city: CITIES[city].n, where: WHERE[place], dead: words(dead), Dead: capital(words(dead)) };
  const told = text.replace(/\{(\w+)\}/g, (_, name) => facts[name]);
  return state.cities[city].noble.f ? told.replace("my wife says", "my husband says") : told;
}

export function animalsPassSeason() {
  const store = beastStore();
  store.now = null;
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
  animalsCome(pick(pick(placesToCome())));
}

export function animalsCome({ kind, place, city }) {
  const store = beastStore();
  const x = city === undefined ? WORK_SPOTS[place][0] : CITY_SPOTS[city].x;
  const attack = { kind, place, city: city ?? nearestCity(x), turn: state.turn };
  store.now = attack;
  store.last = state.turn;
  const text = ATTACKS[kind];
  if (random() < watchOver(x, attack.city)) {
    attack.met = 1; // there are soldiers in front of them
    store.bold = Math.max(0, store.bold - 0.2);
    note(fill(text.stopped, attack), "good");
    return;
  }
  attack.alone = 1; // nobody goes near them until the season is over
  const dead = peopleDie(random() < 0.3 + store.bold * 0.3 ? 20 : 10, state.at[place] > 0 ? place : null);
  pleaseCity(attack.city, -3);
  if (!dead) {
    note(fill(text.lucky, attack), "bad");
    return;
  }
  note(fill(text.dead, { ...attack, dead }), "bad");
  const again = store.came[kind];
  store.came[kind] = 1;
  if (state.q.length < 2) {
    queueScene(theyAskForHelp({ ...attack, dead }, again));
  }
}

function theyAskForHelp(attack, again) {
  const store = beastStore();
  const who = "noble" + attack.city;
  const said = (text) => fill(text, attack);
  const gone = () => {
    if (store.now) {
      store.now.met = 1;
    }
  };
  const { soldiers, hunt, pay, wait } = ANSWERS;
  const answers = [
    {
      t: soldiers.t,
      ok: canSendSoldiers,
      f: () => {
        gone();
        store.bold = Math.max(0, store.bold - 0.4);
        pleaseCity(attack.city, 6);
        shiftLoyalty("army", 2);
        doDeed(said(soldiers.deed), { mercy: 1, justice: 1 });
        note(said(soldiers.note), "good");
        return { who, mood: "pleased", text: said(soldiers.text) };
      },
    },
    {
      t: hunt.t,
      sub: "You could be hurt",
      f: () => {
        gone();
        store.bold = Math.max(0, store.bold - 0.4);
        pleaseCity(attack.city, 9);
        shiftLoyalty("army", 4);
        doDeed(said(hunt.deed), { mercy: 1 });
        if (random() < HUNT.hurt) {
          state.king.left -= HUNT.seasons;
          state.king.hurt = 1;
          note(said(hunt.hurt), "bad");
          return { who, mood: "afraid", text: said(hunt.lost) };
        }
        note(said(hunt.note), "good");
        return { who, mood: "pleased", text: said(hunt.won) };
      },
    },
    {
      t: pay.t,
      sub: `Costs ${HUNTERS.gold} gold`,
      ok: () => state.gold >= HUNTERS.gold,
      f: () => {
        state.gold -= HUNTERS.gold;
        doDeed(said(pay.deed), { mercy: 1 });
        if (random() < HUNTERS.win) {
          gone();
          store.bold = Math.max(0, store.bold - 0.15);
          pleaseCity(attack.city, 4);
          note(said(pay.note), "good");
          return { who, mood: "calm", text: said(pay.won) };
        }
        note(said(pay.failed), "bad");
        return { who, mood: "afraid", text: said(pay.lost) };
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
  const why = {
    t: WHY.t,
    f: () => ({ who, mood: "calm", text: canSendSoldiers() ? WHY.some : WHY.none, opts: answers }),
  };
  return {
    who,
    mood: "afraid",
    text: said(ATTACKS[attack.kind][again ? "again" : "come"]),
    opts: [why, ...answers],
  };
}
