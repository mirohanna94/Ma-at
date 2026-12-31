// The pharaoh's own colour. In the palace it's painted along the walls and round the columns, and long cloths of it hang beside the gate
// and in the rooms. In a town that loves the pharaoh, people put up poles along the river and hang the same cloth from them. A
// colour that goes is rolled up first, and only then does the next one come down.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { clamp, TAU } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { COURT, FLOOR, GARDEN_MIDDLE, PALACE_SPOT, ROOMS, ROOMS_SIDE } from "../map/palace-spot.js";
import { floodedQuayEdge } from "../map/river-shape.js";
import { cityPlans } from "../map/growing-cities.js";
import { cityColour, COLOURS, palaceColour } from "../regalia/store.js";
import { state } from "../rules/state.js";
import { GOLD } from "./city-parts.js";
import { paintFrieze } from "./palette-friezes.js";
import { coveredByCity, STREET_LEVEL } from "./great-city.js";
import { addMesh, box, builtMaterial, cylinder, material, paintedMaterial } from "./shapes.js";
import { world } from "./stage.js";

const PALACE_TAKES = 4; // seconds to unroll it, and as long to roll it up
const QUAY_TAKES = 5;

const smooth = (share) => share * share * (3 - 2 * share);
const between = (value, from, to) => smooth(clamp((value - from) / (to - from), 0, 1));

// Cloth with the palette's pattern along both ends, and the sign of the great house, which is what the word "pharaoh" means.
const cloths = {};
const asTexture = (canvas) => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};
function clothOf(colour) {
  if (!cloths[colour]) {
    const [wide, high] = [192, 512];
    const canvas = document.createElement("canvas");
    canvas.width = wide;
    canvas.height = high;
    const pen = canvas.getContext("2d");
    const palette = COLOURS[colour];
    pen.fillStyle = palette.cloth;
    pen.fillRect(0, 0, wide, high);
    pen.fillStyle = palette.others[0];
    pen.fillRect(8, 0, 5, high);
    pen.fillRect(wide - 13, 0, 5, high);
    paintFrieze(pen, colour, palette, 0, 0, wide, 118, 2);
    paintFrieze(pen, colour, palette, 0, high - 176, wide, 118, 2);
    paintFrieze(pen, colour, palette, 0, high - 58, wide, 58, 4);
    pen.fillStyle = palette.sign;
    pen.textAlign = "center";
    pen.font = "88px Glyph";
    pen.strokeStyle = palette.sign;
    pen.lineWidth = 3;
    pen.strokeText("𓉐", wide / 2, 208);
    pen.strokeText("𓉻", wide / 2, 312);
    pen.fillText("𓉐", wide / 2, 208);
    pen.fillText("𓉻", wide / 2, 312);
    // Threads, so that it doesn't look like paper.
    for (let y = 0; y < high; y += 3) {
      pen.fillStyle = y % 2 ? "#ffffff0d" : "#0000000f";
      pen.fillRect(0, y, wide, 1);
    }
    cloths[colour] = asTexture(canvas);
  }
  return cloths[colour];
}

// The same pattern for a wall, where it goes on and on.
const friezes = {};
function friezeOf(colour) {
  if (!friezes[colour]) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    paintFrieze(canvas.getContext("2d"), colour, COLOURS[colour], 0, 0, 256, 256, 1);
    friezes[colour] = asTexture(canvas);
    friezes[colour].wrapS = RepeatWrapping;
  }
  return friezes[colour];
}

// It hangs from its top edge, in soft folds.
function hangingCloth(wide, high) {
  const cloth = new PlaneGeometry(wide, high, 14, 10).translate(0, -high / 2, 0);
  const spots = cloth.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const down = -spots.getY(i) / high;
    spots.setZ(i, Math.sin((spots.getX(i) / wide) * TAU * 2.2) * wide * 0.045 * (0.35 + down));
  }
  cloth.computeVertexNormals();
  return cloth;
}

const clothLook = () => new MeshStandardMaterial({ side: DoubleSide, roughness: 0.95 });

// ---- What hangs somewhere ----

const everywhere = []; // the palace, then the towns, then the soldiers' camps: { wanted(), is, up, takes, wear(colour), rise(share, time) }
let game = null;
let waits = false; // the palace keeps its old colour until the pharaoh can watch it change

export const holdPalaceColour = (hold) => (waits = hold);
export const palaceIsPainted = () => {
  const [palace] = everywhere;
  return !palace || waits || (palace.is === palaceColour() && palace.up >= 1);
};

// ---- The palace ----

const stoneLook = material("#ffffff", { vertexColors: false, transparent: true, flatShading: false });

