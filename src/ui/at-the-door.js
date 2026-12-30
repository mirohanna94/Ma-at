// The people who want to see the pharaoh. Their faces stand in a lintel at the top of the screen, and nothing opens until it
// is pressed. Then a stone says who they are and what they want, and each of them is let in or left to somebody else.
import { stillWaiting, line, whoWaits } from "../audience/line.js";
import { decidesAlone, handOver, standInFor } from "../audience/stand-in.js";
import { LINE } from "../audience/text.js";
import { addCarving } from "../art/carved-face.js";
import { drawFace } from "../art/faces.js";
import { carvedFace } from "../art/forty-faces.js";
import { groundFor, pieceOfStone } from "../art/grounds.js";
import { byId, make } from "../lib/dom.js";
import { nameOfPost } from "../rules/people-names.js";
import { state } from "../rules/state.js";
import { monthsLeft } from "../rules/time.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { inWords } from "../text/childhood.js";
import { carveHeading, makeStone } from "./big-stone.js";
import { refreshHud, seeAtCourt } from "./hud.js";
import { personFor, say } from "./people.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";
import { readyPicture } from "./wall-picture.js";

const MOST_FACES = 5;
const ROOM = 12; // around the lintel
const LONGEST_WORDS = 260;
const TOO_SHORT = 70; // to say what somebody wants

const capital = (text) => text[0].toUpperCase() + text.slice(1);
const many = (text) => text.replace("{N}", capital(inWords(line.length)));
const vizier = () => nameOfPost("vizier");

export function whoIsStillThere() {
  const count = stillWaiting().length;
  return count ? many(count > 1 ? LINE.hintMany : LINE.hintOne).replace("{name}", vizier()) : "";
}

// A small piece of stone with somebody's face on it, ready to be drawn.
async function smallPortrait(who, mood) {
  const person = personFor(who);
  const piece = make("span", "stonepiece");
  const face = carvedFace(who, person, mood);
  const picture = face && (await readyPicture(face));
  if (picture) {
    const copy = picture.cloneNode();
    copy.className = "face real";
    copy.decoding = "sync";
    piece.append(copy);
  } else {
    addCarving();
    piece.innerHTML = drawFace(person.look, mood, { carved: true });
  }
  piece.dataset.ground = groundFor(who, person.n);
  piece.style.setProperty("--piece", pieceOfStone(person.n, state.turn));
  return piece;
}

const portraits = new WeakMap(); // by visitor, so that nobody is drawn twice
function portraitOf(visitor) {
  if (!portraits.has(visitor)) {
    portraits.set(
      visitor,
      smallPortrait(whoWaits(visitor), visitor.scene.asker ? "calm" : visitor.scene.mood),
    );
  }
  return portraits.get(visitor);
}

// ---------- The lintel ----------

let shown = [];

// It appears once every face on it can be drawn, so that none of them comes late.
export async function showWhoWaits() {
  const box = byId("line");
  const visitors = state.childhood || (state.away && state.away.king) ? [] : [...stillWaiting()];
  const same = visitors.length === shown.length && visitors.every((visitor, at) => visitor === shown[at]);
  if (same) {
    placeLintel();
    return;
  }
  const before = shown;
  shown = visitors;
  if (!visitors.length) {
    box.hidden = true;
    byId("news").style.top = "";
    return;
  }
  const faces = await Promise.all(visitors.slice(0, MOST_FACES).map(portraitOf));
  if (shown !== visitors) {
    return; // somebody has come or gone in the meantime
  }
  const newcomers = visitors.filter((visitor) => !before.includes(visitor));
  faces.forEach((face, at) => {
    const place = newcomers.indexOf(visitors[at]);
    face.classList.toggle("new", place >= 0);
    face.style.animationDelay = place * 0.18 + "s";
  });
  const words = visitors.length > 1 ? many(LINE.many) : LINE.one;
  box.replaceChildren(...faces, make("span", "says", words));
  box.hidden = false;
  placeLintel();
}

// Between the two corners if there is room, and otherwise under the left one, with the news below it.
function placeLintel() {
  const box = byId("line");
  if (box.hidden || byId("hud").hidden) {
    return;
  }
  const who = byId("who").getBoundingClientRect();
  const free = byId("res").getBoundingClientRect().left - who.right;
  const fits = free > box.offsetWidth + 2 * ROOM;
  box.classList.toggle("under", !fits); // there is no room for it in front of the wall of the court
  box.style.left = (fits ? who.right + (free - box.offsetWidth) / 2 : who.left) + "px";
  box.style.top = (fits ? who.top : who.bottom + ROOM / 2) + "px";
  byId("news").style.top = fits ? "" : who.bottom + box.offsetHeight + ROOM + "px";
}

