// Specialists: crews who work metal, make papyrus, weave, cut acacia or carve stone, in their own city. They aren't placed again each season. They stay until the pharaoh
// takes them out, and the longer they do it the better they get. metals.js brings them the metal, copper-goods.js says
// what else copper becomes, and papyrus.js, linen.js, acacia.js and statues.js have the rest.
import { guildSkill } from "../guilds/guilds.js";

export const METAL_SHOPS = { refine: "gold", smithy: "copper", crafts: "copper" };
export const SHOPS = { ...METAL_SHOPS, scrolls: "papyrus", looms: "linen", wood: "acacia", statues: "stone" };
export const isShop = (place) => place in SHOPS;

const PRACTISED = { good: 4, most: 12 }; // seasons of work
const FORGETS = 0.5; // for each season spent on something else

// The ladder that everybody climbs, as a part of what a thriving guild makes: beginners, people with four seasons of practice,
// a school, and a guild. A beginner's hands get surer with each season.
const SHARES = { good: 1 / 3, taught: 2 / 3, best: 1 };
const FIRST_TRY = 1 / 5;

// Practice makes anybody good at something, but only a school teaches them more, and only a guild's people are the best.
export const hasPractised = (crew, place) => (crew.metal?.[place] || 0) >= PRACTISED.good;
export const shopSkill = (crew, shop) =>
  guildSkill(crew, shop) ?? (hasPractised(crew, shop) ? "good" : "other");

// How much a crew makes there, where 1 is what as many people of a thriving guild would.
export function shopShare(crew, shop) {
  const skill = shopSkill(crew, shop);
  const learned = Math.min(1, (crew.metal?.[shop] || 0) / PRACTISED.good);
  return SHARES[skill] ?? FIRST_TRY + (SHARES.good - FIRST_TRY) * learned;
}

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
