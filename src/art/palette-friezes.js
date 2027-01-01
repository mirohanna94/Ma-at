// What the royal painter paints in each palette: a pattern that is taken from the same place as its colours. A frieze is a strip of it,
// which goes on for as long as the wall does. The palettes and where they come from are in src/regalia/store.js.
import { TAU } from "../lib/maths.js";
import { COLOURS } from "../regalia/store.js";

const LINE = "#2b1a10";

const disc = (pen, x, y, size, ink) => {
  pen.fillStyle = ink;
  pen.beginPath();
  pen.arc(x, y, size, 0, TAU);
  pen.fill();
};
const area = (pen, ink, x, y, wide, high) => {
  pen.fillStyle = ink;
  pen.fillRect(x, y, wide, high);
};

function goose(pen, x, y, size, [back, breast, legs], looksBack) {
  pen.save();
  pen.translate(x, y);
  pen.scale(looksBack ? -size : size, size);
  pen.strokeStyle = legs;
  pen.lineWidth = 0.035;
  for (const at of [-0.05, 0.1]) {
    pen.beginPath();
    pen.moveTo(at, 0.2);
    pen.lineTo(at + 0.02, 0.44);
    pen.lineTo(at + 0.12, 0.44);
    pen.stroke();
  }
  pen.fillStyle = back;
  pen.beginPath();
  pen.moveTo(-0.55, 0.02);
  pen.quadraticCurveTo(-0.1, -0.28, 0.26, -0.06);
  pen.quadraticCurveTo(0.34, 0.26, 0, 0.26);
  pen.quadraticCurveTo(-0.32, 0.24, -0.55, 0.02);
  pen.fill();
  pen.fillStyle = breast;
  pen.beginPath();
  pen.ellipse(0.2, 0.08, 0.13, 0.16, 0, 0, TAU);
  pen.fill();
  pen.strokeStyle = breast;
  pen.lineCap = "round";
  pen.lineWidth = 0.12;
  pen.beginPath();
  pen.moveTo(0.22, 0);
  pen.quadraticCurveTo(0.4, -0.12, 0.33, -0.36);
  pen.stroke();
  disc(pen, 0.36, -0.38, 0.085, back);
  pen.fillStyle = legs;
  pen.beginPath();
  pen.moveTo(0.42, -0.43);
  pen.lineTo(0.56, -0.34);
  pen.lineTo(0.42, -0.33);
  pen.fill();
  pen.restore();
}

