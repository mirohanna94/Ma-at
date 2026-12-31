// The matters people bring to the pharaoh. Each is put together from who came, who it's about, what it's about and what
// is secretly true. What you decide comes back months later, and depends on that truth. See ideas/matters/README.md.
import { nobodyAskedFor } from "../audience/line.js";
import { armyPassesMonth } from "../army/army-season.js";
import { animalsAreSeen } from "../events/animal-warnings.js";
import { invasionPassesMonth } from "../invasion/march.js";
import { animalsPassMonth } from "../rules/animal-attacks.js";
import { FACTION_OF } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { deedPullsKing, whileOthersDecide } from "../rules/nature.js";
import { nameOfPost } from "../rules/people-names.js";
import { queueScene } from "../rules/chronicle.js";
import { newForemenStart, quarrelsPassMonth } from "../rules/quarrels.js";
import { laterPassesMonth, storyBegins, storyGoesOn } from "../rules/later.js";
import { pick, random } from "../rules/random.js";
import { boatNeedsMending } from "../events/boat-mending.js";
import { boatIsMissed } from "../events/boats.js";
import { feluccaIsMissed } from "../events/headman.js";
import { metalsAreMissed, metalsMove } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { othersHaveCome } from "../rules/successors.js";
import { AFTERWARDS } from "./afterwards.js";
import { adviceOn, askOn } from "./asking.js";
import { bringBack, rememberHearing } from "./familiar.js";
import { favour } from "./favour.js";
import { plotsPassMonth } from "./plots.js";
import { husband } from "./husband.js";
import { addYourOwnWays } from "./only-from-you.js";
import { nobles } from "./nobles.js";
import { oathEcho } from "./oath.js";
import { oracle } from "./oracle.js";
import { pleaDeed, pleaEcho, pleaOptions } from "./pleading.js";
import { quarrel } from "./quarrel.js";
import { runaway } from "./runaway.js";
import { short } from "./short.js";
import { SMALL_THINGS } from "./small-things.js";
import { thief } from "./thief.js";
import { will } from "./will.js";
import { draw, fill, learned, matterStore, months, roll, speaker, stranger, words } from "./tools.js";

const MADE = { thief, quarrel, favour, short, will, oracle, husband, runaway, nobles };
Object.values(MADE).forEach(addYourOwnWays);
const SMALL_WEIGHT = 4;
const SEEN_LATELY = 0.25; // how likely a kind is, compared with usual, when it has just been
const STILL_KNOWN = 12; // settled matters whose people the game remembers
const TOO_LATE = 12; // months after which nobody would bother to mention it
const BY_SOMEBODY_ELSE = 0.5; // how much people hold you to what was done in your name

// How each kind of person likes to settle things. The first way the matter allows is the one they use.
const LIKES = {
  believer: ["kind", "fair"],
  slimy: ["greedy", "harsh"],
  soldier: ["harsh", "fair"],
  kind: ["kind", "fair"],
  oldfashioned: ["harsh", "fair"],
  fair: ["fair", "harsh"],
  climber: ["greedy", "harsh"],
  homebody: ["kind", "fair"],
};

const smallThing = (matter) => SMALL_THINGS.find((thing) => thing.id === matter.parts.thing);

function remember(matter) {
  const store = matterStore();
  const waiting = store.due.map((item) => item.id);
  const settled = store.known.filter((item) => item.settled && !waiting.includes(item.id));
  const forgotten = settled.slice(0, Math.max(0, settled.length - STILL_KNOWN));
  store.known = [...store.known.filter((item) => !forgotten.includes(item)), matter];
}

function makeSmallThing() {
  const thing = draw("small", SMALL_THINGS);
  const people = thing.caller
    ? {
        caller: stranger(thing.caller, {
          ...(thing.man || thing.woman ? { f: thing.woman ? 1 : 0 } : {}),
          old: thing.old || 0,
        }),
      }
    : {};
  return { truth: { any: 1 }, people, parts: { thing: thing.id } };
}

