// What the things that a job brings in are good for, for the red ink under the amount. Every number is asked of the rules.
import { BURNS, woodWork } from "../rules/acacia.js";
import { crewsOf } from "../rules/city-crews.js";
import { linenMade } from "../rules/linen.js";
import { WORTH as LINEN_PRICE } from "../rules/linen-season.js";
import { papyrusMade, SCRIBES_USE } from "../rules/papyrus.js";
import { WORTH as PAPYRUS_PRICE } from "../rules/papyrus-season.js";
import { state } from "../rules/state.js";
import { stoneNeeded } from "../rules/towns.js";
import { workResult } from "../rules/work.js";
import { amountOf } from "../text/amounts.js";
import { BUILDINGS } from "../text/places.js";
import { WORTH } from "./text.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const madeBy = (job, made) => crewsOf(job).reduce((sum, crew) => sum + made(crew), 0);

const GOOD_FOR = {
  scrolls() {
    const spare = madeBy("scrolls", papyrusMade) - SCRIBES_USE;
    return spare * PAPYRUS_PRICE < 0.05
      ? WORTH.scribes
      : fill(WORTH.papyrus, {
          used: amountOf("papyrus", SCRIBES_USE),
          gold: amountOf("gold", spare * PAPYRUS_PRICE),
        });
  },
  looms: () => fill(WORTH.linen, { gold: amountOf("gold", madeBy("looms", linenMade) * LINEN_PRICE) }),
  quarry() {
    const { c, n } = BUILDINGS[state.site?.type ?? "temple"];
    return fill(WORTH.stone, {
      building: n.replace(/ for Amun$/, ""),
      stone: amountOf("stone", (state.site?.c ?? c) * stoneNeeded()),
    });
  },
  // Ten bars are weapons for a hundred men.
  copper: () => fill(WORTH.copper, { men: Math.round(workResult("copper").v * 100).toLocaleString("en") }),
  wood: () =>
    madeBy("wood", (crew) => woodWork(crew).logs) > 0
      ? fill(WORTH.acacia, { logs: amountOf("acacia", BURNS) })
      : "",
};
export const goodFor = (job) => GOOD_FOR[job]?.() ?? "";
