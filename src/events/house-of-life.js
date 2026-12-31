// The House of Life: reading the Coming Forth by Day, having a scroll of your own made, and moving the scrolls away.
//
// A scene with `read` opens a scroll on the screen (src/ui/scroll.js), and goes on with what `done` gives back. `done` gets
// { longest, at }: the part the pharaoh stayed with, and how far they had got. Its `opts` are for when there is no screen.
import {
  ABYDOS,
  books,
  booksAreIn,
  booksLeft,
  citiesForBooks,
  GAPS,
  GOLD_FOR_A_SCROLL,
  keeper,
  moveBooks,
  orderScroll,
  ownScroll,
  pullChildFaith,
  readingChanges,
} from "../rules/books.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { addBond, addTrust } from "../rules/cities.js";
import { addLove, whoIs, writeInBook } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { kingsFaith, pullKing } from "../rules/nature.js";
import { withQuestions } from "../rules/questions.js";
import { randInt } from "../rules/random.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { EMPTY_PLACE, KEEPER, LATER_CHILD, MOVING, OWN, PLACE } from "../text/house-of-life.js";
import { childWhileReading } from "./reading-with-a-child.js";

const WALL = "scribes-old";
const MOST_PARTS = 4;
const END = 0; // the scroll is read from its right end, 1, to its left end, 0
const START = 1;

export const housePlace = (cityIndex) =>
  booksAreIn(cityIndex) ? PLACE : booksLeft(cityIndex) ? EMPTY_PLACE : null;

const says = (mood, text, opts, more) => ({
  who: "keeper",
  wall: WALL,
  mood,
  text,
  ...(opts ? { opts } : {}),
  ...more,
});

export function visitHouseOfLife(cityIndex, child) {
  if (!booksAreIn(cityIndex)) {
    return emptyShelves();
  }
  const { king } = state;
  const doubting = kingsFaith() === "doubting" && !king.read;
  const welcome = king.read
    ? KEEPER.welcome.again
    : doubting
      ? KEEPER.welcome.doubting
      : KEEPER.welcome.first;
  const begun = king.page > END && king.page < START;
  const [readText, readAbout] = begun ? KEEPER.readOn : KEEPER.read;
  const away = cityIndex !== ABYDOS;
  return withQuestions(
    says(
      "calm",
      welcome,
      [
        { t: readText, sub: readAbout, f: () => readHere(child) },
        ...(ownScroll()
          ? [{ t: KEEPER.ownAgain[0], sub: KEEPER.ownAgain[1], f: () => readOwn(child, thoughts) }]
          : []),
        ...(king.scroll
          ? []
          : [
              {
                t: KEEPER.own[0],
                sub: KEEPER.own[1],
                ok: () => state.gold >= GOLD_FOR_A_SCROLL,
                f: () => choosePart([]),
              },
            ]),
        ...(citiesForBooks().length ? [{ t: KEEPER.move[0], sub: KEEPER.move[1], f: askToMove }] : []),
        ...(away ? [takeHome()] : []),
        { t: KEEPER.leave, f: () => null },
      ],
      { asks: king.read ? [] : KEEPER.asks },
    ),
  );
}

// ---------- Reading ----------

function readHere(child) {
  const { king } = state;
  return reading({ scroll: "house", start: king.page || START }, child, (result) => {
    king.read = (king.read || 0) + 1;
    king.page = result.at;
    return thoughts(result);
  });
}

function readOwn(child, after) {
  const { parts, empty, name } = ownScroll();
  return reading({ scroll: "own", parts, empty, name, start: START }, child, after);
}

function reading(options, child, after) {
  const company = childWhileReading(child);
  const done = (result) => {
    readingChanges(result.longest);
    company.closed();
    return after(result);
  };
  return says("calm", KEEPER.table, [{ t: KEEPER.rollUp, f: () => done({ longest: "judges", at: 0.8 }) }], {
    read: { ...options, meanwhile: company.speaks, sits: company.sits, done },
  });
}

function thoughts({ longest }) {
  const noticed = KEEPER.noticed[longest];
  return noticed
    ? says(
        "calm",
        noticed,
        KEEPER.think.map(({ t, pull, mood, text }) => ({
          t,
          f: () => {
            pullKing(pull);
            return says(mood, text);
          },
        })),
      )
    : says("calm", KEEPER.noticed.nothing);
}

