// The scribe's tablet in the top corner: a whitewashed board with five things from the stores painted on it. When a season has
// passed, the scribe's hand reaches in, washes it clean and writes it again, and when one amount changes only that one is
// rubbed out. Point at a thing to hear about it, and press it to have something else written there.
// The board is a real one, about four thousand years old: tools/scribes-tablet/README.md.
import { goodsIcon } from "../art/goods-icons.js";
import { byId, make } from "../lib/dom.js";
import { TO_BUILD } from "../rules/boats.js";
import { guessAt, SCRIBES_USE, storesAreCounted } from "../rules/papyrus.js";
import { state } from "../rules/state.js";
import {
  amountHeld,
  comingByBoat,
  needsCounting,
  notOnTablet,
  onTablet,
  papyrusRunsOut,
  writeInstead,
} from "../rules/stores.js";
import { stoneNeeded } from "../rules/towns.js";
import { forecastHarvest, grainEaten } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { amountOf, hundredsOfSacks, unitOf } from "../text/amounts.js";
import { BUILDINGS } from "../text/places.js";
import { TABLET } from "../text/tablet.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";

const LITTLE_GRAIN = 8;
const COUNTED_BY_ONE = ["workers", "weapons", "horses"]; // the others have units of their own
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// ---------- what is written ----------
const inStore = (thing, amount) =>
  thing === "grain"
    ? hundredsOfSacks(amount)
    : COUNTED_BY_ONE.includes(thing)
      ? Math.round(amount).toLocaleString("en")
      : amountOf(thing, amount);
const guessed = (thing, amount) => guessAt(thing, Number(inStore(thing, amount).replaceAll(",", "")));
const isGuess = (thing, amount) => needsCounting(thing) && !storesAreCounted() && amount > 0;
const grainLeft = () =>
  Math.max(0, state.grain - grainEaten() + (state.season === 2 ? forecastHarvest() : 0));

function shownFor(thing) {
  const amount = amountHeld(thing);
  return isGuess(thing, amount) ? "~" + guessed(thing, amount).toLocaleString("en") : inStore(thing, amount);
}

function wordsFor(thing) {
  const amount = amountHeld(thing);
  const uses =
    TABLET.uses[thing] &&
    fill(TABLET.uses[thing], {
      temple: amountOf("stone", BUILDINGS.temple.c * stoneNeeded()),
      used: amountOf("papyrus", SCRIBES_USE),
      boat: amountOf("cedar", TO_BUILD.cedar),
    });
  if (isGuess(thing, amount)) {
    const guess = guessed(thing, amount) * (thing === "grain" ? 100 : 1);
    const facts = { amount: guess.toLocaleString("en"), unit: thing !== "weapons" && unitOf(thing), thing };
    return [fill(thing === "weapons" ? TABLET.guessWeapons : TABLET.guess, facts), uses ?? TABLET.rope].join(
      " ",
    );
  }
  const shown = inStore(thing, amount);
  if (thing === "grain") {
    return fill(TABLET.grain, { amount: amountOf(thing, amount), left: amountOf(thing, grainLeft()) });
  }
  if (thing === "workers") {
    const extra = (state.guests + (state.called || 0)) * 100;
    return fill(extra ? TABLET.workersToo : TABLET.workers, {
      amount: shown,
      extra: extra.toLocaleString("en"),
    });
  }
  if (thing === "horses") {
    return fill(amount === 1 ? TABLET.horses.one : TABLET.horses.many, { amount: shown }) + " " + uses;
  }
  const coming = COUNTED_BY_ONE.includes(thing) ? 0 : comingByBoat(thing);
  return [
    thing === "weapons"
      ? fill(TABLET.weapons, { amount: shown })
      : fill(TABLET.have, { amount: shown, unit: unitOf(thing), thing }),
    ...(coming >= 0.1 ? [fill(TABLET.coming, { amount: amountOf(thing, coming) })] : []),
    uses,
  ].join(" ");
}

const isLow = (thing) =>
  thing === "grain" ? grainLeft() < LITTLE_GRAIN : thing === "papyrus" && papyrusRunsOut();

// The count of grain, for the lesson that points at it. The tablet itself may still be being written.
export const grainShown = () => shownFor("grain");

function inkFor(thing) {
  const ink = make("div", "ink" + (isLow(thing) ? " low" : ""));
  const amount = make("p");
  amount.append(make("b", "", shownFor(thing)));
  if (thing === "grain") {
    amount.append(goodsIcon("rope"));
  }
  ink.append(goodsIcon(thing), amount);
  return ink;
}
const lookOf = (thing) => [thing, shownFor(thing), isLow(thing)].join();

// ---------- the board ----------
const PLACES = [0, 1, 2, 3, 4];
let written = null; // what stands on the board now, place by place
let season = ""; // the season it was written in
let working = false;
let openAt = null; // the place whose question is on the other board
const seasonNow = () => state.turn + "/" + state.reign + "/" + !!state.childhood;
const cellAt = (place) => byId("res").querySelectorAll(".written")[place];

