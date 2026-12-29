// The palace cellar. Each harvest is kept as its own lot of jars, with the year, how good it is, what was written on the jars
// and who made it. The pharaoh decides who the wine is for. `state.wine` is still how much there is altogether, because
// people all over the game take wine from it, and the lots are brought into step with it here. One amount is 50 jars. What
// happens as a season ends is in wine-season.js.
import { wineKeeps, wineLuck } from "../guilds/benefits.js";
import { guildsNeed } from "../guilds/guilds.js";
import { crewLevel } from "./crews.js";
import { random } from "./random.js";
import { state } from "./state.js";

export const JARS = 50;
export const PLAIN = 1;
export const GOOD = 2;
export const BEST = 3;
export const WHO_DRINKS = ["cellar", "temples", "people", "abroad"];
export const KEPT = 3; // never given away or sold by itself
const LASTS = { [PLAIN]: 4, [GOOD]: 14, [BEST]: Infinity }; // years until it's vinegar
const FLOOD_HELPS = { low: -0.5, fair: 0.3, good: 0.6, over: -0.3 };
const GOLD = 0.5; // for each amount of plain young wine

// Missing in games saved before the jars were labelled. Then what's in the cellar has no label.
export function cellar() {
  return (state.cellar ??= { goes: "cellar", id: 0, lots: [], poured: 0, shared: 0 });
}
export const wineGoesTo = () => state.cellar?.goes || "cellar";
export function sendWineTo(goal) {
  cellar().goes = goal;
}

export const ageOf = (lot) => state.year - lot.year;
export const lotById = (id) => cellar().lots.find((lot) => lot.id === id && lot.left > 0);

function addLot(lot) {
  const made = { id: ++cellar().id, year: state.year, ...lot };
  cellar().lots.push(made);
  return made;
}

// The plainest goes first, and then the youngest.
const inOrder = (lots) => [...lots].sort((one, other) => one.q - other.q || other.year - one.year);

function takeFrom(lots, amount) {
  for (const lot of lots) {
    const taken = Math.min(lot.left, amount);
    lot.left -= taken;
    amount -= taken;
  }
  cellar().lots = cellar().lots.filter(({ left }) => left > 0);
}

// Wine that came from somewhere else has no label, and what was drunk has gone from the plainest.
export function countCellar() {
  const inLots = cellar().lots.reduce((sum, { left }) => sum + left, 0);
  const more = Math.round((state.wine - inLots) * 10) / 10;
  if (more > 0) {
    const noLabel = cellar().lots.find((lot) => !lot.by);
    if (noLabel) {
      noLabel.left += more;
    } else {
      addLot({ left: more, q: GOOD });
    }
  } else if (more < 0) {
    takeFrom(inOrder(cellar().lots), -more);
  }
  return cellar().lots;
}

export function drink(lot, amount = 1) {
  state.wine -= Math.min(lot.left, amount);
  takeFrom([lot], amount);
}

// The harvest has been trodden. Good people and a kind river make better wine, and some of it is luck.
export function pressWine(amount) {
  countCellar();
  state.wine += amount;
  const luck =
    wineLuck() + crewLevel("vines") * 0.45 + FLOOD_HELPS[state.flood] + random() * 1.3;
  const q = luck < 0.75 ? PLAIN : luck < 1.75 ? GOOD : BEST;
  return addLot({
    left: amount,
    q,
    said: q,
    by: state.king.n,
    reign: state.reign,
    nth: state.year - state.king.start + 1,
  });
}

// What has turned to vinegar since last year.
export function wineTurns() {
  const turned = countCellar().filter((lot) => ageOf(lot) > LASTS[lot.q] * wineKeeps());
  turned.forEach((lot) => drink(lot, lot.left));
  return turned;
}

// Buyers go by what is written on the jar.
export const goldFor = (lot) => GOLD * (lot.said || lot.q) * (1 + Math.min(1, Math.max(0, ageOf(lot)) / 10));

// One amount goes out to whoever it's for, if there is more than the palace keeps. Returns the lot that it came from.
export function wineGoesOut() {
  const [lot] = inOrder(countCellar());
  if (wineGoesTo() === "cellar" || state.wine < KEPT + 1 + guildsNeed("wine") || !lot) {
    return null;
  }
  const from = { ...lot };
  drink(lot);
  return from;
}
