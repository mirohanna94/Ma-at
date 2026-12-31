// What kind of police the Medjay are, and what that does to Egypt. The pharaoh tells their chief how to treat people, and the
// chief does it as far as it suits him: his own sliders decide that. Hard men make quiet streets and frightened people, who stop
// telling anybody anything. Patient men are trusted and told things, and more thieves get away with it.
// None of these numbers is ever shown. People talk about them, and the map shows them (src/movement/medjay-patrols.js).
// Why the numbers are what they are: ideas/medjay/README.md.
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { pick, random, randInt } from "../rules/random.js";
import { is, slidersOf } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { STREET_NOTES } from "./text.js";

const OWN_WAY = [-0.7, -0.3, 0.3, 0.7]; // what each notch from gentle to harsh does when nobody tells him anything
const ASKED = { harsh: 1, kind: -1 };
const BITTER = 40; // men who aren't paid do as they like
const FOLLOWS = 0.4; // how much of the way to the new manner they go in a season
const CHANGES = 0.35;
const AFRAID = 45;
const MANY_THIEVES = 48;

// `order` is "harsh", "kind" or "own", and `manner` how they really are, from -1 (patient) to 1 (hard).
// Missing in games saved before the Medjay were asked about it.
export function streets() {
  const chief = state.medjay;
  if (chief && chief.manner === undefined) {
    Object.assign(chief, { order: "own", manner: 0, crime: 38, fear: 12 });
  }
  return chief ?? { order: "own", manner: 0, crime: 38, fear: 12 };
}

const chiefsNature = () => state.pers.medjay;

// How far the chief does what he's told, from 0 to 1. Somebody guarded who doesn't agree says yes, and drags his feet.
export function obeys(order = streets().order) {
  if (order === "own") {
    return 0;
  }
  const agrees = is(chiefsNature(), "harsh") === (order === "harsh");
  const willing = agrees ? 1 : is(chiefsNature(), "guarded") ? 0.4 : 0.75;
  return willing * (streets().L < BITTER ? 0.6 : 1);
}

export function mannerWanted() {
  const own = OWN_WAY[slidersOf(chiefsNature())[1]];
  const share = obeys();
  return share ? ASKED[streets().order] * share + own * (1 - share) : own;
}

export const areHard = () => streets().manner > 0.4;
export const arePatient = () => streets().manner < -0.4;
export const peopleAreAfraid = () => streets().fear > AFRAID;
export const thievesAbout = () => streets().crime > MANY_THIEVES;

// Fewer people come forward with what they've seen. 1 is an ordinary year.
export const peopleTell = () => clamp(1.12 - streets().fear / 110, 0.35, 1.15);

const standing = () => state.cities.filter((city) => !city.dead && !city.held);

function crimeWanted() {
  const cities = standing();
  const content = cities.reduce((sum, city) => sum + city.folk, 0) / Math.max(1, cities.length);
  return clamp(
    38 -
      24 * streets().manner +
      clamp((58 - content) * 0.5, -8, 20) +
      (state.hungryYear ? 15 : 0) +
      (streets().L < BITTER ? 10 : 0) -
      (streets().school?.pupils === "thieves" ? 5 : 0),
    3,
    95,
  );
}

function thievesSteal() {
  const { crime } = streets();
  if (random() > (crime - 38) / 65) {
    return;
  }
  const where = pick(
    state.cities.map((city, index) => (city.dead || city.held ? -1 : index)).filter((i) => i >= 0),
  );
  const taken = Math.min(state.grain, crime > 70 ? randInt(3, 6) : randInt(2, 4));
  if (where === undefined || taken < 1) {
    return;
  }
  const gold = crime > 60 && state.gold > 2 && random() < 0.35;
  if (gold) {
    state.gold--;
  } else {
    state.grain -= taken;
  }
  note(pick(STREET_NOTES[gold ? "gold" : "grain"]).replace("{city}", CITIES[where].n), "bad");
}

// People notice when it has changed for good, not every time it goes up and down a little.
function peopleNotice(before) {
  const now = streets();
  const crossed = (what, line, way) =>
    way > 0 ? before[what] <= line && now[what] > line : before[what] >= line && now[what] < line;
  const news = [
    [crossed("fear", AFRAID, 1), "afraid", "bad"],
    [crossed("crime", 55, 1), "thieves", "bad"],
    [crossed("crime", 26, -1), "quiet", "good"],
    [crossed("fear", 25, -1), "easier", "good"],
  ].find(([is]) => is);
  if (news) {
    note(STREET_NOTES[news[1]], news[2]);
  }
}

export function streetsPassSeason() {
  if (!state.medjay) {
    return;
  }
  const now = streets();
  const before = { crime: now.crime, fear: now.fear };
  now.manner += (mannerWanted() - now.manner) * FOLLOWS;
  now.crime += (crimeWanted() - now.crime) * CHANGES;
  now.fear += (clamp(12 + 70 * now.manner, 0, 90) - now.fear) * CHANGES;
  for (const city of standing()) {
    city.you = clamp(city.you - (now.fear - 14) * (now.fear > 14 ? 0.012 : 0.03), 0, 100);
    city.folk = clamp(city.folk - (now.crime - 42) * (now.crime > 42 ? 0.03 : 0.012), 0, 100);
  }
  thievesSteal();
  peopleNotice(before);
}
