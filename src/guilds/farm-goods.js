// What the farms send besides grain. Each part of Egypt has something of its own, so it matters which land is sown first:
// honey from the Delta, garlic, onions and herbs from the middle of Egypt, and flax from the south, which is woven into
// linen. A bad flood makes all of it smaller, because it follows the harvest. Myrrh comes from the south (benefits.js).
import { guildStore } from "./guilds.js";
import { round, take } from "./supplies.js";
import { GUILD_NOTES } from "./text.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { bringGold } from "../rules/metals.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { inAList } from "../rules/city-crews.js";

const FOR_EACH_GRAIN = { delta: ["honey", 0.05], middle: ["herbs", 0.12], thebes: ["linen", 0.05] };
export const SOW = ["best", "delta", "middle", "thebes"];
export const MORE_FIELDS = 3; // hundreds of farmers who can work beyond what the land there usually holds

export const HONEY_FOR = ["house", "temples", "abroad"];
const KEPT_HONEY = 0.5;
const HONEY_GOLD = 0.5;

export const sownFirst = () => state.guilds?.sow || "best";
export function sowFirst(land) {
  guildStore().sow = land;
}
export const honeyGoesTo = () => state.guilds?.honeyFor || "house";
export function sendHoneyTo(goal) {
  guildStore().honeyFor = goal;
}

export const extrasFrom = (field, grain) => {
  const [thing, each] = FOR_EACH_GRAIN[field];
  return [thing, round(Math.round(grain * each * 10) / 10)];
};

// At the harvest. `byField` is how much grain each area brought in.
export function farmsSendExtras(byField) {
  const store = guildStore();
  const things = [];
  for (const field in FOR_EACH_GRAIN) {
    const [thing, amount] = extrasFrom(field, byField[field] || 0);
    if (amount > 0) {
      const home = thing === "linen" ? state : store;
      home[thing] = round((home[thing] || 0) + amount);
      things.push(`${amount} ${thing}`);
    }
  }
  if (things.length) {
    note(GUILD_NOTES.farms.replace("{things}", inAList(things)), "good");
  }
}

// Once a year, after the physicians have had theirs. Herbs don't keep for ever.
export function honeyIsGivenOut() {
  const store = guildStore();
  store.herbs = Math.min(store.herbs || 0, 4);
  const spare = round(Math.floor(((store.honey || 0) - KEPT_HONEY) * 10) / 10);
  if (spare < 0.3) {
    return;
  }
  take("honey", spare);
  const goal = honeyGoesTo();
  const gold = Math.round(spare * HONEY_GOLD * 10) / 10;
  if (goal === "abroad") {
    bringGold(gold);
  } else if (goal === "temples") {
    shiftLoyalty("priests", Math.min(4, spare * 2));
    state.cities.forEach((city) => (city.god = Math.min(100, city.god + spare)));
  } else {
    shiftLoyalty("family", Math.min(4, spare * 2));
    state.kids.forEach((child) => (child.love = Math.min(100, child.love + spare)));
    cheerEveryone(0.5);
  }
  const words = { house: "honeyHouse", temples: "honeyTemples", abroad: "honeySold" }[goal];
  note(GUILD_NOTES[words].replace("{honey}", spare).replace("{gold}", gold), "good");
}
