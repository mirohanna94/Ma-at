// The city models: houses, temples, statues, flags, ruins, riots and smoke.
import { ConeGeometry, Group, IcosahedronGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BLUE, RED, SANDSTONE } from "./palette.js";
import { addMesh, box, cylinder, material, paint, paintedMaterial, placeShape, stamp } from "./shapes.js";
import { world } from "./stage.js";
import { lerp, TAU } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { scatter } from "../map/scatter.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { frameCount } from "../movement/frame.js";
import { hairOf, PERSON_SIZE } from "../movement/people.js";
import { jobPose } from "../movement/poses.js";
import { drawPerson } from "../movement/skeleton.js";
import { hatesKing } from "../rules/cities.js";
import { state } from "../rules/state.js";

export let cityModels;
export const ruins = {};

export function animateCities(seconds, time) {
  const game = state;
  if (game.cities) {
    game.cities.forEach((city, index) => {
      const model = cityModels[index];
      const rioting = city.stage === 2;
      if (model.rise) {
        model.rise = Math.min(0, lerp(model.rise, 0.08, seconds * 1.3));
        model.o.position.y = 0.04 + model.rise;
      }
      model.flag.visible = !hatesKing(city);
      if (city.statue) {
        if (!model.st0.visible) {
          model.st0.visible = true;
          if (frameCount > 30) {
            model.up = -2.2;
          }
        }
        model.up = lerp(model.up, 0, seconds * 0.9);
        model.st0.position.y = model.up;
        model.head.visible = !city.statue.cut;
      } else {
        model.st0.visible = false;
      }
      model.hot = lerp(model.hot, rioting ? 1 : 0, seconds * 1.2);
      model.smoke.forEach((puff, index2) => {
        puff.visible = model.hot > 0.05;
        if (!puff.visible) {
          return;
        }
        const rise = (time * 0.16 + index2 / 7) % 1;
        const chimneyX = index2 < 7 ? -0.9 : 0.75;
        puff.position.set(
          chimneyX + rise * 0.9 + Math.sin(index2 * 3 + time) * 0.06,
          0.5 + rise * 3,
          -0.4 + (index2 % 2) * 0.3,
        );
        puff.scale.setScalar((0.35 + rise * 1.5) * model.hot * (rise > 0.8 ? (1 - rise) * 5 : 1));
        puff.rotation.y = index2 + time * 0.3;
      });
      if (rioting) {
        for (let i = 0; i < 16; i++) {
          stamp.position.set(
            model.x - 1 + (i % 6) * 0.4 + (i % 2) * 0.1,
            0.08,
            model.z + 1.45 + Math.floor(i / 6) * 0.38,
          );
          stamp.rotation.set(0, Math.sin(i * 2.3) * 0.9, 0);
          stamp.scale.setScalar(PERSON_SIZE * 0.95);
          stamp.updateMatrix();
          drawPerson(stamp.matrix, jobPose("protest", time + i * 1.9), hairOf(i));
        }
      }
    });
  }
}

export const DOCK_TOP = 0.2;

// A stone way from the city wall down to the water. It is one unit long, and stretched to fit.
function buildDock() {
  const dock = new Group();
  addMesh(box(0.72, 0.17, 1, "#e6cb95", 0, 0, 0.5), paintedMaterial, 0, 0, 0, 0, dock);
  addMesh(
    mergeGeometries([
      box(1.35, 0.17, 0.42, "#dcbb84", 0, 0.002, 0.13),
      box(0.12, 0.38, 0.12, "#dcbb84", -0.62, 0.1, 0.02),
      box(0.12, 0.38, 0.12, "#dcbb84", 0.62, 0.1, 0.02),
    ]),
    paintedMaterial,
    0,
    0,
    0,
    0,
    dock,
  );
  world.add(dock);
  return dock;
}

// Puts a city's dock where the city is now, reaching from the river to its wall.
export function placeDock(model) {
  const middle = riverZ(model.x);
  const side = model.z > middle ? 1 : -1;
  const water = riverHalfWidth(model.x) - 0.12;
  model.dock.position.set(model.x, 0.03, middle + side * water);
  model.dock.rotation.y = side > 0 ? 0 : Math.PI;
  model.dock.children[0].scale.z = Math.max(0.5, Math.abs(model.z - middle) - 1.15 - water);
}

