// The cloth with which the man who fell in dries himself. It's a net of points that hang on each other, fall, are held by hands
// and can't go through a body. It is worked out once, from the moment his mate picks it up until it lies in the boat again, so
// that the fight can be stopped and run back.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, Vector3 } from "three";
import { fitScene } from "../art/small-scenes.js";
import { material } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { clamp } from "../lib/maths.js";
import { places, BODY_SCALE } from "../movement/body-poses.js";
import { BONES } from "../movement/bones.js";
import { bodyOf } from "../movement/keyed-people.js";
import {
  CLOTH_BUNDLED,
  CLOTH_CAUGHT,
  CLOTH_DROPPED,
  CLOTH_FOUND,
  CLOTH_SWING,
  CLOTH_THROWN,
} from "./boat-fight-script.js";
import { clothPlace, FALLS, sceneAt, smooth } from "./boat-fight-scene.js";

const LONG = 23; // points along it
const WIDE = 12;
const MANY = LONG * WIDE;
const APART = 0.021;
const PICTURES = 60; // in a second
const PARTS = 5; // of a picture
const ROUNDS = 3; // of putting right how far points are from each other, in each part
const BEGINS = CLOTH_FOUND - 0.05;
const FLIGHT = 0.36; // seconds from his hand to the bottom of the boat
const SETTLES = 0.95; // seconds after he throws it
const ENDS = CLOTH_DROPPED + SETTLES;
const LAST = Math.ceil((ENDS - BEGINS) * PICTURES);
const at = (along, across) => along * WIDE + across;
const ENDS_HELD = [at(0, WIDE >> 1), at(LONG - 1, WIDE >> 1)];

// Which points hang on which, how far apart, and how much of a mistake is put right each time.
const LINKS = [];
for (let i = 0; i < LONG; i++) {
  for (let j = 0; j < WIDE; j++) {
    for (const [along, across, stiff] of [
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 0.3],
      [1, -1, 0.3],
      [2, 0, 0.06],
      [0, 2, 0.06],
    ]) {
      if (i + along < LONG && j + across < WIDE && j + across >= 0) {
        LINKS.push([
          at(i, j) * 3,
          at(i + along, j + across) * 3,
          Math.hypot(along, across) * APART,
          stiff / 2,
        ]);
      }
    }
  }
}
const ONE = Uint16Array.from(LINKS, (link) => link[0]);
const TWO = Uint16Array.from(LINKS, (link) => link[1]);
const FAR = Float64Array.from(LINKS, (link) => link[2]);
const STIFF = Float64Array.from(LINKS, (link) => link[3]);

// What a body is made of for a cloth: from bone to bone, and how thick each end is.
const LIMBS = [
  ["hips", "spine", 0.078, 0.076],
  ["spine", "chest", 0.076, 0.074],
  ["chest", "neck", 0.072, 0.04],
  ["neck", "head", 0.034, 0.045],
  ["leftArm", "leftForearm", 0.034, 0.026],
  ["rightArm", "rightForearm", 0.034, 0.026],
  ["leftForearm", "leftHand", 0.024, 0.014],
  ["rightForearm", "rightHand", 0.024, 0.014],
  ["leftArm", "chest", 0.036, 0.06],
  ["rightArm", "chest", 0.036, 0.06],
  ["leftThigh", "leftShin", 0.055, 0.04],
  ["rightThigh", "rightShin", 0.055, 0.04],
];
const SKULL = 0.05;
const limbs = LIMBS.map(([, , thick, thin]) => ({ from: new Vector3(), to: new Vector3(), thick, thin }));
limbs.push({ from: new Vector3(), to: new Vector3(), thick: SKULL, thin: SKULL }); // the head itself
const before = limbs.map(() => new Vector3());
const goes = limbs.map(() => new Vector3());

function findBody(person, second, first) {
  bodyOf(person, second * 3);
  const bone = (name, out) => {
    const i = BONES[name] * 3;
    return out
      .set(places[i], places[i + 1], places[i + 2])
      .multiplyScalar(BODY_SCALE)
      .applyMatrix4(person.at);
  };
  limbs.forEach((limb, i) => {
    if (i < LIMBS.length) {
      bone(LIMBS[i][0], limb.from);
      bone(LIMBS[i][1], limb.to);
    } else {
      limb.from.copy(person.head).lerp(person.neck, 0.3);
      limb.to.copy(person.head).lerp(person.neck, 0.05);
    }
    goes[i].copy(limb.from).sub(before[i]);
    if (first) {
      goes[i].set(0, 0, 0);
    }
    before[i].copy(limb.from);
  });
}

