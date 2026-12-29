// Boats that aren't sailing: the pharaoh's cedar boats and the feluccas that can be spared, tied up at Memphis or being built
// there, and cedar boats that lie on the bottom.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { boatIsDone, boatReadyIn, boatsKnown, fleet, loadOf, wrecksNow } from "../rules/boats.js";
import { feluccas, feluccasKnown, needed, spareFeluccas } from "../rules/feluccas.js";
import { loadsOnTheRiver } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { fetchesStone } from "../rules/stone-boats.js";
import { CEDAR_SIZE, lowWhenWorn } from "./cargo.js";
import { lowInTheWater } from "./metal-boats.js";
import { workAt } from "./river-clock.js";
import { berth, hullSize } from "./river-traffic.js";
import { animateWreck } from "./wreck-divers.js";
import { buildHull, PIECES, piecesFitted } from "./shipwrights.js";
import { drawAtWork, landShows, waterTop } from "./river-people.js";

const MEMPHIS = CITY_SPOTS[1];
const MOORED = { x: MEMPHIS.x + 3.4, apart: 2.5 };
const YARD = { x: MEMPHIS.x + 6.85, side: MEMPHIS.s };
// Beside the town as far as the palace quay, and the others on the bank across from it.
const AT_REST = { x: MEMPHIS.x - 3.2, apart: 1.3, beside: 4 };
const MOST_AT_REST = 14;
const FAR = 7; // they may lie this far from where they'd like to be
const FELUCCA_SIZE = 0.3;
const SMALL_YARD = { x: MEMPHIS.x + 11.2, side: MEMPHIS.s };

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
      const y = waterTop() + Math.sin(time * 1.4 + index * 2) * 0.015 - lowWhenWorn(boat);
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

// Three on the bank, each begun a month after the one before.
const A_MONTH = PIECES / 4;
function buildingFeluccas(time) {
  const { x, side } = SMALL_YARD;
  const { month, age } = workAt(x);
  for (let i = 0; i < 3; i++) {
    const hereX = x + i * 1.6;
    const yard = { x: hereX, side, z: riverZ(hereX) + side * (fieldEdge(hereX) + 0.75) };
    const fitted = month > i ? piecesFitted(month - 1 - i, age, A_MONTH) : 0;
    buildHull(yard, fitted, A_MONTH, 3720 + i * 3, time + i * 2, {
      scale: 1,
      pile: [0.75, 0.55],
      crew: 1,
      working: month > i,
    });
  }
}

// The pharaoh's cedar boat, piece by piece for as many seasons as she takes. Nobody is there while she waits for a crew.
function building(time) {
  const { x, side } = YARD;
  const { month, age } = workAt(x);
  const yard = { x, side, z: riverZ(x) + side * (fieldEdge(x) + 0.75) };
  const [before, now] = fleet().yard ? [month - 1, month].map((months) => boatIsDone(months) * PIECES) : [];
  const aMonth = now > before ? now - before : A_MONTH;
  const fitted = fleet().yard
    ? before + piecesFitted(0, age, now - before)
    : piecesFitted(month - 1, age, A_MONTH);
  const working = !fleet().yard || now > before;
  buildHull(yard, fitted, aMonth, 3700, time, { scale: 1.6, pile: [1.15, 0.65], working });
}

export function animateBoatyard(seconds, time) {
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
  if ((fleet().building || fleet().yard) && landShows(YARD.x)) {
    building(time);
  }
  wrecksNow()
    .filter(({ x }) => landShows(x))
    .forEach((lost) => animateWreck(lost, seconds, time));
}
