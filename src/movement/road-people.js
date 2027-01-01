// Who is on the roads that the pharaoh has laid: the builders at the end of the one that isn't finished, soldiers walking from
// fort to fort, and the priests and the crowd on the day when a god is carried along his.
import { roadAt, roadPieces, STOPS } from "../map/road-lines.js";
import { shownOf } from "../roads/road-progress.js";
import { allRoads, isFinished, isPaved, kindOf, nextShare, PAVED, roadBeingLaid } from "../roads/roads.js";
import { soldiersOnTheRoad } from "../roads/enemies-on-the-road.js";
import { drawSmall } from "../art/small-scenes.js";
import { putThing, putWalking } from "../art/river-life-models.js";
import { leadsToWork } from "../mines/mine-roads.js";
import { march, marching } from "../invasion/enemies.js";
import { state } from "../rules/state.js";
import { guardsAt } from "../medjay/escorts.js";
import { medjayLook } from "./looks.js";
import { workAt } from "./river-clock.js";
import { awake } from "./skeleton.js";
import { animateFelledTrees, wayIsCut } from "./canal-woods.js";
import { sphinxesAreMade } from "./sphinx-carvers.js";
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
  if (road && (nextShare(road) || globalThis.maatTrying?.watching)) {
    builders(road, time);
  }
  animateFelledTrees(time);
  for (const one of allRoads()) {
    const kind = kindOf(one);
    if (one.going) {
      tearers(one, time);
      continue;
    }
    if (marching() && march().mineRoad === one.id) {
      enemies(one.id, time);
      continue; // everybody else has run away
    }
    if (one.guard && kind === "desert") {
      guardsAtTheWells(one.id, time);
    }
    const walkedOn = isFinished(one) || (isPaved(one) && one !== road);
    if (!walkedOn || one.sand >= 0.6) {
      continue;
    }
    if (kind === "desert") {
      if (leadsToWork(one.id)) {
        travellers(one.id, time);
      }
    } else if (kind === "wood") {
      travellers(one.id, time);
    } else if (kind === "army" && soldiersOnTheRoad(one.id) > 0) {
      patrol(one.id, time);
    } else if (kind === "sphinx" && state.season === 0) {
      procession(one.id, time);
    }
  }
}

// Where the road has come to. The people there go along with it, a little at a time.
function endOf(id, share) {
  const { x, z, turn } = along(id, share * roadPieces(id).length);
  return { x, z, turn: turn - Math.PI / 2, side: [-Math.cos(turn), Math.sin(turn)] };
}

function builders(road, time) {
  const shown = shownOf(road);
  const sphinxes = kindOf(road) === "sphinx";
  if (sphinxes && shown >= PAVED) {
    if (peopleShow(roadAt(road.id, 0.5).x, 9)) {
      sphinxesAreMade(road, time);
    }
    return;
  }
  const share = sphinxes ? shown / PAVED : shown;
  const { x, z, side, turn } = endOf(road.id, share);
  if (!peopleShow(x, 4)) {
    wayIsCut(time);
    return;
  }
  const ahead = [Math.cos(turn), -Math.sin(turn)];
  const at = (along, out) => [x + ahead[0] * along + side[0] * out, z + ahead[1] * along + side[1] * out];
  const facing = Math.atan2(ahead[0], ahead[1]);
  if (guardsAt("works") && !sphinxes) {
    awake(() => medjayStandGuard(at, facing, time));
  }
  if (wayIsCut(time)) {
    return;
  }
  ["pick", "hoe", "maul", "hoe"].forEach((job, i) => {
    const [workX, workZ] = at(0.5 + (i % 2) * 0.35, (i - 1.5) * 0.24);
    drawAtWork(workX, workZ, facing + (i % 2 ? 0.7 : -0.6), job, NUMBERS + i, time * 3 + i * 1.7);
  });
  // A canal has water in it as far as they have come, so there they walk along its bank.
  const bank = kindOf(road) === "canal" ? 0.55 : 0;
  drawCarrier(at(-2.6, 0.12 + bank), at(0.1, 0.12 + bank), NUMBERS + 5, time, "carriedStone", {
    speed: 0.42,
  });
  drawCarrier(at(-3.1, -0.14 - bank), at(-0.1, -0.14 - bank), NUMBERS + 6, time + 4, "basket", {
    speed: 0.42,
  });
  const [guardX, guardZ] = at(1.2, 0.6);
  drawAtWork(guardX, guardZ, facing + 2.4, "peer", NUMBERS + 7, time);
  const [donkeyX, donkeyZ] = at(-0.6, 0.95 + bank);
  putThing("donkey", donkeyX, standingHeight(donkeyX, donkeyZ), donkeyZ, turn);
}

// Medjay on three sides of the work, also at night: [along the road, out from it, which way they look].
const ON_GUARD = [
  [1.2, -1.25, 0.6],
  [0.5, 1.25, -1.4],
  [-0.2, 1.7, 1.5],
];
function medjayStandGuard(at, facing, time) {
  ON_GUARD.forEach(([along, out, turned], i) => {
    const more = { look: medjayLook(i + 7) };
    drawAtWork(
      ...at(along, out),
      facing + turned,
      i === 1 ? "peer" : "guard",
      NUMBERS + 20 + i,
      time + i * 3,
      more,
    );
  });
}

