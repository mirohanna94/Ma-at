// The sails of every boat on the river. While there's a weavers' guild they're big, white and whole, and without one they're
// small and patched. When that changes, the crew lower the old sail, roll it up and take it below, bring up the new one and
// hoist it (src/movement/sail-crews.js). The boats are in a few groups, one after another, so that the river isn't bare all at
// once. All the boats of a group share one shape, which is changed here and nowhere else.
import { BufferAttribute } from "three";
import { sailsAreFine } from "../guilds/benefits.js";
import { clamp, lerp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { cedarRig, feluccaRig, wholeSail } from "./boat-sails.js";
import { mergeWithSails } from "./sail-cloth.js";
import { cedarWithoutSail, feluccaWithoutSail } from "./sailing-boats.js";
import { models } from "./shapes.js";

export const SAIL_GROUPS = 4;
const TAKES = 17; // seconds for one boat
const APART = 3.5; // seconds between one group and the next
const PACE = { poor: 0.85, fine: 1.4, bare: 0.3 };

// When each part of the work begins and ends, as shares of the time it takes.
export const WORK = {
  comes: [0, 0.08],
  lowers: [0.09, 0.32],
  stows: [0.34, 0.47],
  fetches: [0.49, 0.62],
  hoists: [0.65, 0.89],
  goesBack: [0.91, 1],
};
export const partDone = (share, [from, to]) => clamp((share - from) / (to - from), 0, 1);
const smooth = (value) => value * value * (3 - 2 * value);

const RIGS = {
  felucca: { without: feluccaWithoutSail, rig: feluccaRig },
  cedarBoat: { without: cedarWithoutSail, rig: cedarRig },
  cedarBoatTorn: {
    without: cedarWithoutSail,
    rig: (moment) => cedarRig(moment, true),
  },
};

let game = null;
// `was` and `is` are the sails before and after, and `share` how far the work is. Below 0 the group is still waiting.
let groups = Array.from({ length: SAIL_GROUPS }, () => ({ was: "poor", is: "poor", share: 1 }));

const groupOf = (number) => number % SAIL_GROUPS;
/** The name of this boat's shape among the models. The first group has the plain names, for boats that lie still. */
export const underSail = (kind, number = 0) => kind + (groupOf(number) || "");

/** How far the crew of this boat are with changing the sail, or null while there's nothing to change. */
export function sailWork(number) {
  const { share } = groups[groupOf(number)];
  return share >= 0 && share < 1 ? share : null;
}

function momentOf({ was, is, share }, seconds) {
  if (share >= 1 || share < 0) {
    return wholeSail(share < 0 ? was : is);
  }
  const lowers = partDone(share, WORK.lowers);
  const stows = partDone(share, WORK.stows);
  const fetches = partDone(share, WORK.fetches);
  const hoists = partDone(share, WORK.hoists);
  const fills = partDone(share, WORK.goesBack);
  // The wind goes out of the old sail as soon as it's let go, and into the new one with a clap.
  const wind =
    fetches < 1
      ? 1 - 0.85 * smooth(partDone(share, WORK.comes))
      : lerp(0.15, 1, 1 - Math.exp(-fills * 6) * Math.cos(fills * 11));
  return {
    kind: stows === 0 ? was : fetches === 1 ? is : null,
    raised: fetches === 1 ? smooth(hoists) : 1 - smooth(lowers),
    wind,
    flaps: seconds * smooth(fetches < 1 ? partDone(share, WORK.comes) : 1 - fills),
    size: lerp(
      was === "fine" ? 1 : 0,
      is === "fine" ? 1 : 0,
      smooth(partDone(share, [WORK.stows[0], WORK.fetches[1]])),
    ),
    open:
      partDone(share, [WORK.lowers[1], WORK.stows[0] + 0.04]) *
      (1 - partDone(share, [WORK.fetches[1] - 0.04, WORK.hoists[0]])),
    down: stows > 0 && stows < 1 ? { kind: was, share: 1 - stows } : null,
    up: fetches > 0 && fetches < 1 ? { kind: is, share: fetches } : null,
  };
}

const hulls = {};
const NAMES = ["position", "normal", "color", "sail"];

function dress(number, moment) {
  for (const [boat, { without, rig }] of Object.entries(RIGS)) {
    hulls[boat] ??= mergeWithSails([without()]);
    const shape = models[underSail(boat, number)];
    const parts = [hulls[boat], rig(moment)];
    const corners = parts.reduce((sum, part) => sum + part.getAttribute("position").count, 0);
    for (const name of NAMES) {
      let now = shape.getAttribute(name);
      // The rolls need more room than a boat under sail does. The room stays, and what's left over isn't drawn.
      if (now.count < corners) {
        now = new BufferAttribute(new Float32Array(Math.ceil(corners * 1.3) * 3), 3);
        shape.setAttribute(name, now);
      }
      let at = 0;
      for (const part of parts) {
        const numbers = part.getAttribute(name).array;
        now.array.set(numbers, at);
        at += numbers.length;
      }
      now.needsUpdate = true;
    }
    shape.setDrawRange(0, corners);
  }
}

/** Makes the shapes of all groups, once the models are there. */
export function rigBoats() {
  for (let number = 0; number < SAIL_GROUPS; number++) {
    for (const boat in RIGS) {
      models[underSail(boat, number)] ??= models[boat].clone();
    }
  }
}

/** How fast this boat is, for whoever moves it. With the sail down she only drifts. */
export function sailPace(number = 0) {
  const { was, is, share } = groups[groupOf(number)];
  if (share < 0) {
    return PACE[was];
  }
  const slows = smooth(partDone(share, WORK.lowers));
  const gains = smooth(partDone(share, [WORK.hoists[0] + 0.1, 1]));
  return lerp(lerp(PACE[was], PACE.bare, slows), PACE[is], gains);
}

let clock = 0;
export function animateSails(seconds) {
  clock += seconds;
  const goal = sailsAreFine() ? "fine" : "poor";
  if (game !== state) {
    // A game that has just been opened shows them as they are.
    game = state;
    groups = groups.map((before) => {
      const same = before.share === 1 && before.is === goal;
      return { was: goal, is: goal, share: 1, stale: !same };
    });
  } else if (groups.some(({ is }) => is !== goal) && groups.every(({ share }) => share >= 1)) {
    groups = groups.map(({ is }, number) => ({ was: is, is: goal, share: (-number * APART) / TAKES }));
  }
  groups.forEach((group, number) => {
    const before = group.share;
    group.share = Math.min(1, before + seconds / TAKES);
    if (group.stale || (before < 1 && group.share > 0)) {
      group.stale = false;
      dress(number, momentOf(group, clock));
    }
  });
}
