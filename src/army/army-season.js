// What happens to the companies as time passes: they eat, travel, get used to whoever leads them, and forget a pharaoh whom
// they never see. After a battle there are fewer of them, and they know more.
import {
  armyStore,
  AT_WAR,
  companies,
  companiesAt,
  feel,
  feelingOf,
  FULL_COMPANY,
  isStanding,
  leaderOf,
  menIn,
  NEW_LEADER,
  NEW_MEN,
  soldiersGuildAt,
  THEBES,
} from "./companies.js";
import { PAY } from "./character-text.js";
import { canPay, goldIsSent, growsLikeItsLeader, likesOf, lostByCharacter, shape } from "./character.js";
import { ARMY_NOTES } from "./text.js";
import { recruitsAreReady } from "./training.js";
import { capital, fill, menInWords, nameOfCity } from "./words.js";
import { CITY_SPOTS } from "../map/geography.js";
import { note } from "../rules/chronicle.js";
import { bringGold } from "../rules/metals.js";
import { pick, randInt, random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";

const A_LONG_WAY = 45; // further than this along the river takes two months
const FEWEST = 25; // fewer than this aren't a company any more
const GROW_BACK = 10; // men a season, in the city that trained them
const KNOWN_WELL = 55; // after this it takes longer
const KNOWN_ABROAD = 5; // companies, before neighbours send gifts

export const monthsTo = (from, to) => (Math.abs(CITY_SPOTS[from].x - CITY_SPOTS[to].x) > A_LONG_WAY ? 2 : 1);

export function sendCompany(company, to) {
  if (company.way || company.at === AT_WAR || company.at === to || !isStanding(to)) {
    return false;
  }
  const of = monthsTo(company.at, to);
  company.way = { from: company.at, months: of, of };
  company.at = to;
  note(
    fill(ARMY_NOTES.sent, {
      men: capital(menInWords(company)),
      from: nameOfCity(company.way.from),
      to: nameOfCity(to),
    }),
  );
  return true;
}

// It costs a unit of gold for each company, and it doesn't have to be done.
export function sendPay(city) {
  if (canPay(city)) {
    const gold = goldIsSent(city);
    note(fill(PAY.note, { gold, city: nameOfCity(city), Leader: capital(leaderOf(city).n) }));
  }
}

// Once they have new orders from somebody else, whoever led them before is only a man whom they used to know.
function meetTheirLeader(company) {
  const { n } = leaderOf(company.at);
  if (company.led !== n) {
    company.led = n;
    company.his = NEW_LEADER;
  }
}

// Every month, from src/matters/matters.js.
export function armyPassesMonth() {
  for (const company of companies()) {
    if (company.way && --company.way.months <= 0) {
      delete company.way;
      if (!isStanding(company.at)) {
        company.at = THEBES;
      }
      meetTheirLeader(company);
      note(
        fill(ARMY_NOTES.arrived, {
          men: capital(menInWords(company)),
          city: nameOfCity(company.at),
          leader: leaderOf(company.at).n,
        }),
      );
    }
  }
}

// `hungry` is whether the grain ran out this season.
export function armyPassesSeason(hungry) {
  if (!state.armies) {
    return;
  }
  if (!state.away) {
    companiesComeHome();
  }
  const store = armyStore();
  if (store.reign !== state.reign) {
    store.reign = state.reign;
    // They followed your father, or whoever it was, and don't know you yet.
    store.companies.forEach((company) => (company.you = company.you * 0.4 + NEW_MEN * 0.6));
  }
  recruitsAreReady();
  leaveLostCities();
  if (hungry && store.companies.length) {
    note(ARMY_NOTES.hungry, "bad");
  }
  store.companies.forEach((company) => companyPassesSeason(company, hungry));
  tooFewAreLeft();
  someoneNotices();
  neighboursSendGifts();
}

function companyPassesSeason(company, hungry) {
  if (company.at === AT_WAR || company.way) {
    return;
  }
  meetTheirLeader(company);
  const { person } = leaderOf(company.at);
  // They get used to whoever treats them well enough, and sooner to somebody who goes first.
  const liked = likesOf(company.at) + (is(person, "brave") ? 1 : 0) - (is(person, "timid", true) ? 2 : 0);
  growsLikeItsLeader(company);
  feel(company, {
    his: liked < 0 ? liked : company.his < 90 ? liked * (company.his > KNOWN_WELL ? 0.4 : 1) : 0,
    you: company.you > 36 ? -1.5 : 0,
  });
  if (hungry) {
    company.hungry = state.turn;
    company.men -= randInt(5, 15);
    feel(company, { you: -12, his: is(person, "grasping") ? -4 : 3 });
    return;
  }
  const guild = soldiersGuildAt(company.home);
  if (company.at === company.home && guild?.how === "thriving") {
    company.men = Math.min(FULL_COMPANY, company.men + GROW_BACK);
  }
}

function leaveLostCities() {
  for (const city of citiesWithSoldiers().filter((one) => !isStanding(one))) {
    note(fill(ARMY_NOTES.lostCity, { city: nameOfCity(city) }), "bad");
    for (const company of companiesAt(city)) {
      company.at = THEBES;
      company.men -= randInt(15, 40);
    }
  }
}

function tooFewAreLeft() {
  const store = armyStore();
  for (const company of store.companies.filter(({ men }) => men < FEWEST)) {
    note(fill(ARMY_NOTES.gone, { men: menInWords(company) }), "bad");
  }
  store.companies = store.companies.filter(({ men }) => men >= FEWEST);
}

// A sign, once for each leader, that the men are more his than yours. The record never says so outright.
function someoneNotices() {
  const { saw } = armyStore();
  for (const city of citiesWithSoldiers()) {
    const here = companiesAt(city);
    const { you, his } = feelingOf(here);
    const leader = leaderOf(city).n;
    if (his > you && saw[city] !== leader && random() < 0.6) {
      saw[city] = leader;
      note(fill(pick(ARMY_NOTES.hint), { city: nameOfCity(city), leader, Leader: capital(leader) }), "odd");
      return;
    }
  }
}

export const citiesWithSoldiers = () => [
  ...new Set(
    companies()
      .filter((company) => !company.way && company.at !== AT_WAR)
      .map(({ at }) => at),
  ),
];

function neighboursSendGifts() {
  if (state.season === 2 && companies().length >= KNOWN_ABROAD) {
    const gold = 1 + Math.floor(companies().length / KNOWN_ABROAD);
    bringGold(gold);
    note(fill(ARMY_NOTES.gifts, { gold }), "good");
  }
}

// How much less likely it is that somebody marches on a country with this many soldiers.
export const armyKeepsPeace = () => Math.min(0.03, companies().length * 0.005);

// ---- War ----

// Those at Thebes go abroad with the commander, and come home with him.
export function companiesMarch() {
  companiesAt(THEBES).forEach((company) => {
    company.at = AT_WAR;
    company.abroad = state.turn;
  });
}
export const companiesAbroad = () => companies().filter((company) => company.at === AT_WAR);
export function companiesComeHome() {
  companiesAbroad().forEach((company) => (company.at = THEBES));
}

// `ledBy` is "you" if the pharaoh stood there with them. Returns how many of them died.
export function afterTheBattle(list, won, ledBy) {
  let dead = 0;
  for (const company of list) {
    const lost = Math.min(
      company.men,
      (won ? randInt(3, 12) : randInt(18, 40)) + lostByCharacter(company, won),
    );
    dead += lost;
    company.men -= lost;
    company.fights++;
    shape(company, { brothers: 3 });
    company.q = Math.max(0.3, company.q - 0.05); // spears break
    feel(company, ledBy === "you" ? { you: won ? 16 : 6, his: -4 } : { you: won ? 1 : -6, his: won ? 9 : 2 });
  }
  if (state.armies) {
    tooFewAreLeft();
  }
  return dead;
}
