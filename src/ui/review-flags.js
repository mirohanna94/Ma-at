// A flag on every window where somebody speaks, for marking lines that need another look. Only test copies have it, and
// the live game when its address ends in ?review. Flags are kept on this device, and in the test copy's own database when
// it has one, so that they can be read without being copied out.
import { byId, make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";

const SAVED_AS = "maat-flags";
const SEASON_NAMES = ["flood", "planting", "harvest"];
const FLAG =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1v14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 2h9l-2.6 3.2L13 8.5H4Z" fill="currentColor"/></svg>';

// Where people speak: the window, where the button goes in it, and what to read from it.
const WINDOWS = [
  { box: "card", spot: ".band", who: "#nm", text: "#txt", choices: "#opts button" },
  { box: "endc", spot: ".band", who: "h2", text: ".p p, li", choices: "button.big" },
  { box: "beside", spot: null, after: "#beopts", who: "#bename", text: "#besays", choices: "#beopts button" },
  { box: "hall", spot: null, who: null, text: "#claim, #mem", choices: "#hopts button" },
  { box: "wpanel", spot: null, who: "#wnm", text: "#wline", choices: "#wbtns button" },
  { box: "work", spot: null, after: "#asay", who: "#adv .on", text: "#asay", choices: null },
];

let flags = {}; // by id: { who, text, choices, when, at, saved }
let taken = {}; // ids unflagged while the database couldn't be reached
let database = null;

const isOn = () => !location.hostname.endsWith("github.io") || /[?&]review\b/.test(location.search);

// The same line always gets the same id, whoever flags it and whenever.
function idOf(who, text) {
  let hash = 0xcbf29ce484222325n;
  for (const letter of who + "|" + text) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(letter.codePointAt(0))) * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, "0");
}

// Text with something between its parts, so that a name doesn't run into a title.
function textOf(element, between = " ") {
  const parts = [...element.childNodes].map((node) => (node.nodeType === 3 ? node.data : textOf(node)));
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(between);
}

function lineIn({ box, who, text, choices }) {
  const element = byId(box);
  const read = (selector) =>
    selector ? [...element.querySelectorAll(selector)].map((item) => textOf(item)).filter(Boolean) : [];
  const line = read(text).join("\n");
  const name = who && element.querySelector(who);
  const speaker = name ? textOf(name, ", ") : box === "hall" ? "The weighing of the heart" : "";
  return line && { id: idOf(speaker, line), who: speaker, text: line, choices: read(choices) };
}

function keep() {
  try {
    localStorage[SAVED_AS] = JSON.stringify({ flags, taken });
  } catch {
    // No room or no permission: the flags last until the page closes.
  }
}

function readKept() {
  try {
    const kept = JSON.parse(localStorage[SAVED_AS]);
    flags = kept.flags || {};
    taken = kept.taken || {};
  } catch {
    // Nothing kept yet.
  }
}

async function send(id) {
  if (!database) {
    return;
  }
  try {
    if (flags[id]) {
      const { saved, ...flag } = flags[id];
      await database.doc("flags/" + id).set({ ...flag, status: "open" });
      if (flags[id]) {
        flags[id].saved = 1;
      }
    } else if (taken[id]) {
      await database.doc("flags/" + id).delete();
      delete taken[id];
    }
    keep();
  } catch {
    // Kept on this device, and sent again the next time the page opens.
  }
}

// Flags from other visits come in, ones already dealt with go, and anything not sent yet is sent.
async function connect() {
  const claude = window.claude;
  database = claude && claude.use ? await claude.use("db").catch(() => null) : null;
  if (!database) {
    return;
  }
  try {
    const { docs, metadata } = await database.collection("flags").limit(1000).get();
    const there = {};
    for (const item of docs) {
      const { status, ...flag } = item.data();
      there[item.id] = 1;
      if (status === "open" && !taken[item.id]) {
        flags[item.id] = { ...flag, saved: 1 };
      } else if (status !== "open") {
        delete flags[item.id];
      }
    }
    if (!metadata?.fromCache) {
      for (const id in flags) {
        if (flags[id].saved && !there[id]) {
          delete flags[id];
        }
      }
    }
  } catch {
    // Can't read them now. What is on this device still works.
  }
  keep();
  showAll();
  for (const id of [...Object.keys(flags).filter((key) => !flags[key].saved), ...Object.keys(taken)]) {
    await send(id);
  }
}

