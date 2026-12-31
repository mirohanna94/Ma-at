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

export function hangCarvings(picture) {
  new TextureLoader().load(picture, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.wrapS = MirroredRepeatWrapping;
    for (const one of [look, fadedLook]) {
      one.map = texture;
      one.visible = true;
      one.needsUpdate = true;
    }
  });
}

const FOOT = 0.2; // as a share of the height of the tower, above the painted bands
const TOP = 0.96;

/** Where the picture goes on both towers of a gate: { places, spots }. Ptah stands next to the door, so one side is turned round. */
export function towerPictures({ z, width, height, depth }) {
  // The same measures as pylon() in city-parts.js.
  const gap = 0.2 + width * 0.03;
  const tower = (width - gap) / 2;
  const lean = height * 0.045;
  const long = Math.min((TOP - FOOT) * height, tower - lean * 2 - 0.04);
  const low = FOOT * height;
  const places = [];
  const spots = [];
  for (const side of [-1, 1]) {
    const middle = side * (gap / 2 + tower / 2);
    const corner = (across, up) => {
      const y = low + up * long;
      places.push(middle + (across - 0.5) * long, y, z + depth / 2 - (lean * y) / height + 0.006);
      spots.push(side > 0 ? across : 1 - across, up);
    };
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ].forEach(([across, up]) => corner(across, up));
  }
  return { places, spots };
}

export function carvingsOn(group, gates) {
  const all = gates.map(towerPictures);
  const shape = new BufferGeometry();
  const flat = (name) => all.flatMap((one) => one[name]);
  shape.setAttribute("position", new Float32BufferAttribute(flat("places"), 3));
  shape.setAttribute("uv", new Float32BufferAttribute(flat("spots"), 2));
  shape.computeVertexNormals();
  const mesh = addMesh(shape, look, 0, 0, 0, 0, group);
  mesh.castShadow = false;
  mesh.userData.isCarving = true;
}

/** The painters come when the walls stand: `share` goes from 0 to 1 while they work. */
export function showCarvings(mesh, share) {
  mesh.visible = share > 0;
  if (share < 1 && mesh.material === look) {
    mesh.material = look.clone();
  }
  if (share === 1) {
    mesh.material = look;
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
