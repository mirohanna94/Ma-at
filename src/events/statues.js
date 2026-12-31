// Scenes about stone carving: which face the pharaoh's statue should have, a crack in the stone, a drawing that somebody made
// of the pharaoh, a much older statue under the sand, and a name that was left off a stone. Most are heard of again later.
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { movesCity } from "../rules/city-moods.js";
import { addLove, kidsAtHome, whoIs } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { boatForGiant, sendGiant } from "../rules/boats.js";
import { putUpStatue } from "../rules/city-growth.js";
import { landMemory } from "../rules/land.js";
import { kindOf, moveStatue, MUCH, namesFor, spotsFor, standAt } from "../rules/placed-statues.js";
import { carving, changeFace, isOfYou, loseWork, pieceById, standing } from "../rules/statues.js";
import { CITIES } from "../text/cities.js";
import { PLACED_NOTES, SPOT } from "../text/placed-statues.js";
import {
  CRACK,
  FACE,
  FLAKE,
  LATER_CRACK,
  LATER_FACE,
  LATER_FLAKE,
  LATER_NAME,
  LATER_SAND,
  NAME,
  SAND,
  WHERE,
} from "../text/statues.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const says = (who, mood, text) => ({ who, mood, text });
const calm = (asks, facts = {}) => asks.map(({ t, text }) => ({ t, mood: "calm", text: fill(text, facts) }));
const answer = (t, who, mood, text, act, more) => ({
  t,
  ...more,
  f: () => {
    act?.();
    return says(who, mood, text);
  },
});
const nameOf = (city) => CITIES[city].n;

// The same master for as long as the game lasts.
export function master() {
  const guest = newGuest(FACE.carver, { f: 0, old: 1 });
  const known = carving().master;
  if (known) {
    Object.assign(guestPerson(guest), known);
  } else {
    carving().master = { ...guestPerson(guest) };
  }
  return guest;
}

// ---- Which face ----

export function whichFace(id) {
  const guest = master();
  const choose = (face, act) =>
    answer(FACE.opts[face], guest, face === "young" ? "calm" : "pleased", FACE.answers[face], () => {
      changeFace(face);
      carving().faceStory = { face, id };
      act();
    });
  return {
    who: guest,
    mood: "calm",
    text: FACE.open,
    look: { carvers: pieceById(id).city },
    asks: calm(FACE.asks),
    opts: [
      choose("true", () => doDeed("You had yourself carved just as you are", { truth: 1 })),
      choose("young", () => {}),
      ...(state.reign > 1
        ? [
            choose("before", () =>
              doDeed("You gave your statue the face of the pharaoh before you", { kin: 1, old: 1 }),
            ),
          ]
        : []),
    ],
  };
}

const FACE_STORIES = {
  true: "statue-face-true",
  young: "statue-face-young",
  before: "statue-face-before",
};
const MEND_STORIES = {
  plaster: "statue-crack-plaster",
  again: "statue-crack-again",
  openly: "statue-crack-openly",
};

// ---- Where it stands ----

const FEELS = {
  pharaoh: (city) => city.you,
  giant: (city) => city.you,
  god: (city) => city.god,
  names: (city) => city.folk,
};
const LIKES = 45; // how well a city has to think of the pharaoh to enjoy looking at them
const LOVES = 62; // and to bring bread to a statue
const LESS_EACH = 0.55; // what every further statue of the same pharaoh is worth in one city
const OF_YOU = {
  pharaoh: { liked: 7, hated: -2, army: 1, gov: 1 },
  giant: { liked: 28, hated: -8, army: 6, gov: 4 },
};
// What the place does to how a city feels about it, for better and for worse.
const SEEN = { market: 1.5, beside: 1.15, river: 1, open: 0.85, gate: 1 };
const PAIR = 2;
const FOUR = 8;

