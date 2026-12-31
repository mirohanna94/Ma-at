// The people on the royal barge: twelve men at the oars, the one who beats time, the steersman, and the pharaoh under the roof.
// What the rowers do is in rowing.js. Here they get their places on board, their oars, and the marks that these leave on the water.
import { Euler, Group, Matrix4, Quaternion, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addMesh, box, cylinder, paintedMaterial, placeShape } from "../art/shapes.js";
import { putSplash } from "../art/splash-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { bargeLooks } from "./looks.js";
import { ownPose } from "./poses.js";
import { BENCHES, makeCrew, whatToDo } from "./rowing.js";
import { crowned, drawTownsperson } from "./skeleton.js";

const WOOD = "#8a4b25";
const GOLD = "#d9a84a";
const BLUE = "#3b6490";
const RED = "#98432f";
const TEAL = "#44806f";
const CREAM = "#eadcba";

export const CREW_SIZE = 0.46;
const FIRST_BENCH = -0.66; // along the barge, the one nearest the stern
const APART = 0.24;
const FROM_THE_MIDDLE = 0.236;
const DECK = 0.004;
// Where an oar turns on the side of the barge.
export const THOLE = { ahead: 0.09 * CREW_SIZE, y: 0.095 };
// The side of the barge comes in and rises towards both ends.
const LENGTH = 1.55;
export const keelHeight = (along) => 0.03 + 0.62 * Math.pow(Math.abs(along), 3.4);
export const hullWidth = (along) =>
  0.327 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(along), 2.3)), 0.62) + 0.018;
const rises = (x) => keelHeight(x / LENGTH) - keelHeight(0);
const sideAt = (x) => hullWidth(x / LENGTH) + 0.01;
export const INBOARD = 0.2;
export const OUTBOARD = 0.65;
// Where the two hands are on the oar, from the thole.
export const HANDS = { outer: 0.115, inner: 0.178 };

const WATER = -0.12; // seen from the middle of the barge

const benchX = (bench) => FIRST_BENCH + bench * APART;

function oarShape() {
  // It lies along the upright line, with the thole at 0 and the blade down.
  // The blade, from the shaft to its tip: how far down, how wide there, and its colour from there on.
  const leaf = [
    [0.41, 0.01, BLUE],
    [0.438, 0.024, CREAM],
    [0.452, 0.03, RED],
    [0.478, 0.038, GOLD],
    [0.55, 0.042, GOLD],
    [0.6, 0.034, BLUE],
    [0.635, 0.018, GOLD],
    [OUTBOARD, 0.003],
  ];
  return mergeGeometries([
    cylinder(0.0075, 0.0075, INBOARD + 0.02, WOOD, 0, -0.02, 0, 6),
    cylinder(0.0105, 0.0095, 0.03, RED, 0, INBOARD - 0.012, 0, 6),
    cylinder(0.0095, 0.008, 0.44, WOOD, 0, -0.44, 0, 6),
    // The rope that holds it.
    cylinder(0.013, 0.013, 0.02, CREAM, 0, -0.01, 0, 7),
    ...leaf.slice(1).map(([until, next], i) => {
      const [from, wide, colour] = leaf[i];
      return cylinder(next, wide, until - from, colour, 0, -until, 0, 10).scale(1, 1, 0.2);
    }),
  ]);
}

const RAIL = [FIRST_BENCH - 0.17, FIRST_BENCH + (BENCHES - 1) * APART + 0.12];
const RAIL_PARTS = 14;
function benches() {
  const parts = [];
  for (let bench = 0; bench < BENCHES; bench++) {
    const [x, oarX] = [benchX(bench) + 0.1 * CREW_SIZE, benchX(bench) - THOLE.ahead];
    for (const side of [1, -1]) {
      parts.push(
        box(0.075, 0.016, 0.15, WOOD, x, 0.052 + rises(x), side * 0.245),
        box(0.05, 0.05, 0.02, WOOD, x, 0.004 + rises(x), side * 0.19),
        // Two pegs, with the oar between them.
        ...[-0.018, 0.018].map((along) =>
          cylinder(0.005, 0.006, 0.04, GOLD, oarX + along, 0.075 + rises(oarX), side * sideAt(oarX), 5),
        ),
      );
    }
  }
  // The painted board along the side.
  const long = (RAIL[1] - RAIL[0]) / RAIL_PARTS;
  for (let i = 0; i < RAIL_PARTS; i++) {
    const [from, to] = [RAIL[0] + i * long, RAIL[0] + (i + 1) * long];
    const slant = Math.atan2(rises(to) - rises(from), long);
    for (const side of [1, -1]) {
      const turned = -side * Math.atan2(sideAt(to) - sideAt(from), long);
      const at = [(from + to) / 2, (rises(from) + rises(to)) / 2, (side * (sideAt(from) + sideAt(to))) / 2];
      parts.push(
        placeShape(box(long * 1.03, 0.045, 0.012, i % 2 ? BLUE : TEAL, 0, 0.024, 0), ...at, 0, turned, slant),
        placeShape(box(long * 1.03, 0.012, 0.022, GOLD, 0, 0.067, 0), ...at, 0, turned, slant),
      );
    }
  }
  return mergeGeometries(parts);
}

