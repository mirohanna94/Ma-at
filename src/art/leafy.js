// Trees and low plants drawn after the gardens in Egyptian tombs: every leaf by itself, and red-brown branches that show between
// them. The two that helped most are in ideas/tomb-paintings: walled-garden.jpg (Nakhtmin) and garden-pool.jpg (Rekhmire).
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Vector3 } from "three";
import { unevenness } from "../map/land-spots.js";
import { material } from "./shapes.js";

const BARK = ["#8a4a2b", "#a35c36"];
const GREENS = ["#2b4f2f", "#3b6638", "#527d43", "#6e9450", "#8fab61"]; // from deep inside out to the sun
const FAN = ["#3d653a", "#5b8347", "#7f9f58"];

const sideways = new Vector3();
const across = new Vector3();
const up = new Vector3(0, 1, 0);

// Collects triangles, each with a colour, and with the way that it takes the light.
function plant() {
  const places = [];
  const colours = [];
  const facings = [];
  const colour = new Color();
  const triangle = (points, hex, facing, much = 1) => {
    colour.set(hex);
    points.forEach((point, i) => {
      const way = Array.isArray(facing) ? facing[i] : facing;
      places.push(point.x, point.y, point.z);
      colours.push(colour.r * much, colour.g * much, colour.b * much);
      facings.push(way.x, way.y, way.z);
    });
  };
  return {
    triangle,
    /** A leaf with a point at both ends. It takes the light like the whole crown does, which keeps the crown quiet. */
    leaf(from, to, wide, hex, facing, much) {
      const middle = from.clone().lerp(to, 0.45);
      sideways.subVectors(to, from).cross(facing).setLength(wide);
      const [a, b] = [middle.clone().add(sideways), middle.clone().sub(sideways)];
      triangle([from, a, to], hex, facing, much);
      triangle([from, to, b], hex, facing, much * 0.88);
    },
    /** A branch from one point to the next, thinner at its end. */
    branch(from, to, thick, thin, hex = BARK[0], sides = 5) {
      const way = to.clone().sub(from).normalize();
      sideways.crossVectors(way, Math.abs(way.y) > 0.9 ? across.set(1, 0, 0) : up).normalize();
      const other = across.crossVectors(way, sideways).clone();
      const one = sideways.clone();
      const out = (i) => {
        const turn = (i / sides) * Math.PI * 2;
        return one.clone().multiplyScalar(Math.cos(turn)).addScaledVector(other, Math.sin(turn));
      };
      for (let i = 0; i < sides; i++) {
        const [a, b] = [out(i), out(i + 1)];
        const [low, next] = [a, b].map((point) => from.clone().addScaledVector(point, thick));
        const [high, last] = [a, b].map((point) => to.clone().addScaledVector(point, thin));
        triangle([low, next, high], hex, [a, b, a]);
        triangle([next, last, high], hex, [b, b, a]);
      }
    },
    /** A round fruit, or the head of a flower. */
    fruit(at, size, hex, tall = 1) {
      const points = [
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
      ].map((point) => new Vector3(...point));
      for (let i = 0; i < 4; i++) {
        for (const end of [1, -1]) {
          const corners = [points[i], points[(i + 1) % 4], new Vector3(0, end, 0)];
          triangle(
            corners.map(
              ({ x, y, z }) => new Vector3(at.x + x * size, at.y + y * size * tall, at.z + z * size),
            ),
            hex,
            corners,
            end > 0 ? 1.05 : 0.8,
          );
        }
      }
    },
    finish() {
      const shape = new BufferGeometry();
      shape.setAttribute("position", new Float32BufferAttribute(places, 3));
      shape.setAttribute("color", new Float32BufferAttribute(colours, 3));
      shape.setAttribute("normal", new Float32BufferAttribute(facings, 3));
      return shape;
    },
  };
}

const spot = (x, y, z) => new Vector3(x, y, z);
const round = (turn, out, y) => spot(Math.cos(turn) * out, y, Math.sin(turn) * out);

