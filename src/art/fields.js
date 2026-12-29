// Grass and crops along the river.
import { DoubleSide } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addCopies, material, models } from "./shapes.js";
import { addRiverStrip } from "./water.js";
import { wearDown } from "./worn.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { channelOffset, fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { scatter } from "../map/scatter.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { inHippoPool } from "../map/waters.js";

export const grassLooks = [0, 1].map(() =>
  wearDown(material("#5d7a35", { side: DoubleSide }), { strength: 1.3 }),
);

let grassStrips;
export const cropSpots = [];
export let crops;

// North of this the whole land is green, and the ground itself is coloured (ground.js).
const STRIPS_FROM = -4;

// Four small plants where there was a big one.
const fourOf = (plant) =>
  mergeGeometries(
    [
      [-0.24, -0.22],
      [0.25, -0.26],
      [-0.27, 0.25],
      [0.22, 0.24],
    ].map(([x, z], i) =>
      plant
        .clone()
        .scale(0.5, 0.5, 0.5)
        .rotateY(i * 1.4)
        .translate(x, 0, z),
    ),
  );

export function buildFields() {
  grassStrips = [
    addRiverStrip(
      (x) => -fieldEdge(x),
      (x) => -riverHalfWidth(x) - 0.3,
      0.085,
      grassLooks[0],
      STRIPS_FROM,
      97,
      215,
    ),
    addRiverStrip(
      (x) => riverHalfWidth(x) + 0.3,
      (x) => fieldEdge(x),
      0.085,
      grassLooks[1],
      STRIPS_FROM,
      97,
      215,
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
            const spot = [x + scatter() * 0.2, 0.08, riverZ(x) + side * z, 0.62, scatter() * 3, field];
            if (inHippoPool(spot[0], spot[2]) > 1.25) {
              cropSpots.push(spot);
            }
          }
        }
      }
    }
  }
  crops = ["wheatA", "wheatB"].map((item) =>
    addCopies(
      fourOf(models[item]),
      material("#ffffff", {
        vertexColors: true,
      }),
      cropSpots,
      false,
    ),
  );
}