function statueOfYouStands(piece, index, { meaning, group, already }) {
  const { liked, hated, army, gov } = OF_YOU[piece.what];
  const likes = state.cities[index].you >= LIKES;
  const share = SEEN[meaning] * Math.max(0.2, LESS_EACH ** already);
  movesCity(index, Math.round((likes ? liked : hated) * share * 10) / 10, "statueOfYou");
  shiftLoyalty("army", army);
  shiftLoyalty("gov", gov + (meaning === "river" ? 1 : 0));
  const facts = { city: nameOf(index) };
  if (group === 4) {
    note(fill(PLACED_NOTES.four, facts), "good");
    pleaseCity(index, likes ? FOUR : 0);
  } else if (group === 2) {
    note(fill(PLACED_NOTES.pair, facts), "good");
    pleaseCity(index, likes ? PAIR : 0);
  }
  const story = carving().faceStory;
  if (story && story.id === piece.id) {
    comeBackLater(FACE_STORIES[story.face], [3, 7], { city: index });
    delete carving().faceStory;
  }
}

/** It stands now, and people have something to say about where. `spot` is { x, z, turn }. */
export function putThere(piece, index, spot, name) {
  const city = state.cities[index];
  if (piece.what === "giant" && index !== piece.city && sendGiant(piece.city, index)) {
    note(PLACED_NOTES.boat);
  }
  const stands = standAt(piece, index, spot, name ?? namesFor(piece.what, index)[0]);
  const { work, meaning } = stands;
  note(fill(PLACED_NOTES.put[piece.what], { city: nameOf(index), name: work.name }), "good");
  if (isOfYou(piece.what)) {
    statueOfYouStands(piece, index, stands);
  } else if (piece.what === "god") {
    city.god = Math.min(100, city.god + (meaning === "beside" ? 15 : 12));
    shiftLoyalty("priests", 4);
    doDeed("You gave a sphinx to the temple at " + nameOf(index), { gods: 1 });
  } else {
    movesCity(index, meaning === "market" ? 12 : 10, "namesCut");
    doDeed("You had the names of poor people cut in stone", { mercy: 1 });
  }
  const facts = { city: index, id: piece.id };
  if (meaning === "gate") {
    city.god = Math.max(0, city.god - (piece.what === "giant" ? 10 : 6));
    shiftLoyalty("priests", piece.what === "giant" ? -6 : -3);
    comeBackLater("statue-in-the-way", [2, 5], facts);
  } else if (isOfYou(piece.what) && meaning === "market" && city.you < LIKES) {
    comeBackLater("statue-mud", [2, 5], facts);
  } else if (isOfYou(piece.what) && city.you >= LOVES) {
    comeBackLater("statue-bread", [4, 9], facts);
  }
  if (piece.mend) {
    comeBackLater(MEND_STORIES[piece.mend], piece.mend === "plaster" ? [6, 14] : [4, 9], {
      city: index,
      id: piece.id,
    });
  }
}

// The pharaoh chooses the exact place on the map (src/ui/place-statue.js). Whoever decides without looking at it, as the vizier
// may, picks one of the places in `list` by its `id`. Otherwise `pick` gets { x, z, turn, name }.
function askForPlace(request) {
  queueScene({ kind: "place", who: "vizier", ...request });
  state.q.unshift(state.q.pop());
}
const listFor = (index, what) => {
  const found = spotsFor(index, what);
  return found.length ? found : [{ id: "kept" }];
};
const chosenFrom = (list, choice) =>
  typeof choice === "object" ? choice : list.find(({ id }) => id === choice);

function askWhere(piece, index) {
  const { what } = piece;
  const list = listFor(index, what);
  askForPlace({
    statue: { what, kind: kindOf(what), much: MUCH[what], names: namesFor(what, index) },
    city: index,
    list,
    pick(choice) {
      const spot = chosenFrom(list, choice);
      if (spot.x === undefined) {
        // There's no open ground at all, so it gets one of the places that the city keeps for statues.
        piece.at = index;
        landMemory();
        putUpStatue(index, kindOf(what), { given: 1, reign: piece.reign, king: piece.by });
      } else {
        putThere(piece, index, spot, spot.name);
      }
    },
    back() {
      queueScene(whereToStand(piece.id));
      state.q.unshift(state.q.pop());
    },
  });
}

