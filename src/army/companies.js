// The companies of soldiers that the soldiers' guilds have trained: who they are, where they stand and who leads them. What
// happens to them as time passes is in army-season.js. How they feel is never shown to the player as a number.
//
// A company at Thebes is under the commander at court. Anywhere else it's under the leader of that city.
import { guildOf } from "../guilds/guilds.js";
import { state } from "../rules/state.js";
import { nameOfPost } from "../rules/people-names.js";
import { slidersOf } from "../rules/sliders.js";
import { CITIES } from "../text/cities.js";

export const THEBES = CITIES.findIndex((place) => place.id === "wst");
export const FULL_COMPANY = 100;
export const AT_WAR = "war"; // where a company is while the army is abroad
export const NEW_LEADER = 12; // how much men think of somebody who has only just begun to lead them
export const NEW_MEN = 42; // what they think of a pharaoh whom they've never seen
const VETERANS = 1; // battles

const clamp = (value) => Math.max(0, Math.min(100, value));

// Missing in games saved before there were companies.
export const companies = () => state.armies?.companies || [];
export const trainingNow = () => state.armies?.training || [];
export function armyStore() {
  return (state.armies ??= { id: 0, companies: [], training: [], reign: state.reign, saw: {} });
}

export function addCompany(kind, home, more = {}) {
  const store = armyStore();
  const company = {
    id: ++store.id,
    kind, // "spear", "bow" or "nubian"
    home,
    at: home,
    men: FULL_COMPANY,
    q: 0.4, // how good their weapons are, from 0 to 1
    fights: 0,
    you: NEW_MEN, // what they think of the pharaoh
    his: NEW_LEADER, // and of whoever leads them
    led: leaderOf(home).n,
    ...more,
  };
  store.companies.push(company);
  return company;
}

export const companyById = (id) => companies().find((company) => company.id === id);
// Those who are really there. One that is on the river, or abroad, isn't anywhere yet.
export const companiesAt = (city) => companies().filter((company) => company.at === city && !company.way);
export const onTheRiver = () => companies().filter((company) => company.way);
export const isVeteran = (company) => company.fights >= VETERANS;
export const shoots = (company) => company.kind !== "spear";
export const menIn = (list) => list.reduce((sum, company) => sum + company.men, 0);

export function feel(company, { you = 0, his = 0 }) {
  company.you = clamp(company.you + you);
  company.his = clamp(company.his + his);
}

// Whoever leads the men who stand in a city: { who, n, person, city }.
export function leaderOf(city) {
  if (city === THEBES || city === AT_WAR) {
    const person = state.pers.general || {};
    return {
      who: "general",
      n: nameOfPost("general"),
      person: { ...person, tr: slidersOf(person) },
      city: THEBES,
    };
  }
  const { noble } = state.cities[city];
  return { who: "noble" + city, n: noble.n, f: noble.f, person: { ...noble, tr: slidersOf(noble) }, city };
}
export const isStanding = (city) => !state.cities[city].dead && !state.cities[city].held;

// What the men who are here think, weighed by how many there are.
export function feelingOf(list) {
  const men = menIn(list) || 1;
  const mean = (what) => list.reduce((sum, company) => sum + company[what] * company.men, 0) / men;
  return { you: mean("you"), his: mean("his") };
}

export const soldiersGuildAt = (city) =>
  (state.cityCrews || []).map(guildOf).find((guild) => guild?.trade === "soldiers" && guild.city === city);

// The hundreds that could march from Thebes: the crews in the barracks, and the companies that stand there.
export const hundredsToMarch = () =>
  state.at.barracks + Math.round(menIn(companiesAt(THEBES)) / FULL_COMPANY);

const EATS = 1; // grain a season, for a hundred men
export const soldiersEat = () => Math.round((menIn(companies()) / FULL_COMPANY) * EATS);

// ---- In a battle ----

const WORTH = { spear: 0.4, bow: 0.36, nubian: 0.5 }; // for each full company, where a battle is counted from 1 to 5
const BETTER_WEAPONS = 0.5;
const VETERANS_WORTH = 1.2;

export const strengthOfCompanies = (list) =>
  list.reduce(
    (sum, company) =>
      sum +
      WORTH[company.kind] *
        (company.men / FULL_COMPANY) *
        (0.75 + BETTER_WEAPONS * company.q) *
        (isVeteran(company) ? VETERANS_WORTH : 1),
    0,
  );

// What kind of army it is, besides how big: "both" kinds, or a hole where spears or bows should be. One company alone is
// too small for anybody to look for a hole in it.
export function mixOf(list) {
  const bows = list.some(shoots);
  const spears = list.some((company) => !shoots(company));
  return bows && spears ? "both" : list.length < 2 ? null : bows ? "noSpears" : "noBows";
}
// Men who have seen a battle don't run from the next one, if there are enough of them to be looked at by the others.
export const steadyMen = (list) => list.length > 0 && menIn(list.filter(isVeteran)) * 2 >= menIn(list);
