// The bakery: sacks of grain come in on a donkey, the grain is ground to flour, and in the third month it's baked. A baker shapes
// the dough, slides it into the oven with a long shovel and takes the buns out again one by one. In the last month everybody comes for bread. Nothing
// appears that nobody made or carried there.
import { bunOnBoard, BUNS_ON_BOARD } from "../../art/job-models.js";
import { clamp, lerp } from "../../lib/maths.js";
import { workSpot } from "../../map/geography.js";
import { alternates, MORTAR_AWAY } from "../craft-poses.js";
import { carryOneByOne } from "../one-by-one.js";
import { workAt } from "../river-clock.js";
import { drawAtWork, drawWalking, landShows, peopleShow } from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

// The four ovens that always stand here (src/art/workplaces.js), with their mouths this way.
const OVENS = 4;
const mouthOf = ({ x, z }, oven) => [x - 1.15 + oven * 0.62, z + 1.1];
const BATCH = 22; // seconds for six buns
const SHAPES = 1.1; // seconds to make one bun of dough, and as long to slide it in
const BAKES_FROM = 9;
const OUT_FROM = 12.5;
const EACH_OUT = 1.35;
const BATCHES = 2; // in the month, for each oven
const EACH_EATS = 3;
const BOARD_OUT = 0.98; // from the mouth of the oven, with the baker in between

const sacksFor = (hands) => 3 + hands * 3;

function sackPlace(x, row, sack) {
  return [x - 1.9 + (sack % 6) * 0.17, row + Math.floor(sack / 6) * 0.17];
}

// The donkey stands at the edge of the road, with the sacks on its back and beside it.
function grainComes(x, z, row, hands, age, people) {
  const donkey = [x - 3.1, z - 2.2];
  put("donkey", donkey[0] - 0.3, donkey[1] - 0.25, { turn: 0.5 });
  carryOneByOne(age, {
    count: sacksFor(hands),
    people: hands + 2,
    number: JOB_NUMBERS + 260,
    thing: "sack",
    size: 1.2,
    from: (sack) => [donkey[0] + (sack % 4) * 0.17, donkey[1] + 0.2 + Math.floor(sack / 4) * 0.16],
    to: (sack) => sackPlace(x, row, sack),
    draws: people,
  });
}

// One sack after the other is emptied on to the stones, and the flour heaps up beside them.
function flourAndSacks(x, row, hands, ground, used) {
  const sacks = sacksFor(hands);
  for (let sack = 0; sack < sacks; sack++) {
    const full = 1 - clamp(ground * sacks - sack, 0, 1);
    const [atX, atZ] = sackPlace(x, row, sack);
    put("sack", atX, atZ, { size: [1.2, 0.12 + 1.08 * full, 1.2] }); // an empty one lies flat
  }
  for (let i = 0; i < hands; i++) {
    put("flourHeap", x - 0.5 + i * 0.75, row, { size: ground * (1 - used * 0.85) * 1.1 });
  }
}

// Two of them pound the grain in a tall mortar first, one pole going up as the other comes down.
function poundsGrain(x, z, time) {
  put("mortar", x, z);
  for (const side of [-1, 1]) {
    const beat = time * 2.6 + (side > 0 ? alternates : 0);
    drawAtWork(
      x - side * MORTAR_AWAY,
      z,
      (side * Math.PI) / 2,
      "poundGrain",
      JOB_NUMBERS + 295 + side,
      beat,
      {
        still: true,
      },
    );
  }
}

const boardPlace = (x, row, board) => [
  x + 1.75 - (board % 5) * 0.68,
  row - 0.05 - Math.floor(board / 5) * 0.44,
];

// One oven and its baker, with a board beside it. Six buns go in as dough and come out as bread, again and again.
function bakesAt(place, oven, now, people) {
  const [x, z] = mouthOf(place, oven);
  const batch = Math.min(BATCHES - 1, Math.floor(now / BATCH));
  const since = now - batch * BATCH;
  const board = [x + 0.02, z + BOARD_OUT];
  const inside = [x, z - 0.12];
  // A board for each batch lies ready, with the one in use on top.
  const top = 0.02 + (BATCHES - 1 - batch) * 0.096;
  for (let left = batch; left < BATCHES && now < BATCH * BATCHES; left++) {
    put("bunBoard", board[0], board[1], { size: 0.8, lift: 0.02 + (BATCHES - 1 - left) * 0.096 });
  }
  const onBoard = (bun) => {
    const [along, away] = bunOnBoard(bun);
    return [board[0] + along * 0.8, board[1] + away * 0.8];
  };
  let shovel = null;
  for (let bun = 0; bun < BUNS_ON_BOARD; bun++) {
    const [restX, restZ] = onBoard(bun);
    const made = clamp((since - bun * 0.7) / 0.7, 0, 1);
    const goesIn = clamp((since - 4.4 - bun * 0.75) / 0.75, 0, 1);
    const comesOut = clamp((since - OUT_FROM - bun * EACH_OUT) / EACH_OUT, 0, 1);
    const baked = comesOut > 0;
    const away = baked ? 1 - comesOut : goesIn;
    if (goesIn > 0 && goesIn < 1) {
      shovel = goesIn;
    }
    if (comesOut > 0 && comesOut < 1) {
      shovel = 1 - comesOut;
    }
    if (made > 0 && away < 1 && now < BATCH * BATCHES) {
      // Past the baker, who stands between the board and the oven.
      const round = Math.sin(away * Math.PI) * 0.17;
      put(baked ? "bun" : "dough", lerp(restX, inside[0], away) + round, lerp(restZ, inside[1], away), {
        size: 0.8 * made,
        lift: 0.1 + top + Math.sin(away * Math.PI) * 0.08,
      });
    }
  }
  if (shovel === null) {
    put("bakersShovel", x + 0.3, z + 0.3, { lift: 0.02 }); // it lies beside them
  } else {
    put("bakersShovel", x + Math.sin(shovel * Math.PI) * 0.17, lerp(z + 0.32, inside[1], shovel), {
      lift: 0.13,
    });
  }
  if (people) {
    const kneads = since < 4.4;
    if (now >= BATCH * BATCHES) {
      worker(x, z + 0.52, [x, z + 2], "sit", 280 + oven, now); // done for the day
    } else if (kneads || (since > BAKES_FROM && since < OUT_FROM)) {
      worker(x, z + 0.52, kneads ? board : [x, z], kneads ? "mould" : "wipeBrow", 280 + oven, now);
    } else {
      // Both hands on the shovel, a step nearer and a step back again.
      const step = z + 0.5 + (1 - (shovel ?? 0)) * 0.08;
      drawWalking(x, step, Math.PI, 0, JOB_NUMBERS + 280 + oven, { load: "push", amount: 0 });
    }
  }
}

