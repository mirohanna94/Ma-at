// The Sebayt: a book about the real Egypt, cut in stone. Pages open when somebody mentions the thing they are about, and
// stay open in every later game on this device. The scribe's stories don't: he has to tell them again in each game. The
// pages themselves are in src/text/sebayt.js.
//
// Each part of a page is marked the way an Egyptian wall was made. What is real is carved and painted, a good guess is carved
// but not painted, and what we made up is only the red sketch that came before the carving.
import { byId, make } from "../lib/dom.js";
import { FIRST_PAGES, isHidden, pageOfStory, pagesIn } from "../rules/sebayt.js";
import { sound } from "../sound/music.js";
import { BOOK, KINDS, PAGES, PARTS } from "../text/sebayt.js";
import { carveHeading, carveWords, makeStone } from "./big-stone.js";
import { carveText } from "./carving.js";
import { courtPicture, readyCourt, readyWall } from "./wall-picture.js";

const RED = [150, 40, 20];
const PAINTS = [
  [24, 82, 130],
  [150, 42, 22],
  [26, 104, 84],
];
const SAVED_AS = "maat-sebayt";

let met = new Set(FIRST_PAGES);
let unread = new Set();
let asked = 0; // counts the pages asked for, so that one still waiting for its picture doesn't open over a newer one

function keep() {
  try {
    localStorage.setItem(SAVED_AS, JSON.stringify({ met: [...met], unread: [...unread] }));
  } catch {
    // No room or no permission: the pages stay open until the game closes.
  }
}

function recall() {
  try {
    const kept = JSON.parse(localStorage.getItem(SAVED_AS));
    met = new Set([...FIRST_PAGES, ...(kept?.met || [])]);
    unread = new Set(kept?.unread || []);
  } catch {
    // Nothing kept, or it can't be read: begin with the first pages.
  }
}

export function meetPage(id) {
  if (met.has(id) || isHidden(id)) {
    return false;
  }
  met.add(id);
  unread.add(id);
  keep();
  return true;
}

// Opens the pages that these words bring up, and gives back the ones that are new. A story that the scribe has just told is
// always new, even if he told it in another game.
export function meetIn(text, who, story) {
  const told = pageOfStory(story);
  if (told) {
    met.delete(told);
  }
  return [...(told ? [told] : []), ...pagesIn(text, who)].filter(meetPage);
}

const isOpen = (page) => met.has(page.id) && !isHidden(page.id);

// A quiet line under the answers, the first time a page turns up.
export function pageLink(after, ids) {
  byId("insebayt")?.remove();
  const page = PAGES.find(({ id }) => id === ids[0]);
  if (!page) {
    return;
  }
  const link = make("button", "", "In the Sebayt: " + page.t);
  link.id = "insebayt";
  link.type = "button";
  link.onclick = () => {
    sound.sfx("page");
    openPage(page.id, close);
  };
  after.after(link);
}

export function showNewPages() {
  const count = PAGES.filter((page) => isOpen(page) && unread.has(page.id)).length;
  const button = byId("sebaytb");
  button.replaceChildren(make("span", "label", BOOK.title + (count ? " (" + count + " new)" : "")));
}

// The word sebayt, cut and painted down both sides of the wall, where there is room for it.
function columnOfSigns(side) {
  const column = make("div", "column " + side);
  column.setAttribute("aria-hidden", "true");
  column.append(...[...BOOK.signs.repeat(3)].map((sign) => make("i", "", sign)));
  return column;
}

function carveSigns(signs, keep) {
  [...signs.children].forEach((sign, index) =>
    carveText(sign, { rgb: PAINTS[index % 3], keep, fat: 0.03, mid: 1 }),
  );
}

function show(...parts) {
  const box = make("div", "t wall");
  const inside = make("div", "p");
  inside.append(...parts.filter(Boolean));
  box.append(make("div", "band"), inside, make("div", "band"));
  const stone = byId("sebayt");
  stone.replaceChildren(columnOfSigns("left"), box, columnOfSigns("right"));
  stone.hidden = false;
  stone.scrollTop = 0;
  carveHeading(stone);
  stone.querySelectorAll(".column, .signsofname").forEach((signs) => carveSigns(signs, 0.9));
  stone
    .querySelectorAll(".part h3, section.real h3")
    .forEach((heading) => carveWords(heading, { rgb: RED, keep: 1, fat: 0.02 }));
  stone
    .querySelectorAll("section.guess h3")
    .forEach((heading) => carveWords(heading, { rgb: [120, 78, 40], keep: 0.25, fat: 0.02 }));
  stone.querySelector("button").focus({ preventScroll: true });
}

function drawn(picture, className) {
  const canvas = make("canvas", className);
  canvas.width = picture.naturalWidth;
  canvas.height = picture.naturalHeight;
  canvas.getContext("2d", { willReadFrequently: true }).drawImage(picture, 0, 0);
  canvas.style.setProperty("--part", picture.naturalHeight / 440);
  return canvas;
}

