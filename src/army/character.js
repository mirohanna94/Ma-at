// What kind of soldiers they've become. It grows slowly from whoever leads them, from how they're paid and from what you do
// among them, and it decides how they fight. How a leader treats the men is that leader's secret, until somebody tells you.
import { armyStore, companiesAt, feel, leaderOf, menIn, THEBES, AT_WAR } from "./companies.js";
import { IN_BATTLE, KINDS_OF_MEN } from "./character-text.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";

const KINDS = ["vicious", "brothers", "paid"];
const SHOWS = 30; // out of 100, before anybody would say that they're one kind of men
const AHEAD = 8; // and by how much more than any other
const FADES = 0.96; // each season
const PAID_LATELY = 2; // seasons

// What each way of leading makes of the men in a season, and how much more (or less) they think of the leader for it.
const WAYS = {
  plain: { his: 5, makes: { brothers: 2 } },
  cares: { his: 6.5, makes: { brothers: 7 } },
  keepsPay: { his: -3, makes: { paid: 6 } },
  loots: { his: 7, makes: { vicious: 4, paid: 6 } },
  cruel: { his: -2, makes: { vicious: 7 } },
};

// How likely each way is, by how far along a slider the leader is, from notch 0 to 3.
function rollWay([, harsh, , grasping]) {
  const chances = {
    plain: 1,
    cares: [1.6, 0.5, 0, 0][harsh] + [1.6, 0.5, 0, 0][grasping],
    keepsPay: [0, 0, 0.5, 2][grasping],
    loots: [0, 0, 0.3, 1.2][grasping] + [0, 0, 0, 0.5][harsh],
    cruel: [0, 0, 0.5, 2.2][harsh],
  };
  let left = random() * Object.values(chances).reduce((sum, chance) => sum + chance, 0);
  return Object.keys(chances).find((way) => (left -= chances[way]) < 0) ?? "plain";
}

// { n, way }, and what has been said about it. Somebody new in the place has a way of their own.
export function leading(city) {
  const at = city === AT_WAR ? THEBES : city;
  const ways = (armyStore().ways ??= {});
  const { n, person } = leaderOf(at);
  if (ways[at]?.n !== n) {
    ways[at] = { n, way: rollWay(person.tr) };
  }
  return ways[at];
}
export const treatsThemBadly = (city) => ["keepsPay", "cruel"].includes(leading(city).way);
export const likesOf = (city) => WAYS[leading(city).way].his;

export function shape(company, change = {}) {
  const nature = (company.nature ??= { vicious: 0, brothers: 0, paid: 0 });
  for (const kind in change) {
    nature[kind] = Math.max(0, Math.min(100, nature[kind] + change[kind]));
  }
}
export const shapeAll = (city, change) => companiesAt(city).forEach((company) => shape(company, change));

export function growsLikeItsLeader(company) {
  shape(company);
  KINDS.forEach((kind) => (company.nature[kind] *= FADES));
  shape(company, WAYS[leading(company.at).way].makes);
}

// "vicious", "brothers" or "paid", or nothing while they're still only soldiers.
export function characterOf(list) {
  const men = menIn(list) || 1;
  const [first, second] = KINDS.map((kind) => [
    list.reduce((sum, company) => sum + (company.nature?.[kind] ?? 0) * company.men, 0) / men,
    kind,
  ]).sort(([one], [other]) => other - one);
  return first[0] >= SHOWS && first[0] >= second[0] + AHEAD ? first[1] : null;
}
export const characterInWords = (list) => KINDS_OF_MEN[characterOf(list)] ?? "";

// ---- Pay ----

export const payFor = (city) => companiesAt(city).length;
export const wasPaidNow = (city) => armyStore().sent?.[city] === state.turn;
export const canPay = (city) => state.gold >= payFor(city) && !wasPaidNow(city);
export const paidLately = (company) => state.turn - (company.paid ?? -99) <= PAID_LATELY;
export function menArePaid(city) {
  companiesAt(city).forEach((company) => {
    company.paid = state.turn;
    shape(company, { paid: 8 });
  });
}

// Whoever leads them hands it out, or says so. Returns how much was sent.
export function goldIsSent(city) {
  const gold = payFor(city);
  state.gold -= gold;
  (armyStore().sent ??= {})[city] = state.turn;
  if (leading(city).way !== "keepsPay") {
    menArePaid(city);
    companiesAt(city).forEach((company) => feel(company, { you: 4 }));
  }
  return gold;
}

// ---- In a battle ----

const most = (list, fits) => list.length > 0 && menIn(list.filter(fits)) * 2 >= menIn(list);
export const missTheirLeader = (list) => most(list, (company) => company.sad >= state.turn);

// `defend` is true when it's their own city that they stand in front of.
export function characterInBattle(list, defend) {
  const kind = characterOf(list);
  const how = kind === "paid" ? (most(list, paidLately) ? "paid" : "unpaid") : kind;
  const { lead = 0, again = 0, says = "" } = how ? IN_BATTLE[how][defend ? "defend" : "attack"] : {};
  const sad = missTheirLeader(list);
  return {
    lead: lead - (sad ? 0.4 : 0),
    again,
    says: [says, sad && IN_BATTLE.sad].filter(Boolean).join(" "),
  };
}

// How many more (or fewer) of a company are lost because of what they're like.
export function lostByCharacter(company, won) {
  const kind = characterOf([company]);
  if (kind === "vicious" && won) {
    return 6; // they went on after the others
  }
  if (kind === "brothers" && !won) {
    return -9; // nobody was left behind
  }
  return kind === "paid" && !won && !paidLately(company) ? 16 : 0; // they had already gone
}
