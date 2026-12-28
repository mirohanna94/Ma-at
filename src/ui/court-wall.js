// The people in the court menu, carved and painted on one stone wall. The pictures are in public/court/, made by
// tools/carve-walls/court_figures.py. They belong to the office, not the person, because the person can change.
import { make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { carveText } from "./carving.js";
import { courtPicture } from "./wall-picture.js";

const BLUE = [24, 66, 124]; // the royal family, as behind their portraits
const RED = [140, 38, 20];

const drawings = new Map();

// Sons and daughters take turns between two figures each, so that brothers don't look the same.
function childFigure(index) {
  const child = state.kids[index];
  const before = state.kids.slice(0, index).filter((other) => !!other.f === !!child.f).length;
  return (child.f ? "daughter" : "son") + ((before % 2) + 1);
}

const isChild = (who) => who.startsWith("kid");

function figureName(who) {
  if (isChild(who)) {
    return childFigure(+who.slice(3));
  }
  return who === "queen" && state.king.f ? "husband" : who;
}

function titleName(who) {
  if (isChild(who)) {
    return "title-" + (state.kids[+who.slice(3)].f ? "daughter" : "son");
  }
  return who === "queen" && state.king.f ? null : "title-" + who;
}

// Children grow up on the wall as well.
function heightOf(who) {
  return isChild(who) ? Math.min(1, 0.55 + state.kids[+who.slice(3)].age * 0.025) : 1;
}

// Keeps each drawing, so the wall never blinks when the numbers on the screen change.
function drawing(who, name, className) {
  const key = who + " " + name;
  if (!drawings.has(key)) {
    const picture = courtPicture(name);
    if (!picture) {
      return null;
    }
    const canvas = make("canvas", className);
    canvas.width = picture.naturalWidth;
    canvas.height = picture.naturalHeight;
    canvas.getContext("2d").drawImage(picture, 0, 0);
    canvas.style.setProperty("--part", picture.naturalHeight / 440);
    drawings.set(key, canvas);
  }
  return drawings.get(key);
}

// One person on the wall, or null while the pictures aren't there. Somebody who can't be seen now has lost their paint.
export function carvedPerson(who, label, seen) {
  const figure = drawing(who, figureName(who) + (seen ? "-bare" : ""), "figure");
  if (!figure) {
    return null;
  }
  figure.style.setProperty("--grown", heightOf(who));
  const niche = make("span", "niche");
  niche.append(figure);
  const parts = [niche];
  const title = titleName(who) && drawing(who, titleName(who), "signs");
  parts.push(title || make("span", "signs"));
  const name = make("span", "carvedname", label);
  parts.push(name);
  return { parts, name, colour: who === "queen" || isChild(who) ? BLUE : RED };
}

// Groups everybody the way a tomb wall would: those who govern, those who serve the palace, and the family.
export function inRegisters(everybody, makeButton) {
  const registers = [
    ["court", (who) => ["priest", "general", "governor", "vizier"].includes(who)],
    ["household", (who) => ["doctor", "eyes", "scribe", "trader"].includes(who)],
    ["family", (who) => who === "queen" || isChild(who)],
  ];
  return registers.map(([name, belongs]) => {
    const register = make("div", "register " + name);
    register.append(...everybody.filter(belongs).map(makeButton));
    return register;
  });
}

// Cuts the names into the stone. They have to be on the page first, to know their size.
export function carveNames(people) {
  for (const { name, colour } of people) {
    carveText(name, { rgb: colour, keep: 1, fat: 0.02, mid: 1 });
  }
}