const spot = new Vector3();
// Puts a point outside the body again. It's dragged along by whatever it lies against.
const DRAG = 0.35;
function keepOut(now, was, i, share) {
  for (let n = 0; n < limbs.length; n++) {
    const { from, to, thick, thin } = limbs[n];
    const [lineX, lineY, lineZ] = [to.x - from.x, to.y - from.y, to.z - from.z];
    const [startX, startY, startZ] = [now[i] - from.x, now[i + 1] - from.y, now[i + 2] - from.z];
    const long = lineX * lineX + lineY * lineY + lineZ * lineZ + 1e-6;
    const along = clamp((startX * lineX + startY * lineY + startZ * lineZ) / long, 0, 1);
    const [x, y, z] = [startX - lineX * along, startY - lineY * along, startZ - lineZ * along];
    const far = thick + (thin - thick) * along;
    const near = x * x + y * y + z * z;
    if (near < far * far && near > 1e-9) {
      const out = far / Math.sqrt(near) - 1;
      now[i] += x * out;
      now[i + 1] += y * out;
      now[i + 2] += z * out;
      was[i] += (now[i] - was[i] - goes[n].x * share) * DRAG;
      was[i + 1] += (now[i + 1] - was[i + 1] - goes[n].y * share) * DRAG;
      was[i + 2] += (now[i + 2] - was[i + 2] - goes[n].z * share) * DRAG;
    }
  }
}

const handAt = (person, which, out) => out.copy(person.hands[which]).applyMatrix4(person.at);
const middleOf = (now, out) => {
  out.set(0, 0, 0);
  for (let i = 0; i < MANY; i++) {
    out.x += now[i * 3];
    out.y += now[i * 3 + 1];
    out.z += now[i * 3 + 2];
  }
  return out.divideScalar(MANY);
};
const liesAt = (boat, out) => out.set(...clothPlace(boat));

const from = new Vector3();
const origin = ({ x, top, z }) => from.set(x, top, z);
const pull = new Vector3();
const goal = new Vector3();
const other = new Vector3();
const middle = new Vector3();

