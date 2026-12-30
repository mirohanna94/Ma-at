// Crocodiles round a fishing boat. At first they only swim round it. Then one of them comes up from below and turns the boat
// over, and takes a man out of the water, or it goes for somebody at the bank while everybody is looking at the boat. Hippos
// turn over boats as well, and bite.
import { groundHeight } from "../../art/ground.js";
import { sceneSize } from "../../art/small-scenes.js";
import { putThing } from "../../art/river-life-models.js";
import { waterSurface } from "../../art/water.js";
import { putWild } from "../../art/wild-models.js";
import { clamp, lerp, TAU } from "../../lib/maths.js";
import { riverZ } from "../../map/geography.js";
import { huntOnWater } from "./hunt-on-water.js";
import { riverHalfWidth } from "../../map/river-shape.js";
import { roundBoats } from "../boats-afloat.js";
import { drawRing } from "../fish.js";
import { waterEdge } from "../river-edge.js";
import { drawAtWork, drawTumbling, drawWalking, standingHeight, waterTop } from "../river-people.js";
import { between, bloodInWater, churn, during, flung, smooth, splash, told } from "./steps.js";

const BOAT = 0.42;
const DECK = 0.14;
const HIP = 0.33; // how high the hips of somebody who stands are
export const RIVER_ROUND = 46; // seconds from one attack to the next
export const BEASTS = {
  crocodile: {
    sizes: [1.7, 1.25, 1.05, 1.35, 0.95],
    floats: 0.084,
    mouth: 0.3,
    spins: 1,
    deep: 0.35,
    room: 0.6,
  },
  hippo: { sizes: [1.45, 1.2, 1.3], floats: 0.22, mouth: 0.36, spins: 0, deep: 0.3, room: 1.15 },
};

