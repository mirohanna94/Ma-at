// The stone statues that cities put up for themselves, each after a real one. tools/statues/town_statues.py makes the models.
import { Color } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakDown, chunkOf, plain, rubble } from "./breaking.js";
import { unpackFigure } from "./gods.js";
import { material } from "./shapes.js";
import { wearDown } from "./worn.js";
import { TOWN_STATUES_MODEL } from "../assets/town-statues-model.js";

const LIMESTONE = "#e6d3ab";
const RED_GRANITE = "#b57e68";
const DARK_GRANITE = "#77706c";

// Pulled over on to one side and beaten until the head came off. Nobody who did it had ever cut stone.
function pulledDown(shape) {
  shape.computeBoundingBox();
  const height = shape.boundingBox.max.y;
  const how = { seed: 6, jag: 0.12, dent: 0.03, bare: 0.7, raw: new Color("#d9c9a6") };
  const body = breakDown(shape, { ...how, level: height, low: 0.6, high: 0.78, keep: -1 }).shape;
  body.rotateZ(1.42).rotateY(0.5).translate(0.32, 0.07, 0);
  const head = chunkOf(shape, height, 0.76, 1.02, how);
  head.rotateZ(2.2).rotateY(1.2).translate(-0.34, 0.09, 0.3);
  return mergeGeometries([body, head, ...rubble(3, 9, [0.2, 0.5], [LIMESTONE], { size: 0.05 })].map(plain));
}

const statue = (name, stone, knockedOver = false) => ({
  parts: () => {
    const shape = unpackFigure(TOWN_STATUES_MODEL[name], 0, new Color("#5a4634")).part(0);
    if (knockedOver) {
      return [pulledDown(plain(shape))];
    }
    return [shape];
  },
  look: () =>
    wearDown(material(stone, { vertexColors: true, flatShading: false, roughness: 0.7 }), { strength: 0.8 }),
});

export const TOWN_STATUE_BUILDERS = {
  seatedPharaoh: statue("seated", LIMESTONE),
  fallenPharaoh: statue("seated", LIMESTONE, true),
  kneelingPharaoh: statue("kneeling", RED_GRANITE),
  sphinx: statue("sphinx", RED_GRANITE),
  lionGoddess: statue("lioness", DARK_GRANITE),
  scribeStatue: statue("scribe", DARK_GRANITE),
};
