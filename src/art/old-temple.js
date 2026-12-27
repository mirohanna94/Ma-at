// The ruined temple that can be taken apart for stone.
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LIMESTONE, SANDSTONE } from "./palette.js";
import { addMesh, box, cylinder, paintedMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { workSpot } from "../map/geography.js";

const oldTemple = new Group();
export const oldTempleStones = [];

export function buildOldTemple() {
  {
    const spot = workSpot("old");
    oldTemple.position.set(spot.x, 0.05, spot.z);
    world.add(oldTemple);
  }
  for (let i = 0; i < 14; i++) {
    const column = i % 7;
    const row = i < 7 ? 0 : 1;
    const mesh = addMesh(
      mergeGeometries([
        cylinder(0.15, 0.12, 0.95, LIMESTONE),
        box(0.36, 0.12, 0.36, SANDSTONE, 0, 0.95, 0),
        ...(i % 2 ? [] : [box(1, 0.16, 0.34, LIMESTONE, 0.3, 1.07, 0)]),
      ]),
      paintedMaterial,
      -1.35 + column * 0.46,
      0,
      -0.45 + row * 0.85,
      0,
      oldTemple,
    );
    oldTempleStones.push(mesh);
  }
  addMesh(box(3.6, 0.08, 1.7, SANDSTONE), paintedMaterial, 0, -0.03, 0, 0, oldTemple);
}
