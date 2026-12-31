// Draws the faces in the dialogs, with moods, hats and robes.

import { CARVE } from "./carved-face.js";

const INK = "#17120f";

const MOODS = {
  calm: {
    b: [0, 0],
    o: 1,
    p: 0,
    m: 0,
    r: 0,
  },
  pleased: {
    b: [-3, -2],
    o: 0.78,
    p: 0,
    m: 5,
    r: -2,
  },
  angry: {
    b: [1, 7],
    o: 0.8,
    p: 1,
    m: -4,
    r: 3,
  },
  afraid: {
    b: [-7, -9],
    o: 1.32,
    p: 2.5,
    m: -3,
    r: -4,
    gap: 1,
  },
  hurt: {
    b: [-1, -7],
    o: 0.6,
    p: -3,
    m: -5,
    r: 6,
    down: 1,
  },
};

export const COURT_LOOKS = {
  priest: {
    hat: "bald",
    skin: "#b5774a",
    robe: "#f3ead3",
  },
  general: {
    hat: "libyan",
    skin: "#c98e5e",
    dark: "#a86f44",
    robe: "#7c3a2a",
  },
  governor: {
    hat: "wig",
    skin: "#9c5f36",
    robe: "#f3ead3",
  },
  queen: {
    hat: "queen",
    skin: "#c08a55",
    dark: "#a06d3e",
    robe: "#f3ead3",
  },
  vizier: {
    hat: "wig",
    skin: "#8f5630",
    dark: "#754424",
    robe: "#e6d3a4",
    old: 1,
  },
  eyes: {
    hat: "hood",
    skin: "#7f4a29",
    dark: "#653819",
    robe: "#2b2440",
  },
  scribe: {
    hat: "wig",
    grey: 1,
    old: 1,
    skin: "#a8683c",
    robe: "#f3ead3",
  },
};

