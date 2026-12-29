// The rooms of the palace, beside the court and open to the sky, so that you can look down into them. Each has its real painting
// on the back wall, the same as on the screen once you are inside (public/rooms/). Seen from the court, in the camera's eyes.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CanvasTexture, Mesh, PlaneGeometry, SRGBColorSpace } from "three";
import { column, cornice } from "./city-parts.js";
import { plain } from "./court-wall.js";
import { BLUE, RED, SANDSTONE } from "./palette.js";
import { addMesh, box, builtMaterial, models, paintedMaterial } from "./shapes.js";
import { renderer, stage } from "./stage.js";
import { aged } from "./worn.js";
import { COURT, FLOOR, PAINTING, PALACE_SPOT, ROOMS, ROOMS_SIDE } from "../map/palace-spot.js";

const STONE = "#ecd2a0";
const PALE = "#e0c592";
const EARTH = "#c79a63";
const WATER = "#2f7f86";
const LILY = "#f4ead2";
const THICK = 0.1;
const DOOR = 0.42;
const SHARPEST = 1024; // pixels across a painting. The page shows the whole picture once you are there.

// The model is made in the mirrored world, where what is on the right of the stage is on the left.
const block = (x, z, wide, high, deep, colour, y = 0) => box(wide, high, deep, colour, -x, y, z);

function walls() {
  const { near, far, from, to, height, sill } = ROOMS_SIDE;
  const middle = (from + to) / 2;
  const long = to - from;
  const parts = [block((near + far) / 2, middle, far - near + THICK, 0.03, long + THICK, "#dcc08e", -0.02)];
  for (const { near: front, wall, left, right } of Object.values(ROOMS)) {
    const centre = (left + right) / 2;
    const side = (right - left - DOOR) / 2;
    // The back wall, with a red and a blue line under the painting.
    parts.push(
      block(wall + THICK / 2, centre, THICK, height, right - left + THICK, STONE),
      block(wall - 0.006, centre, 0.012, 0.05, right - left - THICK, RED, 0.015),
      block(wall - 0.006, centre, 0.012, 0.016, right - left - THICK, BLUE, 0.072),
      // The front is low, with a way in.
      block(front, left + side / 2, THICK * 0.8, sill, side, PALE),
      block(front, right - side / 2, THICK * 0.8, sill, side, PALE),
    );
    // Sides that come down towards the front, so that they hide nothing.
    for (const z of left === from ? [left, right] : [right]) {
      parts.push(
        block((front + wall) / 2, z, wall - front, height * 0.62, THICK * 0.9, STONE),
        block(
          (front + wall * 2) / 3,
          z,
          ((wall - front) * 2) / 3,
          height * 0.2,
          THICK * 0.9,
          STONE,
          height * 0.62,
        ),
      );
    }
  }
  // Around the outside, with the doorway from the court.
  parts.push(
    block(near + 0.18, from, 0.36, height * 0.62, THICK, STONE),
    block((near + far) / 2, from - THICK / 2, far - near, height * 0.4, THICK * 0.6, STONE),
  );
  return parts;
}

// A pool with lilies between beds of earth, like the one in the painting on its wall.
function garden() {
  const { near, wall, left, right } = ROOMS.garden;
  const x = (near + wall) / 2 + 0.02;
  const z = (left + right) / 2;
  const parts = [
    block(x, z, 0.8, 0.035, 1.06, PALE),
    block(x, z, 0.62, 0.012, 0.88, WATER, 0.03),
    block(x, left + 0.21, 1.1, 0.02, 0.24, EARTH),
    block(x, right - 0.21, 1.1, 0.02, 0.24, EARTH),
  ];
  for (const [atX, atZ] of [
    [-0.18, -0.3],
    [0.12, -0.22],
    [-0.05, 0.3],
    [0.2, 0.24],
    [-0.2, 0.12],
  ]) {
    parts.push(block(x + atX, z + atZ, 0.06, 0.012, 0.06, LILY, 0.042));
  }
  return parts;
}

function plantGarden() {
  const { near, wall, left, right } = ROOMS.garden;
  [left + 0.21, right - 0.21].forEach((z, side) => {
    for (const [index, share] of [0.18, 0.5, 0.82].entries()) {
      addMesh(
        models[["palmA", "palmB", "palmC"][(index + side) % 3]],
        paintedMaterial,
        PALACE_SPOT.x - (near + (wall - near) * share),
        FLOOR,
        PALACE_SPOT.z + z,
        index * 2 + side,
      ).scale.setScalar(0.24 + 0.03 * ((index + side) % 2));
    }
  });
}

// The pharaoh's own rooms have two columns, as the rooms at Malqata did.
function columns() {
  const { near, wall, left, right } = ROOMS.yours;
  return [left + 0.2, right - 0.2].flatMap((z) => column(-(near + (wall - near) * 0.42), 0, z, 0.72, 0.05));
}

const paintings = {};

// How wide the painting is on the wall. One that is too long for the room shows only its beginning.
export const paintingSize = ({ width, height }) => {
  const whole = (PAINTING.height * width) / height;
  return { whole, wide: Math.min(whole, PAINTING.widest) };
};

// Hangs a picture in a room, once it has come. A room without one has a plain wall.
export function hangPainting(name, picture) {
  if (paintings[name] || !picture) {
    return;
  }
  const { wide, whole } = paintingSize({ width: picture.naturalWidth, height: picture.naturalHeight });
  const canvas = document.createElement("canvas");
  canvas.width = SHARPEST;
  canvas.height = Math.round((SHARPEST * PAINTING.height) / wide);
  canvas
    .getContext("2d")
    .drawImage(
      picture,
      0,
      0,
      (picture.naturalWidth * wide) / whole,
      picture.naturalHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const { wall, left, right } = ROOMS[name];
  const painting = new Mesh(
    new PlaneGeometry(wide, PAINTING.height),
    plain({ map: texture, color: "#f4ead8" }),
  );
  painting.position.set(
    -PALACE_SPOT.x + wall - 0.004,
    FLOOR + PAINTING.foot + PAINTING.height / 2,
    PALACE_SPOT.z + (left + right) / 2,
  );
  painting.rotation.y = -Math.PI / 2;
  stage.add(painting);
  renderer.initTexture(texture); // now, so that the flight doesn't stutter
  paintings[name] = { wide, whole };
}

export const paintingIn = (name) => paintings[name];

export function buildPalaceRooms() {
  const { x, z } = PALACE_SPOT;
  addMesh(
    aged(mergeGeometries([...walls(), ...garden(), ...columns()]), { much: 0 }),
    builtMaterial,
    x,
    FLOOR,
    z,
  );
  plantGarden();
}
