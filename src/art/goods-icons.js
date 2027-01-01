// Small pictures of what is in the stores, for the scribe's tablet and wherever an amount needs a sign that anybody can read.
// They are painted the way tomb painters did it: flat colours that could be ground from stone, inside a line of dark ink.
// Drawn by hand in code, after things in tomb scenes. They aren't hieroglyphs, and nobody has to know any to read them.
const INK = "#2c1c12";
const RED = "#a63f27";
const OCHRE = "#d79c39";
const PALE = "#efd48f";
const GREEN = "#5d8752";
const BLUE = "#3f7f9d";
const WHITE = "#f6eeda";
const BROWN = "#8a5430";
const SKIN = "#9c4a2c";
const COPPER = "#c46a3a";
const GREY = "#b9ab93";

const shape = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, more = "") => `<path d="${d}" fill="none" ${more}/>`;
const thin = 'stroke-width=".9"';

const ear = (x, y, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">` +
  line("M0 22V-2") +
  [0, 5, 10]
    .map(
      (down) =>
        shape(
          `M0 ${down + 1}C-6 ${down} -6 ${down - 5} -4 ${down - 7}C-1 ${down - 5} 0 ${down - 3} 0 ${down + 1}Z`,
          OCHRE,
          thin,
        ) +
        shape(
          `M0 ${down + 1}C6 ${down} 6 ${down - 5} 4 ${down - 7}C1 ${down - 5} 0 ${down - 3} 0 ${down + 1}Z`,
          PALE,
          thin,
        ),
    )
    .join("") +
  shape("M0 -5C-3 -8 -2 -12 0 -15C2 -12 3 -8 0 -5Z", OCHRE, thin) +
  "</g>";

const log = (x, y, r = 6.2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${BROWN}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r - 2.3}" fill="${PALE}" ${thin}/>` +
  `<circle cx="${x + 0.3}" cy="${y}" r="1.2" fill="${RED}" stroke="none"/>`;

const ring = (x, y) =>
  `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="5.6" fill="${OCHRE}"/><ellipse cx="${x}" cy="${y - 0.6}" rx="4.6" ry="2.1" fill="${WHITE}" ${thin}/>` +
  line(`M${x - 7} ${y - 1.6}Q${x - 5} ${y - 4} ${x - 1} ${y - 4.2}`, `stroke="${WHITE}" stroke-width="1.3"`);

const PICTURES = {
  // three ears, tied
  grain:
    ear(15, 19, -20) +
    ear(33, 19, 20) +
    ear(24, 17, 0) +
    shape("M18 34Q24 31 30 34L30 38Q24 35.5 18 38Z", RED, thin) +
    line("M20 38L17 44M24 37V45M28 38L31 44"),
  // rings of gold, as they are weighed in the tombs
  gold: ring(14.5, 37) + ring(33.5, 37) + ring(24, 28.5) + ring(24, 18.5),
  // a dressed block, with the marks of the chisel
  stone:
    shape("M6 21L17 12H43L34 21Z", WHITE) +
    shape("M34 21L43 12V32L34 41Z", GREY) +
    shape("M6 21H34V41H6Z", PALE) +
    line("M11 26L15 30M18 25L22 29M25 26L29 30M12 34L16 38M20 33L24 37M27 34L30 37", thin),
  // a jar with its mud stopper and a seal
  wine:
    line("M15.5 18C9 18 9 26 14 27M32.5 18C39 18 39 26 34 27") +
    shape("M18 14H30C30 18 36 20 35 28C34 37 28 41 26 45H22C20 41 14 37 13 28C12 20 18 18 18 14Z", RED) +
    shape("M17.5 14C17.5 6 30.5 6 30.5 14Z", GREY) +
    shape("M13.2 24.5Q24 28 34.8 24.5L34.9 29.5Q24 33 13.3 29.5Z", BLUE, thin) +
    line("M18 34Q19 37 21 39.5", `stroke="${PALE}" stroke-width="1.6"`),
  // a man with a basket on his shoulder
  workers:
    shape("M20 30L14 44H18L25 33L30 44H34L29 29Z", SKIN) +
    shape("M18.5 26H29.5L33 36L16.5 37Z", WHITE) +
    shape("M19 16Q24 14 29.5 16L29.5 27H18.8Z", SKIN) +
    line("M19.5 18L13.5 23L17 28", `stroke="${INK}" stroke-width="5.6"`) +
    line("M19.5 18L13.5 23L17 28", `stroke="${SKIN}" stroke-width="2.6"`) +
    line("M29 18L36.5 18.5L36 12", `stroke="${INK}" stroke-width="5.6"`) +
    line("M29 18L36.5 18.5L36 12", `stroke="${SKIN}" stroke-width="2.6"`) +
    shape("M17.8 9.5C17.5 4 27 3 27 9C27 13 25 15.5 22.5 15.5C19.5 15.5 18 13 17.8 9.5Z", SKIN) +
    shape("M20.5 14.5C16.6 14 15.8 4 22.5 3.6C27 3.4 28 7 27 8.2C23.5 7 22.6 9 22.5 14.6Z", INK, thin) +
    shape("M28.5 4.5H43.5Q42.5 12.5 36 12.5Q29.5 12.5 28.5 4.5Z", OCHRE) +
    line("M30 8H42", thin),
  // a tied roll in front of an open one
  papyrus:
    shape("M9 9H34V31H9Z", PALE) +
    line(
      "M13 14H29M13 18.5H27M13 23H29",
      `stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 1.6 1.6 1.6"`,
    ) +
    shape("M9 6.5C5 6.5 5 12 9 12H34C38 12 38 6.5 34 6.5Z", OCHRE) +
    `<g transform="rotate(-9 25 36)">` +
    shape("M9 31H40V41H9Z", PALE) +
    `<ellipse cx="40" cy="36" rx="2.8" ry="5" fill="${WHITE}"/>` +
    line("M40 33.8Q41.4 36 40 38", thin) +
    shape("M22 31H26.5V41H22Z", RED, thin) +
    "</g>",
  // folded cloth with a fringe
  linen:
    shape("M8 33Q6 29 9 27H40Q42 30 40 34V40H8Z", WHITE) +
    shape("M9 27Q6 23 9 19.5H39Q42 23 40 27Z", WHITE) +
    shape("M9 19.5Q7 15 11 11.5H37Q41 15 39 19.5Z", WHITE) +
    line("M15 11.5V19.5M18 11.5V19.5", `stroke="${BLUE}" stroke-width="1.8"`) +
    line("M14 19.5V27M17 19.5V27M14 27V40M17 27V40", `stroke="${BLUE}" stroke-width="1.8"`) +
    line("M10 40V44.5M14 40V45M18 40V44.5M22 40V45M26 40V44.5M30 40V45M34 40V44.5M38 40V45", thin),
  // short crooked logs, and a twig with its leaves
  acacia:
    log(15, 38) +
    log(28, 38.5) +
    log(21.5, 27.5) +
    line("M27 27C33 24 37 17 38 8") +
    [
      [31, 24, 20],
      [35, 18, 5],
      [37.4, 12, -8],
    ]
      .map(
        ([x, y, turn]) =>
          `<g transform="translate(${x} ${y}) rotate(${turn})">` +
          shape("M0 0C2 -4 7 -5 9 -3C8 0 4 2 0 0Z", GREEN, thin) +
          shape("M0 0C-2 -5 -7 -6 -9 -4C-8 -1 -4 1 0 0Z", GREEN, thin) +
          "</g>",
      )
      .join(""),
  // squared beams of red wood, longer than anything that grows in Egypt
  cedar: [
    [3, 39],
    [11, 41],
    [6, 31],
  ]
    .map(
      ([x, y]) =>
        shape(`M${x} ${y - 6}L${x + 26} ${y - 25}H${x + 34}L${x + 8} ${y - 6}Z`, COPPER) +
        shape(`M${x + 8} ${y - 6}L${x + 34} ${y - 25}V${y - 18}L${x + 8} ${y + 2}Z`, BROWN) +
        shape(`M${x} ${y - 6}H${x + 8}V${y + 2}H${x}Z`, PALE) +
        line(
          `M${x + 2.5} ${y - 2}Q${x + 4} ${y - 4.4} ${x + 5.6} ${y - 2}`,
          `stroke="${RED}" stroke-width="1.1"`,
        ) +
        line(`M${x + 9} ${y - 10}L${x + 27} ${y - 23.2}`, `stroke="${PALE}" stroke-width=".9"`),
    )
    .join(""),
  // an ingot shaped like a hide, as traders carry them
  copper:
    shape(
      "M7 11Q13 13.5 24 13.5Q35 13.5 41 11L42.5 16.5Q38 19 38 24.5Q38 30 42.5 32.5L41 38Q35 35.5 24 35.5Q13 35.5 7 38L5.5 32.5Q10 30 10 24.5Q10 19 5.5 16.5Z",
      COPPER,
    ) +
    line("M13 18Q24 19.5 34 18", `stroke="${PALE}" stroke-width="1.6"`) +
    line("M20 23L28 29M28 23L20 29", thin),
  // a shield with a hide on it, and a spear
  weapons:
    line("M39 45V14", `stroke="${INK}" stroke-width="4.4"`) +
    line("M39 44V14", `stroke="${OCHRE}" stroke-width="1.8"`) +
    shape("M39 2C42.5 7 43 11 40.5 15.5H37.5C35 11 35.5 7 39 2Z", COPPER) +
    shape("M7 43V20C7 5 32 5 32 20V43Z", WHITE) +
    shape(
      "M12 14Q15 18 12.5 23Q9 25 7.2 22V19Q8 16 12 14ZM26 13Q31 15 32 20V26Q26 27 24 22Q23 17 26 13ZM15 31Q21 28 24 33Q25 39 19 40Q13 39 15 31Z",
      BROWN,
      thin,
    ) +
    line("M7 43V20C7 5 32 5 32 20V43Z"),
  // a horse with the plumes of a chariot team
  horses:
    shape("M20 12C22 4 30 2 33 4C30 6 28 9 27 13Z", RED, thin) +
    shape(
      "M12 44C12 34 15 27 17 21C17 15 21 11 27 12L29 8.5L31 13C34 17 37 22 41 27C42 30 40 33 37 32.5C33 32 31 29 27.5 29C27 34 30 38 32 44Z",
      BROWN,
    ) +
    shape("M17 21C16 15 20 11 25 12C20 16 19 22 17 28C15 33 14 38 14 44H10C9 36 12 28 17 21Z", INK, thin) +
    line("M30 15.5Q30 22 27.5 29M31 24.5L38 22", `stroke="${OCHRE}" stroke-width="1.8"`) +
    `<circle cx="29.8" cy="18.5" r="1.3" fill="${INK}" stroke="none"/><circle cx="38.6" cy="28.6" r=".9" fill="${INK}" stroke="none"/>`,
  // a hundred sacks are counted with a coil of rope
  rope:
    line(
      "M24 38C10 40 7 26 15 20C25 13 38 21 34 30C31 37 20 35 21 28C22 24 27 24 28 27",
      `stroke="${INK}" stroke-width="7"`,
    ) +
    line(
      "M24 38C10 40 7 26 15 20C25 13 38 21 34 30C31 37 20 35 21 28C22 24 27 24 28 27",
      `stroke="${OCHRE}" stroke-width="3.6"`,
    ) +
    line("M24 38L36 42", `stroke="${INK}" stroke-width="7"`) +
    line("M24 38L36 42", `stroke="${OCHRE}" stroke-width="3.6"`),
};

export const hasIcon = (thing) => thing in PICTURES;

// A brush never draws the same line twice, and paint lies thinner in some places than in others. One of these is put in the
// page, and every picture is drawn through it.
const BRUSH = `<svg id="brush" width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="painted" filterUnits="userSpaceOnUse" x="0" y="0" width="48" height="48" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="7" result="shake"/>
<feDisplacementMap in="SourceGraphic" in2="shake" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="drawn"/>
<feTurbulence type="fractalNoise" baseFrequency=".5 .34" numOctaves="3" seed="3"/>
<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.25" result="worn"/>
<feComposite in="drawn" in2="worn" operator="in"/></filter></svg>`;
function fetchBrush() {
  if (!document.getElementById("brush")) {
    document.body.insertAdjacentHTML("beforeend", BRUSH);
  }
}

// The words beside it say what it is, so a screen reader passes over the picture.
export function goodsIcon(thing) {
  fetchBrush();
  const holder = document.createElement("i");
  holder.className = "goods";
  holder.dataset.of = thing;
  holder.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><g filter="url(#painted)">${PICTURES[thing]}</g></svg>`;
  return holder;
}
export const ICON_NAMES = Object.keys(PICTURES);

// The same pictures for a canvas, such as the scribe's scrolls. They have to be fetched before anything is drawn with them.
const FOR_CANVAS = {};
const BIG = 128; // so that they stay sharp on a scroll that lies close
export const pictureOf = (thing) => FOR_CANVAS[thing];
export const fetchPictures = () =>
  Promise.all(
    ICON_NAMES.map(async (thing) => {
      const filter = BRUSH.slice(BRUSH.indexOf("<filter"), BRUSH.indexOf("</svg>"));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${BIG}" height="${BIG}" viewBox="0 0 48 48" stroke="${INK}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${filter}<g filter="url(#painted)">${PICTURES[thing]}</g></svg>`;
      const image = new Image();
      image.src = "data:image/svg+xml," + encodeURIComponent(svg);
      await image.decode();
      FOR_CANVAS[thing] = image;
    }),
  );
