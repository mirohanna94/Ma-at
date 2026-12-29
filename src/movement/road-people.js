// Who is on the roads that the pharaoh has laid: the builders at the end of the one that isn't finished, soldiers walking from
// fort to fort, and the priests and the crowd on the day when a god is carried along his.
import { roadAt, roadPieces, STOPS } from "../map/road-lines.js";
import { allRoads, isFinished, kindOf, paceOf, PAVED, roadBeingLaid } from "../roads/roads.js";
import { soldiersOnTheRoad } from "../roads/enemies-on-the-road.js";
import { drawSmall } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import { state } from "../rules/state.js";
import { workAt } from "./river-clock.js";
import {
  drawAtWork,
  drawCarrier,
  drawWalking,
  goBetween,
  peopleShow,
  standingHeight,
} from "./river-people.js";

const NUMBERS = 5200; // the first of the numbers that tell these people apart
const APART = 0.22;
const FESTIVAL_MONTH = 2;
const PRIESTS = 14;
const WATCHERS = 26;
const SHOULDERS = 0.56;

export const animateRoads = (time) => drawSmall(() => peopleOnRoads(time));

function peopleOnRoads(time) {
  const road = roadBeingLaid();
  if (road && paceOf(road)) {
    builders(road, time);
  }
  for (const one of allRoads()) {
    if (!isFinished(one) || one.sand >= 0.6) {
      continue;
    }
    const kind = kindOf(one);
    if (kind === "army" && soldiersOnTheRoad(one.id) > 0) {
      patrol(one.id, time);
    } else if (kind === "sphinx" && state.season === 0) {
      procession(one.id, time);
    }
  }
}

function builders(road, time) {
  const sphinxes = kindOf(road) === "sphinx" && road.done > PAVED;
  const share =
    kindOf(road) === "sphinx"
      ? sphinxes
        ? (road.done - PAVED) / (1 - PAVED)
        : road.done / PAVED
      : road.done;
  const { x, z, side, turn } = roadAt(road.id, share);
  if (!peopleShow(x, 4)) {
    return;
  }
  const ahead = [Math.cos(turn), -Math.sin(turn)];
  const at = (along, out) => [x + ahead[0] * along + side[0] * out, z + ahead[1] * along + side[1] * out];
  const facing = Math.atan2(ahead[0], ahead[1]);
  const work = sphinxes ? ["chisel", "chisel", "maul", "chisel"] : ["pick", "hoe", "maul", "hoe"];
  work.forEach((job, i) => {
    const [workX, workZ] = at(0.5 + (i % 2) * 0.35, (i - 1.5) * 0.24);
    drawAtWork(workX, workZ, facing + (i % 2 ? 0.7 : -0.6), job, NUMBERS + i, time * 3 + i * 1.7);
  });
  drawCarrier(at(-2.6, 0.12), at(0.1, 0.12), NUMBERS + 5, time, "carriedStone", { speed: 0.42 });
  drawCarrier(at(-3.1, -0.14), at(-0.1, -0.14), NUMBERS + 6, time + 4, "basket", { speed: 0.42 });
  const [guardX, guardZ] = at(1.2, 0.6);
  drawAtWork(guardX, guardZ, facing + 2.4, "shadeEyes", NUMBERS + 7, time);
  const [donkeyX, donkeyZ] = at(-0.6, 0.95);
  putThing("donkey", donkeyX, standingHeight(donkeyX, donkeyZ), donkeyZ, turn);
}

// Where somebody is who has walked this far along a road.
function along(id, walked) {
  const pieces = roadPieces(id);
  const place = Math.max(0, Math.min(pieces.length - 1.001, walked));
  const i = Math.floor(place);
  const [from, to] = [pieces[i], pieces[i + 1]];
  const share = place - i;
  return {
    x: from.x + (to.x - from.x) * share,
    z: from.z + (to.z - from.z) * share,
    turn: Math.atan2(to.x - from.x, to.z - from.z),
    step: Math.hypot(to.x - from.x, to.z - from.z),
  };
}

function patrol(id, time) {
  const pieces = roadPieces(id).length;
  const stops = [0, ...STOPS.army].map((share) => share * pieces);
  for (let leg = 0; leg + 1 < stops.length; leg++) {
    const [from, to] = [stops[leg], stops[leg + 1]];
    const way = goBetween([from, 0], [to, 0], time + leg * 9, 0.5, 6);
    for (let i = 0; i < 4; i++) {
      const spot = along(id, way.x - (way.back ? -1 : 1) * i * APART);
      if (peopleShow(spot.x)) {
        const turn = spot.turn + (way.back ? Math.PI : 0);
        const number = NUMBERS + 40 + leg * 6 + i;
        if (way.resting) {
          drawAtWork(spot.x, spot.z, turn + i, i % 2 ? "guard" : "shadeEyes", number, time + i);
        } else {
          drawWalking(spot.x, spot.z, turn, way.walked, number, { load: "spear" });
        }
      }
    }
  }
}

function procession(id, time) {
  const pieces = roadPieces(id);
  if (!peopleShow(pieces[0].x, 14) || workAt(pieces[0].x).month !== FESTIVAL_MONTH) {
    return;
  }
  const { step } = along(id, 0);
  const way = goBetween([PRIESTS * 0.45, 0], [pieces.length - 1, 0], time, 0.55, 8);
  for (let i = 0; i < PRIESTS; i++) {
    const spot = along(id, way.x - Math.floor(i / 2) * 0.55 * (way.back ? -1 : 1));
    const out = (i % 2 ? 1 : -1) * 0.085;
    const [x, z] = [spot.x + Math.cos(spot.turn) * out, spot.z - Math.sin(spot.turn) * out];
    const turn = spot.turn + (way.back ? Math.PI : 0);
    if (way.resting) {
      drawAtWork(x, z, turn, "offerPlate", NUMBERS + 80 + i, time * 2 + i);
    } else {
      drawWalking(x, z, turn, way.walked * step, NUMBERS + 80 + i, {
        load: i === 2 ? "breadBasket" : undefined,
      });
    }
  }
  // The god's boat, on the shoulders of the ones in the middle.
  const boat = along(id, way.x - 1.65 * (way.back ? -1 : 1));
  const sway = Math.sin(time * 3) * 0.006;
  putThing(
    "shrineBoat",
    boat.x,
    standingHeight(boat.x, boat.z) + SHOULDERS + sway,
    boat.z,
    boat.turn - Math.PI / 2,
    0.6,
  );
  for (let i = 0; i < WATCHERS; i++) {
    const { x, z, side } = pieces[Math.floor(((i + 0.5) / WATCHERS) * pieces.length)];
    const way2 = i % 2 ? 1 : -1;
    const out = (id === "thebes" ? 0.33 : 0.62) * way2;
    drawAtWork(
      x + side[0] * out,
      z + side[1] * out,
      Math.atan2(-side[0] * way2, -side[1] * way2),
      i % 3 ? "waveBoth" : "watch",
      NUMBERS + 110 + i,
      time * 2 + i,
      { child: i % 5 === 0 },
    );
  }
}
