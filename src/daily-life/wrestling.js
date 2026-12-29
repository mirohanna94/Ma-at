// Wrestling in the flood, when there's no work in the fields. Two men circle, take hold and push, and one throws the
// other. The throws are like those painted at Beni Hasan. The crowd shouts, he gets up again, and after three falls two
// others step into the ring.
import { putThing } from "../art/river-life-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { childLook, townLook, workerLook } from "../movement/looks.js";
import { turnBetween } from "../movement/noticing.js";
import { drawAtWork, drawWalking, standingHeight } from "../movement/river-people.js";
import { drawDust } from "./splash.js";

const TAU = Math.PI * 2;
const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

// One fall, in seconds.
const CIRCLES = 7;
const HOLDS = CIRCLES + 3.4;
const THROWN = HOLDS + 1.5;
const LIES = THROWN + 1.9;
const SITS_UP = LIES + 0.9;
const STANDS = SITS_UP + 1.2;
const FALL = STANDS + 2.2;
const FALLS = 3;
const CHANGE = 6; // the next two come in
export const BOUT = FALL * FALLS + CHANGE;

const WIDE = 0.37; // from the middle of the ring to each of them
const CLOSE = 0.205;
const SIDE_STEP = 0.2; // as in poses.js
const AROUND = 1.05; // how far round they go in a second
const THROWS = ["hipThrow", "legLift", "tripUp"];

export const fallPlan = (bout, fall) => ({
  way: unevenness(bout, fall + 1) < 0.5 ? 1 : -1,
  winner: unevenness(bout + 0.5, fall + 3) < 0.5 ? 0 : 1,
  // All three are seen in one bout, each time in another order.
  throws: THROWS[(((bout + fall * (bout % 2 ? 1 : 2)) % 3) + 3) % 3],
});
const turnOfFall = (plan) => plan.way * AROUND * CIRCLES;
function angleAtStart(bout, fall) {
  let angle = Math.PI / 2;
  for (let i = 0; i < fall; i++) {
    angle += turnOfFall(fallPlan(bout, i));
  }
  return angle;
}

const HIPS = 0.375;
const ON_THE_GROUND = 0.085;
// Where the hips of the one who is thrown are, away from the thrower, and how far he has turned over.
function flight(throws, share) {
  if (throws === "hipThrow") {
    const over = smooth((share - 0.22) / 0.55);
    const high = Math.sin(clamp((share - 0.2) / 0.55, 0, 1) * Math.PI) * 0.34;
    return {
      away: lerp(CLOSE * 2, -0.42, over),
      hips: lerp(HIPS, ON_THE_GROUND, smooth((share - 0.45) / 0.32)) + high,
      tilt: over * Math.PI * 1.5,
    };
  }
  if (throws === "legLift") {
    const up = smooth((share - 0.24) / 0.2);
    const down = smooth((share - 0.52) / 0.2);
    return {
      away: lerp(lerp(CLOSE * 2, 0.2, up), 0.5, down),
      hips: lerp(HIPS, 0.7, up) - down * (0.7 - ON_THE_GROUND),
      tilt: up * 0.45 * (1 - down) - down * (Math.PI / 2),
    };
  }
  const down = smooth((share - 0.3) / 0.4);
  return {
    away: lerp(CLOSE * 2, 0.56, down),
    hips: lerp(HIPS, ON_THE_GROUND, down * down),
    tilt: -down * (Math.PI / 2),
  };
}
const LANDS = { hipThrow: 0.76, legLift: 0.71, tripUp: 0.68 };

