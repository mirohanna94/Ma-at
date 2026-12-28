// The picture at the weighing of the heart. Every figure is cut from one of two real papyri (tools/weighing/), and laid
// over the game's own papyrus like ink. The scales move, and Ammit comes closer if the heart is too heavy.

import { narrowScreen } from "../lib/dom.js";

// The forty-two judges, seven to a picture, with the width of each picture.
const JUDGES = [422, 482, 535, 480, 457, 556];

// Where each figure stands: left, top, width and height. The floor is at 1192.
const FLOOR = 1192;
const PLACES = {
  king: [110, 553, 422, 639],
  queen: [100, 495, 472, 709],
  anubis: [770, 512, 452, 680],
  beam: [575, 648, 647, 68],
  thoth: [1320, 588, 313, 608],
  ammit: [1660, 716, 614, 478],
  osiris: [2300, 517, 535, 675],
};
const PIVOT = [887, 682];
const LEFT_END = [592, 712];
const RIGHT_END = [1206, 700];

export const HALL_PICTURES = [
  ...Object.keys(PLACES),
  "chain",
  "heart",
  "feather",
  "ground",
  ...JUDGES.map((width, index) => "judges-" + (index + 1)),
];

const image = (name, [x, y, width, height], more = "") =>
  `<image href="hall/${name}.webp" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none" ${more}/>`;
const figure = (name) => image(name, PLACES[name], `class="${name}"`);

// A pan hangs from [0, 0]. Its chains lean a little, so the right one is the left one turned round.
function pan(side, [x, y], contents) {
  const chain = image("chain", [-47, 0, 138, 409], side === "right" ? 'transform="scale(-1 1)"' : "");
  return `<g transform="translate(${x} ${y})"><g class="pan ${side}">${chain}${contents}</g></g>`;
}

// Builds the hall once. A phone leaves out Osiris, so that the scales are big enough to read. The function it gives back tips the scales: more than 0 and the heart sinks.
export function buildScene(box, woman) {
  const groundWidth = 770;
  const ground = [0, 1, 2, 3]
    .map((index) => image("ground", [80 + index * (groundWidth - 1), FLOOR - 3, groundWidth, 36]))
    .join("");
  // Three pairs, side by side on a wide screen and one above the other on a phone.
  const judge = (index) =>
    `<img src="hall/judges-${index + 1}.webp" alt="" style="flex:${JUDGES[index]} 1 0">`;
  const pairs = [0, 2, 4]
    .map(
      (first) =>
        `<div style="flex:${JUDGES[first] + JUDGES[first + 1]} 1 0">${judge(first)}${judge(first + 1)}</div>`,
    )
    .join("");
  box.innerHTML = `<div id="judges" aria-hidden="true">${pairs}</div>
<svg class="sc" viewBox="60 480 ${narrowScreen.matches ? 2230 : 2800} 750" aria-hidden="true">${ground}${figure(woman ? "queen" : "king")}${figure("anubis")}${figure("beam")}
${pan("left", LEFT_END, image("heart", [-24, 283, 90, 118]))}
${pan("right", RIGHT_END, image("feather", [-46, 208, 57, 190]))}
${figure("thoth")}${figure("ammit")}${figure("osiris")}</svg>`;
  const scene = box.querySelector("svg");
  const beam = scene.querySelector(".beam");
  beam.style.transformOrigin = PIVOT.map((at) => at + "px").join(" ");

  return function tip(weight, limit) {
    const degrees = Math.max(-8, Math.min(9, (weight - limit * 0.5) * 4.5));
    const angle = (-degrees * Math.PI) / 180;
    beam.style.transform = `rotate(${-degrees}deg)`;
    for (const [side, end] of [
      ["left", LEFT_END],
      ["right", RIGHT_END],
    ]) {
      const [x, y] = [end[0] - PIVOT[0], end[1] - PIVOT[1]];
      const moved = [
        x * Math.cos(angle) - y * Math.sin(angle) - x,
        x * Math.sin(angle) + y * Math.cos(angle) - y,
      ];
      scene.querySelector(".pan." + side).style.transform = `translate(${moved[0]}px, ${moved[1]}px)`;
    }
    scene.querySelector(".ammit").style.transform = weight > limit ? "translateX(-70px)" : "";
  };
}
