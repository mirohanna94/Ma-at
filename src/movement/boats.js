// The river boats, the army's boats and the king's barge.
import { CARGO_DECK } from "../art/sailing-boats.js";
import { addMesh, box, models, paintedMaterial } from "../art/shapes.js";
import { citySpot, oldCitySpot } from "../art/spots.js";
import { clamp } from "../lib/maths.js";
import { PALACE_QUAY_X, RIVER_END, riverZ, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { attackNear } from "./bank-work.js";
import { noteBoat, noteHull } from "./boats-afloat.js";
import { bargeZ } from "./noticing.js";
import { createBarge } from "./barge.js";
import { viewGoal } from "./camera.js";
import { drawOars } from "./metal-boats.js";
import { followingBarge } from "./voyage.js";
import { state } from "../rules/state.js";

const BARGE_HULL = [1.7, 0.5]; // half as long and half as wide as it is
export let barge;
let riverBoats;
let boatCargo;
let armyBoats;

// While hunters are on the river, the other boats hurry out of their way and wait further off.
const HUNTERS_NEED = 6.8;
let huntAt = null;
export const keepClear = (x) => (huntAt = x);
export const isClear = (x) => riverBoats.every(({ userData }) => Math.abs(userData.x - x) > HUNTERS_NEED);
function madeRoom(userData) {
  const away = huntAt === null ? Infinity : userData.x - huntAt;
  const far = Math.abs(away);
  if (far > HUNTERS_NEED + 2) {
    return 1;
  }
  const comes = away * userData.v < 0;
  if (comes && far > HUNTERS_NEED) {
    return 0;
  }
  if (comes && far > 3) {
    userData.v = -userData.v;
  }
  return 5;
}

export function animateRiverBoats(seconds, time) {
  const game = state;
  const season = game.season;
  riverBoats.forEach((boat, index) => {
    const userData = boat.userData;
    userData.hurry =
      (userData.hurry ?? 1) + (madeRoom(userData) - (userData.hurry ?? 1)) * Math.min(1, seconds * 1.5);
    userData.x += userData.v * userData.hurry * seconds;
    if (userData.x > RIVER_END - 2) {
      userData.x = RIVER_END - 2;
      userData.v = -userData.v;
    }
    if (userData.x < -26) {
      userData.x = -26;
      userData.v = -userData.v;
    }
    const nearBarge = Math.max(0, 1 - Math.abs(userData.x - barge.st.x) / 3.2);
    // Further out where a fishing boat has crocodiles round it.
    const lane = userData.d - attackNear(userData.x, Math.sign(userData.d)) * Math.sign(userData.d) * 0.3;
    const acrossRiver = riverZ(userData.x) + lane + nearBarge * ((barge.st.d > 0 ? -0.75 : 0.75) - lane);
    const slope = riverZ(userData.x + 0.1) - riverZ(userData.x);
    boat.position.set(
      userData.x,
      (season === 0 ? 0.02 : -0.1) + Math.sin(time * 1.5 + index) * 0.02 + 0.02,
      acrossRiver,
    );
    const heading = Math.atan2(userData.v > 0 ? 1 : -1, (userData.v > 0 ? 1 : -1) * slope * 10);
    const turn = heading - boat.rotation.y;
    boat.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, seconds * 2);
    noteBoat("felucca", userData.x, acrossRiver, boat.rotation.y, boat.scale.x);
    if (boatCargo[index]) {
      // The quarry's stone goes north on cedar boats, which come back for more under sail.
      const forStone = game.at.quarry > index;
      const north = userData.v < 0;
      boat.geometry = forStone ? (north ? models.cedarBoatRowing : models.cedarBoat) : models.felucca;
      boatCargo[index].visible = forStone && north;
    }
  });
}

// Drawn with the other things on the river, by river-life.js.
export function rowStoneBoats(time) {
  riverBoats
    .filter((boat) => boat.geometry === models.cedarBoatRowing)
    .forEach((boat, index) => drawOars(boat, time + index));
}

export function animateBarge(seconds) {
  const game = state;
  const season = game.season;
  barge.frame(seconds, season === 0 ? 0.02 : -0.1);
  noteHull(barge.st.x, bargeZ(barge), Math.PI / 2, BARGE_HULL[0], BARGE_HULL[1]);
  const atHome = game.port == null;
  const spot = atHome ? null : game.portOld ? oldCitySpot(game.port) : citySpot(game.port);
  if (barge.placed) {
    if (atHome && !barge.moving && Math.abs(barge.st.x - PALACE_QUAY_X) > 1) {
      barge.sailTo(PALACE_QUAY_X, -1, 9);
    }
    // A saved game can start with the pharaoh away at a city.
    if (!atHome && !barge.moving && Math.abs(barge.st.x - spot.x) > 1) {
      barge.snap(spot.x, spot.z > riverZ(spot.x) ? 1 : -1);
    }
  } else if (atHome) {
    barge.snap(PALACE_QUAY_X, -1);
  } else {
    barge.snap(spot.x, spot.z > riverZ(spot.x) ? 1 : -1);
  }
  if (followingBarge) {
    viewGoal.x = clamp(barge.st.x + (barge.st.v || 0) / 6 + barge.st.dir * 0.6, VIEW_MIN_X, VIEW_MAX_X);
    viewGoal.z = 0;
  }
}

export function animateArmyBoats(seconds, time) {
  const game = state;
  const away = game.away;
  armyBoats.forEach((boat, index) => {
    boat.visible = !!away;
    if (away) {
      if (boat.userData.x == null) {
        boat.userData.x = 6 + index * 1.4;
      }
      boat.userData.x = Math.min(RIVER_END + 3 + index * 0.3, boat.userData.x + seconds * 5);
      const lag = boat.userData.x;
      boat.position.set(
        lag,
        -0.05 + Math.sin(time * 1.7 + index) * 0.02,
        riverZ(lag) + (index % 2 ? 0.3 : -0.3),
      );
      boat.rotation.y = Math.PI / 2;
      boat.visible = lag < RIVER_END;
    } else {
      boat.userData.x = null;
    }
  });
}

export function buildBoats() {
  barge = createBarge({
    home: {
      x: PALACE_QUAY_X,
      side: -1,
    },
  });
  riverBoats = [...Array(6)].map((item, index) => {
    const mesh = addMesh(models.felucca, paintedMaterial);
    mesh.scale.setScalar(index % 3 === 2 ? 0.28 : 0.34);
    mesh.userData = {
      x: -20 + index * 20,
      v: (index % 2 ? 1 : -1) * (0.5 + index * 0.07),
      d: index % 2 ? 0.38 : -0.38,
    };
    return mesh;
  });
  boatCargo = riverBoats.map((boat, index) =>
    index % 3 === 2
      ? null
      : addMesh(box(0.75, 0.55, 1.1, "#c9735a", 0, CARGO_DECK, 0.05), paintedMaterial, 0, 0, 0, 0, boat),
  );
  armyBoats = [...Array(5)].map(() => {
    const mesh = addMesh(models.felucca, paintedMaterial);
    mesh.scale.setScalar(0.36);
    mesh.visible = false;
    return mesh;
  });
}
