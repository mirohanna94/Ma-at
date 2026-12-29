// A cargo boat on the bottom, and the divers who go down for what she carried. They work from a raft tied up near her. One
// after the other they fill their chests, jump in head first, stay out of sight for a while, come up beside her with something
// in their hands, swim back and climb out.
import { putThing } from "../art/river-life-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { BANK_SPOTS } from "../map/river-life-spots.js";
import { state } from "../rules/state.js";
import { drawRing } from "./fish.js";
import { animateSinking, drawWreck, isSinking, newsIsComing } from "./boat-sinks.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawSwimmer, peopleShow, waterTop } from "./river-people.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { woodcuttersStandOn } from "./woodcutters.js";
import { berth } from "./river-traffic.js";

const FOUND = {
  gold: { name: "goldBar", size: 1.3 },
  copper: { name: "copperBar", size: 1.3 },
  stone: { name: "smallBlock", size: 0.7 },
};

// Along the river from the middle of their place at the bank.
const WRECK = -1.15;
const RAFT = 1.75;
const HALF = 2.4;
const EDGE = 1.08; // of the raft, where they jump from
const ENTERS = 0.42;
const COMES_UP = -0.02;
const CLIMBS_OUT = 0.86;
const DECK = 0.11;

// When each part of a dive begins, in seconds.
const [LEAPS, UNDER, UP, SWIMS, LIFTS, CLIMBS, RESTS, ROUND] = [2.2, 3.05, 8.6, 10.2, 12.6, 13.5, 14.5, 17];
const DIVERS = 2;
const SECOND = 4.5; // The second goes in while the first is out of sight, so that they're never in each other's way.
const FLOATING = -0.17; // the middle of somebody upright in the water, so that the head and shoulders are out
const share = (now, from, to) => clamp((now - from) / (to - from), 0, 1);
const gently = (amount) => amount * amount * (3 - 2 * amount);

const diving = () => state.later?.due.find((item) => item.name === "boat-divers");

function splash(x, z, since, size) {
  drawRing(x, z, since / 1.6, size, false);
  drawRing(x, z, (since - 0.25) / 1.6, size * 0.7, false);
  if (since > 0 && since < 0.7) {
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4;
      const out = since * (0.25 + (i % 3) * 0.12);
      const height = since * (1.1 + (i % 4) * 0.22) - since * since * 2.4;
      if (height > 0) {
        putThing(
          "waterDrop",
          x + Math.cos(angle) * out,
          waterTop() + height,
          z + Math.sin(angle) * out,
          angle,
          1 - since,
        );
      }
    }
  }
}

function diver(number, now, middle, away, time, found, pileAt) {
  const top = waterTop();
  const floats = top + (workAt(middle).season === 0 ? 0.1 : 0); // the flood's water is drawn a little higher
  const at = (along, aside = 0) => riverZ(middle + along) + away + aside;
  const aside = number ? 0.16 : -0.16;
  const person = 3710 + number;
  const toWreck = -Math.PI / 2;
  const toRaft = Math.PI / 2;
  const hold = (x, y, z) => putThing(found.name, x, y, z, 0.3, found.size);
  const stands = (along, turn, job, beat) =>
    drawAtWork(middle + along, at(along, aside), turn, job, person, beat, { y: top + DECK });

  splash(middle + ENTERS, at(ENTERS, aside), now - UNDER + 0.1, 0.62);
  splash(middle + COMES_UP, at(COMES_UP, aside), now - UP - 0.15, 0.5);
  if (now < LEAPS) {
    stands(EDGE, toWreck, "breathe", now * 4.2);
  } else if (now < UNDER) {
    // Up off the raft and over, until the hands meet the water.
    const flown = share(now, LEAPS, UNDER);
    const along = lerp(EDGE, ENTERS, flown);
    const y = lerp(top + DECK + 0.26, top - 0.3, flown * flown) + Math.sin(flown * Math.PI) * 0.2;
    drawSwimmer(
      middle + along,
      y,
      at(along, aside),
      toWreck,
      lerp(0.25, 2.75, gently(flown)),
      "dive",
      person,
      time,
    );
  } else if (now < UP) {
    // Out of sight. Bubbles show where, first on the way down to her and then beside her.
    const along = lerp(ENTERS, COMES_UP - 0.25, share(now, UNDER, UNDER + 2));
    drawRing(middle + along, at(along, aside), now * 0.9, 0.12);
    drawRing(middle + along + 0.09, at(along, aside + 0.07), now * 0.9 + 0.45, 0.08);
  } else if (now < SWIMS) {
    const risen = gently(share(now, UP, UP + 0.5));
    const y = floats + lerp(-0.75, FLOATING, risen) + Math.sin(time * 2.4) * 0.012;
    const x = middle + COMES_UP;
    drawSwimmer(x, y, at(COMES_UP, aside), toRaft, 0.08, "holdUp", person, time * 5);
    hold(x + 0.05, y + 0.29, at(COMES_UP, aside));
  } else if (now < LIFTS) {
    const along = lerp(COMES_UP, CLIMBS_OUT - 0.18, gently(share(now, SWIMS, LIFTS)));
    const tipped = Math.min(1, share(now, SWIMS, SWIMS + 0.5), 1 - share(now, LIFTS - 0.4, LIFTS));
    const y = floats + lerp(FLOATING, -0.035, tipped);
    drawSwimmer(
      middle + along,
      y,
      at(along, aside),
      toRaft,
      lerp(0.08, 1.5, tipped),
      "swim",
      person,
      time * 5,
    );
    // Tied to the back, so that both arms are free.
    hold(middle + along - 0.02, y + lerp(0.16, 0.055, tipped), at(along, aside));
  } else if (now < CLIMBS) {
    const along = CLIMBS_OUT - 0.02;
    const y = floats + FLOATING + Math.sin(time * 2.4) * 0.012;
    const given = gently(share(now, LIFTS, CLIMBS));
    drawSwimmer(middle + along, y, at(along, aside), toRaft, 0.1, "holdUp", person, time * 5);
    const [pileX, pileY, pileZ] = pileAt;
    hold(
      lerp(middle + along + 0.05, pileX, given),
      lerp(y + 0.29, pileY, given) + Math.sin(given * Math.PI) * 0.1,
      lerp(at(along, aside), pileZ, given),
    );
  } else if (now < RESTS) {
    const out = gently(share(now, CLIMBS, RESTS));
    const along = lerp(CLIMBS_OUT, EDGE + 0.12, out);
    const y = lerp(top + FLOATING, top + DECK + 0.29, Math.min(1, out * 1.25));
    drawSwimmer(
      middle + along,
      y,
      at(along, aside),
      toRaft,
      Math.sin(out * Math.PI) * 0.8,
      "holdUp",
      person,
      time * 2,
    );
  } else {
    stands(
      lerp(EDGE + 0.12, EDGE, share(now, ROUND - 0.6, ROUND)),
      now < ROUND - 0.8 ? toRaft : toWreck,
      "breathe",
      now * 4.2,
    );
  }
}