function makeMatter(kind, place) {
  const store = matterStore();
  const { truth, people, parts } = kind === "small" ? makeSmallThing() : MADE[kind].make();
  const matter = { id: ++store.id, kind, place, people, parts, truth: roll(truth) };
  if (kind !== "small") {
    const again = bringBack(MADE, matter);
    matter.text = words(matter, again ? "again" : "open", again || MADE[kind].open.text);
  }
  remember(matter);
  store.recent = [...store.recent, kind].slice(-2);
  return matter;
}

// The matters waiting at court ("court") or in a city (its index).
export function mattersFor(place, count) {
  const atCourt = place === "court";
  if (!atCourt && state.cities[place].dead) {
    return [];
  }
  const found = [];
  while (found.length < count) {
    const { recent } = matterStore();
    const weights = {};
    for (const kind in MADE) {
      if (atCourt || !MADE[kind].courtOnly) {
        weights[kind] = MADE[kind].weight;
      }
    }
    if (atCourt) {
      weights.small = SMALL_WEIGHT;
    }
    for (const kind in weights) {
      if (found.some((matter) => matter.kind === kind) && Object.keys(weights).length > found.length) {
        weights[kind] = 0;
      } else if (recent.includes(kind)) {
        weights[kind] *= SEEN_LATELY;
      }
    }
    found.push(makeMatter(roll(weights), place));
  }
  return found;
}

// A few words for a list, without a full stop.
export function headline(matter) {
  if (matter.kind === "small") {
    return smallThing(matter).title;
  }
  const { familiar } = matter;
  return fill(matter, MADE[matter.kind].title + (familiar ? `, and {${familiar.role}} is back` : ""));
}

// In a city, its leader does what the vizier would do at home.
function voice(matter, role = "vizier") {
  if (role === "post") {
    return matter.parts.post;
  }
  if (role === "vizier" && matter.place !== "court" && !state.cities[matter.place].dead) {
    return "noble" + matter.place;
  }
  return speaker(matter, role);
}

function afford(cost = {}) {
  return Object.keys(cost).every((key) => state[key] >= cost[key]);
}

// What decides whether the pharaoh would say it (src/rules/what-you-would-say.js).
const natureOf = ({ kind }, { tags, only, unlike }) => (kind === "oracle" ? {} : { tags, only, unlike });

function apply(matter, { did, tags, to, pulls, cost = {}, gain = {} }, share = 1) {
  for (const key in cost) {
    state[key] -= cost[key];
  }
  for (const key in gain) {
    state[key] += gain[key];
  }
  deedPullsKing(pulls);
  const faction = FACTION_OF[matter.parts.post || matter.parts.handler];
  if (did || to) {
    const felt = Object.fromEntries(Object.entries(tags || {}).map(([tag, size]) => [tag, size * share]));
    doDeed(did ? fill(matter, did) : "", felt, { to: to && faction ? { [faction]: to * share } : {} });
  }
}

const costLine = (cost) =>
  cost
    ? "Costs " +
      Object.entries(cost)
        .map(([key, size]) => size + " " + key)
        .join(" and ")
    : "";

function comeBackLater(matter, way, echo) {
  matter.settled = 1;
  if (echo && storyBegins()) {
    const store = matterStore();
    store.due.push({ id: matter.id, way, at: store.month + months(echo.months), reign: state.reign });
  }
}

// What was said in this one hearing can matter more than how it was settled.
const ownEcho = (matter, way) => pleaEcho(matter, way) || oathEcho(MADE[matter.kind], matter, way);

function echoOf(matter, way) {
  if (matter.kind === "small") {
    return way === "left" ? null : smallThing(matter).opts[way].echo;
  }
  const own = ownEcho(matter, way);
  if (own) {
    return own;
  }
  const echoes = MADE[matter.kind].echoes[way] || {};
  return matter.truth in echoes ? echoes[matter.truth] : echoes.any;
}