/** Something that stands already gets another place in the same city. */
export function askWhereInstead(work, index) {
  const what = work.giant
    ? "giant"
    : work.kind === "pharaoh"
      ? "pharaoh"
      : work.kind === "sphinx"
        ? "god"
        : "names";
  const list = listFor(index, what).filter(({ x }) => x !== undefined);
  if (!list.length) {
    return;
  }
  askForPlace({
    statue: { what, kind: work.kind, much: work.much, moves: work },
    city: index,
    list,
    pick: (choice) => moveStatue(work, chosenFrom(list, choice)),
    back: () => {},
  });
}

const RAN_OUT = 3; // seasons before a giant without a boat is spoken of again

export function whereToStand(id) {
  const piece = pieceById(id);
  const { what } = piece;
  const guest = master();
  const stuck = what === "giant" && !boatForGiant();
  const all = state.cities.map((city, index) => index).filter(standing);
  const cities = stuck ? all.filter((index) => index === piece.city) : all;
  const feels = (index) => FEELS[what](state.cities[index]);
  const inOrder = [...cities].sort((one, other) => feels(one) - feels(other));
  const places = stuck ? {} : { least: inOrder[0], most: inOrder[inOrder.length - 1] };
  if (cities.includes(piece.city)) {
    places.home = piece.city;
  }
  const seen = new Set();
  const look = { carvers: piece.city };
  const why = WHERE.why[what === "giant" ? "pharaoh" : what];
  const answers = what === "giant" ? SPOT.giant : WHERE.answers[what];
  const goTo = (index, words, more) =>
    answer(
      nameOf(index) + ".",
      guest,
      "pleased",
      fill(words, { city: nameOf(index) }),
      () => askWhere(piece, index),
      more,
    );
  const opts = Object.entries(places)
    .filter(([, index]) => !seen.has(index) && seen.add(index))
    .map(([key, index]) => goTo(index, answers[key], { sub: why[key] }));
  const others = cities.filter((index) => !seen.has(index));
  if (others.length) {
    opts.push({
      t: SPOT.another,
      f: () => ({
        ...says(guest, "pleased", SPOT.anotherAnswer),
        opts: others.map((index) => goTo(index, SPOT.other)),
      }),
    });
  }
  if (stuck) {
    opts.push(
      answer(SPOT.wait, guest, "calm", SPOT.waitAnswer, () => {
        delete piece.asked;
        piece.waits = state.turn + RAN_OUT;
      }),
    );
  }
  return {
    who: guest,
    mood: "pleased",
    text: (what === "giant" ? SPOT.giantOpen : WHERE.open[what]) + (stuck ? " " + SPOT.noBoat : ""),
    look,
    opts,
  };
}

// ---- A crack in the stone ----

const CUT_BACK = 0.35;

export function crackInTheStone(id) {
  const guest = master();
  const piece = pieceById(id);
  const mend = (how, act) => () => {
    piece.mend = how;
    act?.();
  };
  return {
    who: guest,
    mood: "afraid",
    text: CRACK.open,
    look: { carvers: piece.city },
    asks: calm(CRACK.asks),
    opts: [
      answer(CRACK.plaster, guest, "calm", CRACK.plasterAnswer, mend("plaster")),
      answer(
        CRACK.again,
        guest,
        "calm",
        CRACK.againAnswer,
        mend("again", () => loseWork(piece, CUT_BACK)),
        { sub: "About a third of the work has to be done again" },
      ),
      answer(CRACK.openly, guest, "pleased", CRACK.openAnswer, mend("openly")),
    ],
  };
}

// ---- A drawing of the pharaoh ----

export function drawingOnAFlake(city) {
  const guest = newGuest(FLAKE.overseer, { f: 0, old: 1 });
  return {
    who: guest,
    mood: "afraid",
    text: FLAKE.open,
    asks: calm(FLAKE.asks),
    opts: [
      answer(FLAKE.keep, guest, "pleased", FLAKE.keepAnswer, () => {
        doDeed("You laughed at a drawing that somebody made of you", { mercy: 1 });
        comeBackLater("statue-flake-keep", [3, 6], { city });
      }),
      answer(FLAKE.hire, guest, "calm", FLAKE.hireAnswer, () => {
        changeFace("true");
        doDeed("You let the boy who had drawn you asleep carve your face", { mercy: 1, truth: 1 });
        comeBackLater("statue-flake-hire", [3, 6], { city });
      }),
      answer(FLAKE.punish, guest, "hurt", FLAKE.punishAnswer, () => {
        doDeed("You took a young carver’s work away because of a drawing", { mercy: -2, justice: -1 });
        comeBackLater("statue-flake-punish", [3, 6], { city });
      }),
    ],
  };
}

