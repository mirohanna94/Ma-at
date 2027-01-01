// The mines: which places have been found, which one is being dug, and how much is left in it. Nobody in the game ever sees that
// number. A foreman guesses, and the gold gets thinner before it stops. What happens as a season ends is in mines-season.js, and
// what people say is in scenes.js.
import { neighboursOf, SEAM_IDS, SEAMS } from "../map/mine-spots.js";
import { placeWork } from "../map/geography.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";

export const PLACE_OF = { gold: "mine", copper: "copper" };
// How much is in the ground, in gold or copper as it's dug. A crew digs about 6 in a year.
const FATHERS = [28, 66]; // left in the mine that the game begins with
const NEAR = [16, 62];
const FAR = [36, 110];
const COPPER = [18, 50];
const OLD_SAVE = [40, 80];
const DEEPER = 0.5; // of that, if people go back to a place that was dug out
const THIN = 0.3; // of what there was: from here on there is less gold in the same rock
const THINNER = 0.12;
const GUESS_IS_OUT = [0.5, 1.8]; // the foreman's guess, next to the truth

const freshSeam = (metal, [least, most]) => {
  const left = randInt(least, most);
  return {
    metal,
    left,
    was: left,
    guess: left * (GUESS_IS_OUT[0] + random() * (GUESS_IS_OUT[1] - GUESS_IS_OUT[0])),
  };
};

// Missing in games saved before mines could run dry. Their two mines stay where they were.
function store() {
  return (state.mines ??= {
    at: { gold: "first", copper: "copper" },
    seams: { first: freshSeam("gold", OLD_SAVE), copper: freshSeam("copper", COPPER) },
  });
}
export const minesNow = () => state?.mines ?? { at: { gold: "first", copper: "copper" }, seams: {} };

export function beginMines() {
  const gold = pick(["first", "first", "west", "near", "thebes", "south"]);
  state.mines = { at: { gold }, seams: { [gold]: freshSeam("gold", FATHERS) } };
  settleMines();
}

// Tells the map where the people who dig are now.
export function settleMines() {
  for (const metal in PLACE_OF) {
    const { x, z } = SEAMS[minesNow().at[metal]] ?? SEAMS[metal === "gold" ? "first" : "copper"];
    placeWork(PLACE_OF[metal], x, z);
  }
}

export const seamIdOf = (metal) => minesNow().at[metal];
export const seamOf = (metal) => SEAMS[minesNow().at[metal]] ?? SEAMS[metal === "gold" ? "first" : "copper"];
export const isThin = (seam) => seam.left / seam.was < THIN;
const digging = (metal) => minesNow().seams[minesNow().at[metal]];
// Or closed, which is the same to everybody who would dig there (shut-mines.js).
export const isDry = (metal) => !!(digging(metal)?.dry || digging(metal)?.shut);

// How much of the usual amount the rock still gives.
export function richness(metal) {
  const seam = digging(metal);
  if (!seam) {
    return 1;
  }
  const share = seam.left / seam.was;
  // Timber holds the roof up, but it doesn't put any gold back in the rock.
  return isDry(metal) ? 0 : share < THINNER ? 0.45 : share < THIN || seam.props ? 0.75 : 1;
}

// Takes what has been dug out of the ground. Returns "thin" or "dry" when it becomes that.
export function digFrom(metal, amount) {
  store();
  const seam = digging(metal);
  if (!seam || isDry(metal) || amount <= 0) {
    return "";
  }
  seam.pace = amount;
  const before = seam.left / seam.was;
  seam.left = Math.max(0, Math.round((seam.left - amount) * 100) / 100);
  if (!seam.left) {
    seam.dry = state.turn || 1;
    return "dry";
  }
  return !seam.props && before >= THIN && seam.left / seam.was < THIN ? "thin" : "";
}

// ---- Looking for another ----

const known = (id) => minesNow().seams[id];
const nearHere = (metal) => neighboursOf(minesNow().at[metal]);
// Places nobody has looked at yet. Once those are used up, there's more to be had deeper down in an old one.
function unknown(ids) {
  const fresh = ids.filter((id) => !known(id));
  return fresh.length ? fresh : ids.filter((id) => known(id).dry && state.turn - known(id).dry > 12);
}

