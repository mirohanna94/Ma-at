// Grass and crops along the river.
import { DoubleSide } from "three";
import { addCopies, material, models } from "./shapes.js";
import { addRiverStrip } from "./water.js";
import { wearDown } from "./worn.js";
import { clamp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { channelOffset, fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { scatter } from "../map/scatter.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";

export const grassLooks = [0, 1].map(() =>
  wearDown(material("#5d7a35", { side: DoubleSide }), { strength: 1.3 }),
);

let grassStrips;
export const cropSpots = [];
export let crops;

function grassEdge(x) {
  const bank = riverHalfWidth(x) + 0.3;
  return bank + (fieldEdge(x) - bank) * Math.sqrt(clamp((x + 25.6) / 8, 0, 1));
}

export function buildFields() {
  grassStrips = [
    addRiverStrip(
      (x) => -grassEdge(x),
      (x) => -riverHalfWidth(x) - 0.3,
      0.085,
      grassLooks[0],
      -25.6,
      97,
      260,
    ),
    addRiverStrip(
      (x) => riverHalfWidth(x) + 0.3,
      (x) => grassEdge(x),
      0.085,
      grassLooks[1],
      -25.6,
      97,
      260,
    ),
  ];
  for (const [field, fromX, toX] of [
    ["delta", -20, -9],
    ["middle", 31.5, 39.5],
    ["thebes", 55.7, 63.7],
  ]) {
    for (let x = fromX; x < toX; x += 0.62) {
      for (const side of [-1, 1]) {
        for (let z = riverHalfWidth(x) + 0.65; z < fieldEdge(x) - 0.15; z += 0.62) {
          if (!(
            scatter() < 0.12 ||
            RIVERSIDE_CITIES.some(
              (cityIndex) =>
                CITY_SPOTS[cityIndex].s === side &&
                Math.abs(x - CITY_SPOTS[cityIndex].x) < 3.2 &&
                Math.abs(z - channelOffset(cityIndex, x)) < 0.42,
            )
          )) {
            cropSpots.push([x + scatter() * 0.2, 0.08, riverZ(x) + side * z, 0.62, scatter() * 3, field]);
          }
        }
      }
    }
  }
  crops = ["wheatA", "wheatB"].map((item) =>
    addCopies(
      models[item],
      material("#ffffff", {
        vertexColors: true,
      }),
      cropSpots,
      false,
    ),
  );
}
