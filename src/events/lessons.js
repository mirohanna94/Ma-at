// A week with the people's children, where they learn their parents' work or learn to write.
import { clamp } from "../lib/maths.js";
import { addTrust } from "../rules/cities.js";
import { writeInBook } from "../rules/family.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import {
  GOODBYE,
  JOIN_THEM,
  JOINED,
  JOINED_BOOK,
  SCHOOL,
  STAY_WITH_THEM,
  STAYED,
  TRADE_QUESTION,
  TRADES,
  WHERE,
} from "../text/lessons.js";

// The pharaoh spent a week with the children. `kind` is "trade" or "scribes". What it does to them when they grow up
// belongs here, and nowhere else.
function teachChildren(cityIndex, kind) {
  const city = state.cities[cityIndex];
  city.taught = city.taught || { trade: 0, scribes: 0 };
  city.taught[kind]++;
}

export function visitLessons(cityIndex, child) {
  const place = CITIES[cityIndex];
  const city = state.cities[cityIndex];

  return {
    who: "scribe",
    mood: "calm",
    text: WHERE.text,
    opts: ["trade", "scribes"].map((kind) => ({ t: WHERE[kind], f: () => lesson(kind) })),
  };

  function lesson(kind) {
    const teacher = kind === "trade" ? TRADES[place.id] : SCHOOL;
    const question = kind === "trade" ? TRADE_QUESTION : { t: SCHOOL.question, text: SCHOOL.answer };
    const says = (text, opts, mood = "calm") => ({
      who: "teacher" + cityIndex + kind,
      mood,
      text,
      ...(opts ? { opts } : {}),
    });
    const stay = {
      t: STAY_WITH_THEM[kind],
      f: () => {
        teachChildren(cityIndex, kind);
        addTrust(city, 4);
        return says(STAYED[kind], null, "pleased");
      },
    };
    const join = child && {
      t: JOIN_THEM.replace("{child}", child.n),
      f: () => {
        teachChildren(cityIndex, kind);
        addTrust(city, 3);
        child.love = clamp(child.love + 4, 0, 100);
        writeInBook(child, JOINED_BOOK[kind].replace("{city}", place.n));
        return { who: "kid" + state.kids.indexOf(child), mood: "pleased", text: JOINED[kind] };
      },
    };
    const answers = [stay, ...(join ? [join] : []), { t: GOODBYE, f: () => null }];
    return says(teacher.text, [{ t: question.t, f: () => says(question.text, answers) }, ...answers]);
  }
}
