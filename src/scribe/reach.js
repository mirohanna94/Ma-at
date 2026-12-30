// Moves a hand of the scribe. You give it a goal that can itself be moving, such as the edge of a scroll that is being unrolled, and
// the hand goes there and stays with it until it gets another goal.
import * as THREE from "three";
import { METRE, POSES } from "./figure.js";

const mix = THREE.MathUtils.lerp;
const TIPS = { tip: "middle-fingerTip", thumb: "thumbTip" };
const turned = new THREE.Euler(0, 0, 0, "YXZ");

// A hand is heavy: it takes a while to get going, and slows down before it arrives.
const heavy = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export class Reach {
  constructor(hand, animate) {
    Object.assign(this, { hand, animate, count: 0, settled: true });
  }
  // A goal gives { point, yaw, pitch, roll, pose, by }: `by` is the part of the hand that comes to that point.
  go(goal, ms, lift = 0, ease = heavy) {
    const from = this.now ?? goal();
    const count = ++this.count;
    this.goal = goal;
    this.settled = false;
    return this.animate(
      ms,
      (t) => {
        if (count !== this.count) {
          return;
        }
        const to = goal();
        const between = (name) => mix(from[name] ?? 0, to[name] ?? 0, t);
        this.hand.between(POSED(from), POSED(to), t);
        // Where the wrist has to be, for the part that matters to be at the point.
        const wrist = this.wristOf(from).lerp(this.wristOf(to), t);
        wrist.y += Math.sin(t * Math.PI) * lift;
        this.put(wrist, between("yaw"), between("pitch"), between("roll"));
        this.now =
          t === 1
            ? to
            : {
                ...to,
                wrist,
                yaw: between("yaw"),
                pitch: between("pitch"),
                roll: between("roll"),
                posed: this.hand.pose,
              };
        this.settled = t === 1;
      },
      ease,
    );
  }
  // Closes or opens the hand where it is.
  grip(pose, ms) {
    const goal = this.goal;
    return this.go(() => ({ ...goal(), pose }), ms);
  }
  wristOf(goal) {
    if (goal.wrist) {
      return goal.wrist.clone();
    }
    const pose = this.hand.pose;
    this.hand.between(goal.pose, goal.pose, 1);
    const offset = (goal.by ? this.hand[TIPS[goal.by]] : this.hand.pinch).clone();
    this.hand.pose = pose;
    this.hand.bend();
    offset
      .multiplyScalar(this.hand.group.scale.x)
      .applyEuler(turned.set(goal.pitch ?? 0, goal.yaw ?? 0, goal.roll ?? 0));
    return goal.point.clone().sub(offset);
  }
  put(wrist, yaw, pitch, roll) {
    this.hand.group.position.copy(wrist);
    this.hand.group.rotation.set(pitch, yaw, roll, "YXZ");
    this.hand.group.updateMatrixWorld(true);
  }
  // Keeps up with a goal that moves.
  follow() {
    if (this.settled && this.goal) {
      this.now = this.goal();
      this.hand.between(this.now.pose, this.now.pose, 1);
      this.put(this.wristOf(this.now), this.now.yaw ?? 0, this.now.pitch ?? 0, this.now.roll ?? 0);
    }
  }
  get pinch() {
    return this.hand.pinch.clone().applyMatrix4(this.hand.group.matrixWorld);
  }
}
const POSED = (goal) => goal.posed ?? goal.pose ?? POSES.rest;

// The brush of a scribe: a rush, chewed soft at the end. It stands on its nib.
export const NIB = 0.052 * METRE; // from the fingers down to the nib
const LEANS = new THREE.Vector3(0.42, 0.82, 0.4).normalize();
export function makeBrush() {
  const brush = new THREE.Group();
  const part = (low, high, from, to, look) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(high, low, to - from, 12).translate(0, (from + to) / 2, 0),
      look,
    );
    mesh.castShadow = true;
    brush.add(mesh);
  };
  const rush = new THREE.MeshStandardMaterial({ color: "#b58a4c", roughness: 0.7 });
  part(0.0035, 0.014, 0, 0.055, new THREE.MeshStandardMaterial({ color: "#17100c", roughness: 0.9 }));
  part(0.014, 0.012, 0.055, 0.74, rush);
  brush.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LEANS);
  return brush;
}
// Where the fingers are when the nib is at a point.
export const overNib = (nib) => nib.clone().addScaledVector(LEANS, NIB);
