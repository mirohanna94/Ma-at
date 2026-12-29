// The people of Thebes, with the same bodies, hair and kilts as the people on the game's map (src/art/people-models.js).
// `fine` is for close by, `middle` for across the street. `rough` is a few boxes, for the crowd far away.
import * as THREE from "three";
import { ball, lathe, tube } from "./tools.js";

export const FIXED = 0,
  SKIN = 1,
  CLOTH = 2;
// Which part of the body a corner belongs to. The shader in life.js moves and hides them by these numbers. A lower leg or a
// forearm is 20 more than the limb that it hangs from.
export const PART = {
  body: 0,
  legs: [1, 2],
  arms: [3, 4],
  basket: 5,
  spear: 6,
  dress: 7,
  wig: 8,
  shield: 9,
  chest: 10,
  cropped: 11,
  sidelock: 12,
  head: 13,
  headcloth: 14,
  collar: 15,
};
const S = 2.29,
  HIP = 0.38,
  SHOULDER = 0.58,
  NECK = 0.638; // the game's people are 0.75 tall, and these are in metres
export const JOINTS = {
  hip: HIP * S,
  knee: (HIP - 0.18) * S,
  shoulder: SHOULDER * S,
  elbow: (SHOULDER - 0.125) * S,
  neck: NECK * S,
};
const HAIR = "#17110f",
  SHADE = "#e6dcc6";

// One figure, joined from simple shapes. Each corner knows which part it belongs to and whose colour it takes.
export class Figure {
  constructor() {
    this.d = { position: [], normal: [], limb: [], dye: [], shade: [] };
    this.index = [];
  }
  add(g, x, y, z, s, limb, dye, hex = "#ffffff", rx = 0, rz = 0) {
    const m = new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)),
        new THREE.Vector3(...s),
      ),
      nm = new THREE.Matrix3().getNormalMatrix(m);
    const at = this.d.limb.length,
      P = g.attributes.position,
      N = g.attributes.normal,
      v = new THREE.Vector3(),
      c = new THREE.Color(hex);
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(m);
      this.d.position.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
      this.d.normal.push(v.x, v.y, v.z);
      this.d.limb.push(limb);
      this.d.dye.push(dye);
      this.d.shade.push(c.r, c.g, c.b);
    }
    for (let k = 0; k < g.index.count; k++) this.index.push(at + g.index.getX(k));
    return this;
  }
}

const box = new THREE.BoxGeometry(1, 1, 1),
  all = [S, S, S];
function jawed(w, h) {
  // a head that narrows to the chin
  const g = new THREE.SphereGeometry(1, w, h),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      jaw = y < 0 ? 1 + y * 0.3 : 1;
    p.setXYZ(i, p.getX(i) * 0.046 * jaw, y * 0.061, p.getZ(i) * 0.054 * jaw);
  }
  g.computeVertexNormals();
  return g;
}
const cap = (w) =>
  new THREE.SphereGeometry(1, w, 5, 0, Math.PI * 2, 0, Math.PI * 0.4).scale(0.053, 0.068, 0.061);
const nape = (w, bottom, wide) =>
  new THREE.SphereGeometry(1, w, 4, Math.PI - 0.3, Math.PI + 0.6, Math.PI * 0.4, Math.PI * bottom).scale(
    0.053 * wide,
    0.068,
    0.061 * wide,
  );
