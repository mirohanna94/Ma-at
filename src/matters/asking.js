// Hears out a matter whose kind lists what can be asked in `asks`. Each answer may open new questions, and the hearing
// goes on until the pharaoh gives judgement. The theft has rules of its own, in thief.js.
import { rollTraits } from "../rules/random.js";
import { comesToMind } from "../rules/what-you-would-say.js";
import { familiarQuestions, reminder } from "./familiar.js";
import { lookQuestions } from "./looking.js";
import { oathQuestions, wordsIfSworn } from "./oath.js";
import { wishQuestions } from "./pleading.js";
import { learned } from "./tools.js";

const HARSH = ["soldier", "oldfashioned"];
const SLY = ["slimy", "climber"];

// Who somebody is: the same five sliders as everybody else, from 0 to 3, in the order brave to timid, gentle to harsh,
// devout to doubting, generous to grasping, open to guarded.
export function nature() {
  const tr = rollTraits();
  return { tr, brave: tr[0] < 2 ? 1 : 0, open: tr[4] < 2 ? 1 : 0 };
}
export const sideOf = (kind) => (HARSH.includes(kind) ? "harsh" : SLY.includes(kind) ? "sly" : "kind");

const byTruth = (value, truth) =>
  value && typeof value === "object" && !Array.isArray(value) ? value[truth] || value.any : value;

// How far things have come (`known` is set once the truth has come out), for the words before a judgement and for advice.
const stageOf = (matter) => (learned(matter).known ? matter.truth : "unsure");

export function askOn(kind, matter, table) {
  const { asks, judge, ways, open } = kind;
  const known = learned(matter);
  const isOpen = (name) => !known[name] && (!asks[name].when || asks[name].when(known, matter.truth));

  const answer = (name, ask, text) => {
    if (ask.shows && (ask.shows === true || ask.shows.includes(matter.truth))) {
      known.known = 1;
    }
    return {
      ...table.tell(
        ask.who,
        name + "." + matter.truth,
        byTruth(text, matter.truth),
        byTruth(ask.mood, matter.truth),
      ),
      opts: next(),
    };
  };
  const put = (name) => ({
    name,
    t: asks[name].t,
    f: () => {
      known[name] = 1;
      if (asks[name].back) {
        table.again(name, [1, 1]);
        return table.tell("vizier", name, asks[name].text);
      }
      return answer(name, asks[name], asks[name].text);
    },
  });
  // Only what can still be learned by it: once the truth is out, nobody has to swear.
  const oaths = () =>
    Object.keys(known.known ? {} : kind.oaths || {})
      .filter((role) => kind.oaths[role].when(known))
      .flatMap((role) => oathQuestions(kind, matter, role, { tell: goOn, plain: table.tell, cameOut }));
  const swornTo = () =>
    !known.known && Object.keys(kind.oaths || {}).map((role) => wordsIfSworn(matter, role));
  const decide = () => ({
    ...table.tell(
      "vizier",
      "judge." + stageOf(matter),
      (swornTo() || []).find(Boolean) ||
        (!known.known && reminder(matter)) ||
        judge[stageOf(matter)] ||
        judge.any,
    ),
    opts: Object.keys(ways)
      .filter(
        (way) =>
          !ways[way].hidden &&
          comesToMind(ways[way]) &&
          (!ways[way].when || ways[way].when(known, matter.truth)),
      )
      .map((way) => ({ way, f: () => table.settle(way) })),
  });
  const goOn = (...line) => ({ ...table.tell(...line), opts: next() });
  const cameOut = () => (known.known = 1);
  const next = () => [
    ...familiarQuestions(kind, matter, { tell: goOn, plain: table.tell, cameOut }),
    ...Object.keys(asks).filter(isOpen).map(put),
    ...(known.known
      ? wishQuestions(matter, goOn)
      : lookQuestions(matter, { tell: goOn, plain: table.tell, cameOut })),
    ...oaths(),
    { name: "judge", t: "I’m ready to decide.", f: decide },
  ];

  if (matter.watching) {
    const name = matter.watching;
    matter.watching = 0;
    return answer(name + ".back", { ...asks[name], ...asks[name].back }, asks[name].back.text);
  }
  return { ...table.tell(open.who, "", matter.text, open.mood), opts: next() };
}

export function adviceOn(kind, matter, nature) {
  const side = sideOf(nature);
  const stage = kind.advice[stageOf(matter)] ? stageOf(matter) : "unsure";
  // Nobody tells you to ask what you've already asked.
  const known = learned(matter);
  const said = [side, "harsh", "kind"].find((one) => !known[kind.advice[stage][one][0]]);
  const [way, text] = kind.advice[stage][said];
  return { key: "advice." + stage + said, way, text };
}
