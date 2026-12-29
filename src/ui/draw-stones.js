// Draws the four stones, and the people behind them, as they look on the page (src/page/court-stones.css), for the stones in
// the 3D court. The words and the banners on them are drawn by draw-page-part.js.
import { drawPagePart } from "./draw-page-part.js";

const EDGE = [5, 7, 0, 5]; // the bright rim of a stone: top, right, bottom, left
const GRAIN_SIZE = 420;
const FEATHERS = ["#2a5ea8", "#2f8f86"];

let grain = null;
const faces = new Map();

const loaded = (url) =>
  new Promise((done) => {
    const picture = new Image();
    picture.onload = () => done(picture);
    picture.onerror = () => done(null);
    picture.src = url;
  });

// The faces and the grain of the stone take a moment to load, so they have to be ready before anything is drawn.
export async function readyStones(steles) {
  const stone = steles.querySelector(".in");
  if (!stone) {
    return;
  }
  const url = getComputedStyle(stone).backgroundImage.match(/url\("?(.+?)"?\)/)?.[1];
  const drawings = [...steles.querySelectorAll(".looks svg")].map((svg) => svg.outerHTML);
  await Promise.all([
    !grain && url && loaded(url).then((picture) => (grain = picture)),
    ...drawings
      .filter((drawing) => !faces.has(drawing))
      .map(async (drawing) => {
        const file = drawing.replace(
          "<svg",
          '<svg xmlns="http://www.w3.org/2000/svg" width="390" height="414"',
        );
        faces.set(drawing, await loaded("data:image/svg+xml;charset=utf-8," + encodeURIComponent(file)));
      }),
  ]);
}

// A straight run of colours at an angle, counted as in CSS.
function slope(pen, { left, top, width, height }, degrees, stops) {
  const angle = (degrees * Math.PI) / 180;
  const [x, y] = [Math.sin(angle), -Math.cos(angle)];
  const half = (Math.abs(width * x) + Math.abs(height * y)) / 2;
  const middle = [left + width / 2, top + height / 2];
  const colours = pen.createLinearGradient(
    middle[0] - x * half,
    middle[1] - y * half,
    middle[0] + x * half,
    middle[1] + y * half,
  );
  stops.forEach(([at, colour]) => colours.addColorStop(at, colour));
  return colours;
}

// Straight sides, and a curve at the top that takes `round` of the height.
function outline(pen, { left, top, width, height }, round) {
  const curve = height * round;
  pen.beginPath();
  pen.moveTo(left, top + height);
  pen.lineTo(left, top + curve);
  pen.ellipse(left + width / 2, top + curve, width / 2, curve, 0, Math.PI, 0);
  pen.lineTo(left + width, top + height);
  pen.closePath();
}

const inside = ({ left, top, width, height }) => ({
  left: left + EDGE[3],
  top: top + EDGE[0],
  width: width - EDGE[1] - EDGE[3],
  height: height - EDGE[0] - EDGE[2],
});

function drawSlab(pen, slab, place) {
  const round = roundness(slab);
  pen.fillStyle = slope(pen, place, 120, [
    [0, "#fff0cd"],
    [0.45, "#d9af78"],
    [0.95, "#7d4c22"],
  ]);
  outline(pen, place, round);
  pen.fill();
  const face = inside(place);
  outline(pen, face, round);
  pen.clip();
  pen.fillStyle = "#f0c78b";
  pen.fillRect(face.left, face.top, face.width, face.height);
  if (grain) {
    pen.globalCompositeOperation = "multiply";
    const high = (GRAIN_SIZE * grain.height) / grain.width;
    for (let x = 0; x < face.width; x += GRAIN_SIZE) {
      for (let y = 0; y < face.height; y += high) {
        pen.drawImage(grain, face.left + x, face.top + y, GRAIN_SIZE, high);
      }
    }
    pen.globalCompositeOperation = "source-over";
  }
  pen.fillStyle = slope(pen, face, 150, [
    [0, "#fbe0ad99"],
    [0.45, "#f0cb9173"],
    [1, "#cf985c80"],
  ]);
  pen.fillRect(face.left, face.top, face.width, face.height);
}

