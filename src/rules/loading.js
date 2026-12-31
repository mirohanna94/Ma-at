// What is being loaded this month, and on which boat. The boats load themselves (carryAway in boats.js). Until they leave,
// which is when the first month of the season is over, the pharaoh may move goods from one to another, take something off to
// make room, or leave it all alone. src/ui/quay-view.js shows it.
//
// None of this knows how it's drawn, so another screen can use it too.
import { boatOf, fleet, isWorn, loadsOn, monthsByBoat, notGoneYet, roomOn } from "./boats.js";
import { feluccas, takeAboard, takeAshore } from "./feluccas.js";
import { loadsOnTheRiver, newLoad, removeLoad } from "./metals.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";

const tenths = (number) => Math.round(number * 10) / 10;

export const goodsLeaving = () => loadsOnTheRiver().filter(notGoneYet);
export const boatsLoading = () =>
  state.fleet ? fleet().boats.filter((boat) => loadsOn(boat).some(notGoneYet)) : [];
// A boat that's already on the river, or shut in a harbour, can't take anything.
export const boatsAtTheQuay = () =>
  state.fleet ? fleet().boats.filter((boat) => !boat.waits && loadsOn(boat).every(notGoneYet)) : [];
export const goodsOn = (boat) => loadsOn(boat).filter(notGoneYet);
// What goes without her: by felucca, or on foot.
export const goodsWithoutBoat = (by) => goodsLeaving().filter((load) => load.by === by);
export const canStepIn = () => boatsAtTheQuay().length > 0 && goodsLeaving().length > 0;
export const isFull = (boat) => roomOn(boat) < 0.05;

function setAway(boat) {
  const months = loadsOn(boat).map((load) => load.of);
  boat.sent = state.turn;
  boat.away = Math.max(0, ...months);
}

// Takes `amount` out of a load, wherever it's going from.
function takeFrom(load, amount) {
  const boat = boatOf(load);
  if (load.by === "felucca") {
    takeAshore(load.metal, amount);
  }
  load.n = tenths(load.n - amount);
  if (load.n < 0.05) {
    removeLoad(load);
  }
  if (boat) {
    setAway(boat);
  }
}

// The same goods for the same place are one pile.
function add(load, amount, how) {
  const same = goodsLeaving().find(
    (other) =>
      other !== load &&
      other.metal === load.metal &&
      other.to === load.to &&
      other.from === load.from &&
      other.by === how.by &&
      other.boat === how.boat,
  );
  if (same) {
    same.n = tenths(same.n + amount);
    return same;
  }
  const { metal, to, from } = load;
  const { months, ...by } = how;
  return newLoad({ metal, to, from, of: months, n: amount, ...by });
}

// Puts as much of a load on this boat as she has room for. Gives back how much that was.
export function putOnBoat(load, boat) {
  if (load.boat === boat.id || !notGoneYet(load) || !boatsAtTheQuay().includes(boat)) {
    return 0;
  }
  const amount = tenths(Math.min(load.n, roomOn(boat)));
  if (amount < 0.05) {
    return 0;
  }
  takeFrom(load, amount);
  add(load, amount, { by: "boat", boat: boat.id, months: monthsByBoat(load.from, load.to, boat) });
  setAway(boat);
  return amount;
}

// Carries a load back to the bank. Feluccas take what they can, and donkeys walk with the rest.
export function takeOffBoat(load) {
  if (load.by !== "boat" || !notGoneYet(load)) {
    return null;
  }
  const { n } = load;
  const months = monthsByBoat(load.from, load.to);
  takeFrom(load, n);
  const floats = takeAboard(load.metal, n);
  if (floats) {
    add(load, floats, { by: "felucca", months });
  }
  const walks = tenths(n - floats);
  if (walks >= 0.05) {
    feluccas().tight = state.turn;
    add(load, walks, { by: "donkey", months: MONTHS + months, turn: state.turn });
  }
  return { floats, walks };
}

// ---- What's worth coming to the pharaoh about ----

const PRECIOUS = 1; // gold
const WARN_AGAIN = 3; // seasons

// Gold that is about to leave on a worn boat.
export const goldInDanger = () =>
  boatsLoading().find(
    (boat) =>
      isWorn(boat) &&
      goodsOn(boat).some(({ metal, n }) => metal === "gold" && n >= PRECIOUS) &&
      !(state.turn - boat.warned < WARN_AGAIN),
  );
export const goldOn = (boat) => goodsOn(boat).filter(({ metal }) => metal === "gold");
// A sound one that could take some of it instead.
export const sounderBoat = (boat) =>
  boatsAtTheQuay().find((other) => other !== boat && !isWorn(other) && roomOn(other) >= 0.5);

// Half of it stays on her, and the rest goes some other way, so that it can't all be lost at once.
export function splitTheGold(boat) {
  const other = sounderBoat(boat);
  let moved = 0;
  for (const load of goldOn(boat)) {
    const half = tenths(load.n / 2);
    const months = monthsByBoat(load.from, load.to);
    const byBoat = other ? Math.min(half, roomOn(other)) : 0;
    if (byBoat >= 0.05) {
      takeFrom(load, byBoat);
      add(load, byBoat, {
        by: "boat",
        boat: other.id,
        months: monthsByBoat(load.from, load.to, other),
      });
      setAway(other);
      moved += byBoat;
    }
    const left = tenths(half - byBoat);
    const floats = left >= 0.05 ? takeAboard(load.metal, left) : 0;
    if (floats) {
      takeFrom(load, floats);
      add(load, floats, { by: "felucca", months });
      moved += floats;
    }
  }
  return tenths(moved);
}
export const canSplit = (boat) => !!sounderBoat(boat) || feluccas().n > 0;
