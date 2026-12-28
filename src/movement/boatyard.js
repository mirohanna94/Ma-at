// The pharaoh's cargo boats when they aren't sailing: tied up at Memphis, being built there, or lying on the bottom.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { boatsKnown, fleet, loadOf, wrecksNow } from "../rules/boats.js";
import { state } from "../rules/state.js";
import { CEDAR_SIZE } from "./metal-boats.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, landShows, waterTop } from "./river-people.js";

const MEMPHIS = CITY_SPOTS[1];
const MOORED = { x: MEMPHIS.x + 3.4, apart: 2.5 };
const YARD = { x: MEMPHIS.x + 6.6, side: MEMPHIS.s };
const STAGES = ["keel", "ribs", "ribs", "hull"];

function tiedUp(time) {
  fleet()
    .boats.filter((boat) => !loadOf(boat))
    .forEach((boat, index) => {
      const x = MOORED.x + index * MOORED.apart;
      const { season } = workAt(x);
      const away = season === 0 ? fieldEdge(x) - 0.3 : riverHalfWidth(x) - 0.12;
      const y = waterTop() + Math.sin(time * 1.4 + index * 2) * 0.015;
      const slope = riverZ(x + 0.1) - riverZ(x - 0.1);
      putThing(
        "cedarBoatTiedUp",
        x,
        y,
        riverZ(x) + MEMPHIS.s * away,
        Math.PI / 2 - Math.atan(slope * 5),
        CEDAR_SIZE,
      );
    });
}

function building(time) {
  const { x, side } = YARD;
  const now = workAt(x);
  const z = riverZ(x) + side * (fieldEdge(x) + 0.45);
  const put = (name, along, away, turn = 0, size = 1, lift = 0.02) =>
    putThing(name, x + along, groundHeight(x + along, z + side * away) + lift, z + side * away, turn, size);
  put(STAGES[now.month - 1], 0, 0, Math.PI / 2, 1.9);
  // The cedar goes down as the boat goes up.
  for (let i = 0; i < 5 - now.month; i++) {
    put("planks", 0.95, 0.35, 0.1 * i, 1.15, 0.02 + i * 0.06);
  }
  const beat = time * 3;
  const at = (along, away) => [x + along, z + side * away];
  const work = (along, away, look, job, number) =>
    drawAtWork(
      ...at(along, away),
      Math.atan2(look[0], side * look[1]),
      job,
      3700 + number,
      beat + number * 2,
    );
  work(-0.4, -0.45, [0, 1], "maul", 0);
  work(0.3, 0.5, [0, -1], "hoe", 1);
  work(-0.2, 0.5, [0, -1], "maul", 2);
  drawCarrier(at(0.95, 0.6), at(0.55, 0.05), 3703, time, "plank", { speed: 0.4, rest: 2.5 });
}

// She lies over on her side with one end out of the water, and settles a little more each season. While divers are looking
// for what she carried, their canoe is beside her.
const diversAreDown = () => !!state.later?.due.some((item) => item.name === "boat-divers");

function wreck({ x, turn }, time) {
  const deeper = (state.turn - turn) * 0.06;
  const z = riverZ(x) + 0.35 * riverHalfWidth(x);
  putThing("cedarBoatTiedUp", x, waterTop() - 0.3 - deeper, z, Math.PI / 2 + 0.7, CEDAR_SIZE, -0.5);
  putThing("planks", x + 0.55, waterTop() + 0.005, z + 0.3, 0.9, 0.45);
  if (diversAreDown() && state.turn === turn) {
    const top = waterTop();
    putThing("canoe", x - 1, top + 0.02, z - 0.2, Math.PI / 2, 0.75);
    drawAtWork(x - 0.8, z - 0.2, 1.4, "watch", 3710, time, { y: top + 0.08 });
    // One of them comes up for air, and goes down again.
    const under = Math.max(-0.34, Math.sin(time * 0.7) * 0.4 - 0.2);
    drawAtWork(x - 0.35, z + 0.1, 1.2, "watch", 3711, time * 3, { y: top - 0.16 + under * 0.6 });
  }
}

export function animateBoatyard(time) {
  if (!boatsKnown()) {
    return;
  }
  if (landShows(MOORED.x)) {
    tiedUp(time);
  }
  if (fleet().building && landShows(YARD.x)) {
    building(time);
  }
  wrecksNow()
    .filter(({ x }) => landShows(x))
    .forEach((lost) => wreck(lost, time));
}