// Each fills a square of `size` at (x, y), which fits on to the next one like it.
const PATTERNS = {
  geese(pen, x, y, size, { light, stone, others: [brown, ochre, green] }) {
    area(pen, light, x, y, size, size);
    area(pen, green, x, y + size * 0.87, size, size * 0.13);
    pen.strokeStyle = green;
    pen.lineWidth = size * 0.022;
    for (const [at, lean] of [
      [0.05, -0.05],
      [0.1, 0.03],
      [0.9, -0.03],
      [0.95, 0.05],
    ]) {
      pen.beginPath();
      pen.moveTo(x + at * size, y + size * 0.9);
      pen.quadraticCurveTo(x + at * size, y + size * 0.5, x + (at + lean) * size, y + size * 0.18);
      pen.stroke();
    }
    goose(pen, x + size * 0.5, y + size * 0.5, size * 0.76, [stone, brown, ochre]);
  },
  // Drops of stone set between threads of gold, as in a broad collar.
  jewels(pen, x, y, size, { light, others }) {
    area(pen, light, x, y, size, size);
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 3; i++) {
        area(
          pen,
          others[(i + row) % 3],
          x + (i + 0.1) * (size / 3),
          y + (row * 0.5 + 0.04) * size,
          size * 0.267,
          size * 0.24,
        );
        pen.beginPath();
        pen.ellipse(
          x + (i + 0.5) * (size / 3),
          y + (row * 0.5 + 0.28) * size,
          size * 0.1,
          size * 0.17,
          0,
          0,
          Math.PI,
        );
        pen.fill();
      }
    }
  },
  // Running spirals with a rosette in each eye, from the ceiling outside the bedroom of Amenhotep III.
  palace(pen, x, y, size, { light, stone, cloth, others: [red, tan] }) {
    area(pen, cloth, x, y, size, size);
    area(pen, red, x, y, size, size / 2);
    pen.strokeStyle = tan;
    pen.lineWidth = size * 0.075;
    const [middle, eye] = [y + size / 2, size * 0.33];
    for (const at of [x - size, x, x + size]) {
      pen.beginPath();
      pen.moveTo(at + size * 0.5, middle - eye);
      pen.bezierCurveTo(
        at + size * 0.95,
        middle - eye,
        at + size * 1.05,
        middle + eye,
        at + size * 1.5,
        middle + eye,
      );
      pen.stroke();
    }
    pen.beginPath();
    pen.arc(x + size / 2, middle, eye, 0, TAU);
    pen.stroke();
    disc(pen, x + size / 2, middle, size * 0.27, light);
    pen.strokeStyle = stone;
    pen.lineWidth = size * 0.014;
    for (let i = 0; i < 12; i++) {
      pen.beginPath();
      pen.moveTo(x + size / 2, middle);
      pen.lineTo(
        x + size / 2 + Math.cos((i / 12) * TAU) * size * 0.26,
        middle + Math.sin((i / 12) * TAU) * size * 0.26,
      );
      pen.stroke();
    }
    disc(pen, x + size / 2, middle, size * 0.13, cloth);
  },
  // The night sky of a queen's tomb, over a row of bundled reeds.
  tomb(pen, x, y, size, { light, others: [red, blue, green, yellow] }) {
    area(pen, blue, x, y, size, size * 0.46);
    pen.strokeStyle = yellow;
    pen.lineCap = "round";
    pen.lineWidth = size * 0.035;
    for (const [at, up] of [
      [0.25, 0.15],
      [0.75, 0.31],
    ]) {
      for (let ray = 0; ray < 5; ray++) {
        const turn = (ray / 5) * TAU - TAU / 4;
        pen.beginPath();
        pen.moveTo(x + at * size, y + up * size);
        pen.lineTo(x + (at + Math.cos(turn) * 0.1) * size, y + (up + Math.sin(turn) * 0.1) * size);
        pen.stroke();
      }
    }
    area(pen, light, x, y + size * 0.46, size, size * 0.54);
    for (let i = 0; i < 3; i++) {
      const at = x + ((i + 0.5) / 3) * size;
      const ink = [red, green, blue][i];
      pen.fillStyle = ink;
      pen.beginPath();
      pen.moveTo(at - size * 0.1, y + size);
      pen.quadraticCurveTo(at - size * 0.13, y + size * 0.78, at, y + size * 0.7);
      pen.quadraticCurveTo(at + size * 0.13, y + size * 0.78, at + size * 0.1, y + size);
      pen.fill();
      pen.beginPath();
      pen.moveTo(at, y + size * 0.72);
      pen.lineTo(at - size * 0.09, y + size * 0.52);
      pen.lineTo(at + size * 0.09, y + size * 0.52);
      pen.fill();
      disc(pen, at, y + size * 0.71, size * 0.045, yellow);
    }
  },
  // Lotus flowers and suns on the yellow of a coffin, with every gap filled.
  coffins(pen, x, y, size, { cloth, others: [red, green, blue] }) {
    area(pen, cloth, x, y, size, size);
    for (const [at, ink] of [
      [0.25, green],
      [0.75, blue],
    ]) {
      for (const lean of [-0.17, 0, 0.17]) {
        pen.fillStyle = lean ? ink : red;
        pen.beginPath();
        pen.moveTo(x + at * size, y + size * 0.92);
        pen.quadraticCurveTo(
          x + (at + lean - 0.09) * size,
          y + size * 0.6,
          x + (at + lean * 1.25) * size,
          y + size * 0.3,
        );
        pen.quadraticCurveTo(x + (at + lean + 0.09) * size, y + size * 0.6, x + at * size, y + size * 0.92);
        pen.fill();
      }
    }
    for (const at of [0, 0.5, 1]) {
      pen.save();
      pen.beginPath();
      pen.rect(x, y, size, size);
      pen.clip();
      disc(pen, x + at * size, y + size * 0.2, size * 0.1, red);
      pen.restore();
      area(
        pen,
        at === 0.5 ? blue : green,
        x + Math.min(0.98, at) * size - size * 0.012,
        y + size * 0.4,
        size * 0.03,
        size * 0.5,
      );
    }
  },
  // Little tiles of glaze, no two of them the same blue, in rows between white bands.
  tiles(pen, x, y, size, { light, stone, cloth, others: [deep, pale, green] }) {
    area(pen, stone, x, y, size, size);
    const inks = [cloth, pale, green, cloth, deep, green, pale, cloth, green, deep, cloth, pale, green];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 8; i++) {
        pen.fillStyle = inks[(i * 5 + row * 3) % inks.length];
        pen.beginPath();
        pen.roundRect(
          x + (i + 0.06) * (size / 8),
          y + (row / 3 + 0.05) * size,
          size * 0.11,
          size * 0.26,
          size * 0.03,
        );
        pen.fill();
      }
      area(pen, light, x, y + (row / 3) * size - size * 0.015, size, size * 0.045);
    }
  },
  // A boat with its cabins and all of its oars, over the water, as on the oldest pots.
  boats(pen, x, y, size, { light, others: [red, , brown] }) {
    area(pen, light, x, y, size, size);
    pen.strokeStyle = red;
    pen.lineWidth = size * 0.016;
    for (let i = 0; i < 20; i++) {
      const at = 0.2 + i * 0.0315;
      const low = 0.62 + 0.1 * Math.sin(((at - 0.1) / 0.8) * Math.PI);
      pen.beginPath();
      pen.moveTo(x + at * size, y + (low - 0.06) * size);
      pen.lineTo(x + (at - 0.03) * size, y + (low + 0.1) * size);
      pen.stroke();
    }
    pen.fillStyle = red;
    pen.beginPath();
    pen.moveTo(x + size * 0.07, y + size * 0.4);
    pen.quadraticCurveTo(x + size * 0.5, y + size * 0.72, x + size * 0.93, y + size * 0.4);
    pen.quadraticCurveTo(x + size * 0.5, y + size * 0.96, x + size * 0.07, y + size * 0.4);
    pen.fill();
    for (const at of [0.34, 0.54]) {
      area(pen, red, x + at * size, y + size * 0.32, size * 0.13, size * 0.27);
      area(pen, light, x + (at + 0.03) * size, y + size * 0.37, size * 0.07, size * 0.1);
    }
    area(pen, brown, x + size * 0.49, y + size * 0.08, size * 0.018, size * 0.45);
    pen.fillStyle = brown;
    pen.beginPath();
    pen.moveTo(x + size * 0.508, y + size * 0.08);
    pen.lineTo(x + size * 0.68, y + size * 0.15);
    pen.lineTo(x + size * 0.508, y + size * 0.22);
    pen.fill();
    pen.strokeStyle = brown;
    for (const low of [0.91, 0.96]) {
      pen.beginPath();
      for (let i = 0; i <= 24; i++) {
        pen.lineTo(x + (i / 24) * size, y + (low + 0.014 * Math.sin((i / 24) * TAU * 4)) * size);
      }
      pen.stroke();
    }
  },
  // Open lotus flowers and daisies, as they were made of glaze at Amarna.
  garden(pen, x, y, size, { light, stone, cloth, others: [lilac, yellow, red] }) {
    area(pen, stone, x, y, size, size);
    const petal = (lean, long, wide, ink) => {
      pen.save();
      pen.translate(x + size / 2, y + size * 0.9);
      pen.rotate(lean);
      pen.fillStyle = ink;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.quadraticCurveTo(-wide * size, -long * size * 0.6, 0, -long * size);
      pen.quadraticCurveTo(wide * size, -long * size * 0.6, 0, 0);
      pen.fill();
      pen.restore();
    };
    for (const lean of [-0.52, -0.18, 0.18, 0.52]) {
      petal(lean, 0.82, 0.15, lilac);
      petal(lean, 0.68, 0.13, light);
    }
    for (const lean of [-0.74, 0, 0.74]) {
      petal(lean, 0.78, 0.13, cloth);
    }
    disc(pen, x + size / 2, y + size * 0.9, size * 0.09, yellow);
    for (const at of [0.03, 0.97]) {
      for (let i = 0; i < 8; i++) {
        const turn = (i / 8) * TAU;
        disc(
          pen,
          x + (at + Math.cos(turn) * 0.075) * size,
          y + (0.62 + Math.sin(turn) * 0.075) * size,
          size * 0.036,
          light,
        );
      }
      disc(pen, x + at * size, y + size * 0.62, size * 0.05, yellow);
      disc(pen, x + at * size, y + size * 0.22, size * 0.045, red);
    }
  },
  // The feathers of a wing, row over row.
  feathers(pen, x, y, size, { light, stone, others: [red, green, gold] }) {
    area(pen, stone, x, y, size, size);
    for (let row = 3; row >= 0; row--) {
      const ink = [red, green, red, green][row];
      for (let i = -1; i < 5; i++) {
        const left = x + (i + (row % 2) / 2) * (size / 4);
        const top = y + (row * 0.24 - 0.14) * size;
        for (const [grown, paint] of [
          [0, row % 2 ? gold : light],
          [0.016, stone],
          [0.032, ink],
        ]) {
          pen.fillStyle = paint;
          pen.beginPath();
          pen.moveTo(left + grown * size, top);
          pen.lineTo(left + grown * size, top + size * 0.24);
          pen.quadraticCurveTo(
            left + size / 8,
            top + size * (0.5 - grown * 1.6),
            left + size / 4 - grown * size,
            top + size * 0.24,
          );
          pen.lineTo(left + size / 4 - grown * size, top);
          pen.fill();
        }
        area(pen, light, left + size / 8 - size * 0.006, top, size * 0.012, size * 0.3);
      }
    }
  },
  // Zigzags with flowers between them, as if they were woven into the cloth of a tent.
  tent(pen, x, y, size, { light, stone, cloth, others: [grey, orange, slate] }) {
    area(pen, orange, x, y, size, size);
    const zigzag = (high, ink, thick) => {
      pen.strokeStyle = ink;
      pen.lineWidth = thick * size;
      pen.lineJoin = "miter";
      pen.beginPath();
      for (let i = -1; i <= 5; i++) {
        pen.lineTo(x + (i / 4) * size, y + (high + (i % 2 ? 0.1 : -0.1)) * size);
      }
      pen.stroke();
    };
    zigzag(0.28, slate, 0.27);
    zigzag(0.28, light, 0.13);
    zigzag(0.28, cloth, 0.1);
    zigzag(0.8, grey, 0.27);
    zigzag(0.8, light, 0.13);
    zigzag(0.8, cloth, 0.1);
    for (const at of [0, 0.5, 1]) {
      for (let i = 0; i < 4; i++) {
        pen.save();
        pen.translate(x + at * size, y + size * 0.54);
        pen.rotate((i / 4) * TAU);
        pen.fillStyle = i % 2 ? cloth : stone;
        pen.beginPath();
        pen.ellipse(0, -size * 0.05, size * 0.016, size * 0.05, 0, 0, TAU);
        pen.fill();
        pen.restore();
      }
    }
  },
};

