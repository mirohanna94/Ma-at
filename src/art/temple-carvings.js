// The painted carvings on the gates of a temple in a town that you walk into: on each tower the pharaoh strikes an enemy in
// front of Ptah, under a frieze. The picture is made by tools/carve-walls/ptah_temple.py from real Egyptian art.
import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  MirroredRepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { addMesh } from "./shapes.js";

// Nothing is drawn until the picture has been read, which is done before the game opens.
const look = new MeshStandardMaterial({
  roughness: 0.95,
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
  visible: false,
});

const fadedLook = look.clone();
fadedLook.opacity = 0.72;
const looksOfGods = {
  ptah: [look, fadedLook],
  thoth: [look.clone()],
  horus: [look.clone()],
  bastet: [look.clone()],
  wing: [look.clone()],
};

/** `pictures` has one for each of looksOfGods. */
export function hangCarvings(pictures) {
  for (const god in looksOfGods) {
    hang(pictures[god], looksOfGods[god]);
  }
}

function hang(picture, looks) {
  new TextureLoader().load(picture, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.wrapS = MirroredRepeatWrapping;
    for (const one of looks) {
      one.map = texture;
      one.visible = true;
      one.needsUpdate = true;
    }
  });
}

const FOOT = 0.2; // as a share of the height of the tower, above the painted bands
const TOP = 0.96;

// Which parts of the picture: [from, to] across and up, in the picture and on the tower. Other gods than Ptah have no carvings of
// their own yet, so their temples only show the frieze and the pharaoh.
const WHOLE = [{ across: [0, 1], up: [0, 1], at: [0, 1] }];
const WITHOUT_HIM = [
  { across: [0, 1], up: [0.74, 1], at: [0, 1] },
  { across: [0.33, 1], up: [0, 0.74], at: [0.165, 0.835] },
];

/** Where the picture goes on both towers of a gate: { places, spots }. Ptah stands next to the door, so one side is turned round. */
export function towerPictures({ z, width, height, depth }, ofPtah = true) {
  // The same measures as pylon() in city-parts.js.
  const gap = 0.2 + width * 0.03;
  const tower = (width - gap) / 2;
  const lean = height * 0.045;
  const long = Math.min((TOP - FOOT) * height, tower - lean * 2 - 0.04);
  const low = FOOT * height;
  const parts = ofPtah ? WHOLE : WITHOUT_HIM;
  const places = [];
  const spots = [];
  for (const side of [-1, 1]) {
    const middle = side * (gap / 2 + tower / 2);
    const corner = (part, right, top) => {
      const up = part.up[top];
      const across = part.at[side > 0 ? right : 1 - right];
      const shown = part.across[side > 0 ? right : 1 - right];
      const y = low + up * long;
      places.push(
        middle + (side > 0 ? across - 0.5 : 0.5 - across) * long,
        y,
        z + depth / 2 - (lean * y) / height + 0.006,
      );
      spots.push(shown, up);
    };
    for (const part of parts) {
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ].forEach(([right, top]) => corner(part, right, top));
    }
  }
  return { places, spots };
}

/** `god` is "ptah" or "horus", who have a picture of this kind. Without one the gates have only the frieze and the pharaoh. */
export function carvingsOn(group, gates, god, size = 1) {
  hangOn(
    group,
    gates.map((gate) => towerPictures(gate, Boolean(god))),
    looksOfGods[god ?? "ptah"][0],
    size,
  );
}

/** Flat pieces of a picture in looksOfGods: [{ at: [x0, y0, x1, y1], z, from: [left, top, right, bottom] }], where `from` is in dots of
 * the picture, which is 1024 each way. A piece is turned round if its right is left of its left. */
export function piecesOn(group, name, pieces, size = 1) {
  const all = pieces.map(({ at: [x0, y0, x1, y1], z, from: [left, top, right, bottom] }) => {
    const corners = [
      [x0, y0, left, bottom],
      [x1, y0, right, bottom],
      [x1, y1, right, top],
      [x0, y0, left, bottom],
      [x1, y1, right, top],
      [x0, y1, left, top],
    ];
    return {
      places: corners.flatMap(([x, y]) => [x, y, z]),
      spots: corners.flatMap(([, , u, v]) => [u / 1024, 1 - v / 1024]),
    };
  });
  hangOn(group, all, looksOfGods[name][0], size);
}

function hangOn(group, all, material, size) {
  const shape = new BufferGeometry();
  const flat = (name) => all.flatMap((one) => one[name]);
  shape.setAttribute("position", new Float32BufferAttribute(flat("places"), 3));
  shape.setAttribute("uv", new Float32BufferAttribute(flat("spots"), 2));
  shape.scale(size, size, size);
  shape.computeVertexNormals();
  const mesh = addMesh(shape, material, 0, 0, 0, 0, group);
  mesh.castShadow = false;
  mesh.userData.isCarving = true;
  mesh.userData.painted = material;
}

/** The painters come when the walls stand: `share` goes from 0 to 1 while they work. */
export function showCarvings(mesh, share) {
  const { painted } = mesh.userData;
  mesh.visible = share > 0;
  if (share < 1 && mesh.material === painted) {
    mesh.material = painted.clone();
  }
  if (share === 1) {
    mesh.material = painted;
  } else {
    mesh.material.opacity = share;
  }
}

// The back wall of the old pharaoh's temple has the same scene, faded, over and over. It comes down in lengths, so each length
// has its own part of it.
const LENGTH = 0.46;
const [LOW, HIGH] = [0.175, 0.855];
const WITHOUT_FRIEZE = 0.7; // how much of the picture lies under the frieze
const lengths = [];
export function showOldCarving(number, stands, x, y, z) {
  if (!lengths[number]) {
    const shape = new BufferGeometry();
    const half = LENGTH / 2;
    const wide = (HIGH - LOW) / WITHOUT_FRIEZE;
    const [from, to] = [number, number + 1].map((edge) => (edge * LENGTH) / wide);
    const out = 0.088;
    shape.setAttribute(
      "position",
      new Float32BufferAttribute(
        [
          -half,
          LOW,
          out,
          half,
          LOW,
          out,
          half,
          HIGH,
          out,
          -half,
          LOW,
          out,
          half,
          HIGH,
          out,
          -half,
          HIGH,
          out,
        ],
        3,
      ),
    );
    shape.setAttribute(
      "uv",
      new Float32BufferAttribute(
        [from, 0, to, 0, to, WITHOUT_FRIEZE, from, 0, to, WITHOUT_FRIEZE, from, WITHOUT_FRIEZE],
        2,
      ),
    );
    shape.computeVertexNormals();
    lengths[number] = addMesh(shape, fadedLook, x, y, z);
    lengths[number].castShadow = false;
  }
  lengths[number].visible = stands;
}
