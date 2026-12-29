// The names of the rooms, each carved into a stone that leans on the wall in front of its room. They get up while the camera
// rises over the palace, and lie down again when it goes. Whoever is pointed at lights up in gold (see src/ui/palace.js).
import {
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import { clamp, lerp } from "../lib/maths.js";
import { FLOOR, PALACE_SPOT, SIGN_SPOTS } from "../map/palace-spot.js";
import { plain } from "./court-wall.js";
import { renderer, stage } from "./stage.js";

const SHARP = 340; // pixels of the picture for each step in the world
const LEAN = 0.72; // how far it leans back, to look up at the camera
const THICK = 0.07;
const PAINT = {
  sign: "#1d5f8f",
  word: "#5b2410",
  line: "#9c3a22",
  dark: "#33180b",
  light: "#fff3d2",
  gold: "#ffd86b",
};
const LIGHTS_UP = 0.16; // seconds

const signs = new Map();
let up = 0;
let stonePicture;

const picture = (url) =>
  new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = url;
  });

// Everything that has to be there before a sign can be drawn.
export async function readySigns() {
  const wall = getComputedStyle(document.documentElement)
    .getPropertyValue("--wall")
    .match(/url\(\s*["']?(.+?)["']?\s*\)/)?.[1];
  const [stone] = await Promise.all([
    stonePicture ?? (wall ? picture(wall) : null),
    document.fonts.load("700 40px Caudex", "Mg"),
    document.fonts.load("40px Glyph", "𓉐"),
    document.fonts.load("40px GlyphSolid", "𓉐"),
  ]);
  stonePicture = stone;
}

const sheet = (width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  return canvas;
};

// Cuts whatever `draw` draws into the stone: painted inside, with the shadow of the upper edge falling in and light on the lower one.
function carve(on, colour, deep, draw) {
  const { width, height } = on.canvas;
  const shape = sheet(width, height);
  const cut = shape.getContext("2d");
  cut.fillStyle = colour;
  draw(cut);
  const shadow = sheet(width, height);
  const dark = shadow.getContext("2d");
  dark.fillStyle = PAINT.dark;
  dark.fillRect(0, 0, width, height);
  dark.globalCompositeOperation = "destination-out";
  dark.drawImage(shape, deep * 0.6, deep);
  cut.globalCompositeOperation = "source-atop";
  cut.globalAlpha = 0.75;
  cut.drawImage(shadow, 0, 0);
  const edge = sheet(width, height);
  const lit = edge.getContext("2d");
  lit.drawImage(shape, 0, 0);
  lit.globalCompositeOperation = "source-in";
  lit.fillStyle = PAINT.light;
  lit.fillRect(0, 0, width, height);
  on.globalAlpha = 0.85;
  on.drawImage(edge, deep * 0.5, deep * 0.7);
  on.globalAlpha = 1;
  on.drawImage(shape, 0, 0);
}

// Where the hieroglyphs and the English go. On a wide screen they stand next to each other, and on a tall one, where the rooms
// are small, the English lies under them, as large as it can be.
function layOut(sign, name, tall) {
  const pen = sheet(1, 1).getContext("2d");
  const spaced = (size) => {
    pen.font = `700 ${size}px Caudex`;
    pen.letterSpacing = size * 0.05 + "px";
    return pen.measureText(name.toUpperCase()).width;
  };
  const signWide = (size) => {
    pen.letterSpacing = "0px";
    pen.font = `${size}px Glyph`;
    return pen.measureText(sign).width;
  };
  const size = SHARP * (tall ? 0.235 : 0.135);
  const signSize = SHARP * (tall ? 0.36 : 0.27);
  const [word, glyphs] = [spaced(size), signWide(signSize)];
  const edge = SHARP * 0.085;
  if (tall) {
    const width = Math.max(word, glyphs) + edge * 2;
    return {
      width,
      height: SHARP * 0.74,
      size,
      signSize,
      sign: [(width - glyphs) / 2, SHARP * 0.38],
      word: [(width - word) / 2, SHARP * 0.625],
    };
  }
  const gap = SHARP * 0.07;
  const height = SHARP * 0.36;
  return {
    width: glyphs + gap + word + edge * 2,
    height,
    size,
    signSize,
    sign: [edge, height * 0.77],
    word: [edge + glyphs + gap, height * 0.635],
  };
}

function drawSign(sign, name, tall) {
  const lay = layOut(sign, name, tall);
  const stone = sheet(lay.width, lay.height);
  const { width, height } = stone;
  const on = stone.getContext("2d");
  on.fillStyle = "#e3c48c";
  on.fillRect(0, 0, width, height);
  if (stonePicture) {
    on.globalAlpha = 0.8;
    on.drawImage(stonePicture, 40, 60, width * 0.7, height * 0.7, 0, 0, width, height);
    on.globalAlpha = 1;
  }
  const light = on.createLinearGradient(0, 0, 0, height);
  light.addColorStop(0, "#fff2cf70");
  light.addColorStop(0.5, "#fff2cf30");
  light.addColorStop(1, "#6b3a1540");
  on.fillStyle = light;
  on.fillRect(0, 0, width, height);
  const inside = SHARP * 0.028;
  carve(on, PAINT.line, 2, (cut) => {
    cut.lineWidth = SHARP * 0.013;
    cut.strokeStyle = PAINT.line;
    cut.strokeRect(inside, inside, width - inside * 2, height - inside * 2);
  });
  const glyphs = (cut, font) => {
    cut.font = `${lay.signSize}px ${font}`;
    cut.fillText(sign, ...lay.sign);
  };
  const words = (cut) => {
    cut.font = `700 ${lay.size}px Caudex`;
    cut.letterSpacing = lay.size * 0.05 + "px";
    cut.fillText(name.toUpperCase(), ...lay.word);
  };
  carve(on, PAINT.sign, 5, (cut) => glyphs(cut, "GlyphSolid"));
  on.fillStyle = PAINT.dark;
  glyphs(on, "Glyph");
  carve(on, PAINT.word, 3, words);

  // The same letters in gold, for when it's lit.
  const gold = sheet(width, height);
  const lit = gold.getContext("2d");
  lit.fillStyle = "#4a1f0bd8";
  lit.fillRect(0, 0, width, height);
  lit.strokeStyle = lit.fillStyle = PAINT.gold;
  lit.lineWidth = SHARP * 0.013;
  lit.strokeRect(inside, inside, width - inside * 2, height - inside * 2);
  lit.shadowColor = "#ffb43c";
  lit.shadowBlur = SHARP * 0.05;
  glyphs(lit, "GlyphSolid");
  words(lit);
  lit.shadowBlur = 0;
  lit.fillStyle = PAINT.dark;
  glyphs(lit, "Glyph");
  return { stone, gold, wide: width / SHARP, high: height / SHARP };
}

function textureOf(canvas) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  renderer.initTexture(texture); // now, so that the flight doesn't stutter
  return texture;
}

function clear({ group }) {
  stage.remove(group);
  group.traverse(({ geometry, material }) => {
    geometry?.dispose();
    material?.map?.dispose();
    material?.dispose();
  });
}

// `names` has a sign and a name for each place. `tall` is for a screen that is higher than it is wide.
export function putUpSigns(names, tall) {
  signs.forEach(clear);
  signs.clear();
  const drawn = Object.entries(names).map(([place, { sign, name }]) => ({
    place,
    spot: (tall && SIGN_SPOTS[place].tall) || SIGN_SPOTS[place],
    ...drawSign(sign, name, tall),
  }));
  // Those that stand in a row are made to fit beside each other, and stay as high as each other.
  const row = drawn.filter(({ spot }) => spot.widest);
  const fits = Math.min(1, ...row.map(({ spot, wide }) => spot.widest / wide));
  for (const { place, spot, stone, gold, ...size } of drawn) {
    const [wide, high] = [size.wide, size.high].map((long) => long * (spot.widest ? fits : 1));
    const { x, y, z } = spot;
    const group = new Group();
    const block = new Mesh(
      new BoxGeometry(wide, high, THICK),
      new MeshBasicMaterial({ color: "#a97c47", fog: false, toneMapped: false }),
    );
    const top = new Mesh(new BoxGeometry(wide + 0.05, 0.03, THICK + 0.035), plain({ color: "#f2d9a4" }));
    const face = new Mesh(new PlaneGeometry(wide, high), plain({ map: textureOf(stone) }));
    const glow = new Mesh(
      new PlaneGeometry(wide, high),
      plain({ map: textureOf(gold), transparent: true, opacity: 0, depthWrite: false }),
    );
    block.position.set(0, high / 2, -THICK / 2);
    top.position.set(0, high + 0.012, -THICK / 2 + 0.01);
    face.position.set(0, high / 2, 0.003);
    glow.position.set(0, high / 2, 0.006);
    group.add(block, top, face, glow);
    group.rotation.order = "YXZ";
    group.rotation.set(-LEAN, -Math.PI / 2, 0);
    group.position.set(-PALACE_SPOT.x + x, FLOOR + y, PALACE_SPOT.z + z);
    stage.add(group);
    signs.set(place, { group, glow, lit: false });
  }
  raiseSigns(up);
}

// 0 while they lie on the wall and nobody sees them, and 1 when they are up.
function raiseSigns(amount) {
  up = amount;
  for (const { group } of signs.values()) {
    group.visible = amount > 0.01;
    group.rotation.x = lerp(-Math.PI / 2 + 0.04, -LEAN, amount);
    group.scale.setScalar(lerp(0.6, 1, amount));
  }
}

export function lightSign(place, lit) {
  const sign = signs.get(place);
  if (sign) {
    sign.lit = lit;
  }
}
export const lightNoSign = () => signs.forEach((sign) => (sign.lit = false));

export function moveSigns(amount, passed) {
  if (amount !== up) {
    raiseSigns(amount);
  }
  for (const sign of signs.values()) {
    const { material } = sign.glow;
    material.opacity = clamp(material.opacity + ((sign.lit ? 1 : -1) * passed) / LIGHTS_UP, 0, 1);
    sign.glow.visible = material.opacity > 0;
  }
}