// How it got here, as afterwards.js names it: "thief.sack.hungry", or "small.onion.0".
function pathOf(matter, way) {
  if (matter.kind === "small") {
    return "small." + matter.parts.thing + "." + way;
  }
  const own = ownEcho(matter, way);
  if (own) {
    return own.path;
  }
  const known = matter.truth in (MADE[matter.kind].echoes[way] || {});
  return [matter.kind, way, known ? matter.truth : "any"].join(".");
}

// If there's more to come of this, it comes. `step` is the number of an answer, or "then" if nothing was asked.
function goOn(matter, way, path, step) {
  const next = path + step;
  if (AFTERWARDS[next] && storyGoesOn()) {
    const store = matterStore();
    const at = store.month + months(AFTERWARDS[next].months);
    store.due.push({ id: matter.id, way, path: next, at, reign: state.reign });
  }
}

// Words that may differ with the truth: a line, a list, or { truth: line or list, any: line or list }.
const forTruth = (value, truth) =>
  value && typeof value === "object" && !Array.isArray(value) ? value[truth] || value.any : value;

function settle(matter, way) {
  const kind = MADE[matter.kind];
  const { reply: answer, ...deed } = kind.ways[way];
  const reply = typeof answer === "function" ? answer(matter) : answer;
  apply(matter, deed);
  comeBackLater(matter, way, echoOf(matter, way));
  rememberHearing(matter, way);
  const opts = pleaOptions(matter, way, {
    plain: (who, key, text, mood) => ({ who: voice(matter, who), mood, text: words(matter, key, text) }),
    change(ending) {
      const store = matterStore();
      store.due = store.due.filter(({ id }) => id !== matter.id);
      apply(matter, pleaDeed(matter, way, ending));
      comeBackLater(matter, way, echoOf(matter, way));
      rememberHearing(matter, way);
    },
  });
  return {
    who: voice(matter, reply.who),
    mood: forTruth(reply.mood, matter.truth) || "calm",
    text: words(matter, way, forTruth(reply.text, matter.truth)),
    ...(opts ? { opts } : {}),
  };
}

// A phone has room for about six choices. When there are more, everything to do with one person goes behind one of them.
const ROOM = 6;
const MOST = 7;
const LAST = ["night", "judge"];

// If there are still too many, the last few questions go behind one choice. `key` is where the choices keep their names.
export function foldQuestions(scene, key) {
  const name = (option) => option[key];
  if (scene.opts.length <= MOST) {
    return scene;
  }
  const last = scene.opts.filter((option) => LAST.includes(name(option)));
  const questions = scene.opts.filter((option) => !LAST.includes(name(option)));
  const shown = questions.slice(0, MOST - 1 - last.length);
  const folded = {
    ...scene,
    opts: [
      ...shown,
      {
        [key]: "more",
        t: "There’s something else that I want to ask.",
        f: () => ({
          ...scene,
          opts: [
            ...questions.slice(shown.length),
            { [key]: "else", t: "Something else first.", f: () => folded },
          ],
        }),
      },
      ...last,
    ],
  };
  return folded;
}

function fewer(scene) {
  const { opts } = scene;
  const about = (role) => opts.filter((option) => option.role === role);
  if (opts.length <= ROOM) {
    return opts;
  }
  return opts
    .filter(({ role }, index) => !role || about(role).length < 2 || opts.indexOf(about(role)[0]) === index)
    .map((option) =>
      option.role && about(option.role).length > 1
        ? {
            name: "more",
            t: `I have something to ask {${option.role}}.`,
            f: () => ({
              ...scene,
              opts: [...about(option.role), { name: "else", t: "Something else first.", f: () => scene }],
            }),
          }
        : option,
    );
}