// A carved face is cut into the stone behind it by the filter in carved-face.js.
export function drawFace(look, mood = "calm", { carved = false } = {}) {
  const calm = MOODS[mood] || MOODS.calm;
  const skin = look.skin || "#a8683c";
  const dark = look.dark || "#8a5330";
  const eyeOpen = 5.2 * calm.o;
  const eyeY = 43;
  const youngShift = look.young ? 1 : 0;
  const collarRows = [
    ["#c9a227", 0],
    ["#1f5fa8", 5],
    ["#b5432b", 10],
    ["#e9d9b0", 15],
    ["#2f8f86", 19],
  ]
    .map(
      ([colour, offset], index, rows) =>
        `<path d="M${20 - offset * 0.9} 128 Q${22 - offset * 0.5} ${111 - offset * 0.55} 47 ${106 - offset * 0.25} L78 ${106 - offset * 0.25} Q${101 + offset * 0.5} ${111 - offset * 0.55} ${103 + offset * 0.9} 128Z" fill="${colour}"/>`,
    )
    .reverse()
    .join("");
  const collar = `<path d="M2 130 Q4 104 40 99 L48 80 L76 84 L80 99 Q118 104 121 130Z" fill="${look.robe || skin}"/><path d="M46 78 L50 104 Q62 110 74 104 L74 84Z" fill="${dark}"/>`;
  const neck = `<path d="M46 34 Q52 20 70 22 Q82 24 ${84 - youngShift} 38 L${85 - youngShift * 2} 46 Q88 53 ${95 - youngShift * 4} 61 Q96 66 88 67 L88 70 Q${93 - youngShift} 72 91 76 Q93 81 88 83 Q88 92 80 95 Q66 97 55 88 L46 72Z" fill="${skin}"/>`;
  const head = `<path d="M91.5 75.5 L81 ${76 - calm.m * 0.35} Q79 ${76 - calm.m * 0.75} 77.5 ${75.5 - calm.m}" stroke="${INK}" stroke-width="1.9" fill="none" stroke-linecap="round"/>${calm.gap ? '<path d="M91 74 L83 75.5 L90.5 79Z" fill="#5b1f16"/>' : ""}`;
  const mouthX = 72;
  const mouthY = 51;
  const y = `<g class="eye"><path d="M${mouthX - 11} ${mouthY + 1} Q${mouthX - 2} ${mouthY - eyeOpen - 2} ${mouthX + 10} ${mouthY + 0.5} Q${mouthX} ${mouthY + eyeOpen} ${mouthX - 11} ${mouthY + 1}Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${mouthX + calm.p}" cy="${mouthY + (calm.down ? 1.6 : 0)}" r="${Math.min(3.9, eyeOpen * 0.8)}" fill="${INK}"/><path d="M${mouthX - 10} ${mouthY + 1} L${mouthX - 22} ${mouthY + 3}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const eye = `<path d="M${mouthX - 19} ${eyeY + calm.b[0] + 1} Q${mouthX - 6} ${eyeY - 4 + (calm.b[0] + calm.b[1]) / 2} ${mouthX + 11} ${eyeY + calm.b[1]}" stroke="${look.grey ? "#d9d5cc" : INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const ear = `<path d="M52 53 Q46 49 47 58 Q48 67 53 66Z" fill="${dark}"/>`;
  const cheek = `<path d="M88 63.5 q-3 -1.5 -4.5 1" stroke="${dark}" stroke-width="1.6" fill="none"/>`;
  const wrinkles = look.old
    ? `<path d="M84 70 Q80 74 80 80 M62 60 q4 3 9 2 M58 38 q8 -3 14 -1" stroke="${dark}" stroke-width="1.3" fill="none"/>`
    : "";
  const snake = `<path d="M84 30 Q92 28 90 18 Q88 12 93 11 Q98 14 95 22 Q95 32 85 34Z" fill="#c9a227" stroke="${INK}" stroke-width="1"/>`;
  const hats = {
    // The crowns from the room of crowns (src/regalia/).
    blue: `<path d="M52 48 Q42 40 33 26 Q26 8 44 2 Q62 -6 78 4 Q88 12 85 33 L54 43Z" fill="#1d4bb0" stroke="${INK}" stroke-width="1"/><path d="M35 27 Q58 10 86 21" stroke="#e2a63c" stroke-width="1.6" fill="none"/>${[
      [42, 12],
      [52, 7],
      [62, 5],
      [72, 8],
      [44, 29],
      [54, 24],
      [64, 21],
      [74, 20],
      [51, 35],
      [61, 31],
      [71, 28],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="none" stroke="#e2a63c"/>`)
      .join("")}<path d="M85 34 L53 45 L51 38 L85 27Z" fill="#e2a63c"/>${snake}`,
    double: `<path d="M44 26 Q48 12 54 4 Q58 -2 56 -6 Q64 -9 70 -6 Q68 0 72 8 Q80 16 82 26Z" fill="#f3ead6" stroke="${INK}" stroke-width="1"/><path d="M85 34 L48 45 Q38 30 32 -4 L38 -5 Q42 12 48 20 L84 15Z" fill="#a5281a" stroke="${INK}" stroke-width="1"/><path d="M85 35 L50 46 L48 42 L85 31Z" fill="#e2a63c"/>${snake}`,
    band: `<path d="M84 36 Q82 16 60 15 Q36 17 32 46 Q28 76 24 104 L48 106 Q50 82 51 60 L58 42Z" fill="${INK}"/><path d="M85 34 L36 45 L35 39 L85 28Z" fill="#b98246"/><path d="M42 41h2M52 39h2M62 36.5h2M72 34h2" stroke="#2f9c93" stroke-width="3"/>${snake}`,
    nemes: `<path d="M84 34 Q80 14 58 14 Q34 16 31 44 Q27 72 18 98 L46 102 Q50 82 51 62 L57 42Z" fill="#e3b53a"/>${[0, 1, 2, 3, 4, 5, 6].map((item) => `<path d="M${31 - item * 1.7} ${46 + item * 8} L${51 - (item > 3 ? 1 : 0)} ${50 + item * 7.6}" stroke="#1f5fa8" stroke-width="4"/>`).join("")}<path d="M84 35 L55 43 L53 36 Q66 24 83 28Z" fill="#c9912a"/><path d="M84 30 Q92 28 90 18 Q88 12 93 11 Q98 14 95 22 Q95 32 85 34Z" fill="#c9a227" stroke="${INK}" stroke-width="1"/><path d="M82 95 L80 113 Q84 116 88 112 L88 91Z" fill="#1f3f78"/>`,
    crownf: `<path d="M84 36 Q82 16 60 15 Q36 17 32 46 Q28 76 24 104 L48 106 Q50 82 51 60 L58 42Z" fill="${INK}"/><path d="M85 34 L54 42 L52 36 Q66 24 84 27Z" fill="#e3b53a"/><path d="M84 30 Q92 28 90 18 Q88 12 93 11 Q98 14 95 22 Q95 32 85 34Z" fill="#c9a227" stroke="${INK}" stroke-width="1"/><path d="M40 16 Q56 -4 76 14Z" fill="#1f5fa8"/>`,
    bald: `<path d="M47 36 Q50 20 70 21 Q80 22 83 32" fill="none" stroke="${dark}" stroke-width="1.4"/>${look.bare ? "" : '<path d="M58 128 Q42 108 26 104" stroke="#e9c46a" stroke-width="13" fill="none"/><g fill="#17120f"><circle cx="30" cy="106" r="2"/><circle cx="39" cy="110" r="2"/><circle cx="46" cy="117" r="2"/><circle cx="35" cy="112" r="1.6"/><circle cx="51" cy="124" r="2"/></g>'}`,
    libyan: `<path d="M83 34 Q76 16 58 18 Q38 22 37 50 Q37 62 42 70 L49 66 L53 46Z" fill="#3a2317"/><path d="M50 50 Q42 74 47 98" stroke="#3a2317" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M46 78h6M45 86h6" stroke="#c9a227" stroke-width="2.5"/><path d="M50 20 Q40 2 30 0 Q36 12 46 23Z" fill="#f4efe2" stroke="${INK}" stroke-width="1"/><path d="M58 18 Q56 2 48 -4 Q48 8 54 20Z" fill="#f4efe2" stroke="${INK}" stroke-width="1"/><path d="M76 94 Q82 108 91 104 Q88 96 87 88Z" fill="#3a2317"/>`,
    wig: `<path d="M84 35 Q80 15 58 16 Q35 18 33 48 Q32 70 36 80 L52 79 Q55 60 56 46Z" fill="${look.grey ? "#cfcac0" : INK}"/>${[0, 1, 2, 3, 4, 5].map((item) => `<path d="M${35 + item * 0.4} ${44 + item * 6.4} L${55 - item * 0.6} ${47 + item * 5.8}" stroke="${look.grey ? "#a9a498" : "#4a4038"}" stroke-width="1.5"/>`).join("")}`,
    queen: `<path d="M84 36 Q81 14 58 14 Q32 16 30 48 Q27 82 25 116 L50 118 Q52 86 53 60 L58 44Z" fill="${INK}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((item) => `<path d="M${30 - item * 0.5} ${50 + item * 8} L${53 - item * 0.3} ${52 + item * 8}" stroke="#4a4038" stroke-width="1.3"/>`).join("")}<path d="M85 33 L36 42 L35 36 L84 27Z" fill="#c9a227"/><path d="M84 28 Q92 22 88 12 Q82 16 82 26Z" fill="#8fc7b9" stroke="${INK}" stroke-width="1"/>`,
    hood: '<path d="M87 34 Q82 10 56 11 Q28 14 27 50 Q26 84 12 110 L58 116 Q52 88 54 62 L60 42 Q74 32 87 34Z" fill="#3d3357"/><path d="M87 34 Q74 32 60 42" stroke="#6b5c94" stroke-width="3" fill="none"/>',
    short: `<path d="M83 34 Q80 17 60 18 Q40 20 41 48 Q42 58 47 66 L51 62 L54 44 Q64 34 83 34Z" fill="${INK}"/>`,
    lock: `<path d="M47 36 Q50 20 70 21 Q80 22 83 32" fill="none" stroke="${dark}" stroke-width="1.4"/><path d="M56 26 Q40 30 41 56 Q42 74 36 80 Q46 86 50 74 Q54 56 60 34Z" fill="${INK}"/><path d="M42 46h12M42 54h9M41 62h9" stroke="#c9a227" stroke-width="2.4"/>`,
    girl: `<path d="M84 35 Q80 16 58 17 Q38 20 37 48 Q36 66 39 92 L52 91 Q53 66 56 46Z" fill="${INK}"/><path d="M84 32 L38 41" stroke="#b5432b" stroke-width="4"/><path d="M80 28 q6 -8 2 -14 q-7 5 -4 14Z" fill="#7fb7d8" stroke="${INK}" stroke-width="1"/>`,
  };
  return `<svg viewBox="-4 -8 130 138" class="face m-${mood}" aria-hidden="true"><g${carved ? ` filter="url(#${CARVE})"` : ""}><g transform="rotate(${calm.r} 60 110)">${collar}${look.hat === "bald" || look.bare ? "" : collarRows}${neck}${ear}${hats[look.hat] || hats.wig}${cheek}${head}${y}${eye}${wrinkles}${mood === "hurt" && look.young ? '<path d="M67 57 q-3 6 0 8 q3 -2 0 -8Z" fill="#9fd4ea"/>' : ""}</g></g></svg>`;
}
