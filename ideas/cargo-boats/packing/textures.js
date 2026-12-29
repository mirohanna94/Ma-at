// Pictures of wood, stone, linen and basketwork, drawn once when the page opens.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

let seed = 7;
export const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const between = (low, high) => low + chance() * (high - low);

function picture(width, height, draw, { colour = true, across = 1, down = 1 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(across, down);
  texture.anisotropy = 8;
  if (colour) {
    texture.colorSpace = SRGBColorSpace;
  }
  return texture;
}

const grey = (light, alpha = 1) => `rgba(${light},${light},${light},${alpha})`;

function speckle(pen, width, height, count, colours, [small, large]) {
  for (let i = 0; i < count; i++) {
    pen.fillStyle = colours[Math.floor(chance() * colours.length)];
    const size = between(small, large);
    pen.fillRect(chance() * width, chance() * height, size, size);
  }
}
function blotches(pen, width, height, count, colours, [small, large]) {
  for (let i = 0; i < count; i++) {
    const [x, y, size] = [chance() * width, chance() * height, between(small, large)];
    for (const dx of [0, -width, width]) {
      for (const dy of [0, -height, height]) {
        const soft = pen.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, size);
        const colour = colours[i % colours.length];
        soft.addColorStop(0, colour);
        soft.addColorStop(1, colour.replace(/[\d.]+\)$/, "0)"));
        pen.fillStyle = soft;
        pen.fillRect(x + dx - size, y + dy - size, size * 2, size * 2);
      }
    }
  }
}

// Planks that run down the picture, short and joined like bricks, with wooden pegs at their ends.
function planks(pen, width, height, { rows, bump }) {
  const wide = width / rows;
  const tones = ["#b98352", "#a97243", "#c08c5a", "#9f6a3e", "#b27a49"];
  for (let row = 0; row < rows; row++) {
    const cut = Math.floor(chance() * height);
    for (const [from, to] of [
      [cut - height, cut],
      [cut, cut + height],
    ]) {
      const x = row * wide;
      pen.save();
      pen.beginPath();
      pen.rect(x, from, wide, to - from);
      pen.clip();
      pen.fillStyle = bump ? grey(170) : tones[Math.floor(chance() * tones.length)];
      pen.fillRect(x, from, wide, to - from);
      const lines = Math.round(wide / 2.2);
      for (let i = 0; i < lines; i++) {
        const at = x + chance() * wide;
        const sway = between(-2, 2);
        pen.strokeStyle = bump
          ? grey(between(60, 220), 0.35)
          : chance() < 0.7
            ? "rgba(84,44,18,.2)"
            : "rgba(240,196,140,.22)";
        pen.lineWidth = between(0.5, 1.8);
        pen.beginPath();
        pen.moveTo(at, from);
        pen.bezierCurveTo(at + sway, from + height / 3, at - sway, from + (2 * height) / 3, at, to);
        pen.stroke();
      }
      if (chance() < 0.5) {
        const [kx, ky] = [x + wide * between(0.3, 0.7), between(0, height)];
        for (let ring = 5; ring > 0; ring--) {
          pen.strokeStyle = bump ? grey(90, 0.5) : "rgba(74,36,14,.45)";
          pen.beginPath();
          pen.ellipse(kx, ky, ring * 1.2, ring * 2.6, 0, 0, 7);
          pen.stroke();
        }
      }
      pen.restore();
    }
    pen.fillStyle = bump ? grey(0) : "rgba(43,20,7,.85)";
    pen.fillRect(row * wide - 1.2, 0, 2.4, height);
    pen.fillRect(row * wide, cut - 1.2, wide, 2.4);
    if (!bump) {
      pen.fillStyle = "rgba(255,222,170,.2)";
      pen.fillRect(row * wide + 1.4, 0, 1.2, height);
    }
    for (const dy of [-9, 9]) {
      pen.fillStyle = bump ? grey(235) : "#6d3f1f";
      pen.beginPath();
      pen.arc(row * wide + wide * 0.3, cut + dy, 2.4, 0, 7);
      pen.arc(row * wide + wide * 0.72, cut + dy, 2.4, 0, 7);
      pen.fill();
    }
  }
}

