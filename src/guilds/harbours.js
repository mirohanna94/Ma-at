// Harbours that the pharaoh has closed because of a sickness. Nothing sails from there or to it until they're opened.
import { CITY_SPOTS } from "../map/geography.js";
import { state } from "../rules/state.js";

const closed = () => state.guilds?.harbours || {};
export const harbourIsClosed = (city) => city in closed();
export const closedHarbours = () => Object.keys(closed()).map(Number);
export function openHarbour(city) {
  delete closed()[city];
}

const HERE = 0.5; // along the map
// A load that would have to leave a closed harbour, or come into one. Donkeys walk past.
export const isHeldUp = (load) =>
  load.by !== "donkey" &&
  closedHarbours().some(
    (city) =>
      load.to === city || (load.months === load.of && Math.abs(CITY_SPOTS[city].x - load.from) < HERE),
  );