function setUp() {
  const board = byId("res");
  board.replaceChildren(
    ...PLACES.map((place) => {
      const cell = make("button", "written");
      cell.type = "button";
      cell.append(make("div", "ink"), make("span", "says"));
      cell.onclick = () => (openAt === place ? putAway() : ask(place));
      return cell;
    }),
    make("div", "wet"),
    make("div", "hand"),
    make("div", "otherboard"),
  );
  const other = board.querySelector(".otherboard");
  other.hidden = true;
  addEventListener("pointerdown", (event) => openAt !== null && !board.contains(event.target) && putAway());
  addEventListener("keydown", (event) => event.key === "Escape" && openAt !== null && putAway());
}

export function showTablet() {
  if (!byId("res").querySelector(".written")) {
    setUp();
  }
  onTablet().forEach((thing, place) => {
    const cell = cellAt(place);
    const words = wordsFor(thing);
    cell.dataset.of = thing;
    cell.setAttribute("aria-label", words);
    cell.querySelector(".says").textContent = words;
  });
  if (openAt !== null) {
    ask(openAt);
  }
  bringUpToDate();
}

// ---------- the scribe's hand ----------
const wait = (time) => new Promise((done) => setTimeout(done, time));
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
const canBeSeen = () => {
  const top = byId("top");
  return (
    !byId("hud").hidden && !byId("res").hidden && getComputedStyle(top).opacity > 0.5 && !document.hidden
  );
};
const WASH = 1150;
const COMES = 260;
const WRITES = 420; // one thing and its amount

const inkIn = (place) => cellAt(place).querySelector(".ink:not(.old)");
// Whatever is true by now is what gets written.
function writeAt(place) {
  const thing = onTablet()[place];
  const ink = inkFor(thing);
  inkIn(place).replaceWith(ink);
  written[place] = lookOf(thing);
  return ink;
}
function writeAll() {
  written = [];
  season = seasonNow();
  PLACES.forEach(writeAt);
}

async function bringUpToDate() {
  if (working) {
    return; // it looks again before it stops
  }
  // The first time you see it, and in a new life, it has been written already.
  if (!written || quiet.matches || window.__fast || seasonNow().split("/")[2] !== season.split("/")[2]) {
    writeAll();
    return;
  }
  working = true;
  try {
    for (;;) {
      const allOfIt = season !== seasonNow();
      const places = PLACES.filter((place) => allOfIt || written[place] !== lookOf(onTablet()[place]));
      if (!places.length) {
        return;
      }
      if (!canBeSeen()) {
        await wait(300);
        continue;
      }
      season = seasonNow();
      // While he is still learning, only the grain is on it.
      const [hidden, seen] = [false, true].map((is) =>
        places.filter((one) => !!cellAt(one).offsetWidth === is),
      );
      hidden.forEach(writeAt);
      if (seen.length) {
        await wash(seen);
        await write(seen);
      }
    }
  } finally {
    working = false;
  }
}

const middleOf = (place) => {
  const cell = cellAt(place);
  return { x: cell.offsetLeft + cell.offsetWidth / 2, y: cell.offsetTop + cell.offsetHeight / 2 };
};
const ABOVE = -230;
const at = (x, y, turn = 0) => `translate(${x}px, ${y}px) rotate(${turn}deg)`;

function holding(what) {
  const hand = byId("res").querySelector(".hand");
  hand.className = "hand with-" + what;
  return hand;
}

async function wash(places) {
  const [first, last] = [middleOf(places[0]), middleOf(places.at(-1))];
  const wide = cellAt(places[0]).offsetWidth / 2;
  const tall = cellAt(places[0]).offsetHeight;
  const [from, to] = [first.x - wide * 0.7, last.x + wide * 0.7];
  const time = places.length > 1 ? WASH : 480;
  const hand = holding("cloth");
  const rubs = places.length > 1 ? 5 : 2;
  const over = Array.from({ length: rubs * 2 + 1 }, (_, i) => ({
    transform: at(
      from + ((to - from) * i) / (rubs * 2),
      first.y + (i % 2 ? 0.2 : -0.16) * tall,
      i % 2 ? 4 : -4,
    ),
    offset: 0.18 + (0.64 * i) / (rubs * 2),
    easing: "ease-in-out",
  }));
  const whole = time / 0.64;
  hand.animate(
    [
      { transform: at(from - 14, ABOVE, -9), easing: "ease-out" },
      ...over,
      { transform: at(to + 14, ABOVE, 9), easing: "ease-in" },
    ],
    whole,
  );
  const wet = byId("res").querySelector(".wet");
  wet.style.left = Math.max(6, from - 8) + "px";
  wet.style.width = to - from + 16 + "px";
  wet.animate(
    [
      { opacity: 1, clipPath: "inset(0 100% 0 0)" },
      { opacity: 1, clipPath: "inset(0 0% 0 0)", offset: 0.28 },
      { opacity: 0, clipPath: "inset(0 0% 0 0)" },
    ],
    { duration: time * 3.4, delay: whole * 0.18, fill: "backwards" },
  );
  for (const place of places) {
    const old = inkIn(place);
    old.classList.add("old");
    const blank = make("div", "ink");
    old.after(blank);
    const reached = whole * 0.18 + time * ((middleOf(place).x - from) / Math.max(1, to - from));
    // Most of the ink comes off at once, and what soaked into the whitewash goes as it dries.
    old
      .animate(
        [
          { opacity: 1, filter: "none", transform: "none" },
          { opacity: 0.42, filter: "blur(1.2px)", transform: "translate(5px, 2px)", offset: 0.05 },
          { opacity: 0.17, filter: "blur(1.8px)", transform: "translate(3px, -1px)", offset: 0.1 },
          { opacity: 0, filter: "blur(2px)", transform: "translate(3px, -1px)" },
        ],
        { duration: 4200, delay: Math.max(0, reached - 90), fill: "both" },
      )
      .finished.then(() => old.remove());
  }
  await wait(whole);
}