export function makeTextures() {
  const both = (width, height, draw, options) => {
    const start = seed;
    const colour = picture(width, height, (...args) => draw(...args, false), options);
    seed = start; // the same marks again, so that light falls into them
    return {
      map: colour,
      bumpMap: picture(width, height, (...args) => draw(...args, true), { ...options, colour: false }),
    };
  };
  return {
    wood: both(512, 512, (pen, width, height, bump) => planks(pen, width, height, { rows: 8, bump })),
    // Dressed stone: speckled, with the short slanting strokes of a chisel.
    stone: both(512, 512, (pen, width, height, bump) => {
      pen.fillStyle = bump ? grey(150) : "#cfa468";
      pen.fillRect(0, 0, width, height);
      if (!bump) {
        blotches(
          pen,
          width,
          height,
          26,
          ["rgba(140,88,42,.34)", "rgba(240,208,150,.4)", "rgba(180,120,84,.24)"],
          [40, 130],
        );
      }
      for (let y = -10; y < height; y += 21) {
        for (let x = 0; x < width; x += between(7, 13)) {
          const long = between(9, 18);
          const top = y + between(-5, 5);
          for (const [aside, dark] of [
            [0, true],
            [1.8, false],
          ]) {
            pen.strokeStyle = bump
              ? grey(dark ? 40 : 230, 0.75)
              : dark
                ? "rgba(92,54,22,.42)"
                : "rgba(255,232,184,.42)";
            pen.lineWidth = 1.7;
            pen.beginPath();
            pen.moveTo(x + aside + 6, top);
            pen.lineTo(x + aside, top + long);
            pen.stroke();
          }
        }
      }
      speckle(
        pen,
        width,
        height,
        1200,
        bump ? [grey(120, 0.3), grey(180, 0.3)] : ["rgba(98,60,28,.25)", "rgba(255,245,215,.3)"],
        [1, 2.6],
      );
    }),
    linen: both(256, 256, (pen, width, height, bump) => {
      pen.fillStyle = bump ? grey(128) : "#e4d4b0";
      pen.fillRect(0, 0, width, height);
      for (let i = 0; i < width; i += 4) {
        pen.fillStyle = bump ? grey(between(60, 120), 0.7) : `rgba(150,122,76,${between(0.06, 0.2)})`;
        pen.fillRect(i, 0, 1.6, height);
        pen.fillStyle = bump ? grey(between(150, 230), 0.6) : `rgba(255,252,238,${between(0.1, 0.4)})`;
        pen.fillRect(0, i, width, 1.6);
      }
      if (!bump) {
        blotches(pen, width, height, 9, ["rgba(190,160,106,.2)", "rgba(255,255,246,.3)"], [30, 80]);
      }
    }),
    basket: both(256, 128, (pen, width, height, bump) => {
      pen.fillStyle = bump ? grey(20) : "#7a5426";
      pen.fillRect(0, 0, width, height);
      for (let row = 0; row < 10; row++) {
        for (let i = 0; i < 24; i++) {
          const red = row % 5 === 2 && i % 4 < 2;
          pen.fillStyle = bump
            ? grey(210)
            : red
              ? "#96432a"
              : ["#c89c57", "#b98a48", "#d3aa68"][(i + row) % 3];
          pen.beginPath();
          pen.ellipse((i + (row % 2) / 2) * (width / 24) + 5, row * (height / 10) + 6, 6.2, 4.8, -0.35, 0, 7);
          pen.fill();
        }
      }
    }),
    // Reed matting: bundles that lie side by side, tied across with cord.
    mat: both(256, 256, (pen, width, height, bump) => {
      for (let x = 0; x < width; x += 8) {
        const tone = between(-14, 14);
        pen.fillStyle = bump ? grey(210) : `rgb(${188 + tone},${152 + tone},${92 + tone})`;
        pen.fillRect(x, 0, 8, height);
        pen.fillStyle = bump ? grey(40) : "rgba(84,52,20,.6)";
        pen.fillRect(x, 0, 1.8, height);
      }
      for (let y = 20; y < height; y += 64) {
        for (let x = 0; x < width; x += 8) {
          pen.fillStyle = bump ? grey(255) : "#7a4a22";
          pen.fillRect(x + 1.5, y + (x % 16 ? 2 : 0), 6, 5);
        }
      }
    }),
    flower: both(64, 64, (pen, width, height, bump) => {
      const fade = pen.createLinearGradient(0, height, 0, 0);
      fade.addColorStop(0, bump ? "#888" : "#3f5f46");
      fade.addColorStop(0.55, bump ? "#888" : "#7f8f52");
      fade.addColorStop(0.75, bump ? "#888" : "#d8bd78");
      fade.addColorStop(1, bump ? "#888" : "#a8763c");
      pen.fillStyle = fade;
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = bump ? "#444" : "rgba(40,44,20,.35)";
      for (let x = 0; x < width; x += 8) {
        pen.fillRect(x, 0, 2, height);
      }
    }),
    // Cast copper: dull and dark, brighter where hands have rubbed it, and green in a few places.
    copper: both(256, 256, (pen, width, height, bump) => {
      pen.fillStyle = bump ? grey(130) : "#a65c3a";
      pen.fillRect(0, 0, width, height);
      blotches(
        pen,
        width,
        height,
        18,
        bump
          ? ["rgba(80,80,80,.5)", "rgba(190,190,190,.5)"]
          : ["rgba(92,44,26,.55)", "rgba(222,146,98,.5)", "rgba(120,64,40,.5)"],
        [24, 70],
      );
      if (!bump) {
        blotches(pen, width, height, 5, ["rgba(96,146,122,.5)"], [10, 26]);
      }
      speckle(pen, width, height, 90, bump ? [grey(20, 0.8)] : ["rgba(60,28,16,.5)"], [1.5, 3]);
    }),
    // Big uneven paving stones with sand in the joints.
    paving: both(512, 512, (pen, width, height, bump) => {
      pen.fillStyle = bump ? grey(20) : "#9f7644";
      pen.fillRect(0, 0, width, height);
      for (let row = 0; row < 4; row++) {
        for (let i = -1; i < 4; i++) {
          const x = i * 170 + (row % 2) * 85 + 3;
          const y = row * 128 + 3;
          pen.fillStyle = bump
            ? grey(between(150, 200))
            : ["#cfab76", "#c49d68", "#d6b684", "#ba9360"][Math.floor(chance() * 4)];
          pen.beginPath();
          pen.roundRect(x, y, 163, 121, 9);
          pen.fill();
        }
      }
      if (!bump) {
        blotches(pen, width, height, 24, ["rgba(150,104,56,.22)", "rgba(255,238,200,.28)"], [30, 110]);
      }
      speckle(
        pen,
        width,
        height,
        3000,
        bump ? [grey(80, 0.4), grey(230, 0.4)] : ["rgba(110,72,36,.22)", "rgba(255,244,214,.25)"],
        [1, 3],
      );
    }),
  };
}
