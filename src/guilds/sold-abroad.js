// What thriving guilds make beyond the pharaoh's share. It never comes into the palace's stores. The merchants buy it, sell it
// abroad, and pay tax on it, and a city that loves the pharaoh sends a tribute on top. A guild that goes short has nothing left to
// sell, so the tax falls before anything worse happens. The people who talk about it are in sold-abroad-scenes.js.
import { guildPower, guildsOf, strengthOf } from "./guilds.js";
import { natureOfMaster } from "../mines/shut-mines.js";
import { sendsTribute, TRIBUTE } from "../rules/city-crews.js";

// The guilds whose work can be put on a boat, and what is on it.
export const MAKERS = {
  weavers: "linen",
  winemakers: "wine",
  papyrusmakers: "papyrus",
  smiths: "copper bowls",
};
const TAX = 1.5; // gold a year, for what one full guild has left to sell
const HIDES = 1 / 3; // of the tax, when nobody is counting
const GOOD_SCRIBES = 0.5;
const PAY_MORE = 0.5; // merchants know what a thing is worth in the harbour that it's going to
const GRASPING = 3; // the slider: see src/rules/sliders.js

const tenths = (number) => Math.round(number * 10) / 10;
const reach = () => Math.min(1, guildPower("merchants"));

/** How many times what a passing ship would have paid you get for things from your own stores. */
export const abroadPays = () => 1 + PAY_MORE * reach();

export const makers = () =>
  Object.keys(MAKERS)
    .flatMap(guildsOf)
    .filter(({ how }) => how !== "learning");
export const hasExtra = (guild) => guild.how === "thriving" && strengthOf(guild) > 0;

export const scribesCount = () =>
  guildPower("scribes") >= GOOD_SCRIBES && guildsOf("scribes").some(({ how }) => how === "thriving");

const hidesSome = (guild) =>
  natureOfMaster(guild).tr[GRASPING] > 1 && (!scribesCount() || guild.leftAlone === guild.master.n);

/** A year of selling. What the merchants keep back is remembered in `hid`, and isn't in what this gives back. */
export function sellAbroad(merchants) {
  const sellers = makers().filter(hasExtra);
  const owed = (guild) => TAX * strengthOf(guild) * reach();
  const all = sellers.reduce((sum, guild) => sum + owed(guild), 0);
  const hidden = hidesSome(merchants) ? all * HIDES : 0;
  if (hidden) {
    merchants.hid = Math.round(((merchants.hid || 0) + hidden) * 100) / 100;
  }
  const tribute = sellers.filter(sendsTribute).reduce((sum, guild) => sum + owed(guild) * (TRIBUTE - 1), 0);
  return {
    sellers,
    short: makers().filter(({ how }) => how !== "thriving"),
    tax: tenths(all - hidden),
    tribute: tenths(tribute),
  };
}
