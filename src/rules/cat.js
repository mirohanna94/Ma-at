// The palace cat: a child brings it home, it gets into things, it grows old and is buried.
import { note, queueScene } from "./chronicle.js";
import { addLove, shiftTraits, writeInBook } from "./family.js";
import { goOn } from "./follow-ups.js";
import { comeBackLater } from "./later.js";
import { kingIsHarsh, kingsFaith, pullKing } from "./nature.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import {
  BURIED_BY_WALL,
  BURIED_LIKE_A_PRINCE,
  CAT_IN_KITCHEN,
  CAT_NAMES,
  CAT_SENT_BACK,
  CAT_STAYS,
  COMFORT,
  DISHES,
  FOLLOWED_ME,
  GRIEF,
  HATES,
  JUST_A_CAT,
  LOVES,
  NO_CAT,
  SERVANTS_DO_IT,
  STRONG,
  TRUTH,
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
      { t: "It can live in the kitchen, but I don’t want it on my bed.", f: keep(5, CAT_IN_KITCHEN) },
      {
        t: "No. You’ll have to take it back to the harbour.",
        f: () => {
          return {
            ...say("hurt", NO_CAT),
            opts: [
              { t: "Then you’ve given your word, and it can stay.", f: keep(6, CAT_STAYS) },
              {
                t: "Then you’ll have to go and explain it to the cat.",
                f: () => {
                  addLove(child, -7);
                  return say("hurt", CAT_SENT_BACK);
                },
              },
            ],
          };
        },
      },
    ],
  });
  return true;
}

// Another cat, after the first one has died.
export function catFromTheWall(child) {
  const { cats = [] } = state;
  const age = randInt(2, 4);
  const [loves, hates] = DISHES.slice().sort(() => random() - 0.5);
  state.cat = {
    n: pick(CAT_NAMES.filter((name) => !cats.includes(name))),
    kid: child.id,
    age,
    last: age + randInt(3, 7),
    loves,
    hates,
  };
  note(child.n + " has let another cat into the palace, and it’s called " + state.cat.n + ".", "good");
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

// The three things this king would say. What he chooses also pulls on who he is.
function kingsAnswers() {
  const faith = kingsFaith();
  return {
    truth: { ...TRUTH[faith], pull: [0, 0, { faithful: -0.5, unsure: 0, doubting: 0.5 }[faith], 0, -0.5] },
    comfort: { ...COMFORT[faith], pull: [0, -0.5] },
    strong: kingIsHarsh() ? { ...STRONG.harsh, pull: [0, 0.5] } : { ...STRONG.gentle, pull: [0, 0] },
  };
}

// What the king says about death stays with the child.
function childGrieves(cat, child, buries) {
  const nature = griefOf(child);
  const grief = GRIEF[nature];
  queueScene({
    who: "kid" + state.kids.indexOf(child),
    mood: "hurt",
    text: fill(grief.q, cat),
    opts: Object.entries(kingsAnswers()).map(([kind, { say, replies = {}, pull }]) => ({
      t: fill(say, cat),
      f: () => {
        const answer = { ...grief[kind], ...replies[nature] };
        pullKing(pull);
        shiftTraits(child, ...answer.tr);
        addLove(child, answer.love);
        writeInBook(child, answer.book);
        const mood = answer.love > 0 ? "calm" : "hurt";
        // Where to bury the cat comes last, after everything else has been said.
        const finish = (scene, isLast) =>
          isLast && buries
            ? { ...scene, text: fill(scene.text + " ... " + WHERE, cat), opts: burials(cat, child) }
            : { ...scene, text: fill(scene.text, cat) };
        return answer.next
          ? finish({ mood, text: answer.r, opts: goOn(child, answer.next, finish) }, false)
          : finish({ mood, text: answer.r }, true);
      },
    })),
  });
}

function burials(cat, child) {
  const bury = (love, text, story, months) => {
    addLove(child, love);
    if (story) {
      comeBackLater(story, months, { child: child.id, cat: cat.n });
    }
    return { mood: "hurt", text: fill(text, cat) };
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
    {
      t: "By the garden wall, and we’ll dig it together, you and I.",
      f: () => bury(5, BURIED_BY_WALL, "catByTheWall", [4, 8]),
    },
    { t: "The servants will see to it.", f: () => bury(-4, SERVANTS_DO_IT, "catForgotten", [1, 3]) },
  ];
}

// The child who found the cat speaks first, and then one who takes it differently, if there is one.
function catDies() {
  const cat = state.cat;
  state.cat = null;
  state.cats = [...(state.cats || []), cat.n].slice(-3);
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