// ---------- The stone ----------

const isWoman = (who, person) =>
  who === "queen" ? !state.king.f : !!person.f || ["girl", "queen"].includes(person.look?.hat);

const firstWords = (text) => {
  const sentences = text.match(/[^.?!]+[.?!]+(?=\s|$)/g) || [text];
  let words = sentences.shift().trim();
  while (
    sentences.length &&
    (words + sentences[0]).length < (words.length < TOO_SHORT ? LONGEST_WORDS : LONGEST_WORDS / 2)
  ) {
    words += " " + sentences.shift().trim();
  }
  return words;
};

function whatTheyWant({ about, text, unseen }) {
  if (Array.isArray(about)) {
    return about.map((item) => item + ".");
  }
  const words = inUnits(say(about || firstWords(text)));
  return [about || unseen ? words : `“${words}”`];
}

const close = () => (byId("door").hidden = true);

// Lets somebody in. A person from court who has asked for time is given a month, as if they had been picked at the wall.
async function letIn(visitor) {
  close();
  const { scene } = visitor;
  line.splice(line.indexOf(visitor), 1);
  if (scene.asker && monthsLeft() && !state.seen[scene.asker]) {
    await seeAtCourt(scene.asker);
    return;
  }
  refreshHud();
  state.q.push({ ...scene, waits: 0 });
  runQueue();
}

function leaveThem(visitors) {
  visitors.forEach((visitor) => line.includes(visitor) && handOver(visitor));
  refreshHud();
  if (state.q.length) {
    close(); // what was decided has led to something that can't wait
    runQueue();
    return;
  }
  saveGame();
  if (line.length) {
    fillStone();
  } else {
    close();
  }
}

function button(text, act, small) {
  const element = make("button");
  element.type = "button";
  const label = make("span", "label", text);
  if (small) {
    label.append(make("small", "", small));
  }
  element.append(label);
  element.onclick = act;
  return element;
}

async function rowFor(visitor) {
  const { scene } = visitor;
  const who = whoWaits(visitor);
  const person = personFor(who);
  const word = isWoman(who, person) ? "she" : "he";
  const row = make("li", "visitor");
  const words = make("div");
  const name = make("b", "", person.n);
  words.append(name, make("small", "", person.r || ""));
  words.append(...whatTheyWant(scene).map((line) => make("p", "", line)));
  const answers = make("div", "answers");
  const month = scene.asker && monthsLeft() && !state.seen[scene.asker];
  answers.append(
    button(
      scene.kind === "matters" ? LINE.judge : LINE.bring[word],
      () => letIn(visitor),
      month ? LINE.month : "",
    ),
    button(
      decidesAlone(who) ? LINE.alone[word] : LINE.leave.replace("{name}", nameOfPost(standInFor(who))),
      () => leaveThem([visitor]),
    ),
  );
  const portrait = (await portraitOf(visitor)).cloneNode(true);
  portrait.className = "stonepiece";
  row.append(portrait, words, answers);
  return row;
}

async function fillStone() {
  const stone = byId("door");
  const rows = await Promise.all(stillWaiting().map(rowFor));
  const heading = make("h2", "", LINE.title);
  heading.id = "doorq";
  const list = make("ul");
  list.append(...rows);
  const foot = make("div", "foot");
  if (line.length > 1) {
    foot.append(button(LINE.all, () => leaveThem([...line])));
  }
  foot.append(button(LINE.back, close));
  const inside = make("div", "p");
  inside.append(heading, list, foot);
  const settled = (state.seenTo || []).filter((entry) => entry.turn >= state.turn - 1).reverse();
  if (settled.length) {
    const seenTo = make("ul", "seento");
    seenTo.append(...settled.map((entry) => make("li", "", inUnits(say(entry.what)))));
    inside.append(make("h3", "", LINE.seenTo), seenTo);
  }
  const face = make("div", "t");
  face.append(make("div", "band"), inside);
  stone.replaceChildren(face);
  stone.hidden = false;
  carveHeading(stone);
}

export function setUpTheDoor() {
  const stone = byId("door");
  makeStone(stone);
  addEventListener("resize", placeLintel);
  byId("line").onclick = () => {
    if (busy) {
      return;
    }
    sound.start();
    sound.sfx("page");
    byId("info").hidden = true;
    fillStone();
  };
  stone.addEventListener("click", (event) => event.target === stone && close());
  addEventListener("keydown", (event) => event.key === "Escape" && !stone.hidden && close());
}
