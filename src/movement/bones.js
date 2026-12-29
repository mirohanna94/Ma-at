// The bones of a body and how to turn them. Every turn is x, y, z and w, and says how a bone is turned in the
// person's own space, not from the bone above it. Used by src/movement/body-poses.js.
export const BONES = Object.fromEntries(
  (
    "hips spine chest neck head " +
    "leftShoulder leftArm leftForearm leftHand rightShoulder rightArm rightForearm rightHand " +
    "leftThigh leftShin leftFoot rightThigh rightShin rightFoot"
  )
    .split(" ")
    .map((name, index) => [name, index]),
);
export const BONE_ABOVE = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17];

// Puts first × second at `at` in `out`: the second turn happens before the first.
export function multiply(out, at, first, i, second, j) {
  const x = first[i];
  const y = first[i + 1];
  const z = first[i + 2];
  const w = first[i + 3];
  const a = second[j];
  const b = second[j + 1];
  const c = second[j + 2];
  const d = second[j + 3];
  out[at] = w * a + x * d + y * c - z * b;
  out[at + 1] = w * b - x * c + y * d + z * a;
  out[at + 2] = w * c + x * b - y * a + z * d;
  out[at + 3] = w * d - x * a - y * b - z * c;
}

// Turns a direction, and puts it at `at` in `out`.
export function turnVector(out, at, turns, i, x, y, z) {
  const a = turns[i];
  const b = turns[i + 1];
  const c = turns[i + 2];
  const w = turns[i + 3];
  const u = b * z - c * y + w * x;
  const v = c * x - a * z + w * y;
  const t = a * y - b * x + w * z;
  out[at] = x + 2 * (b * t - c * v);
  out[at + 1] = y + 2 * (c * u - a * t);
  out[at + 2] = z + 2 * (a * v - b * u);
}

// 1 or -1 if two turns are the same, and 0 if they are half a turn apart.
export function dotTurn(turns, i, others, j) {
  return (
    turns[i] * others[j] +
    turns[i + 1] * others[j + 1] +
    turns[i + 2] * others[j + 2] +
    turns[i + 3] * others[j + 3]
  );
}

// Goes a share of the way from the turn at `i` in `turns` to the one at `j` in `others`.
export function blendTurn(turns, i, others, j, share) {
  const other = dotTurn(turns, i, others, j) < 0 ? -share : share;
  const x = turns[i] * (1 - share) + others[j] * other;
  const y = turns[i + 1] * (1 - share) + others[j + 1] * other;
  const z = turns[i + 2] * (1 - share) + others[j + 2] * other;
  const w = turns[i + 3] * (1 - share) + others[j + 3] * other;
  const size = 1 / Math.hypot(x, y, z, w);
  turns[i] = x * size;
  turns[i + 1] = y * size;
  turns[i + 2] = z * size;
  turns[i + 3] = w * size;
}

// A turn around x (nodding forwards), then one around y (looking to the side).
export function leanAndTwist(out, lean, twist) {
  const sinLean = Math.sin(lean / 2);
  const cosLean = Math.cos(lean / 2);
  const sinTwist = Math.sin(twist / 2);
  const cosTwist = Math.cos(twist / 2);
  out[0] = sinLean * cosTwist;
  out[1] = cosLean * sinTwist;
  out[2] = sinLean * sinTwist;
  out[3] = cosLean * cosTwist;
}

// The smallest turn that brings one direction onto another.
export function turnTowards(out, fromX, fromY, fromZ, toX, toY, toZ) {
  const size = Math.sqrt((fromX ** 2 + fromY ** 2 + fromZ ** 2) * (toX ** 2 + toY ** 2 + toZ ** 2)) || 1;
  const x = fromY * toZ - fromZ * toY;
  const y = fromZ * toX - fromX * toZ;
  const z = fromX * toY - fromY * toX;
  const w = size + fromX * toX + fromY * toY + fromZ * toZ;
  const length = Math.hypot(x, y, z, w);
  if (length < 1e-6 * size) {
    out[0] = 1;
    out[1] = out[2] = out[3] = 0;
    return;
  }
  out[0] = x / length;
  out[1] = y / length;
  out[2] = z / length;
  out[3] = w / length;
}

const along = [0, 0, 0];
const across = [0, 0, 0];

// Three directions at right angles: along a bone, across the way its joint bends, and the one left over.
function frame(out, alongX, alongY, alongZ, acrossX, acrossY, acrossZ) {
  const length = 1 / (Math.hypot(alongX, alongY, alongZ) || 1);
  along[0] = alongX * length;
  along[1] = alongY * length;
  along[2] = alongZ * length;
  const shared = acrossX * along[0] + acrossY * along[1] + acrossZ * along[2];
  across[0] = acrossX - shared * along[0];
  across[1] = acrossY - shared * along[1];
  across[2] = acrossZ - shared * along[2];
  const wide = 1 / (Math.hypot(across[0], across[1], across[2]) || 1);
  for (let i = 0; i < 3; i++) {
    out[i] = along[i];
    out[i + 3] = across[i] * wide;
  }
  out[6] = out[1] * out[5] - out[2] * out[4];
  out[7] = out[2] * out[3] - out[0] * out[5];
  out[8] = out[0] * out[4] - out[1] * out[3];
}

const wanted = new Float64Array(9);
const m = new Float64Array(9);

/** The three directions of a bone in a body that stands still, for turnBone(). */
export function restFrame(direction, bendsAcross) {
  const rest = new Float64Array(9);
  frame(rest, ...direction, ...bendsAcross);
  return rest;
}

/** Turns a bone from the way it is at rest to lie along one direction and bend across another. */
export function turnBone(turns, i, rest, alongX, alongY, alongZ, acrossX, acrossY, acrossZ) {
  frame(wanted, alongX, alongY, alongZ, acrossX, acrossY, acrossZ);
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      m[row * 3 + column] =
        wanted[row] * rest[column] + wanted[row + 3] * rest[column + 3] + wanted[row + 6] * rest[column + 6];
    }
  }
  const trace = m[0] + m[4] + m[8];
  let x, y, z, w;
  if (trace > 0) {
    [x, y, z, w] = [m[7] - m[5], m[2] - m[6], m[3] - m[1], 1 + trace];
  } else if (m[0] > m[4] && m[0] > m[8]) {
    [x, y, z, w] = [1 + m[0] - m[4] - m[8], m[1] + m[3], m[2] + m[6], m[7] - m[5]];
  } else if (m[4] > m[8]) {
    [x, y, z, w] = [m[1] + m[3], 1 + m[4] - m[0] - m[8], m[5] + m[7], m[2] - m[6]];
  } else {
    [x, y, z, w] = [m[2] + m[6], m[5] + m[7], 1 + m[8] - m[0] - m[4], m[3] - m[1]];
  }
  const size = 1 / Math.hypot(x, y, z, w);
  turns[i] = x * size;
  turns[i + 1] = y * size;
  turns[i + 2] = z * size;
  turns[i + 3] = w * size;
}
