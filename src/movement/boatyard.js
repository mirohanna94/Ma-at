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
import { CEDAR_SIZE, lowInTheWater } from "./metal-boats.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, landShows, waterTop } from "./river-people.js";
import { buildHull, PIECES, piecesFitted } from "./shipwrights.js";

const MEMPHIS = CITY_SPOTS[1];
const MOORED = { x: MEMPHIS.x + 3.4, apart: 2.5 };
const YARD = { x: MEMPHIS.x + 6.85, side: MEMPHIS.s };
// Beside the town as far as the palace quay, and the others on the bank across from it.
const AT_REST = { x: MEMPHIS.x - 3.2, apart: 1.1, beside: 4 };
const MOST_AT_REST = 14;
const FELUCCA_SIZE = 0.3;
const SMALL_YARD = { x: MEMPHIS.x + 11.2, side: MEMPHIS.s };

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

// What the fishermen can spare lies along the bank when it isn't carrying anything.
function feluccasAtRest(time) {
  const away = loadsOnTheRiver()
    .filter(({ by }) => by === "felucca")
    .reduce((sum, { metal, n }) => sum + needed(metal, n), 0);
  const waiting = Math.min(MOST_AT_REST, Math.max(0, spareFeluccas() - away));
  for (let i = 0; i < waiting; i++) {
    const across = i >= AT_REST.beside;
    const x = AT_REST.x + (across ? i - AT_REST.beside + 1 : -i) * AT_REST.apart;
    const side = across ? -MEMPHIS.s : MEMPHIS.s;
    if (!landShows(x)) {
      continue;
    }
    const { season } = workAt(x);
    const bank = season === 0 ? fieldEdge(x) - 0.25 : riverHalfWidth(x) - 0.1;
    const slope = riverZ(x + 0.1) - riverZ(x - 0.1);
    putThing(
      "feluccaTiedUp",
      x,
      waterTop() + Math.sin(time * 1.6 + i * 1.3) * 0.012 - lowInTheWater(),
      riverZ(x) + side * bank,
      Math.PI / 2 - Math.atan(slope * 5) + Math.sin(i * 7) * 0.12,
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

// The pharaoh's cedar boat takes one season.
function building(time) {
  const { x, side } = YARD;
  const { month, age } = workAt(x);
  const yard = { x, side, z: riverZ(x) + side * (fieldEdge(x) + 0.75) };
  const fitted = piecesFitted(month - 1, age, A_MONTH);
  buildHull(yard, fitted, A_MONTH, 3700, time, { scale: 1.6, pile: [1.15, 0.65] });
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
    .forEach((lost) => wreck(lost, time));
}
