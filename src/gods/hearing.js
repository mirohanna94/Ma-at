// Runs a long meeting about a god: questions to several people, going to look, telling somebody what you saw, and then a
// decision. The secret truth is in `facts.truth`, and nothing on screen ever says it outright.
//
// A plan has
//   open    { who, mood, text }
//   asks    { name: { t, who, mood, text, when } }          questions, in order
//   look    { t, arrive, spots: { name: { t, text, does } } }  there's time for two of them
//   faced   { name: { t, who, hides, holds, breaks, text } }   once the pharaoh has looked. `hides` lists the truths in
//                                                             which they have something to hide
//   judge   { unsure, <truth> }                             what the vizier says before the decision
//   ways    { name: { t, sub, cost, when, does, who, mood, text } }
// Any text can be a line, a list by truth ({ guilty, any }) or a function of the facts that gives one of those.
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { fillIn } from "./names.js";

const MOST_CHOICES = 7; // on a phone
const LOOKS = 2;

function read(value, facts) {
  if (typeof value === "function") {
    return read(value(facts), facts);
  }
  return value && typeof value === "object" ? read(value[facts.truth] ?? value.any, facts) : value;
}

// "noble", "priest" and "singer" are whoever that is in this city. Everybody else is somebody the game already knows.
export function speakerOf(who, facts) {
  return who === "noble"
    ? "noble" + facts.city
    : who === "priest"
      ? "holy" + facts.city
      : who === "singer"
        ? facts.guest
        : who;
}

export const line = (facts, who, mood, text, opts) => ({
  ...(who ? { who: speakerOf(who, facts) } : {}), // without one, whoever was speaking goes on
  mood: read(mood, facts) || "calm",
  text: fillIn(facts, read(text, facts)),
  ...(opts ? { opts } : {}),
});

const costLine = (cost) =>
  "Costs " +
  Object.entries(cost)
    .map(([goods, amount]) => amount + " " + goods)
    .join(" and ");

// An option that may cost something. Used for decisions here, and for answers when somebody comes back.
export function choice(facts, { t, unlike, sub, cost, does, who, mood, text, opts }) {
  const small = [cost && costLine(cost), sub].filter(Boolean).join(". ");
  return {
    t: fillIn(facts, t),
    unlike,
    ...(small ? { sub: fillIn(facts, small) } : {}),
    ...(cost ? { ok: () => Object.keys(cost).every((goods) => state[goods] >= cost[goods]) } : {}),
    f: () => {
      for (const goods in cost) {
        state[goods] -= cost[goods];
      }
      does?.(facts);
      return text
        ? line(
            facts,
            who,
            mood,
            text,
            opts?.map((next) => choice(facts, next)),
          )
        : null;
    },
  };
}

// Somebody timid gives way when they're shown what the pharaoh knows, and so does anybody who truly fears the god.
export const givesWay = (person) => is(person, "timid") || is(person, "devout", true);

export function hearing(plan, facts, people = {}) {
  const asked = {};
  const seen = [];
  const known = () => facts.known;

  const next = () => {
    const list = [];
    for (const name in plan.asks) {
      const ask = plan.asks[name];
      if (!asked[name] && (!ask.when || ask.when(facts))) {
        list.push({
          t: fillIn(facts, ask.t),
          f: () => {
            asked[name] = 1;
            ask.does?.(facts);
            return line(facts, ask.who, ask.mood, ask.text, next());
          },
        });
      }
    }
    if (!seen.length) {
      list.push({
        t: fillIn(facts, plan.look.t),
        f: () => line(facts, "vizier", "calm", plan.look.arrive, spots()),
      });
    } else {
      for (const name in plan.faced) {
        if (!asked["faced." + name]) {
          list.push({ t: fillIn(facts, plan.faced[name].t), f: () => face(name) });
        }
      }
    }
    return [
      ...list.slice(0, MOST_CHOICES - 1),
      { t: "I’m ready to decide.", f: () => line(facts, "vizier", "calm", judgeText(), decisions()) },
    ];
  };

  const spots = () =>
    Object.keys(plan.look.spots)
      .filter((name) => !seen.includes(name))
      .map((name) => {
        const spot = plan.look.spots[name];
        return {
          t: fillIn(facts, spot.t),
          f: () => {
            seen.push(name);
            spot.does?.(facts);
            return line(
              facts,
              spot.who || "vizier",
              spot.mood,
              spot.text,
              seen.length < LOOKS ? spots() : next(),
            );
          },
        };
      });

  const face = (name) => {
    const { who, hides, holds, breaks, text } = plan.faced[name];
    asked["faced." + name] = 1;
    if (!hides.includes(facts.truth)) {
      return line(facts, who, "calm", text, next());
    }
    if (!givesWay(people[name])) {
      return line(facts, who, "calm", holds, next());
    }
    facts.known = 1;
    return line(facts, who, "afraid", breaks, next());
  };

  const judgeText = () => (known() && plan.judge[facts.truth]) || plan.judge.unsure;
  const decisions = () => {
    const ways = Object.values(plan.ways)
      .filter((way) => !way.when || way.when(facts))
      .map((way) => choice(facts, way));
    if (ways.length < MOST_CHOICES && next().length > 1) {
      ways.push({
        t: "Wait. There’s more that I want to ask.",
        f: () => line(facts, "vizier", "calm", MORE, next()),
      });
    }
    return ways;
  };

  return line(facts, plan.open.who, plan.open.mood, plan.open.text, next());
}

const MORE =
  "Of course, my lord. They’re all still here, and nobody has been told that you’d nearly finished.";