// ---- A statue under the sand ----

export function statueInTheSand(city) {
  const guest = master();
  const facts = { city: nameOf(city) };
  const raise = (kind, more) => {
    landMemory();
    putUpStatue(city, kind, more);
  };
  return {
    who: guest,
    mood: "pleased",
    text: fill(SAND.open, facts),
    look: { carvers: city },
    asks: calm(SAND.asks),
    opts: [
      answer(SAND.mine, guest, "calm", SAND.mineAnswer, () => {
        raise("pharaoh", { given: 1, reign: state.reign, king: state.king.n });
        pleaseCity(city, 6);
        doDeed("You had your own name cut on a much older pharaoh’s statue", { truth: -1, old: -1 });
        comeBackLater("statue-sand-mine", [4, 8], { city });
      }),
      answer(SAND.theirs, guest, "pleased", SAND.theirsAnswer, () => {
        raise("kneelingPharaoh");
        doDeed("You raised a forgotten pharaoh’s statue and left the name on it", { old: 2, gods: 1 });
        comeBackLater("statue-sand-theirs", [3, 6], { city });
      }),
      answer(SAND.both, guest, "pleased", SAND.bothAnswer, () => {
        raise("kneelingPharaoh");
        pleaseCity(city, 3);
        doDeed("You raised a forgotten pharaoh’s statue", { old: 1, truth: 1 });
      }),
    ],
  };
}

// ---- A name that was left out ----

export function nameLeftOut(city) {
  const facts = { city: nameOf(city) };
  const guest = newGuest(fill(NAME.role, facts), { f: 1 });
  return {
    who: guest,
    mood: "hurt",
    text: NAME.open,
    asks: calm(NAME.asks),
    opts: [
      answer(NAME.in, guest, "calm", NAME.inAnswer, () => {
        doDeed("You had a thief’s name cut beside the others", { mercy: 2 });
        comeBackLater("statue-name-in", [2, 5], { city });
      }),
      answer(NAME.both, guest, "pleased", NAME.bothAnswer, () => {
        doDeed("You had it written in stone that there was no bread that year", {
          mercy: 1,
          truth: 2,
          bread: 1,
        });
        comeBackLater("statue-name-in", [2, 5], { city });
      }),
      answer(NAME.out, guest, "hurt", NAME.outAnswer, () => {
        doDeed("You kept a thief’s name off the stone for the dead", { mercy: -1, old: 1 });
        comeBackLater("statue-name-out", [2, 5], { city });
      }),
    ],
  };
}

// ---- What comes of it months later ----

// Two answers, and what each one does.
function comesTo(words, facts, person, acts, moods = ["pleased", "pleased"], who) {
  const guest = who ?? newGuest(fill(words.role, facts), person);
  return {
    who: guest,
    mood: "calm",
    text: fill(words.open, facts),
    opts: ["first", "second"].map((key, i) =>
      answer(fill(words[key], facts), guest, moods[i], fill(words[key + "Answer"], facts), acts[i]),
    ),
  };
}
const cheers = (amount) => () => cheerEveryone(amount);
const isStanding = ({ city }) => standing(city);

