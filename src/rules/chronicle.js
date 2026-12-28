// The record: log entries, deeds, and the small changes to loyalty and bonds that go with them.
import { clamp } from "../lib/maths.js";
import { deedPullsKing } from "./nature.js";
import { inTheirNames } from "./people-names.js";
import { withQuestions } from "./questions.js";
import { state } from "./state.js";

export function note(text, kind) {
  state.log.unshift({
    t: inTheirNames(text),
    k: kind || "",
    r: state.reign,
    y: state.year,
    s: state.season,
  });
  if (state.log.length > 400) {
    state.log.length = 400;
  }
  const king = state.king && state.king.book;
  if (
    king &&
    kind &&
    !/^(The harvest|The river|A fair|A great|The vineyards|You named|The caravan|Families|A messenger|An acolyte|The grain boats|The cook|The night guard|A wax|The oracle|Two Libyan|Somebody from|Two people at court|The guard|They’re saying)/.test(
      text,
    )
  ) {
    king.push({
      y: state.year,
      r: state.reign,
      t: inTheirNames(text),
    });
    if (king.length > 16) {
      king.shift();
    }
  }
}

export function recordDeed(deed, good) {
  deedPullsKing(deed);
  if (state.deeds.some((deed2) => deed2.k === deed && deed2.r === state.reign && !good)) {
    if (good) {
      state.deeds.push({
        k: deed,
        good: true,
        r: state.reign,
        y: state.year,
      });
    }
  } else {
    state.deeds.push({
      k: deed,
      good: !!good,
      r: state.reign,
      y: state.year,
    });
  }
}

export function shiftLoyalty(faction, change) {
  state.fac[faction].L = clamp(state.fac[faction].L + change, 0, 100);
}

export function queueScene(scene) {
  return state.q.push(withQuestions(scene));
}

export function shiftBond(city, change) {
  const city2 = state.cities[city];
  city2.bond = clamp(city2.bond + change, 0, 100);
}