async function write(places) {
  const hand = holding("pen");
  const spots = places.map(middleOf);
  const cell = cellAt(places[0]);
  const inARow = cell.offsetWidth > cell.offsetHeight * 1.5; // the number is beside the picture, or under it
  const time = COMES * 2 + places.length * WRITES;
  const steps = [{ transform: at(spots[0].x - 10, ABOVE, 6), easing: "ease-out", offset: 0 }];
  spots.forEach(({ x, y }, index) => {
    const start = COMES + index * WRITES;
    // A few strokes for the picture, and then along the number. In parts of the cell, from its middle.
    const strokes = inARow
      ? [
          [-0.36, -0.2, 0],
          [-0.18, -0.1, 0.14],
          [-0.34, 0.06, 0.28],
          [-0.2, 0.2, 0.42],
          [0, 0.12, 0.54],
          [0.1, 0.02, 0.64],
          [0.2, 0.14, 0.76],
          [0.34, 0.04, 0.88],
        ]
      : [
          [-0.15, -0.23, 0],
          [0.13, -0.13, 0.14],
          [-0.11, -0.04, 0.28],
          [0.11, 0.03, 0.42],
          [-0.19, 0.3, 0.54],
          [-0.06, 0.24, 0.64],
          [0.06, 0.33, 0.76],
          [0.19, 0.26, 0.88],
        ];
    strokes.forEach(([across, down, part]) =>
      steps.push({
        transform: at(x + across * cell.offsetWidth, y + down * cell.offsetHeight, across * 16),
        offset: (start + part * WRITES) / time,
        easing: "ease-in-out",
      }),
    );
  });
  steps.push({ transform: at(spots.at(-1).x + 26, ABOVE, 8), offset: 1 });
  hand.animate(steps, time);
  await wait(COMES);
  for (const place of places) {
    const ink = writeAt(place);
    const appear = (part, delay, duration) =>
      part.animate([{ clipPath: "inset(-4px 100% -4px -4px)" }, { clipPath: "inset(-4px -4px -4px -4px)" }], {
        duration,
        delay,
        fill: "backwards",
      });
    appear(ink.querySelector(".goods"), 0, WRITES * 0.5);
    appear(ink.querySelector("p"), WRITES * 0.5, WRITES * 0.42);
    await wait(WRITES);
  }
  await wait(COMES);
}

// ---------- choosing something else ----------
function putAway() {
  openAt = null;
  byId("res").classList.remove("asking");
  byId("res").querySelector(".otherboard").hidden = true;
  PLACES.forEach((place) => cellAt(place).removeAttribute("aria-expanded"));
}

function ask(place) {
  const thing = onTablet()[place];
  const other = byId("res").querySelector(".otherboard");
  if (openAt !== place) {
    sound.sfx("page");
  }
  openAt = place;
  PLACES.forEach((one) => cellAt(one).setAttribute("aria-expanded", String(one === place)));
  byId("res").classList.add("asking");
  const others = state.childhood ? [] : notOnTablet();
  const choices = make("div", "choices");
  choices.append(
    ...others.map((one) => {
      const choice = make("button", "choice");
      choice.type = "button";
      choice.title = wordsFor(one);
      choice.append(inkFor(one), make("small", "", TABLET.names[one]));
      choice.onclick = () => {
        sound.sfx("drop");
        writeInstead(thing, one);
        putAway();
        showTablet();
        if (!busy) {
          saveGame();
        }
      };
      return choice;
    }),
  );
  other.replaceChildren(
    make("p", "about", wordsFor(thing)),
    ...(others.length ? [make("p", "question", TABLET.instead), choices] : []),
  );
  other.hidden = false;
}