// Heard out question by question, for as long as the pharaoh likes. The kind says what can be asked.
function hearing(matter) {
  const { ways, hearing: ownHearing } = MADE[matter.kind];
  const hear = ownHearing || ((asked, table) => askOn(MADE[matter.kind], asked, table));
  const named = (scene) =>
    scene && {
      ...scene,
      ...(scene.opts
        ? {
            opts: foldQuestions({ ...scene, opts: fewer(scene) }, "name").opts.map(
              ({ way, name, t, unlike, f }) => ({
                unlike,
                ...(way ? natureOf(matter, ways[way]) : {}),
                way: way || name, // the name of the choice, for comparing with adviceFrom
                t: fill(matter, t || ways[way].t),
                sub: way ? costLine(ways[way].cost) : "",
                ok: () => !way || afford(ways[way].cost),
                f: () => named(f()),
              }),
            ),
          }
        : {}),
    };
  return named(
    hear(matter, {
      tell: (who, key, text, mood = "calm") => ({
        who: voice(matter, who),
        mood,
        text: key ? words(matter, key, text) : text,
      }),
      settle: (way) => settle(matter, way),
      // Ends this sitting. The same matter comes back by itself, with `flag` set to what it was waiting for.
      again: (flag, wait) => {
        const store = matterStore();
        matter.watching = flag;
        store.due.push({ id: matter.id, again: 1, at: store.month + months(wait), reign: state.reign });
      },
    }),
  );
}

function openSmallThing(matter) {
  const thing = smallThing(matter);
  const who = voice(matter, thing.who || "caller");
  return {
    who,
    mood: thing.mood || "calm",
    text: thing.text,
    opts: thing.opts.map((option, index) =>
      smallChoice(matter, who, option, pathOf(matter, index), () =>
        comeBackLater(matter, index, option.echo),
      ),
    ),
  };
}

// An answer may bring more to say, for as long as it has choices of its own.
function smallChoice(matter, who, option, path, chosen) {
  return {
    t: option.t,
    ...natureOf(matter, option),
    f: () => {
      apply(matter, option);
      chosen();
      return {
        who,
        mood: option.mood || "calm",
        text: option.text,
        ...(option.opts
          ? {
              opts: option.opts.map((next, index) =>
                smallChoice(matter, who, next, path + "~" + index, () => goOn(matter, 0, path, "~" + index)),
              ),
            }
          : {}),
      };
    },
  };
}

// The pharaoh hears it: first what they say, then as many questions as they like, then the decision.
export function openMatter(matter) {
  return matter.kind === "small" ? openSmallThing(matter) : hearing(matter);
}

// For the night before a judgement (src/evening/night.js): settling it before anybody has woken up, going on with it in the
// morning, and what the kind says about the people in it.
export const settleNow = (matter, way) => settle(matter, way);
export const kindOf = (matter) => MADE[matter.kind];
export function goOnHearing(matter, line) {
  return { ...hearing(matter), ...line };
}
export const matterById = (id) => matterStore().known.find((item) => item.id === id);
export function cameOutAtNight(matter) {
  const { cameOut } = MADE[matter.kind];
  if (cameOut) {
    cameOut(matter);
  } else {
    learned(matter).known = 1;
  }
}

function wayOf(matter, post) {
  const { ways } = MADE[matter.kind];
  const usual = Object.keys(ways).filter((way) => !ways[way].only);
  const byStyle = (style) => Object.keys(ways).find((way) => ways[way].style === style);
  if (matter.parts.post === post) {
    return byStyle("kind"); // it was their own favour
  }
  const nature = state.pers[post];
  const likes = LIKES[nature && nature.kind] || ["kind", "fair"];
  return likes.map(byStyle).find(Boolean) || pick(usual);
}

// Somebody else settles it, their own way. What they tell you may not be what they did.
export const handBy = (matter, post) => whileOthersDecide(() => settledBy(matter, post));

function settledBy(matter, post) {
  matter.parts.handler = nameOfPost(post);
  if (matter.kind === "small") {
    apply(matter, smallThing(matter).opts[0], BY_SOMEBODY_ELSE);
    comeBackLater(matter, 0, null);
    return {
      who: post,
      mood: "calm",
      text: words(matter, "report", [
        "I saw to that visitor for you, Pharaoh. There was nothing to decide, really, but we talked for a while, and I was sorry that you’d missed it.",
        "It was only a small matter, Pharaoh, and it’s been dealt with. I came in expecting trouble, and I’ve been in a good temper ever since.",
      ]),
    };
  }
  const { ways, reports } = MADE[matter.kind];
  const way = wayOf(matter, post);
  if (!matter.parts.post) {
    matter.parts.post = post;
  }
  const { did, tags } = ways[way];
  const open = ways[way].reports
    ? {}
    : { did: did.replace(/^You /, "{handler} settled it for you: you "), tags };
  apply(matter, open, BY_SOMEBODY_ELSE);
  comeBackLater(matter, way, echoOf(matter, way));
  const told = ways[way].reports || way;
  return { who: post, mood: "calm", text: words(matter, "report." + told, reports[told]) };
}