// Lays the pattern along a box, or round a column, as often as it fits.
function withPattern(shape, isRound) {
  const part = shape.index ? shape.toNonIndexed() : shape;
  const { position, normal } = part.attributes;
  part.computeBoundingBox();
  const { min, max } = part.boundingBox;
  const high = max.y - min.y;
  const [middleX, middleZ] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
  const spots = [];
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    let far = Math.abs(normal.getX(i)) > 0.5 ? z / high : x / high;
    if (isRound) {
      far = (Math.atan2(x - middleX, z - middleZ) / TAU) * 4;
      // The three corners of a face stay together where the end meets the beginning.
      const first = spots[(i - (i % 3)) * 2];
      far += i % 3 ? Math.round((first - far) / 4) * 4 : 0;
    }
    spots.push(far, (y - min.y) / high);
  }
  part.setAttribute("uv", new Float32BufferAttribute(spots, 2));
  return part;
}

function paintedBands() {
  const parts = [];
  const side = -1; // the open side of the court, in the mirrored world
  const deep = -0.475 - COURT.back;
  const middle = (-0.475 + COURT.back) / 2;
  for (const x of [side * (COURT.open + 0.09), side * COURT.halfWidth]) {
    parts.push(box(0.182, 0.11, deep, "#ffffff", x, 0.95, middle));
  }
  for (const away of [-0.92, -0.52, 0.52, 0.92, 1.32]) {
    parts.push(
      cylinder(0.074, 0.072, 0.1, "#ffffff", side * (COURT.open + 0.09), 0.36, GARDEN_MIDDLE + away, 12),
    );
  }
  for (const away of [-0.88, 0.88]) {
    parts.push(
      cylinder(0.074, 0.072, 0.1, "#ffffff", side * COURT.halfWidth, 0.36, GARDEN_MIDDLE + away, 12),
    );
  }
  // Along the walls of every room where somebody lives.
  for (const { near, wall, left, right } of livedIn()) {
    parts.push(
      box(0.016, 0.13, right - left - 0.13, "#ffffff", -(wall - 0.006), 0.016, (left + right) / 2),
      ...[left + 0.066, right - 0.066].map((z) =>
        box(wall - near - 0.1, 0.13, 0.016, "#ffffff", -(near + wall) / 2 - 0.03, 0.016, z),
      ),
      ...[left + 0.066, right - 0.066].map((z) =>
        box(
          wall - near - 0.1,
          0.03,
          0.016,
          "#ffffff",
          -(near + wall) / 2 - 0.03,
          ROOMS_SIDE.height - 0.07,
          z,
        ),
      ),
    );
  }
  return mergeGeometries(
    // Only the bands round the columns have more corners than a box.
    parts.map((part) => withPattern(part, part.attributes.position.count > 36)),
  );
}
const livedIn = () =>
  Object.entries(ROOMS).flatMap(([room, at]) => (/kitchen|garden/.test(room) ? [] : [at]));

function buildInPalace() {
  const group = new Group();
  group.position.set(PALACE_SPOT.x, FLOOR, PALACE_SPOT.z);
  world.add(group);
  const bands = addMesh(paintedBands(), stoneLook, 0, 0, 0, 0, group);
  bands.castShadow = false;
  const look = clothLook();
  const rod = (wide, x, y, z) =>
    addMesh(box(wide + 0.07, 0.022, 0.022, GOLD, 0, 0, 0), builtMaterial, x, y, z, 0, group);
  const hanging = [];
  const hang = (wide, high, x, y, z, lean = 0) => {
    const cloth = addMesh(hangingCloth(wide, high), look, x, y, z, 0, group);
    cloth.rotation.x = lean;
    hanging.push(cloth, rod(wide, x, y - 0.01, z));
  };
  for (const side of [-1, 1]) {
    hang(0.38, 1.12, side * 0.99, 1.62, 0.437, -0.05);
  }
  for (const { near, wall, left, right } of livedIn()) {
    for (const z of [left + 0.1, right - 0.1]) {
      hang(0.27, 0.62, -(near + (wall - near) * 0.55), 0.86, z);
    }
  }
  return {
    takes: PALACE_TAKES,
    wanted: () => (waits ? everywhere[0].is : palaceColour()),
    wear(colour) {
      look.map = clothOf(colour);
      look.needsUpdate = true;
      stoneLook.map = friezeOf(colour);
      stoneLook.needsUpdate = true;
    },
    rise(up) {
      group.visible = up > 0;
      stoneLook.opacity = between(up, 0, 0.6);
      hanging.forEach((mesh, index) => {
        if (index % 2) {
          mesh.scale.x = Math.max(0.001, between(up, 0, 0.25));
        } else {
          mesh.scale.y = Math.max(0.001, between(up, 0.2 + (index % 5) * 0.03, 1));
        }
      });
    },
  };
}

// ---- Along the river ----

const POLES = [-2.5, -1.85, -1.2, 1.2, 1.85, 2.5];
const POLE = 1.5;
const ON_THE_QUAY = 0.25; // in houses, from the edge of a grown city
const IN_CITY = 0.52; // as big there, next to houses that are smaller
const poleShape = () =>
  mergeGeometries([
    cylinder(0.026, 0.018, POLE, "#7a4a1c", 0, 0, 0, 7),
    cylinder(0.03, 0.03, 0.05, GOLD, 0, POLE, 0, 7),
    box(0.44, 0.03, 0.03, "#7a4a1c", 0, POLE - 0.12, 0),
  ]);

