// Ink on papyrus: signs as brush strokes, our own letters, and lines ruled by hand.
export const BLACK = [30, 20, 14];
export const RED = [158, 42, 22];
export const BLUE = [22, 78, 112]; // the work of guilds
// The strokes of every sign, from public/scribe/strokes.json, which ideas/orders-on-papyrus/making/strokes.py made.
let SIGNS = {};
export const setSigns = (strokes) => (SIGNS = strokes);
// Each string is a stack of signs, read downwards, and the stacks stand side by side. Nobody who reads Egyptian has checked them.
export const JOB_SIGNS = {
  barracks: ["𓀎", "𓏥"],
  border: ["𓏏𓄿", "𓈙", "𓈇"],
  smithy: ["𓐍𓂝", "𓅱", "𓌙"],
  temple: ["𓀨", "𓊹", "𓉗"],
  building: ["𓀨", "𓉐", "𓏥"],
  quarry: ["𓇋", "𓈖𓂋", "𓊌"],
  old: ["𓉗", "𓊌", "𓏥"],
  wood: ["𓈙𓈖", "𓆓𓏏", "𓆭"],
  statues: ["𓏏𓏏", "𓅱", "𓀾"],
  works: ["𓊨", "𓊅", "𓊖"],
  canals: ["𓌸", "𓂋𓈘"],
  newFields: ["𓌸", "𓇏𓏏", "𓈇"],
  vines: ["𓇋", "𓂋𓊪", "𓏊"],
  scrolls: ["𓅓", "𓆓𓏏", "𓏛"],
  looms: ["𓏠𓈖", "𓐍𓏏", "𓋳"],
  shipyard: ["𓊞", "𓆭"],
  mine: ["𓋞", "𓈒", "𓏥"],
  copper: ["𓈔𓏏", "𓏥"],
  refine: ["𓋞", "𓏭", "𓀀"],
  crafts: ["𓈔", "𓏌", "𓏊"],
};
// The same in a word, for under an empty place in a city's row.
export const JOB_WORDS = {
  barracks: "Training",
  border: "Border",
  smithy: "Weapons",
  site: "Building",
  quarry: "Stone",
  old: "Old temple",
  wood: "Wood",
  statues: "Statues",
  works: "Building",
  canals: "Canals",
  newFields: "New fields",
  vines: "Vines",
  scrolls: "Papyrus",
  looms: "Linen",
  shipyard: "Boat",
  mine: "Gold",
  copper: "Copper",
  refine: "Refining",
  crafts: "Copper",
  march: "Marching",
};
// The cities as they lie along the river, from the sea to the south.
export const NAMES_OF_CITIES = ["sai", "bub", "mem", "her", "hrm", "abd", "wst", "edf", "ele"];
// Every scroll is dated at the top, as real ones were: the year of the reign and the season. A year is a stroke, and ten are a hobble.
const tens = (year) => [
  ...Array.from({ length: Math.floor(year / 10) }, () => "𓎆"),
  ...Array.from({ length: year % 10 }, () => "𓏺"),
];
const SEASONS = [
  ["Flood", ["𓆷", "𓏏𓇳"]],
  ["Planting", ["𓉐𓂋", "𓏏𓇳"]],
  ["Harvest", ["𓈙𓈗", "𓇳"]],
];
export const dateOf = (year, season) => ({
  text: `${SEASONS[season][0]}, year ${year}`,
  signs: ["𓆳", "𓏏𓊗", ...tens(year), ...SEASONS[season][1]],
});
export const COIL = "𓍢"; // a coil of rope is a hundred

