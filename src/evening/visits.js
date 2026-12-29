// Sitting with somebody in the evening, in the palace. It takes no time, because Yousef wants the months at court to be for
// what happens there. Each of them has one evening a month for you.
import { spymasterIs } from "../army/spy.js";
import { visit } from "../events/audiences.js";
import { nameOfPost } from "../rules/people-names.js";
import { SECOND_WIFE, sitWithSecond } from "../marriage/second-wife.js";
import { state } from "../rules/state.js";
import { monthsSpent } from "../rules/time.js";
import { CITIES } from "../text/cities.js";
import { EVENING } from "../text/night-spy.js";
import { FACTIONS } from "../rules/factions.js";
import { evenings } from "./hosting.js";
import { spySays } from "./spymaster.js";

const MOST_GAINED = 3; // on a second evening in the same season, so that nobody can be won by sitting there
const COLD = 44;
const UNHAPPY = 36;

const monthNow = () => state.turn * 10 + monthsSpent();
// The children are kept by their id, because their places in the list can change.
const keyOf = (who) => (who.startsWith("kid") ? "child" + state.kids[+who.slice(3)].id : who);

export const isUp = (who) => evenings().with[keyOf(who)] !== monthNow();

export function sitWith(who) {
  const known = evenings().with;
  const key = keyOf(who);
  const again = known[key] !== undefined && Math.floor(known[key] / 10) === state.turn;
  known[key] = monthNow();
  if (who === "eyes") {
    return spymasterComes();
  }
  if (who === SECOND_WIFE) {
    return sitWithSecond(known[key]);
  }
  const child = who.startsWith("kid") ? state.kids[+who.slice(3)] : null;
  const most = again
    ? { L: state.fac.family.L + MOST_GAINED, love: child ? child.love + MOST_GAINED : 0 }
    : null;
  const scene = visit(who, { evening: { again } });
  return most ? gently(scene, most, child) : scene;
}

function gently(scene, most, child) {
  const { family } = state.fac;
  family.L = Math.min(family.L, most.L);
  if (child) {
    child.love = Math.min(child.love, most.love);
  }
  return scene && scene.opts
    ? {
        ...scene,
        opts: scene.opts.map((option) => ({ ...option, f: () => gently(option.f(), most, child) })),
      }
    : scene;
}

// ---- The spymaster, by the garden door

function whatIsHeard() {
  const { fac, cities } = state;
  const coldest = FACTIONS.slice().sort((one, other) => fac[one].L - fac[other].L)[0];
  const unhappy = cities
    .map((city, index) => ({ city, index }))
    .filter(({ city }) => !city.dead && !city.held && city.folk < UNHAPPY)
    .sort((one, other) => one.city.folk - other.city.folk)[0];
  // Somebody who has been bought, or is afraid, says that it's all quiet.
  const badNews = fac[coldest].L < COLD || !!unhappy;
  if (spymasterIs(badNews) !== "true") {
    return EVENING.quiet;
  }
  if (fac[coldest].L < COLD) {
    return EVENING.cold[coldest];
  }
  return unhappy ? EVENING.hungry.replace("{city}", CITIES[unhappy.index].n) : EVENING.quiet;
}

function spymasterComes() {
  const asked = {};
  const questions = () => [
    ...[
      ["heard", EVENING.heard, whatIsHeard],
      ["you", EVENING.you, () => spySays(EVENING.youSaid)],
      ["follow", EVENING.follow, () => EVENING.followSaid],
    ]
      .filter(([name]) => !asked[name])
      .map(([name, t, says]) => ({
        t,
        f: () => {
          asked[name] = 1;
          return { mood: "calm", text: says(), opts: questions() };
        },
      })),
    { t: EVENING.night, f: () => null },
  ];
  return { who: "eyes", room: "yours", mood: "calm", text: EVENING.arrive.any, opts: questions() };
}

export const spymasterName = () => nameOfPost("eyes");