// Leaves in pairs along a twig, as the painters set them.
function twig(made, from, to, number, long, seed, middle, reach) {
  const along = to.clone().sub(from);
  const way = along.clone().normalize();
  for (let i = 0; i < number; i++) {
    const share = 0.2 + (0.8 * (i + 1)) / number;
    const at = from.clone().addScaledVector(along, share);
    const facing = at.clone().sub(middle).normalize();
    facing.y += 0.55;
    facing.normalize();
    const side = new Vector3().crossVectors(way, facing).normalize();
    const deep = Math.min(1, at.distanceTo(middle) / reach);
    for (const hand of i === number - 1 ? [-0.5, 0.5, 0] : [-1, 1]) {
      const luck = unevenness(i + seed * 7, hand + seed);
      const tip = at
        .clone()
        .addScaledVector(way, long * (0.62 + luck * 0.3))
        .addScaledVector(side, hand * long * 0.85)
        .addScaledVector(facing, long * (luck - 0.35) * 0.7);
      const light = Math.min(4, Math.max(0, Math.round(deep * 2.4 + facing.y * 1.5 + luck * 1.4 - 0.9)));
      made.leaf(at, tip, long * 0.24, GREENS[light], facing, 0.72 + 0.34 * deep);
    }
  }
}

/** The tall tree of the tomb gardens, shaped like an egg, with branches that rise from its trunk in pairs. */
export function gardenTree(seed = 1) {
  const made = plant();
  const [low, top, reach] = [0.26, 1.42, 0.37];
  const lean = (y) => spot(Math.sin(y * 2.3 + seed) * 0.03, y, Math.cos(y * 1.9 + seed) * 0.03);
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6].map((share) => share * (top - 0.1));
    made.branch(
      lean(a - (i ? 0 : 0.03)),
      lean(b),
      0.05 * (1 - i / 7.5),
      0.05 * (1 - (i + 1) / 7.5),
      BARK[i % 2],
      7,
    );
  }
  const middle = spot(0, 0.78, 0);
  const many = 40;
  for (let i = 0; i < many; i++) {
    const share = i / (many - 1);
    const y = low + share * (top - low - 0.2);
    const wide =
      reach * Math.sin(Math.PI * (0.16 + 0.78 * share)) ** 0.75 * (0.86 + unevenness(i, seed) * 0.26);
    const turn = i * 2.4 + seed;
    const from = lean(y);
    const to = from.clone().add(round(turn, wide, 0.12 + wide * 0.5));
    made.branch(from, to, 0.013 * (1.2 - share * 0.6), 0.004, BARK[1], 3);
    twig(made, from, to, 7, 0.085, i + seed, middle, 0.5);
    for (const side of [-0.55, 0.55]) {
      const start = from.clone().lerp(to, 0.45);
      const end = start.clone().add(round(turn + side, wide * 0.55, 0.06 + wide * 0.22));
      twig(made, start, end, 4, 0.08, i * 3 + side + seed, middle, 0.5);
    }
  }
  return made.finish();
}

/** The sycamore fig: a thick trunk that forks low, a broad uneven crown with gaps in it, and figs on the wood itself. */
export function sycamore(seed = 1) {
  const made = plant();
  const fork = spot(0.02, 0.3, 0);
  made.branch(spot(0, -0.03, 0), spot(0.015, 0.12, 0), 0.085, 0.06, BARK[0], 8);
  made.branch(spot(0.015, 0.12, 0), fork, 0.06, 0.056, BARK[1], 8);
  const middle = spot(0, 0.6, 0);
  const limbs = 6;
  for (let i = 0; i < limbs; i++) {
    const luck = unevenness(i, seed + 2);
    const turn = (i / limbs) * Math.PI * 2 + luck * 0.6 + seed;
    const far = i % 3 === 2 ? 0.14 : 0.27 + luck * 0.08;
    const elbow = fork.clone().add(round(turn, far * 0.55, 0.17 + luck * 0.05));
    const end = fork.clone().add(round(turn + 0.25, far, 0.36 + luck * 0.14 + (i % 3 === 2 ? 0.16 : 0)));
    made.branch(fork, elbow, 0.036, 0.026, BARK[i % 2], 6);
    made.branch(elbow, end, 0.026, 0.012, BARK[1], 5);
    for (let k = 0; k < 4; k++) {
      made.fruit(
        elbow
          .clone()
          .lerp(end, k * 0.2)
          .add(round(k * 2.6 + i, 0.034, -0.012)),
        0.021,
        k % 2 ? "#d2703a" : "#e09a4c",
      );
    }
    // Each limb carries a flat cloud of leaves of its own.
    for (let k = 0; k < 15; k++) {
      const way = k * 2.4 + i;
      const out = 0.27 * Math.sqrt((k + 0.6) / 15);
      const to = end.clone().add(round(way, out, 0.1 - out * 0.32 + unevenness(k, i + seed) * 0.05));
      const from = end.clone().lerp(to, 0.12);
      if (k % 2) {
        made.branch(end, to, 0.009, 0.003, BARK[1], 3);
      }
      twig(made, from, to, 6, 0.078, i * 11 + k + seed, middle, 0.48);
    }
  }
  return made.finish();
}