const up = new Vector3(0, 1, 0);
const out = new Vector3();
const thin = new Vector3();
const wide = new Vector3();
const turn = new Matrix4();
const hand = new Vector3();
const faces = new Euler();
const quarter = new Quaternion();
const spot = new Vector3();
const size = new Vector3();

/** Which way an oar points, from the thole to the blade, on the barge. */
export function oarWay({ side, now: { swing, dip } }, way) {
  return way.set(Math.sin(swing) * Math.cos(dip), -Math.sin(dip), side * Math.cos(swing) * Math.cos(dip));
}

/** Where a hand on the oar is, in the rower's own space. */
export function onTheOar(man, along, place) {
  oarWay(man, out);
  const x = benchX(man.bench) - THOLE.ahead;
  const s = 1 / CREW_SIZE;
  return place.set(
    (man.side * (sideAt(x) - FROM_THE_MIDDLE) - out.z * along) * s,
    (THOLE.y + rises(x) - DECK - rises(benchX(man.bench)) - out.y * along) * s,
    THOLE.ahead * s + out.x * along * s,
  );
}

/** Fills in the pose of a man on a bench. */
export function rowerPose(man, time) {
  const { side, now } = man;
  const outer = side > 0 ? 1 : 0; // which of his hands and feet is on his side of the river
  return ownPose(time * 3 + man.own, (pose, hold) => {
    pose.seated = true;
    pose.hip.set(0, now.hip[1], now.hip[0]);
    pose.bend = now.bend;
    pose.twist = side * now.twist;
    pose.nod = now.nod;
    pose.look = side * now.look;
    for (const [which, foot, x] of [
      [outer, now.front, 0.055],
      [1 - outer, now.back, -0.055],
    ]) {
      pose.feet[which].set(side * x, foot[1], foot[0]);
      pose.knees[which].set(side * x * 3, 1, 0.6);
    }
    for (const [which, along, free, own] of [
      [outer, HANDS.outer, now.outerFree, now.outer],
      [1 - outer, HANDS.inner, now.innerFree, now.inner],
    ]) {
      onTheOar(man, along, hand);
      pose.hands[which].set(
        lerp(hand.x, side * own[2], free),
        lerp(hand.y, own[1], free),
        lerp(hand.z, own[0], free),
      );
    }
    pose.fists = now.outerFree + now.innerFree < 0.6;
    if (now.cup > 0.5) {
      const { x, y, z } = pose.hands[1 - outer];
      hold("cup", x, y + 0.01, z + 0.01, 0, 1, clamp(-now.nod * 2.4, 0, 1.4) * -1);
    }
  });
}

