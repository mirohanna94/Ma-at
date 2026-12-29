// Small helpers for the scenes in the lands around Egypt.
import { draw, stranger } from "../matters/tools.js";
import { random } from "../rules/random.js";
import { ENDS, rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { LIVES } from "../text/successors.js";

export const say = (who, mood, text, more = {}) => ({ who, mood, text, ...more });
export const close = (t = "That’s all.") => ({ t, f: () => null });

// A visit has time for a few things. After each one, what is left is offered again. `between(left)` is what the guide
// says when something ended without a last word.
export function thingsToDo(left, things, between, leave) {
  const open = things.filter((thing) => !thing.done);
  if (!left || !open.length) {
    return [close(leave)];
  }
  return open.map((thing) => ({
    t: thing.t,
    f: () => {
      thing.done = true;
      const after = (reply) =>
        reply && reply.opts
          ? { ...reply, opts: reply.opts.map((option) => ({ ...option, f: () => after(option.f()) })) }
          : { ...(reply || between(left - 1)), opts: thingsToDo(left - 1, things, between, leave) };
      return after(thing.go());
    },
  }));
}

// The slider that somebody leans on most, as the word for its end.
const strongest = (tr) => {
  const far = tr.map((notch) => Math.abs(notch - 1.5));
  const slider = far.indexOf(Math.max(...far));
  return ENDS[slider][tr[slider] < 2 ? 0 : 1];
};

// Three Egyptians from different towns who ask for a post abroad. One line about each one's life hints at his nature.
export function candidates(title) {
  const towns = state.cities.flatMap((city, index) => (city.dead || city.held ? [] : [CITIES[index].n]));
  return [0, 1, 2].map((nth) => {
    const nature = rollNature();
    const person = stranger(title, { f: 0 });
    const from = towns.length ? towns.splice(Math.floor(random() * towns.length), 1)[0] : "Thebes";
    const word = strongest(nature.tr);
    return {
      ...nature,
      n: person.n,
      from,
      look: { ...person.look, hat: nth === 1 ? "wig" : "short", bare: 0 },
      life: draw("lives-" + word, LIVES[word]),
    };
  });
}

export const introduce = (three) =>
  three.map((one) => `${one.n} comes from ${one.from}. ${one.life}`).join(" ");
const GENTLE = 1;
export const kindest = (three) =>
  [...three].sort((one, other) => one.greed + one.tr[GENTLE] / 3 - other.greed - other.tr[GENTLE] / 3)[0];
export const greediest = (three) => [...three].sort((one, other) => other.greed - one.greed)[0];