/** The dom palm. Its trunk forks and forks again, and each end has a round head of fans with brown nuts under it. */
export function domPalm(seed = 1) {
  const made = plant();
  const heads = [];
  const climb = (from, turn, out, tall, thick, left) => {
    let at = from;
    for (let i = 1; i <= 4; i++) {
      const next = from.clone().add(round(turn, out * (i / 4) ** 0.8, (tall * i) / 4));
      made.branch(at, next, thick * 1.08, thick * 0.9, BARK[i % 2], 7);
      at = next;
    }
    if (!left) {
      heads.push(at);
      return;
    }
    climb(at, turn + 0.5, 0.17, 0.34, thick * 0.78, left - 1);
    climb(at, turn + 0.5 + Math.PI, 0.19, 0.27, thick * 0.78, left - 1);
  };
  climb(spot(0, -0.03, 0), seed, 0.03, 0.4, 0.05, 2);
  heads.forEach((head, number) => {
    for (let i = 0; i < 13; i++) {
      const turn = i * 2.4 + number;
      const rise = 1 - (i / 12) * 1.35;
      const way = round(turn, Math.sqrt(Math.max(0.08, 1 - rise * rise)), rise).normalize();
      const from = head.clone().addScaledVector(way, 0.075);
      made.branch(head, from, 0.006, 0.004, "#7c8f4a", 3);
      const side = new Vector3().crossVectors(way, Math.abs(way.y) > 0.95 ? spot(1, 0, 0) : up).normalize();
      const facing = way
        .clone()
        .setY(way.y + 0.6)
        .normalize();
      for (let k = 0; k < 9; k++) {
        const open = ((k - 4) / 4) * 1.25;
        const tip = from
          .clone()
          .addScaledVector(way, Math.cos(open) * 0.135)
          .addScaledVector(side, Math.sin(open) * 0.135);
        tip.y -= 0.02 * Math.abs(k - 4) * 0.5;
        made.leaf(
          from,
          tip,
          0.0125,
          FAN[Math.min(2, Math.max(0, Math.round(way.y * 1.2 + 0.6 + (k % 2) * 0.5)))],
          facing,
          1,
        );
      }
    }
    for (let i = 0; i < 7; i++) {
      made.fruit(
        head.clone().add(round(i * 2.4, 0.04, -0.045 - (i % 3) * 0.026)),
        0.018,
        i % 2 ? "#8d4a26" : "#a96a35",
        1.2,
      );
    }
  });
  return made.finish();
}

const cornflower = (made, x, z, high, seed, hex = "#3a63b8") => {
  const foot = spot(x, 0, z);
  const head = spot(x + (unevenness(seed, 2) - 0.5) * 0.03, high, z + (unevenness(seed, 9) - 0.5) * 0.03);
  made.branch(foot, head, 0.003, 0.002, "#5d8a55", 3);
  for (let i = 0; i < 2; i++) {
    const at = foot.clone().lerp(head, 0.25 + i * 0.28);
    made.leaf(at, at.clone().add(round(seed * 2 + i * 2.6, 0.035, 0.03)), 0.006, GREENS[3], up, 1);
  }
  // Seen from the side, as in the paintings, it's a fan on a green cup.
  made.fruit(head, 0.007, "#4d7d4f", 1.3);
  for (let i = 0; i < 7; i++) {
    const turn = i * 0.9 + seed;
    made.leaf(head, head.clone().add(round(turn, 0.021, 0.017)), 0.0075, hex, up, i % 2 ? 1 : 0.8);
  }
};

