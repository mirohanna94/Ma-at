// The side ditches of a canal. Each is dug by hand from the canal out into the desert. Once water stands in it the land
// around turns green, a little further every season, and when nobody clears the mud the desert takes it back from the edge.
// Nobody in the game can order one yet: `ditches` is only there on a canal that has been given some.
import { clamp } from "../lib/maths.js";

const DIGS = 0.5; // of a ditch, in a season
const SPREADS = 0.25; // of the way to its furthest green, in a season
const DRIES = 0.2;

/** [{ done, green }], each from 0 to 1. A canal from an older game has none. */
export const ditchesOf = (road) => road?.ditches ?? [];

/** One season of the ditches of a finished canal. `kept` says whether anybody clears the mud. */
export function passDitches(road, kept) {
  const choked = !kept || road.sand > 0.5;
  for (const ditch of ditchesOf(road)) {
    if (ditch.done < 1) {
      ditch.done = kept ? Math.min(1, ditch.done + DIGS) : ditch.done;
      continue;
    }
    ditch.green = clamp((ditch.green ?? 0) + (choked ? -DRIES : SPREADS), 0, 1);
  }
}