// Where it ends now, they lever up the stones and carry them off to the river.
function tearers(road, time) {
  const shown = shownOf(road);
  const { x, z, side, turn } = endOf(road.id, shown);
  if (shown <= 0.02 || !peopleShow(x, 4)) {
    return;
  }
  const back = [-Math.cos(turn), Math.sin(turn)];
  const at = (behind, out) => [x + back[0] * behind + side[0] * out, z + back[1] * behind + side[1] * out];
  ["maul", "pick", "maul", "pick"].forEach((job, i) => {
    const [workX, workZ] = at(0.1 + (i % 2) * 0.4, (i - 1.5) * 0.26);
    drawAtWork(
      workX,
      workZ,
      Math.atan2(...back) + (i % 2 ? 0.8 : -0.8),
      job,
      NUMBERS + 300 + i,
      time * 3 + i,
    );
  });
  for (let i = 0; i < 3; i++) {
    const out = 0.1 + i * 0.16;
    drawCarrier(at(0.2, out), at(3 + i * 0.4, out), NUMBERS + 304 + i, time + i * 4, "carriedStone", {
      speed: 0.42,
    });
  }
}

// They go on coming for as long as the camp at the river is growing, three beside each other. Each comes out from between
// the hills, and is with the others in the camp by the time the road ends.
const FILES = 3;
const ROW = 0.3;
const GROUP = 9; // rows, and then a gap
const THEIR_PACE = 0.5;
function enemies(id, time) {
  const pieces = roadPieces(id);
  const length = pieces.length - 1;
  const step = Math.hypot(pieces[1].x - pieces[0].x, pieces[1].z - pieces[0].z) || 1;
  const rows = Math.floor((length * step) / ROW);
  for (let row = 0; row < rows; row++) {
    if (row % (GROUP + 4) >= GROUP) {
      continue;
    }
    const walked = (time * THEIR_PACE + row * ROW) % (rows * ROW);
    const spot = along(id, length - walked / step);
    if (!peopleShow(spot.x)) {
      continue;
    }
    const turn = spot.turn + Math.PI;
    for (let i = 0; i < FILES; i++) {
      const out = (i - 1) * 0.15;
      const [x, z] = [spot.x + Math.cos(spot.turn) * out, spot.z - Math.sin(spot.turn) * out];
      drawWalking(x, z, turn, walked, NUMBERS + 400 + row * FILES + i, {
        load: "spear",
        y: standingHeight(x, z),
      });
    }
  }
}

function guardsAtTheWells(id, time) {
  STOPS.desert.forEach((share, stop) => {
    const { x, z, side, turn } = roadAt(id, share);
    if (peopleShow(x)) {
      for (const [i, pose] of ["guard", "peer", "guard"].entries()) {
        const spot = [x + side[0] * 0.5 + (i - 1) * 0.4, z + side[1] * 0.5];
        drawAtWork(...spot, turn + i, pose, NUMBERS + 370 + stop * 3 + i, time + i);
      }
    }
  });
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
        const y = standingHeight(spot.x, spot.z);
        if (way.resting) {
          drawAtWork(spot.x, spot.z, turn + i, i % 2 ? "guard" : "peer", number, time + i, { y });
        } else {
          drawWalking(spot.x, spot.z, turn, way.walked * spot.step, number, { load: "spear", y });
        }
      }
    }
  }
}

// To the mine and back, the whole way: somebody in front, then a donkey, and somebody behind with a basket.
const PARTIES = 4;
const PARTY = ["stick", undefined, "basket"];
function travellers(id, time) {
  const last = roadPieces(id).length - 1;
  for (let party = 0; party < PARTIES; party++) {
    const way = goBetween([1.4, 0], [last, 0], time, 0.42, 9, party / PARTIES);
    PARTY.forEach((load, i) => {
      const spot = along(id, way.x - (way.back ? -1 : 1) * i * 0.32);
      if (!peopleShow(spot.x)) {
        return;
      }
      const out = way.back ? 0.13 : -0.13;
      const [x, z] = [spot.x + Math.cos(spot.turn) * out, spot.z - Math.sin(spot.turn) * out];
      const turn = spot.turn + (way.back ? Math.PI : 0);
      const number = NUMBERS + 150 + party * 4 + i;
      const y = standingHeight(x, z);
      if (!load) {
        if (way.resting) {
          putThing("donkey", x, y, z, turn - Math.PI / 2);
        } else {
          putWalking("donkey", x, y, z, turn - Math.PI / 2, way.walked * spot.step);
        }
        putThing("sack", x, y + 0.235, z, turn, 0.8);
      } else if (way.resting) {
        drawAtWork(x, z, turn + i, i ? "talk" : "wipeBrow", number, time * 2 + i, { y });
      } else {
        drawWalking(x, z, turn, way.walked * spot.step, number, { load, y });
      }
    });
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
    const y = standingHeight(x, z);
    if (way.resting) {
      drawAtWork(x, z, turn, "offerPlate", NUMBERS + 80 + i, time * 2 + i, { y });
    } else {
      drawWalking(x, z, turn, way.walked * step, NUMBERS + 80 + i, {
        load: i === 2 ? "breadBasket" : undefined,
        y,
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
