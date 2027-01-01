// What the vizier says about the plan on the scrolls. How it's made is in src/rules/vizier-plan.js. Nobody tells you when the vizier
// wants something else, but whatever they say that isn't true goes against something that you can see for yourself.
import { CITIES } from "../text/cities.js";
import { guildWouldDig, roadBeingLaid } from "../roads/roads.js";
import { ROAD_NAMES } from "../roads/text.js";
import { state } from "../rules/state.js";
import { GOALS, goalsNow, kindOfVizier, placedByPharaoh, planNow, setGoal } from "../rules/vizier-plan.js";
import {
  atMost,
  claimOf,
  crewsAt,
  eatenNow,
  groupName,
  guildOf,
  harvestOf,
  isBest,
  isMarching,
  jobName,
  jobOf,
  jobsOn,
  leftNow,
  missed,
  nameOf,
  PARTS,
} from "./season.js";
import { ANSWERS, GREETING, LATER, NOBODY, REASONS, WARNING, WISH, WISHES } from "./text.js";

const KEEP = 40; // hundreds of sacks that a careful vizier likes to see left
const GREEN = 9; // hundreds of sacks that one group makes on good land
const GOOD_CITY = 40; // and a whole city
const LITTLE = 4;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const the = (crew) => `the ${groupName(crew)}`;
const list = (names) => names.join(" and ").replace(/ and (?=.* and )/g, ", ");
const upper = (text) => text[0].toUpperCase() + text.slice(1);
export const sacks = (hundreds) =>
  hundreds <= 0 ? "hardly anything" : `${(hundreds * 100).toLocaleString("en")} sacks`;

const goalJobs = () => (planNow().goal ? GOALS[planNow().goal.which].jobs : []);
export function greeting(isNew) {
  const plan = planNow();
  const kind = kindOfVizier();
  if (!isNew) {
    return GREETING.agreed;
  }
  const words = GREETING[plan.met ? "again" : "first"][kind];
  plan.met = 1;
  return (
    words +
    (plan.done
      ? fill(WISH.done, WISHES[plan.done])
      : plan.goal && plan.goal.since < state.turn
        ? fill(WISH.still, WISHES[plan.goal.which])
        : "")
  );
}
export const wishes = () => goalsNow().map((which) => ({ which, want: WISHES[which].want }));
// Gives the vizier's answer: what it takes, and what has to wait for it.
export function wishFor(which) {
  const working = () => PARTS.flatMap((_, part) => jobsOn(part)).filter((job) => crewsAt(job).length);
  const before = working();
  setGoal(which);
  const now = working();
  const waits = before.filter((job) => !now.includes(job)).map((job) => `“${jobName(job)}”`);
  return (
    fill(which === "canal" && !guildWouldDig(roadBeingLaid()) ? WISHES.canal.byHand : WISHES[which].says, {
      name: ROAD_NAMES[state.roads?.now],
    }) +
    (waits.length ? fill(WISH.waits, { work: list(waits) }) : "") +
    WISH.changed
  );
}

function aboutJob(job) {
  const crews = crewsAt(job);
  const kind = kindOfVizier();
  if (!crews.length) {
    return NOBODY[job] ?? LATER[job.length % LATER.length];
  }
  if (kind === "gold" && job === "mine" && crews.length > 1) {
    return claimOf(job) ? ANSWERS.goldClaimed : ANSWERS.goldFound;
  }
  if (kind === "army" && (job === "barracks" || job === "smithy")) {
    return ANSWERS[job === "smithy" ? "armyArms" : "armyTrains"];
  }
  if (goalJobs().includes(job)) {
    return fill(WISH.for, WISHES[planNow().goal.which]) + REASONS[job];
  }
  const yours = crews.filter(placedByPharaoh);
  const experts = crews.filter((crew) => guildOf(crew) && isBest(crew, job));
  return (
    REASONS[job] +
    (yours.length
      ? fill(ANSWERS.yours, { people: list(yours.map(the)) })
      : experts.length
        ? fill(ANSWERS.skilled, { people: list(experts.map(the)) })
        : "")
  );
}
function aboutCrew(crew) {
  const [job, loss, kind] = [jobOf(crew), missed(crew), kindOfVizier()];
  const facts = { who: upper(the(crew)), the: the(crew), sacks: sacks(loss), city: nameOf(crew) };
  const say = (which) => fill(ANSWERS[which], facts);
  const flooded = state.season === 0;
  if (isMarching(crew)) {
    return say("marching");
  }
  if (kind === "gold" && job === "mine" && !guildOf(crew) && !placedByPharaoh(crew)) {
    return say("goldFarmers");
  }
  if (kind === "army" && job === "barracks" && !placedByPharaoh(crew)) {
    return say(guildOf(crew) ? "armyExperts" : "armyFarmers");
  }
  if (flooded) {
    return say(job ? "noLoss" : "flooded");
  }
  if (placedByPharaoh(crew)) {
    return say(job ? "yourOrder" : "calledHome");
  }
  if (!job) {
    return say(loss >= GREEN ? "green" : guildOf(crew) ? "inHand" : "home");
  }
  return guildOf(crew) && isBest(crew, job)
    ? say("best")
    : say("somebody") + (loss <= LITTLE ? ANSWERS.greener : "");
}
function aboutCity(city) {
  if (kindOfVizier() === "army" && CITIES[city].id === "ele") {
    return ANSWERS.armyElephantine;
  }
  const flooded = state.season === 0;
  const facts = { city: CITIES[city].n, sacks: sacks(harvestOf(city)) };
  return fill(
    ANSWERS[atMost(city) >= GOOD_CITY ? "goodLand" : "poorLand"] + ANSWERS[flooded ? "canGrow" : "grows"],
    facts,
  );
}
function aboutGrain() {
  const left = leftNow();
  return (
    fill(ANSWERS[left < 0 ? "short" : "grain"], { eats: sacks(eatenNow()), left: sacks(Math.abs(left)) }) +
    ANSWERS[left < 0 ? "bringThemHome" : left < KEEP ? "little" : "enough"]
  );
}
// What the vizier says against orders that the grain won't last for, or nothing when it does.
export function warning() {
  const short = -leftNow();
  if (short <= 0) {
    return "";
  }
  const kind = short > eatenNow() ? "anyway" : kindOfVizier();
  return fill(WARNING[kind] ?? WARNING.honest, { sacks: sacks(short) });
}
export const explain = ({ crew = null, where = null, city = null }) =>
  crew !== null
    ? aboutCrew(crew)
    : where !== null
      ? aboutJob(where)
      : city !== null
        ? aboutCity(city)
        : aboutGrain();