// How high somebody stands on a city's dock at this place, or 0 where there is no dock.
export function dockHeight(x, z) {
  const model = cityModels.find((city) => city.dock.visible && Math.abs(city.x - x) < 0.42);
  if (!model) {
    return 0;
  }
  const middle = riverZ(model.x);
  const away = (z - middle) * (model.z > middle ? 1 : -1);
  return away > 0 && away < Math.abs(model.z - middle) - 1.1 ? DOCK_TOP : 0;
}

export function buildCities() {
  cityModels = CITY_SPOTS.map((spot, index) => {
    const group = new Group();
    const x = spot.x;
    const z = riverZ(x) + spot.s * (fieldEdge(x) + (spot.s > 0 ? 2 : 2.1));
    group.position.set(x, 0.04, z);
    world.add(group);
    const white = index === 1 ? "#f4ecd8" : "#d9ae72";
    const halfWidth = 1.75;
    const halfDepth = 1.05;
    const parts = [
      box(halfWidth * 2, 0.42, 0.13, white, 0, 0, -halfDepth),
      box(0.13, 0.42, halfDepth * 2, white, -halfWidth, 0, 0),
      box(0.13, 0.42, halfDepth * 2, white, halfWidth, 0, 0),
      box(halfWidth - 0.32, 0.42, 0.13, white, -(halfWidth + 0.32) / 2, 0, halfDepth),
      box(halfWidth - 0.32, 0.42, 0.13, white, (halfWidth + 0.32) / 2, 0, halfDepth),
      box(0.26, 0.72, 0.26, white, -0.42, 0, halfDepth),
      box(0.26, 0.72, 0.26, white, 0.42, 0, halfDepth),
    ];
    for (const sideX of [-1, 1]) {
      for (const sideZ of [-1, 1]) {
        parts.push(box(0.3, 0.6, 0.3, white, sideX * halfWidth, 0, sideZ * halfDepth));
      }
    }
    const houseColours = ["#c98f55", "#d6a066", "#e0b77e"];
    for (let i = 0; i < 11; i++) {
      const column = i % 4;
      const row = Math.floor(i / 4);
      if (i === 5 || i === 6) {
        continue;
      }
      const height = 0.3 + scatter() * 0.38;
      const houseX = -1.25 + column * 0.82 + scatter() * 0.1;
      const houseZ = -0.66 + row * 0.62;
      parts.push(
        box(0.52, height, 0.44, houseColours[(i + index) % 3], houseX, 0, houseZ),
        box(0.56, 0.05, 0.48, houseColours[(i + index + 1) % 3], houseX, height, houseZ),
        box(0.1, 0.17, 0.02, "#5a3a22", houseX, 0, houseZ + 0.225),
      );
    }
    const blue = "#2f4f86";
    const gold = "#f0c24a";
    if (index === 0) {
      parts.push(
        box(0.62, 0.22, 0.62, SANDSTONE, 0, 0, -0.05),
        box(0.26, 0.52, 0.3, blue, 0, 0.22, -0.1),
        box(0.22, 0.22, 0.24, blue, 0, 0.74, 0.02),
        box(0.06, 0.12, 0.05, blue, -0.08, 0.94, 0.02),
        box(0.06, 0.12, 0.05, blue, 0.08, 0.94, 0.02),
        box(0.24, 0.05, 0.25, gold, 0, 0.7, 0.02),
      );
    }
    if (index === 1) {
      parts.push(
        box(0.9, 0.2, 0.7, SANDSTONE, 0, 0, -0.05),
        box(0.34, 0.95, 0.26, "#e7c793", 0, 0.2, -0.05),
        box(0.24, 0.24, 0.24, "#e7c793", 0, 1.15, -0.03),
        box(0.3, 0.3, 0.2, gold, 0, 1.16, -0.1),
        box(0.1, 0.7, 0.1, "#e7c793", 0.22, 0.3, 0.05),
        box(0.1, 0.7, 0.1, "#e7c793", -0.22, 0.3, 0.05),
      );
    }
    if (index === 2) {
      parts.push(
        box(0.5, 1.35, 0.5, "#c98a5c", 0, 0, -0.05),
        box(0.62, 0.12, 0.62, white, 0, 1.35, -0.05),
        box(0.12, 0.14, 0.62, white, -0.25, 1.47, -0.05),
        box(0.12, 0.14, 0.62, white, 0.25, 1.47, -0.05),
      );
    }
    if (index === 3) {
      parts.push(
        box(0.8, 0.16, 0.6, SANDSTONE, 0, 0, -0.05),
        box(0.3, 0.5, 0.3, "#e9d9b0", 0, 0.16, -0.1),
        placeShape(paint(new SphereGeometry(0.17, 8, 6), blue), 0, 0.82, -0.02),
        placeShape(paint(new ConeGeometry(0.05, 0.42, 6), "#17120f"), 0, 0.72, 0.24, 2, 0, 0),
      );
    }
    if (index === 4) {
      parts.push(
        box(0.9, 0.7, 0.6, "#ecd2a0", 0, 0, -0.1),
        box(0.96, 0.1, 0.66, BLUE, 0, 0.7, -0.1),
        cylinder(0.05, 0.04, 0.7, RED, -0.3, 0, 0.28, 7),
        cylinder(0.05, 0.04, 0.7, RED, 0.3, 0, 0.28, 7),
      );
    }
    if (index === 5) {
      parts.push(
        box(0.8, 0.12, 0.6, SANDSTONE, 0, 0, -0.05),
        box(0.08, 0.95, 0.08, "#7a4a26", -0.28, 0.12, 0),
        box(0.08, 0.95, 0.08, "#7a4a26", 0.28, 0.12, 0),
        box(0.7, 0.07, 0.07, "#7a4a26", 0, 1.03, 0),
        box(0.44, 0.6, 0.03, "#8a5a9c", 0, 0.4, 0),
      );
    }
    if (index === 6) {
      parts.push(
        box(1, 0.3, 0.8, "#e9e2cf", 0, 0, -0.05),
        box(0.7, 0.28, 0.56, "#d8d0bb", 0, 0.3, -0.05),
        box(0.16, 0.7, 0.16, "#3f8f6b", 0, 0.58, -0.05),
        box(0.42, 0.12, 0.1, gold, 0, 1.28, -0.05),
      );
    }
    if (index === 7) {
      parts.push(
        box(0.7, 0.5, 0.5, "#ecd2a0", 0, 0, -0.05),
        box(0.24, 0.44, 0.26, "#9a6a34", 0, 0.5, -0.05),
        box(0.2, 0.2, 0.2, "#9a6a34", 0, 0.94, 0.02),
        box(0.07, 0.07, 0.12, gold, 0, 0.98, 0.16),
        box(0.08, 0.36, 0.34, "#7a4a26", -0.17, 0.52, -0.08),
        box(0.08, 0.36, 0.34, "#7a4a26", 0.17, 0.52, -0.08),
      );
    }
    if (index === 8) {
      for (let i = 0; i < 6; i++) {
        parts.push(
          box(0.9 - i * 0.11, 0.12, 0.13, i % 2 ? "#b5634c" : "#c9735a", 0, i * 0.12, 0.3 - i * 0.12),
        );
      }
    }
    parts.push(
      cylinder(0.025, 0.02, 1.15, "#6b4423", -0.42, 0.7, halfDepth, 6),
      cylinder(0.025, 0.02, 1.15, "#6b4423", 0.42, 0.7, halfDepth, 6),
    );
    const mesh = addMesh(mergeGeometries(parts), paintedMaterial, 0, 0, 0, 0, group);
    const look = material(spot.flag);
    const mesh2 = addMesh(
      mergeGeometries([
        box(0.42, 0.24, 0.03, "#ffffff", -0.2, 1.58, halfDepth),
        box(0.42, 0.24, 0.03, "#ffffff", 0.64, 1.58, halfDepth),
      ]),
      look,
      0,
      0,
      0,
      0,
      group,
    );
    const look2 = material("#6d6058", {
      transparent: true,
      opacity: 0.62,
      flatShading: false,
    });
    const smoke = [...Array(14)].map((item, index2) => {
      const mesh3 = addMesh(new IcosahedronGeometry(0.3, 2), look2, 0, 0, 0, 0, group);
      mesh3.castShadow = false;
      mesh3.visible = false;
      return mesh3;
    });
    const look3 = material("#eebc3e", {
      metalness: 0.35,
      roughness: 0.4,
      emissive: "#5a3a00",
      emissiveIntensity: 0.35,
    });
    const cityId = spot.id;
    const statueParts = {
      bub: [
        box(0.2, 0.18, 0.18, "#fff", 0, 0.86, 0),
        box(0.1, 0.08, 0.1, "#fff", 0, 0.87, 0.12),
        box(0.06, 0.13, 0.04, "#fff", -0.07, 1.03, 0),
        box(0.06, 0.13, 0.04, "#fff", 0.07, 1.03, 0),
        cylinder(0.03, 0.03, 0.3, "#fff", 0.27, 0.55, 0.14, 6),
        box(0.12, 0.16, 0.04, "#fff", 0.27, 0.85, 0.14),
      ],
      mem: [
        box(0.18, 0.2, 0.17, "#fff", 0, 0.86, 0),
        cylinder(0.1, 0.08, 0.07, "#fff", 0, 1.05, -0.01, 8),
        box(0.05, 0.13, 0.05, "#fff", 0, 0.76, 0.1),
        cylinder(0.025, 0.025, 1, "#fff", 0, 0.2, 0.2, 6),
        box(0.14, 0.05, 0.05, "#fff", 0, 1.18, 0.2),
      ],
      her: [
        box(0.17, 0.17, 0.2, "#fff", 0, 0.86, 0.02),
        box(0.1, 0.1, 0.12, "#fff", 0, 0.86, 0.15),
        box(0.05, 0.17, 0.12, "#fff", -0.13, 0.84, 0),
        box(0.05, 0.17, 0.12, "#fff", 0.13, 0.84, 0),
        box(0.05, 0.3, 0.04, "#fff", -0.06, 1.03, 0),
        box(0.05, 0.3, 0.04, "#fff", 0.06, 1.03, 0),
        placeShape(paint(new SphereGeometry(0.09, 10, 8), "#fff"), 0, 1.12, 0.02),
      ],
      hrm: [
        box(0.14, 0.16, 0.14, "#fff", 0, 0.86, 0),
        box(0.05, 0.05, 0.16, "#fff", 0, 0.92, 0.13),
        box(0.04, 0.12, 0.04, "#fff", 0, 0.8, 0.22),
        placeShape(paint(new SphereGeometry(0.1, 10, 8), "#fff"), 0, 1.14, 0),
        box(0.3, 0.04, 0.05, "#fff", 0, 1.03, 0),
        box(0.2, 0.26, 0.03, "#fff", 0.16, 0.45, 0.17),
      ],
      wst: [
        box(0.16, 0.16, 0.15, "#fff", 0, 0.86, 0),
        box(0.2, 0.06, 0.18, "#fff", 0, 1.02, 0),
        box(0.09, 0.5, 0.05, "#fff", -0.055, 1.08, 0),
        box(0.09, 0.5, 0.05, "#fff", 0.055, 1.08, 0),
        box(0.05, 0.12, 0.05, "#fff", 0, 0.75, 0.09),
      ],
      sai: [
        box(0.16, 0.17, 0.15, "#fff", 0, 0.86, 0),
        cylinder(0.1, 0.12, 0.12, "#fff", 0, 1.02, 0, 8),
        box(0.08, 0.3, 0.05, "#fff", 0, 1.12, -0.08),
        placeShape(box(0.04, 0.62, 0.03, "#fff"), 0, 0.5, 0.17, 0, 0, 0.7),
        placeShape(box(0.04, 0.62, 0.03, "#fff"), 0, 0.5, 0.19, 0, 0, -0.7),
      ],
      abd: [
        box(0.16, 0.17, 0.15, "#fff", 0, 0.86, 0),
        cylinder(0.1, 0.05, 0.36, "#fff", 0, 1.02, 0, 8),
        placeShape(paint(new SphereGeometry(0.06, 8, 6), "#fff"), 0, 1.42, 0),
        box(0.05, 0.26, 0.05, "#fff", -0.16, 1.03, 0),
        box(0.05, 0.26, 0.05, "#fff", 0.16, 1.03, 0),
        placeShape(box(0.04, 0.4, 0.03, "#fff"), 0, 0.52, 0.15, 0, 0, 0.6),
        placeShape(box(0.04, 0.4, 0.03, "#fff"), 0, 0.52, 0.17, 0, 0, -0.6),
      ],
      edf: [
        box(0.19, 0.18, 0.18, "#fff", 0, 0.86, 0),
        box(0.06, 0.06, 0.1, "#fff", 0, 0.9, 0.12),
        cylinder(0.1, 0.11, 0.12, "#fff", 0, 1.03, 0, 8),
        cylinder(0.07, 0.03, 0.24, "#fff", 0, 1.13, 0, 8),
        box(0.08, 0.42, 0.24, "#fff", -0.28, 0.42, -0.12),
        box(0.08, 0.42, 0.24, "#fff", 0.28, 0.42, -0.12),
      ],
      ele: [
        box(0.17, 0.17, 0.2, "#fff", 0, 0.86, 0.02),
        box(0.1, 0.1, 0.12, "#fff", 0, 0.86, 0.15),
        box(0.28, 0.05, 0.05, "#fff", -0.2, 1, 0),
        box(0.28, 0.05, 0.05, "#fff", 0.2, 1, 0),
        box(0.05, 0.05, 0.14, "#fff", -0.33, 1, 0.06),
        box(0.05, 0.05, 0.14, "#fff", 0.33, 1, 0.06),
        cylinder(0.12, 0.15, 0.2, "#fff", 0, 0.4, 0.22, 9),
      ],
    }[cityId];
    const group2 = new Group();
    group2.position.set(1.25, 0, halfDepth + 0.55);
    group2.scale.setScalar(1.25);
    group.add(group2);
    addMesh(box(0.62, 0.2, 0.5, SANDSTONE), paintedMaterial, 0, 0, 0, 0, group2);
    const mesh3 = addMesh(
      mergeGeometries([
        box(0.13, 0.4, 0.16, "#fff", -0.1, 0.2, 0.02),
        box(0.13, 0.4, 0.16, "#fff", 0.1, 0.2, 0.02),
        box(0.36, 0.3, 0.2, "#fff", 0, 0.56, 0),
        box(0.08, 0.32, 0.1, "#fff", -0.23, 0.52, 0.03),
        box(0.08, 0.32, 0.1, "#fff", 0.23, 0.52, 0.03),
      ]),
      look3,
      0,
      0,
      0,
      0,
      group2,
    );
    const mesh4 = addMesh(mergeGeometries(statueParts), look3, 0, 0, 0, 0, group2);
    group2.visible = false;
    return {
      o: group,
      dock: buildDock(),
      x,
      z,
      x0: x,
      z0: z,
      s: spot.s,
      flag: mesh2,
      smoke,
      hot: 0,
      st0: group2,
      head: mesh4,
      up: 0,
      wall: white,
    };
  });
  for (const cityIndex of RIVERSIDE_CITIES) {
    const model = cityModels[cityIndex];
    const parts = [];
    const group = new Group();
    group.position.set(model.x0, 0.04, model.z0);
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * TAU;
      const size = 0.1 + scatter() * 0.34;
      parts.push(
        box(
          0.3 + scatter() * 0.7,
          size,
          0.14,
          model.wall,
          Math.cos(angle) * 1.6,
          0,
          Math.sin(angle) * 0.95,
          -angle + Math.PI / 2 + scatter() * 0.2,
        ),
      );
    }
    for (let i = 0; i < 6; i++) {
      parts.push(
        box(
          0.4,
          0.08 + scatter() * 0.2,
          0.36,
          i % 2 ? "#c9a06a" : "#d6b27c",
          -1 + scatter() * 2,
          0,
          -0.5 + scatter() * 1,
          scatter(),
        ),
      );
    }
    for (let i = 0; i < 5; i++) {
      const shape = placeShape(
        paint(new SphereGeometry(0.5 + scatter() * 0.5, 10, 6, 0, TAU, 0, Math.PI / 2), "#e9c78e"),
        -1.5 + i * 0.75,
        -0.03,
        0.2 + scatter() * 0.9 - 0.5,
      );
      shape.scale(1, 0.34, 1);
      parts.push(shape);
    }
    addMesh(mergeGeometries(parts), paintedMaterial, 0, 0, 0, 0, group);
    const group2 = new Group();
    group2.position.set(1.25, -0.55, 1.6);
    group2.rotation.set(0.12, 0.2, 0.16);
    group2.scale.setScalar(1.25);
    const look = material("#bfa678");
    addMesh(model.st0.children[1].geometry, look, 0, 0, 0, 0, group2);
    addMesh(model.st0.children[2].geometry, look, 0, 0, 0, 0, group2);
    group.add(group2);
    group.visible = false;
    world.add(group);
    ruins[cityIndex] = {
      o: group,
      god: group2,
    };
  }
}
