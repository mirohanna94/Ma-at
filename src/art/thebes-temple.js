// The temple at Thebes.
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LIMESTONE, SANDSTONE } from "./palette.js";
import { addMesh, box, builtMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { columnHall, obelisk, pylon } from "./temple-parts.js";
import { fromRiver, riverZ } from "../map/geography.js";

export function buildThebesTemple() {
  const z = riverZ(62.6) + fromRiver(5.6);
  const group = new Group();
  group.position.set(62.6, 0.05, z);
  group.rotation.y = 0.35 + Math.PI;
  world.add(group);
  addMesh(pylon(1.05), builtMaterial, 0, 0, 0, 0, group);
  addMesh(columnHall(8, 2.3), builtMaterial, 0, 0, -2, 0, group);
  addMesh(obelisk(2.1), builtMaterial, -0.7, 0, 1.3, 0, group);
  addMesh(obelisk(2.1), builtMaterial, 0.7, 0, 1.3, 0, group);
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1]) {
      addMesh(
        mergeGeometries([box(0.2, 0.18, 0.5, SANDSTONE), box(0.16, 0.24, 0.16, LIMESTONE, 0, 0.12, 0.24)]),
        builtMaterial,
        side * 0.55,
        0,
        1.9 + i * 0.45,
        Math.PI * 0,
        group,
      );
    }
  }
}