function buildOnQuay(index) {
  const spot = CITY_SPOTS[index];
  const group = new Group();
  world.add(group);
  const look = clothLook();
  const [pole, cloth] = [poleShape(), hangingCloth(0.38, 0.98)];
  const all = POLES.map((away, place) => {
    const x = spot.x + away;
    const z = riverZ(x) + spot.s * (floodedQuayEdge(x, spot.s) + 0.2);
    const one = new Group();
    group.add(one);
    addMesh(pole, paintedMaterial, 0, 0, 0, 0, one);
    // Once the houses of the city reach this place, the pole stands before them on the quay.
    const plan = cityPlans[index];
    const onQuay = plan.toMap(plan.toPlan(x, z)[0], ON_THE_QUAY);
    const spots = [
      [x, 0.02, z],
      [onQuay.x, STREET_LEVEL, onQuay.z],
    ];
    return { one, place, spots, cloth: addMesh(cloth, look, 0, POLE - 0.12, 0.06, 0, one) };
  });
  const inCity = () => all.map(({ spots: [[x, , z]] }) => +coveredByCity(index, x, z)).join("");
  let stand = "";
  const place = {
    takes: QUAY_TAKES,
    wanted() {
      const now = inCity();
      if (stand !== now) {
        // Taken down first, and then put up again further on.
        if (place.up) {
          return undefined;
        }
        stand = now;
        all.forEach((pole, i) => {
          pole.high = +now[i] ? IN_CITY : 1;
          pole.one.position.set(...pole.spots[+now[i]]);
          pole.one.scale.set(pole.high, 1, pole.high);
        });
      }
      return cityColour(index)?.is;
    },
    wear(colour) {
      look.map = clothOf(colour);
      look.needsUpdate = true;
    },
    rise(up, time) {
      group.visible = up > 0;
      for (const { one, place, high = 1, cloth: hung } of all) {
        // One pole after another is put up, and the cloth comes down it.
        const begins = place * 0.07;
        one.scale.y = high * Math.max(0.001, between(up, begins, begins + 0.3));
        hung.scale.y = Math.max(0.001, between(up, begins + 0.3, begins + 0.65));
        hung.rotation.x = Math.sin(time * 1.5 + place * 1.3) * 0.06 - 0.03;
      }
    },
  };
  return place;
}

// Two tall poles, one at each end of the soldiers' camp of a town that loves the pharaoh.
let camps = new Map(); // city → where its poles stand
function buildAtCamp(index) {
  const group = new Group();
  world.add(group);
  const look = clothLook();
  const [pole, cloth] = [poleShape(), hangingCloth(0.38, 0.98)];
  const both = [0, 1].map((place) => {
    const one = new Group();
    group.add(one);
    addMesh(pole, paintedMaterial, 0, 0, 0, 0, one);
    return { one, place, cloth: addMesh(cloth, look, 0, POLE - 0.12, 0.06, 0, one) };
  });
  return {
    takes: QUAY_TAKES,
    wanted: () => (camps.has(index) ? cityColour(index)?.is : undefined),
    wear(colour) {
      look.map = clothOf(colour);
      look.needsUpdate = true;
      camps.get(index)?.forEach(([x, y, z], place) => both[place].one.position.set(x, y, z));
    },
    rise(up, time) {
      group.visible = up > 0;
      for (const { one, place, cloth: hung } of both) {
        one.scale.y = Math.max(0.001, between(up, place * 0.1, place * 0.1 + 0.4));
        hung.scale.y = Math.max(0.001, between(up, 0.45 + place * 0.1, 0.9 + place * 0.1));
        hung.rotation.x = Math.sin(time * 1.5 + place * 2 + index) * 0.06 - 0.03;
      }
    },
  };
}

export function buildRoyalColour() {
  everywhere.push(
    buildInPalace(),
    ...CITY_SPOTS.map((spot, index) => buildOnQuay(index)),
    ...CITY_SPOTS.map((spot, index) => buildAtCamp(index)),
  );
  for (const place of everywhere) {
    place.up = 0;
    place.rise(0, 0);
  }
}

/** `standing` says where poles can stand beside each camp: city → [[x, y, z], [x, y, z]]. */
export function animateRoyalColour(seconds, time, standing) {
  camps = standing;
  const opened = game !== state;
  game = state;
  if (opened) {
    waits = false;
  }
  for (const place of everywhere) {
    if (opened) {
      place.up = 0;
    }
    const wanted = place.wanted();
    if (opened) {
      place.is = wanted;
      place.up = wanted ? 1 : 0;
      if (wanted) {
        place.wear(wanted);
      }
      place.rise(place.up, time);
    } else if (place.is !== wanted) {
      place.up = Math.max(0, place.up - seconds / place.takes);
      if (!place.up) {
        place.is = wanted;
        if (wanted) {
          place.wear(wanted);
        }
      }
      place.rise(place.up, time);
    } else if (place.is) {
      place.up = Math.min(1, place.up + seconds / place.takes);
      place.rise(place.up, time);
    }
  }
}
