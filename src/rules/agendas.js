// Who at court wants something from the season's work. They stand behind the stone they care about, and they notice when
// nobody listens. Who stands where depends on how Egypt is doing, and it doesn't change while the pharaoh moves crews.
import { isDry } from "../mines/mines.js";
import { marching } from "../invasion/enemies.js";
import { note, shiftLoyalty } from "./chronicle.js";
import { crewsOf } from "./city-crews.js";
import { FACTION_OF } from "./factions.js";
import { copperFound } from "./metals.js";
import { wentThemselves } from "./own-trade.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";
import { AGENDAS, ASKED_BEFORE, STOPPED_ASKING } from "../text/agendas.js";

const MOST_BEHIND_A_STONE = 2;
const ASKS_BEFORE_STOPPING = 3;
const SEASONS_OF_SILENCE = 3;
const GOVERNOR_SAYS = "great lord"; // the governor never calls the pharaoh anything else
const HEARD = 1;
const NEVER_HEARD = -5;

// The same in one season however often it's asked, and without using up a random number.
const now = (who, oneIn) => (state.turn + who.length + state.reign) % oneIn === 0;

const WANTS = {
  general: () =>
    marching()
      ? "enemy"
      : state.training < 0.35
        ? "untrained"
        : now("general", 2)
          ? "ready"
          : now("general", 3) && !crewsOf("border").length && "patrol",
  priest: () =>
    state.site?.type === "temple" ? "temple" : now("priest", 2) && (state.stone < 6 ? "stone" : "offering"),
  vizier: () =>
    state.dyke < 0.4
      ? "canals"
      : state.gold < 8
        ? "treasury"
        : state.site && state.stone < 6
          ? "stone"
          : now("vizier", 2) && "upkeep",
  governor: () => (state.wine < 2 && state.season > 0 && !state.dry ? "vines" : state.dyke < 0.7 && "canals"),
  trader: () =>
    copperFound() && !isDry("copper") && now("trader", 2)
      ? "copper"
      : state.gold < 25
        ? "trade"
        : now("trader", 3) && !isDry("gold") && "moreGold",
};

// People who are there because it's their trade would have come anyway, so nobody feels that you listened.
const cameForThem = (agenda) =>
  AGENDAS[agenda].places.some((place) => crewsOf(place).some((crew) => !wentThemselves(crew)));
const crewsThere = (agenda) => AGENDAS[agenda].places.reduce((sum, place) => sum + crewsOf(place).length, 0);

// [{ who, stone, agenda, crews, line }]
export function agendasNow() {
  if (state.childhood) {
    return []; // his father's court has nothing to ask of a boy
  }
  const behind = {};
  const taken = new Set();
  return Object.keys(WANTS).flatMap((who) => {
    const agenda = WANTS[who]();
    // Two people never want the same work.
    const work = agenda && AGENDAS[agenda].places[0];
    if (!agenda || taken.has(work) || (state.unheeded?.[who] || 0) < 0) {
      return [];
    }
    const { stone, lines } = AGENDAS[agenda];
    behind[stone] = (behind[stone] || 0) + 1;
    if (behind[stone] > MOST_BEHIND_A_STONE) {
      return [];
    }
    taken.add(work);
    const crews = crewsThere(agenda);
    const lastTime = !crews && state.unheeded?.[who] === ASKS_BEFORE_STOPPING - 1;
    const line = lines[Math.min(crews, 2)] + (lastTime ? " " + ASKED_BEFORE : "");
    return [
      {
        who,
        stone,
        agenda,
        crews,
        line: who === "governor" ? line.replaceAll("Pharaoh", GOVERNOR_SAYS) : line,
      },
    ];
  });
}

// Called while the crews are still where they worked.
export function agendasPassSeason() {
  const asked = agendasNow();
  const unheeded = (state.unheeded ??= {}); // missing in older saves
  for (const who in unheeded) {
    if (unheeded[who] < 0) {
      unheeded[who]++;
    }
  }
  for (const { who, crews, agenda } of asked) {
    const faction = FACTION_OF[who];
    if (crews) {
      unheeded[who] = 0;
      if (faction && cameForThem(agenda)) {
        shiftLoyalty(faction, HEARD);
      }
      continue;
    }
    unheeded[who] = (unheeded[who] || 0) + 1;
    if (unheeded[who] >= ASKS_BEFORE_STOPPING) {
      unheeded[who] = -SEASONS_OF_SILENCE;
      if (faction) {
        shiftLoyalty(faction, NEVER_HEARD);
      }
      note(STOPPED_ASKING.replace("{name}", nameOfPost(who)), "bad");
    }
  }
}
