// The stone statues that cities put up for themselves, each after a real one. tools/statues/town_statues.py makes the models.
import { Color } from "three";
import { unpackFigure } from "./gods.js";
import { addMesh, material } from "./shapes.js";
import { wearDown } from "./worn.js";
import { TOWN_STATUES_MODEL } from "../assets/town-statues-model.js";

const LIMESTONE = "#e6d3ab";
const RED_GRANITE = "#b57e68";
const DARK_GRANITE = "#77706c";

const statue = (name, stone) => ({
  parts: () => [unpackFigure(TOWN_STATUES_MODEL[name], 0, new Color("#5a4634")).part(0)],
  look: () =>
    wearDown(material(stone, { vertexColors: true, flatShading: false, roughness: 0.7 }), { strength: 0.8 }),
});

export const TOWN_STATUE_BUILDERS = {
  seatedPharaoh: statue("seated", LIMESTONE),
  kneelingPharaoh: statue("kneeling", RED_GRANITE),
  sphinx: statue("sphinx", RED_GRANITE),
  lionGoddess: statue("lioness", DARK_GRANITE),
  scribeStatue: statue("scribe", DARK_GRANITE),
};

// For statues that are part of something else, and are coloured themselves.
export const statueLook = wearDown(
  material("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.7 }),
  { strength: 0.5 },
);
/** A statue whose top, `from` this high, has another colour than its stone. */
export function statueInTwoColours(name, { stone, top, from }) {
  return inTwoColours(unpackFigure(TOWN_STATUES_MODEL[name], 0, new Color("#5a4634")).part(0), {
    stone,
    top,
    from,
  });
}
/** The same for a shape of your own. */
export function inTwoColours(shape, { stone, top = stone, from = Infinity }) {
  const { position, color } = shape.attributes;
  const shade = new Color();
  const [low, high] = [new Color(stone), new Color(top)];
  for (let i = 0; i < position.count; i++) {
    shade.fromBufferAttribute(color, i).multiply(position.getY(i) > from ? high : low);
    color.setXYZ(i, shade.r, shade.g, shade.b);
  }
  return shape;
}

/** A pair of great statues on both sides of the way into a temple. `size` is how much bigger than usual the temple is. */
export function addGiants(group, shape, at, size) {
  // The size is in the shape, because everything that is being built is stretched to its full height (great-city.js).
  const big = shape.clone().scale(...Array(3).fill(at.size * size));
  for (const side of [-1, 1]) {
    addMesh(big, statueLook, side * at.x * size, 0, at.z * size, 0, group);
  }
}
