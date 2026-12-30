// Animals that go for people on dry land. Hippos come out of the river into the young barley and throw a man into the air.
// Hyenas and lions creep up, knock somebody down and drag them away, unless the others come running with spears in time.
import { groundHeight } from "../../art/ground.js";
import { putThing } from "../../art/river-life-models.js";
import { putWild } from "../../art/wild-models.js";
import { clamp, lerp } from "../../lib/maths.js";
import { unevenness } from "../../map/land-spots.js";
import { putAnimal } from "../herd-steps.js";
import { drawAtWork, drawTumbling, drawWalking, standingHeight } from "../river-people.js";
import { follow, glide, stepping } from "../wild-steps.js";
import { between, bloodOnGround, during, dust, flung, smooth, toldAhead } from "./steps.js";
import { huntOnLand, onlookers } from "./hunt-on-land.js";
import { huntOnWater } from "./hunt-on-water.js";
import { BEASTS, walksOff } from "./river.js";

export const LAND_ROUND = 42;
const HIP = 0.33;
const LYING = 0.075; // how high the hips of somebody on the ground are

// `spot` is where the person stands who is attacked, and `out` the way the animals come from. `idle(i)` says where each animal
// is while it only waits. The times are those of river.js: nothing happens before the ninth second.
export function landScene(
  { spot, out },
  pack,
  idle,
  { now, round, here, met, time, number, hunt, since, walkers = {}, people: anybody = true },
) {
  const [outX, outZ] = out;
  const at = (along, away) => [spot[0] + along * -outZ + away * outX, spot[1] + along * outX + away * outZ];
  const facing = Math.atan2(outX, outZ); // a person who looks at them
  // Behind the people there may be a river, and then they come and go along it. `share` is how far off they are.
  const offstage = (along, away, share) =>
    pack.aside
      ? {
          spot: at(along + (along < 0 ? -1 : 1) * share * 2.6, away),
          leaves: Math.atan2(-outZ, outX) + (along < 0 ? Math.PI : 0),
        }
      : { spot: at(along, away - share * 2.6), leaves: facing + Math.PI };
  const room = pack.room ?? 1.5; // that they have to run
  const hippo = pack.kind === "hippo";
  const saved = !hippo && (round + number) % 2 === 1;
  const people = 9700 + ((((round * 5 + number * 17) % 40) + 40) % 40) * 8;
  const beat = time * 3;
  const show = smooth(clamp(here * 2, 0, 1));
  const HIT = 13;
  const lane = hippo ? ((round % 3) - 1) * 0.5 : 0;

  // ---- The animals ----
  const back = pack.waits; // how far off they stay
  const first = hippo
    ? [
        [9, lane, back],
        [11.4, lane, back * 0.55],
        [12.2, lane, back * 0.5],
        [HIT, lane, 0.32],
        [HIT + 0.7, lane, -0.7],
        [HIT + 2.6, lane + 0.7, -0.9],
        [HIT + 4, lane + 0.9, 0.1],
        [HIT + 13, lane + 0.7, 0.5],
        [HIT + 19, lane + 0.3, back],
      ]
    : saved
      ? [
          [9, -0.4, back],
          [11.6, 0.2, back * 0.62],
          [12.3, 0.2, back * 0.58],
          [HIT, 0, 0.42],
          [HIT + 5, 0.05, 0.42],
          [HIT + 5.4, 0.1, 0.9],
          [HIT + 8, 0.6, back],
        ]
      : [
          [9, -0.4, back],
          [11.6, 0.2, back * 0.62],
          [12.3, 0.2, back * 0.58],
          [HIT, 0, 0.42],
          [HIT + 5, 0.05, 0.45],
          [HIT + 13, 0.4, back + 0.7],
          [HIT + 24, 0.4, back + 0.7],
        ];
  const second = hippo
    ? [
        [9, lane + 1.2, back],
        [14, lane + 1.4, back * 0.5],
        [18, lane + 1.5, 0.3],
        [27, lane + 1.4, 0.1],
        [33, lane + 1, back],
      ]
    : [
        [9, 1.2, back],
        [12.4, 1, back * 0.6],
        [HIT + 0.4, 0.5, 0.35],
        [HIT + (saved ? 4 : 5), 0.45, 0.2],
        [HIT + (saved ? 6 : 13), 0.9, saved ? back : back + 0.8],
        [HIT + 24, 0.9, back + 0.8],
      ];
  const lasts = first.at(-1)[0];
  const script = now > 9 ? during(now, 9, 10.4, lasts, lasts + 3.5) : 0;
  const beside = pack.narrow ? 0.6 : 1;
  let mouth = null; // where the first one's mouth is
  pack.sizes.forEach((usual, i) => {
    const size = usual * show;
    const waiting = idle(i);
    if (hunt) {
      return;
    }
    if (i > 1 || !script) {
      walk(i, { ...waiting, size });
      return;
    }
    const plan = i ? second.map(([when, along, away]) => [when, along * beside, away]) : first;
    const { here: goes, way, moving } = toldAhead(now, plan);
    const [placeX, placeZ] = at(...goes);
    const [aheadX, aheadZ] = [way[0] * -outZ + way[1] * outX, way[0] * outX + way[1] * outZ];
    // It pulls backwards, so then it looks at what it pulls.
    const drags = !hippo && !saved && now > HIT + 0.4;
    const holds = !hippo && now > HIT - 0.2 && now < HIT + 5.1;
    const ahead = drags || holds || moving < 0.05 ? Math.atan2(outZ, -outX) : -Math.atan2(aheadZ, aheadX);
    const [x, z] = [lerp(waiting.x, placeX, script), lerp(waiting.z, placeZ, script)];
    const turn =
      waiting.turn + Math.atan2(Math.sin(ahead - waiting.turn), Math.cos(ahead - waiting.turn)) * script;
    const creeps = hippo ? 0 : during(now, 9.6, 10.6, 12.2, 12.5);
    const leaps = hippo || i ? 0 : Math.sin(clamp((now - HIT + 0.55) / 0.55, 0, 1) * Math.PI);
    const bites = holds || (drags && now < HIT + 13) ? 1 : 0;
    const eats = drags && now > HIT + 13 ? 1 : 0;
    const grazes = hippo ? during(now, HIT + 4.6, HIT + 5.6, HIT + 12, HIT + 13) : 0;
    const roars = hippo ? during(now, 11, 11.6, HIT + 0.4, HIT + 1.6) : during(now, 12, 12.6, HIT, HIT + 0.2);
    const far = goes[0] * 0.6 + goes[1];
    const reach = size * (hippo ? 0.46 : 0.24);
    if (!i) {
      mouth = [x + Math.cos(turn) * reach, z - Math.sin(turn) * reach, turn];
    }
    // In the strike itself every step is planned. Before and after it, they walk there by themselves.
    const planned = script === 1 && now > HIT - (hippo ? 1 : 0.7) && now < (saved ? HIT + 5 : lasts - 6);
    walk(i, {
      planned,
      x,
      z,
      turn: turn + bites * Math.sin(time * 7) * 0.13,
      size,
      y: waiting.y,
      dips: waiting.dips ? 1 - script * between(now, 9, 10.6) * (1 - between(now, lasts - 2.5, lasts)) : 0,
      ...stepping(far, pack.stride, clamp(moving * 1.2, 0, 1)),
      up: leaps * 0.26,
      lie: creeps * 0.35,
      neck: -bites * 0.95 - eats * (1.05 + 0.15 * Math.sin(time * 4)) - grazes * 0.5 + creeps * -0.15,
      jaw: roars * 0.6 + bites * 0.14 + eats * Math.max(0, Math.sin(time * 5)) * 0.25,
      tilt: hippo ? 0.42 * during(now, HIT - 0.25, HIT + 0.05, HIT + 0.1, HIT + 0.5) : 0,
      swish: Math.sin(time * 4 + i) * 0.5,
    });
    if (hippo && moving > 0.6 && now > 12) {
      dust(x, z, (time * 2.2 + i) % 1, 0.8);
    }
  });

  function walk(i, { planned = false, ...pose }) {
    const name = `${number}.${pack.kind}${i}`;
    const was = walkers[i];
    const free = follow(was, pose, pack.stride);
    const share = smooth(glide(name + ".planned", planned ? 1 : 0, 2.4));
    const gap = Math.atan2(Math.sin(pose.turn - free.turn), Math.cos(pose.turn - free.turn));
    const x = lerp(free.x, pose.x, share);
    const z = lerp(free.z, pose.z, share);
    walkers[i] = { ...free, x, z, turn: free.turn + gap * share };
    const steps = stepping(free.walked, pack.stride, free.going);
    put(pack.kinds[i], {
      ...pose,
      x,
      z,
      turn: walkers[i].turn,
      legs: lerp(steps.legs, pose.legs ?? 0, share),
      lift: lerp(steps.lift, pose.lift ?? 0, share),
    });
  }

  function put(kind, { y, dips = 0, ...pose }) {
    if (dips > 0 && y !== undefined) {
      const { x, z, turn, size, up, ...rest } = pose;
      const land = groundHeight(x, z) + 0.01;
      putWild(kind, x, Math.max(lerp(land, y, dips), dips > 0.95 ? y : land), z, turn, size, rest);
    } else {
      putAnimal(kind, pose);
    }
  }

  // ---- The barley, which stays flat where they have been ----
  if (hippo) {
    for (let row = 0; row < 7; row++) {
      for (let i = 0; i < 4; i++) {
        const chance = unevenness(row * 3.1, i + spot[0]);
        const along = (row - 3) * 0.42 + chance * 0.15;
        const away = 0.75 - i * 0.42 + chance * 0.12;
        const lanes = Array.from({ length: Math.min(3, round + 1) }, (_, k) => [
          ((k % 3) - 1) * 0.5,
          k < round ? 1 : between(now, HIT - 0.35 + (0.75 - away) * 0.35, HIT + (0.75 - away) * 0.35),
        ]);
        const flat = Math.max(
          ...lanes.map(([middle, share]) => (Math.abs(along - middle) < 0.42 ? share : 0)),
        );
        const [x, z] = at(along, away);
        putThing(
          "wheatGreen",
          x,
          groundHeight(x, z) + 0.02,
          z,
          facing + chance,
          [0.7 * show, (0.48 + chance * 0.2) * show, 0.7 * show],
          flat * -1.45,
        );
      }
    }
  }

  if (hunt) {
    const scene = { since, time, number, walkers };
    const others = [-0.7, 0.75].map((along, i) => [
      lane + along * (pack.narrow ?? 1),
      -0.55 - i * 0.2,
      people + 6 + i,
    ]);
    const stand = { at, facing, job: pack.job, room: hippo ? 0.5 : room };
    onlookers([[lane, 0, people], ...others], stand, hunt, since, beat);
    if (hippo) {
      // On the water in front of them, seen from where the hippos lie.
      const wide = pack.waits + 0.75; // where it's deep enough for them to swim
      const water = (along, inland) => at(along * outZ * -1, wide - inland);
      const toBank = facing + Math.PI;
      huntOnWater(
        { at: water, shore: wide - pack.edge, toBank, idle, beast: BEASTS.hippo, kind: "hippo" },
        hunt,
        scene,
      );
    } else {
      huntOnLand({ at, facing, offstage, idle, pack }, hunt, scene);
    }
    return;
  }

  // ---- Whoever is caught ----
  const [homeX, homeZ] = at(lane, 0);
  const comes = round > 0 ? between(now, 0, 7) : 1;
  if (show < 0.3 || (!anybody && now < 9)) {
    return;
  }
  if (now < HIT) {
    if (comes < 1) {
      const { spot: from, leaves } = offstage(lane, 0, 1 - comes);
      walksOff(...from, leaves + Math.PI, 1 - comes, people, met > 0.5 ? undefined : pack.carries);
    } else {
      const sees = now > 12.3 && met < 0.5;
      drawAtWork(homeX, homeZ, facing + (sees ? 0 : 2.4), sees ? "cower" : pack.job, people, beat, {
        still: true,
      });
    }
  } else if (hippo) {
    thrown();
  } else {
    broughtDown();
  }

  function thrown() {
    const since = now - HIT;
    const land = at(lane - 0.35, -1.75);
    const up = clamp(since / 1.25, 0, 1);
    const [x, y, z] = flung(
      [homeX, standingHeight(homeX, homeZ) + HIP, homeZ],
      [land[0], groundHeight(...land) + LYING, land[1]],
      up,
      1.05,
    );
    dust(...land, since - 1.25, 1.3);
    dust(homeX, homeZ, since, 1.2);
    if (up < 1) {
      drawTumbling([x, y, z], { turn: facing, pitch: -up * 7.75, roll: up * 0.7 }, "flail", people, beat * 3);
      return;
    }
    carriedHome(land, since - 1.25, -1.47);
  }

  // Lies there until two others come for them.
  function carriedHome(land, since, pitch) {
    const lifted = between(since, 13, 14.5);
    const gone = clamp((since - 15) / 8, 0, 1);
    const away = [land[0] - outX * gone * 2.6, land[1] - outZ * gone * 2.6];
    const size = clamp((1 - gone) * 6, 0, 1);
    bloodOnGround(...land, during(since, 0.6, 6, 20, 27) * 0.42);
    if (gone < 1) {
      const y = groundHeight(...away) + LYING + lifted * 0.3;
      drawTumbling(
        [away[0], y, away[1]],
        { turn: facing + (1 - lifted) * 0.5, pitch, size },
        "limp",
        people,
        0,
      );
    }
    for (const end of [-1, 1]) {
      const [x, z] = [away[0] + outX * end * 0.42, away[1] + outZ * end * 0.42];
      const arrives = clamp((since - 8) / 3, 0, 1);
      if (arrives > 0 && arrives < 1) {
        const [fromX, fromZ] = [
          x - outX * (1 - arrives) * 2.4 - outZ * 0.4 * end * (1 - arrives),
          z - outZ * (1 - arrives) * 2.4,
        ];
        walksOff(fromX, fromZ, facing, 1 - arrives, people + 3 + end);
      } else if (arrives === 1 && since < 15) {
        const job = since < 12.4 ? "weep" : "bowedDown";
        drawAtWork(x, z, facing + (end > 0 ? Math.PI : 0), job, people + 3 + end, beat, { still: true });
      } else if (since >= 15 && gone < 1) {
        drawWalking(x, z, facing + Math.PI, gone * 2.6, people + 3 + end, { load: "inHands", size });
      }
    }
  }

  function broughtDown() {
    const since = now - HIT;
    const falls = between(since, 0, 0.35);
    const lies = [homeX - outX * 0.2 * falls, homeZ - outZ * 0.2 * falls];
    const ground = groundHeight(...lies);
    dust(...lies, since - 0.25, 1);
    if (saved && since > 6.5) {
      getsUp(since - 6.5, lies);
      bloodOnGround(...lies, during(since, 1.5, 5, 20, 26) * 0.26);
      return;
    }
    if (since < 5) {
      const y = lerp(standingHeight(homeX, homeZ) + HIP, ground + LYING, falls);
      const pose = { turn: facing, pitch: -1.47 * falls, roll: Math.sin(time * 7) * 0.12 * falls };
      drawTumbling([lies[0], y, lies[1]], pose, "fendOff", people, beat * 2.6);
      bloodOnGround(...lies, between(since, 1.5, 5) * (saved ? 0.26 : 0.4));
      return;
    }
    if (saved) {
      drawTumbling(
        [lies[0], ground + LYING, lies[1]],
        { turn: facing, pitch: -1.47 },
        "fendOff",
        people,
        beat,
      );
      bloodOnGround(...lies, 0.26);
      return;
    }
    bloodOnGround(...lies, during(since, 1.5, 5, 24, 29) * 0.4);
    if (mouth && since < 27) {
      // Pulled along behind it, feet last.
      const pulled = between(since, 5, 5.6);
      const [x, z] = [
        lerp(lies[0], mouth[0] - outX * 0.24, pulled),
        lerp(lies[1], mouth[1] - outZ * 0.24, pulled),
      ];
      const size = 1 - between(since, 22, 26.5);
      const pose = { turn: facing + Math.sin(time * 5) * 0.08, pitch: 1.47, roll: Math.PI, size };
      drawTumbling([x, groundHeight(x, z) + LYING, z], pose, since < 8 ? "flail" : "limp", people, beat);
    }
  }

  function getsUp(since, lies) {
    const rises = between(since, 0.5, 2);
    const leaves = clamp((since - 6) / 8, 0, 1);
    if (rises < 1) {
      const y = lerp(groundHeight(...lies) + LYING, standingHeight(...lies) + 0.08, rises);
      drawTumbling([lies[0], y, lies[1]], { turn: facing, pitch: -1.47 * (1 - rises) }, "sit", people, beat);
    } else if (since < 6) {
      drawAtWork(...lies, facing, "sit", people, beat, { still: true });
    } else if (leaves < 1) {
      const { spot: to, leaves: turn } = offstage(0, -0.2, leaves);
      walksOff(...to, turn, leaves, people);
    }
  }

  // ---- The others ----
  for (let i = 0; i < 2; i++) {
    const who = people + 6 + i;
    const along = lane + (i ? 0.75 : -0.7) * (pack.narrow ?? 1);
    const stand = -0.55 - i * 0.2;
    const arrives = round > 0 ? between(now, 1, 7) : 1;
    const helps = saved || met > 0.5;
    const runs = clamp((now - HIT - 0.2 - i * 0.25) / 1.3, 0, 1);
    if (arrives < 1) {
      const { spot: from, leaves } = offstage(along, stand, 1 - arrives);
      walksOff(...from, leaves + Math.PI, 1 - arrives, who);
    } else if (now < HIT + 0.2 + i * 0.25) {
      const looks = now > 12.4 || (met < 0.5 && Math.sin(time * 0.5 + i * 3) > 0.75);
      drawAtWork(
        ...at(along, stand),
        facing + (looks ? 0 : i ? 1.5 : -1.2),
        looks ? "peer" : pack.job,
        who,
        beat + i * 2,
        { still: true },
      );
    } else if (helps) {
      // They run for a spear, and come back with it.
      const plan = [
        [HIT + 0.2, along, stand],
        [HIT + 1.6, along * 1.4, -0.4 - room],
        [HIT + 2.6, along * 1.4, -0.4 - room],
        [HIT + 4.2, along * 0.75, -0.25],
        [HIT + 6.6, along * 0.8, 0.15],
        [HIT + 13, along * 0.8, 0.15],
        pack.aside ? [HIT + 20, along * 4, 0.1] : [HIT + 20, along, -3],
      ];
      const { here: goes, way, moving } = toldAhead(now, plan);
      const armed = now > HIT + 2.2;
      const leaves = now > HIT + 13 ? clamp((now - HIT - 13) / 7, 0, 1) : 0;
      if (leaves === 1) {
        continue;
      }
      if (moving > 0.3) {
        const heading = Math.atan2(way[1] * outX - way[0] * outZ, way[0] * outX + way[1] * outZ);
        const size = clamp((1 - leaves) * 6, 0, 1);
        const amount = leaves ? 1 : 1.5;
        drawWalking(...at(...goes), heading, goes[1], who, {
          load: armed ? "spear" : undefined,
          amount,
          size,
        });
      } else {
        const job = !armed ? "talk" : now < HIT + 7 ? "stab" : "guard";
        drawAtWork(...at(...goes), facing, job, who, time * 4 + i * 2, { still: true });
      }
    } else {
      const home = clamp((now - 34) / 6, 0, 1);
      const { spot: to, leaves } = offstage(along * (1 + runs * 0.6), stand - runs * room, home);
      const [x, z] = to;
      if (runs < 1) {
        drawWalking(x, z, facing + Math.PI, runs * 1.6, who, { amount: 1.5 });
      } else if (!home) {
        drawAtWork(
          x,
          z,
          facing,
          now < HIT + 9 ? (i ? "handsOnHead" : "cower") : i ? "handsOnHead" : "weep",
          who,
          beat,
          { still: true },
        );
      } else if (home < 1) {
        walksOff(x, z, leaves, home, who);
      }
    }
  }

  // ---- Soldiers ----
  if (met > 0.02) {
    for (let i = 0; i < 4; i++) {
      const { spot: stands, leaves } = offstage(i * 0.6 - 0.9 + lane, 0.55, 1 - smooth(met));
      const [x, z] = stands;
      if (met < 1) {
        walksOff(x, z, leaves + Math.PI, 1 - met, 9180 + i, "spear");
      } else {
        drawAtWork(
          x,
          z,
          facing,
          (i + Math.floor(time / 5)) % 2 ? "stab" : "guard",
          9180 + i,
          time * 2.4 + i * 1.3,
          { still: true },
        );
      }
    }
  }
}
