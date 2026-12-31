// The men on board of every boat that sails. Most of the time they sit in the bow. When there are new sails (src/art/sails.js)
// they lower the old one, stow it below deck, fetch the new one and haul it up.
import { stamp } from "../art/shapes.js";
import { deckOfCedar } from "../art/sailing-boats.js";
import { partDone, sailWork, WORK } from "../art/sails.js";
import { lerp } from "../lib/maths.js";
import { boatsUnderSail } from "./boats-afloat.js";
import { workerLook } from "./looks.js";
import { walkPose } from "./poses.js";
import { easedPose } from "./river-people.js";
import { drawTownsperson, roomForMore } from "./skeleton.js";

const TALL = 1.05; // next to the boat
// Where each man sits, where he hauls, and where he puts the sail down: [to the side, forward]. `side` is which way he faces
// then, from the bow.
const CREWS = {
  felucca: {
    deck: () => 0.37,
    seat: 0.13,
    men: [{ sits: [-0.24, 1.0], hauls: [-0.02, 0.08], stows: [-0.12, 0.12], faces: Math.PI / 2 }],
  },
  cedarBoat: {
    deck: deckOfCedar,
    seat: 0,
    men: [
      { sits: [0.17, 2.15], hauls: [0.05, -0.72], stows: [0.02, -0.5], faces: Math.PI / 2 },
      { sits: [-0.17, 2.0], hauls: [-0.2, -0.62], stows: [0.02, 1.15], faces: Math.PI / 2 },
    ],
  },
};
const FORWARD = 0;
const PACES = 9; // how far a leg swings for each length of the way

const men = new Map(); // what each of them did in the last picture

const along = (from, to, share) => {
  const eased = share * share * (3 - 2 * share);
  return {
    at: [lerp(from[0], to[0], eased), lerp(from[1], to[1], eased)],
    turn: Math.atan2(to[0] - from[0], to[1] - from[1]),
    walked: Math.hypot(to[0] - from[0], to[1] - from[1]) * eased,
  };
};

// What somebody does when the work has come this far.
function doing({ sits, hauls, stows, faces }, share, time) {
  const during = (part) => share >= WORK[part][0] && share < WORK[part][1];
  const done = (part) => partDone(share, WORK[part]);
  if (share === null) {
    return { at: sits, turn: FORWARD, job: "sit", beat: time * 3 };
  }
  if (during("comes")) {
    return along(sits, hauls, done("comes"));
  }
  if (during("goesBack")) {
    return along(hauls, sits, done("goesBack"));
  }
  if (share < WORK.stows[0]) {
    return { at: hauls, turn: FORWARD, job: "payOut", beat: done("lowers") * 40 };
  }
  if (share < WORK.hoists[0]) {
    const there = Math.min(1, (share - WORK.stows[0]) / 0.03);
    const back = Math.min(1, (WORK.hoists[0] - share) / 0.03);
    const at = along(hauls, stows, Math.min(there, back)).at;
    const [part, high] = share < WORK.fetches[0] ? ["stows", 0] : ["fetches", 100];
    const low = Math.abs(high - done(part) * 100);
    return { at, turn: faces, job: "reachDown", beat: low };
  }
  return { at: hauls, turn: FORWARD, job: "hoist", beat: done("hoists") * 62 };
}

export function drawSailors(seconds, time) {
  for (const { kind, name, number, x, y, z, heading, size } of boatsUnderSail()) {
    const { deck, seat, men: crew } = CREWS[kind];
    const share = sailWork(number);
    const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
    crew.forEach((man, i) => {
      if (!roomForMore()) {
        return;
      }
      const who = name + "/" + i;
      const person = men.get(who) ?? {};
      men.set(who, person);
      const { at, turn, job, beat, walked } = doing(man, share, time + i * 1.7);
      const sitting = job === "sit" ? 1 : 0;
      person.seat =
        (person.seat ?? sitting) + (sitting - (person.seat ?? sitting)) * (1 - Math.exp(-seconds * 8));
      const pose = job ? easedPose(person, job, beat) : walkPose(walked * PACES, 1);
      if (!job) {
        Object.assign(person, { job: "watch", beat: 0, eased: 1 });
      }
      const [side, forward] = at;
      stamp.position.set(
        x + (side * cos + forward * sin) * size,
        y + (deck(forward) + seat * person.seat) * size,
        z + (forward * cos - side * sin) * size,
      );
      stamp.rotation.set(0, heading + turn, 0);
      stamp.scale.setScalar(size * TALL);
      stamp.updateMatrix();
      drawTownsperson(stamp.matrix, pose, workerLook(4100 + number * 2 + i));
    });
  }
}
