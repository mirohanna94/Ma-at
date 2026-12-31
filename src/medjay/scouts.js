// The school across the river from Thebes, where old Medjay teach children to read the ground. It costs grain every season,
// and it takes years before it's worth it. Its scouts see an enemy long before the border does, and they come home with news.
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { SCHOOL_NOTES } from "./text.js";

export const BIGGEST = 3;
const SEES = [0, 0.5, 0.75, 0.95];
const BORN_TO_IT = 0.1; // children of the desert see more
const BUILDING = 2; // seasons
const BEFORE_IT_GROWS = 4;
export const COST = [
  { grain: 8, gold: 1 },
  { grain: 10, gold: 2 },
  { grain: 12, gold: 3 },
];

// `level` 0 while it's being built, `pupils` "desert", "sons" or "thieves", `ready` the turn that the next level is there.
export const school = () => state.medjay?.school;
export const schoolLevel = () => school()?.level ?? 0;
export const beingBuilt = () => !!school()?.ready;
export const mayGrow = () =>
  schoolLevel() > 0 &&
  schoolLevel() < BIGGEST &&
  !beingBuilt() &&
  state.turn - school().since >= BEFORE_IT_GROWS;

const next = () => COST[clamp(schoolLevel(), 0, BIGGEST - 1)];
export const canPay = () => state.grain >= next().grain && state.gold >= next().gold;
export const costText = () => {
  const { grain, gold } = next();
  return `Costs ${grain} grain and ${gold} gold, and it takes ${grainEachSeason(schoolLevel() + 1)} grain a season`;
};
const grainEachSeason = (level) => level;

function pay() {
  state.grain -= next().grain;
  state.gold -= next().gold;
}

export function beginSchool(pupils) {
  pay();
  state.medjay.school = { level: 0, pupils, since: state.turn, ready: state.turn + BUILDING };
}
export function growSchool() {
  pay();
  school().ready = state.turn + BUILDING;
}

// Whether they see an enemy who has just set out, and how many seasons ahead.
export const scoutsSpot = () =>
  random() < SEES[schoolLevel()] + (schoolLevel() && school().pupils === "desert" ? BORN_TO_IT : 0);
export const seasonsAhead = () => (schoolLevel() === BIGGEST ? 3 : 2);

// Returns "opened" in the season when the first pupils are ready.
export function schoolPassesSeason() {
  const mine = school();
  if (!mine) {
    return null;
  }
  const eats = grainEachSeason(mine.level);
  if (state.grain < eats) {
    // They're taken off one at a time, so that a bad year doesn't end it.
    mine.level--;
    mine.since = state.turn;
    if (mine.level < 1) {
      delete state.medjay.school;
      note(SCHOOL_NOTES.shut, "bad");
    } else {
      note(SCHOOL_NOTES.smaller, "bad");
    }
    return null;
  }
  state.grain -= eats;
  if (!mine.ready || mine.ready > state.turn) {
    return null;
  }
  mine.level++;
  mine.since = state.turn;
  delete mine.ready;
  note(SCHOOL_NOTES[mine.level === 1 ? "opened" : "grown"], "good");
  return mine.level === 1 ? "opened" : null;
}