// What somebody at court would do about it, or null if they've nothing to say. `way` names the choice they'd make.
export function adviceFrom(matter, post) {
  const kind = MADE[matter.kind];
  if (!kind || !kind.advice || !state.pers[post]) {
    return null;
  }
  const nature = state.pers[post].kind;
  const { key, way, text } = kind.asks ? adviceOn(kind, matter, nature) : kind.advice(matter, nature);
  return { who: post, mood: "calm", way, text: words(matter, key, text) };
}

// Nobody dealt with it.
export function leaveIt(matter) {
  comeBackLater(matter, "left", echoOf(matter, "left"));
}

// Something comes of what you decided. It may be the first you hear of it, or the third.
function echoScene(matter, { way, path = pathOf(matter, way) }) {
  const echo = AFTERWARDS[path] || echoOf(matter, way);
  const role = echo.who || "caller";
  const who = role === "post" ? matter.parts.post : speaker(matter, role);
  apply(matter, { gain: echo.gain, to: echo.to, tags: {} });
  goOn(matter, way, path, ".then");
  return {
    who,
    mood: echo.mood || "calm",
    text: words(matter, "echo." + path, echo.text),
    ...(echo.opts
      ? {
          opts: echo.opts.map((option, index) => ({
            ...natureOf(matter, option),
            t: fill(matter, option.t),
            sub: costLine(option.cost),
            ok: () => afford(option.cost),
            f: () => {
              apply(matter, option);
              goOn(matter, way, path, "." + index);
              return { who, mood: option.mood || "calm", text: fill(matter, option.text) };
            },
          })),
        }
      : {}),
  };
}

// Returns whether anything did.
function somethingComesBack() {
  const store = matterStore();
  store.due = store.due.filter((item) => item.reign === state.reign && store.month - item.at <= TOO_LATE);
  const next = store.due.filter((item) => item.at <= store.month).sort((one, other) => one.at - other.at)[0];
  const matter = next && store.known.find((item) => item.id === next.id);
  store.due = store.due.filter((item) => item !== next);
  if (matter) {
    queueScene(next.again ? hearing(matter) : echoScene(matter, next));
  }
  return !!matter;
}

// You turned down everybody who asked for a place at court, and now there are others.
function othersComeToCourt() {
  const scene = othersHaveCome();
  if (scene) {
    queueScene(scene);
  }
  return !!scene;
}

// Call once a month. At most one thing is heard of in a month, so old matters don't crowd out new ones.
export function mattersPassMonth({ closing = false } = {}) {
  const asked = state.q.length;
  matterStore().month++;
  newForemenStart();
  metalsMove();
  armyPassesMonth();
  animalsPassMonth(closing);
  // One thing comes back in a month. Matters and everything else take turns at going first, so neither waits for ever.
  const matterFirst = matterStore().month % 2;
  const spoken =
    invasionPassesMonth() ||
    animalsAreSeen(queueScene) ||
    othersComeToCourt() ||
    quarrelsPassMonth() ||
    boatIsMissed(queueScene) ||
    boatNeedsMending(queueScene) ||
    feluccaIsMissed(queueScene) ||
    metalsAreMissed() ||
    (matterFirst && somethingComesBack());
  plotsPassMonth(laterPassesMonth(spoken) || (!matterFirst && somethingComesBack()));
  nobodyAskedFor(asked);
}

export { accuse, clueAt, plotIn, suspects } from "./plots.js";
