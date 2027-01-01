// What copper becomes when it doesn't become weapons: bowls, razors and mirrors for people's homes, tools for the crews, or
// doors and vessels for the temples, or plates to sell abroad. metals.js brings the bars and works them, and the same bars could have been spears.
// What happens as a season ends is in copper-goods-season.js.
import { abroadPays } from "../guilds/sold-abroad.js";
import { clamp } from "../lib/maths.js";
import { shiftLoyalty } from "./chronicle.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";

export const WHAT_COPPER_MAKES = ["homes", "tools", "temples", "abroad"];
const LASTS = { homes: 0.97, tools: 0.85 }; // what is left of it a season later
const CHEERS = 1.4; // for all of Egypt, for each ten bars
const PRIESTS_LIKE = 1.3;
const GODS_LIKE = 2;
const ENOUGH_TOOLS = 6; // what all the crews can use at once
const TOOLS_HELP = 0.4; // the most that good tools add to a season's work
const TOOLS_FOR = ["site", "quarry", "statues"];
const PLATES_PAY = 1.5; // gold for each ten bars, from a ship that happens to pass
const HOLDS = { homes: 30, tools: ENOUGH_TOOLS };

const round = (number) => Math.round(number * 100) / 100;

// Missing in games saved before copper was for anything but weapons.
export const copperGoods = () => (state.goods ??= { next: "homes", homes: 0, tools: 0, temples: 0 });
export const copperMakes = () => state.goods?.next || "homes";
export function makeFromCopper(what) {
  copperGoods().next = what;
}
export const goodsOut = (what) => state.goods?.[what] || 0;

const whereItGoes = (city) => {
  const standing = state.cities.filter((one) => !one.dead && !one.held);
  const here = state.cities[city];
  return standing.reduce((least, one) => (one.god < least.god ? one : least), here);
};

// A crew has used this much copper. `share` is how much use a thing is that they make. Returns what they made of it.
export function giveOutGoods(used, share, city) {
  const goods = copperGoods();
  const what = goods.next;
  const worth = used * share;
  if (what === "abroad") {
    return what; // sold as they are made: see platesPay
  }
  goods[what] = round(Math.min(HOLDS[what] ?? Infinity, goods[what] + worth));
  if (what === "homes") {
    cheerEveryone(worth * CHEERS);
  } else if (what === "temples") {
    const temple = whereItGoes(city);
    temple.god = clamp(temple.god + worth * GODS_LIKE, 0, 100);
    shiftLoyalty("priests", worth * PRIESTS_LIKE);
  }
  return what;
}

/** What plates bring in, when this much copper was used for them. */
export const platesPay = (used, share) => Math.round(used * share * PLATES_PAY * abroadPays() * 10) / 10;

export function goodsWearOut() {
  for (const what in LASTS) {
    state.goods[what] = round(state.goods[what] * LASTS[what]);
  }
}

// How much more the builders, the quarry and the carvers get done with good copper in their hands.
export const toolsHelp = (place) =>
  TOOLS_FOR.includes(place) ? 1 + TOOLS_HELP * Math.min(1, goodsOut("tools") / ENOUGH_TOOLS) : 1;
export const toolsAddNow = () => Math.round((toolsHelp("site") - 1) * 100);

// Bowls and mirrors that are fetched back from people's homes.
export function takeBack(what, amount) {
  const goods = copperGoods();
  const taken = Math.min(goods[what], amount);
  goods[what] = round(goods[what] - taken);
  return round(taken);
}
