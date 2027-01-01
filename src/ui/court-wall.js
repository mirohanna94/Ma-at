// The people in the court menu, carved and painted on one stone wall. The pictures are in public/court/, made by
// tools/carve-walls/court_figures.py. Each place has a few figures that take turns when somebody new comes.
import { byId, make } from "../lib/dom.js";
import { homeName } from "../palace/name.js";
import { figureFor } from "../rules/court-figures.js";
import { state } from "../rules/state.js";
import { boatOfReign } from "../text/court-wall.js";
import { carveWords } from "./big-stone.js";
import { carveText } from "./carving.js";
import { courtPicture } from "./wall-picture.js";
import { evenRows, mostInARow } from "./wall-rows.js";

const BLUE = [24, 66, 124]; // the royal family, as behind their portraits
const RED = [140, 38, 20];
const BROWN = [92, 50, 20];

// The ways out at the foot of the wall: what each button shows, how tall it is next to somebody on the wall, and what it says.
const WAYS = {
  walk: { picture: () => "palace", tall: 0.95, words: () => "Walk through " + homeName() },
  sail: { picture: () => boatOfReign(state.reign), tall: 0.95, words: () => "Set sail" },
  toscribe: { picture: () => "scrolls", tall: 0.72, words: () => "Give orders" },
  night: { picture: () => "moon", tall: 0.66, words: () => "Slip out tonight" },
};
const TALLEST_WAY = Math.max(...Object.values(WAYS).map(({ tall }) => tall));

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
  return figureFor(who);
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
function drawing(who, name, className, menu = "court") {
  const key = [menu, who, name].join(" ");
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

// Just the figure, standing on a line in another menu.
export function standingFigure(who, menu) {
  const figure = drawing(who, figureName(who), "figure", menu);
  if (!figure) {
    return null;
  }
  const niche = make("span", "niche");
  niche.append(figure);
  return niche;
}

// The palace, the pharaoh's boat, the scrolls and the moon at the foot of the wall. Whatever can't be done now loses its paint.
export function carvedWays() {
  byId("waysout").style.setProperty("--tallest", TALLEST_WAY);
  for (const [id, { picture, tall, words }] of Object.entries(WAYS)) {
    const button = byId(id);
    const carved = drawing(id, picture() + (button.disabled ? "-bare" : ""), "way");
    const label = make("span", "wayname", words());
    const stands = make("span", "stands");
    if (carved) {
      carved.style.setProperty("--tall", tall);
      stands.append(carved);
    }
    button.replaceChildren(...(carved ? [stands] : []), label);
    if (!button.hidden) {
      carveWords(label, { rgb: RED, keep: 1, fat: 0.02, mid: 1 });
    }
  }
}

// The rows of the wall: those who govern first, then those who serve the palace, and the family last.
const WALL_ORDER = ["priest", "general", "governor", "vizier", "doctor", "eyes", "scribe", "trader", "medjay", "queen"];

export function inRegisters(everybody, makeButton) {
  const place = (who) => (isChild(who) ? WALL_ORDER.length : WALL_ORDER.indexOf(who));
  const inOrder = [...everybody].sort((one, other) => place(one) - place(other));
  return evenRows(inOrder, mostInARow(innerWidth, innerHeight)).map((row) => {
    const register = make("div", "register");
    register.append(...row.map(makeButton));
    const heights = [...register.querySelectorAll(".figure")].map(
      ({ style }) => style.getPropertyValue("--part") * style.getPropertyValue("--grown"),
    );
    register.style.setProperty("--tallest", Math.max(1, ...heights));
    return register;
  });
}

// Cuts the names into the stone. They have to be on the page first, to know their size.
export function carveNames(people) {
  for (const { name, colour } of people) {
    carveText(name, { rgb: colour, keep: 1, fat: 0.02, mid: 1 });
  }
}

// The words around the people, cut into the same stone.
export function carveSigns() {
  for (const element of byId("court").querySelectorAll("h3, .x")) {
    carveWords(element, { rgb: element.tagName === "H3" ? RED : BROWN, keep: 0.9, fat: 0.02 });
  }
}
