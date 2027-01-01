// Building blocks for models: boxes, cylinders, colours, many copies of one shape, and the
// ready-made models from assets/.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SRGBColorSpace,
} from "three";
import { paint } from "./paint.js";
import { palmShape } from "./palm-model.js";
import {
  cedarBoat,
  cedarBoatRowing,
  cedarBoatTiedUp,
  felucca,
  feluccaTiedUp,
  reedBoat,
} from "./sailing-boats.js";
import { rigBoats } from "./sails.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { MODELS } from "../assets/models.js";

export const paintedMaterial = wearDown(material("#ffffff", { vertexColors: true }), {
  strength: 0.6,
  sails: true,
});
// For whatever is built of brick, plaster and stone.
export const builtMaterial = wearDown(material("#ffffff", { vertexColors: true }), { walls: true });
// Temples and quays, in a town that you walk into. From far away it looks the same.
export const stoneMaterial = wearDown(material("#ffffff", { vertexColors: true }), {
  walls: true,
  stone: true,
});

export { paint };
export const models = {};
export const stamp = new Object3D();

export function material(colour, options = {}) {
  return new MeshStandardMaterial({
    color: colour,
    roughness: 0.95,
    flatShading: true,
    ...options,
  });
}

export function addMesh(shape, look, x = 0, y = 0, z = 0, turn = 0, parent = world) {
  const mesh = new Mesh(shape, look);
  mesh.position.set(x, y, z);
  mesh.rotation.y = turn;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function decodeBytes(text) {
  return Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
}

export function placeShape(shape, x, y, z, turnX = 0, turnY = 0, turnZ = 0) {
  const holder = new Object3D();
  holder.position.set(x, y, z);
  holder.rotation.set(turnX, turnY, turnZ);
  holder.updateMatrix();
  return shape.applyMatrix4(holder.matrix);
}

export function box(width, height, depth, colour, x = 0, y = 0, z = 0, turnY = 0, turnZ = 0) {
  return placeShape(paint(new BoxGeometry(width, height, depth), colour), x, y + height / 2, z, turnZ, turnY);
}

export function cylinder(topRadius, bottomRadius, height, colour, x = 0, y = 0, z = 0, sides = 10) {
  return placeShape(
    paint(new CylinderGeometry(bottomRadius, topRadius, height, sides), colour),
    x,
    y + height / 2,
    z,
  );
}

// Everything that addCopies has put on the map, so that a growing city can clear its ground.
export const copiesMade = [];

export function addCopies(shape, look, spots, castShadow = true) {
  const copies = new InstancedMesh(shape, look, spots.length);
  spots.forEach(([x, y, z, size, turn], index) => {
    stamp.position.set(x, y, z);
    stamp.rotation.set(0, turn, 0);
    stamp.scale.setScalar(size);
    stamp.updateMatrix();
    copies.setMatrixAt(index, stamp.matrix);
  });
  copies.castShadow = castShadow;
  copies.receiveShadow = true;
  copies.frustumCulled = false;
  world.add(copies);
  copiesMade.push(copies);
  return copies;
}

export function loadModels() {
  for (const key in MODELS) {
    const shape = new BufferGeometry();
    const numbers = new Float32Array(decodeBytes(MODELS[key].p).buffer);
    const colours = decodeBytes(MODELS[key].c);
    const numbers2 = new Float32Array(colours.length);
    const colour = new Color();
    for (let i = 0; i < colours.length; i += 3) {
      colour.setRGB(colours[i] / 255, colours[i + 1] / 255, colours[i + 2] / 255, SRGBColorSpace);
      if (key === "grass" || key === "lily" || (key.startsWith("wheat") && colour.g > colour.r)) {
        // Reeds, lily leaves and young corn, in the dull green of river plants.
        const light = (colour.r + colour.g + colour.b) / 3;
        colour.setRGB(light * 0.55, light * 0.62, light * 0.24);
      }
      if (key === "tent") {
        const shade = 0.35 + (colour.r + colour.g + colour.b) * 0.22;
        colour.setRGB(0.86 * shade, 0.76 * shade, 0.58 * shade);
      }
      if (key.startsWith("rock")) {
        colour.setRGB(0.55 * (0.7 + colour.r), 0.36 * (0.7 + colour.g), 0.2 * (0.7 + colour.b));
      }
      numbers2.set([colour.r, colour.g, colour.b], i);
    }
    shape.setAttribute("position", new BufferAttribute(numbers, 3));
    shape.setAttribute("color", new BufferAttribute(numbers2, 3));
    shape.computeVertexNormals();
    models[key] = shape;
  }
  Object.assign(models, {
    felucca: felucca(),
    feluccaTiedUp: feluccaTiedUp(),
    cedarBoat: cedarBoat(),
    cedarBoatTorn: cedarBoat({ torn: true }),
    cedarBoatTiedUp: cedarBoatTiedUp(),
    cedarBoatRowing: cedarBoatRowing(),
    canoe: reedBoat(),
  });
  // The same boats with a weavers' guild's sail, and at work on changing it (sails.js).
  rigBoats();
  models.palmA = palmShape(1.12, 0.1, 1);
  models.palmB = palmShape(0.84, -0.07, 2);
  models.palmC = palmShape(1.05, 0.2, 3);
}
