// What everybody near a raid does who isn't in it: they see the enemy, run for their lives along the river, and come home
// when it's over. Their own work stands still meanwhile, so each of them has one place to leave and to come back to.
import { Matrix4, Quaternion, Vector3 } from "three";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { cityModels } from "../art/city-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { jobPose, walkPose } from "./poses.js";
import { raid, RAID_LASTS, SEEN } from "./raid-clock.js";
import { standingHeight } from "./river-people.js";

const EARSHOT = 13;
const OUT_OF_SIGHT = 17; // how far they run
const FAST = 2.5;
const HOMEWARDS = 2.1;
const UPRIGHT = new Vector3(0, 1, 0);

const place = new Matrix4();
const at = new Vector3();
const turned = new Quaternion();
const size = new Vector3();
const facing = new Vector3();
const smooth = (share) => share * share * (3 - 2 * share);

// The same number from 0 to 1 for the same place.
function chanceOf(x, z) {
  const value = Math.sin(x * 91.7 + z * 47.3) * 43758.5453;
  return value - Math.floor(value);
}

// Round the city and not through it.
function roundTheCity(x, z, fromZ, gone) {
  const { x: cityX, z: cityZ } = cityModels[raid.scene];
  const near = clamp((HALF_WIDTH + 1.6 - Math.abs(x - cityX)) / 1.1, 0, 1);
  const front = fromZ > cityZ - 0.2;
  const edge = front ? cityZ + HALF_DEPTH + 0.75 : cityZ - HALF_DEPTH - 0.6;
  const inside = front ? z < edge : z > edge;
  return inside ? lerp(z, edge, smooth(near) * Math.min(1, gone)) : z;
}

export function runaway(person) {
  const { age, side } = raid;
  at.setFromMatrixPosition(person);
  const { x, z } = at;
  const away = x - raid.x;
  if (age < SEEN - 0.4 || Math.abs(away) > EARSHOT) {
    return null;
  }
  const middle = riverZ(x);
  if (Math.abs(z - middle) < riverHalfWidth(x) + 0.1) {
    return null; // on the water, where nobody can get at them
  }
  const chance = chanceOf(x, z);
  size.setFromMatrixScale(person);
  const toEnemy = (side * Math.PI) / 2;
  const looks = SEEN - 0.4 + chance * 0.5;
  if (Math.sign(z - middle) !== Math.sign(cityModels[raid.scene].z - middle)) {
    // Across the river they stand and watch.
    const watches = clamp((age - looks) / 0.4, 0, 1) * clamp((RAID_LASTS + 4 + chance * 4 - age) / 0.4, 0, 1);
    if (!watches) {
      return null;
    }
    const turn = Math.atan2(-away, cityModels[raid.scene].z - z);
    return sent(x, at.y, z, person, turn, watches, jobPose(chance < 0.6 ? "shadeEyes" : "watch", age));
  }
  const leaves = SEEN + 0.35 + chance * 0.6 + Math.max(0, 5 - away * side) * 0.05;
  const homeAt = RAID_LASTS + 1 + chance;
  const gone = Math.min(OUT_OF_SIGHT, Math.max(0, age - leaves) * FAST * (0.88 + chance * 0.24));
  const back = Math.max(0, age - homeAt) * HOMEWARDS * (0.9 + chance * 0.2);
  const far = gone - back;
  if (gone >= OUT_OF_SIGHT && back === 0) {
    return false;
  }
  if (far <= 0) {
    if (back || age < looks) {
      return null;
    }
    return sent(x, at.y, z, person, toEnemy, clamp((age - looks) / 0.25, 0, 1), jobPose("shadeEyes", age));
  }
  const placeAfter = (distance) => {
    const newX = x - side * distance;
    return [newX, roundTheCity(newX, z + (riverZ(newX) - middle) * Math.min(1, distance), z, distance)];
  };
  const [newX, newZ] = placeAfter(far);
  const [nextX, nextZ] = placeAfter(far + 0.1);
  const way = back ? -1 : 1;
  const turn = Math.atan2((nextX - newX) * way, (nextZ - newZ) * way);
  const phase = far / 0.08 + chance * 6;
  const looking = Math.sin(age * 2 + chance * 9) > 0.75 ? side : 0;
  const pose = back ? walkPose(-phase, 1.1) : running(phase, looking);
  const height = lerp(at.y, standingHeight(newX, newZ), Math.min(1, far * 2));
  return sent(newX, height, newZ, person, turn, clamp(far * 3, 0, 1), pose);
}

function running(phase, back) {
  const pose = walkPose(phase, 1.4, undefined, 0, true);
  pose.twist += back * 0.7;
  return pose;
}

const answer = { person: place, pose: null };
function sent(x, y, z, person, turn, share, pose) {
  // From the way they were facing to the way they're going.
  facing.setFromMatrixColumn(person, 2);
  const from = Math.atan2(facing.x, facing.z);
  const round = Math.atan2(Math.sin(turn - from), Math.cos(turn - from));
  turned.setFromAxisAngle(UPRIGHT, from + round * share);
  place.compose(at.set(x, y, z), turned, size);
  answer.pose = pose;
  return answer;
}