function fallNow(place, bout, fall, into, men, time) {
  const plan = fallPlan(bout, fall);
  const y = standingHeight(place.x, place.z);
  const start = angleAtStart(bout, fall);
  const circled = clamp(into, 0, CIRCLES);
  const angle = start + plan.way * AROUND * circled;
  const at = (theta, away) => [place.x + Math.sin(theta) * away, place.z + Math.cos(theta) * away];
  const beat = time * 3;
  if (into < HOLDS) {
    const closes = smooth((into - CIRCLES + 0.9) / 0.9);
    const radius = lerp(WIDE, CLOSE, closes);
    const shove =
      Math.sin((into - CIRCLES) * 2.3) * 0.06 * smooth((into - CIRCLES) / 0.6) * smooth((HOLDS - into) / 0.5);
    men.forEach((man, i) => {
      const theta = angle + i * Math.PI;
      const [x, z] = at(theta, radius + (i ? -shove : shove));
      const holds = into > CIRCLES - 0.35;
      const steps = (-plan.way * AROUND * circled * WIDE) / SIDE_STEP + i * 0.31;
      drawAtWork(
        x,
        z,
        theta + Math.PI,
        holds ? "wrestle" : "circle",
        man,
        holds ? beat + (i * Math.PI) / 0.6 : steps,
        {
          look: workerLook(man),
          still: true,
          eases: true,
        },
      );
    });
    return;
  }
  // The thrower stays where he is, and everything is measured from him.
  const winner = plan.winner;
  const [thrower, thrown] = [men[winner], men[1 - winner]];
  const theta = angle + winner * Math.PI;
  const facing = theta + Math.PI;
  const [homeX, homeZ] = at(theta, CLOSE);
  const [aheadX, aheadZ] = [Math.sin(facing), Math.cos(facing)];
  const share = clamp((into - HOLDS) / (THROWN - HOLDS), 0, 1);
  const hip = plan.throws === "hipThrow";
  const flies = flight(plan.throws, share);
  const landed = HOLDS + (THROWN - HOLDS) * LANDS[plan.throws];
  const stepsIn = { hipThrow: 0.17, legLift: 0.12, tripUp: 0.1 }[plan.throws] * smooth(share / 0.3);
  const spun = hip ? smooth(share / 0.3) * Math.PI : 0;
  const x = homeX + aheadX * stepsIn;
  const z = homeZ + aheadZ * stepsIn;
  const lieX = homeX + aheadX * flies.away;
  const lieZ = homeZ + aheadZ * flies.away;
  drawDust(lieX, y, lieZ, into - landed);

  // Afterwards they walk to where the next fall begins.
  const next = start + turnOfFall(plan);
  const leaves = smooth((into - STANDS) / (FALL - STANDS - 0.3));
  const walks = leaves > 0 && leaves < 1;
  const goTo = (fromX, fromZ, who, from) => {
    const mine = next + who * Math.PI;
    const [toX, toZ] = at(mine, WIDE);
    const far = Math.hypot(toX - fromX, toZ - fromZ);
    // Round each other, not through.
    const aside = Math.sin(leaves * Math.PI) * 0.14;
    const way = Math.atan2(toX - fromX, toZ - fromZ);
    return {
      x: lerp(fromX, toX, leaves) + Math.cos(way) * aside,
      z: lerp(fromZ, toZ, leaves) - Math.sin(way) * aside,
      turn: turnBetween(from, mine + Math.PI, smooth(leaves * 1.6 - 0.4)),
      walked: far * leaves,
    };
  };

  const looks = { look: workerLook(thrower), still: true, eases: true };
  if (into < THROWN) {
    drawAtWork(x, z, facing + spun, plan.throws, thrower, share, looks);
  } else if (into < LIES) {
    drawAtWork(x, z, facing + spun, "waveBoth", thrower, beat, looks);
  } else if (into < STANDS) {
    const turned = hip ? 0 : smooth((into - LIES) / 0.5);
    const helps = (into - LIES) / (STANDS - LIES);
    drawAtWork(
      x,
      z,
      facing + spun * (1 - turned),
      hip ? "clap" : "helpUp",
      thrower,
      hip ? beat : helps,
      looks,
    );
  } else {
    const goes = goTo(x, z, winner, facing + spun);
    if (walks) {
      drawWalking(goes.x, goes.z, goes.turn, goes.walked, thrower, { look: looks.look });
    } else {
      drawAtWork(goes.x, goes.z, goes.turn, "circle", thrower, winner * 0.31, looks);
    }
  }

  const his = { look: workerLook(thrown), still: true, eases: true };
  const backwards = facing + Math.PI;
  if (into < LIES) {
    const inTheAir = share > 0.2 && into < landed;
    const job = into >= landed ? "lying" : inTheAir ? "tossed" : "wrestle";
    drawAtWork(lieX, lieZ, backwards, job, thrown, inTheAir ? share * 3 : beat, {
      ...his,
      falling: share > 0 ? { tilt: flies.tilt, hips: y - 0.03 + flies.hips } : undefined,
    });
  } else if (into < SITS_UP) {
    const up = smooth((into - LIES) / (SITS_UP - LIES));
    drawAtWork(lieX, lieZ, backwards, "sit", thrown, beat, {
      ...his,
      falling: { tilt: -(1 - up) * (Math.PI / 2), hips: y - 0.03 + ON_THE_GROUND },
    });
  } else if (into < STANDS) {
    const up = smooth((into - SITS_UP) / 0.8);
    drawAtWork(lieX, lieZ, backwards, "watch", thrown, beat, {
      ...his,
      falling: { hips: y - 0.03 + lerp(ON_THE_GROUND, HIPS * 1.02, up) },
    });
  } else {
    const goes = goTo(lieX, lieZ, 1 - winner, backwards);
    if (walks) {
      drawWalking(goes.x, goes.z, goes.turn, goes.walked, thrown, { look: his.look });
    } else {
      drawAtWork(goes.x, goes.z, goes.turn, "circle", thrown, (1 - winner) * 0.31, his);
    }
  }
}

// ---- Those who look on ----