// It goes the same way in every city, so it's worked out once, seen from the middle between the boats.
let known = null;
export const clothOf = (scene) => (known ??= makeCloth(scene));
function makeCloth(scene) {
  const now = new Float64Array(MANY * 3);
  const was = new Float64Array(MANY * 3);
  const film = []; // where every point is in every picture
  const heap = new Float32Array(MANY * 3); // how it lies in the boat, seen from there
  const [, boat] = scene.boats;
  const { mateOfBig: mate, big } = scene.people;

  // Thrown down once from a little height, half folded, to see how it lies.
  function makeHeap() {
    sceneAt(scene, 0);
    const deck = liesAt(boat, middle).clone();
    for (let i = 0; i < LONG; i++) {
      for (let j = 0; j < WIDE; j++) {
        const n = at(i, j) * 3;
        now[n] = deck.x + Math.sin(i * 0.72) * 0.062 + (j - WIDE / 2) * 0.004;
        now[n + 1] = deck.y + 0.02 + i * 0.004 + Math.sin(j * 1.3 + i) * 0.006;
        now[n + 2] = deck.z + (j - WIDE / 2) * 0.014 + Math.sin(i * 0.4) * 0.012;
      }
    }
    was.set(now);
    for (let picture = 0; picture < 22; picture++) {
      move(1 / PICTURES, () => {}, null, deck.y);
    }
    for (let i = 0; i < MANY * 3; i += 3) {
      heap[i] = now[i] - deck.x;
      heap[i + 1] = Math.min(now[i + 1] - deck.y, 0.075);
      heap[i + 2] = now[i + 2] - deck.z;
    }
  }

  // One picture further. `holds` says what hands do in each part of it.
  function move(seconds, holds, body, floor) {
    const step = seconds / PARTS;
    const slower = 0.992;
    for (let part = 1; part <= PARTS; part++) {
      for (let i = 0; i < MANY * 3; i++) {
        const next = now[i] + (now[i] - was[i]) * slower - (i % 3 === 1 ? FALLS * step * step : 0);
        was[i] = now[i];
        now[i] = next;
      }
      for (let round = 0; round < ROUNDS; round++) {
        for (let link = 0; link < ONE.length; link++) {
          const a = ONE[link];
          const b = TWO[link];
          const x = now[b] - now[a];
          const y = now[b + 1] - now[a + 1];
          const z = now[b + 2] - now[a + 2];
          const far = Math.sqrt(x * x + y * y + z * z) || 1e-6;
          const much = ((far - FAR[link]) / far) * STIFF[link];
          now[a] += x * much;
          now[a + 1] += y * much;
          now[a + 2] += z * much;
          now[b] -= x * much;
          now[b + 1] -= y * much;
          now[b + 2] -= z * much;
        }
        holds(part / PARTS);
      }
      for (let i = 0; i < MANY * 3; i += 3) {
        if (body) {
          keepOut(now, was, i, 1 / PARTS);
        }
        if (now[i + 1] < floor + 0.006) {
          now[i + 1] = floor + 0.006;
          was[i] += (now[i] - was[i]) * 0.5;
          was[i + 2] += (now[i + 2] - was[i + 2]) * 0.5;
        }
      }
    }
  }

  const hands = [0, 1, 2].map(() => ({ from: new Vector3(), to: new Vector3() }));
  // A hand holds a few points, more firmly the longer it has them.
  function hold({ from, to }, point, firm, share) {
    goal.lerpVectors(from, to, share);
    for (const [aside, much] of [
      [0, 1],
      [-1, 0.6],
      [1, 0.6],
    ]) {
      const n = (point + aside) * 3;
      now[n] += (goal.x - now[n]) * firm * much;
      now[n + 1] += (goal.y - now[n + 1]) * firm * much;
      now[n + 2] += (goal.z - now[n + 2]) * firm * much;
    }
  }

  // He swings the middle of it over his head and round his neck, and it bends round him.
  const SWUNG = 4; // rows on each side of the middle one
  const forward = new Vector3();
  const aside = new Vector3();
  const upward = new Vector3();
  function findSwing() {
    big.at.extractBasis(aside, upward, forward);
    aside.subVectors(hands[2].to, hands[1].to);
    aside
      .addScaledVector(forward, -aside.dot(forward) / forward.lengthSq())
      .setY(0)
      .normalize();
  }
  function swing({ round, far, wide, leads }) {
    for (let i = -SWUNG + 1; i < SWUNG; i++) {
      const much = 0.3 * leads * (1 - Math.abs(i) / SWUNG);
      for (let j = 0; j < WIDE; j++) {
        const turn = round + ((j - (WIDE - 1) / 2) * APART * wide) / Math.max(far, 0.075);
        const [ahead, above] = [Math.cos(turn) * far, Math.sin(turn) * far];
        const n = at((LONG >> 1) + i, j) * 3;
        const x = big.head.x + forward.x * ahead + upward.x * above + aside.x * i * APART;
        const y = big.head.y + forward.y * ahead + upward.y * above + aside.y * i * APART;
        const z = big.head.z + forward.z * ahead + upward.z * above + aside.z * i * APART;
        now[n] += (x - now[n]) * much;
        now[n + 1] += (y - now[n + 1]) * much;
        now[n + 2] += (z - now[n + 2]) * much;
      }
    }
  }

  function nextPicture() {
    const picture = film.length;
    const second = BEGINS + picture / PICTURES;
    if (!picture) {
      makeHeap();
    }
    sceneAt(scene, second);
    const deck = liesAt(boat, spot).clone();
    if (!picture) {
      for (let i = 0; i < MANY * 3; i += 3) {
        now[i] = was[i] = heap[i] + deck.x;
        now[i + 1] = was[i + 1] = heap[i + 1] + deck.y;
        now[i + 2] = was[i + 2] = heap[i + 2] + deck.z;
      }
    }
    [handAt(mate, 1, goal), handAt(big, 0, other), handAt(big, 1, pull)].forEach((place, i) => {
      hands[i].from.copy(picture ? hands[i].to : place);
      hands[i].to.copy(place);
    });
    const caught = second > CLOTH_CAUGHT - 0.12;
    findBody(big, second, !picture || !caught);
    const lets = clamp((CLOTH_DROPPED - second) / 0.05, 0, 1);
    const bundled = smooth((second - CLOTH_BUNDLED) / 0.12);
    const flies = second >= CLOTH_THROWN && second < CLOTH_CAUGHT;
    const falls = second >= CLOTH_DROPPED;
    const swings = CLOTH_SWING.read(second);
    findSwing();
    move(
      1 / PICTURES,
      (share) => {
        if (second < CLOTH_THROWN) {
          hold(hands[0], ENDS_HELD[0], smooth((second - CLOTH_FOUND) / 0.14), share);
        }
        const takes = smooth((second - CLOTH_CAUGHT + 0.03) / 0.16) * lets;
        if (takes > 0) {
          hold(hands[bundled > 0.5 ? 2 : 1], ENDS_HELD[0], takes, share);
          hold(hands[2], ENDS_HELD[1], takes, share);
          if (bundled > 0) {
            hold(hands[2], at(LONG >> 1, WIDE >> 1), takes * bundled * 0.5, share);
          }
          if (swings.leads > 0.01) {
            swing(swings);
          }
        }
      },
      caught && second < CLOTH_DROPPED + FLIGHT,
      deck.y,
    );
    if (flies || falls) {
      // Thrown well: all of it together goes where it should.
      middleOf(now, middle);
      const speed = middleOf(was, pull).sub(middle).multiplyScalar(-PARTS); // in one picture
      if (flies) {
        const left = Math.max(1, (CLOTH_CAUGHT - second) * PICTURES);
        goal.copy(hands[1].to).lerp(hands[2].to, 0.5).sub(middle).divideScalar(left);
        goal.y += (FALLS * left) / PICTURES / PICTURES / 2;
      } else {
        const left = Math.max(4, (CLOTH_DROPPED + FLIGHT - second) * PICTURES);
        goal.copy(deck).sub(middle).divideScalar(left);
        goal.y = left > 4 ? goal.y + (FALLS * left) / PICTURES / PICTURES / 2 : speed.y;
      }
      goal.sub(speed).multiplyScalar(0.4 / PARTS);
      for (let i = 0; i < MANY * 3; i += 3) {
        was[i] -= goal.x;
        was[i + 1] -= goal.y;
        was[i + 2] -= goal.z;
      }
    }
    const frame = Float32Array.from(now);
    // The last moments bring it to the very heap that it was at the beginning.
    const settled = smooth((second - CLOTH_DROPPED - FLIGHT) / (SETTLES - FLIGHT - 0.05));
    if (settled > 0) {
      for (let i = 0; i < MANY * 3; i++) {
        const rest = heap[i] + [deck.x, deck.y, deck.z][i % 3];
        frame[i] += (rest - frame[i]) * settled;
      }
    }
    for (let i = 0; i < MANY * 3; i += 3) {
      frame[i] -= scene.place.x;
      frame[i + 1] -= scene.place.top;
      frame[i + 2] -= scene.place.z;
    }
    film.push(frame);
  }

  return {
    // Works ahead a few pictures at a time, while nobody needs them yet.
    getReady(many) {
      for (let i = 0; i < many && film.length <= LAST; i++) {
        nextPicture();
      }
    },
    /** Every point at one second, seen from the middle between the boats. `there` is a scene that is at that second. */
    read(there, second, out) {
      if (!film.length) {
        nextPicture();
      }
      if (second <= BEGINS || second >= ENDS) {
        const deck = liesAt(there.boats[1], spot).sub(origin(there.place));
        for (let i = 0; i < MANY * 3; i += 3) {
          out[i] = heap[i] + deck.x;
          out[i + 1] = heap[i + 1] + deck.y;
          out[i + 2] = heap[i + 2] + deck.z;
        }
        return out;
      }
      const picture = (second - BEGINS) * PICTURES;
      const first = Math.min(Math.floor(picture), LAST - 1);
      if (film.length < first + 2) {
        while (film.length < first + 2) {
          nextPicture();
        }
        sceneAt(there, second);
      }
      const share = Math.min(1, picture - first);
      for (let i = 0; i < MANY * 3; i++) {
        out[i] = film[first][i] + (film[first + 1][i] - film[first][i]) * share;
      }
      return out;
    },
  };
}

