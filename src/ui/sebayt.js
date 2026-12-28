// The Sebayt: a book about the real Egypt, cut in stone. Pages open when somebody mentions the thing they are about, and
// stay open in every later game on this device. The scribe's stories don't: he has to tell them again in each game. The pages themselves are in src/text/sebayt.js.
import { byId, make } from "../lib/dom.js";
import { FIRST_PAGES, isHidden, pageOfStory, pagesIn } from "../rules/sebayt.js";
import { sound } from "../sound/music.js";
import { BOOK, KINDS, PAGES, PARTS } from "../text/sebayt.js";
import { carveHeading, makeStone } from "./big-stone.js";
import { readyWall } from "./wall-picture.js";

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

function show(...parts) {
  const box = make("div", "t wall");
  const inside = make("div", "p");
  inside.append(...parts.filter(Boolean));
  box.append(make("div", "band"), inside, make("div", "band"));
  const stone = byId("sebayt");
  stone.replaceChildren(box);
  stone.hidden = false;
  stone.scrollTop = 0;
  carveHeading(stone);
  stone.querySelector("button").focus({ preventScroll: true });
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

function openList() {
  asked++;
  const open = PAGES.filter(isOpen);
  const parts = Object.entries(PARTS).flatMap(([part, name]) => {
    const pages = open.filter((page) => page.part === part);
    if (!pages.length) {
      return [];
    }
    const list = make("div", "pages");
    list.append(
      ...pages.map((page) => {
        const choice = button(page.t, "page", () => openPage(page.id, openList));
        choice.classList.toggle("new", unread.has(page.id));
        return choice;
      }),
    );
    return [make("h3", "", name), list];
  });
  show(
    make("h2", "", BOOK.title),
    make("p", "about", BOOK.sub),
    ...parts,
    make("p", "about", open.length < PAGES.length ? BOOK.more : BOOK.allOpen),
    button("Close", "lk", close),
  );
}

// `back` is where the button at the bottom leads: to the list, or to the conversation that the page was opened from.
async function openPage(id, back) {
  const page = PAGES.find((item) => item.id === id);
  const mine = ++asked;
  const wall = await readyWall(page.wall);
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
      part.append(make("h3", "", n), make("p", "", page[key]));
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
