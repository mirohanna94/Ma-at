// Hunters in two reed boats go after hippos or crocodiles with harpoons, as painted in many tombs: the head of the harpoon
// stays in the animal, a rope runs from it to the boat, and whoever is at the other end is pulled along until it gets tired.
import { putThing } from "../../art/river-life-models.js";
import { putWild } from "../../art/wild-models.js";
import { clamp, lerp } from "../../lib/maths.js";
import { noteBoat } from "../boats-afloat.js";
import { drawRing } from "../fish.js";
import { drawAtWork, drawTumbling, drawWalking, waterTop } from "../river-people.js";
import { follow, stepping } from "../wild-steps.js";
import { between, bloodInWater, churn, during, flung, smooth, splash, told } from "./steps.js";

export const HUNT_ON_WATER = 24; // seconds
const FIRST = 5.6; // when the first harpoon lands
const SECOND = 7.6;
const RAMMED = 9; // when a boat is turned over, if somebody dies
const FAR = 7.5; // how far along the river they come from
const LANE = -0.92; // where the boats are, seen from the animals: towards the middle of the river
const BOAT = [1.35, 1.25, 1.3];
const SEEN = 5.8; // further off than this they get smaller, until they aren't there any more

// `at(along, out)` is a place on the water: `out` is 0 where the animals lie, and grows towards the bank, which is at `shore`.
// `idle(i)` says where each animal would be without the hunters. `since` is how long the hunt has gone on.
export function huntOnWater(
  { at, shore, toBank, idle, beast, kind },
  hunt,
  { since, time, number, walkers },
) {
  const { won, killed, dead } = hunt;
  const top = waterTop();
  const people = 11200 + ((number * 11) % 40) * 8;
  const beat = time * 3;
  const river = Math.sin(toBank) > 0 ? 1 : -1;
  const rams = dead > 0;
  const size = (along) => smooth(clamp((FAR - Math.abs(along)) / (FAR - SEEN), 0, 1));

  // ---- Where the animals are ----
  // The first two that are hit, if any. The one that turns the boat over is the next.
  const rammer = rams ? killed : -1;
  const HIT = [FIRST, SECOND];
  const PLACES = [
    [-0.95, -0.05],
    [0.45, 0.05],
  ];
  const goal = (i) => {
    const waits = idle(i);
    const [homeAlong, homeOut] = PLACES[i] ?? [1.75 + (i - 2) * 0.55, 0.1 + (i % 2) * 0.35];
    const spot = at(homeAlong, homeOut);
    if (i < killed) {
      const hit = HIT[i];
      const wild = during(since, hit, hit + 0.3, hit + 3, hit + 5);
      const along = homeAlong + Math.sin(since * 2.1 + i * 2) * 0.5 * wild + pulls(i);
      const out = homeOut + Math.cos(since * 2.7 + i) * 0.16 * wild - between(since, hit + 4, hit + 6) * 0.25;
      return { place: at(along, out), looks: i ? 0 : Math.PI, deep: 0.1 * wild * (1 + Math.sin(since * 3)) };
    }
    if (i === rammer) {
      const [along, out] = told(since, [
        [0, homeAlong, homeOut],
        [RAMMED - 1.6, homeAlong, homeOut],
        [RAMMED, 1.45, LANE + 0.18],
        [RAMMED + 1.2, 1.6, LANE + 0.35],
        [RAMMED + 3, 1.75, LANE + 0.25],
        [RAMMED + 6.5, 0.1, -0.6],
        [RAMMED + 8.5, homeAlong, homeOut],
      ]);
      const charges = during(since, RAMMED - 1.6, RAMMED - 1, RAMMED - 0.5, RAMMED);
      if (since < RAMMED + (won ? 3 : 8.5)) {
        return {
          place: at(along, out),
          looks: since < RAMMED + 3 ? river * 1.2 : Math.PI,
          deep: 0.16 * charges,
          near: 1,
        };
      }
    }
    // Everybody else leaves when the hunters win: down the river, and under.
    const leaves = won
      ? Math.max(0, since - (rams ? RAMMED + 1 : killed ? FIRST + 1.2 : SECOND + 0.8) - i * 0.25)
      : 0;
    if (leaves) {
      const far = leaves * leaves * 0.12 + leaves * 0.35;
      return {
        place: at(
          homeAlong + far,
          homeOut * (1 - Math.min(1, leaves / 3)) + LANE * 0.5 * Math.min(1, leaves / 3),
        ),
        looks: 0,
        deep: smooth(clamp((leaves - 2.5) / 3, 0, 1)) * 0.5,
        size: size(homeAlong + far),
      };
    }
    const comes = between(since, 0.6, 3);
    const back = won ? 0 : between(since, 18, 22.5);
    const share = comes * (1 - back);
    return {
      place: [lerp(waits.x, spot[0], share), lerp(waits.z, spot[1], share)],
      looks: null,
      turn: share > 0.5 ? undefined : waits.turn,
      deep: 0,
    };
  };
  // A dead one is towed away.
  const pulls = (i) => (won ? -Math.max(0, told(since, TOWS)[0]) * (i ? 0.97 : 1) : 0);
  const TOWS = [
    [13, 0],
    [15, 0.4],
    [23.5, 7.6],
  ];

  const goals = beast.sizes.map((_, i) => goal(i));
  // Nobody swims through anybody else.
  goals.forEach((mine, i) => {
    for (const other of goals.slice(0, i)) {
      const [x, z] = [mine.place[0] - other.place[0], mine.place[1] - other.place[1]];
      const far = Math.hypot(x, z) || 0.01;
      const push = Math.max(0, beast.room - far) / far;
      mine.place = [mine.place[0] + x * push, mine.place[1] + z * push * 0.4];
    }
    const here = walkers[i];
    goals.forEach((_, k) => {
      const other = walkers[k];
      if (k === i || !here || !other || mine.near) {
        return;
      }
      const [x, z] = [here.x - other.x, here.z - other.z];
      const far = Math.hypot(x, z) || 0.01;
      const push = (Math.max(0, beast.room * 0.85 - far) / far) * 1.5;
      mine.place = [mine.place[0] + x * push, mine.place[1] + z * push];
    });
  });
  const bodies = beast.sizes.map((usual, i) => {
    const { place, looks, turn, deep, size: share = 1 } = goals[i];
    const [x, z] = place;
    const towed = i < killed ? size(PLACES[i][0] + pulls(i)) : share;
    // Those who are only waiting look at the boats.
    const eyes = turn ?? (looks === null ? (i % 2 ? 0.4 : Math.PI - 0.4) * 1 : looks);
    const walker = (walkers[i] = follow(walkers[i], { x, z, turn: eyes }, 0.4));
    const gone = i < killed ? between(since, HIT[i] + 4, HIT[i] + 5.4) : 0;
    const roars = Math.max(
      during(since, 3 + i * 0.6, 3.5 + i * 0.6, FIRST + 1, FIRST + 1.6) * (1 - gone),
      i === rammer ? during(since, RAMMED - 1.2, RAMMED - 0.7, RAMMED + 0.6, RAMMED + 1.2) : 0,
    );
    const hurt = i < killed ? during(since, HIT[i], HIT[i] + 0.15, HIT[i] + 0.7, HIT[i] + 1.5) : 0;
    const full = usual * towed;
    const y = top - beast.floats * full - deep + Math.sin(time * 1.2 + i) * 0.006;
    // On its back it floats higher.
    const over = gone * Math.PI;
    putWild(kind, walker.x, y + gone * beast.floats * 2.3 * full, walker.z, walker.turn, full, {
      ...stepping(walker.walked, 0.4, 0.25 * walker.going),
      jaw: roars * 0.75 + gone * 0.25,
      tilt: hurt * 0.55 + roars * 0.08,
      lean: over,
      swish: Math.sin(time * 4 + i) * 0.4 * (1 - gone),
    });
    if (deep < 0.25 && towed > 0.3) {
      drawRing(walker.x, walker.z, (time * 0.6 + i * 0.37) % 1, 0.3 * usual * (0.5 + walker.going));
    }
    if (i < killed) {
      splash(walker.x, walker.z, since - HIT[i], 1.5);
      churn(walker.x, walker.z, time, during(since, HIT[i], HIT[i] + 0.4, HIT[i] + 3, HIT[i] + 4.6));
      bloodInWater(walker.x, walker.z, during(since, HIT[i] + 0.4, HIT[i] + 4, 16, 21) * 0.9);
    }
    return { x: walker.x, y: y + beast.floats * full * 0.8, z: walker.z, gone, towed };
  });

  // ---- The boats ----
  // The first comes from one side and the second from the other. The first is pulled about by whatever hangs on its rope.
  const tug = killed ? during(since, FIRST + 0.3, FIRST + 0.8, FIRST + 4, FIRST + 5.4) : 0;
  const boats = [
    {
      along:
        told(
          since,
          won
            ? [
                [0, -FAR],
                [4.4, -2.3],
                [FIRST, -2.1],
                [13, -2.2],
                [14.5, -2.5],
                [23.5, -9.4],
              ]
            : [
                [0, -FAR],
                [4.4, -2.3],
                [FIRST, -2.1],
                [RAMMED + 0.5, -1.9],
                [RAMMED + 8, -FAR],
              ],
        )[0] +
        tug * (0.45 + Math.sin(since * 2.1) * 0.35),
      ahead: 1,
      turns: won ? 13.2 : RAMMED + 0.6,
      hit: FIRST,
      target: killed > 0 ? bodies[0] : null,
      misses: at(-0.95, LANE + 0.45),
      sinks: false,
      men: [people, people + 1],
    },
    {
      along: told(
        since,
        rams
          ? [
              [0, FAR],
              [5.4, 1.9],
              [SECOND, 1.75],
              [RAMMED, 1.7],
              [RAMMED + 9, 1.9],
            ]
          : [
              [0, FAR],
              [5.4, 1.9],
              [SECOND, 1.75],
              [13, 1.9],
              [21, FAR],
            ],
      )[0],
      ahead: -1,
      turns: rams ? 99 : 13.6,
      hit: SECOND,
      target: killed > 1 ? bodies[1] : null,
      misses: at(0.7, LANE + 0.45),
      sinks: rams,
      men: [people + 2, people + 3],
    },
  ];
  for (const boat of boats) {
    drawBoat(boat);
  }
  // If the second boat is lost, the first one takes both home, one behind the other.
  if (rams && killed > 1 && since > 13 && bodies[1].towed > 0.3) {
    line([bodies[0].x, top + 0.03, bodies[0].z], [bodies[1].x, top + 0.03, bodies[1].z]);
  }

  function drawBoat({ along, ahead, turns, hit, target, misses, sinks, men }) {
    const show = size(along);
    const [x, z] = at(along, LANE);
    const [aheadX, aheadZ] = at(along + ahead * 0.1, LANE);
    // It turns round on the spot before it goes home.
    const turned = between(since, turns, turns + 1.6) * Math.PI;
    const heading = Math.atan2(aheadX - x, aheadZ - z) + turned;
    const over = sinks
      ? told(since, [
          [RAMMED - 0.1, 0],
          [RAMMED + 0.3, 0.8],
          [RAMMED + 0.6, 0.65],
          [RAMMED + 1.4, 3],
          [RAMMED + 2.4, 3.14],
        ])[0]
      : Math.sin(time * 5) * 0.1 * tug * (ahead > 0 ? 1 : 0);
    const up = sinks ? during(since, RAMMED, RAMMED + 0.25, RAMMED + 0.4, RAMMED + 1.2) * 0.2 : 0;
    const under = sinks ? between(since, 17, 22) : 0;
    const y = top + 0.012 + Math.sin(time * 1.4 + ahead) * 0.01 + up - under * 0.35 + (over > 1.5 ? 0.09 : 0);
    if (show > 0.03 && under < 1) {
      putThing(
        "canoe",
        x,
        y,
        z,
        heading,
        BOAT.map((side) => side * show),
        0,
        over,
      );
      noteBoat("canoe", x, z, heading, BOAT);
      drawRing(x, z, (time * 0.5 + ahead) % 1, 0.35 * show);
    }
    const deck = y + 0.06;
    const place = (forward) => [x + Math.sin(heading) * forward, z + Math.cos(heading) * forward];
    const [bowX, bowZ] = place(0.3);
    const thrown = since >= hit - 0.45;
    const aimsAt = target ?? { x: misses[0], z: misses[1], y: top };
    const looks = Math.atan2(aimsAt.x - bowX, aimsAt.z - bowZ);
    if (show > 0.3 && !(sinks && since > RAMMED + 0.1)) {
      const homeward = turned > 1.5;
      const job = !thrown
        ? "aim"
        : target && !homeward
          ? "holdRope"
          : homeward && won
            ? "waveBoth"
            : "shadeEyes";
      const small = { y: deck, still: true };
      drawAtWork(
        bowX,
        bowZ,
        homeward ? heading : looks,
        job,
        men[0],
        thrown ? beat : since - hit + 0.45,
        small,
      );
      drawAtWork(...place(-0.32), heading, "paddle", men[1], beat, small);
    }
    if (sinks && since > RAMMED + 0.1) {
      overboard(x, z, men);
    }

    // The harpoon in the air, and then the rope to what it has hit.
    const hand = [bowX + Math.sin(looks) * 0.08, deck + 0.34, bowZ + Math.cos(looks) * 0.08];
    const flies = (since - hit + 0.45) / 0.45;
    if (flies > 0 && flies < 1) {
      const to = [aimsAt.x, aimsAt.y + 0.05, aimsAt.z];
      const [here, soon] = [flung(hand, to, flies, 0.16), flung(hand, to, flies + 0.05, 0.16)];
      pointed("harpoon", here, soon);
      line(hand, here);
    }
    if (target && flies >= 1 && show > 0.3 && !(sinks && since > RAMMED)) {
      const { x: toX, y: toY, z: toZ, gone, towed } = target;
      if (towed > 0.3) {
        const from = turned > 1.5 ? [...place(-0.6)] : null;
        line(from ? [from[0], deck + 0.05, from[1]] : hand, [toX, Math.max(top + 0.02, toY + 0.03), toZ]);
        if (gone < 0.4) {
          const tip = [toX, toY, toZ];
          pointed("harpoon", tip, [toX + (toX - hand[0]) * 0.4, toY - 0.35, toZ + (toZ - hand[2]) * 0.4]);
        }
      }
    } else if (!target && flies >= 1) {
      splash(...misses, since - hit, 0.8);
    }
  }

  // The first of the two in it is always lost, and the other one gets to the bank unless both are.
  function overboard(x, z, men) {
    const ago = since - RAMMED - 0.1;
    const sides = [
      [1.15, LANE + 0.42],
      [2.35, LANE + 0.4],
    ];
    men.forEach((who, i) => {
      const lost = i < dead;
      const land = at(...sides[i]);
      const falls = clamp(ago / 0.9, 0, 1);
      if (falls < 1) {
        const from = [x + (i ? 0.3 : -0.3), top + 0.42, z];
        const pose = { turn: toBank, pitch: falls * (i ? -3 : 4.6), roll: falls };
        drawTumbling(flung(from, [land[0], top, land[1]], falls, 0.5), pose, "flail", who, beat * 3);
        return;
      }
      splash(...land, ago - 0.9, 1.1);
      if (lost) {
        const under = between(ago, 3.4 + i * 1.6, 5 + i * 1.6);
        if (under < 1) {
          churn(...land, time, 0.9 * (1 - under));
          const y = top - 0.13 - under * 0.6 + Math.sin(time * 5) * 0.03;
          const pose = { turn: toBank + Math.sin(time * 3), pitch: 0.25 };
          drawTumbling([land[0], y, land[1]], pose, "waveBoth", who, beat * 2.5);
        }
        bloodInWater(...land, during(ago, 2.6, 5, 10, 14) * 0.7);
        return;
      }
      const [along, out] = told(ago - 0.9, [
        [0, ...sides[i]],
        [6, sides[i][0] + 0.6, shore - 0.05],
        [7.2, sides[i][0] + 0.6, shore + 0.3],
        [12, sides[i][0] + 0.8, shore + 2.6],
      ]);
      const [placeX, placeZ] = at(along, out);
      if (ago < 6.9) {
        churn(placeX, placeZ, time, 0.4);
        const pose = { turn: toBank, pitch: 1.16 };
        drawTumbling([placeX, top + 0.01, placeZ], pose, "swim", who, beat * 1.7);
      } else if (ago < 12.9) {
        drawWalking(placeX, placeZ, toBank, out, who, { size: clamp((12.9 - ago) * 1.5, 0, 1) });
      }
    });
  }
}

// Something long that points from one place to another. It is drawn along x.
function pointed(name, from, to, size = 1) {
  const [x, y, z] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  putThing(name, ...from, -Math.atan2(z, x), size, 0, Math.atan2(y, Math.hypot(x, z)));
}
function line(from, to) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const middle = from.map((value, i) => (value + to[i]) / 2);
  pointed("rope", middle, to, [long, 1, 1]);
}