function raftAndDivers(middle, away, time, thing) {
  const found = FOUND[thing] ?? FOUND.copper;
  const top = waterTop();
  const raftX = middle + RAFT;
  const z = (along) => riverZ(middle + along) + away;
  putThing("reedRaft", raftX, top + 0.04, z(RAFT), Math.PI / 2, [1, 1, 1]);
  if (!peopleShow(raftX)) {
    return;
  }
  const { age } = workAt(raftX);
  const place = (index) => [
    raftX - 0.1 + (index % 3) * 0.17,
    top + DECK + Math.floor(index / 6) * 0.1,
    z(RAFT) - 0.13 + (Math.floor(index / 3) % 2) * 0.22,
  ];
  let brought = 0;
  const clock = age + 1.5;
  for (let number = 0; number < DIVERS; number++) {
    const since = clock + number * SECOND;
    const now = since % ROUND;
    // What came up before the clock was started doesn't count.
    brought += Math.max(0, Math.floor(since / ROUND) + (now >= CLIMBS ? 1 : 0));
  }
  const lying = Math.min(9, brought);
  for (let i = 0; i < lying; i++) {
    putThing(found.name, ...place(i), 0.3, found.size);
  }
  for (let number = 0; number < DIVERS; number++) {
    const now = (clock + number * SECOND) % ROUND;
    diver(number, now, middle, away, time, found, place(Math.min(8, lying)));
  }
  // An old hand stays on the raft and watches the water.
  drawAtWork(raftX + 0.52, z(RAFT + 0.52), -Math.PI / 2, "watch", 3714, time, { y: top + DECK });
}

// At the far bank if there's room, where the near one doesn't hide them, and where nobody works at the water's edge.
function placeForWreck(load, x, d) {
  for (const side of [-1, 1]) {
    const free = (at) =>
      !bankWorkStandsOn(at, side) &&
      !woodcuttersStandOn(at, riverZ(at) + side * 1.6) &&
      !BANK_SPOTS.some((spot) => spot.side === side && Math.abs(spot.x - at) < 0.7);
    // The wreck itself needs the bank to be empty. Their raft can lie in front of anything.
    const fits = (at) => [-1.8, -1, -0.2].every((along) => free(at + along));
    const middle = berth(`wreck ${load} ${side}`, {
      x,
      side,
      half: HALF,
      wide: 0.46,
      d,
      far: side < 0 ? 12 : 16,
      fits,
    });
    if (middle !== null) {
      return { middle, side };
    }
  }
  return null;
}

// Where a boat that sinks will lie, or null if there's no room at the bank for her.
export function wreckPlace({ x, load }) {
  const d = riverHalfWidth(x) - 0.38; // a little way out, so that whoever works at the bank isn't in the way
  const place = placeForWreck(load, x, d);
  if (!place) {
    return null;
  }
  const { middle, side } = place;
  const wreckX = middle + WRECK;
  return { middle, side, away: side * d, x: wreckX, z: riverZ(wreckX) + side * d };
}

// She settles a little more each season. While the news of her is still on its way, she isn't here yet.
export function animateWreck(lost, seconds, time) {
  const place = wreckPlace(lost);
  if (!place || newsIsComing(lost.load)) {
    return;
  }
  const { load, turn, way = 1 } = lost;
  if (isSinking(load)) {
    animateSinking({ load, way, ...place }, seconds, time);
    return;
  }
  drawWreck({ ...place, way, deeper: (state.turn - turn) * 0.06 }, time);
  const divers = state.turn === turn && diving();
  if (divers) {
    raftAndDivers(place.middle, place.away, time, divers.facts?.thing);
  }
}
