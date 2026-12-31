// What the pharaoh pays for a guild, where he can see it go. In the first month it's carried up from the river to a row behind the
// yard. In the other three, one thing after another is fetched from there: the grain goes to the cook and into everybody's bowls,
// and the wood, linen or stone to the people who work it. A guild that goes short has a short row.
import { guildById, yearlyOf } from "../guilds/guilds.js";
import { clamp } from "../lib/maths.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { at, bankOf, put, work } from "./bank-work.js";
import { carryOneByOne } from "./one-by-one.js";

const LOOKS = {
  grain: "sack",
  linen: "linenPile",
  papyrus: "papyrusRolls",
  gold: "goldBar",
  copper: "copperBar",
  stone: "carvedBlock",
  acacia: "planks",
  wine: "pot",
  honey: "pot",
  herbs: "offerings",
  myrrh: "pot",
  weapons: "copperBar",
};
const SIZES = {
  linenPile: 0.7,
  planks: 0.55,
  offerings: 0.6,
  carvedBlock: 0.55,
  goldBar: 1.2,
  copperBar: 1.2,
};
const MOST = 8;
const ROW = 1.5; // from the middle of the yard, away from the river
const COOK = [1.55, 0.95];

// Grain first, because that's what everybody needs, and at least one of everything.
function rowOf(guild) {
  const share = { thriving: 2, struggling: 1.2, fading: 0.7 }[guild.how] ?? 1;
  const needs = Object.entries(yearlyOf(guild)).sort(
    ([one], [other]) => (other === "grain") - (one === "grain"),
  );
  const all = needs.flatMap(([thing, amount]) =>
    Array(Math.max(1, Math.min(4, Math.round(amount * share)))).fill(LOOKS[thing] ?? "pot"),
  );
  // Taken in turns, so that grain and wood both last until the end.
  return all
    .map((name, i) => ({
      name,
      order:
        (all.slice(0, i).filter((other) => other === name).length + 0.5) /
        all.filter((other) => other === name).length,
    }))
    .sort((one, other) => one.order - other.order)
    .slice(0, MOST)
    .map(({ name }) => name);
}

const guildAt = ({ id }) => {
  const crew =
    (state.cityCrews || []).find((one) => one.id === id) ?? crewsOf("works").find((one) => one.id === id);
  return crew?.guild && guildById(crew.guild);
};

/** `month` from 1 to 4, `age` in seconds since it began, and `length` how many seconds a month's work takes. */
export function drawGuildStores(place, number, { month, age, time, length }) {
  const guild = guildAt(place);
  if (!guild) {
    return;
  }
  const row = rowOf(guild);
  const lies = (n) => at(place, -1.2 + n * 0.3, ROW);
  // The merchants need the middle of their yard for what they sell.
  const usedAt = guild.trade === "merchants" ? [-1.35, 0.25, 0.9] : [-0.3, 0.3, 0.6];
  const into = (n) =>
    row[n] === "sack"
      ? at(place, COOK[0] - 0.25, COOK[1] + 0.2)
      : at(place, usedAt[0] + (n % 3) * usedAt[1], usedAt[2]);
  const share = { count: row.length, number, thing: (n) => row[n] };
  const sized = (n) => SIZES[row[n]] ?? 1.25;
  if (month === 1) {
    carryOneByOne(age, {
      ...share,
      size: sized,
      people: 2,
      from: (n) => bankOf(place, -0.6 - (n % 2) * 0.35),
      to: lies,
      drawn: { from: false },
    });
  } else {
    const every = (3 * length) / row.length;
    const now = (month - 2) * length + Math.min(age, length);
    const used = carryOneByOne(now, {
      ...share,
      size: sized,
      from: lies,
      to: into,
      drawn: { to: false },
      begins: (n) => (n + 0.3) * every,
    });
    // What was brought last is on the ground beside the people who use it, until it's used up.
    const left = clamp(1 - (now - (used - 0.4) * every) / every, 0, 1);
    if (used && row[used - 1] !== "sack" && left > 0.35) {
      const [x, z] = into(used - 1);
      put(row[used - 1], place, x - place.x, (z - place.z) * place.side, 0, sized(used - 1));
    }
  }
  // The grain is somebody's dinner.
  const beat = time * 3 + number;
  put("campFire", place, ...COOK, 0, 0.8);
  put("pot", place, COOK[0], COOK[1], 0, 1.1, 0.12);
  work(place, COOK[0] + 0.3, COOK[1], [-1, 0], "grind", number + 3, beat);
  work(place, COOK[0] - 0.05, COOK[1] - 0.42, [0, 1], "sit", number + 4, beat + 2);
  work(place, COOK[0] - 0.42, COOK[1] - 0.2, [1, 0.5], month % 2 ? "talk" : "sit", number + 5, beat + 5);
}
