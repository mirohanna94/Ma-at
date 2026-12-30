// People from court come in while you're giving out the work, and each of them wants somebody sent somewhere. What they want comes from
// src/rules/agendas.js. You're never told what they think of you: you hear it in how they talk, and you can see it in whom they
// ask for. A friend asks for people who are good at it or won't be missed in the fields, and the others for those you can least spare.
import { agendasNow } from "../rules/agendas.js";
import { FACTION_OF } from "../rules/factions.js";
import { state } from "../rules/state.js";
import { whatIsHidden } from "../rules/vizier-plan.js";
import { AGENDAS } from "../text/agendas.js";
import {
  cannotGo,
  crewsAt,
  groupName,
  groups,
  guildOf,
  isBest,
  jobOf,
  jobsOn,
  missed,
  PARTS,
} from "./season.js";
import { SEEN, THE_COURT_ANSWERS, THE_COURT_ASKS } from "./text.js";

const FOND = 50; // of loyalty
const WARNS = 0.7; // how often a friend who has seen something says so
const isFond = (who) => !FACTION_OF[who] || state.fac[FACTION_OF[who]].L >= FOND;

function whoSawIt(asking) {
  const hidden = whatIsHidden();
  const who =
    hidden &&
    ["priest", "governor", "trader"].find((one) => isFond(one) && !asking.some((other) => other.who === one));
  return who
    ? {
        who,
        mood: "afraid",
        job: null,
        crew: hidden.crew,
        text: SEEN[hidden.kind].replace("{people}", groupName(hidden.crew)),
        answers: THE_COURT_ANSWERS.fond,
      }
    : null;
}

// Somebody with something to ask for, or null.
export function whoComesIn() {
  const asking = agendasNow().filter(({ who, crews }) => who !== "vizier" && !crews);
  const warning = Math.random() < WARNS && whoSawIt(asking);
  if (warning) {
    return warning;
  }
  const open = PARTS.flatMap((_, part) => jobsOn(part));
  for (const { who, agenda, line } of asking) {
    const job = AGENDAS[agenda].places.find((place) => open.includes(place) && !crewsAt(place).length);
    const fond = isFond(who);
    const costs = (crew) => missed(crew) - (isBest(crew, job) ? 5 : 0);
    const [crew] = job
      ? groups()
          .filter((one) => !jobOf(one) && !cannotGo(one, job))
          .sort((one, other) =>
            fond
              ? costs(one) - costs(other)
              : !!guildOf(one) - !!guildOf(other) || missed(other) - missed(one),
          )
      : [];
    if (crew !== undefined) {
      const kind = fond ? "fond" : "cold";
      return {
        who,
        mood: "calm",
        job,
        crew,
        text: `${line} ${THE_COURT_ASKS[kind].replace("{people}", groupName(crew))}`,
        answers: THE_COURT_ANSWERS[kind],
      };
    }
  }
  return null;
}
