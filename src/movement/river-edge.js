// How far the water reaches from the middle of the river. In a fair flood it comes up to the end of the fields.
import { floodEdge, riverHalfWidth } from "../map/river-shape.js";
import { state } from "../rules/state.js";
import { workAt } from "./river-clock.js";

export const waterEdge = (x, season = workAt(x).season) =>
  season === 0 ? floodEdge(x, state.flood) - 0.05 : riverHalfWidth(x) + 0.28;
