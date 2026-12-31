// Whole bodies as round limbs, to measure whether somebody goes through somebody else. Hands and forearms may touch another
// body, because that's how people push, hold and help each other. They only mustn't go right through it.
import { Vector3 } from "three";
import { BODY_SCALE, places } from "../../src/movement/body-poses.js";
import { BONES } from "../../src/movement/bones.js";
import { bodyOf } from "../../src/movement/keyed-people.js";

const [TORSO, HEAD, THIGH, SHIN, ARM] = [0.05, 0.043, 0.036, 0.022, 0.017];
const SKIRT = { woman: 0.06 }; // a long dress is wider than the legs in it

const nearest = (value) => Math.max(0, Math.min(1, value));
const [one, other, between] = [new Vector3(), new Vector3(), new Vector3()];
/** How far the middles of two limbs are from each other. */
function apart([a, b], [c, d]) {
  one.subVectors(b, a);
  other.subVectors(d, c);
  between.subVectors(a, c);
  const [aa, bb, ab] = [one.dot(one) || 1e-9, other.dot(other) || 1e-9, one.dot(other)];
  const [ac, bc] = [one.dot(between), other.dot(between)];
  const flat = aa * bb - ab * ab;
  let s = flat > 1e-9 ? nearest((ab * bc - ac * bb) / flat) : 0;
  let t = (ab * s + bc) / bb;
  if (t < 0 || t > 1) {
    t = nearest(t);
    s = nearest((ab * t - ac) / aa);
  }
  return between.addScaledVector(one, s).addScaledVector(other, -t).length();
}

/** The limbs of an actor who has been placed: { name, ends, thick, isArm }. */
export function limbsOf({ person }) {
  bodyOf(person, 0);
  const at = (bone) =>
    new Vector3(...places.slice(BONES[bone] * 3, BONES[bone] * 3 + 3))
      .multiplyScalar(BODY_SCALE)
      .applyMatrix4(person.at);
  const { scale } = person;
  const limb = (name, ends, thick, isArm = false) => ({ name, ends, thick: thick * scale, isArm });
  const middle = at("chest");
  const legs = SKIRT[person.look.body];
  const head = person.head.clone();
  return [
    limb("head", [head, at("neck")], HEAD),
    ...["left", "right"].flatMap((side) => [
      limb("body", [at(side + "Arm").lerp(middle, 0.45), at(side + "Thigh")], TORSO),
      limb("thigh", [at(side + "Thigh"), at(side + "Shin")], legs ?? THIGH),
      limb("shin", [at(side + "Shin"), at(side + "Foot")], legs ?? SHIN),
      limb("upper arm", [at(side + "Arm"), at(side + "Forearm")], ARM),
      limb("forearm", [at(side + "Forearm"), at(side + "Hand")], ARM, true),
    ]),
  ];
}

/** The deepest that these two go into each other, in the measure of the map, where a grown man is 0.75 high. */
export function deepest(limbs, others) {
  let worst = { deep: -1 };
  for (const mine of limbs) {
    for (const theirs of others) {
      if (mine.isArm && theirs.isArm) {
        continue;
      }
      // A hand on a chest gives way a little. An arm through it doesn't.
      const gives = mine.isArm || theirs.isArm ? 0.03 : 0;
      const deep = mine.thick + theirs.thick - gives - apart(mine.ends, theirs.ends);
      if (deep > worst.deep) {
        worst = { deep, parts: `${mine.name} in ${theirs.name}` };
      }
    }
  }
  return worst;
}
