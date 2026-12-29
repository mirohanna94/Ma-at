// Two reed boats meet on the flooded fields, and the men in front fight with long poles, as in the tombs of the Old
// Kingdom. One swings and the other ducks, one thrusts and the other sways aside, by turns. Then somebody goes into the
// water, his friend pulls him out, everybody laughs, and they go back to work until the next month.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { BANK_SPOTS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { reachOfView, view } from "../movement/camera.js";
import { workerLook } from "../movement/looks.js";
import { workAt } from "../movement/river-clock.js";
import { drawAtWork, waterTop } from "../movement/river-people.js";
import { state } from "../rules/state.js";
import { treesBefore, treesNear } from "./places.js";
import { drawSplash } from "./splash.js";

// Clear of the dock, and of the fishermen, who drift up and down beside their own place on the bank.
const PLACES = [-3.3, 3.9, -4.4, 5, -5.5, 6.1, -2.8];
const ROOM = 2.7;
const FROM_A_CITY = 2.6;
const known = new Map();
export function boatFightAt(index) {
  const { x, z } = cityModels[index];
  const key = x + "." + state.turn;
  if (known.get(index)?.key === key) {
    return known.get(index).place;
  }
  const side = z > riverZ(x) ? 1 : -1;
  const places = PLACES.map((along) => x + along)
    .filter(
      (middle) =>
        !BANK_SPOTS.some((spot) => spot.side === side && Math.abs(spot.x + 0.9 - middle) < ROOM) &&
        !cityModels.some(
          (city) => (city.z > riverZ(city.x) ? 1 : -1) === side && Math.abs(city.x - middle) < FROM_A_CITY,
        ),
    )
    .map((middle) => {
      const place = { x: middle, z: riverZ(middle) + side * (fieldEdge(middle) - 0.75), side };
      const hidden = treesBefore({ ...place, halfWide: 1.4, halfDeep: 0.3 }, treesNear(place.x, place.z));
      return { ...place, hidden };
    })
    .sort((one, other) => one.hidden - other.hidden);
  known.set(index, { key, place: places[0] ?? null });
  return places[0] ?? null;
}

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

// ---- The moves ----

const ATTACKS = [
  { attack: "poke", answer: "sway" },
  { attack: "swing", answer: "duck" },
  { attack: "poke", answer: "parry" },
  { attack: "swingLow", answer: "hopOver" },
];
// How it ends. `falls` says who goes in: the one who is attacked, the attacker himself, or both.
const ENDINGS = [
  { attack: "poke", falls: "other", rescue: "hand" },
  { attack: "swing", falls: "other", rescue: "pole" },
  { attack: "swingTooFar", answer: "duck", falls: "self", rescue: "hand" },
  { attack: "poke", answer: "poke", falls: "both", rescue: "pole" },
];
const MOVES = 7;
const MOVE = 2.3; // seconds
const REST = 0.5;
const LANDS = 0.46; // when in a move the pole gets there

// Everything that happens in one fight, by the number of the fight. The two take turns, so that nobody sees it repeat.
export function fightPlan(number) {
  const first = unevenness(number, 1) < 0.5 ? 0 : 1;
  const moves = [];
  let last = -1;
  for (let i = 0; i < MOVES; i++) {
    let which = Math.floor(unevenness(number + 0.3, i + 2) * ATTACKS.length);
    which = which === last ? (which + 1) % ATTACKS.length : which;
    last = which;
    moves.push({ ...ATTACKS[which], by: (first + i) % 2 });
  }
  const ending = ENDINGS[((number % ENDINGS.length) + ENDINGS.length) % ENDINGS.length];
  const by = (first + MOVES) % 2;
  const falls = { other: [1 - by], self: [by], both: [0, 1] }[ending.falls];
  return { moves, ending: { ...ending, by }, falls };
}

// ---- When ----

const PICKS_UP = 2.4;
const COMES = 6;
const DUEL = PICKS_UP + COMES;
const LAST = DUEL + MOVES * (MOVE + REST);
const HIT = LAST + MOVE * LANDS; // when the last blow lands, or misses
const STEPS_OVER = HIT + 1.9;
const REACHES = HIT + 2.9;
const CLIMBS = HIT + 5.2;
const ABOARD = CLIMBS + 2;
const GOES_BACK = ABOARD + 3.4;
const APART = GOES_BACK + 7;