/** A strip of the palette's own pattern, `many` times over, between two rows of blocks in all of its colours. */
function paintFrieze(pen, name, palette, x, y, wide, high, many) {
  const edge = high * 0.13;
  const size = wide / many;
  const inside = high - edge * 2;
  for (let i = 0; i < many; i++) {
    pen.save();
    pen.translate(x + i * size, y + edge);
    pen.scale(1, inside / size);
    pen.beginPath();
    pen.rect(-0.5, 0, size + 1, size);
    pen.clip();
    PATTERNS[name](pen, 0, 0, size, palette);
    pen.restore();
  }
  const inks = [palette.stone, palette.others[0], palette.light, palette.others[1]];
  const blocks = many * inks.length;
  for (const top of [y, y + high - edge]) {
    for (let i = 0; i < blocks; i++) {
      area(pen, inks[i % inks.length], x + (i * wide) / blocks, top, wide / blocks + 0.5, edge);
      area(pen, LINE, x + (i * wide) / blocks, top, Math.max(1, wide / blocks / 14), edge);
    }
    area(pen, LINE, x, top === y ? top + edge - 1.5 : top, wide, 2);
  }
}

const sheet = (wide, high) => {
  const canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = high;
  return canvas;
};

// ---- What somebody from the kitchens makes of it ----

