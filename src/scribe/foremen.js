// What the foremen say. The pharaoh never sees a number for what a group thinks: the foreman's words tell it.
import { crewById, isTaught, skillAt, tradeOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { FOREMAN_SAYS, OPINIONS } from "../text/city-crews.js";

const UNHAPPY = 30;
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// As they're picked up: what they think of the pharaoh.
export function whatTheyThink(id) {
  const crew = crewById(id);
  return fill(OPINIONS.find(([below]) => crew.love < below)[1], { n: crew.foreman.n });
}
// As they're sent somewhere, or home.
export function whatTheySay(id, job) {
  const crew = crewById(id);
  const { n: trade } = tradeOf(crew);
  const skill = job && skillAt(crew, job);
  const turn = (state.turn + id) % 2;
  const words = !job
    ? FOREMAN_SAYS.home
    : crew.love < UNHAPPY
      ? FOREMAN_SAYS.unhappy
      : crew.guild && !isTaught(skill)
        ? fill(FOREMAN_SAYS.proud[turn], { trade })
        : skill === "other"
          ? fill(FOREMAN_SAYS.other[job], { trade })
          : FOREMAN_SAYS[skill][turn];
  return `${crew.foreman.n}: “${words}”`;
}