const fights = new Map();

// The fight begins when somebody looks, so that nobody comes too late for it. There's one every month.
function clockOf(index, x, time) {
  const { season, month } = workAt(x);
  const key = [season, month].join();
  let fight = fights.get(index);
  if (fight?.key !== key) {
    fight = { key, seconds: 0, was: time, number: (fight?.number ?? index * 3 + month) + 1 };
    fights.set(index, fight);
  }
  const passed = clamp(time - fight.was, 0, 0.25);
  fight.was = time;
  const seen = view.d < 32 && Math.abs(x - view.x) < Math.max(3, reachOfView() * 0.9);
  if (fight.seconds > 0 || seen) {
    fight.seconds += passed;
  }
  return fight;
}

// For test copies: begins another fight at once.
export function fightAgain(index, { seconds = 0.01, number } = {}) {
  const fight = fights.get(index);
  if (fight) {
    Object.assign(fight, { seconds, number: number ?? fight.number + 1 });
  }
}

// ---- Drawing ----

const NEAR = 0.8; // boats, from the middle to each of them while they fight
const AT_WORK = 1.12;
const FRONT = 0.2; // where the fighter stands, from the middle of his boat
const BACK = 0.26;

// A pole that somebody has let go of falls over and lies in the boat. `flat` goes from 0 to 1.
function drawPole(boat, flat, lies) {
  if (flat <= 0) {
    return;
  }
  const fallen = smooth(flat);
  const height = lerp(0.42, 0.05, fallen);
  const lean = (1 - fallen) * (lies > 0 ? 0.9 : 1.3) * -boat.end;
  putThing("restingPole", boat.x, boat.deck + height, boat.z + lies * 0.05, 0, 1, 0, lean);
}

function drawNet(x, z, beat, side) {
  const share = (((beat / 14) % 1) + 1) % 1;
  if (share > 0.12) {
    const reach = 0.3 + (1 - clamp((share - 0.3) / 0.7, 0, 1)) * 0.45;
    putThing("net", x, waterTop() + 0.01, z - side * reach, Math.PI / 2, 0.7);
  }
}

// Off the boat, under the water, up again, and back to the side of the boat. He falls towards whoever is looking.
function drawFallen(boat, number, look, since, time, rescue) {
  const { frontX, z, deck } = boat;
  const top = waterTop();
  const facing = -boat.end * (Math.PI / 2);
  if (since < 0.75) {
    const down = clamp(since / 0.75, 0, 1);
    drawAtWork(frontX, z + 0.08 + down * 0.16, facing, "topple", number, down, {
      look,
      still: true,
      eases: true,
      y: deck + Math.sin(down * Math.PI) * 0.06 - smooth((down - 0.35) / 0.65) * 0.4,
      falling: { roll: -boat.end * smooth(down * 1.05) * 1.75 },
    });
    return;
  }
  const floats = top - 0.56;
  const out = rescue === "pole" ? 0.72 : 0.5;
  if (since < CLIMBS - HIT) {
    if (since < 1.25) {
      return; // under the water
    }
    const up = smooth((since - 1.25) / 0.45);
    const comes = smooth((since - (REACHES - HIT)) / (CLIMBS - REACHES));
    const at = lerp(out, 0.33, comes);
    drawAtWork(
      frontX,
      z + at,
      Math.PI,
      since > REACHES - HIT + 1.6 ? "climbAboard" : "treadWater",
      number,
      since > REACHES - HIT + 1.6 ? 0 : time * 3,
      {
        look,
        still: true,
        eases: since > 1.4,
        y: floats - (1 - up) * 0.4 + Math.sin(time * 2.2) * 0.015,
      },
    );
    return;
  }
  const climbs = (since - CLIMBS + HIT) / (ABOARD - CLIMBS);
  if (climbs < 1) {
    const rises = smooth((climbs - 0.05) / 0.55);
    const over = smooth((climbs - 0.3) / 0.4);
    drawAtWork(frontX, z + lerp(0.33, 0.02, over), Math.PI, "climbAboard", number, climbs, {
      look,
      still: true,
      eases: true,
      y: lerp(floats, deck, rises),
    });
    return;
  }
  const after = since - ABOARD + HIT;
  const turns = smooth(after / 0.7);
  drawAtWork(
    frontX,
    z,
    lerp(boat.end > 0 ? Math.PI * 1.5 : Math.PI * 0.5, Math.PI, 1 - turns),
    after < 1.5 ? "wipeBrow" : "laugh",
    number,
    time * 3,
    {
      look,
      still: true,
      eases: true,
      y: deck,
    },
  );
}

