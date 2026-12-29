// The three farming areas: how each takes the flood, and whether it can feed its own towns.
//
// Everywhere has one crop a year. The river reaches the south first and drains from it first, four to six weeks before the
// north. A weak flood leaves some land dry and a high one breaks banks (Butzer, Early Hydraulic Civilization in Egypt).
// Which area suffers most from which flood is the game's own simplification.
import { canalsBring } from "../canals/canals.js";
import { remembers } from "./city-moods.js";
import { note, queueScene } from "./chronicle.js";
import { childrenGoHungry } from "./children.js";
import { peopleDie, someDead } from "./deaths.js";
import { doDeed } from "./feelings.js";
import { state } from "./state.js";
import { deltaFarmers } from "./towns.js";
import { CITIES } from "../text/cities.js";
import { FARMLAND_LINES } from "../text/farmland.js";

const TAKES_THE_FLOOD = {
  delta: { low: 0.85, fair: 1.15, good: 1.15, over: 0.6 },
  middle: { low: 1, fair: 1, good: 1, over: 1 },
  thebes: { low: 1.35, fair: 0.9, good: 0.9, over: 1.2 },
};

const TOWNS = {
  delta: ["bub", "sai", "mem"],
  middle: ["her", "hrm"],
  thebes: ["abd", "wst", "edf", "ele"],
};

const NEEDS = 10; // grain a harvest, for the towns of one area

export function landYield(field) {
  return TAKES_THE_FLOOD[field][state.flood] * (field === "delta" ? deltaFarmers() : 1) * canalsBring(field);
}

export const townsOf = (field) =>
  TOWNS[field]
    .map((id) => CITIES.findIndex((city) => city.id === id))
    .filter((index) => !state.cities[index].dead && !state.cities[index].held);

// `harvest` holds what each area brought in. An area that can't feed its own towns asks for grain from the royal store.
export function townsEatFirst(harvest) {
  for (const field in TOWNS) {
    const missing = NEEDS - harvest[field];
    if (missing > 0 && townsOf(field).length) {
      queueScene(askForGrain(field, missing));
    }
  }
}

function askForGrain(field, missing) {
  const lines = FARMLAND_LINES[field];
  const everyTown = (change) => {
    for (const index of townsOf(field)) {
      remembers(index, change > 0 ? "fieldsFed" : "fieldsLeft", change > 0);
      const city = state.cities[index];
      city.folk = Math.max(0, Math.min(100, city.folk + change));
      city.you = Math.max(0, Math.min(100, city.you + change));
    }
  };
  return {
    who: "vizier",
    mood: "afraid",
    text: lines.short,
    opts: [
      {
        t: lines.send,
        sub: "Costs " + missing + " grain",
        ok: () => state.grain >= missing,
        f: () => {
          state.grain -= missing;
          everyTown(3);
          return { mood: "pleased", text: lines.sent };
        },
      },
      {
        t: "They’ll have to manage.",
        sub: "People there will die, and those towns won’t forget it",
        f: () => {
          const dead = peopleDie(someDead(20, missing > 5 ? 60 : 40), field);
          everyTown(-10);
          childrenGoHungry(townsOf(field));
          doDeed(lines.deed, { bread: -2, mercy: -1 });
          note(lines.news.replace("{number}", dead), "bad");
          return { mood: "hurt", text: lines.refused };
        },
      },
    ],
  };
}