// ---------- A scroll of your own ----------

function choosePart(chosen) {
  const finished = chosen.length === MOST_PARTS;
  const left = Object.keys(OWN.parts).filter((key) => !chosen.includes(key));
  return says("calm", finished ? OWN.full : chosen.length ? OWN.next : OWN.start, [
    ...(finished
      ? []
      : left.map((key) => ({
          t: OWN.parts[key].t,
          sub: OWN.parts[key].sub,
          f: () => choosePart([...chosen, key]),
        }))),
    ...(chosen.length ? [{ t: OWN.enough, f: () => order(chosen) }] : []),
    { t: OWN.never, f: () => says("calm", OWN.neverText) },
  ]);
}

function order(chosen) {
  state.gold -= GOLD_FOR_A_SCROLL;
  chosen.forEach((key) => pullKing(OWN.parts[key].pull));
  orderScroll([...chosen, "scales"], randInt(1, GAPS - 1));
  comeBackSurely("scroll-arrives", 4);
  note("You ordered a scroll for your own grave.", "odd");
  const promised = says("pleased", OWN.promised);
  return chosen.includes("field") && !state.king.f
    ? says("calm", OWN.ploughs, [{ t: "Leave her as she is.", f: () => promised }])
    : promised;
}

const atHome = () => state.kids.filter((child) => child.at === "home" && child.age >= 5);
const scribe = (mood, text, opts) => ({ who: "scribe", mood, text, ...(opts ? { opts } : {}) });

function theGap() {
  const { scroll } = state.king;
  return scribe("calm", OWN.gap, [
    {
      t: OWN.gapWrite,
      f: () => {
        scroll.name = state.king.n;
        pullKing([-0.4, 0, -0.4]);
        return scribe("pleased", OWN.gapWriteText);
      },
    },
    {
      t: OWN.gapPunish,
      unlike: "very gentle",
      f: () => {
        scroll.name = state.king.n;
        doDeed("You had a boy beaten for a gap in a scroll", { mercy: -2 });
        pullKing([0, 0.8]);
        return scribe("hurt", OWN.gapPunishText);
      },
    },
    {
      t: OWN.gapLeave,
      f: () => {
        const [child] = atHome().filter(({ age }) => age < 13);
        if (child) {
          comeBackLater("scroll-gap-filled", [2, 5], { child: child.id });
        }
        return scribe("calm", OWN.gapLeaveText);
      },
    },
  ]);
}

const childOf = ({ child }) => atHome().find(({ id }) => id === child);
const childScene = (child, { text, opts }) => ({
  who: whoIs(child),
  mood: "calm",
  text,
  opts: opts.map((option) => ({
    t: option.t,
    f: () => {
      addLove(child, option.love);
      pullChildFaith(child, option.faith || 0);
      option.does?.();
      return { mood: option.mood, text: option.text };
    },
  })),
});

onLater({
  "scroll-arrives": () => {
    const { scroll } = state.king;
    if (!scroll) {
      return null;
    }
    scroll.here = 1;
    return scribe("calm", OWN.arrives, [
      {
        t: OWN.open,
        f: () => ({ ...readOwn(null, theGap), who: "scribe", wall: undefined }),
      },
      { t: OWN.later, f: () => scribe("calm", OWN.laterText) },
    ]);
  },
  "scroll-gap-filled": (facts) => {
    const child = childOf(facts);
    const { scroll } = state.king;
    return child && scroll
      ? childScene(child, {
          text: OWN.childWrote,
          opts: OWN.childAnswers.map((answer) => ({
            ...answer,
            does: () => {
              if (answer.keep) {
                scroll.name = child.n;
              }
              writeInBook(
                child,
                "Wrote " + child.n + " in the pharaoh’s own scroll, in the gap for the name.",
              );
            },
          })),
        })
      : null;
  },
  "child-made-scroll": (facts) => {
    const child = childOf(facts);
    return child ? childScene(child, LATER_CHILD.made) : null;
  },
  "child-was-waiting": (facts) => {
    const child = childOf(facts);
    return child ? childScene(child, LATER_CHILD.waited) : null;
  },
});

// ---------- Moving the scrolls ----------

const cityName = (index) => CITIES[index].n;
const from = () => state.cities[ABYDOS];