// The man at the back holds the boat still, and helps his friend.
function drawBoatman(boat, number, look, now, time, plan) {
  const { seconds } = now;
  const falls = plan.falls.includes(boat.which);
  const forward = -boat.end * (Math.PI / 2);
  const work = { look, still: true, eases: true, y: boat.deck };
  const since = seconds - HIT;
  const { rescue } = plan.ending;
  if (!falls || since < 1.6) {
    const laughs = since > 0.8 && seconds < GOES_BACK;
    const moving = seconds < DUEL || seconds > GOES_BACK;
    drawAtWork(
      boat.backX,
      boat.z,
      forward,
      laughs ? "laughOnPole" : "punt",
      number,
      time * (moving ? 3 : 1.2),
      work,
    );
    return;
  }
  const beside = boat.backX - boat.end * 0.14;
  const steps = smooth((seconds - STEPS_OVER) / 0.8);
  const returns = smooth((seconds - ABOARD - 0.9) / 0.8);
  const x = lerp(boat.backX, beside, steps * (1 - returns));
  const toHim = Math.atan2(boat.frontX - x, 0.34);
  drawPole(
    boat,
    rescue === "hand"
      ? Math.min(since - 1.6, 1) * (returns < 1 ? 1 : 0)
      : (seconds - CLIMBS + 0.5) * (returns < 1 ? 2 : 0),
    1,
  );
  const turned = steps * (1 - returns);
  const turn = lerp(forward, toHim, turned);
  if (returns > 0) {
    drawAtWork(x, boat.z, turn, returns < 1 ? "watch" : "laughOnPole", number, time * 3, work);
  } else if (seconds < REACHES) {
    drawAtWork(x, boat.z, turn, rescue === "pole" ? "holdOutPole" : "watch", number, 0, work);
  } else if (rescue === "pole" && seconds < CLIMBS - 0.5) {
    drawAtWork(x, boat.z, turn, "holdOutPole", number, (seconds - REACHES) / (CLIMBS - REACHES - 0.5), work);
  } else {
    drawAtWork(
      x,
      boat.z,
      turn,
      "haulAboard",
      number,
      clamp((seconds - CLIMBS) / (ABOARD - CLIMBS), 0, 1),
      work,
    );
  }
}

