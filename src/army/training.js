// What a soldiers' guild makes of what the pharaoh gives it. Grain feeds the men while they learn, copper makes spearmen,
// acacia makes archers, and only a friend of Kush gets archers from there. A guild can train both at once, and two cities
// with a guild each train an army each.
import {
  addCompany,
  armyStore,
  companies,
  isStanding,
  leaderOf,
  soldiersGuildAt,
  trainingNow,
} from "./companies.js";
import { TRAINING } from "./text.js";
import { guildPower, guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { nubia } from "../lands/nubia.js";
import { copperHeld, takeCopper, takeWeapons, weapons } from "../rules/metals.js";
import { note } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

export const KINDS = ["spear", "bow", "nubian"];
export const COSTS = {
  spear: { grain: 3, copper: 1 },
  bow: { grain: 3, acacia: 1 },
  nubian: { grain: 3, acacia: 0.5, gold: 1 },
};
export const MOST_FROM_A_GUILD = 5;
const AT_ONCE = { thriving: 2, struggling: 1 };
const PLAIN_WEAPONS = 0.35;
const FRIEND_OF_KUSH = 60;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);

export const guildsThatTrain = () =>
  guildsOf("soldiers").filter((guild) => isWholeGuild(guild) && isStanding(guild.city));

export const kushSendsArchers = () => {
  const land = state.lands?.nubia;
  return !!land && !!(land.under || land.wed || nubia().tie >= FRIEND_OF_KUSH);
};

const learningAt = (city) => trainingNow().filter((group) => group.home === city);
const raisedAt = (city) => companies().filter((company) => company.home === city).length;

// Spears that a smithy has made already are used before anybody melts a bar.
const spearsReady = () => weapons().men >= 1;
export function costOf(kind) {
  const cost = { ...COSTS[kind] };
  if (kind === "spear" && spearsReady()) {
    delete cost.copper;
  }
  return cost;
}
const inHand = (thing) => (thing === "copper" ? copperHeld() : state[thing] || 0);

// Why it can't be done now: "guild", "full", "busy", "kush", or what is missing as [[thing, amount]]. Nothing if it can.
export function whyNot(city, kind) {
  const guild = soldiersGuildAt(city);
  if (!guild || !isWholeGuild(guild) || !AT_ONCE[guild.how] || guild.closed) {
    return "guild";
  }
  if (raisedAt(city) + learningAt(city).length >= MOST_FROM_A_GUILD) {
    return "full";
  }
  if (learningAt(city).length >= AT_ONCE[guild.how]) {
    return "busy";
  }
  if (kind === "nubian" && !kushSendsArchers()) {
    return "kush";
  }
  const missing = Object.entries(costOf(kind))
    .map(([thing, amount]) => [thing, Math.round((amount - inHand(thing)) * 100) / 100])
    .filter(([, amount]) => amount > 0);
  return missing.length ? missing : null;
}

export function train(city, kind) {
  if (whyNot(city, kind)) {
    return false;
  }
  const smiths = Math.min(1, guildPower("smiths"));
  let q = PLAIN_WEAPONS + (kind === "spear" ? 0.5 : 0.25) * smiths;
  if (kind === "spear" && spearsReady()) {
    q = Math.max(q, weapons().q);
    takeWeapons(1);
  }
  for (const [thing, amount] of Object.entries(costOf(kind))) {
    if (thing === "copper") {
      takeCopper(amount);
    } else {
      state[thing] = Math.round((state[thing] - amount) * 100) / 100;
    }
  }
  armyStore().training.push({ kind, home: city, q: Math.round(q * 100) / 100, since: state.turn });
  return true;
}

// Once a season: whoever began in an earlier one has learned enough to be called a soldier.
export function recruitsAreReady() {
  const store = armyStore();
  const ready = store.training.filter((group) => group.since < state.turn);
  store.training = store.training.filter((group) => group.since >= state.turn);
  for (const { kind, home, q } of ready) {
    if (!isStanding(home)) {
      continue;
    }
    addCompany(kind, home, { q });
    note(
      fill(TRAINING.ready, { men: TRAINING.kinds[kind], city: CITIES[home].n, leader: leaderOf(home).n }),
      "good",
    );
  }
}