const mandrake = (made, x, z, size, seed) => {
  for (let i = 0; i < 11; i++) {
    const turn = i * 2.4 + seed;
    const inner = i > 6;
    const tip = spot(x, 0, z).add(round(turn, size * (inner ? 0.5 : 1), size * (inner ? 0.85 : 0.42)));
    const facing = round(turn, 0.45, 1).normalize();
    made.leaf(spot(x, 0.004, z), tip, size * 0.2, GREENS[1 + (i % 3)], facing, 1);
  }
  for (let i = 0; i < 5; i++) {
    made.fruit(
      spot(x, size * 0.5, z).add(round(i * 1.26 + seed, size * 0.42, 0)),
      size * 0.13,
      i % 2 ? "#e8b13c" : "#d99a2b",
      1.1,
    );
  }
};

/** What grows in the open ground under the trees: cornflowers and poppies round a mandrake. */
export function bush(seed = 2) {
  const made = plant();
  // A patch of dug earth with a low ridge round it, so that the water stays in.
  for (let i = 0; i < 10; i++) {
    const [a, b] = [i, i + 1].map((step) => (step / 10) * Math.PI * 2);
    const wide = 0.165;
    made.triangle([spot(0, 0.012, 0), round(a, wide, 0.012), round(b, wide, 0.012)], "#6a4a2f", up);
    const [low, next] = [a, b].map((turn) => round(turn, wide + 0.028, 0));
    const [high, last] = [a, b].map((turn) => round(turn, wide, 0.024));
    const out = round((a + b) / 2, 0.7, 0.7);
    made.triangle([low, next, high], "#c69a66", out);
    made.triangle([next, last, high], "#c69a66", out);
  }
  mandrake(made, 0, 0, 0.1, seed);
  for (let i = 0; i < 15; i++) {
    const turn = i * 2.4 + seed;
    const out = 0.075 + unevenness(i, seed) * 0.075;
    const { x, z } = round(turn, out, 0);
    cornflower(
      made,
      x,
      z,
      0.085 + unevenness(seed, i) * 0.06,
      i + seed,
      (i + seed) % 4 ? "#3a63b8" : "#c2402c",
    );
  }
  return made.finish();
}

/** Rows of flowers and mandrakes for a bed of little squares. `squares` are their middles. */
export function squaresOfFlowers(squares, high) {
  const made = plant();
  squares.forEach(([x, z], number) => {
    if (number % 3 === 1) {
      mandrake(made, x, z, 0.055, number);
      return;
    }
    for (let i = 0; i < 6; i++) {
      const [a, b] = [((i % 3) - 1) * 0.03, (Math.floor(i / 3) - 0.5) * 0.05];
      cornflower(
        made,
        x + a,
        z + b,
        0.075 + unevenness(i, number) * 0.03,
        i + number * 5,
        number % 3 ? "#c2402c" : "#3a63b8",
      );
    }
  });
  return made.finish().translate(0, high, 0);
}

/** Pads and flowers of the blue and the white lotus. `spots` are where they float. */
export function lotuses(spots, high) {
  const made = plant();
  spots.forEach(([x, z], number) => {
    const at = spot(x, 0.002 + number * 0.0004, z);
    const size = 0.028 + unevenness(number, 5) * 0.014;
    for (let i = 0; i < 9; i++) {
      // One part is left open, where the leaf is cut to its stem.
      const [a, b] = [i, i + 1].map((step) => at.clone().add(round(number + step * 0.65, size, 0)));
      made.triangle([at, a, b], GREENS[2 + (number % 2)], up, i % 2 ? 1 : 0.92);
    }
    if (number % 2) {
      const head = at.clone().add(spot(size * 0.5, 0.04, 0));
      made.branch(at, head, 0.003, 0.003, "#5d8a55", 3);
      for (let i = 0; i < 10; i++) {
        const inner = i > 5;
        const tip = head.clone().add(round(i * 1.05, inner ? 0.014 : 0.026, inner ? 0.034 : 0.026));
        made.leaf(
          head,
          tip,
          0.0075,
          number % 4 === 1 ? (inner ? "#dfe8f5" : "#5b86cf") : inner ? "#fff3c9" : "#f6f1e4",
          up,
          1,
        );
      }
    }
  });
  return made.finish().translate(0, high, 0);
}

/** For all of these. Both sides of a leaf take the light in the same way. */
export function leafLook() {
  const look = material("#ffffff", { vertexColors: true, side: DoubleSide, flatShading: false });
  look.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;",
    );
  };
  look.customProgramCacheKey = () => "leaves";
  return look;
}
