// Menus cut from one big stone. The options lie on top of the stone and glimmer, and the one you choose is engraved into it
// before anything happens. The look is in style.css, under "the big stone".
import { make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { carveRing, carveText } from "./carving.js";

const RED = [150, 40, 20];
const GOLD = [250, 226, 170];
const RING = { rgb: [176, 108, 34], keep: 0.85, wash: [166, 46, 24] };
const TIME_TO_SEE_IT = 620;
const SMALLEST_TO_CUT = 20;

// Cuts a line of words into the stone one word at a time, so the line can still wrap.
export function carveWords(element, options) {
  const text = element.getAttribute("aria-label") ?? element.textContent;
  element.setAttribute("aria-label", text);
  element.classList.add("carvedwords");
  element.replaceChildren(
    ...text.split(" ").flatMap((word) => [make("span", "", word), document.createTextNode(" ")]),
  );
  for (const word of element.children) {
    word.setAttribute("aria-hidden", "true");
    carveText(word, options);
  }
}

// The words on an option sit in a span of their own, so that they can be cut and uncut.
function labelOf(option) {
  let label = option.querySelector(".label");
  if (!label) {
    label = make("span", "label", option.textContent);
    option.replaceChildren(label);
  }
  return label;
}

export function engrave(option) {
  const label = labelOf(option);
  option.classList.add("engraved");
  carveRing(option, RING);
  if (parseFloat(getComputedStyle(label).fontSize) < SMALLEST_TO_CUT) {
    return; // small letters blur when they are cut, so the stylesheet gives them an edge of shadow
  }
  carveWords(label, { rgb: GOLD, keep: 1.2, fat: 0.02, lit: 1 });
}

export function smoothOver(option) {
  const label = option.querySelector(".label");
  option.classList.remove("engraved");
  option.querySelector(".rgz")?.remove();
  if (label) {
    const text = label.getAttribute("aria-label") ?? label.textContent;
    option.replaceChildren(make("span", "label", text));
  }
}

// Cuts a ring around the one that was picked from a row, and smooths the others over.
export function engraveOnly(options, isPicked) {
  for (const option of options) {
    const picked = isPicked(option);
    if (picked !== option.classList.contains("engraved")) {
      (picked ? engrave : smoothOver)(option);
    }
  }
}

// Every button inside the stone, now or later, is engraved first and does its work a moment after. When a menu also has
// buttons that have to answer at once, `which` names the ones to engrave.
export function makeStone(stone, which = "button") {
  stone.classList.add("bigstone");
  let chosen = null;
  let ready = false;
  stone.addEventListener(
    "click",
    (event) => {
      const option = event.target.closest("button");
      if (
        !option?.matches(which) ||
        option.disabled ||
        option.matches(".flag, .stays") ||
        (ready && option === chosen)
      ) {
        return;
      }
      event.stopImmediatePropagation();
      if (chosen) {
        return;
      }
      chosen = option;
      stone.classList.add("chosen");
      sound.sfx("drop");
      engrave(option);
      setTimeout(
        () => {
          ready = true;
          option.click();
          ready = false;
          chosen = null;
          stone.classList.remove("chosen");
          smoothOver(option);
        },
        window.__fast ? 5 : TIME_TO_SEE_IT,
      );
    },
    true,
  );
}

// Cuts the heading once the page can be seen, because its size has to be known.
export function carveHeading(stone) {
  const heading = stone.querySelector("h2");
  if (heading) {
    carveWords(heading, { rgb: RED, keep: 0.85, fat: 0.01 });
  }
}