function drawFighter(boat, number, look, now, time, plan) {
  const { seconds } = now;
  const forward = -boat.end * (Math.PI / 2);
  const falls = plan.falls.includes(boat.which);
  const { frontX: x, z, deck } = boat;
  const own = time * 3 + number * 5;
  const work = { look, still: true, eases: true, y: deck };
  if (falls && seconds > HIT && seconds < GOES_BACK) {
    drawPole(boat, (seconds - HIT) / 0.5, -1);
    drawFallen(boat, number, look, seconds - HIT, time, plan.ending.rescue);
    return;
  }
  // Before the fight and after it, he throws his net on the side of the river.
  const toRiver = boat.side > 0 ? Math.PI : 0;
  if (seconds < PICKS_UP * 0.5 || seconds > GOES_BACK) {
    const puts = seconds > GOES_BACK && !falls ? (seconds - GOES_BACK) / 0.5 : 1;
    drawPole(boat, puts, -1);
    const settled = seconds < PICKS_UP * 0.5 || seconds > APART;
    drawAtWork(
      x,
      z,
      settled ? toRiver : lerp(forward, toRiver, smooth((seconds - APART + 1.5) / 1.5)),
      settled ? "cast" : "watch",
      number,
      own,
      work,
    );
    if (settled) {
      drawNet(x, z, own, boat.side);
    }
    return;
  }
  if (seconds < DUEL) {
    drawPole(boat, 1 - (seconds - PICKS_UP * 0.5) / 0.4, -1);
    const turn = lerp(toRiver, forward, smooth((seconds - PICKS_UP * 0.5) / 0.8));
    drawAtWork(x, z, turn, seconds < PICKS_UP ? "watch" : "onGuard", number, time * 3, work);
    return;
  }
  if (seconds > HIT + MOVE * (1 - LANDS)) {
    const cheers = seconds < HIT + 5.5;
    drawAtWork(x, z, forward, cheers ? "poleUp" : "laughOnPole", number, time * 3, work);
    return;
  }
  // The moves.
  const which = Math.floor((seconds - DUEL) / (MOVE + REST));
  const into = seconds - DUEL - which * (MOVE + REST);
  const step = which < MOVES ? plan.moves[which] : plan.ending;
  const attacks = step.by === boat.which;
  const share = clamp(into / MOVE, 0, 1);
  // Whoever is about to be hit doesn't see it coming.
  const job = attacks ? step.attack : (step.answer ?? "onGuard");
  if (share === 1) {
    drawAtWork(x, z, forward, "onGuard", number, time * 3, work);
    return;
  }
  const reaches = Math.sin(clamp((share - 0.3) / 0.45, 0, 1) * Math.PI);
  const lunge = attacks || step.answer === "poke" ? reaches * 0.07 : 0;
  const leans = { sway: 0.34, swingTooFar: 0 }[job] ?? 0;
  const hop = job === "hopOver" ? Math.sin(clamp((share - 0.36) / 0.2, 0, 1) * Math.PI) * 0.09 : 0;
  drawAtWork(x - boat.end * lunge, z, forward, job, number, job === "onGuard" ? time * 3 : share, {
    ...work,
    y: deck + hop,
    falling: leans
      ? { roll: boat.end * leans * Math.sin(clamp((share - 0.2) / 0.6, 0, 1) * Math.PI) }
      : undefined,
  });
}

export function animateBoatFight(index, time, number) {
  const place = boatFightAt(index);
  if (!place) {
    return;
  }
  const now = clockOf(index, place.x, time);
  const plan = fightPlan(now.number);
  const { seconds } = now;
  const comes =
    smooth((seconds - PICKS_UP) / COMES) * (1 - smooth((seconds - GOES_BACK) / (APART - GOES_BACK)));
  const since = seconds - HIT;
  const top = waterTop();
  for (const [which, end] of [-1, 1].entries()) {
    const falls = plan.falls.includes(which);
    const drift = Math.sin(time * 0.33 + which * 2) * 0.03;
    const x = place.x + end * (lerp(AT_WORK, NEAR, comes) + drift);
    const middle = riverZ(x) + place.side * (fieldEdge(x) - 0.75);
    // A boat rocks when somebody goes over the side, and when he climbs back in.
    const shaken = (from) =>
      falls && seconds > from ? Math.exp((from - seconds) * 0.9) * Math.sin((seconds - from) * 6) : 0;
    const rock = Math.sin(time * 1.9 + which * 2) * 0.035;
    const tips = (shaken(HIT + 0.2) + shaken(CLIMBS + 0.4)) * 0.2;
    const z = middle + end * 0.04 * comes;
    putThing("canoe", x, top + 0.045, z, Math.PI / 2, 0.8, tips, rock);
    const boat = {
      which,
      end,
      side: place.side,
      x,
      z,
      deck: top + 0.09,
      frontX: x - end * FRONT,
      backX: x + end * BACK,
    };
    const fighter = number + which;
    const boatman = number + 2 + which;
    drawFighter(boat, fighter, workerLook(fighter), now, time, plan);
    drawBoatman(boat, boatman, workerLook(boatman), now, time, plan);
    if (falls) {
      drawSplash(boat.frontX, z + 0.38, since - 0.5);
      drawSplash(boat.frontX, z + 0.5, since - 1.3, 0.45);
      drawSplash(boat.frontX, z + 0.32, seconds - CLIMBS - 0.5, 0.35);
    }
  }
}
