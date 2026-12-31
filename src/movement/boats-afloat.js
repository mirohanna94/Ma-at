// Every boat that is on the water at the moment, so that whatever swims goes round it and never through it.
// The boats are noted while they are drawn, and what swims goes by those of the last picture.
import { inTheScene, onTheLand, sceneSize } from "../art/small-scenes.js";

// Half as long and half as wide as each kind is at size 1.
const HULLS = {
  feluccaTiedUp: [1.9, 0.6],
  felucca: [1.9, 0.6],
  feluccaFine: [1.9, 0.6],
  goodsBoat: [1.9, 0.6],
  canoe: [0.64, 0.16],
  merchantBoat: [1.6, 0.4],
  cedarBoat: [2.95, 0.84],
  cedarBoatFine: [2.95, 0.84],
  cedarBoatTorn: [2.95, 0.84],
  cedarBoatTornFine: [2.95, 0.84],
  cedarBoatTiedUp: [2.95, 0.84],
  cedarBoatRowing: [2.95, 0.84],
};
export const isBoat = (name) => name in HULLS;

let noted = [];
let afloat = [];
export function startBoats() {
  afloat = noted;
  noted = [];
}

// Tied-up boats are drawn with the land, and stay where they are.
let moored = [];
export function moorBoats(boats) {
  const swimming = noted;
  noted = [];
  boats.forEach(({ kind, x, z, turn, size }) => noteBoat(kind, x, z, turn, size));
  moored = noted;
  noted = swimming;
}

/** Whatever has been drawn on the water so far in this frame, apart from what is tied up. */
export const boatsNow = () => noted;

export function noteHull(x, z, heading, long, wide) {
  noted.push({ x, z, ahead: [Math.sin(heading), Math.cos(heading)], long, wide });
}
export function noteBoat(name, x, z, heading, size = 1) {
  const [wide, , long] = typeof size === "number" ? [size, size, size] : size;
  noteHull(x, z, heading, HULLS[name][0] * long, HULLS[name][1] * wide);
}

const FURTHER = 1.7; // from this many times the size of the boat they begin to turn aside

// The nearest place beside every boat for somebody who takes up this much room. Whoever comes from far off is turned aside
// little by little, so nobody jumps.
export function roundBoats(x, z, room = 0.3) {
  let place = onTheLand([x, z]);
  room *= sceneSize();
  for (const { x: boatX, z: boatZ, ahead, long, wide } of [...afloat, ...moored]) {
    const [awayX, awayZ] = [place[0] - boatX, place[1] - boatZ];
    if (Math.abs(awayX) + Math.abs(awayZ) > (long + room) * FURTHER * 1.5) {
      continue;
    }
    const along = (awayX * ahead[0] + awayZ * ahead[1]) / (long + room);
    const across = (awayX * ahead[1] - awayZ * ahead[0]) / (wide + room);
    const far = Math.hypot(along, across);
    if (far >= FURTHER) {
      continue;
    }
    // From the middle to the edge of the boat becomes a narrow band around it.
    const goal = 1 + (far / FURTHER) * (FURTHER - 1);
    const [toAlong, toAcross] = far > 0.001 ? [along / far, across / far] : [0, 1];
    const [newAlong, newAcross] = [toAlong * goal * (long + room), toAcross * goal * (wide + room)];
    place = [
      boatX + newAlong * ahead[0] + newAcross * ahead[1],
      boatZ + newAlong * ahead[1] - newAcross * ahead[0],
    ];
  }
  return inTheScene(place);
}

let manned = [];
/** Says where a boat under sail is, so that her crew can be drawn (sail-crews.js). Her sail goes by her
 * `name`, and the looks of her crew by `number`. */
export const manBoat = (kind, name, number, x, y, z, heading, size) =>
  manned.push({ kind, name, number, x, y, z, heading, size });
export function boatsUnderSail() {
  const boats = manned;
  manned = [];
  return boats;
}
