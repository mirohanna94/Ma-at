// What the royal painter paints in each palette: a pattern that is taken from the same place as its colours. A frieze is a strip of it,
// which goes on for as long as the wall does. The palettes and where they come from are in src/regalia/store.js.
import { TAU } from "../lib/maths.js";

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
};

/** A strip of the palette's own pattern, `many` times over, between two rows of blocks in all of its colours. */
export function paintFrieze(pen, name, palette, x, y, wide, high, many) {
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
