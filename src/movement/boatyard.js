// Boats that aren't sailing: the pharaoh's cedar boats and the feluccas that can be spared, tied up at Memphis or being built
// there, and cedar boats that lie on the bottom.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { boatsKnown, fleet, loadOf, wrecksNow } from "../rules/boats.js";
import { feluccas, feluccasKnown, needed, spareFeluccas } from "../rules/feluccas.js";
import { loadsOnTheRiver } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { fetchesStone } from "../rules/stone-boats.js";
import { CEDAR_SIZE, lowInTheWater } from "./metal-boats.js";
import { workAt } from "./river-clock.js";
import { berth, hullSize } from "./river-traffic.js";
import { animateWreck } from "./wreck-divers.js";
import { drawAtWork, drawCarrier, landShows, waterTop } from "./river-people.js";

const MEMPHIS = CITY_SPOTS[1];
const MOORED = { x: MEMPHIS.x + 3.4, apart: 2.5 };
const YARD = { x: MEMPHIS.x + 6.6, side: MEMPHIS.s };
// Beside the town as far as the palace quay, and the others on the bank across from it.
const AT_REST = { x: MEMPHIS.x - 3.2, apart: 1.3, beside: 4 };
const MOST_AT_REST = 14;
const FAR = 7; // they may lie this far from where they'd like to be
const FELUCCA_SIZE = 0.3;
const SMALL_YARD = { x: MEMPHIS.x + 9, side: MEMPHIS.s };
const STAGES = ["keel", "ribs", "ribs", "hull"];

function tiedUp(time) {
  fleet()
    .boats.filter((boat) => !loadOf(boat) && !fetchesStone(boat))
    .forEach((boat, index) => {
      const wanted = MOORED.x + index * MOORED.apart;
      const { season } = workAt(wanted);
      const away = season === 0 ? fieldEdge(wanted) - 0.3 : riverHalfWidth(wanted) - 0.08;
      const [half, wide] = hullSize("cedarBoat", CEDAR_SIZE);
      const x = berth("moored " + boat.id, { x: wanted, side: MEMPHIS.s, half, wide, d: away, far: FAR });
      if (x === null) {
        return;
      }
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

// What the fishermen can spare lies along the bank when it isn't carrying anything.
function feluccasAtRest(time) {
  const away = loadsOnTheRiver()
    .filter(({ by }) => by === "felucca")
    .reduce((sum, { metal, n }) => sum + needed(metal, n), 0);
  const waiting = Math.min(MOST_AT_REST, Math.max(0, spareFeluccas() - away));
  for (let i = 0; i < waiting; i++) {
    const across = i >= AT_REST.beside;
    const wanted = AT_REST.x + (across ? i - AT_REST.beside + 1 : -i) * AT_REST.apart;
    const side = across ? -MEMPHIS.s : MEMPHIS.s;
    const { season } = workAt(wanted);
    const bank = season === 0 ? fieldEdge(wanted) - 0.25 : riverHalfWidth(wanted) - 0.1;
    const [half, wide] = hullSize("felucca", FELUCCA_SIZE);
    const x = berth("at rest " + i, { x: wanted, side, half, wide, d: bank, far: FAR });
    if (x === null || !landShows(x)) {
      continue;
    }
    const slope = riverZ(x + 0.1) - riverZ(x - 0.1);
    putThing(
      "feluccaTiedUp",
      x,
      waterTop() + Math.sin(time * 1.6 + i * 1.3) * 0.012 - lowInTheWater(),
      riverZ(x) + side * bank,
      Math.PI / 2 - Math.atan(slope * 5) + Math.sin(i * 7) * 0.05,
      FELUCCA_SIZE,
    );
  }
}

// Five at once, so there's always one that's only begun and one that's nearly done.
function buildingFeluccas(time) {
  const { x, side } = SMALL_YARD;
  const { month } = workAt(x);
  for (let i = 0; i < 3; i++) {
    const hereX = x + i * 0.95;
    const z = riverZ(hereX) + side * (fieldEdge(hereX) + 0.45);
    putThing(
      STAGES[Math.max(0, Math.min(3, month - i))],
      hereX,
      groundHeight(hereX, z) + 0.02,
      z,
      Math.PI / 2,
      1.05,
    );
    drawAtWork(
      hereX + 0.1,
      z + side * 0.35,
      Math.atan2(0, -side),
      i % 2 ? "hoe" : "maul",
      3720 + i,
      time * 3 + i * 2,
    );
  }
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

export function animateBoatyard(time) {
  if (feluccasKnown()) {
    feluccasAtRest(time);
    if (feluccas().making && landShows(SMALL_YARD.x)) {
      buildingFeluccas(time);
    }
  }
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
    .forEach((lost) => animateWreck(lost, time));
}