// The buns of a finished batch are carried to the row where people come for them, a board at a time.
function boardsAreCarried(place, x, row, ovens, age, people) {
  const from = (board) => {
    const [atX, atZ] = mouthOf(place, board % ovens);
    return [atX + 0.02, atZ + BOARD_OUT, 0.02 + (BATCHES - 1 - Math.floor(board / ovens)) * 0.096];
  };
  carryOneByOne(age, {
    count: ovens * BATCHES,
    people: ovens,
    number: JOB_NUMBERS + 265,
    thing: "loaves",
    size: 0.8,
    from,
    to: (board) => boardPlace(x, row, board),
    begins: (board) => (Math.floor(board / ovens) + 1) * BATCH - 1.2,
    drawn: { from: false },
    draws: people,
  });
}

// They come up the road, take a few buns each, and go home with them.
function peopleComeForBread(x, z, row, boards, age, people) {
  const buns = boards * BUNS_ON_BOARD;
  const visitors = Math.ceil(buns / EACH_EATS);
  const spots = Array.from({ length: buns }, (_, bun) => {
    const [atX, atZ] = boardPlace(x, row, Math.floor(bun / BUNS_ON_BOARD));
    const [along, away] = bunOnBoard(bun);
    return [atX + along * 0.8, atZ + away * 0.8];
  });
  for (let board = 0; board < boards; board++) {
    const [atX, atZ] = boardPlace(x, row, board);
    put("bunBoard", atX, atZ, { size: 0.8 });
  }
  for (let one = 0; one < visitors; one++) {
    const mine = spots.slice(one * EACH_EATS, (one + 1) * EACH_EATS);
    const stand = [mine[0][0], mine[0][1] - 0.38];
    const road = [x + (one % 2 ? 4.4 : -3.6), z - 2.7 - (one % 3) * 0.15];
    const far = Math.hypot(road[0] - stand[0], road[1] - stand[1]);
    const walk = far / 0.5;
    const comes = one * 2.6;
    const takes = comes + walk;
    const goes = takes + mine.length * 0.8 + 0.4;
    const turn = Math.atan2(stand[0] - road[0], stand[1] - road[1]);
    const number = JOB_NUMBERS + 270 + one;
    const child = one % 5 === 4;
    mine.forEach((spot, bun) => {
      if (age < takes + (bun + 1) * 0.8) {
        put("bun", spot[0], spot[1], { size: 0.8, lift: 0.12 });
      }
    });
    if (!people || age < comes || age > goes + walk) {
      continue;
    }
    if (age >= takes && age < goes) {
      worker(stand[0], stand[1], mine[0], "mould", 270 + one, age, { child, still: true });
      continue;
    }
    const share = age < takes ? (age - comes) / walk : 1 - (age - goes) / walk;
    drawWalking(
      lerp(road[0], stand[0], share),
      lerp(road[1], stand[1], share),
      age < takes ? turn : turn + Math.PI,
      far * (age < takes ? share : 1 - share),
      number,
      { child, load: age < takes ? "basket" : "breadBasket" },
    );
  }
}

export function animateBakery(time) {
  const place = workSpot("ovens");
  const { x, z } = place;
  if (!landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("ovens", now);
  if (!hands) {
    return;
  }
  const row = z - 0.75;
  const ovens = Math.min(OVENS, hands + 1);
  const people = peopleShow(x, 4);
  if (now.month === 1) {
    grainComes(x, z, row, hands, now.age, people);
    return;
  }
  flourAndSacks(x, row, hands, inMonth(now, 2), inMonth(now, 3));
  if (now.month === 2) {
    if (people) {
      speaksFrom("ovens", x - 0.7, row + 0.45);
      poundsGrain(x - 1.3, row + 1, time);
      for (let i = 0; i < 2 + hands; i++) {
        worker(x - 0.7 + i * 0.5, row + 0.45, [x - 0.7 + i * 0.5, row], "grind", 260 + i, time);
      }
    }
    return;
  }
  if (now.month === 3) {
    for (let oven = 0; oven < ovens; oven++) {
      bakesAt(place, oven, now.age, people);
    }
    boardsAreCarried(place, x, row, ovens, now.age, people);
  } else {
    peopleComeForBread(x, z, row, ovens * BATCHES, now.age, people);
  }
  if (people) {
    // The baker, who watches over the bread.
    worker(x + 2.15, row + 0.4, [x + 1.2, row], "talk", 290, time);
    speaksFrom("ovens", x + 2.15, row + 0.4);
  }
}
