// The matters people bring to the pharaoh. Each is put together from who came, who it's about, what it's about and what
// is secretly true. What you decide comes back months later, and depends on that truth. See ideas/matters/README.md.
import { FACTION_OF } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { nameOfPost } from "../rules/people-names.js";
import { queueScene } from "../rules/chronicle.js";
import { laterPassesMonth } from "../rules/later.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { favour } from "./favour.js";
import { plotsPassMonth } from "./plots.js";
import { quarrel } from "./quarrel.js";
import { short } from "./short.js";
import { SMALL_THINGS } from "./small-things.js";
import { thief } from "./thief.js";
import { will } from "./will.js";
import { draw, fill, matterStore, months, roll, speaker, stranger, words } from "./tools.js";

const MADE = { thief, quarrel, favour, short, will };
const SMALL_WEIGHT = 4;
const SEEN_LATELY = 0.25; // how likely a kind is, compared with usual, when it has just been
const COMES_BACK = { withChoice: 0.8, without: 0.5 }; // how often a decision is heard of again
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
    matter.text = words(matter, "open", MADE[kind].open.text);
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
  return matter.kind === "small" ? smallThing(matter).title : fill(matter, MADE[matter.kind].title);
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

function apply(matter, { did, tags, to, cost = {}, gain = {} }, share = 1) {
  for (const key in cost) {
    state[key] -= cost[key];
  }
  for (const key in gain) {
    state[key] += gain[key];
  }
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
  if (echo && random() < (echo.opts ? COMES_BACK.withChoice : COMES_BACK.without)) {
    const store = matterStore();
    store.due.push({ id: matter.id, way, at: store.month + months(echo.months), reign: state.reign });
  }
}

function echoOf(matter, way) {
  if (matter.kind === "small") {
    return way === "left" ? null : smallThing(matter).opts[way].echo;
  }
  const echoes = MADE[matter.kind].echoes[way] || {};
  return matter.truth in echoes ? echoes[matter.truth] : echoes.any;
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
  return {
    who: voice(matter, reply.who),
    mood: forTruth(reply.mood, matter.truth) || "calm",
    text: words(matter, way, forTruth(reply.text, matter.truth)),
  };
}

function settleChoices(matter) {
  const { ways } = MADE[matter.kind];
  return Object.keys(ways)
    .filter((way) => !ways[way].hidden)
    .map((way) => ({
      t: fill(matter, ways[way].t),
      sub: costLine(ways[way].cost),
      ok: () => afford(ways[way].cost),
      f: () => settle(matter, way),
    }));
}

// Some kinds are heard out question by question, for as long as the pharaoh likes. The kind says what can be asked.
function hearing(matter) {
  const { ways, hearing: hear } = MADE[matter.kind];
  const named = (scene) =>
    scene && {
      ...scene,
      ...(scene.opts
        ? {
            opts: scene.opts.map(({ way, name, t, f }) => ({
              way: way || name, // the name of the choice, for comparing with adviceFrom
              t: fill(matter, t || ways[way].t),
              sub: way ? costLine(ways[way].cost) : "",
              ok: () => !way || afford(ways[way].cost),
              f: () => named(f()),
            })),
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

function lookInto(matter, name) {
  const look = MADE[matter.kind].looks[name];
  const seen = look.as(matter.truth);
  return {
    who: voice(matter, look.who),
    mood: forTruth(look.mood, seen) || "calm",
    text: words(matter, name + "." + seen, look.text[seen]),
    opts: settleChoices(matter),
  };
}

function openSmallThing(matter) {
  const thing = smallThing(matter);
  const who = voice(matter, thing.who || "caller");
  return {
    who,
    mood: thing.mood || "calm",
    text: thing.text,
    opts: thing.opts.map((option, index) => ({
      t: option.t,
      f: () => {
        apply(matter, option);
        comeBackLater(matter, index, option.echo);
        return { who, mood: option.mood || "calm", text: option.text };
      },
    })),
  };
}

// The pharaoh hears it: first what they say, then one chance to find out more, then the decision.
export function openMatter(matter) {
  if (matter.kind === "small") {
    return openSmallThing(matter);
  }
  if (MADE[matter.kind].hearing) {
    return hearing(matter);
  }
  const { open, looks } = MADE[matter.kind];
  return {
    who: voice(matter, open.who),
    mood: open.mood || "calm",
    text: matter.text,
    opts: [
      ...Object.keys(looks).map((name) => ({
        t: fill(matter, looks[name].t),
        f: () => lookInto(matter, name),
      })),
      ...settleChoices(matter),
    ],
  };
}

function wayOf(matter, post) {
  const { ways } = MADE[matter.kind];
  const byStyle = (style) => Object.keys(ways).find((way) => ways[way].style === style);
  if (matter.parts.post === post) {
    return byStyle("kind"); // it was their own favour
  }
  const nature = state.pers[post];
  const likes = LIKES[nature && nature.kind] || ["kind", "fair"];
  return likes.map(byStyle).find(Boolean) || pick(Object.keys(ways));
}

// Somebody else settles it, their own way. What they tell you may not be what they did.
export function handBy(matter, post) {
  matter.parts.handler = nameOfPost(post);
  if (matter.kind === "small") {
    apply(matter, smallThing(matter).opts[0], BY_SOMEBODY_ELSE);
    comeBackLater(matter, 0, null);
    return {
      who: post,
      mood: "calm",
      text: words(matter, "report", [
        "I saw to it, Pharaoh. You’d have enjoyed it.",
        "It’s done, Pharaoh. It was nothing, really. It was rather nice.",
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
  const { advice } = MADE[matter.kind] || {};
  if (!advice || !state.pers[post]) {
    return null;
  }
  const { key, way, text } = advice(matter, state.pers[post].kind);
  return { who: post, mood: "calm", way, text: words(matter, key, text) };
}

// Nobody dealt with it.
export function leaveIt(matter) {
  comeBackLater(matter, "left", echoOf(matter, "left"));
}

function echoScene(matter, way) {
  const echo = echoOf(matter, way);
  const role = echo.who || "caller";
  const who = role === "post" ? matter.parts.post : speaker(matter, role);
  apply(matter, { gain: echo.gain, to: echo.to, tags: {} });
  return {
    who,
    mood: echo.mood || "calm",
    text: words(matter, "echo." + way + "." + matter.truth, echo.text),
    ...(echo.opts
      ? {
          opts: echo.opts.map((option) => ({
            t: fill(matter, option.t),
            sub: costLine(option.cost),
            ok: () => afford(option.cost),
            f: () => {
              apply(matter, option);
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
    queueScene(next.again ? hearing(matter) : echoScene(matter, next.way));
  }
  return !!matter;
}

// Call once a month. At most one thing is heard of in a month, so old matters don't crowd out new ones.
export function mattersPassMonth() {
  matterStore().month++;
  plotsPassMonth(laterPassesMonth(somethingComesBack()));
}

export { accuse, clueAt, plotIn, suspects } from "./plots.js";