export function createCrew(boat) {
  const crew = makeCrew();
  addMesh(benches(), paintedMaterial, 0, 0, 0, 0, boat);
  const shape = oarShape();
  const oars = crew.men.map((man) => {
    const oar = new Group();
    const x = benchX(man.bench) - THOLE.ahead;
    oar.position.set(x, THOLE.y + rises(x), man.side * sideAt(x));
    addMesh(shape, paintedMaterial, 0, 0, 0, 0, oar);
    boat.add(oar);
    return oar;
  });
  const steering = [1, -1].map((side) => {
    const oar = addMesh(
      mergeGeometries([
        cylinder(0.012, 0.012, 0.84, WOOD, 0, -0.5, 0, 6),
        box(0.1, 0.26, 0.016, GOLD, 0, -0.66, 0),
        box(0.1, 0.05, 0.02, BLUE, 0, -0.44, 0),
        box(0.1, 0.03, 0.02, RED, 0, -0.5, 0),
      ]),
      paintedMaterial,
      -1.17,
      0.36,
      side * 0.13,
      0,
      boat,
    );
    oar.userData.side = side;
    return oar;
  });

  const seed = Math.random() * 100;
  let clock = 0;
  let helm = 0; // how far the steersman pushes
  let marks = []; // what the blades leave on the water
  let drops = [];
  const place = new Vector3();

  function markTheWater(man, before) {
    const tip = (along) => {
      oarWay(man, place).multiplyScalar(along);
      place.add(oars[crew.men.indexOf(man)].position);
      return place.applyMatrix4(boat.matrix);
    };
    const splash = (many, strong) => {
      const { x, z } = tip(0.5);
      const y = boat.position.y + WATER;
      for (let i = 0; i < many; i++) {
        const angle = Math.random() * Math.PI * 2;
        const far = (0.06 + Math.random() * 0.2) * strong;
        drops.push({
          x,
          y,
          z,
          vx: Math.cos(angle) * far,
          vy: (0.35 + Math.random() * 0.4) * strong,
          vz: Math.sin(angle) * far,
          age: 0,
          size: 0.0026 + Math.random() * 0.0032,
        });
      }
    };
    if (man.wet && !before.wet) {
      splash(4, 0.8);
      const { x, z } = tip(0.5);
      marks.push({ kind: "ripple", x, z, size: 0.13, lasts: 0.9, age: 0 });
    }
    if (!man.wet && before.wet && man.phase > 0.3) {
      // Each stroke leaves a white whirl behind.
      const { x, z } = tip(0.52);
      marks.push({ kind: "foam", x, z, size: 0.1, lasts: 1.5, age: 0 });
      marks.push({ kind: "ripple", x, z, size: 0.21, lasts: 1.7, age: 0 });
      splash(3, 0.6);
    }
    if (man.missing && !before.missing) {
      splash(26, 1.5);
      const { x, z } = tip(0.5);
      marks.push({ kind: "foam", x, z, size: 0.17, lasts: 1.4, age: 0 });
    }
  }

  function move(seconds, trip, turns) {
    clock += seconds;
    const before = crew.men.map(({ wet, missing }) => ({ wet, missing }));
    crew.goOn(Math.min(seconds, 0.25), whatToDo(trip));
    boat.updateMatrix();
    crew.men.forEach((man, i) => {
      oarWay(man, out);
      // The blade stands across the water, and lies flat on the way back.
      thin.crossVectors(up, out).normalize();
      wide.crossVectors(out, thin);
      turn.makeBasis(thin, out.negate(), wide);
      oars[i].quaternion.setFromRotationMatrix(turn);
      const flat = 1 - clamp((man.now.dip - 0.16) / 0.25, 0, 1);
      oars[i].quaternion.multiply(quarter.setFromAxisAngle(up, Math.PI / 2 - flat * 1.2));
      markTheWater(man, before[i]);
    });
    helm += (clamp(turns, -1, 1) - helm) * Math.min(1, seconds * 1.5);
    const sways = Math.sin(clock * 0.9) * 0.02 + Math.sin(clock * 0.37) * 0.03;
    for (const oar of steering) {
      oar.rotation.set(oar.userData.side * -0.2, (helm * 0.3 + sways) * 1.2, -0.62);
      oar.updateMatrix();
    }
    marks.forEach((mark) => (mark.age += seconds));
    drops.forEach((drop) => (drop.age += seconds));
    marks = marks.filter(({ age, lasts }) => age < lasts);
    drops = drops.filter(({ age }) => age < 0.9);
  }

  // Somebody on board, who looks to the bow (1) or the stern (-1).
  function aboard(x, y, z, looksTo, pose, look, much = CREW_SIZE) {
    turn.compose(
      spot.set(x, y, z),
      quarter.setFromEuler(faces.set(0, (looksTo * Math.PI) / 2, 0)),
      size.setScalar(much),
    );
    turn.premultiply(boat.matrix);
    drawTownsperson(turn, pose, look);
  }

  function beatsTime() {
    const { strokes, rows } = crew.beat();
    // He lifts his sticks while they reach forward, and they meet as the blades go in.
    const phase = strokes - Math.floor(strokes);
    const apart = clamp(Math.min(phase, 1 - phase) / 0.3, 0, 1);
    const lifted = Math.sin(clamp((phase - 0.45) / 0.55, 0, 1) * Math.PI);
    return ownPose(clock * 3 + seed, (pose, hold) => {
      pose.bend = 0.04 + rows * (0.16 * (1 - apart) - 0.05 * lifted);
      pose.hip.set(0.012 * Math.sin(clock * 0.7), 0.372 - rows * 0.022 * (1 - apart), 0);
      pose.feet[0].set(-0.07, 0.03, 0.03);
      pose.feet[1].set(0.07, 0.03, -0.03);
      pose.look = Math.sin(clock * 0.31) * lerp(0.7, 0.35, rows);
      pose.nod = -0.12 * rows * lifted + 0.1 * (1 - apart) * rows;
      pose.fists = true;
      for (const [which, side] of [
        [0, -1],
        [1, 1],
      ]) {
        const at = pose.hands[which].set(
          side * lerp(0.1, 0.03 + 0.11 * apart, rows),
          lerp(0.36, 0.5 + 0.07 * lifted, rows),
          lerp(0.09, 0.2, rows),
        );
        hold(
          "clapStick",
          at.x,
          at.y,
          at.z,
          -side * lerp(0.1, 0.55, rows),
          lerp(-0.4, 0.8, rows),
          lerp(0.9, 0.35, rows),
        );
      }
    });
  }

  function steers(looks) {
    const [atX, floor] = [-1.1, 0.352];
    const pose = ownPose(clock * 3 + seed + 9, (pose) => {
      pose.hip.set(helm * 0.03, 0.365, -0.01);
      pose.bend = 0.07 + Math.abs(helm) * 0.1;
      pose.side = -helm * 0.08;
      pose.look = Math.sin(clock * 0.23 + 2) * 0.55;
      pose.feet[0].set(-0.075, 0.03, 0.04);
      pose.feet[1].set(0.075, 0.03, -0.04);
      pose.fists = true;
      for (const oar of steering) {
        place.set(0, 0.25, 0).applyMatrix4(oar.matrix);
        // He looks to the bow, so what is at his left on the pose is towards the far side.
        const which = place.z > 0 ? 0 : 1;
        pose.hands[which].set(
          -place.z / CREW_SIZE,
          (place.y - floor) / CREW_SIZE,
          (place.x - atX) / CREW_SIZE,
        );
      }
    });
    aboard(atX, floor, 0, 1, pose, looks.steersman);
  }

  function sitsInState(look) {
    const pose = ownPose(clock * 2 + seed + 4, (pose) => {
      pose.seated = true;
      pose.hip.set(0, 0.248, -0.03);
      pose.bend = 0.0 + Math.sin(clock * 0.9) * 0.006;
      pose.look = Math.sin(clock * 0.19) * Math.sin(clock * 0.11 + 1) * 0.8;
      for (const side of [0, 1]) {
        const x = side ? 1 : -1;
        pose.feet[side].set(x * 0.05, 0.03, 0.16);
        pose.knees[side].set(x * 0.12, 1, 0.8);
        pose.hands[side].set(x * 0.065, 0.31, 0.13);
      }
    });
    aboard(0.53, 0.03, 0, 1, pose, look);
  }

  /** Has to be called while the crowd is being drawn, once the barge is where it will be in this picture. */
  function draw(pharaohIsAWoman, crown) {
    const looks = bargeLooks();
    crew.men.forEach((man, i) => {
      aboard(benchX(man.bench), DECK, man.side * FROM_THE_MIDDLE, -1, rowerPose(man, clock), looks.rowers[i]);
    });
    aboard(-0.8, 0.045, 0, 1, beatsTime(), looks.caller);
    steers(looks);
    crowned(crown && `${crown}Crown`, () => sitsInState(pharaohIsAWoman ? looks.queen : looks.king));
  }

  /** Has to be called while the splashes are being drawn. */
  function drawWater(surface) {
    const y = surface + 0.012;
    for (const { kind, x, z, size: much, lasts, age } of marks) {
      const share = age / lasts;
      const across = much * (0.25 + 0.75 * Math.sqrt(share));
      const seen = (1 - share) ** 1.4 * Math.min(1, share * 10) * (kind === "foam" ? 0.65 : 0.75);
      putSplash(kind, x, y, z, [across, 1, across], seen);
    }
    for (const { x, z, vx, vy, vz, age, size: much } of drops) {
      const high = vy * age - 1.4 * age * age;
      if (high > 0) {
        putSplash("drop", x + vx * age, y + high, z + vz * age, [much, much * 1.3, much], 1);
      }
    }
  }

  return { crew, move, draw, drawWater };
}
