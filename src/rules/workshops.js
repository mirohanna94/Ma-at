// Specialists: crews who work metal, make papyrus, weave, cut acacia or carve stone, in their own city. They aren't placed again each season. They stay until the pharaoh
// takes them out, and the longer they do it the better they get. metals.js brings them the metal, copper-goods.js says
// what else copper becomes, and papyrus.js, linen.js, acacia.js and statues.js have the rest.
import { guildSkill } from "../guilds/guilds.js";

export const METAL_SHOPS = { refine: "gold", smithy: "copper", crafts: "copper" };
export const SHOPS = { ...METAL_SHOPS, scrolls: "papyrus", looms: "linen", wood: "acacia", statues: "stone" };
export const isShop = (place) => place in SHOPS;

const PRACTISED = { good: 4, most: 12 }; // seasons of work
const FORGETS = 0.5; // for each season spent on something else

// Practice makes anybody good at something, but only a guild's people are the best.
export const hasPractised = (crew, place) => (crew.metal?.[place] || 0) >= PRACTISED.good;
export const shopSkill = (crew, shop) =>
  guildSkill(crew, shop) ?? (hasPractised(crew, shop) ? "good" : "other");

// A season of real work. Returns how good they have become, if that has changed.
export function practise(crew, shop) {
  const before = shopSkill(crew, shop);
  crew.metal = { ...crew.metal, [shop]: Math.min(PRACTISED.most, (crew.metal?.[shop] || 0) + 1) };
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