function toggle(line) {
  if (flags[line.id]) {
    delete flags[line.id];
    taken[line.id] = 1;
  } else {
    delete taken[line.id];
    flags[line.id] = {
      ...line,
      when: `Year ${state.year}, ${SEASON_NAMES[state.season]}, reign ${state.reign}`,
      at: Date.now(),
    };
  }
  sound.sfx("page");
  keep();
  showAll();
  send(line.id);
}

// Puts the button in a window if it isn't there, and shows whether the line in it is flagged.
function show(place) {
  const box = byId(place.box);
  const line = lineIn(place);
  let button = box.querySelector(".flag");
  if (!line) {
    button?.remove();
    return;
  }
  if (!button) {
    const spot = place.spot ? box.querySelector(place.spot) : box;
    if (!spot) {
      return;
    }
    button = make("button", "flag");
    button.type = "button";
    button.innerHTML = FLAG;
    button.append(make("span"));
    button.onclick = () => {
      const now = lineIn(place);
      if (now) {
        toggle(now);
      }
    };
    if (place.after) {
      box.querySelector(place.after).after(button);
    } else {
      spot.append(button);
    }
  }
  const on = !!flags[line.id];
  if (button.getAttribute("aria-pressed") !== String(on)) {
    button.setAttribute("aria-pressed", String(on));
    button.lastChild.textContent = on ? "Flagged" : "Flag";
  }
}

function showAll() {
  WINDOWS.forEach(show);
  const count = Object.keys(flags).length;
  byId("flagsb").textContent = "Flagged lines" + (count ? " (" + count + ")" : "");
}

function openList() {
  const list = Object.values(flags).sort((one, other) => other.at - one.at);
  const rows = list.map((flag) => {
    const row = make("div", "fl");
    const words = make("div");
    words.append(
      make("small", "", [flag.who, flag.when].filter(Boolean).join(". ")),
      make("p", "", flag.text),
    );
    const button = make("button", "lk", "Unflag");
    button.type = "button";
    button.onclick = () => {
      toggle(flag);
      openList();
    };
    row.append(words, button);
    return row;
  });
  const unsent = list.some((flag) => !flag.saved);
  const note = make(
    "p",
    "sub",
    !list.length
      ? "Nothing yet. Tap Flag on any line that needs another look."
      : unsent
        ? "Some of these are only on this device. Copy them to send them on."
        : "Saved. Claude can read these.",
  );
  const parts = [note, ...rows];
  if (unsent) {
    const copy = make("button", "big", "Copy them all");
    copy.type = "button";
    copy.onclick = async () => {
      const text = list.map((flag) => flag.who + " (" + flag.when + ")\n" + flag.text).join("\n\n");
      const copied = await navigator.clipboard.writeText(text).then(
        () => true,
        () => false,
      );
      copy.textContent = copied ? "Copied" : "Couldn’t copy. Select the lines instead";
    };
    parts.push(copy);
  }
  byId("fll").replaceChildren(...parts);
  byId("flagged").hidden = false;
}

function buildList() {
  const menuButton = make("button", "", "Flagged lines");
  menuButton.type = "button";
  menuButton.id = "flagsb";
  menuButton.onclick = () => {
    byId("mpop").hidden = true;
    byId("more").setAttribute("aria-expanded", "false");
    sound.sfx("page");
    openList();
  };
  menuButton.dataset.sign = "𓂀";
  byId("mpop").firstElementChild.append(menuButton);

  const page = make("div");
  page.id = "flagged";
  page.hidden = true;
  const sheet = make("div", "wall");
  const head = make("div", "fh");
  const close = make("button", "lk", "Close");
  close.type = "button";
  close.onclick = () => (page.hidden = true);
  head.append(make("h2", "", "Lines to look at again"), close);
  const list = make("div");
  list.id = "fll";
  sheet.append(make("div", "band"), head, list);
  page.append(sheet);
  document.body.append(page);
}

export function setUpReviewFlags() {
  if (!isOn()) {
    return;
  }
  readKept();
  buildList();
  for (const place of WINDOWS) {
    new MutationObserver(() => show(place)).observe(byId(place.box), {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
  showAll();
  connect();
}