const LINEN = [214, 196, 158];
const parts = (ink) => [1, 3, 5].map((at) => parseInt(ink.slice(at, at + 2), 16));
/** The same colour out of the bottom of somebody else's pot, with chalk in it. */
const weak = (ink, much = 0.26) => {
  const [red, green, blue] = parts(ink);
  const grey = red * 0.3 + green * 0.55 + blue * 0.15;
  const mixed = [red, green, blue].map((part, i) => (part * 0.7 + grey * 0.3) * (1 - much) + LINEN[i] * much);
  return "#" + mixed.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("");
};
const weakened = ({ others, ...inks }) => ({
  ...Object.fromEntries(Object.entries(inks).map(([name, ink]) => [name, weak(ink)])),
  others: others.map((ink) => weak(ink, 0.18)),
});
// The same every time, so that a cloth doesn't change when the game is opened again.
const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Copies a picture as an unsteady hand would: the lines wander up and down, and the paint is thin in places. */
function unsteady(from, roll, much) {
  const { width: wide, height: high } = from;
  const to = sheet(wide, high);
  const pen = to.getContext("2d");
  const starts = [1, 2, 3].map(() => roll() * TAU);
  // Whole waves, so that a wall goes on where the last piece of it stopped.
  const wanders = (x) =>
    much *
    (Math.sin((x / wide) * TAU + starts[0]) +
      0.6 * Math.sin((x / wide) * TAU * 3 + starts[1]) +
      0.35 * Math.sin((x / wide) * TAU * 7 + starts[2]));
  pen.drawImage(from, 0, 0);
  for (let x = 0; x < wide; x++) {
    pen.drawImage(from, x, 0, 1, high, x, wanders(x), 1, high);
  }
  for (let i = 0; i < 46; i++) {
    pen.fillStyle = `rgba(${LINEN}, ${0.1 + roll() * 0.3})`;
    pen.beginPath();
    pen.ellipse(roll() * wide, roll() * high, 4 + roll() * wide * 0.09, 2 + roll() * 7, roll() * 3, 0, TAU);
    pen.fill();
  }
  return to;
}

