// Specialists: crews who work metal, make papyrus, weave, cut acacia or carve stone, in their own city. They aren't placed again each season. They stay until the pharaoh
// takes them out, and the longer they do it the better they get. metals.js brings them the metal, copper-goods.js says
// what else copper becomes, and papyrus.js, linen.js, acacia.js and statues.js have the rest.
import { CITIES } from "../text/cities.js";
import { CREW_TRADES } from "../text/city-crews.js";

export const METAL_SHOPS = { refine: "gold", smithy: "copper", crafts: "copper" };
export const SHOPS = { ...METAL_SHOPS, scrolls: "papyrus", looms: "linen", wood: "acacia", statues: "stone" };
export const isShop = (place) => place in SHOPS;

const PRACTISED = { good: 4, best: 9 }; // seasons of work
const FORGETS = 0.5; // for each season spent on something else

const tradeOf = ({ city, nth }) => {
  const trades = CREW_TRADES[CITIES[city].id];
  return trades[nth % trades.length];
};

export function shopSkill(crew, shop) {
  const { best, good } = tradeOf(crew);
  const practice = crew.metal?.[shop] || 0;
  return best.includes(shop) || practice >= PRACTISED.best
    ? "best"
    : good.includes(shop) || practice >= PRACTISED.good
      ? "good"
      : "other";
}

// A season of real work. Returns how good they have become, if that has changed.
export function practise(crew, shop) {
  const before = shopSkill(crew, shop);
  crew.metal = { ...crew.metal, [shop]: Math.min(PRACTISED.best + 3, (crew.metal?.[shop] || 0) + 1) };
  const now = shopSkill(crew, shop);
  return now === before ? null : now;
}

export function forgetALittle(crew) {
  for (const shop in crew.metal) {
    if (shop !== crew.place) {
      crew.metal[shop] = Math.max(0, crew.metal[shop] - FORGETS);
    }
  }
}

// What the dead knew goes with them.
export function skillDies(crew, share) {
  for (const shop in crew.metal) {
    crew.metal[shop] *= 1 - share;
  }
}
