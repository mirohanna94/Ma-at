// A river boat in forty-eight pieces, in the order in which they are fitted. As Herodotus saw it done, the hull is laid in
// short planks "like bricks", the sides first and the beams across them last. A boat is 1.2 long here and lies along x.
import { Euler, Matrix4, Vector3 } from "three";

const HALF_LENGTH = 0.6;
const HALF_WIDTH = 0.19;
const DEEP = 0.22;
const LOWEST = 0.07; // it stands on blocks
const THICK = 0.024;
const ROWS = 4;

// A place on the skin: `far` goes from -1 at the stern to 1 at the bow, and `up` from 0 at the keel to 1 at the edge.
function skin(far, up, side) {
  const ends = Math.abs(far);
  const wide = HALF_WIDTH * (1 - ends ** 2.4 * 0.86) * (0.28 + 0.72 * up ** 0.62);
  const rise = 0.17 * ends ** 2.6 * (0.55 + 0.45 * up);
  return new Vector3(far * HALF_LENGTH, LOWEST + DEEP * up * (1 - ends ** 3 * 0.35) + rise, side * wide);
}

const turned = new Matrix4();
const angles = new Euler();

function piece(name, middle, along, upwards, size, side = 0) {
  const x = along.clone().normalize();
  const z = new Vector3().crossVectors(x, upwards).normalize();
  const y = new Vector3().crossVectors(z, x);
  angles.setFromRotationMatrix(turned.makeBasis(x, y, z), "YXZ");
  return { name, at: middle.toArray(), tilt: angles.x, turn: angles.y, lean: angles.z, size, side };
}

function plank(from, to, low, high, side, index) {
  const [backLow, backHigh] = [skin(from, low, side), skin(from, high, side)];
  const [frontLow, frontHigh] = [skin(to, low, side), skin(to, high, side)];
  const back = backLow.clone().add(backHigh).multiplyScalar(0.5);
  const front = frontLow.clone().add(frontHigh).multiplyScalar(0.5);
  const along = front.clone().sub(back);
  const upwards = backHigh.clone().sub(backLow).add(frontHigh.clone().sub(frontLow)).multiplyScalar(0.5);
  const size = [along.length() * 1.02, upwards.length() * 1.06, THICK];
  const name = index % 3 === 1 ? "darkPlank" : "boatPlank";
  return piece(name, back.add(front).multiplyScalar(0.5), along, upwards, size, side);
}

const UP = new Vector3(0, 1, 0);
const LONG = new Vector3(1, 0, 0);
const spread = (count) => Array.from({ length: count + 1 }, (_, i) => -1 + (2 * i) / count);

function keel() {
  const ends = [-0.96, -0.32, 0.32, 0.96];
  return [1, 0, 2].map((i) => {
    const [back, front] = [skin(ends[i], 0, 0), skin(ends[i + 1], 0, 0)];
    const middle = back.clone().add(front).multiplyScalar(0.5);
    const along = front.clone().sub(back);
    return piece("darkPlank", middle, along, UP, [along.length() * 1.03, 0.035, 0.12]);
  });
}

// Every other row starts with a shorter plank, so that no seam runs from top to bottom.
function sides() {
  const pieces = [];
  for (let row = 0; row < ROWS; row++) {
    const cuts = row % 2 ? [-1, -0.72, -0.24, 0.24, 0.72, 1] : spread(4);
    for (let i = 0; i < cuts.length - 1; i++) {
      for (const side of [-1, 1]) {
        pieces.push(plank(cuts[i], cuts[i + 1], row / ROWS, (row + 1) / ROWS, side, i + row * 2));
      }
    }
  }
  return pieces;
}

function fittings() {
  const top = (far) => skin(far, 1, 1);
  const post = (end) => {
    const { x, y } = top(end);
    return piece(
      "darkPlank",
      new Vector3(x + end * 0.02, y - 0.02, 0),
      new Vector3(end * 0.55, 1, 0),
      LONG,
      [0.27, 0.05, 0.07],
    );
  };
  const beam = (far) => {
    const { x, y, z } = top(far);
    return piece("boatPlank", new Vector3(x, y - 0.03, 0), new Vector3(0, 0, 1), UP, [z * 2.1, 0.03, 0.05]);
  };
  const mast = piece("darkPlank", new Vector3(0.06, 0.55, 0), UP, LONG, [0.9, 0.03, 0.03]);
  const sail = piece("rolledSail", new Vector3(0.06, 0.66, 0.035), LONG, UP, [0.95, 1, 1]);
  const oar = piece(
    "darkPlank",
    new Vector3(-0.6, 0.27, 0.15),
    new Vector3(0.8, 0.62, -0.05),
    UP,
    [0.62, 0.022, 0.022],
  );
  return [post(1), post(-1), beam(-0.55), beam(0.06), beam(0.55), beam(-0.25), mast, sail, oar];
}

export const HULL = [...keel(), ...sides(), ...fittings()];
export const AFLOAT = LOWEST + 0.07; // how far it sinks, so that the blocks' height and its keel are under water