function runs(pen, inks, roll, wide, from, long) {
  for (let i = 0; i < 9; i++) {
    const [x, thick] = [roll() * wide, 1.5 + roll() * 2.5];
    const end = from + long * (0.25 + roll() * 0.75);
    area(pen, inks[Math.floor(roll() * inks.length)], x, from, thick, end - from);
    disc(pen, x + thick / 2, end, thick * 0.9, inks[Math.floor(roll() * inks.length)]);
  }
}

function plainCloth(name, wide, high) {
  const palette = weakened(COLOURS[name]);
  const roll = dice(name.length * 7919 + name.charCodeAt(0));
  const drawn = sheet(wide, high);
  const pen = drawn.getContext("2d");
  area(pen, `rgb(${LINEN})`, 0, 0, wide, high);
  // Dyed in a cooking pot that was too small for it.
  for (let i = 0; i < 26; i++) {
    pen.globalAlpha = 0.36;
    pen.fillStyle = palette.cloth;
    pen.beginPath();
    pen.ellipse(roll() * wide, roll() * high, 40 + roll() * 60, 40 + roll() * 70, roll() * 3, 0, TAU);
    pen.fill();
  }
  pen.globalAlpha = 1;
  paintFrieze(pen, name, palette, 0, 22, wide, 128, 2);
  runs(pen, [palette.others[0], palette.stone], roll, wide, 148, 60);
  // He knows what the sign for a house looks like. The other one he left out.
  pen.save();
  pen.translate(wide / 2 + 6, 300);
  pen.rotate(0.11);
  pen.fillStyle = pen.strokeStyle = palette.sign;
  pen.lineWidth = 7;
  pen.textAlign = "center";
  pen.font = "104px Glyph";
  pen.strokeText("𓉐", 0, 0);
  pen.restore();
  const cloth = unsteady(drawn, roll, 5);
  const last = cloth.getContext("2d");
  // A patch, sewn on with big stitches.
  last.save();
  last.translate(wide * 0.24, 398);
  last.rotate(-0.09);
  area(last, weak(COLOURS[name].others[1], 0.55), -26, -24, 52, 48);
  last.strokeStyle = LINE;
  last.lineWidth = 2.5;
  last.setLineDash([6, 6]);
  last.strokeRect(-24, -22, 48, 44);
  last.restore();
  // The end isn't hemmed, and it isn't straight.
  last.fillStyle = "#000";
  last.globalCompositeOperation = "destination-out";
  for (let x = 0; x < wide; x += 5) {
    const short = 16 + (x / wide) * 26 + roll() * 20;
    last.fillRect(x, high - short, 5, short);
  }
  return cloth;
}