const curtain = (w) =>
  new THREE.LatheGeometry(
    [
      [0.047, -0.026],
      [0.061, -0.02],
      [0.06, 0.02],
      [0.052, 0.066],
      [0.038, 0.066],
      [0.038, -0.026],
      [0.047, -0.026],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    w,
    Math.PI * 0.36,
    Math.PI * 1.28,
  );

export function person(detail) {
  const f = new Figure(),
    rough = detail === 0,
    fine = detail === 2,
    n = fine ? 1 : 0.6,
    sides = (k) => Math.max(5, Math.round(k * n)),
    round = (w, h) => ball(sides(w), Math.max(4, Math.round(h * n)));
  const turned = (pts, k) => lathe(pts, sides(k)),
    block = (x, y, z, w, h, d, limb, dye, hex, rx = 0, rz = 0) =>
      f.add(box, x * S, y * S, z * S, [w * S, h * S, d * S], limb, dye, hex, rx, rz);
  const { body, legs, arms, head } = PART,
    sole = HIP - 0.355;
  if (rough) {
    for (const k of [0, 1]) {
      const s = k ? 1 : -1;
      block(s * 0.04, HIP - 0.17, 0, 0.05, 0.36, 0.055, legs[k], SKIN);
      block(s * 0.112, SHOULDER - 0.12, 0, 0.043, 0.26, 0.048, arms[k], SKIN);
    }
    f.add(tube(0.066, 0.086, 0.2, 5, true), 0, (HIP - 0.155) * S, 0, [S, S, S * 0.84], body, CLOTH).add(
      tube(0.088, 0.06, 0.235, 5),
      0,
      (HIP - 0.01) * S,
      0,
      [S, S, S * 0.64],
      PART.chest,
      SKIN,
    );
    f.add(ball(5, 4), 0, (NECK + 0.043) * S, 0.006 * S, [0.047 * S, 0.066 * S, 0.055 * S], head, SKIN)
      .add(
        ball(5, 4),
        0,
        (NECK + 0.062) * S,
        -0.012 * S,
        [0.056 * S, 0.058 * S, 0.058 * S],
        PART.cropped,
        FIXED,
        HAIR,
      )
      .add(
        ball(5, 4),
        0,
        (NECK + 0.04) * S,
        -0.014 * S,
        [0.062 * S, 0.078 * S, 0.056 * S],
        PART.wig,
        FIXED,
        HAIR,
      );
  } else {
    const trunk = turned(
      [
        [0, -0.03],
        [0.058, -0.012],
        [0.06, 0.01],
        [0.055, 0.055],
        [0.07, 0.11],
        [0.084, 0.16],
        [0.084, 0.192],
        [0.062, 0.214],
        [0.028, 0.226],
        [0.024, 0.275],
      ],
      12,
    );
    f.add(trunk, 0, HIP * S, 0, [S, S, S * 0.66], PART.chest, SKIN);
    if (fine)
      for (const s of [-1, 1])
        f.add(
          ball(8, 6),
          s * 0.034 * S,
          (HIP + 0.165) * S,
          0.047 * S,
          [0.038 * S, 0.024 * S, 0.009 * S],
          PART.chest,
          SKIN,
        );
    // the head, with eyes, a mouth and ears
    f.add(jawed(sides(12), sides(10)), 0, (NECK + 0.045) * S, 0.006 * S, all, head, SKIN).add(
      tube(0.0005, 0.0095, 0.03, 4),
      0,
      (NECK + 0.03) * S,
      0.057 * S,
      all,
      head,
      SKIN,
      "#ffffff",
      -0.25,
    );
    for (const s of [-1, 1]) {
      block(s * 0.018, NECK + 0.0508, 0.0525, 0.015, 0.0055, 0.006, head, FIXED, "#2a1710");
      block(s * 0.018, NECK + 0.0612, 0.053, 0.019, 0.003, 0.006, head, FIXED, "#2a1710");
      f.add(ball(5, 4), s * 0.046 * S, (NECK + 0.043) * S, 0, [0.008 * S, 0.014 * S, 0.01 * S], head, SKIN);
    }
    block(0, NECK + 0.018, 0.052, 0.02, 0.004, 0.006, head, SKIN, "#a07060");
    const crown = cap(sides(12)),
      hair = (limb, hex, bottom, wide) =>
        f
          .add(crown, 0, (NECK + 0.047) * S, 0.004 * S, all, limb, FIXED, hex)
          .add(nape(sides(10), bottom, wide), 0, (NECK + 0.047) * S, 0.004 * S, all, limb, FIXED, hex);
    hair(PART.cropped, HAIR, 0.22, 1);
    hair(PART.headcloth, "#f3ead6", 0.24, 1.02);
    block(0, NECK - 0.02, -0.056, 0.05, 0.06, 0.014, PART.headcloth, FIXED, "#dccfb2", 0.2);
    hair(PART.wig, HAIR, 0.2, 1);
    f.add(curtain(sides(12)), 0, NECK * S, 0, all, PART.wig, FIXED, HAIR);
    for (const s of [-1, 1]) block(s * 0.05, NECK + 0.02, 0.014, 0.016, 0.092, 0.026, PART.wig, FIXED, HAIR);
    block(0, NECK + 0.07, 0.05, 0.076, 0.014, 0.012, PART.wig, FIXED, HAIR);
    f.add(
      ball(7, 5),
      -0.038 * S,
      (NECK + 0.082) * S,
      -0.006 * S,
      [0.02 * S, 0.018 * S, 0.024 * S],
      PART.sidelock,
      FIXED,
      HAIR,
    ).add(
      ball(7, 5),
      -0.054 * S,
      (NECK + 0.04) * S,
      -0.008 * S,
      [0.012 * S, 0.045 * S, 0.014 * S],
      PART.sidelock,
      FIXED,
      HAIR,
    );
    f.add(
      turned(
        [
          [0.03, 0.232],
          [0.05, 0.222],
          [0.072, 0.21],
          [0.088, 0.186],
          [0.086, 0.18],
        ],
        12,
      ),
      0,
      HIP * S,
      0.001 * S,
      [S * 1.02, S, S * 0.74],
      PART.collar,
      FIXED,
      "#c9a24a",
    );
    // limbs, hanging from the joint
    const upper = turned(
        [
          [0, -0.028],
          [0.024, -0.018],
          [0.029, 0.004],
          [0.024, 0.05],
          [0.019, 0.125],
        ],
        7,
      ),
      fore = turned(
        [
          [0, -0.016],
          [0.019, -0.004],
          [0.021, 0.03],
          [0.013, 0.112],
        ],
        7,
      ),
      thigh = turned(
        [
          [0, -0.02],
          [0.032, 0], // thin where the kilt hides it, so that it doesn't come through
          [0.034, 0.07],
          [0.028, 0.18],
        ],
        8,
      ),
      shin = turned(
        [
          [0, -0.024],
          [0.026, -0.008],
          [0.029, 0.05],
          [0.016, 0.15],
          [0.018, 0.18],
        ],
        7,
      ),
      down = Math.PI;
    for (const k of [0, 1]) {
      const s = k ? 1 : -1;
      f.add(thigh, s * 0.04 * S, HIP * S, 0, all, legs[k], SKIN, "#ffffff", 0, down).add(
        shin,
        s * 0.04 * S,
        (HIP - 0.18) * S,
        0,
        all,
        legs[k] + 20,
        SKIN,
        "#ffffff",
        0,
        down,
      );
      block(s * 0.04, sole + 0.01, 0.024, 0.036, 0.02, 0.085, legs[k] + 20, SKIN);
      f.add(upper, s * 0.09 * S, SHOULDER * S, 0, all, arms[k], SKIN, "#ffffff", 0, down - s * 0.09)
        .add(fore, s * 0.101 * S, (SHOULDER - 0.125) * S, 0, all, arms[k] + 20, SKIN, "#ffffff", 0, down)
        .add(
          round(6, 5),
          s * 0.101 * S,
          (SHOULDER - 0.253) * S,
          0,
          [0.016 * S, 0.023 * S, 0.019 * S],
          arms[k] + 20,
          SKIN,
        );
    }
    // the kilt, its belt, and the fold in front
    f.add(
      turned(
        [
          [0.092, -0.165],
          [0.088, -0.09],
          [0.078, -0.01],
          [0.062, 0.04],
          [0.056, 0.045],
        ],
        12,
      ),
      0,
      HIP * S,
      0,
      [S, S, S * 0.86],
      body,
      CLOTH,
    ).add(
      turned(
        [
          [0.064, 0.026],
          [0.0635, 0.047],
        ],
        12,
      ),
      0,
      HIP * S,
      0,
      [S, S, S * 0.86],
      body,
      CLOTH,
      SHADE,
    );
    block(0, HIP - 0.06, 0.074, 0.05, 0.17, 0.008, body, CLOTH, SHADE, -0.09);
  }
  // a long dress, and what people carry
  f.add(
    rough
      ? tube(0.066, 0.09, 0.34, 5, true)
      : turned(
          [
            [0.094, -0.325],
            [0.09, -0.2],
            [0.087, -0.07],
            [0.078, 0],
            [0.062, 0.045],
            [0.06, 0.06],
          ],
          12,
        ),
    0,
    (rough ? HIP - 0.325 : HIP) * S,
    0,
    [S, S, S * 0.84],
    PART.dress,
    CLOTH,
  );
  f.add(
    fine
      ? turned(
          [
            [0.12, 0],
            [0.2, 0.05],
            [0.25, 0.2],
            [0.24, 0.25],
            [0.2, 0.22],
          ],
          10,
        )
      : tube(0.24, 0.17, 0.24, rough ? 4 : 6),
    0,
    1.72,
    0,
    [1, 1, 1],
    PART.basket,
    FIXED,
    "#a8814c",
  );
  f.add(tube(0.016, 0.016, 2.1, 4, true), 0.31, 0, 0.16, [1, 1, 1], PART.spear, FIXED, "#6b4526").add(
    tube(0.002, 0.05, 0.24, 4),
    0.31,
    2.08,
    0.16,
    [1, 1, 1],
    PART.spear,
    FIXED,
    "#b06a3a",
  );
  // a shield of spotted cowhide
  const k = rough ? 5 : 12;
  f.add(
    tube(0.26, 0.26, 0.04, k),
    -0.3,
    1.2,
    0.24,
    [1, 1, 1],
    PART.shield,
    FIXED,
    "#eadcc0",
    Math.PI / 2,
  ).add(box, -0.3, 0.92, 0.26, [0.52, 0.56, 0.04], PART.shield, FIXED, "#eadcc0");
  if (!rough)
    for (const [x, y, s] of [
      [-0.22, 1.22, 0.1],
      [-0.4, 0.98, 0.07],
      [-0.2, 0.84, 0.06],
    ])
      f.add(tube(s, s, 0.05, 7), x, y, 0.262, [1, 1, 1], PART.shield, FIXED, "#7a4526", Math.PI / 2);
  return f;
}