// Keeps only the lines of a carved figure, in thin red paint.
function sketch(canvas) {
  const pen = canvas.getContext("2d");
  const pixels = pen.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  for (let at = 0; at < data.length; at += 4) {
    const light = (data[at] + data[at + 1] + data[at + 2]) / 3;
    const line = Math.max(0, Math.min(1, (118 - light) / 50));
    data[at] = 168;
    data[at + 1] = 44;
    data[at + 2] = 22;
    data[at + 3] *= line;
  }
  pen.putImageData(pixels, 0, 0);
  return canvas;
}

// The same scribe three times: painted, only carved, or only sketched.
function scribeFor(key) {
  const picture = courtPicture(key === "real" ? "scribe" : "scribe-bare");
  if (!picture) {
    return null;
  }
  const canvas = drawn(picture, "scribe");
  return key === "made" ? sketch(canvas) : canvas;
}

// A line of people standing on the ground, with the name of the part beside them.
function groundLine({ n, figures }) {
  const line = make("div", "part");
  const people = make("div", "standing");
  people.append(
    ...figures
      .map(courtPicture)
      .filter(Boolean)
      .map((picture) => drawn(picture, "figure")),
  );
  line.append(make("h3", "", n), people);
  return line;
}

// The three marks and what they mean.
function threeMarks() {
  const marks = make("div", "marks");
  marks.append(
    ...KINDS.map(({ key, n, look }) => {
      const mark = make("div", key);
      mark.append(...[scribeFor(key), make("b", "", n), make("span", "", look)].filter(Boolean));
      return mark;
    }),
  );
  return marks;
}

function button(text, className, act) {
  const made = make("button", className, text);
  made.type = "button";
  made.onclick = () => {
    sound.sfx("page");
    act();
  };
  return made;
}

function close() {
  asked++;
  byId("sebayt").hidden = true;
}

async function openList() {
  const mine = ++asked;
  await readyCourt();
  if (mine !== asked) {
    return;
  }
  const open = PAGES.filter(isOpen);
  const parts = Object.entries(PARTS).flatMap(([part, about]) => {
    const pages = open.filter((page) => page.part === part);
    if (!pages.length) {
      return [];
    }
    const list = make("div", "pages");
    list.append(
      ...pages.map((page) => {
        const choice = button(page.t, "page", () => openPage(page.id, openList));
        const line = make("div", "line");
        line.append(choice);
        if (unread.has(page.id)) {
          line.classList.add("new");
          line.append(make("span", "", "new"));
        }
        return line;
      }),
    );
    return [groundLine(about), list];
  });
  const signs = make("div", "signsofname");
  signs.setAttribute("aria-hidden", "true");
  signs.append(...[...BOOK.signs].map((sign) => make("i", "", sign)));
  show(
    make("h2", "", BOOK.title),
    signs,
    make("p", "about", BOOK.say),
    make("p", "about", BOOK.sub),
    threeMarks(),
    make("p", "about small", BOOK.key),
    ...parts,
    make("p", "about", open.length < PAGES.length ? BOOK.more : BOOK.allOpen),
    button("Close", "lk", close),
  );
}

// `back` is where the button at the bottom leads: to the list, or to the conversation that the page was opened from.
async function openPage(id, back) {
  const page = PAGES.find((item) => item.id === id);
  const mine = ++asked;
  const [wall] = await Promise.all([readyWall(page.wall), readyCourt()]);
  if (mine !== asked) {
    return;
  }
  unread.delete(id);
  keep();
  // A copy, because the conversation underneath may be showing the same wall.
  const picture = wall?.cloneNode();
  await picture?.decode().catch(() => {});
  if (mine !== asked) {
    return;
  }
  const sources = make("p", "from", "Checked in: ");
  page.from.forEach((source, index) => {
    const link = make("a", "", source.t);
    link.href = source.u;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    sources.append(index ? "; " : "", link);
  });
  show(
    make("h2", "", page.t),
    picture,
    ...KINDS.filter(({ key }) => page[key]).map(({ key, n }) => {
      const part = make("section", key);
      const words = make("div");
      words.append(make("h3", "", n), make("p", "", page[key]));
      part.append(...[scribeFor(key), words].filter(Boolean));
      return part;
    }),
    sources,
    button(back === openList ? "All pages" : "Back", "lk", back),
  );
}

export function setUpSebayt() {
  recall();
  makeStone(byId("sebayt"));
  byId("sebaytb").onclick = () => {
    byId("mpop").hidden = true;
    byId("more").setAttribute("aria-expanded", "false");
    sound.sfx("page");
    openList();
  };
  addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !byId("sebayt").hidden) {
      close();
    }
  });
}
