// Where the people stand and how they walk to work.
import { besideCanals } from "../art/canals.js";
import { channels } from "../art/channels.js";
import { groundHeight } from "../art/ground.js";
import { drawScene, drawSmall } from "../art/small-scenes.js";
import { clearOfQuays } from "../art/city-models.js";
import { stamp } from "../art/shapes.js";
import { buildingSpot, diggingCity } from "../art/show-state.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { channelOffset, fieldEdge, outOnRiver, riverHalfWidth } from "../map/river-shape.js";
import { toDryLand } from "../map/waters.js";
import { crewsAt } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { monthNow } from "../rules/time.js";
import {
  facingBarge,
  farmersPlaceAtDock,
  startFarmersCount,
  watchAmount,
  watchingPose,
} from "./barge-watchers.js";
import { landBetween, passes } from "./river-traffic.js";
import { besideBarge, drawFerry, finishFerries, placeOnFerry, startFerries } from "./ferries.js";
import {
  crewIsHome,
  crewsOnTheMap,
  drawBanners,
  GROUPS_IN_A_CREW,
  homeSpot,
  stepAlongRiver,
} from "./crew-banners.js";
import { soldierLook, workerLook } from "./looks.js";
import { passFieldTime, workInField } from "./great-fields.js";
import { turnBetween } from "./noticing.js";
import { atNewFields } from "./crews-in-fields.js";
import { groundThing, jobPose, walkPose, watchPose } from "./poses.js";
import { awake, drawPerson, drawThing, finishPeople, roomForMore, startPeople } from "./skeleton.js";
import { drawStroke } from "./strokes.js";

export const PERSON_SIZE = 1.18;
const walkers = [];

export const heldPeople = {
  on: false,
  x: 0,
  z: 0,
  n: 0,
};

// What the three people of each group do at a workplace: a job done on the spot,
// or { carries } for somebody who walks back and forth with a load.
const STONE_WORK = ["chisel", "maul", { carries: "carriedStone" }];
const SOWING = ["hoe", "hoe", { carries: "seedBag" }];
const HARVEST = ["sickle", "sickle", { carries: "sheaf" }];
const FIELD_WORK = [["sit", "sit", "sit"], SOWING, HARVEST];

const WORK_AT_PLACE = {
  canals: ["hoe", "hoe", { carries: "basket" }],
  newFields: ["hoe", "hoe", "hoe"],
  ovens: ["grind", "grind", { carries: "basket" }],
  vines: ["pick", "pick", { carries: "fruitBasket" }],
  copper: ["chisel", "maul", { carries: "basket" }],
  mine: ["chisel", "maul", { carries: "basket" }],
  site: STONE_WORK,
  quarry: STONE_WORK,
  old: STONE_WORK,
  barracks: ["drill", "drill", "drill"],
  border: ["guard", "peer", "guard"],
};

const TOOL_ON_THE_ROAD = { hoe: "hoe", maul: "maul", chisel: "mallet", sickle: "sickle", drill: "spear" };

const PACE_LENGTH = 0.42;
const STRIDE = 0.093;
const NEARBY = 2.5;
const STROLL = 0.55;
const FARMING_SIZE = 0.4;

const FOR_SOLDIERS = ["barracks", "border"];
const lookFor = (place, number) =>
  FOR_SOLDIERS.includes(place) ? soldierLook(number) : workerLook(number, place);

// The same people do something else each month, from the flood to the harvest.
const WATER = { carries: "waterYoke" };
const VINE_WORK = {
  0: [
    ["pick", "talk", WATER],
    ["pick", "pick", WATER],
    ["pick", "pick", WATER],
    ["pick", "hoe", WATER],
  ],
  1: [
    ["hoe", "hoe", WATER],
    ["pick", "pick", WATER],
    ["pick", "hoe", WATER],
    ["pick", "pick", WATER],
  ],
  2: [["pick", "pick", WATER], ["pick", "pick", WATER], WORK_AT_PLACE.vines, ["mould", "pick", "talk"]],
};

function workOf(place, member, season) {
  if (place === "vines" && VINE_WORK[season]) {
    return VINE_WORK[season][monthNow() - 1][member];
  }
  return (WORK_AT_PLACE[place] || FIELD_WORK[season])[member];
}