export function dice(seed) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Lays a row of stacks inside a box and gives back pen strokes: lists of [x, y, thickness].
export function layRow(stacks, [left, top, width, height], roll) {
  const GAP = 0.09 * height;
  const natural = 0.8 * (height / 215); // a tall sign fills the row
  const laid = stacks.map((stack) => {
    const signs = [...stack].map((sign) => SIGNS[sign]).filter(Boolean);
    const between = GAP * 0.8 * (signs.length - 1);
    const tall = signs.reduce((sum, sign) => sum + sign.h, 0);
    const size = Math.min(natural * 1.25, (height - between) / tall);
    return {
      signs,
      size,
      wide: Math.max(...signs.map((sign) => sign.w * size)),
      tall: tall * size + between,
    };
  });
  const wide = laid.reduce((sum, { wide }) => sum + wide, 0) + GAP * (laid.length - 1);
  const fit = Math.min(1, width / wide);
  let x = left + (width - wide * fit) / 2;
  const strokes = [];
  for (const { signs, size, wide, tall } of laid) {
    let y = top + (height - tall * fit) / 2;
    for (const sign of signs) {
      const s = size * fit;
      const dx = x + (wide * fit - sign.w * s) / 2 + (roll() - 0.5) * 1.6;
      const dy = y + (roll() - 0.5) * 1.6;
      const lean = (roll() - 0.5) * 0.07;
      const [a, b] = [roll() * 6, roll() * 6];
      for (const flat of sign.s) {
        const stroke = [];
        for (let i = 0; i < flat.length; i += 3) {
          const [px, py] = [flat[i] * s, flat[i + 1] * s];
          // no hand draws a line quite straight
          stroke.push([
            dx + px - py * lean + Math.sin(py / 7 + a) * 0.45,
            dy + py + px * lean + Math.sin(px / 8 + b) * 0.45,
            flat[i + 2] * s,
          ]);
        }
        strokes.push(stroke);
      }
      y += sign.h * s + GAP * 0.8 * fit;
    }
    x += (wide + GAP) * fit;
  }
  return strokes;
}

// One short piece of a stroke. The brush is flat, so a line is thick one way and thin the other, and it runs dry.
export function dab(ctx, from, to, thick, colour, wet) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wide = Math.max(thick * (0.62 + 0.62 * Math.abs(Math.sin(angle + 0.6))), to[2] * 1.5);
  const pale = (1 - wet) * 46;
  ctx.strokeStyle = `rgb(${colour.map((c) => Math.round(c + pale)).join()})`;
  ctx.lineWidth = wide;
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(to[0] + 0.01, to[1]);
  ctx.stroke();
}
export const wetness = (count) => 1 - ((count % 9) / 9) * 0.85; // a dip lasts nine strokes

export function inkNow(ctx, strokes, thick, colour) {
  strokes.forEach((stroke, count) => {
    for (let i = 1; i < Math.max(2, stroke.length); i++) {
      dab(ctx, stroke[i - 1], stroke[i] || stroke[0], thick, colour, wetness(count));
    }
  });
}

// Writes our own letters. Text that is too wide for its room gets smaller.
export function words(ctx, text, x, y, size, colour, { align = "left", room = Infinity } = {}) {
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = `rgb(${colour.join()})`;
  const wide = widthOf(text, size);
  ctx.font = `${Math.min(size, (size * room) / wide)}px Hand, Coil, Glyph`;
  ctx.fillText(text, x, y);
  if (text.includes(COIL)) {
    ctx.fillText(text, x + 0.4, y); // the coil is a thin sign
  }
}
export function wrap(text, size, room) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const longer = (lines.at(-1) + " " + word).trim();
    if (lines.at(-1) && widthOf(longer, size) > room) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = longer;
    }
  }
  return lines;
}
const measure = document.createElement("canvas").getContext("2d");
export function widthOf(text, size) {
  measure.font = `${size}px Hand, Coil, Glyph`;
  return measure.measureText(text).width;
}

// A line ruled by hand along a stick.
export function ruler(ctx, roll) {
  return (x1, y1, x2, y2, thick, colour) => {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 22);
    let last = [x1, y1, 0];
    for (let i = 1; i <= steps; i++) {
      const off = (roll() - 0.5) * 0.9;
      const next = [
        x1 + ((x2 - x1) * i) / steps + (x1 === x2 ? off : 0),
        y1 + ((y2 - y1) * i) / steps + (y1 === y2 ? off : 0),
        0,
      ];
      ctx.strokeStyle = `rgb(${colour.join()})`;
      ctx.lineWidth = thick * (0.85 + roll() * 0.3);
      ctx.beginPath();
      ctx.moveTo(last[0], last[1]);
      ctx.lineTo(next[0], next[1]);
      ctx.stroke();
      last = next;
    }
  };
}