// `where` is "near", so that a road could be carried on, or "far", where there may be more of it.
export function findSeam(metal, where) {
  const near = nearHere(metal);
  // The oldest gold mine has a road named after it, and the green hills only ever have copper in them.
  const never = metal === "gold" ? "copper" : "first";
  const free = unknown(SEAM_IDS.filter((id) => id !== minesNow().at[metal] && id !== never));
  const wanted = free.filter((id) => near.includes(id) === (where === "near"));
  const id = pick(wanted.length ? wanted : free);
  if (!id) {
    return null;
  }
  const seam = freshSeam(metal, metal === "copper" ? COPPER : where === "near" ? NEAR : FAR);
  if (known(id)) {
    seam.left = Math.round(seam.left * DEEPER);
    seam.guess *= DEEPER;
    seam.was = seam.left;
    seam.deeper = 1;
  }
  store().seams[id] = seam;
  return id;
}

export const openPlaces = (metal) =>
  Object.keys(minesNow().seams).filter((id) => {
    const seam = minesNow().seams[id];
    const calledFinished = seam.said && !seam.said.known;
    return seam.metal === metal && !seam.dry && !calledFinished && id !== minesNow().at[metal];
  });

// Everybody who digs goes to another place. The huts they lived in stay behind, and so does what the land remembers.
export function moveMine(metal, id) {
  const { at, seams } = store();
  const place = PLACE_OF[metal];
  const crafts = state.land?.crafts;
  if (seams[at[metal]] && crafts?.[place]) {
    seams[at[metal]].work = crafts[place].work;
  }
  at[metal] = id;
  if (crafts) {
    crafts[place] = { work: seams[id].work || 0, idle: 0 };
  }
  settleMines();
}

// Places where people used to dig, for the map.
export const leftBehind = () =>
  Object.entries(minesNow().seams)
    .filter(([id, seam]) => id !== minesNow().at[seam.metal] && seam.work)
    .map(([id, { metal, work }]) => ({ ...SEAMS[id], metal, work }));

// How long a crew could dig there, as the foreman sees it: 0 for a year or two, 1 for some years, 2 for a very long time.
export function guessOf(id) {
  store();
  const { guess, left, was } = minesNow().seams[id];
  const years = Math.max(left ? 1 : 0, guess - (was - left)) / 6;
  return years < 3 ? 0 : years < 9 ? 1 : 2;
}

// ---- The road there ----

// Every piece of finished road between the river and this place, and how good the whole of it is. Null if there's no such road.
export function roadTo(seam, seen = []) {
  let best = null;
  for (const road of state?.roads?.list ?? []) {
    const plan = MINE_ROADS[road.id];
    if (plan?.to !== seam || road.done < 1 || road.going || road.sand >= 1 || seen.includes(seam)) {
      continue;
    }
    const before = plan.on && roadTo(plan.on, [...seen, seam]);
    if (plan.on && !before) {
      continue; // it begins in the middle of the desert
    }
    const worth = Math.min(1 - road.sand, before?.worth ?? 1);
    if (worth > (best?.worth ?? 0)) {
      best = { worth, pieces: [...(before?.pieces ?? []), road.id] };
    }
  }
  return best;
}
export const roadHelps = (metal) => roadTo(seamOf(metal).id)?.worth ?? 0;

// ---- Somebody is out there ----

export function sendLookers(metal, where) {
  store().looking = { metal, where, back: state.turn + (where === "near" ? 1 : 2) };
}

// Copper is somewhere else in every game. Saved games that have found it know where it is.
export function copperIsFound() {
  const { at, seams } = store();
  if (!at.copper) {
    at.copper = pick(["copper", "copper", "west", "near", "thebes", "hills"].filter((id) => !seams[id]));
    seams[at.copper] = freshSeam("copper", COPPER);
    settleMines();
  }
}

// What people dig for at this place now, if they do.
export const metalDugAt = (seam) =>
  Object.keys(minesNow().at).find((metal) => minesNow().at[metal] === seam && !isDry(metal));
