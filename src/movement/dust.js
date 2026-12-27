// The ring under a spot you can drop people on, and the dust when they land.
import { IcosahedronGeometry, MeshBasicMaterial, MeshStandardMaterial, RingGeometry } from "three";
import { addMesh } from "../art/shapes.js";
import { lerp, TAU } from "../lib/maths.js";
import { workSpot } from "../map/geography.js";
import { heldPeople } from "./people.js";

let dropRing;
let dustPuffs;
let dustAge = 9;
let dustX = 0;
let dustZ = 0;

export function puffAt(x, z) {
  dustX = x;
  dustZ = z;
  dustAge = 0;
}

export function animateDropRing(seconds, time) {
  const over = heldPeople.on && heldPeople.over;
  dropRing.material.opacity = lerp(dropRing.material.opacity, over ? 0.75 : 0, seconds * 10);
  if (over) {
    const spot = workSpot(heldPeople.over);
    dropRing.position.set(spot.x, 0.16, spot.z);
    dropRing.scale.setScalar(1.7 + Math.sin(time * 6) * 0.08);
  }
}

export function animateDust(seconds) {
  dustAge += seconds;
  dustPuffs.forEach((puff, index) => {
    const angle = (index / 12) * TAU;
    const age = Math.min(1, dustAge / 0.55);
    puff.visible = age < 1;
    if (age < 1) {
      puff.position.set(
        dustX + Math.cos(angle) * (0.4 + age * 1.5),
        0.12 + Math.sin(age * 3.1) * 0.3,
        dustZ + Math.sin(angle) * (0.3 + age * 1.1),
      );
      puff.scale.setScalar(1 + age * 1.4);
      puff.material.opacity = (1 - age) * 0.8;
    }
  });
}

export function buildDust() {
  dropRing = addMesh(
    new RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: "#a3341c",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    0,
    0.14,
    0,
  );
  dropRing.castShadow = false;
  dropRing.renderOrder = 3;
  dustPuffs = [...Array(12)].map(() => {
    const mesh = addMesh(
      new IcosahedronGeometry(0.13, 1),
      new MeshStandardMaterial({
        color: "#f3dfb6",
        transparent: true,
        opacity: 0,
        roughness: 1,
      }),
      0,
      -1,
      0,
    );
    mesh.castShadow = false;
    return mesh;
  });
}