function standingSpot(place, group, member) {
  if (place === "newFields") {
    return atNewFields(group, member);
  }
  const spot = workSpot(place);
  const nudgeX = [-0.24, 0.24, 0.02][member] + Math.sin(group * 5 + member) * 0.05;
  const nudgeZ = [0, 0.05, 0.32][member] + Math.cos(group * 3 + member) * 0.05;
  if (place === "delta" || place === "middle" || place === "thebes") {
    const flooding = state.season === 0;
    let x = spot.x + ((group * 1.9 + 0.4) % (place === "delta" ? 7.4 : 6)) - (place === "delta" ? 3.2 : 2.8);
    if (flooding && place === "thebes") {
      // The city is where they would sit, so they wait out the flood beside its wall.
      x = spot.x - 4.8 - ((group * 1.9 + 0.4) % 6) * 0.55;
    }
    const side = flooding || group % 2 ? 1 : -1;
    const offset = flooding
      ? fieldEdge(x) + 0.35 + (group % 2) * 0.55
      : lerp(riverHalfWidth(x) + 0.85, fieldEdge(x) - 0.55, (group * 0.37) % 1);
    // An arm of the river runs through the fields of the Delta.
    const dry = toDryLand({ x: x + nudgeX, z: riverZ(x + nudgeX) + side * offset + nudgeZ }, 0.5);
    return [dry.x, dry.z, (member - 1) * 0.55 + (group % 2 ? 0.35 : -0.35)];
  }
  // Two people work on one stone from either side, and the third carries behind them.
  const stoneX = [-0.38, 0.41, 0.02][member] + Math.sin(group * 5) * 0.05;
  const stoneZ = [0, 0, 0.36][member] + Math.cos(group * 3) * 0.05;
  const stoneTurn = member ? -Math.PI / 2 : Math.PI / 2;
  if (place === "site") {
    const [siteX, siteZ] = buildingSpot;
    return [
      siteX + 1.9 + Math.floor(group / 3) * 1.1 + stoneX,
      siteZ - 0.2 + (group % 3) * 0.85 + stoneZ,
      stoneTurn,
    ];
  }
  if (place === "barracks") {
    return [
      spot.x - 1.9 + (group % 4) * 0.95 + (member - 1) * 0.29,
      spot.z - 0.55 + Math.floor(group / 4) * 0.8,
      0,
    ];
  }
  if (place === "border") {
    // In a line along the edge of Egypt, looking south.
    return [spot.x + 1.1, spot.z - 1.1 + group * 0.75 + (member - 1) * 0.25, Math.PI / 2];
  }
  if (place === "old") {
    return [spot.x - 1.2 + group * 1.05 + stoneX, spot.z + 0.95 + stoneZ, stoneTurn];
  }
  if (place === "ovens") {
    return [spot.x - 1 + group * 0.85 + nudgeX, spot.z + 3 + nudgeZ, Math.PI + (member - 1) * 0.4];
  }
  if (place === "vines") {
    return [spot.x - 0.8 + group * 0.8 + nudgeX, spot.z + 1.75 + nudgeZ * 0.6, Math.PI + (member - 1) * 0.5];
  }
  if (place === "mine" || place === "copper") {
    return [
      spot.x - 0.6 + (group % 4) * 1.1 + stoneX,
      spot.z + 0.25 + Math.floor(group / 4) * 0.9 + stoneZ,
      stoneTurn,
    ];
  }
  if (place === "quarry") {
    return [
      spot.x - 1.5 + (group % 5) * 1.05 + stoneX,
      spot.z - 0.15 + Math.floor(group / 5) * 0.8 + stoneZ,
      stoneTurn,
    ];
  }
  if (place === "canals" && diggingCity != null) {
    const x = spot.x - 2.1 + (group % 5) * 1.05 + nudgeX;
    const channel = channels[diggingCity];
    return [
      x,
      riverZ(x) +
        channel.s * channelOffset(diggingCity, x) +
        (member === 2 ? 0.42 : -0.36 + member * 0.1) +
        (group > 4 ? 0.2 : 0),
      member === 2 ? Math.PI : 0,
    ];
  }
  // At the canal they stand in the ditch while they dig, and on the bank once the water is in.
  return [
    spot.x - 1.4 + (group % 3) * 1.15 + nudgeX,
    spot.z + (place === "canals" && monthNow() > 2 ? 0.72 : 0) + Math.floor(group / 3) * 0.8 + nudgeZ * 0.6,
    (member - 1) * 0.6,
  ];
}

// Every hundred people who are drawn: the farmers and everybody else without a banner first, and then the crews.
function groupsAtWork(crews) {
  const groups = [];
  for (const place in state.at) {
    const inCrews = crewsAt(place) * GROUPS_IN_A_CREW;
    let i = 0;
    for (; i < state.at[place] - inCrews; i++) {
      groups.push({ place, i });
    }
    for (const crew of crews.filter((one) => one.place === place)) {
      for (let part = 0; part < GROUPS_IN_A_CREW; part++) {
        groups.push({ place, i: i++, crew, first: part * 3 });
      }
    }
  }
  for (const crew of crews.filter((one) => !one.place)) {
    for (let part = 0; part < GROUPS_IN_A_CREW; part++) {
      groups.push({ place: null, i: part, crew, first: part * 3 });
    }
  }
  return groups;
}

