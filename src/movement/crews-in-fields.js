// The people whom the pharaoh sent to make fields beside a canal (src/canals/opening-fields.js). people.js walks them there and
// draws them, and the families who live there are in field-makers.js. Every three of them have a field of their own, and go on to
import { besideCanals, canalRuns } from "../art/canals.js";
import { workOn } from "../canals/making-fields.js";
import { riverZ, workSpot } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { pastEdge } from "../map/mouth-lines.js";
import { crewsAt } from "../rules/city-crews.js";

// Where everybody stands in a field, along it and across it.
export const SPOTS = [
  [-0.36, -0.12],
  [0.05, 0.14],
  [0.4, -0.1],
  [-0.12, -0.3],
];

// Beside the houses and never in the water.
export function spotIn({ houses }, plot, i, round = 0) {
  for (let tries = 0; tries < 12; tries++) {
    const [along, across] = SPOTS[(i + tries) % SPOTS.length];
    const [x, z] = [
      plot.x + along * plot.ahead[0] - across * plot.ahead[1] + (unevenness(i + tries, round) - 0.5) * 0.14,
      plot.z + along * plot.ahead[1] + across * plot.ahead[0] + (unevenness(round, i + tries) - 0.5) * 0.14,
    ];
    if (
      !canalRuns(x, z, 0.45) &&
      pastEdge([x, z]) > 0.35 &&
      houses.every(([atX, atZ]) => Math.hypot(atX - x, atZ - z) > 0.55)
    ) {
      return [x, z];
    }
  }
  return [besideCanals(plot.x, plot.z, 0.5), plot.z];
}

const GROUPS = 2; // in a crew
let sent = { road: null, plots: [], houses: [], groups: [], way: 1 };

export function crewsMakeFields({ id, road, plots }, houses, waiting, seconds) {
  if (sent.road !== road) {
    // They stay on the side where they come from, so that nobody has to go through the water.
    const away = (way) => {
      const side = plots.filter((plot) => plot.way === way);
      return side.reduce((sum, { x, z }) => sum + Math.abs(z - riverZ(x)), 0) / Math.max(1, side.length);
    };
    sent = { road, plots, houses, groups: [], way: away(1) < away(-1) ? 1 : -1, id };
  }
  const wanted = crewsAt("newFields") * GROUPS;
  sent.groups.splice(wanted).forEach((group) => (group.at.taken = undefined));
  for (let index = 0; index < wanted; index++) {
    const group = sent.groups[index];
    if (group && group.at.stage < 1 && !group.at.built) {
      if (waiting.includes(group.at)) {
        workOn(group.at, seconds, waiting.length);
      }
      continue;
    }
    const next = plots.find((plot) => plot.way === sent.way && plot.stage < 1 && !plot.taken && !plot.built);
    if (next) {
      if (group) {
        group.at.taken = undefined;
      }
      sent.groups[index] = { at: next };
      next.taken = sent.groups[index];
    }
  }
}

/** Where one of them stands, and which way they look. */
export function atNewFields(index, member) {
  const plot = sent.groups[index % Math.max(1, sent.groups.length)]?.at ?? sent.plots[0];
  if (!plot) {
    const { x, z } = workSpot("canals"); // before the canal has been drawn
    return [x, z, 0];
  }
  const [x, z] = spotIn(sent, plot, member, index);
  return [x, z, Math.atan2(plot.x - x, plot.z - z)];
}
