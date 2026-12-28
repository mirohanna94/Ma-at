// Hears out a matter whose kind lists what can be asked in `asks`. Each answer may open new questions, and the hearing
// goes on until the pharaoh gives judgement. The theft has rules of its own, in thief.js.
import { random } from "../rules/random.js";

const HARSH = ["soldier", "oldfashioned"];
const SLY = ["slimy", "climber"];

export const nature = () => ({ brave: random() < 0.5 ? 1 : 0, open: random() < 0.5 ? 1 : 0 });
export const sideOf = (kind) => (HARSH.includes(kind) ? "harsh" : SLY.includes(kind) ? "sly" : "kind");

// What has been asked and found out. `known` is set once the truth has come out.
export const learned = (matter) => (matter.learned = matter.learned || {});

const byTruth = (value, truth) =>
  value && typeof value === "object" && !Array.isArray(value) ? value[truth] || value.any : value;

// How far things have come, for the words before a judgement and for advice.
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
  const decide = () => ({
    ...table.tell("vizier", "judge." + stageOf(matter), judge[stageOf(matter)] || judge.any),
    opts: Object.keys(ways)
      .filter((way) => !ways[way].hidden && (!ways[way].when || ways[way].when(known, matter.truth)))
      .map((way) => ({ way, f: () => table.settle(way) })),
  });
  const next = () => [
    ...Object.keys(asks).filter(isOpen).map(put),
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
