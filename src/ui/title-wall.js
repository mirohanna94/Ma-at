// The carved title wall and its hieroglyphs.
import { byId, make } from "../lib/dom.js";
import { carveRing, carveText } from "./carving.js";

const GLYPH_ALPHABET = {
  A: "𓄿",
  B: "𓃀",
  C: "𓎡",
  D: "𓂧",
  E: "𓇋",
  F: "𓆑",
  G: "𓎼",
  H: "𓉔",
  I: "𓇋",
  J: "𓆓",
  K: "𓎡",
  L: "𓃭",
  M: "𓅓",
  N: "𓈖",
  O: "𓍯",
  P: "𓊪",
  Q: "𓈎",
  R: "𓂋",
  S: "𓋴",
  T: "𓏏",
  U: "𓅱",
  V: "𓆑",
  W: "𓅱",
  X: "𓐍",
  Y: "𓇌",
  Z: "𓊃",
};

const PAINTS = [
  [24, 82, 130],
  [150, 42, 22],
  [26, 104, 84],
];
const title = byId("title");
export let titleOpen = true;

export function glyphText(element, text, glyphs) {
  const glyphList = glyphs && [...glyphs];
  let letterIndex = 0;
  element.setAttribute("aria-label", text);
  element.append(
    ...[...text.toUpperCase()].map((item, index) => {
      if (item === " ") {
        return document.createTextNode("\xA0 ");
      }
      const label = make("span", "ch");
      const box = make(
        "i",
        "g " + ["", "r", "t"][index % 3],
        glyphList ? glyphList[index] : GLYPH_ALPHABET[item] || "",
      );
      label.style.setProperty("--i", letterIndex++);
      label.setAttribute("aria-hidden", "true");
      label.append(box, make("i", "l", item));
      return label;
    }),
  );
  element.classList.add("cut");
}

function carveWall() {
  const titleEl = byId("title");
  if (!titleEl.hidden) {
    for (const letter of titleEl.querySelectorAll(".ch")) {
      const first = letter.closest(".first");
      const heading = letter.closest("h1");
      const element = letter.querySelector(".g");
      const line = letter.querySelector(".l");
      const reach = element.classList.contains("r") ? 1 : element.classList.contains("t") ? 2 : 0;
      carveText(element, {
        rgb: first ? [250, 226, 170] : PAINTS[reach],
        keep: first ? 1.2 : 0.85,
        fat: 0.05,
        mid: 1,
        lit: first ? 1 : 0,
      });
      carveText(line, {
        rgb: first ? [250, 226, 170] : heading ? [150, 40, 20] : [84, 40, 14],
        keep: first ? 1.2 : heading ? 0.8 : 0.85,
        fat: heading ? 0 : 0.035,
        lit: first ? 1 : 0,
      });
    }
    for (const element of titleEl.querySelectorAll(".ring")) {
      carveRing(element, {
        rgb: [176, 108, 34],
        keep: 0.85,
        wash: element.classList.contains("first") ? [166, 46, 24] : null,
      });
    }
    for (const group of ["frz", "c1", "c2", "c3", "c4"]) {
      [...byId(group).children].forEach((element, index) =>
        carveText(element, {
          rgb: PAINTS[index % 3],
          keep: 0.85,
          fat: 0.05,
        }),
      );
    }
    titleEl.classList.add("cutin");
  }
}

function showGlyphs(on) {
  return title.classList.toggle("old", on);
}

export function leaveTitle() {
  titleOpen = false;
  title.classList.add("gone");
  setTimeout(() => {
    title.hidden = true;
  }, 900);
}

export function setUpTitle() {
  glyphText(byId("t1"), "Ma’at", "𓌳𓐙𓂝𓏏𓁦");
  glyphText(byId("t2"), "Generations");
  glyphText(byId("renew"), "Refresh");
  byId("frz").append(...[..."𓋹𓊽𓌀".repeat(24)].map((item) => make("i", "", item)));
  ["𓇓𓌸𓌳𓐙𓂝𓏏𓁦𓋹𓊽𓌀", "𓎟𓇿𓇿𓏙𓋹𓏇𓇳𓆖𓊵𓏏", "𓎟𓇿𓇿𓏙𓋹𓏇𓇳𓆖𓊵𓏏", "𓇓𓌸𓌳𓐙𓂝𓏏𓁦𓋹𓊽𓌀"].forEach((item, index) =>
    byId("c" + (index + 1)).append(...[...item].map((item2) => make("i", "", item2))),
  );
  document.fonts.ready
    .then(() =>
      Promise.all([document.fonts.load("700 40px Caudex", "MA"), document.fonts.load("40px Glyph", "𓌳")]),
    )
    .then(carveWall)
    .catch(() => {});
  {
    let timer = 0;
    addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(carveWall, 200);
    });
  }
  setTimeout(() => showGlyphs(false), 1500);
  {
    const element = title.querySelector("h1");
    setInterval(() => {
      if (!(!titleOpen || document.hidden)) {
        element.classList.add("old");
        setTimeout(() => element.classList.remove("old"), 2600);
      }
    }, 15e3);
    for (const element2 of title.querySelectorAll("button")) {
      let timer = 0;
      element2.addEventListener("pointerenter", (event) => {
        if (!(event.pointerType !== "mouse" || timer || title.classList.contains("old"))) {
          timer = 1;
          element2.classList.add("old");
          setTimeout(() => {
            element2.classList.remove("old");
            setTimeout(() => (timer = 0), 900);
          }, 700);
        }
      });
    }
  }
}
