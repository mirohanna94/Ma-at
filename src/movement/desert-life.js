// The people at the wells, springs, watchtowers and markets in the far desert, and those who bring water to the miners.
import { HOMESTEADS } from "../art/desert-marks.js";
import { drawScene } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import {
  alongTrack,
  DESERT_PLACES,
  MINE_DEPOT,
  MINE_FAR_WELL,
  MINE_TRACK,
  MINE_WELL,
} from "../map/desert-spots.js";
import { desertStage } from "../rules/desert.js";
import { state } from "../rules/state.js";
import { groundHeight } from "../art/ground.js";
import { drawAtWork, drawCarrier, drawWalking, goBetween, landShows, peopleShow } from "./river-people.js";
import { ground, wander } from "./road-and-desert.js";

function fire(x, z, time) {
  ground("campFire", x, z, time, [1, 0.8 + Math.sin(time * 9) * 0.2, 1]);
}

// From high up the people can't be made out, but the smoke of their fires still can.
export function smokeOf(x, z, time, size) {
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.12 + i / 3) % 1;
    const swell = (0.4 + rise * 1.3) * (rise > 0.7 ? (1 - rise) / 0.3 : 1) * size;
    putThing(
      "smoke",
      x + rise * 0.6,
      groundHeight(x, z) + 0.2 + rise * 1.5 * size,
      z,
      i,
      Math.max(0.01, swell),
    );
  }
}

const KIND_WORK = {
  wells({ x, z, side }, stage, number, time) {
    if (stage > 2) {
      drawAtWork(x + 0.6, z + side * 2.35, side > 0 ? Math.PI : 0, "hoe", number, time * 3);
      drawCarrier([x + 0.3, z + side * 0.5], [x + 1.5, z + side * 1.6], number + 1, time, "waterYoke");
    }
  },
  oasis({ x, z, side }, stage, number, time) {
    drawCarrier([x + 0.35, z + side * 0.4], [x + 1.6, z + side * 2.2], number, time, "waterYoke");
    if (stage > 2) {
      drawAtWork(x - 0.6, z + side * 2, 0.6, "hoe", number + 1, time * 3);
      drawAtWork(x - 1.9, z + side * 1.4, -1.2, "grind", number + 2, time * 3);
      for (let i = 0; i < 3; i++) {
        wander("cow", { x: x + 2.6, z: z + side * 2 }, i, time, 0.5);
      }
    }
    if (stage > 3) {
      drawCarrier([x - 1, z + side * 2.4], [x + 2.2, z + side * 3], number + 3, time, "basket");
      drawCarrier([x - 1.8, z + side * 0.9], [x + 0.9, z + side * 1.1], number + 4, time, undefined, {
        child: true,
        speed: 0.9,
      });
    }
  },
  // The watch goes out along the track and comes back.
  medjay({ x, z, side }, stage, number, time) {
    const way = goBetween([x - 4.2, z + side * 0.9], [x + 4.2, z - side * 0.6], time, 0.55, 7);
    for (let i = 0; i < Math.min(4, stage); i++) {
      const across = way.x - Math.sin(way.turn) * i * 0.42;
      const out = way.z - Math.cos(way.turn) * i * 0.42;
      if (way.resting) {
        drawAtWork(across, out, way.turn + i - 1, i ? "talk" : "shadeEyes", number + i, time * 3 + i);
      } else {
        drawWalking(across, out, way.turn, way.walked, number + i, { load: "spear" });
      }
    }
    if (stage > 1) {
      ground("dog", x + 0.5 + Math.sin(time * 0.4) * 0.5, z + side * 1.1, time * 0.4, 1.1);
    }
  },
  traders({ x, z, side }, stage, number, time) {
    for (let i = 0; i < stage; i++) {
      drawAtWork(
        x - 0.5 + i * 0.75,
        z + side * 2.1,
        side > 0 ? Math.PI : 0,
        "talk",
        number + i,
        time * 3 + i * 2,
      );
    }
    if (stage > 1) {
      drawCarrier([x + 2, z + side * 0.4], [x + 0.6, z + side * 1.2], number + 4, time, "basket");
    }
  },
};

