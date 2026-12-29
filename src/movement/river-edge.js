// How far the water reaches from the middle of the river. In the flood it comes up to the end of the fields.
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { workAt } from "./river-clock.js";

export const waterEdge = (x, season = workAt(x).season) =>
  season === 0 ? fieldEdge(x) + 0.4 : riverHalfWidth(x) + 0.28;