/** A long cloth with the palette's pattern, and the sign of the great house, which is what the word "pharaoh" means. */
export function paintedCloth(name, plain) {
  const [wide, high] = [192, 512];
  if (plain) {
    return plainCloth(name, wide, high);
  }
  const canvas = sheet(wide, high);
  const pen = canvas.getContext("2d");
  const palette = COLOURS[name];
  area(pen, palette.cloth, 0, 0, wide, high);
  area(pen, palette.others[0], 8, 0, 5, high);
  area(pen, palette.others[0], wide - 13, 0, 5, high);
  paintFrieze(pen, name, palette, 0, 0, wide, 118, 2);
  paintFrieze(pen, name, palette, 0, high - 176, wide, 118, 2);
  paintFrieze(pen, name, palette, 0, high - 58, wide, 58, 4);
  pen.fillStyle = pen.strokeStyle = palette.sign;
  pen.lineWidth = 3;
  pen.textAlign = "center";
  pen.font = "88px Glyph";
  for (const [sign, y] of [
    ["𓉐", 208],
    ["𓉻", 312],
  ]) {
    pen.fillText(sign, wide / 2, y);
    pen.strokeText(sign, wide / 2, y);
  }
  // Threads, so that it doesn't look like paper.
  for (let y = 0; y < high; y += 3) {
    area(pen, y % 2 ? "#ffffff0d" : "#0000000f", 0, y, wide, 1);
  }
  return canvas;
}

/** One piece of the pattern for a wall, where it goes on and on. */
export function paintedWall(name, plain) {
  const canvas = sheet(256, 256);
  paintFrieze(
    canvas.getContext("2d"),
    name,
    plain ? weakened(COLOURS[name]) : COLOURS[name],
    0,
    0,
    256,
    256,
    1,
  );
  return plain ? unsteady(canvas, dice(name.length * 104729), 9) : canvas;
}