onLater({
  "statue-face-true": (facts) =>
    isStanding(facts)
      ? comesTo(LATER_FACE.true, { city: nameOf(facts.city) }, { f: 1 }, [
          cheers(1),
          () => {
            pleaseCity(facts.city, 5);
            cheerEveryone(1);
          },
        ])
      : null,
  "statue-face-young": () => {
    const child = kidsAtHome().find((one) => one.age >= 5 && one.age <= 12);
    if (!child) {
      return null;
    }
    return comesTo(
      LATER_FACE.young,
      {},
      null,
      [() => addLove(child, 5), () => addLove(child, 4)],
      undefined,
      whoIs(child),
    );
  },
  "statue-face-before": (facts) => {
    const before = state.gone.filter((one) => one.king).pop()?.n;
    if (!isStanding(facts) || !before) {
      return null;
    }
    return comesTo(LATER_FACE.before, { city: nameOf(facts.city), before }, { f: 0, old: 1 }, [
      () => shiftLoyalty("family", 2),
      () => doDeed("You let an old servant go and sit with the pharaoh’s statue", { mercy: 1, kin: 1 }),
    ]);
  },
  "statue-crack-plaster": (facts) =>
    isStanding(facts)
      ? comesTo(
          LATER_CRACK.plaster,
          { city: nameOf(facts.city) },
          { f: 0 },
          [
            () => doDeed("You owned up to the plaster in your statue", { truth: 2 }),
            () => {
              delete carving().master;
              doDeed("You let your master carver take the blame for a crack", { truth: -2, justice: -1 });
            },
          ],
          ["pleased", "hurt"],
        )
      : null,
  "statue-crack-again": (facts) =>
    isStanding(facts)
      ? comesTo(
          LATER_CRACK.again,
          { city: nameOf(facts.city) },
          null,
          [cheers(1), () => doDeed("You had other pharaohs’ fallen statues mended", { old: 2 })],
          undefined,
          master(),
        )
      : null,
  "statue-crack-openly": (facts) =>
    isStanding(facts)
      ? comesTo(LATER_CRACK.openly, { city: nameOf(facts.city) }, { f: 1, old: 1 }, [
          cheers(1),
          () => {
            pleaseCity(facts.city, 6);
            doDeed("You sent linen and honey to a woman who sets bones", { mercy: 1 });
          },
        ])
      : null,
  "statue-flake-keep": () =>
    comesTo(LATER_FLAKE.keep, {}, { f: 0, young: 1 }, [cheers(1), () => shiftLoyalty("family", 4)]),
  "statue-flake-hire": () =>
    comesTo(
      LATER_FLAKE.hire,
      {},
      null,
      [
        cheers(1),
        () =>
          doDeed("You had the carvers’ own names put where people can see them", { justice: 1, mercy: 1 }),
      ],
      undefined,
      master(),
    ),
  "statue-flake-punish": () =>
    comesTo(
      LATER_FLAKE.punish,
      {},
      { f: 0, old: 1 },
      [() => doDeed("You gave a young carver back his work", { mercy: 2 }), cheers(-1)],
      ["pleased", "afraid"],
    ),
  "statue-sand-mine": (facts) =>
    isStanding(facts)
      ? comesTo(
          LATER_SAND.mine,
          { city: nameOf(facts.city) },
          { f: 1 },
          [
            () => doDeed("You let children learn the name that you’d cut away", { truth: 2, old: 1 }),
            () => doDeed("You had an old pharaoh’s name cut away twice", { old: -1, truth: -1 }),
          ],
          ["pleased", "calm"],
        )
      : null,
  "statue-sand-theirs": (facts) =>
    isStanding(facts)
      ? comesTo(LATER_SAND.theirs, { city: nameOf(facts.city) }, { f: 0, old: 1 }, [
          () => {
            state.cities[facts.city].god = Math.min(100, state.cities[facts.city].god + 6);
            pleaseCity(facts.city, 4);
          },
          () => doDeed("You said that nobody knows who the old statue is", { truth: 1 }),
        ])
      : null,
  "statue-name-in": (facts) =>
    comesTo(
      LATER_NAME.in,
      { city: nameOf(facts.city) },
      { f: 0, old: 1 },
      [cheers(1), cheers(0.5)],
      ["calm", "calm"],
    ),
  "statue-name-out": (facts) =>
    comesTo(
      LATER_NAME.out,
      { city: nameOf(facts.city) },
      null,
      [
        () => doDeed("You left a name on the stone that somebody had cut there at night", { mercy: 2 }),
        () => doDeed("You had a boy’s writing scraped off the stone for the dead", { mercy: -2 }),
      ],
      ["pleased", "hurt"],
      master(),
    ),
});
