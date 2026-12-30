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
const SLICES = 7;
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

// The stone, with the English cut into it, and the same letters in gold for when it's lit.
function drawStone(name, tall) {
  const size = SHARP * (tall ? 0.225 : 0.155);
  const edge = SHARP * 0.075;
  const write = (cut) => {
    cut.font = `700 ${size}px Caudex`;
    cut.letterSpacing = size * 0.05 + "px";
  };
  const pen = sheet(1, 1).getContext("2d");
  write(pen);
  const words = name.toUpperCase();
  const stone = sheet(pen.measureText(words).width + edge * 2, size * 0.72 + edge * 2);
  const { width, height } = stone;
  const letters = (cut) => {
    write(cut);
    cut.fillText(words, edge, height - edge);
  };
  const inside = SHARP * 0.026;
  const frame = (cut) => {
    cut.lineWidth = SHARP * 0.012;
    cut.strokeRect(inside, inside, width - inside * 2, height - inside * 2);
  };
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
  carve(on, PAINT.line, 2, (cut) => {
    cut.strokeStyle = PAINT.line;
    frame(cut);
  });
  carve(on, PAINT.word, 3, letters);

  const gold = sheet(width, height);
  const lit = gold.getContext("2d");
  lit.fillStyle = "#4a1f0bd8";
  lit.fillRect(0, 0, width, height);
  lit.strokeStyle = lit.fillStyle = PAINT.gold;
  frame(lit);
  lit.shadowColor = "#ffb43c";
  lit.shadowBlur = SHARP * 0.05;
  letters(lit);
  return { stone, gold };
}

// The hieroglyphs, cut out of one piece of stone that stands on top. Each rests on its own foot, because in the font some of them
// hang lower than others. `behind` is the bare stone, for the thickness.
function drawFigures(sign, tall) {
  const size = SHARP * (tall ? 0.4 : 0.31);
  const rim = SHARP * 0.017;
  const gap = SHARP * 0.035;
  const pen = sheet(1, 1).getContext("2d");
  pen.font = `${size}px GlyphSolid`;
  let across = rim;
  const figures = [...sign].map((letter) => {
    const {
      actualBoundingBoxLeft,
      actualBoundingBoxRight,
      actualBoundingBoxAscent,
      actualBoundingBoxDescent,
    } = pen.measureText(letter);
    const figure = {
      letter,
      x: across + actualBoundingBoxLeft,
      under: actualBoundingBoxDescent,
      high: actualBoundingBoxAscent + actualBoundingBoxDescent,
    };
    across += actualBoundingBoxLeft + actualBoundingBoxRight + gap;
    return figure;
  });
  const width = across - gap + rim;
  const height = Math.max(...figures.map(({ high }) => high)) + rim;
  const draw = (colours) => {
    const canvas = sheet(width, height);
    const on = canvas.getContext("2d");
    on.lineJoin = "round";
    on.lineWidth = rim * 2;
    const each = (font, how) => {
      on.font = `${size}px ${font}`;
      figures.forEach(({ letter, x, under }) => on[how](letter, x, height - under));
    };
    on.strokeStyle = on.fillStyle = colours.rim;
    each("GlyphSolid", "strokeText");
    each("GlyphSolid", "fillText");
    if (colours.paint) {
      carve(on, colours.paint, 3, (cut) => {
        cut.font = `${size}px GlyphSolid`;
        figures.forEach(({ letter, x, under }) => cut.fillText(letter, x, height - under));
      });
      on.fillStyle = colours.lines;
      each("Glyph", "fillText");
    }
    return canvas;
  };
  return {
    front: draw({ rim: "#f4dcaa", paint: PAINT.sign, lines: PAINT.dark }),
    gold: draw({ rim: "#7a3c12", paint: PAINT.gold, lines: "#7a3c12" }),
    behind: draw({ rim: "#8f6233" }),
  };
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

const flat = (canvas, options) => {
  const [wide, high] = [canvas.width / SHARP, canvas.height / SHARP];
  const mesh = new Mesh(new PlaneGeometry(wide, high), plain({ map: textureOf(canvas), ...options }));
  mesh.position.y = high / 2;
  return mesh;
};
const LIT = { transparent: true, opacity: 0, depthWrite: false };

// A stone with a name on it, leaning back, and the figures on top. Its foot is where its place in the world is.
function build(sign, name, tall) {
  const { stone, gold } = drawStone(name, tall);
  const figures = drawFigures(sign, tall);
  const [wide, high] = [stone.width / SHARP, stone.height / SHARP];
  const group = new Group();
  const block = new Mesh(new BoxGeometry(wide, high, THICK), plain({ color: "#a97c47" }));
  block.position.set(0, high / 2, -THICK / 2);
  const face = flat(stone);
  face.position.z = 0.003;
  const glow = [flat(gold, LIT), flat(figures.gold, LIT)];
  glow[0].position.z = 0.006;
  // Thin slices behind each other make the figures thick.
  const slices = Array.from({ length: SLICES }, (_, i) => {
    const slice = flat(i ? figures.behind : figures.front, { alphaTest: 0.5 });
    slice.position.z = -0.008 - (i * (THICK - 0.02)) / (SLICES - 1);
    return slice;
  });
  glow[1].position.z = -0.005;
  [...slices, glow[1]].forEach(({ position }) => (position.y += high - 0.004));
  group.add(block, face, ...slices, ...glow);
  return { group, glow, wide };
}

// `names` has a sign and a name for each place. `tall` is for a screen that is higher than it is wide, where the rooms are small.
export function putUpSigns(names, tall) {
  signs.forEach(clear);
  signs.clear();
  const built = Object.entries(names).map(([place, { sign, name }]) => ({
    place,
    spot: (tall && SIGN_SPOTS[place].tall) || SIGN_SPOTS[place],
    ...build(sign, name, tall),
  }));
  // Those that stand in a row are made to fit beside each other, and stay as high as each other.
  const row = built.filter(({ spot }) => spot.widest);
  const fits = Math.min(1, ...row.map(({ spot, wide }) => spot.widest / wide));
  for (const { place, spot, group, glow } of built) {
    group.rotation.order = "YXZ";
    group.rotation.set(-LEAN, -Math.PI / 2, 0);
    group.position.set(-PALACE_SPOT.x + spot.x, FLOOR + spot.y, PALACE_SPOT.z + spot.z);
    stage.add(group);
    signs.set(place, { group, glow, size: spot.widest ? fits : 1, bright: 0, lit: false });
  }
  raiseSigns(up);
}

// 0 while they lie on the wall and nobody sees them, and 1 when they are up.
function raiseSigns(amount) {
  up = amount;
  for (const { group, size } of signs.values()) {
    group.visible = amount > 0.01;
    group.rotation.x = lerp(-Math.PI / 2 + 0.04, -LEAN, amount);
    group.scale.setScalar(size * lerp(0.6, 1, amount));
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
    sign.bright = clamp(sign.bright + ((sign.lit ? 1 : -1) * passed) / LIGHTS_UP, 0, 1);
    sign.glow.forEach((glow) => {
      glow.material.opacity = sign.bright;
      glow.visible = sign.bright > 0;
    });
  }
}
