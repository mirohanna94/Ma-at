// The four standing stones in the court, on the page. Going there is in stones-visit.js. You can look at one, two or all four of them, and whoever at court wants
// something looks out from behind the stone they care about. banner-wall.js fills the stones with the season's work.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { agendasNow } from "../rules/agendas.js";
import { state } from "../rules/state.js";
import { goToWarButton } from "./go-to-war.js";
import { STONES } from "../text/agendas.js";
import { carveText } from "./carving.js";
import { DOORWAYS_TAKE, hasDoorways, showDoorways } from "./court-doors.js";
import { personFor, TITLES } from "./people.js";

const RED = [150, 40, 20];
const NARROW = 760;
const WHEEL_RESTS = 550; // one turn of the wheel is one step, however long it spins
const PINCH = [0.8, 1.25];
const SWIPE = 50;

let shown = 4; // how many stones can be seen: 1, 2 or 4
let focus = 0; // the stone that was looked at last
let draw = () => {};

export const stonesShown = () => shown;
export const isNarrow = () => innerWidth < NARROW;
const first = () => (shown === 4 ? 0 : shown === 2 ? Math.min(focus, STONES.length - 2) : focus);
export const isInView = (index) => index >= first() && index < first() + shown;

export function lookAt(howMany, index = focus) {
  shown = howMany;
  focus = Math.max(0, Math.min(STONES.length - 1, index));
  draw();
}
export const stepCloser = (index = focus) => shown > 1 && lookAt(shown / 2, index);
export const stepBack = () => shown < 4 && lookAt(shown * 2);

// Where each stone stands on the page: [left, top, width, height] in pixels.
export function places() {
  const aside = shown === 4 && hasDoorways() ? DOORWAYS_TAKE : 0;
  const width = innerWidth - 2 * aside;
  const height = byId("room").clientHeight;
  const narrow = isNarrow();
  const low = height < 420; // a phone on its side
  if (shown === 4 && narrow) {
    const [above, heads] = [46, Math.min(56, height * 0.1)];
    const each = (height - above) / 2;
    const wide = (width - 30) / 2;
    return STONES.map((_, index) => [
      10 + (index % 2) * (wide + 10),
      above + Math.floor(index / 2) * each + heads,
      wide,
      each - heads - 6,
    ]);
  }
  const heads = low ? 62 : narrow ? 146 : shown === 4 ? 138 : 150;
  const gap = narrow ? 10 : aside ? 14 : 28;
  const peek = shown === 4 ? 0 : narrow ? 16 : 52;
  const wide = Math.min({ 1: 660, 2: 500, 4: 330 }[shown], (width - 2 * peek - (shown + 1) * gap) / shown);
  const start = aside + (width - shown * wide - (shown - 1) * gap) / 2;
  return STONES.map((_, index) => {
    const steps = index - first();
    let left = start + steps * (wide + gap);
    // The others are still there, and their edges show at the sides.
    if (steps < 0) {
      left = Math.min(left, peek - wide - (-steps - 1) * (wide + gap));
    } else if (steps >= shown) {
      left = Math.max(left, width - peek + (steps - shown) * (wide + gap));
    }
    return [left, heads, wide, height - heads];
  });
}

// Makes what is on a stone smaller, step by step, until all of it fits. What each step does is in court-stones.css. A stone
// can still be on its way to its new size, so it's measured at the size that it will have.
const TIGHTER = ["tight-1", "tight-2", "tight-3", "tight-4", "tight-5"];

function fitJobs(stele, width, height) {
  const slab = stele.querySelector(".slab");
  const stone = slab.querySelector(".in");
  const bottomOf = (part) => part.getBoundingClientRect().bottom;
  const allSeen = (job) =>
    [...job.querySelectorAll("h4, small, .banner")].every((part) => bottomOf(part) <= bottomOf(job) + 1);
  const fits = () =>
    stone.scrollHeight <= stone.clientHeight + 1 && [...stone.querySelectorAll(".job")].every(allSeen);
  Object.assign(slab.style, { width: width + "px", height: height + "px" });
  stone.classList.remove(...TIGHTER);
  for (const step of TIGHTER) {
    if (fits()) {
      break;
    }
    stone.classList.add(step);
  }
  Object.assign(slab.style, { width: "", height: "" });
}