// `now` is how many seconds of this round have passed. The first nine are quiet, and while the animals only gather, nothing
// else comes after them. `round` counts the rounds, and every second one goes differently.
export function riverScene({ x, side }, kind, { now, round, here, met, time, number, hunt, since, walkers }) {
  const beast = BEASTS[kind];
  const wet = waterEdge(x) > riverHalfWidth(x) + 0.5;
  const edge = waterEdge(x);
  const middle = wet ? riverHalfWidth(x) + 0.55 : riverHalfWidth(x) - 0.34;
  const at = (along, out) => [x + along, riverZ(x + along) + side * (middle + out)];
  const shore = (edge - middle) / sceneSize(); // the water's edge, seen from the boat
  const top = Math.max(waterTop(), waterSurface());
  const capsizes = kind === "hippo" || (round + number) % 2 === 0;
  const people = 200 + ((((round * 7 + number * 31) % 50) + 50) % 50) * 8 + 9200;
  const show = smooth(clamp(here * 2, 0, 1));

  // ---- The boat ----
  const HIT = 13.4;
  const TAKEN = 1.3; // how far along from the boat the man is who is taken
  const SEIZED = capsizes ? 18.2 : 14.6;
  const arrives = round > 0 ? between(now, 0, 7) : 1;
  const over = capsizes
    ? told(now, [
        [HIT, 0],
        [HIT + 0.35, 0.7],
        [HIT + 0.7, 0.5],
        [HIT + 1.7, 3.05],
        [HIT + 2.6, 2.95],
        [HIT + 3.6, 3.1],
      ])[0]
    : Math.sin(time * 6) * 0.13 * during(now, 14, 14.4, 16, 19);
  const jolt = capsizes ? during(now, HIT, HIT + 0.25, HIT + 0.35, HIT + 1) * 0.16 : 0;
  const sinks = capsizes ? between(now, 27, 36) : 0;
  const drifts = capsizes ? between(now, HIT + 1, 36) * -1.2 : 0;
  const swing = Math.sin(time * 0.21) * 0.25 * (1 - between(now, 9, 12));
  const [boatX, boatZ] = at(swing + drifts - (1 - arrives) * 7 - (1 - show) * 7, 0);
  const slope = Math.atan2(1, riverZ(boatX + 0.5) - riverZ(boatX - 0.5));
  const boatY = top + 0.03 + Math.sin(time * 1.3) * 0.012 + jolt + (over > 1.5 ? 0.12 : 0) - sinks * 0.5;
  if (sinks < 1) {
    // Tipped by something that comes from the middle of the river, so it falls over towards the bank.
    putThing(
      "feluccaTiedUp",
      boatX,
      boatY,
      boatZ,
      slope,
      BOAT * show,
      -sinks * 0.5 + jolt * 0.5,
      -side * over,
    );
  } else {
    drawRing(boatX, boatZ, (time * 0.7) % 1, 0.4 * (1 - between(now, 37, 41)), false);
  }
  splash(...at(0.1, 0.5), now - (capsizes ? HIT + 1.1 : 99), 1.5);
  splash(...at(0, -0.3), now - (capsizes ? HIT : 99), 1);

  // ---- The two men in it ----
  const toLand = side > 0 ? 0 : Math.PI;
  const beat = time * 3;
  const aboard = (along) => [boatX + along, boatZ];
  const afraid = met < 0.5 && (now > 9 || !!hunt);
  if (show > 0.3) {
    if (!capsizes || now < HIT + 0.1) {
      const jobs = afraid ? ["shadeEyes", "guard"] : ["cast", "sit"];
      const job = capsizes ? jobs : now > 14 && now < 30 ? ["plead", "waveBoth"] : jobs;
      const y = boatY + DECK;
      const size = { y, still: true };
      const [frontX, frontZ] = aboard(0.28);
      const [backX, backZ] = aboard(-0.3);
      drawAtWork(frontX, frontZ, afraid ? toLand + Math.PI : toLand, job[0], people, beat, size);
      drawAtWork(
        backX,
        backZ,
        slope + (afraid ? 0.6 : 0),
        job[1] === "guard" ? "sit" : job[1],
        people + 1,
        beat,
        size,
      );
      if (!afraid && ((beat / 14) % 1) + 0.001 > 0.12) {
        const reach = 0.35 + (1 - clamp((((beat / 14) % 1) - 0.3) / 0.7, 0, 1)) * 0.4;
        putThing("net", frontX, top + 0.012, frontZ + side * reach, Math.PI / 2, 0.8);
      }
    } else {
      overboard();
    }
  }

  function overboard() {
    const since = now - HIT - 0.1;
    // The first is taken, and the second gets away.
    const takenAt = at(TAKEN, 0.12);
    const first = [aboard(0.28)[0], top + DECK + HIP, aboard(0.28)[1]];
    const second = [aboard(-0.3)[0], top + DECK + 0.15, aboard(-0.3)[1]];
    const falls = clamp(since / 0.95, 0, 1);
    if (falls < 1) {
      const land = [takenAt[0], top, takenAt[1]];
      drawTumbling(
        flung(first, land, falls, 0.5),
        { turn: toLand, pitch: falls * 4.4, roll: falls },
        "flail",
        people,
        beat * 3,
      );
      const [x2, z2] = at(-1.15, 0.2);
      drawTumbling(
        flung(second, [x2, top, z2], falls, 0.32),
        { turn: toLand, pitch: -falls * 1.9 },
        "flail",
        people + 1,
        beat * 3,
      );
      return;
    }
    splash(...takenAt, since - 0.95, 1);
    splash(...at(-1.15, 0.2), since - 0.95, 0.9);
    if (now < SEIZED) {
      // Only the head and the arms are out of the water.
      const bob = Math.sin(time * 5) * 0.03;
      churn(...takenAt, time, 0.8);
      drawTumbling(
        [takenAt[0], top - 0.16 + bob, takenAt[1]],
        { turn: toLand + Math.sin(time * 2), pitch: 0.25 },
        "waveBoth",
        people,
        beat * 2.5,
      );
    }
    swimsAshore(people + 1, since - 0.95);
  }

  function swimsAshore(who, since) {
    const [along, out, lying] = told(since, [
      [0, -1.15, 0.2, 1],
      [1, -1.2, 0.22, 1],
      [6, -1.5, shore - 0.05, 1],
      [7, -1.55, shore + 0.25, 0],
      [9.5, -1.65, shore + 1.3, 0],
    ]);
    const [placeX, placeZ] = at(along, out);
    if (since < 6) {
      churn(placeX, placeZ, time, 0.45);
      const pose = { turn: toLand - side * 0.35, pitch: 1.16 * lying };
      drawTumbling([placeX, top + 0.01 + Math.sin(time * 4) * 0.015, placeZ], pose, "swim", who, beat * 1.7);
    } else if (since < 7) {
      const y = lerp(top, standingHeight(placeX, placeZ) + HIP, smooth(since - 6));
      drawTumbling([placeX, y, placeZ], { turn: toLand, pitch: 1.35 * lying }, "plead", who, beat);
    } else if (since < 9.5) {
      drawWalking(placeX, placeZ, toLand, out, who, { amount: 1.5 });
    } else if (since < 17) {
      drawAtWork(placeX, placeZ, toLand + Math.PI, since < 13 ? "waveBoth" : "weep", who, beat, {
        still: true,
      });
    } else {
      const gone = clamp((since - 17) / 7, 0, 1);
      const [homeX, homeZ] = at(along - gone, out + gone * 2.6);
      if (gone < 1) {
        walksOff(homeX, homeZ, toLand, gone, who);
      }
    }
  }

  // ---- People at the edge ----
  // Two who wash, or fetch water. The second is the one who is taken there.
  const bankAt = 1.45;
  const runs = capsizes ? HIT + 0.4 : SEIZED + 0.2;
  [bankAt + 0.75, bankAt].forEach((along, i) => {
    const taken = !capsizes && i === 1;
    const who = people + 2 + i;
    const comes = round > 0 ? between(now, 0, 6) : 1;
    const stand = shore + 0.16;
    if (show < 0.3 || (taken && now > SEIZED)) {
      return;
    }
    if (comes < 1) {
      const [walkX, walkZ] = at(along, stand + (1 - comes) * 2.6);
      walksOff(walkX, walkZ, toLand + Math.PI, 1 - comes, who);
    } else if (now < runs) {
      const looks = (now > 11 && !taken) || (hunt && since > 1 + i * 0.4);
      const glad = hunt?.won && since > 14;
      drawAtWork(
        ...at(along, stand),
        toLand + Math.PI,
        glad ? "waveBoth" : looks ? "shadeEyes" : "wash",
        who,
        beat + i * 2,
        {
          still: true,
        },
      );
    } else {
      const flight = clamp((now - runs - i * 0.2) / 1.6, 0, 1);
      const home = clamp((now - 33) / 6, 0, 1);
      const [runX, runZ] = at(along + flight * 0.5, stand + flight * 1.25 + home * 1.4);
      if (flight < 1) {
        drawWalking(runX, runZ, toLand, flight * 1.3, who, { amount: 1.5 });
      } else if (!home) {
        const job = now < runs + 7 ? "plead" : i ? "wail" : "weep";
        drawAtWork(runX, runZ, toLand + Math.PI, job, who, beat, { still: true });
      } else if (home < 1) {
        walksOff(runX, runZ, toLand, home, who);
      }
    }
  });

  // ---- The animals ----
  const ring = (i) => {
    // Two rings, one going each way, so that nobody runs into anybody.
    const way = i % 2 ? -1 : 1;
    const angle = time * (0.2 + (i % 2) * 0.05) * way + (i * TAU) / 2.6;
    const wide = 1 + (i % 2) * 0.32 + met * 0.7;
    const place = (when) => [
      Math.cos(angle + when * way) * 1.55 * wide,
      Math.sin(angle + when * way) * (wet ? 0.95 : 0.62) * wide - met * 1.3 - (wet ? 0 : 0.28),
    ];
    return [place(0), place(0.06)];
  };
  // Where the one that strikes is: along, out from the boat, how deep, how far its nose is up, and how open its mouth.
  const strike = capsizes
    ? [
        [9, -0.2, -1.7, 0.02, 0, 0],
        [11.6, 0.1, -2, 0.1, 0, 0],
        [12.4, 0.1, -1.9, 0.16, 0, 0],
        [HIT, 0.1, -0.35, 0.1, 0.45, 0.3],
        [HIT + 0.6, 0.15, -0.1, 0.02, 0.6, 0.6],
        [HIT + 1.6, 0.4, -0.3, beast.deep, 0, 0],
        [HIT + 3.2, 2.7, -0.5, beast.deep, 0, 0],
        [HIT + 4.1, 2.5, -0.1, 0.06, 0.1, 0.5],
        [SEIZED, TAKEN + 0.03 + beast.mouth * beast.sizes[0], 0.12, -0.02, 0.18, 0.75],
        [SEIZED + 0.3, TAKEN + beast.mouth * beast.sizes[0], 0.12, 0, 0.1, 0.16],
        [SEIZED + 5, 2, -0.3, 0, 0, 0.16],
        [SEIZED + 7, 2.1, -0.7, beast.deep + 0.12, -0.3, 0.16],
        [31, 1.6, -1.1, beast.deep, 0, 0],
      ]
    : [
        [9, 0.6, -1, 0.02, 0, 0],
        [11, 1.2, -0.3, 0.08, 0, 0],
        [13.9, bankAt, shore - 0.75, 0.05, 0, 0],
        [14.3, bankAt, shore - 0.55, 0.02, 0.2, 0.8],
        [SEIZED, bankAt, shore - 0.28, -0.1, 0.3, 0.8],
        [SEIZED + 0.3, bankAt, shore - 0.24, -0.08, 0.12, 0.16],
        [SEIZED + 3.4, bankAt - 0.1, shore - 1, 0, 0.05, 0.16],
        [SEIZED + 7, 0.9, -0.4, 0, 0, 0.16],
        [SEIZED + 9, 0.5, -1, beast.deep + 0.12, -0.3, 0.16],
        [31, -1.4, -1.2, beast.deep, 0, 0],
      ];
  // It looks at whoever it's after, and pulls backwards.
  const looksAt = capsizes
    ? [
        [9, side * 0.4],
        [11.6, Math.PI / 2],
        [HIT + 1.6, 1.2],
        [HIT + 3.2, 1.9],
        [HIT + 4, Math.PI],
        [31, Math.PI],
      ]
    : [
        [9, 0.6],
        [11, 1],
        [13, Math.PI / 2],
        [SEIZED + 4, Math.PI / 2],
        [31, Math.PI / 2],
      ];
  const script = now > 9 ? during(now, 9, 11.5, 31, 35) : 0;
  const rolls =
    beast.spins * during(now, SEIZED + (capsizes ? 1 : 3.6), SEIZED + 1.4, SEIZED + 5.6, SEIZED + 6.4);
  const spin = rolls * Math.max(0, now - SEIZED - 1) * 8.5;

  if (hunt) {
    const idle = (i) => {
      const [[along, out], [nextAlong, nextOut]] = ring(i);
      const [placeX, placeZ] = at(along, Math.min(out, shore - 0.22));
      const [nextX, nextZ] = at(nextAlong, Math.min(nextOut, shore - 0.22));
      return { x: placeX, z: placeZ, turn: -Math.atan2(nextZ - placeZ, nextX - placeX) };
    };
    // They come in between the fishing boat and the other bank.
    const beside = (along, out) => at(along, out - 0.62);
    const scene = { at: beside, shore: shore + 0.62, toBank: toLand, idle, beast, kind };
    huntOnWater(scene, hunt, { since, time, number, walkers });
    return;
  }

  beast.sizes.forEach((usual, i) => {
    const size = usual * show;
    const [[along, out], [nextAlong, nextOut]] = ring(i);
    let [placeX, placeZ] = roundBoats(
      ...at(along, Math.min(out, shore - 0.22) - (1 - show) * 1.5),
      usual * 0.3,
    );
    const [nextX, nextZ] = roundBoats(
      ...at(nextAlong, Math.min(nextOut, shore - 0.22) - (1 - show) * 1.5),
      usual * 0.3,
    );
    let turn = -Math.atan2(nextZ - placeZ, nextX - placeX);
    let [depth, tilt, jaw, lean] = [0, 0, 0, 0];
    if (i === 0 && script) {
      const [strikeAlong, strikeOut, deep, nose, open] = told(now, strike);
      const [strikeX, strikeZ] = at(strikeAlong, strikeOut);
      placeX = lerp(placeX, strikeX, script);
      placeZ = lerp(placeZ, strikeZ, script);
      const goal = -side * told(now, looksAt)[0];
      turn += Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn)) * script;
      [depth, tilt, jaw, lean] = [deep * script, nose * script, open * script, spin];
      carries(placeX, placeZ, turn, size, depth, lean);
    } else if (now > SEIZED && now < 30) {
      // The others come closer once there's blood in the water.
      jaw = Math.max(0, Math.sin(time * 2 + i * 2)) * 0.4;
    }
    walkers[i] = { x: placeX, z: placeZ, turn, walked: 0, going: 0, off: false }; // from where a hunt would begin
    const y = Math.max(
      top - beast.floats * size - depth,
      groundHeight(placeX, placeZ) + 0.02 - (depth > 0.2 ? 9 : 0),
    );
    putWild(kind, placeX, y, placeZ, turn, size, {
      legs: 0,
      jaw,
      tilt,
      lean,
      swish: Math.sin(time * (i ? 2.4 : 3.4) + i) * 0.45,
    });
    if (depth < 0.2 && show === 1) {
      drawRing(placeX, placeZ, time * 0.35 + i * 0.37, 0.24 * usual);
    }
  });

  // Somebody in its mouth, who goes wherever it goes.
  function carries(mouthX, mouthZ, turn, size, depth, lean) {
    if (now < SEIZED || now > SEIZED + 9) {
      return;
    }
    const reach = beast.mouth * size;
    const [headX, headZ] = [mouthX + Math.cos(turn) * reach, mouthZ - Math.sin(turn) * reach];
    const who = capsizes ? people : people + 3;
    const since = now - SEIZED;
    const lies = between(since, 0, 0.5);
    const ground = groundHeight(headX, headZ);
    const y = Math.max(top - depth, ground + 0.02) + 0.05 + (1 - lies) * 0.2;
    // Dragged by the legs, on their back, with the head away from it.
    const pose = {
      turn: Math.atan2(Math.cos(turn), -Math.sin(turn)),
      pitch: 1.45 * lies,
      roll: lean,
    };
    const away = 0.22 * lies;
    drawTumbling(
      [headX + Math.cos(turn) * away, y, headZ - Math.sin(turn) * away],
      pose,
      since < 5 ? "flail" : "limp",
      who,
      beat * 3,
    );
    churn(headX, headZ, time, y < top + 0.12 ? 1 - between(since, 6, 7.5) : 0);
  }
  splash(...at(bankAt, shore - 0.3), now - (capsizes ? 99 : 14.3), 1.4);

  // Red in the water where it happened, which the river takes away.
  const blood = during(now, SEIZED + 0.6, SEIZED + 5, 29, 42);
  if (blood) {
    const [bloodAlong, bloodOut] = told(
      now,
      strike.filter(([when]) => when >= SEIZED && when < 30),
    );
    const [bloodX, bloodZ] = at(
      bloodAlong + (now > 29 ? (now - 29) * 0.12 : 0),
      Math.min(bloodOut, shore - 0.45),
    );
    bloodInWater(bloodX, bloodZ, blood * 0.95);
    const bubbles = during(now, SEIZED + 7.5, SEIZED + 8, 30, 33);
    drawRing(bloodX, bloodZ, (time * 0.8) % 1, 0.3 * bubbles, false);
    drawRing(bloodX + 0.1, bloodZ, (time * 0.8 + 0.5) % 1, 0.2 * bubbles, false);
  }

  // ---- Soldiers on the bank ----
  if (met > 0.02) {
    for (let i = 0; i < 4; i++) {
      const [manX, manZ] = at(i * 0.55 - 1.4, shore + 0.2 + (1 - smooth(met)) * 3);
      const facing = toLand + Math.PI;
      if (met < 1) {
        walksOff(manX, manZ, facing, 1 - met, people + 380 + i, "spear");
      } else {
        drawAtWork(manX, manZ, facing, i % 2 ? "stab" : "guard", 9190 + i, time * 2.4 + i * 1.3, {
          still: true,
        });
      }
    }
  }
}

// Walks out of the picture, or into it, and is small only in the last few steps, behind the houses and the palms.
export function walksOff(x, z, turn, gone, number, load) {
  drawWalking(x, z, turn, gone * 2.6, number, { load, size: clamp((1 - gone) * 6, 0, 1) });
}
