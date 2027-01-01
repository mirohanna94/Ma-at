// Models for the stone carvers: the block a statue comes out of, the sledge under it, planks to stand on, and chips.
import { Color } from "three";
import { ball } from "./round-shapes.js";
import { box, placeShape } from "./shapes.js";
import { TOWN_STATUE_BUILDERS } from "./town-statues.js";

const STONE = "#dccaa4";
const STONE_LIGHT = "#ebdcb9";
const LINE = "#a5442c";
const WOOD = "#7a4a26";

// One high, so that it can be drawn as high as the stone that is left. The lines are the carver's drawing.
const uncut = (stone, top, line) => ({
  parts: () => [
    box(0.5, 1, 0.56, stone),
    box(0.46, 0.012, 0.52, top, 0, 0.995, 0),
    ...[-0.25, 0, 0.25].flatMap((at) => [
      box(0.008, 0.98, 0.004, line, at * 0.8, 0.01, 0.281),
      box(0.504, 0.008, 0.004, line, 0, 0.5 + at, 0.281),
      box(0.004, 0.98, 0.008, line, 0.251, 0.01, at * 0.8),
      box(0.004, 0.98, 0.008, line, -0.251, 0.01, at * 0.8),
    ]),
  ],
});

const { seatedPharaoh } = TOWN_STATUE_BUILDERS;

export const CARVING_BUILDERS = {
  // A giant is carved lying on its back, with its feet towards where it's turned.
  lyingPharaoh: {
    parts: () =>
      seatedPharaoh.parts().map((shape) => {
        shape.computeBoundingBox();
        const { min, max } = shape.boundingBox.clone();
        const { array } = shape.attributes.color;
        const stone = new Color(STONE_LIGHT).toArray();
        array.forEach((shade, i) => (array[i] = shade * stone[i % 3]));
        return shape.rotateX(-Math.PI / 2).translate(0, -min.z, max.y / 2);
      }),
  },
  uncutStone: uncut(STONE, STONE_LIGHT, LINE),
  uncutGranite: uncut("#a87866", "#bd8c78", "#f1e6cd"),
  stoneSledge: {
    parts: () => [
      ...[-0.22, 0.22].map((x) => box(0.07, 0.07, 1.05, WOOD, x)),
      ...[-0.38, 0, 0.38].map((z) => box(0.56, 0.04, 0.08, "#8d6236", 0, 0.06, z)),
    ],
  },
  carverPlanks: {
    parts: () => [
      ...[-0.45, 0.45].flatMap((x) => [-0.09, 0.09].map((z) => box(0.03, 0.3, 0.03, WOOD, x, 0, z))),
      box(1.05, 0.03, 0.26, "#a87b4a", 0, 0.29, 0),
    ],
  },
  // A small stone that a child has begun to make a face on, and hasn't got far with.
  childsStone: {
    parts: () => [
      box(0.17, 0.14, 0.13, "#d8c49a"),
      box(0.12, 0.08, 0.1, "#e6d5ae", 0.01, 0.14, 0, 0.12),
      box(0.03, 0.02, 0.012, "#a98f62", 0, 0.17, 0.056, 0.12),
    ],
  },
  childsAnvil: {
    parts: () => [
      box(0.18, 0.1, 0.15, "#8d8576", 0, 0, 0, 0.2),
      box(0.12, 0.014, 0.03, "#c9743f", 0, 0.1, 0, 0.5),
    ],
  },
  stoneChips: {
    parts: () =>
      Array.from({ length: 11 }, (_, i) =>
        placeShape(
          ball(0.02 + (i % 3) * 0.009, i % 2 ? STONE : STONE_LIGHT, 0, 0, 0, 1, 0.5, 0.8, 5, 3),
          Math.cos(i * 2.4) * (0.06 + i * 0.022),
          0.012,
          Math.sin(i * 2.4) * (0.06 + i * 0.022),
          0,
          i,
        ),
      ),
    flat: true,
  },
};