// What flies up under their tools.
const hits = (place) => (place === "barracks" ? "nothing" : undefined);

// Where their feet are: on the ground where it rises, and level where it dips.
const footing = (x, z) => Math.max(0.07, groundHeight(x, z) + 0.03);

export function startCrowd() {
  startPeople();
  startFerries();
}

let lastGame = null;
export function animateWalkers(seconds, time) {
  const game = state;
  if (game !== lastGame) {
    // In a new game everybody begins where they work, and doesn't come walking from where the last one ended.
    lastGame = game;
    walkers.length = 0;
  }
  const season = game.season;
  let walkerCount = 0;
  startFarmersCount();
  passFieldTime(seconds);
  const crews = crewsOnTheMap();
  let ordinary = 0;
  for (const group of groupsAtWork(crews)) {
    const { place, i, crew } = group;
    let ferry = null;
    for (let j = 0; j < 3; j++) {
      const list = crew ? crew.walkers : walkers;
      const number = crew ? group.first + j : ordinary++;
      const walker = list[number] || (list[number] = { x: null });
      walkerCount++;
      let [goalX, goalZ, goalTurn] = place ? standingSpot(place, i, j) : homeSpot(crew.crew, group.first + j);
      if (crew && walker.x == null && !crew.arrived) {
        [walker.x, walker.z] = homeSpot(crew.crew, group.first + j);
      }
      const farming = place === "delta" || place === "middle" || place === "thebes";
      const inFields = farming || place === "newFields";
      const beat = time * 3 + walkerCount * 1.7;
      const planned = place ? workOf(place, j, season) : "stand";
      const inField =
        farming && season ? workInField(place, walker, planned, beat, goalX, goalZ, seconds) : null;
      if (inField) {
        ({ x: goalX, z: goalZ, turn: goalTurn } = inField);
      }
      if (farming) {
        goalX = besideCanals(clearOfQuays(goalX, goalZ), goalZ);
      }
      const work = inField ? inField.job : planned;
      const bank = goalZ - riverZ(goalX);
      // Somebody still crossing the river to a new field gets there first.
      // Whoever goes to the fields becomes as small as everybody else there on the way.
      walker.farming = clamp(
        (walker.farming ?? (inFields ? 1 : 0)) + (inFields ? 1 : -1) * seconds * 0.6,
        0,
        1,
      );
      const across = walker.x != null && walker.z - riverZ(walker.x) > 0 !== bank > 0;
      const called = farming && !across && farmersPlaceAtDock(goalX, bank, walkerCount);
      if (called) {
        [goalX, goalZ] = called;
        walker.visiting = true;
      }
      if (walker.x == null) {
        walker.x = goalX;
        walker.z = goalZ;
      }
      if (
        heldPeople.drop &&
        heldPeople.drop.k === place &&
        i >= game.at[place] - heldPeople.drop.n &&
        !walker.d
      ) {
        walker.x = heldPeople.x + (goalX - workSpot(place).x) * 0.2;
        walker.z = heldPeople.z;
        walker.h = 1.1;
      }
      const dx = goalX - walker.x;
      const dz = goalZ - walker.z;
      const distance = Math.hypot(dx, dz);
      // From one plant to the next they walk, and don't run.
      const strolling = inField && !called && distance < NEARBY;
      const speed = walker.visiting ? 3.3 : strolling ? STROLL : Math.max(3, distance * 2.4);
      const stride = Math.min(distance, seconds * speed);
      if (crew && stepAlongRiver(walker, goalX, goalZ, seconds)) {
        // still on the road
      } else if (distance > 0.02) {
        walker.x += (dx / distance) * stride;
        walker.z += (dz / distance) * stride;
      }
      walker.h = Math.max(0, (walker.h || 0) - seconds * 4.5);
      const walking = distance > (strolling ? 0.04 : 0.12);
      walker.strolled = (walker.strolled ?? 0) + (strolling ? stride : 0);
      walker.walking = walking;
      if (!walking && !called) {
        walker.visiting = false;
      }
      const onRiver = outOnRiver(walker.x, walker.z) > -0.1;
      if (j === 0 && walking && onRiver && !walker.h) {
        const heading = Math.atan2(dx, dz);
        const at = landBetween(`ferry ${number}`, walker.x, walker.z - riverZ(walker.x), heading, seconds);
        ferry = { x: at.x, z: besideBarge(at.x, riverZ(at.x) + at.d), heading };
        drawFerry(ferry);
        passes(`ferry ${number}`, ferry.x, ferry.z - riverZ(ferry.x), 0.6, 0.6, seconds);
      }
      const [placeX, placeZ] = placeOnFerry(walker, ferry, j, seconds);
      const watching = walking || ferry ? 0 : watchAmount(walker, seconds, walkerCount);
      // Carriers stand still while they watch, and then go on from there.
      walker.pace = (walker.pace ?? walkerCount * 1.7) + (watching ? 0 : seconds * 0.75);
      let x = placeX;
      let facing = goalTurn;
      let pose;
      if (ferry) {
        facing = ferry.heading;
        pose = jobPose("sit", beat);
      } else if (walking) {
        facing = Math.atan2(dx, dz);
        // People with a load on their head or shoulder hurry without running.
        const running = !work.carries;
        const step = time * (running ? 9 : 10.5) + walkerCount * 1.7;
        pose = strolling
          ? walkPose(walker.strolled / (STRIDE * PERSON_SIZE), 1, TOOL_ON_THE_ROAD[planned], beat)
          : walkPose(step, 1, work.carries || TOOL_ON_THE_ROAD[work], beat, running);
      } else if (work.carries) {
        const pace = walker.pace;
        const speed = Math.cos(pace);
        const travelled = Math.sin(pace) * PACE_LENGTH;
        x += travelled;
        facing = Math.PI * 0.5 * Math.tanh(speed * 4);
        pose = walkPose(
          (Math.sign(speed) * travelled) / (STRIDE * PERSON_SIZE),
          Math.min(1, Math.abs(speed) * 2.5),
          work.carries,
          beat,
        );
      } else {
        pose = jobPose(work, place === "barracks" ? time : beat);
      }
      const size = PERSON_SIZE * (0.96 + 0.08 * ((walkerCount * 0.37) % 1));
      if (watching) {
        // The stone they were working on stays where it is while they turn.
        const left = groundThing(pose);
        if (left) {
          stamp.position.set(x, footing(x, walker.z), walker.z);
          stamp.rotation.set(0, facing, 0);
          stamp.scale.setScalar(size);
          stamp.updateMatrix();
          drawThing(stamp.matrix, left);
        }
        pose = watchPose(
          pose,
          watchingPose(place === "barracks" ? 0 : walkerCount),
          beat,
          watching,
          work.carries || TOOL_ON_THE_ROAD[work],
        );
        facing = turnBetween(facing, facingBarge(x, walker.z), watching);
      } else if (!walking && !ferry && !work.carries) {
        drawScene(
          { x, z: placeZ },
          () =>
            drawStroke(
              work,
              beat,
              x,
              footing(x, placeZ),
              placeZ,
              facing,
              size,
              inField ? undefined : hits(place),
            ),
          undefined,
          1 - (1 - FARMING_SIZE) * walker.farming,
        );
      }
      const small = 1 - (1 - FARMING_SIZE) * walker.farming;
      stamp.position.set(x, footing(x, placeZ) + walker.h, placeZ);
      stamp.rotation.set(0, facing, 0);
      stamp.scale.setScalar(size);
      stamp.updateMatrix();
      const draw = () => drawSmall(() => drawPerson(stamp.matrix, pose, lookFor(place, walkerCount)), small);
      // The guards at the border stay at their post all night.
      if (place === "border") {
        awake(draw);
      } else {
        draw();
      }
    }
  }
  walkers.length = ordinary;
  for (const { crew, place, walkers: people } of crews) {
    if (!place && people.length && people.every((walker) => !walker.walking)) {
      crewIsHome(crew.id);
    }
  }
  drawBanners(crews, time);
  heldPeople.drop = null;
}

export function animateHeldPeople(time) {
  if (heldPeople.on) {
    for (let i = 0; i < heldPeople.n * 3 && roomForMore(); i++) {
      const angle = i * 2.4;
      const radius = 0.19 * Math.sqrt(i);
      stamp.position.set(
        heldPeople.x + Math.cos(angle) * radius,
        0.75 + Math.abs(Math.sin(time * 9 + i)) * 0.08,
        heldPeople.z + Math.sin(angle) * radius,
      );
      stamp.rotation.set(0, Math.sin(time * 3 + i) * 0.6, Math.sin(time * 10 + i) * 0.22);
      stamp.scale.setScalar(PERSON_SIZE);
      stamp.updateMatrix();
      drawPerson(stamp.matrix, jobPose("stand", time), workerLook(i));
    }
  }
}

export function finishCrowd() {
  finishPeople();
  finishFerries();
}
