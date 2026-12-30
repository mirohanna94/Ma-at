// The people who have come to see the pharaoh and are waiting until somebody lets them in. Nobody walks in by themselves,
// apart from those with news that can't wait. The list isn't saved, because what people have to say can't be: a saved game
// is written as if somebody had seen to them all (src/rules/saving.js).
import { findPerson } from "../rules/people-lookup.js";
import { nameOfPost } from "../rules/people-names.js";
import { state } from "../rules/state.js";
import { clearLine, line } from "./waiting-list.js";

export { clearLine, line };

// A battle, a hungry year, a city that has risen, the end of a reign, and a building that is about to be placed.
const CANT_WAIT = ["battle", "hunger", "revolt", "place", "sail", "end", "crown", "claim"];

// Who is at the door. Now and then the vizier speaks for somebody who has asked to come.
export const whoWaits = ({ scene }) => scene.asker || scene.who;

export const canWait = (scene) => !CANT_WAIT.includes(scene.kind) && !scene.march && !scene.now;

// Who somebody is today. A job at court or a place in the family can pass to somebody else while they wait.
export function nameNow(who) {
  if (who?.startsWith("noble")) {
    return state.cities[+who.slice(5)]?.noble.n;
  }
  if (who?.startsWith("kid")) {
    const child = state.kids[+who.slice(3)];
    return child && child.at !== "dead" ? child.n : undefined;
  }
  return who && (findPerson(who)?.n ?? nameOfPost(who));
}

// Marks what is in the queue from `first` on as something the pharaoh hasn't asked for.
export function nobodyAskedFor(first = 0) {
  state.q.slice(first).forEach((scene) => (scene.waits = 1));
}

// Whoever can wait goes to stand in line, and only what can't stays in the queue.
export function sendToTheLine() {
  const waiting = state.q.filter((scene) => scene.waits && canWait(scene));
  state.q = state.q.filter((scene) => !waiting.includes(scene));
  line.push(
    ...waiting.map((scene) => ({ scene, name: nameNow(scene.asker || scene.who), turn: state.turn })),
  );
}

// Those who have died or lost their place since they came are gone.
export function stillWaiting() {
  const gone = line.filter((visitor) => nameNow(whoWaits(visitor)) !== visitor.name);
  gone.forEach(leaveLine);
  return line;
}

export function leaveLine(visitor) {
  const at = line.indexOf(visitor);
  if (at >= 0) {
    line.splice(at, 1);
  }
}
