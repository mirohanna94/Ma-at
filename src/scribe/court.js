// People from court come in while you're giving out the work, and each of them wants somebody sent somewhere. What they want comes from
// src/rules/agendas.js. You're never told what they think of you: you hear it in how they talk, and you can see it in whom they
// ask for. A friend asks for people who are good at it or won't be missed in the fields, and the others for those you can least spare.
import { agendasNow } from "../rules/agendas.js";
import { FACTION_OF } from "../rules/factions.js";
import { state } from "../rules/state.js";
import { isSpecialist } from "../rules/own-trade.js";
import { placedByPharaoh } from "../rules/placed-by-pharaoh.js";
import { crewById } from "../rules/city-crews.js";
import { whatIsHidden } from "../rules/vizier-plan.js";
import { AGENDAS } from "../text/agendas.js";
import { LENT, PLAN_NEEDS, TAKEN_FOR } from "../text/asks-for-specialists.js";
import {
  cannotGo,
  crewsAt,
  groupName,
  groups,
  isBest,
  isMarching,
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

// Anybody who wants people away from their own trade has to say who they are. They're only lent, for a season (`lent`).
const farmer = (crew) => !isSpecialist(crewById(crew));
function borrows(who, line, job) {
  const [crew] = groups()
    .filter((one) => !farmer(one) && !placedByPharaoh(one) && !isMarching(one))
    .filter((one) => !isBest(one, job) && jobOf(one) !== job && !cannotGo(one, job))
    .sort((one, other) => missed(one) - missed(other));
  if (crew === undefined) {
    return null;
  }
  const words = TAKEN_FOR[job] ?? TAKEN_FOR.other;
  const text = words[state.turn % words.length].replace("{people}", groupName(crew));
  return { who, mood: "calm", job, crew, lent: true, text: `${line} ${text}`, answers: LENT };
}
function vizierNeeds(open) {
  const job = state.plan?.wants;
  return job && open.includes(job) && !crewsAt(job).length
    ? borrows("vizier", PLAN_NEEDS[state.plan.goal && job !== "canals" ? "wish" : "banks"], job)
    : null;
}

// With the enemy on the way, or an army that can't fight, the spearmen who are there anyway aren't enough for the commander.
const WANTS_MORE = ["enemy", "untrained"];
const isEnough = ({ agenda, crews }) => crews > (WANTS_MORE.includes(agenda) ? 1 : 0);

// Somebody with something to ask for, or null.
export function whoComesIn() {
  const asking = agendasNow().filter((one) => one.who !== "vizier" && !isEnough(one));
  const warning = Math.random() < WARNS && whoSawIt(asking);
  if (warning) {
    return warning;
  }
  const open = PARTS.flatMap((_, part) => jobsOn(part));
  const needs = vizierNeeds(open);
  if (needs) {
    return needs;
  }
  for (const { who, agenda, line } of asking) {
    const job = AGENDAS[agenda].places.find(
      (place) => open.includes(place) && (!crewsAt(place).length || WANTS_MORE.includes(agenda)),
    );
    const fond = isFond(who);
    const costs = (crew) => missed(crew) - (isBest(crew, job) ? 5 : 0);
    const [crew] = job
      ? groups()
          .filter((one) => !jobOf(one) && farmer(one) && !cannotGo(one, job))
          .sort((one, other) => (fond ? costs(one) - costs(other) : missed(other) - missed(one)))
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
    const lent = job && borrows(who, line, job);
    if (lent) {
      return lent;
    }
  }
  return null;
}
