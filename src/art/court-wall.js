// The painted face of the great wall in the palace court. What is carved on it is drawn by src/ui/court-visit.js, on a sheet
// that lies flat against the stone. It stands on the stage and not in the mirrored world, so that writing reads the right way.
import {
  BufferAttribute,
  CanvasTexture,
  CustomBlending,
  Mesh,
  MeshBasicMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from "three";
import { clamp } from "../lib/maths.js";
import { COURT, COURT_WALL } from "../map/palace-spot.js";
import { dimAtNight } from "./daylight.js";
import { renderer, stage } from "./stage.js";

const STONE_SIZE = 0.86; // how wide one piece of the picture of the stones is
const SHADED = 0.62; // how dark it gets in the corners and under the roofs

let writing;

export const plain = (options) => new MeshBasicMaterial({ fog: false, toneMapped: false, ...options });

// The same stones as on the page behind every carved menu.
function stonePicture() {
  const url = getComputedStyle(document.documentElement)
    .getPropertyValue("--wall")
    .match(/url\(\s*["']?(.+?)["']?\s*\)/)?.[1];
  const texture = new Texture();
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (url) {
    texture.image = new Image();
    texture.image.onload = () => (texture.needsUpdate = true);
    texture.image.src = url;
  }
  return texture;
}

// Light falls off towards the foot, the top and the roofed sides.
function shadeCorners(shape, width, height, roofed) {
  const place = shape.attributes.position;
  const colours = new Float32Array(place.count * 3);
  for (let i = 0; i < place.count; i++) {
    const fromSide = width / 2 - Math.abs(place.getX(i));
    const fromFoot = place.getY(i) + height / 2;
    const open =
      clamp((fromSide - roofed) / 0.4, 0, 1) *
      clamp(0.55 + fromFoot / 0.12, 0, 1) *
      clamp(0.5 + (height - fromFoot) / 0.1, 0, 1);
    const light = SHADED + (1 - SHADED) * open;
    colours.set([light, light * (0.94 + 0.06 * open), light * (0.86 + 0.14 * open)], i * 3);
  }
  shape.setAttribute("color", new BufferAttribute(colours, 3));
}

// A piece of wall with the painted stones on it. Its sides are darker for as far as they are `roofed`.
export function paintedWall(width, height, roofed) {
  const shape = new PlaneGeometry(width, height, 80, 32);
  const corner = shape.attributes.uv;
  for (let i = 0; i < corner.count; i++) {
    corner.setXY(i, (corner.getX(i) * width) / STONE_SIZE, (corner.getY(i) * height) / STONE_SIZE);
  }
  shadeCorners(shape, width, height, roofed);
  const look = plain({ map: stonePicture(), vertexColors: true });
  dimAtNight(look.color);
  return new Mesh(shape, look);
}

// Something flat to put a drawing on. The colours are already multiplied by how solid they are, so that the edges stay clean
// from far away.
export function clearSheet() {
  const sheet = new Mesh(
    new PlaneGeometry(1, 1),
    plain({
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    }),
  );
  putOnSheet(sheet, document.createElement("canvas"));
  return sheet;
}

export function putOnSheet({ material }, canvas) {
  material.map?.dispose();
  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  picture.premultiplyAlpha = true;
  picture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  material.needsUpdate ||= !material.map;
  material.map = picture;
  renderer.initTexture(picture); // now, so that the flight doesn't stutter
}

export function buildCourtWall() {
  const width = COURT.halfWidth * 2;
  const height = COURT.wallHeight;
  const stone = paintedWall(width, height, 1.15);
  stone.position.set(COURT_WALL.x, COURT_WALL.y + height / 2, COURT_WALL.z);
  stage.add(stone);

  writing = clearSheet();
  stage.add(writing);
  // Something has to be there from the first frame, so that nothing is left to prepare when the camera sets off.
  writeOnWall(document.createElement("canvas"), { across: 0, up: 0, width: 0.01, height: 0.01 });
}

// Puts a drawing on the wall. `across` and `up` are where its middle is, seen from the middle of the wall's foot.
export function writeOnWall(canvas, { across, up, width, height }) {
  putOnSheet(writing, canvas);
  writing.scale.set(width, height, 1);
  writing.position.set(COURT_WALL.x + across, COURT_WALL.y + up, COURT_WALL.z + 0.002);
}

// While you stand in front of the wall, the page itself shows what is on it, so that it can be pressed.
export function showWriting(shown) {
  writing.visible = shown;
}
