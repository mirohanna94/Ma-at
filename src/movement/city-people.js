// The crowds of the city that is drawn at its true size (src/art/great-city.js): people in its streets, at its markets and on the
// way to its temple. They are there as soon as the street is. From close by they walk joint by joint, like everybody else.
import { InstancedMesh, Object3D, Sphere, Vector3 } from "three";
import { greatCity, STREET_LEVEL } from "../art/great-city.js";
import { farPeople } from "../art/people-models.js";
import { world } from "../art/stage.js";
import { chance } from "../lib/chance.js";
import { TAU } from "../lib/maths.js";
import {
  FACING_RIVER,
  HOUSE_SIZE,
  SQUARES,
  streets,
  TEMPLE_FRONT,
  TEMPLES,
  toMap,
} from "../map/great-city.js";
import { riverZ } from "../map/geography.js";
import { state } from "../rules/state.js";
import { view } from "./camera.js";
import { hairOf } from "./people.js";
import { jobPose, walkPose } from "./poses.js";
import { drawTownsperson } from "./skeleton.js";

const SIZE = 0.31 * HOUSE_SIZE;
const PACE = 0.085;
const TOO_HIGH_TO_SEE = 95;
const JOINTS_FROM = 21; // from closer than this
const MOST_WITH_JOINTS = 150;
const APART = 1.5; // one person for so much street, in houses

const place = new Object3D();
let folk; // { from, until, x, z, toX, toZ, turn, size, luck, walks }
let crowd;

function gather() {
  const dice = chance(4);
  folk = [];
  const add = (from, [u, v], [toU, toV], walks, until = Infinity) => {
    const start = toMap(u, v);
    const end = toMap(toU, toV);
    const long = Math.hypot(end.x - start.x, end.z - start.z);
    const turn = Math.atan2(end.x - start.x, end.z - start.z);
    const size = SIZE * (dice() < 0.14 ? 0.66 : 0.94 + dice() * 0.12);
    folk.push({ from, until, ...start, toX: end.x, toZ: end.z, long, turn, size, walks, luck: dice() });
  };
  for (const { u0, v0, u1, v1, from, until } of streets) {
    const long = Math.hypot(u1 - u0, v1 - v0);
    const [acrossU, acrossV] = [(v1 - v0) / long, (u0 - u1) / long];
    for (let i = dice() * APART; i < long; i += APART * (0.4 + dice() * 1.2)) {
      const aside = (dice() - 0.5) * 0.2;
      const at = (share) => [
        u0 + (u1 - u0) * share + acrossU * aside,
        v0 + (v1 - v0) * share + acrossV * aside,
      ];
      add(from, at(0), at(1), dice() < 0.8, until);
    }
  }
  for (const { u, v, wide, deep, stalls, from } of SQUARES) {
    const inside = () => {
      const angle = dice() * TAU;
      const far = Math.sqrt(dice());
      return [u + Math.cos(angle) * wide * far, v + Math.sin(angle) * deep * far];
    };
    for (let i = 0; i < stalls * 5; i++) {
      add(from, inside(), inside(), dice() < 0.3);
    }
  }
  // Between the river and the gate of the temple, more of them with every bigger temple.
  for (let i = 0; i < 240; i++) {
    const [u, toU] = [(dice() - 0.5) * 2.2, (dice() - 0.5) * 2.2];
    const from = TEMPLES[Math.floor((i / 240) * TEMPLES.length)].from;
    add(from, [u, 0.6 + dice() * 1.5], [toU, TEMPLE_FRONT - 1 - dice() * 2], dice() < 0.7);
  }
}

export function buildCityPeople() {
  gather();
  crowd = new InstancedMesh(farPeople.geometry, farPeople.material, folk.length);
  crowd.count = 0;
  crowd.castShadow = true;
  const middle = toMap(0, 16);
  crowd.boundingSphere = new Sphere(new Vector3(middle.x, 0, middle.z), 19);
  world.add(crowd);
}

export function animateCityPeople(time) {
  crowd.count = 0;
  const { size: citySize } = greatCity;
  if (!state.cities || !citySize || view.d > TOO_HIGH_TO_SEE) {
    crowd.visible = false;
    return;
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const reach = view.d < JOINTS_FROM ? Math.min(5, view.d * 0.36) : 0;
  const inSight = 6 + view.d * 1.1;
  let withJoints = 0;
  folk.forEach((one, number) => {
    if (citySize < one.from || citySize >= one.until || Math.abs(one.x - view.x) > inSight) {
      return;
    }
    let { x, z, turn } = one;
    if (one.walks) {
      // There and back again.
      const way = ((time * PACE) / one.long + one.luck * 2) % 2;
      const share = way < 1 ? way : 2 - way;
      x += (one.toX - x) * share;
      z += (one.toZ - z) * share;
      turn += way < 1 ? 0 : Math.PI;
    } else {
      turn = one.luck * TAU + FACING_RIVER;
    }
    place.position.set(x, STREET_LEVEL, z);
    place.rotation.set(0, turn, 0);
    place.scale.setScalar(one.size);
    place.updateMatrix();
    if (reach && withJoints < MOST_WITH_JOINTS && Math.hypot(x - view.x, z - lookZ) < reach) {
      withJoints++;
      const load = one.luck > 0.6 ? "basket" : undefined;
      const pose = one.walks
        ? walkPose((time * PACE) / (0.093 * one.size) + one.luck * 9, 1, load, time + number)
        : jobPose("stand", time + number);
      drawTownsperson(place.matrix, pose, hairOf(number));
    } else {
      crowd.setMatrixAt(crowd.count++, place.matrix);
    }
  });
  crowd.visible = crowd.count > 0;
  crowd.instanceMatrix.needsUpdate = true;
}
