// The fields beside a canal are made by hand. Once the water has come past, families clear one small field after another, turn
// its earth, put a low wall round it, water it and sow it. It takes them years to get from the water to the furthest one.
import { clamp } from "../lib/maths.js";

const SEASONS = 12; // until every field of a canal has been made
const CHOKED = 0.5; // with so much mud in the canal nobody makes a new one

/** The share of its fields that have been made. In a game from before anybody had to make them, they're all there. */
export const fieldsOf = (road) => road.fields ?? road.done;

/** The share of the fields that the water reaches by now which somebody has made. */
export const madeOf = (road) => (road.done > 0 ? Math.min(1, fieldsOf(road) / road.done) : 0);

/** How much of them will be made this season. No field is made where the water hasn't come yet. `help` is how much the people who
 * were sent there do (opening-fields.js), where 1 is as much as the families do by themselves. */
export const nextFields = (road, help = 0) =>
  road.sand >= CHOKED ? 0 : clamp(road.done - fieldsOf(road), 0, (1 + help) / SEASONS);

/** Seasons until there's a field everywhere that the water reaches by now. */
export const seasonsLeft = (road, help = 0) =>
  Math.ceil(((road.done - fieldsOf(road)) * SEASONS) / (1 + help) - 1e-6);

export const hasFieldsToMake = (road) => nextFields(road) > 1e-6;

export function passFields(road, help = 0) {
  if (road.fields !== undefined) {
    road.fields += nextFields(road, help);
  }
}

// ---- One field, as the map shows it ----
// `stage` goes from 0 to 1: its earth is turned, then it's watered, then sown, and then the first green comes up.
export const TURNED = 0.45;
export const WATERED = 0.7;
const TAKES = 26; // seconds of work for one family
const LATE = 6; // with more fields than this to catch up with, everybody works faster

/** The fields that should have been made by now and haven't, except where a town has been `built` over them. `plots` are in the order in which they're made. */
export const toMake = (plots, share) =>
  plots.slice(0, Math.round(share * plots.length)).filter((plot) => plot.stage < 1 && !plot.built);

/** Which field a family goes to next: one of the first that nobody is at, on their side of the water, and not far from here. */
export function nextPlot(waiting, way, from) {
  const free = waiting.filter((plot) => !plot.taken && plot.way === way).slice(0, 5);
  const far = (plot) => Math.hypot(plot.x - from.x, plot.z - from.z);
  return free.sort((one, other) => far(one) - far(other))[0];
}

export function workOn(plot, seconds, waiting) {
  plot.stage = Math.min(1, plot.stage + (seconds / TAKES) * clamp(waiting / LATE, 1, 5));
}
