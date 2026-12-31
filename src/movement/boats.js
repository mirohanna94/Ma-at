// The river boats, the army's boats and the king's barge.
import { BLOCK_BUILDERS } from "../art/small-blocks.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { underSail } from "../art/sails.js";
import { CARGO_DECK } from "../art/sailing-boats.js";
import { addMesh, models, paintedMaterial } from "../art/shapes.js";
import { mooringSpot, oldCitySpot } from "../art/spots.js";
import { boatHeight, waterSurface } from "../art/water.js";
import { clamp } from "../lib/maths.js";
import { PALACE_QUAY_X, RIVER_END, riverZ, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { manBoat, noteBoat, noteHull } from "./boats-afloat.js";
import { bargeZ } from "./noticing.js";
import { createBarge } from "./barge.js";
import { reachOfView, view, viewGoal } from "./camera.js";
import { drawOars } from "./metal-boats.js";
import { mayGoOn } from "./river-shows.js";
import { bargeSails, headingOf, hullSize, passes } from "./river-traffic.js";
import { sailsOn } from "./sail-stops.js";
import { midStream } from "../map/island.js";
import { followingBarge } from "./voyage.js";
import { pharaohsCrown } from "../regalia/store.js";
import { state } from "../rules/state.js";
import { stoneBoats } from "../rules/stone-boats.js";

const STONE_BOAT = 0.26;
export const STONE_SIZE = 0.61; // so that the crew can still get past it
// Behind the mast and in front of it, with the rowers on both sides.
const STONE_ON_DECK = [-0.34, 1.02];
const BARGE_HULL = [1.7, 0.5]; // half as long and half as wide as it is
export let barge;
let riverBoats;
let boatCargo;
let armyBoats;

export function animateRiverBoats(seconds, time) {
  const game = state;
  riverBoats.forEach((boat, index) => {
    const userData = boat.userData;
    if (userData.x > RIVER_END - 2) {
      userData.x = RIVER_END - 2;
      userData.v = -Math.abs(userData.v);
    }
    if (userData.x < -26) {
      userData.x = -26;
      userData.v = Math.abs(userData.v);
    }
    const way = Math.sign(userData.v);
    const forStone = !!boatCargo[index] && index < stoneBoats().length;
    const [long, wide] = hullSize(forStone ? "cedarBoat" : "felucca", boat.scale.x);
    const speed = userData.v * mayGoOn(index, userData.x, userData.v);
    const mayStop = !forStone || way > 0; // she's rowed down to the sea, with her sail stowed
    const ship = sailsOn("river" + index, { x: userData.x, speed, long, wide, seconds, mayStop });
    userData.x = ship.x;
    boat.position.set(
      userData.x,
      boatHeight() + Math.sin(time * 1.5 + index) * 0.02 + 0.02,
      riverZ(userData.x) + ship.d,
    );
    boat.rotation.y = headingOf(ship, way);
    noteBoat(
      forStone ? "cedarBoat" : "felucca",
      boat.position.x,
      boat.position.z,
      boat.rotation.y,
      boat.scale.x,
    );
    if (!forStone || way > 0) {
      const { x, y, z } = boat.position;
      const kind = forStone ? "cedarBoat" : "felucca";
      manBoat(kind, "river" + index, index, x, y, z, boat.rotation.y, boat.scale.x);
    }
    boat.geometry = models[underSail("felucca", "river" + index)];
    if (boatCargo[index]) {
      // The quarry's stone goes north on cedar boats, which come back for more under sail.
      const north = userData.v < 0;
      if (forStone) {
        boat.geometry = north ? models.cedarBoatRowing : models[underSail("cedarBoat", "river" + index)];
      }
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
  barge.frame(seconds, boatHeight());
  bargeSails(barge.ahead);
  noteHull(barge.st.x, bargeZ(barge), Math.PI / 2, BARGE_HULL[0], BARGE_HULL[1]);
  const atHome = game.port == null;
  const spot = atHome ? null : game.portOld ? oldCitySpot(game.port) : mooringSpot(game.port);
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
    viewGoal.x = clamp(barge.st.steady + barge.st.steadyV / 6 + barge.st.dir * 0.6, VIEW_MIN_X, VIEW_MAX_X);
    viewGoal.z = 0;
  }
}

/** Everybody on board. Has to be called while the crowd is being drawn, and after the barge has moved. */
export function drawBargeCrew() {
  if (Math.abs(barge.st.x - view.x) < reachOfView() + 3) {
    barge.crew.draw(Boolean(state.king?.f), pharaohsCrown()?.kind);
  }
}
export const drawOarWater = () => barge.crew.drawWater(waterSurface());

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
        boatHeight() + 0.05 + Math.sin(time * 1.7 + index) * 0.02,
        riverZ(lag) + midStream(lag) + (index % 2 ? 0.3 : -0.3),
      );
      boat.rotation.y = Math.PI / 2;
      boat.geometry = models[underSail("felucca", "army" + index)];
      boat.visible = lag < RIVER_END;
      if (boat.visible) {
        noteBoat("felucca", lag, boat.position.z, Math.PI / 2, boat.scale.x);
      }
      passes(
        "army" + index,
        lag,
        midStream(lag) + (index % 2 ? 0.3 : -0.3),
        ...hullSize("felucca", boat.scale.x),
        seconds,
      );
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
    mesh.scale.setScalar(index % 3 === 2 ? 0.2 : STONE_BOAT);
    mesh.userData = {
      x: -20 + index * 20,
      v: (index % 2 ? 1 : -1) * (0.5 + index * 0.07),
    };
    return mesh;
  });
  // Two stacks of eighteen blocks: what is said about a load is what you can count on her deck.
  const size = STONE_SIZE / STONE_BOAT;
  const stacks = mergeGeometries(
    STONE_ON_DECK.flatMap((along) =>
      BLOCK_BUILDERS.blockStack.parts().map((part) =>
        part
          .rotateY(Math.PI / 2)
          .scale(size, size, size)
          .translate(0, CARGO_DECK, along),
      ),
    ),
  );
  boatCargo = riverBoats.map((boat, index) =>
    index % 3 === 2 ? null : addMesh(stacks, paintedMaterial, 0, 0, 0, 0, boat),
  );
  armyBoats = [...Array(5)].map(() => {
    const mesh = addMesh(models.felucca, paintedMaterial);
    mesh.scale.setScalar(0.36);
    mesh.visible = false;
    return mesh;
  });
}