// Puts the stones where they belong. What is on them comes from `fill(index)`, which gives back elements.
export function showStones(fill) {
  const room = byId("room");
  if (!room.querySelector(".stele")) {
    byId("steles").append(
      ...STONES.map((_, index) => {
        const stele = make("div", "stele");
        stele.dataset.stone = index;
        const slab = make("div", "slab");
        slab.append(make("div", "in"));
        stele.append(make("div", "behind"), slab);
        return stele;
      }),
    );
  }
  byId("work").dataset.shown = shown;
  showDoorways(shown === 4 && hasDoorways());
  const agendas = agendasNow();
  const where = places();
  STONES.forEach((stone, index) => {
    const stele = byId("steles").children[index];
    const [left, top, width, height] = where[index];
    Object.assign(stele.style, {
      left: left + "px",
      top: top + "px",
      width: width + "px",
      height: height + "px",
    });
    stele.classList.toggle("aside", !isInView(index));
    const name = make("h2");
    name.append(make("span", "", stone.n));
    stele
      .querySelector(".in")
      .replaceChildren(name, ...fill(index), ...(stone.n === "War" ? [goToWarButton()] : []));
    stele
      .querySelector(".behind")
      .replaceChildren(...peopleBehind(agendas.filter((agenda) => agenda.stone === stone.n)));
    fitJobs(stele, width, height);
    carveText(name.firstChild, { rgb: RED, keep: 0.9, fat: 0.01 });
  });
  byId("closer").disabled = shown === 1;
  byId("further").disabled = shown === 4;
}

function peopleBehind(agendas) {
  return agendas.map(({ who, crews, line }, index) => {
    const { n, look } = personFor(who);
    const person = make("div", "person " + (agendas.length === 1 ? "alone" : index ? "right" : "left"));
    const face = make("button", "looks stays");
    face.type = "button";
    face.dataset.who = who;
    face.title = `${n}, ${TITLES[who]}`;
    face.setAttribute("aria-label", face.title);
    face.innerHTML = drawFace(look, ["hurt", "calm", "pleased"][Math.min(2, crews)]);
    const words = make("p");
    words.append(make("b", "", n), make("span", "", line));
    person.append(face, words);
    return person;
  });
}

export const lineOf = (who) => agendasNow().find((agenda) => agenda.who === who)?.line;

// A phone starts at one stone, because four are too small there to work on.
export function enterTheCourt() {
  shown = isNarrow() && !state.childhood ? 1 : 4;
  focus = 0;
}

// The wheel, two fingers, a swipe, the keys and the two buttons. `redraw` shows the wall again.
export function setUpStones(redraw) {
  draw = redraw;
  const room = byId("room");
  const stoneUnder = (event) => {
    const stele = event.target.closest?.(".stele");
    return stele ? +stele.dataset.stone : focus;
  };
  byId("closer").onclick = () => stepCloser();
  byId("further").onclick = stepBack;

  let restsUntil = 0;
  room.addEventListener(
    "wheel",
    (event) => {
      if (event.target.closest?.(".tight-5")) {
        return; // the wheel moves what is on this stone
      }
      event.preventDefault();
      if (event.timeStamp < restsUntil || Math.abs(event.deltaY) < 4) {
        return;
      }
      restsUntil = event.timeStamp + WHEEL_RESTS;
      (event.deltaY < 0 ? () => stepCloser(stoneUnder(event)) : stepBack)();
    },
    { passive: false },
  );

  let apart = 0;
  let from = null;
  const between = ([one, other]) => Math.hypot(one.clientX - other.clientX, one.clientY - other.clientY);
  room.addEventListener(
    "touchstart",
    (event) => {
      apart = event.touches.length === 2 ? between(event.touches) : 0;
      from = event.touches.length === 1 && !event.target.closest(".banner") ? event.touches[0].clientX : null;
    },
    { passive: true },
  );
  room.addEventListener(
    "touchmove",
    (event) => {
      if (!apart || event.touches.length !== 2) {
        return;
      }
      const change = between(event.touches) / apart;
      if (change < PINCH[0]) {
        apart = 0;
        stepBack();
      } else if (change > PINCH[1]) {
        apart = 0;
        stepCloser(stoneUnder(event));
      }
    },
    { passive: true },
  );
  room.addEventListener("touchend", (event) => {
    const moved = from === null ? 0 : event.changedTouches[0].clientX - from;
    from = null;
    if (shown < 4 && Math.abs(moved) > SWIPE) {
      event.preventDefault(); // so that it isn't a tap as well
      lookAt(shown, first() + (moved < 0 ? 1 : -1));
    }
  });
  addEventListener("keydown", (event) => {
    if (byId("work").hidden) {
      return;
    }
    if (shown < 4 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      lookAt(shown, first() + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  // When the window or the strip at the bottom changes its size, the stones have to be cut to fit again.
  new ResizeObserver(() => !byId("work").hidden && draw()).observe(room);
}