// ---- Drawing ----

const shown = new Float32Array(MANY * 3);
const LINEN = new Color("#f3ead2");
const STRIPE = new Color("#b5533c");
function makeSheet() {
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(MANY * 3), 3));
  const colours = [];
  const corners = [];
  for (let i = 0; i < LONG; i++) {
    for (let j = 0; j < WIDE; j++) {
      const stripe = i === 2 || i === LONG - 3;
      colours.push(...(stripe ? STRIPE : LINEN).toArray());
      if (i < LONG - 1 && j < WIDE - 1) {
        const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
        corners.push(a, b, c, b, d, c);
      }
    }
  }
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.setIndex(corners);
  const sheet = new Mesh(
    shape,
    material("#ffffff", { vertexColors: true, flatShading: false, side: DoubleSide }),
  );
  sheet.castShadow = sheet.receiveShadow = true;
  sheet.frustumCulled = false;
  world.add(sheet);
  return sheet;
}

const sheets = [];
let used = 0;
export function startCloths() {
  used = 0;
  sheets.forEach((sheet) => {
    sheet.visible = false;
  });
}
export function drawCloth(cloth, scene, second) {
  cloth.read(scene, second, shown);
  const sheet = (sheets[used++] ??= makeSheet());
  sheet.visible = true;
  const { x, z } = scene.place;
  const y = scene.place.top;
  const fit = fitScene({ x, y, z, size: 1 });
  const { position } = sheet.geometry.attributes;
  for (let i = 0; i < MANY; i++) {
    position.setXYZ(i, shown[i * 3] * fit.size, shown[i * 3 + 1] * fit.size, shown[i * 3 + 2] * fit.size);
  }
  position.needsUpdate = true;
  sheet.position.set(fit.x, fit.y, fit.z);
  sheet.geometry.computeVertexNormals();
}
