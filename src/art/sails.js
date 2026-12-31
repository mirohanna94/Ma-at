// The sails of every boat on the river. While there's a weavers' guild they're big, white and whole, and without one they're
// small and patched. When that changes, each boat keeps the sail it has until it stops at the weavers' town
// (src/movement/sail-stops.js). There the crew lower the old sail, roll it up and take it below, bring up the new one and
// hoist it (src/movement/sail-crews.js). Only one boat does so at a time, so one shape of each kind is enough for the work.
import { BufferAttribute } from "three";
import { sailsAreFine } from "../guilds/benefits.js";
import { clamp, lerp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { cedarRig, feluccaRig, wholeSail } from "./boat-sails.js";
import { mergeWithSails } from "./sail-cloth.js";
import { cedarWithoutSail, feluccaWithoutSail } from "./sailing-boats.js";
import { models } from "./shapes.js";

const TAKES = 17; // seconds
const PACE = { poor: 0.85, fine: 1.4 };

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

/** Every shape of a boat under sail, apart from the one at work. */
export const SAILING_SHAPES = Object.keys(RIGS).flatMap((boat) => [boat, boat + "Fine"]);
const AT_WORK = "AtWork";
export const WORKING_SHAPES = Object.keys(RIGS).map((boat) => boat + AT_WORK);

let game = null;
let frame = 0;
const boats = new Map(); // name → { sail: "poor" or "fine", seen }
let work = null; // { name, was, is, share } for the boat that is changing its sail

export const sailsNow = () => (sailsAreFine() ? "fine" : "poor");

/** Which sail this boat has. One that hasn't been seen before was fitted out with what there is now. */
export function sailOf(name) {
  if (game !== state) {
    // A game that has just been opened shows them as they are.
    game = state;
    boats.clear();
    work = null;
  }
  const boat = boats.get(name) ?? { sail: sailsNow() };
  boat.seen = frame;
  boats.set(name, boat);
  return boat.sail;
}

/** Whether it has been on the river in the last few frames. */
export const isAfloat = (name) => boats.has(name);

/** The name of this boat's shape among the models. */
export function underSail(kind, name) {
  const sail = sailOf(name);
  return kind + (work?.name === name ? AT_WORK : sail === "fine" ? "Fine" : "");
}

/** For a boat that nobody is looking at. */
export function changeUnseen(name) {
  sailOf(name);
  boats.get(name).sail = sailsNow();
}
/** The crew begin, if no other boat is being seen to. */
export function beginWork(name) {
  if (work || sailOf(name) === sailsNow()) {
    return false;
  }
  work = { name, was: sailOf(name), is: sailsNow(), share: 0 };
  dress(momentOf(work, clock));
  return true;
}
/** How far the crew of this boat are with changing the sail, or null while there's nothing to change. */
export const sailWork = (name) => (work?.name === name ? work.share : null);
/** With this much of the work done the new sail is up, and she can go. */
export const SAIL_IS_UP = WORK.goesBack[0];

function momentOf({ was, is, share }, seconds) {
  if (share >= 1) {
    return wholeSail(is);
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

function dress(moment) {
  for (const [boat, { without, rig }] of Object.entries(RIGS)) {
    hulls[boat] ??= mergeWithSails([without()]);
    const shape = models[boat + AT_WORK];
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

/** Makes the shapes with a guild's sail, and the ones at work, once the models are there. */
export function rigBoats() {
  for (const [boat, { without, rig }] of Object.entries(RIGS)) {
    models[boat + "Fine"] = mergeWithSails([without(), rig(wholeSail("fine"))]);
    models[boat + AT_WORK] = models[boat].clone();
  }
}

/** How fast this boat is, for whoever moves it. */
export const sailPace = (name) => PACE[sailOf(name)];

let clock = 0;
export function animateSails(seconds) {
  clock += seconds;
  frame++;
  for (const [name, { seen }] of boats) {
    if (seen < frame - 3) {
      boats.delete(name);
    }
  }
  if (!work) {
    return;
  }
  const boat = boats.get(work.name);
  work.share = Math.min(1, work.share + seconds / TAKES);
  if (boat && work.share >= SAIL_IS_UP) {
    boat.sail = work.is;
  }
  if (!boat || work.share >= 1) {
    work = null;
    return;
  }
  dress(momentOf(work, clock));
}
