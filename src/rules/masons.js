// The master masons of Memphis: borrowing them for a building, and what happens if Memphis turns against you.
import { recordDeed, note, queueScene } from "./chronicle.js";
import { addBond, addFolk, addTrust, hatesKing } from "./cities.js";
import { state } from "./state.js";
import { townLevel } from "./towns.js";
import { BUILDINGS } from "../text/places.js";
import { MASON_LINES } from "../text/masons.js";

export const MEMPHIS = 1;

const memphis = () => state.cities[MEMPHIS];

function buildingName() {
  return BUILDINGS[state.site.type].n.replace(/^A(n| pair of)? /, "the ");
}

export function masonsAtWork() {
  return !!(state.site && state.site.masons);
}

// What the pharaoh can ask on a visit. The leader says no when the bond is weak, without saying why.
export function askForMasonsOption(cityIndex) {
  if (
    cityIndex !== MEMPHIS ||
    !state.site ||
    state.site.masons ||
    state.site.refused === state.turn ||
    townLevel("masons")
  ) {
    return null;
  }
  const who = "noble" + MEMPHIS;
  return {
    t: "Lend me your master masons for " + buildingName() + ".",
    sub: "It rises half as fast again. Memphis does without them until it’s done",
    f: () => {
      const willing = memphis().bond > 40 && memphis().folk > 34;
      if (willing) {
        state.site.masons = 1;
        note("The master masons of Memphis have gone to work on " + buildingName() + ".", "good");
      } else {
        state.site.refused = state.turn;
      }
      return {
        who,
        mood: willing ? "calm" : "hurt",
        text: willing ? MASON_LINES.yes : MASON_LINES.no,
        opts: [{ t: "Back to the boat.", f: () => null }],
      };
    },
  };
}

export function masonsPassSeason() {
  if (!masonsAtWork()) {
    return;
  }
  const city = memphis();
  if (city.dead || city.held) {
    state.site.masons = 0;
    return;
  }
  addBond(city, -1);
  addFolk(city, -1.5);
  const wantToLeave = !state.site.forced && (hatesKing(city) || city.stage === 2);
  if (wantToLeave && !state.q.some((scene) => scene.kind === "masons")) {
    queueScene(masonsWalkOff());
  }
}

// `building` has just been finished. Masons who were kept against their will leave a message on it.
export function masonsGoHome(building) {
  if (state.site.forced) {
    building.grudge = 1;
    note("The masons went home to Memphis. None of them has said a word about the building.", "bad");
    return;
  }
  addBond(memphis(), 6);
  addFolk(memphis(), 8);
  note("The masons went home to Memphis, and told everyone which parts were theirs.", "good");
}

function masonsWalkOff() {
  const answer = (mood, text) => ({ who: "vizier", mood, text });
  return {
    kind: "masons",
    who: "vizier",
    mood: "hurt",
    text: MASON_LINES.leaving,
    opts: [
      {
        t: "Let them go.",
        sub: "The building slows down",
        f: () => {
          leave();
          addTrust(memphis(), 5);
          return answer("calm", MASON_LINES.gone);
        },
      },
      {
        t: "Bread for their families, if they stay.",
        sub: "Costs 8 grain",
        ok: () => state.grain >= 8,
        f: () => {
          state.grain -= 8;
          addFolk(memphis(), 16);
          addTrust(memphis(), 14);
          addBond(memphis(), 8);
          return answer("pleased", MASON_LINES.fed);
        },
      },
      {
        t: "Nobody leaves until it’s finished.",
        unlike: "very open",
        sub: "They keep building",
        f: () => {
          state.site.forced = 1;
          addTrust(memphis(), -15);
          addFolk(memphis(), -8);
          recordDeed("deaf");
          return answer("afraid", MASON_LINES.forced);
        },
      },
    ],
  };

  function leave() {
    state.site.masons = 0;
    note("The master masons put down their chisels and went home to Memphis.", "bad");
  }
}