// Nobody stands in front, so that everybody can see it. The last two are the next to wrestle.
const CROWD = 7;
const spotOf = (place, i) => {
  const angle = Math.PI * (0.62 + (i / (CROWD - 1)) * 1.76) - Math.PI / 2;
  const x = place.x + Math.cos(angle) * 0.94;
  const z = place.z + Math.sin(angle) * 0.76;
  return { x, z, turn: Math.atan2(place.x - x, place.z - z) };
};
const NEXT = [0, CROWD - 1];
const QUIET = ["watch", "foldedArms", "clap", "talk", "foldedArms", "watch", "clap"];
const EXCITED = ["waveBoth", "clap", "waveBoth", "laugh", "waveBoth", "clap", "waveBoth"];

function onlooker(place, i, number, look, child, into, fall, time) {
  const { x, z, turn } = spotOf(place, i);
  const late = unevenness(number, fall + 2) * 0.7;
  const shouts = into > HOLDS + 0.6 + late && into < LIES + 1 + late;
  const urges = into > CIRCLES + late && into < HOLDS && i % 2 === 0;
  const mood = Math.floor(into / 6 + late * 3) + i + fall;
  const job = shouts ? EXCITED[(i + fall) % CROWD] : urges ? "waveBoth" : QUIET[mood % CROWD];
  drawAtWork(x, z, turn, job, number, time * 3 + i * 1.3, { child, look, eases: true });
}

export function animateWrestling(place, index, time, number) {
  putThing("wrestlingRing", place.x, standingHeight(place.x, place.z) - 0.025, place.z);
  const bout = Math.floor(time / BOUT);
  const into = time - bout * BOUT;
  const fall = Math.min(FALLS, Math.floor(into / FALL));
  const inFall = into - fall * FALL;
  const pair = (((bout % 2) + 2) % 2) * 2;
  const men = [number + pair, number + pair + 1];
  const others = [number + 2 - pair, number + 3 - pair];
  if (fall < FALLS) {
    fallNow(place, bout, fall, inFall, men, time);
    others.forEach((man, i) => onlooker(place, NEXT[i], man, workerLook(man), false, inFall, fall, time));
  } else {
    // These two have finished. They go and stand where the next two were.
    const starts = angleAtStart(bout, FALLS);
    const begins = angleAtStart(bout + 1, 0);
    men.forEach((man, i) => {
      const from = starts + i * Math.PI;
      const comes = spotOf(place, NEXT[i]);
      const marks = (theta) => [place.x + Math.sin(theta) * WIDE, place.z + Math.cos(theta) * WIDE];
      const [fromX, fromZ] = marks(from);
      const hugs = i ? -1 : 1;
      if (inFall < 1.6) {
        const near = smooth(inFall / 0.6) * smooth((1.6 - inFall) / 0.4);
        const x = lerp(fromX, place.x + Math.sin(from) * 0.13, near);
        const z = lerp(fromZ, place.z + Math.cos(from) * 0.13, near);
        drawAtWork(x, z, from + Math.PI, "embrace", man, time * 3, {
          look: workerLook(man),
          still: true,
          eases: true,
        });
      } else {
        crosses(man, [fromX, fromZ], [comes.x, comes.z], inFall - 1.6, hugs, comes.turn, time);
      }
      const to = marks(begins + i * Math.PI);
      crosses(others[i], [comes.x, comes.z], to, inFall - 2.2, -hugs, begins + i * Math.PI + Math.PI, time);
    });
  }
  for (let i = 1; i < CROWD - 1; i++) {
    const who = number + 4 + i;
    const child = i % 3 === 2;
    onlooker(place, i, who, child ? childLook(who) : townLook(who), child, inFall, fall, time);
  }
}

// Walks from one place to another, a little to one side, and turns round there.
const PACE = 0.42;
function crosses(man, [fromX, fromZ], [toX, toZ], since, side, turn, time) {
  const way = Math.atan2(toX - fromX, toZ - fromZ);
  const far = Math.hypot(toX - fromX, toZ - fromZ);
  const walked = clamp(since * PACE, 0, far);
  const share = walked / far;
  const aside = Math.sin(share * Math.PI) * 0.2 * side;
  const x = lerp(fromX, toX, share) + Math.cos(way) * aside;
  const z = lerp(fromZ, toZ, share) - Math.sin(way) * aside;
  if (share > 0 && share < 1) {
    drawWalking(x, z, turnBetween(way, turn, smooth(share * 4 - 3)), walked, man, { look: workerLook(man) });
  } else {
    const waits = share === 0;
    const facing = waits ? turnBetween(way + Math.PI, way, smooth(since * 2 + 1)) : turn;
    drawAtWork(x, z, facing % TAU, "watch", man, time * 3, {
      look: workerLook(man),
      still: true,
      eases: true,
    });
  }
}