function askToMove() {
  return withQuestions(
    says(
      "afraid",
      lineFor(keeper(), MOVING.asked),
      [
        ...citiesForBooks().map((index) => ({
          t: MOVING.go.replace("{city}", cityName(index)),
          sub: MOVING.places[CITIES[index].id],
          f: () => move(index),
        })),
        { t: MOVING.no, f: () => says("pleased", MOVING.noText) },
      ],
      { asks: MOVING.asks },
    ),
  );
}

function move(index) {
  const old = books().at;
  const id = moveBooks(index);
  doDeed("You took the sacred scrolls away from " + cityName(old), { gods: -2, old: -3 });
  addBond(state.cities[old], -14);
  addTrust(state.cities[old], -16);
  addBond(state.cities[index], 8);
  addTrust(state.cities[index], 6);
  if (CITIES[index].id === "wst") {
    shiftLoyalty("priests", 6); // they are the ones who get them
  }
  note("The sacred scrolls left " + cityName(old) + " for " + cityName(index) + ".", "odd");
  comeBackLater("scrolls-on-the-river", [1, 2], { id });
  if (old === ABYDOS) {
    comeBackLater("scrolls-missed", [3, 5], {
      id,
      guest: newGuest("Priest of Osiris, from Abydos", { f: 0 }),
    });
  }
  return says("hurt", MOVING.gone);
}

function bringHome() {
  moveBooks(ABYDOS);
  doDeed("You sent the sacred scrolls home to Abydos", { gods: 2, old: 2 });
  addBond(from(), 12);
  addTrust(from(), 14);
  note("The sacred scrolls went home to Abydos.", "good");
}

const takeHome = () => ({
  t: KEEPER.moveBack[0],
  sub: KEEPER.moveBack[1],
  ok: () => state.gold >= 1,
  f: () => {
    state.gold--;
    bringHome();
    return says("pleased", MOVING.back);
  },
});

function emptyShelves() {
  // Whoever dusts the shelves isn't the keeper, who went with the scrolls.
  const who = "folk";
  const spoken = (scene) => ({ ...scene, who });
  const home = takeHome();
  return spoken(
    withQuestions({
      ...says("hurt", MOVING.empty, [
        { ...home, f: () => spoken(home.f()) },
        { t: MOVING.emptyLeave, f: () => null },
      ]),
      who,
      asks: [MOVING.emptyAsk],
    }),
  );
}

const news = ({ id }) => books().moves === id && !booksAreIn(ABYDOS);
const withCity = (text) => text.replaceAll("{city}", cityName(books().at));

onLater({
  "scrolls-on-the-river": (facts) => {
    if (!news(facts)) {
      return null;
    }
    const { text, asks, opts } = MOVING.journey;
    comeBackLater("scrolls-settled", [7, 9], facts);
    return {
      ...scribe(
        "calm",
        withCity(text),
        opts.map((option) => ({
          t: option.t,
          ...(option.cost
            ? { sub: "Costs " + option.cost + " gold", ok: () => state.gold >= option.cost }
            : {}),
          f: () => {
            state.gold -= option.cost || 0;
            shiftLoyalty("priests", option.priests);
            return { mood: "calm", text: option.text };
          },
        })),
      ),
      asks,
    };
  },
  "scrolls-missed": (facts) => {
    if (!news(facts)) {
      return null;
    }
    const { text, asks, copies, home, stay } = MOVING.festival;
    return {
      who: facts.guest,
      mood: "hurt",
      text: withCity(text),
      asks,
      opts: [
        {
          t: copies[0],
          sub: "Costs 2 gold",
          ok: () => state.gold >= 2,
          f: () => {
            state.gold -= 2;
            addBond(from(), 7);
            addTrust(from(), 8);
            return { mood: "pleased", text: copies[1] };
          },
        },
        {
          t: home[0],
          f: () => {
            bringHome();
            return { mood: "pleased", text: home[1] };
          },
        },
        {
          t: stay[0],
          f: () => {
            addBond(from(), -6);
            addTrust(from(), -10);
            pullKing([0, 0.5, 0.5]);
            return { mood: "hurt", text: stay[1] };
          },
        },
      ],
    };
  },
  "scrolls-settled": (facts) =>
    news(facts)
      ? {
          who: "keeper",
          letter: true,
          mood: "calm",
          text: withCity(MOVING.settled.text),
          opts: MOVING.settled.opts.map(({ t, text }) => ({ t, f: () => ({ mood: "calm", text }) })),
        }
      : null,
});