export const roundness = (slab) => parseFloat(getComputedStyle(slab).getPropertyValue("--round")) / 100;

// The sun with its wings, at the top of every stone.
function drawSun(pen, stone, place) {
  const wings = getComputedStyle(stone, "::after");
  const sun = getComputedStyle(stone, "::before");
  const [wide, high] = [parseFloat(wings.width), parseFloat(wings.height)];
  const middle = place.left + place.width / 2;
  const top = place.top + parseFloat(wings.top);
  for (const side of [-1, 1]) {
    const at = (x, y) => [middle + (side * wide * (50 - x)) / 100, top + (high * y) / 100];
    pen.save();
    pen.beginPath();
    for (const [x, y] of [
      [0, 25],
      [43, 0],
      [43, 60],
      [30, 72],
      [6, 62],
    ]) {
      pen.lineTo(...at(x, y));
    }
    pen.closePath();
    pen.clip();
    pen.globalAlpha = 0.85;
    for (let x = middle - wide / 2 - 9, count = 0; x < middle + wide / 2 + 9; x += 9, count++) {
      pen.fillStyle = FEATHERS[count % 2];
      pen.fillRect(x, top, 7, high);
      pen.fillStyle = "#e4c479";
      pen.fillRect(x + 7, top, 2, high);
    }
    pen.restore();
  }
  const small = parseFloat(sun.height) < 20;
  pen.fillStyle = "#b0452a";
  pen.beginPath();
  pen.arc(
    middle,
    place.top + parseFloat(sun.marginTop) + parseFloat(sun.height) / 2,
    small ? 5 : 10,
    0,
    Math.PI * 2,
  );
  pen.fill();
}

function onStones(pen, node, style, place) {
  if (node.matches(".behind")) {
    return "skip";
  }
  if (node.matches(".slab")) {
    drawSlab(pen, node, place);
    return "clip";
  }
  if (node.matches(".in")) {
    drawSun(pen, node, place);
    return "clip";
  }
  if (node.matches(".cloth")) {
    const { left, top, width, height } = place;
    pen.beginPath();
    pen.moveTo(left, top);
    pen.lineTo(left + width, top);
    pen.lineTo(left + width, top + height);
    pen.lineTo(left + width / 2, top + height * 0.84);
    pen.lineTo(left, top + height);
    pen.fillStyle = style.backgroundColor;
    pen.fill();
    return "skip";
  }
  if (node.matches(".job")) {
    pen.fillStyle = style.borderTopColor;
    pen.fillRect(place.left, place.top, place.width, 2);
    pen.fillStyle = "#fff0cb";
    pen.fillRect(place.left, place.top + 2, place.width, 1);
    pen.beginPath();
    pen.rect(place.left, place.top, place.width, place.height);
    pen.clip();
    return "clip";
  }
}

function behindStones(pen, node) {
  if (node.matches(".slab")) {
    return "skip";
  }
  if (node.matches(".looks")) {
    const svg = node.querySelector("svg");
    const picture = faces.get(svg.outerHTML);
    const place = svg.getBoundingClientRect();
    if (picture) {
      const turned = node.closest(".right") ? -1 : 1;
      pen.translate(place.left + place.width / 2, place.top);
      pen.scale(turned, 1);
      pen.drawImage(picture, -place.width / 2, 0, place.width, place.height);
    }
    return "skip";
  }
}

export const drawStonesOnly = (steles, sharpness, frame) =>
  drawPagePart(steles, sharpness, { frame, also: onStones });
export const drawPeopleOnly = (steles, sharpness, frame) =>
  drawPagePart(steles, sharpness, { frame, also: behindStones });
