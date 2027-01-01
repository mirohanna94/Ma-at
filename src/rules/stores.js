// What the pharaoh owns, and which five of it the scribe keeps written on the tablet at the top of the screen. The pharaoh chooses
// them, and the next one on the throne keeps the same tablet. How it looks is in src/ui/tablet.js.
import { haveHorses, stable } from "../horses/horses.js";
import { copperFound, copperHeld, loadsOnTheRiver, weapons } from "./metals.js";
import { papyrus, seasonsOfPapyrus } from "./papyrus.js";
import { state } from "./state.js";
import { headcount } from "./work.js";

const AMOUNTS = {
  grain: () => state.grain,
  stone: () => state.stone,
  gold: () => Math.floor(state.gold),
  wine: () => Math.floor(state.wine),
  workers: () => headcount() + (state.guests + (state.called || 0)) * 100,
  papyrus: () => papyrus().n,
  linen: () => state.linen || 0,
  acacia: () => state.acacia || 0,
  cedar: () => state.cedar || 0,
  copper: () => copperHeld(),
  weapons: () => Math.round(weapons().men * 100),
  horses: () => stable().herd,
};
export const STORES = Object.keys(AMOUNTS);
export const USUAL = ["grain", "stone", "gold", "wine", "workers"];
export const amountHeld = (thing) => AMOUNTS[thing]();

// People and horses can be counted by anybody who looks at them. The rest is only known while the scribes write it down.
export const needsCounting = (thing) => !["workers", "horses"].includes(thing);

// Nobody offers to count what Egypt hasn't got yet.
const isKnown = (thing) =>
  thing === "copper" || thing === "weapons"
    ? copperFound() || amountHeld(thing) > 0
    : thing !== "horses" || haveHorses();

export function onTablet() {
  const chosen = state.tablet;
  const whole =
    chosen?.length === USUAL.length &&
    new Set(chosen).size === USUAL.length &&
    chosen.every((thing) => STORES.includes(thing));
  return whole ? chosen : USUAL;
}
export const notOnTablet = () => STORES.filter((thing) => !onTablet().includes(thing) && isKnown(thing));

export function writeInstead(old, thing) {
  const now = onTablet();
  if (now.includes(old) && !now.includes(thing) && STORES.includes(thing)) {
    state.tablet = now.map((one) => (one === old ? thing : one));
  }
}

export const comingByBoat = (thing) =>
  loadsOnTheRiver()
    .filter((load) => load.metal === thing)
    .reduce((sum, load) => sum + load.n, 0);
export const papyrusRunsOut = () => seasonsOfPapyrus() < 1;
