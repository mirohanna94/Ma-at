// Somebody who stands in a boat and hands the goods over the side, one at a time, to whoever comes for them on the landing, or
// takes them from there and stacks them on the deck. It follows from when the others come (tripsOf in one-by-one.js), so it can be
// looked at from any moment on, and nothing goes from the boat to the land without a pair of hands.
import { clamp, lerp } from "../lib/maths.js";
import { turnBetween } from "./noticing.js";
import { drawReaching, GIVEN_TO, mix, TAKEN_FROM } from "./one-by-one.js";
import { drawAtWork, drawWalking } from "./river-people.js";

const OUT = 0.2; // where hands hold something
const HANDS = 0.37;
const PACE = 0.7;
// Seconds. When the others are in a hurry it all goes faster.
const REACHES = 0.35;
const LIFTS = 0.4;
const TURNS = 0.5;
const LETS_GO = 0.3;

const smooth = (share) => share * share * (3 - 2 * share);
const part = (now, from, long) => smooth(clamp((now - from) / Math.max(long, 1e-6), 0, 1));

/**
 * `aboard` is the boat: `spot(along, across, high)` gives [x, z, y] for a place on her deck, `slot(n)` how far along it thing number
 * n goes over the side, `lies(n)` its place on the deck, `faces` which way the landing is, `lane` how far across he stands, `raise`
 * how much higher than usual he holds things out to the landing, and `rests` where he sits when there's nothing to do.
 * Gives back { thingAt, draw }.
 */
export function boatman(now, trips, unloads, aboard, number) {
  const { spot, slot, lies, faces, lane, raise, rests } = aboard;
  const away = faces + Math.PI;
  const standsAt = (n) => spot(slot(n), lane, 0);
  const far = (one, other) => Math.hypot(other[0] - one[0], other[1] - one[1]);
  const walkFor = (one, other) => 0.25 + far(one, other) / PACE;
  const holds = ([x, z], turn, high) => {
    const [atX, atZ] = [x + Math.sin(turn) * OUT, z + Math.cos(turn) * OUT];
    return [atX, atZ, aboard.up(atX, atZ, high)];
  };
  const home = spot(...rests, 0);
  const order = trips
    .map((trip, n) => ({ n, meets: unloads ? trip.picks : trip.puts }))
    .sort((one, other) => one.meets - other.meets);
  // What he does for each of them, with the moments at which each part begins.
  const turns = order.map(({ n, meets }, i) => {
    const before = i ? standsAt(order[i - 1].n) : home;
    const at = standsAt(n);
    const walks = walkFor(before, at);
    const over = meets + (unloads ? TAKEN_FROM + 0.12 + LETS_GO : GIVEN_TO);
    return { n, meets, before, at, walks, over };
  });
  turns.forEach((one, i) => {
    const sinceLast = i ? one.meets - turns[i - 1].over : Infinity;
    if (unloads) {
      const all = one.walks + REACHES + LIFTS + TURNS;
      one.pace = Math.min(1, sinceLast / all);
      one.sets = one.meets - all * one.pace;
      one.reaches = one.sets + one.walks * one.pace;
      one.lifts = one.reaches + REACHES * one.pace;
      one.turns = one.lifts + LIFTS * one.pace;
    } else {
      // First he stacks what he has just been given.
      const all = TURNS * 2 + LIFTS + LETS_GO + one.walks;
      one.pace = Math.min(1, sinceLast / all);
      one.sets = one.meets - one.walks * one.pace;
    }
  });
  const paceAfter = (i) => turns[i + 1]?.pace ?? 1;

  // Where he has turned to with a thing in his hands, and where that is. From the deck to the landing, or back.
  const swings = (one, share, turned) => {
    const turn = away + Math.PI * share;
    const spotNow = holds(one.at, turn, HANDS + raise * share);
    return { turn, thing: [...spotNow, turned] };
  };
  const deckOf = (n) => [...lies(n), 0];

  // Everything about one thing at this moment: where it is while he is the one who has it, and how he holds it.
  function state(one, i) {
    const { n, meets, over } = one;
    if (unloads) {
      if (now < one.lifts) {
        return { turn: away, thing: deckOf(n), reach: part(now, one.reaches, REACHES * one.pace) };
      }
      const up = clamp((now - one.lifts) / (LIFTS * one.pace), 0, 1);
      if (up < 1) {
        return { turn: away, thing: [...mix(deckOf(n), holds(one.at, away, HANDS), up), 0], reach: 1 };
      }
      const share = part(now, one.turns, TURNS * one.pace);
      return {
        ...swings(one, share, Math.PI * share),
        reach: 1 - part(now, meets + TAKEN_FROM + 0.12, LETS_GO),
      };
    }
    const given = swings(one, 1, Math.PI);
    if (now < over) {
      return { ...given, reach: part(now, meets - 0.1, GIVEN_TO * 0.6) };
    }
    const pace = paceAfter(i);
    const share = 1 - part(now, over, TURNS * pace);
    if (share > 0) {
      return { ...swings(one, share, Math.PI * share), reach: 1 };
    }
    const down = clamp((now - over - TURNS * pace) / (LIFTS * pace), 0, 1);
    // Then he turns round again to see who comes next.
    const back = part(now, over + (TURNS + LIFTS + LETS_GO) * pace, TURNS * pace);
    return {
      turn: away + Math.PI * back,
      thing: [...mix(holds(one.at, away, HANDS), deckOf(n), down), 0],
      reach: 1 - part(now, over + (TURNS + LIFTS) * pace, LETS_GO * pace),
    };
  }

  const states = [];
  turns.forEach((one, i) => (states[one.n] = state(one, i)));

  function walks(from, to, share, turnsFrom, turnsTo) {
    const ahead = far(from, to) > 0.02 ? Math.atan2(to[0] - from[0], to[1] - from[1]) : turnsTo;
    const [x, z] = [lerp(from[0], to[0], smooth(share)), lerp(from[1], to[1], smooth(share))];
    const turn =
      share < 0.5
        ? turnBetween(turnsFrom, ahead, smooth(clamp(share / 0.3, 0, 1)))
        : turnBetween(ahead, turnsTo, smooth(clamp((share - 0.7) / 0.3, 0, 1)));
    drawWalking(x, z, turn, smooth(share) * far(from, to), number, {
      amount: Math.sin(share * Math.PI) ** 0.5,
      y: aboard.up(x, z, 0),
      beat: now * 3,
    });
  }

  function draw() {
    const i = turns.findLastIndex(({ sets }) => now >= sets);
    const one = turns[i];
    if (!one) {
      sitsDown();
      return;
    }
    const long = one.walks * one.pace;
    const came = (now - one.sets) / long;
    if (came < 1) {
      walks(one.before, one.at, came, faces, unloads ? away : faces);
      return;
    }
    // After the last one he goes back to his place in the shade.
    const last = i === turns.length - 1;
    const ends = one.over + (unloads ? 0 : TURNS * 2 + LIFTS + LETS_GO);
    if (last && now > ends) {
      const share = (now - ends) / walkFor(one.at, home);
      if (share >= 1) {
        sitsDown();
      } else {
        walks(one.at, home, share, faces, faces);
      }
      return;
    }
    const { turn, thing, reach } = states[one.n];
    drawReaching(one.at, thing, turn, reach, number);
  }

  function sitsDown() {
    drawAtWork(home[0], home[1], faces, "sit", number, now * 3, { y: home[2] });
  }

  return { thingAt: (n) => states[n].thing, draw };
}
