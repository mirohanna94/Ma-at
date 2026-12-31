// People who take turns to be handed something tied up and to carry it down to a small boat that waits at the bank.
import { putThing } from "../art/river-life-models.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { bankOf } from "./bank-work.js";
import { errand, PACE } from "./errand-plans.js";
import { drawErrand, handsAt, onGround } from "./errands.js";
import { waterTop } from "./river-people.js";
import { GOODS_BOAT_OUT, goodsBoat } from "./river-traffic.js";

const TAKES = 0.5; // seconds from hand to hand
// Where the bank is full, or where people work away from the river (`stacks`), everything is stacked here instead, to wait for a boat.
const STACK = [1.95, 0.05];

function boatAt(place, thing, along, time) {
  const x = goodsBoat(thing, place, along);
  if (x === null) {
    return null;
  }
  return {
    x,
    z: riverZ(x) + place.side * (riverHalfWidth(x) - GOODS_BOAT_OUT),
    y: waterTop() + Math.sin(time * 1.3) * 0.012,
  };
}

// `gives` and `gets` are where the two of them stand, `every` how often something is ready, and `handed` when in that time it
// leaves the hands of whoever made it. `slot` is where thing number n lies in the boat, and `past` the way round the mat.
export function carryToBoat(place, carrying, seconds, first, time) {
  const { thing, count, every, handed, gives, gets, waits, past, slot, size = 1 } = carrying;
  const boat = carrying.stacks ? null : boatAt(place, thing, carrying.along, time);
  let edge = [STACK[0], STACK[1] + 0.34];
  if (boat) {
    const along = boat.x - place.x;
    putThing("canoe", boat.x, boat.y, boat.z, Math.PI / 2, [1.6, 1.3, 1.6]);
    edge = [along, place.side * (bankOf(place, along)[1] - place.z)];
  }
  const towards = [gives[0] - gets[0], gives[1] - gets[1]];
  const laidDown = (n) => {
    const [ahead, up] = slot(n);
    if (!boat) {
      const lies = onGround(place, STACK[0] + ahead, STACK[1], up - slot(0)[1]);
      return { ...lies, turn: Math.PI / 2, size };
    }
    return { x: boat.x + ahead, y: boat.y + up, z: boat.z, turn: Math.PI / 2, size };
  };
  const watches = { does: "watch", lasts: 9999, faces: [-1, -0.3], loops: true };
  waits.forEach((waiting, who) => {
    const walksOver = Math.hypot(waiting[0] - gets[0], waiting[1] - gets[1]) / PACE;
    const trip = (n) => {
      const ready = n * every + handed;
      return errand(
        waiting,
        [
          { to: gets },
          { does: "handOver", until: ready, faces: towards },
          {
            does: "handOver",
            lasts: TAKES,
            faces: towards,
            takes: { thing, size, from: () => handsAt(place, gives, [-towards[0], -towards[1]]) },
          },
          { to: past },
          { to: edge },
          {
            does: "stoop",
            lasts: 1.3,
            faces: [0, -1],
            puts: { thing, size, to: () => laidDown(n) },
            name: "stows",
          },
          { to: [past[0] + 0.3, past[1]] },
          { to: waiting },
          watches,
        ],
        ready - 0.4 - walksOver,
      );
    };
    const mine = Array.from({ length: count }, (_, n) => n).filter((n) => n % waits.length === who);
    const trips = mine.map(trip);
    trips.forEach(({ named }, i) => {
      if (seconds >= named.stows.ends) {
        const { x, y, z, turn } = laidDown(mine[i]);
        putThing(thing, x, y, z, turn, size);
      }
    });
    const now = trips.findLast(({ steps }) => seconds >= steps[0].begins) ?? errand(waiting, [watches]);
    drawErrand(place, now, seconds, first + who, { clock: seconds * 3 });
  });
}
