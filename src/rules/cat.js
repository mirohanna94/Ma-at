// The palace cat: a child brings it home, it gets into things, it grows old and is buried.
import { note, queueScene } from "./chronicle.js";
import { addLove, shiftTraits, writeInBook } from "./family.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import {
  BURIED_BY_WALL,
  BURIED_LIKE_A_PRINCE,
  CAT_IN_KITCHEN,
  CAT_NAMES,
  CAT_STAYS,
  DEATH_ANSWERS,
  DISHES,
  FOLLOWED_ME,
  GRIEF,
  HATES,
  JUST_A_CAT,
  LOVES,
  NO_CAT,
  SERVANTS_DO_IT,
  WHERE,
} from "../text/cat.js";

const COFFIN = 2;

const ownerOf = (cat) => state.kids.find((child) => child.id === cat.kid);
const atHome = (child) => child && child.at === "home";

const fill = (text, cat, dish = "") => {
  const owner = ownerOf(cat);
  return text
    .replaceAll("{cat}", cat.n)
    .replaceAll("{dish}", dish)
    .replaceAll("{child}", atHome(owner) ? owner.n : "Somebody");
};

function childBringsCat() {
  const children = state.kids.filter((child) => atHome(child) && child.age >= 4 && child.age <= 12);
  if (!children.length || state.catAsked || random() > 0.2) {
    return false;
  }
  state.catAsked = 1;
  const child = pick(children);
  // A stray that has already lived a while, so that it dies while the children are still children.
  const age = randInt(5, 9);
  const [loves, hates] = DISHES.slice().sort(() => random() - 0.5);
  const cat = { n: pick(CAT_NAMES), kid: child.id, age, last: age + randInt(2, 5), loves, hates };
  const say = (mood, text) => ({ mood, text: fill(text, cat) });
  const keep = (love, text) => () => {
    state.cat = cat;
    addLove(child, love);
    note(child.n + " brought home a cat called " + cat.n + ".", "good");
    return say("pleased", text);
  };
  queueScene({
    who: "kid" + state.kids.indexOf(child),
    mood: "pleased",
    text: fill(FOLLOWED_ME, cat),
    opts: [
      { t: cat.n + " can stay.", f: keep(8, CAT_STAYS) },
      { t: "In the kitchen. Not on my bed.", f: keep(5, CAT_IN_KITCHEN) },
      {
        t: "No. Take it back to the harbour.",
        f: () => {
          addLove(child, -7);
          return say("hurt", NO_CAT);
        },
      },
    ],
  });
  return true;
}

// Which part of a child's nature the death touches first.
function griefOf({ tr: [fear, harshness, doubt, , guard] }) {
  return guard >= 3
    ? "guarded"
    : doubt >= 2
      ? "doubting"
      : fear >= 2
        ? "timid"
        : harshness >= 2
          ? "harsh"
          : guard === 2
            ? "guarded"
            : doubt === 0
              ? "devout"
              : "gentle";
}

// What the king says about death stays with the child.
function childGrieves(cat, child, buries) {
  const grief = GRIEF[griefOf(child)];
  queueScene({
    who: "kid" + state.kids.indexOf(child),
    mood: "hurt",
    text: fill(grief.q, cat),
    opts: Object.keys(DEATH_ANSWERS).map((kind) => ({
      t: fill(DEATH_ANSWERS[kind], cat),
      f: () => {
        const { r: reply, tr: changes, love, book } = grief[kind];
        shiftTraits(child, ...changes);
        addLove(child, love);
        writeInBook(child, book);
        const mood = love > 0 ? "calm" : "hurt";
        return buries
          ? { mood, text: fill(reply + " ... " + WHERE, cat), opts: burials(cat, child) }
          : { mood, text: fill(reply, cat) };
      },
    })),
  });
}

function burials(cat, child) {
  const bury = (love, text) => {
    addLove(child, love);
    return { mood: "hurt", text };
  };
  return [
    {
      t: "In a stone coffin, like a prince.",
      sub: "Costs " + COFFIN + " gold",
      ok: () => state.gold >= COFFIN,
      f: () => {
        state.gold -= COFFIN;
        note(cat.n + " the cat lies in a stone coffin, with its name on.", "good");
        return bury(5, BURIED_LIKE_A_PRINCE);
      },
    },
    { t: "By the garden wall. We’ll dig, you and me.", f: () => bury(5, BURIED_BY_WALL) },
    { t: "The servants will see to it.", f: () => bury(-4, SERVANTS_DO_IT) },
  ];
}

// The child who found the cat speaks first, and then one who takes it differently, if there is one.
function catDies() {
  const cat = state.cat;
  state.cat = null;
  note(cat.n + " the cat has died.", "odd");
  const children = state.kids.filter((child) => atHome(child) && child.age >= 4 && child.age <= 16);
  const first = children.find((child) => child.id === cat.kid) || children[0];
  if (!first) {
    return;
  }
  childGrieves(cat, first, true);
  const other = children.find((child) => griefOf(child) !== griefOf(first));
  if (other) {
    childGrieves(cat, other, false);
  }
}

export function catPassesSeason() {
  const cat = state.cat;
  if (!cat) {
    childBringsCat();
    return;
  }
  cat.age += 1 / 3;
  if (cat.age > cat.last) {
    catDies();
    return;
  }
  if (random() < 0.4) {
    const [lines, dish] = pick([
      [LOVES, cat.loves],
      [HATES, cat.hates],
      [JUST_A_CAT, ""],
    ]);
    note(fill(pick(lines), cat, dish));
  }
}
