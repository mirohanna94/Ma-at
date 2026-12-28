// The stone statues that cities put up for themselves, each after a real one. tools/statues/town_statues.py makes the models.
import { Color } from "three";
import { unpackFigure } from "./gods.js";
import { material } from "./shapes.js";
import { wearDown } from "./worn.js";
import { TOWN_STATUES_MODEL } from "../assets/town-statues-model.js";

const LIMESTONE = "#e6d3ab";
const RED_GRANITE = "#b57e68";
const DARK_GRANITE = "#77706c";

const statue = (name, stone, knockedOver = false) => ({
  parts: () => {
    const shape = unpackFigure(TOWN_STATUES_MODEL[name], 0, new Color("#5a4634")).part(0);
    if (knockedOver) {
      // Pulled down on to one side, and half sunk in the ground.
      shape.rotateZ(1.42).rotateY(0.5).translate(0.32, 0.07, 0);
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
