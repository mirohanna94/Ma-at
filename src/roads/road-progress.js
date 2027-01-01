// How far the map shows each road and canal. The rules count in seasons, but the builders work every day, so what is shown
// grows a little at a time, all through the season, and has caught up with the rules when the season ends.
import { fieldsOf, nextFields } from "../canals/making-fields.js";
import { helpFor } from "../canals/opening-fields.js";
import { clamp } from "../lib/maths.js";
import { roadAt } from "../map/road-lines.js";
import { landHasTurned } from "../movement/season-turn.js";
import { workAt, workDone } from "../movement/river-clock.js";
import { cutSoFar, cuttingTakes } from "../canals/woods-in-the-way.js";
import { allRoads, nextShare, roadBeingLaid } from "./roads.js";

const MONTH = 40; // seconds that a month's work takes while you watch
const CATCHES_UP = 0.03; // of a road, in a second, when a month was over sooner than that
const roads = new Map();
let worked = 0; // the share of this season's work that is done

// What this season's work will bring, and how much of that is done by now.
export function measureRoads() {
  worked = 0;
  const laying = roadBeingLaid();
  for (const road of allRoads()) {
    const known = roads.get(road.id);
    if (road.going) {
      // It's being torn up, from the far end back to the river.
      const left = road.done * (1 - workDone(workAt(roadAt(road.id, 0).x), MONTH));
      if (known?.road === road) {
        Object.assign(known, { goal: Math.min(known.goal, left), done: road.done, ends: known.shown });
      } else {
        roads.set(road.id, { road, shown: left, done: road.done, going: false, goal: left, ends: left });
      }
      continue;
    }
    const next = road === laying ? nextShare(road) : 0;
    const { x } = roadAt(road.id, road.done);
    // While the barge sails home the season's work has already been counted.
    const share = next && landHasTurned(x) ? workDone(workAt(x), MONTH) : 0;
    if (road === laying) {
      worked = share;
    }
    // Nobody digs until the trees are out of the way.
    const cutting = next ? cuttingTakes(road.id) : 0;
    const goal = Math.min(1, road.done + next * clamp((share - cutting) / (1 - cutting), 0, 1));
    if (known?.road !== road || road.done < known.done) {
      roads.set(road.id, { road, shown: goal, done: road.done, going: false, goal, ends: road.done + next });
    } else {
      Object.assign(known, { goal, done: road.done, ends: road.done + next });
    }
  }
}

export function passRoadTime(seconds) {
  measureRoads();
  for (const one of roads.values()) {
    const before = one.shown;
    // Nothing that was laid is taken away again, even when the stone ran out before the season did.
    const step = globalThis.maatTrying?.watching ? 1 : CATCHES_UP * seconds;
    one.shown += clamp(one.goal - one.shown, one.road.going ? -step : 0, step);
    one.going = one.shown > before;
  }
}

/** The share of a canal's fields that should have been made by now, at this time of the season. */
export const fieldsNow = (road) => {
  const { x } = roadAt(road.id, 0);
  return (
    fieldsOf(road) + (landHasTurned(x) ? nextFields(road, helpFor(road)) * workDone(workAt(x), MONTH) : 0)
  );
};

const about = (road) => {
  const known = roads.get(road.id);
  return known?.road === road ? known : null;
};
export const shownOf = (road) => about(road)?.shown ?? road.done;
/** Whether anything is being added now. */
export const isGoingOn = (road) => about(road)?.going ?? false;
/** How far it will be when this season ends. */
export const endsAt = (road) => Math.max(about(road)?.ends ?? road.done, shownOf(road));
/** The trees in the way of a canal that have come down by now, and those that still stand. */
export const wayCutSoFar = () => cutSoFar(globalThis.maatTrying?.cuts ?? worked);