function animatePlace(place, index, stage, time) {
  const { x, z, side } = place;
  const number = 5000 + index * 14;
  fire(x - 0.8, z + side * 0.7, time);
  drawAtWork(x - 0.42, z, Math.PI / 2, "shaduf", number, time * 3);
  drawAtWork(x - 0.5, z + side * 0.95, -1.6, "sit", number + 1, time * 2);
  if (stage > 1) {
    drawAtWork(x - 1.1, z + side * 1, 1.4, "talk", number + 2, time * 3);
  }
  const animals = stage > 2 ? 3 : 1;
  for (let i = 0; i < animals; i++) {
    ground(
      "donkey",
      x + 2.2 + i * 0.3,
      z + side * (0.35 + i * 0.15),
      1.2 + i + Math.sin(time * 0.3 + i) * 0.15,
    );
  }
  if (stage > 2) {
    for (let i = 0; i < 5; i++) {
      wander("goat", { x: x - 3.2, z: z - side * 0.2 }, i, time, 0.8);
    }
    drawAtWork(x - 2.4, z + side * 0.4, -1.4, "watch", number + 3, time * 3);
  }
  KIND_WORK[place.kind](place, stage, number + 5, time + index * 9);
}

// Water and bread have to be carried in to the miners, so there is always somebody at the well.
function supplyTheMine(time) {
  const hands = state.at.mine;
  if (!hands || !peopleShow(MINE_WELL.x, 4)) {
    return;
  }
  const { x, z } = MINE_WELL;
  drawAtWork(x - 0.42, z, Math.PI / 2, "shaduf", 5200, time * 3);
  drawAtWork(x + 1, z - 0.1, -1.6, "sit", 5201, time * 2);
  fire(x + 0.7, z + 0.1, time);
  for (let i = 0; i < Math.min(3, hands); i++) {
    drawCarrier(MINE_WAY[i % 2 ? 1 : 0], MINE_WAY[i % 2 ? 2 : 1], 5203 + i, time + i * 11, "waterYoke", {
      rest: 4,
    });
  }
  drawAtWork(MINE_FAR_WELL.x - 0.4, MINE_FAR_WELL.z, Math.PI / 2, "shaduf", 5209, time * 3 + 2);
  drawAtWork(MINE_FAR_WELL.x - 0.5, MINE_FAR_WELL.z + 0.75, 1, "sit", 5210, time * 2);
  ground("donkey", MINE_FAR_WELL.x + 0.5, MINE_FAR_WELL.z - 0.5, 1 + Math.sin(time * 0.3) * 0.1);
  ground("donkey", x + 0.55, z + 0.75, 2.4 + Math.sin(time * 0.3) * 0.1);
  drawAtWork(MINE_DEPOT.x + 0.3, MINE_DEPOT.z, 1.4, "write", 5207, time * 2);
  for (let i = 0; i < Math.min(8, hands * 2); i++) {
    ground("sack", MINE_DEPOT.x + 0.7 + (i % 4) * 0.17, MINE_DEPOT.z - 0.35 - Math.floor(i / 4) * 0.16, i);
  }
}
const wayPoints = alongTrack(MINE_TRACK, 0.2);
const nearest = (goal) =>
  wayPoints.reduce((best, spot) =>
    Math.hypot(spot.x - goal.x, spot.z - goal.z) < Math.hypot(best.x - goal.x, best.z - goal.z) ? spot : best,
  );
const byWell = nearest(MINE_WELL);
const MINE_WAY = [MINE_TRACK[0], [byWell.x, byWell.z], MINE_TRACK[1]];

export function animateDesertPlaces(time, keptClear) {
  supplyTheMine(time);
  DESERT_PLACES.forEach((place, index) => {
    const stage = desertStage(index);
    if (!stage || !landShows(place.x) || keptClear(place)) {
      return;
    }
    smokeOf(place.x - 0.8, place.z + place.side * 0.7, time + index * 3, 0.6 + stage * 0.25);
    if (peopleShow(place.x, 4)) {
      drawScene(place, (copy) => animatePlace(place, index, stage, time + copy * 13), HOMESTEADS, 0.5);
    }
  });
}
