// The pharaoh's crowns as they are on the map: for the small pharaoh on the barge, made of a few plain shapes, a head being 1 wide.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ball, GOLD } from "./city-parts.js";
import { cylinder, placeShape } from "./shapes.js";

const SHAPES = {
  // Each looks along +z.
  blue: () => [
    cylinder(0.56, 0.5, 0.14, GOLD, 0, 0, 0, 16),
    cylinder(0.52, 0.66, 0.6, "#1d4bb0", 0, 0.12, -0.06, 16),
    placeShape(ball(0.66, "#1d4bb0", 0, 0, 0, 1, 0.72, 1.12), 0, 0.72, -0.14, -0.2),
    ball(0.09, GOLD, 0, 0.3, 0.6, 0.8, 1.9, 0.8),
  ],
  double: () => [
    cylinder(0.54, 0.64, 0.55, "#a5281a", 0, 0, 0, 16),
    placeShape(cylinder(0.2, 0.13, 1.3, "#a5281a", 0, 0, 0, 8), 0, 0.3, -0.56, -0.16),
    cylinder(0.5, 0.26, 1.1, "#f3ead6", 0, 0.45, -0.02, 16),
    ball(0.27, "#f3ead6", 0, 1.62, -0.02, 1, 1.05, 1),
    ball(0.09, GOLD, 0, 0.2, 0.62, 0.8, 1.9, 0.8),
  ],
  band: () => [
    cylinder(0.55, 0.55, 0.14, "#b98246", 0, 0.02, 0, 16),
    ball(0.08, GOLD, 0, 0.16, 0.56, 0.8, 1.9, 0.8),
  ],
};

/** In metres, for somebody's head. */
export const smallCrowns = Object.fromEntries(
  Object.entries(SHAPES).map(([kind, parts]) => [
    `${kind}Crown`,
    mergeGeometries(parts()).scale(0.118, 0.118, 0.118).translate(0, 0.068, 0.004),
  ]),
);
