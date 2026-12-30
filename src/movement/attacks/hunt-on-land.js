// Hunters with spears and two dogs go after hyenas or lions. One of the animals charges, and either runs onto the spear, or
// brings somebody down. When the hunters win, the others run away into the desert.
import { groundHeight } from "../../art/ground.js";
import { putWild } from "../../art/wild-models.js";
import { putThing } from "../../art/river-life-models.js";
import { clamp, lerp } from "../../lib/maths.js";
import { putAnimal } from "../herd-steps.js";
import { drawAtWork, drawTumbling, drawWalking, standingHeight } from "../river-people.js";
import { follow, stepping } from "../wild-steps.js";
import { between, bloodOnGround, during, dust, smooth, told, toldAhead } from "./steps.js";

export const HUNT_ON_LAND = 23; // seconds
const CHARGE = 6; // when the first one leaps
const SECOND = 8.2; // and when the second one is hit
const HIP = 0.33;
const LYING = 0.075;
const LINE = [
  [0, 0.05],
  [0.8, -0.15],
  [-0.8, -0.2],
];

// `at(along, away)` is a place on the land: the people live towards the smaller `away`, and the animals come from the larger.
// `offstage(along, away, share)` is the way out for people.
export function huntOnLand({ at, facing, offstage, idle, pack }, hunt, { since, time, number, walkers }) {
  const { won, killed, dead } = hunt;
  const people = 11600 + ((number * 13) % 40) * 8;
  const beat = time * 3;
  const animalLooks = Math.PI / 2 + facing; // back at the people
  // Who is brought down, by which animal, and when.
  const falls = [1, 2]
    .slice(0, dead)
    .map((man, i) => ({ man, by: killed + i, when: CHARGE + 0.8 + i * 1.5 }));
  const LEAVES = Math.max(killed ? CHARGE + 0.7 : CHARGE + 1.6, dead ? falls.at(-1).when + 1.6 : 0);

  // ---- The animals ----
  const many = pack.sizes.length;
  // Whoever is furthest to one side stays there, so that they don't cross each other's way.
  const [[fromX, fromZ], [toX, toZ]] = [at(0, 0), at(1, 0)];
  const aside = (i) => (idle(i).x - fromX) * (toX - fromX) + (idle(i).z - fromZ) * (toZ - fromZ);
  walkers.order ??= pack.sizes.map((_, i) => i).sort((a, b) => aside(a) - aside(b));
  const waits = (i) => {
    const place = walkers.order.indexOf(i);
    return [(place - (many - 1) / 2) * 0.75, 2.1 + (place % 2) * 0.35];
  };
  pack.sizes.forEach((usual, i) => {
    const kind = pack.kinds[i];
    const home = waits(i);
    const attack = falls.find(({ by }) => by === i);
    const dies = i < killed ? [CHARGE, SECOND][i] : Infinity;
    let [along, away] = home;
    let looks = animalLooks;
    let [up, jaw, share] = [0, 0, 1];
    let planned = false;
    const roars = during(since, 3.2 + i * 0.3, 3.7 + i * 0.3, CHARGE - 0.9, CHARGE - 0.4);
    if (dies < 99) {
      const man = LINE[i ? 2 : 0];
      [along, away] = told(since, [
        [0, ...home],
        [dies - 1.5, ...home],
        [dies, man[0], man[1] + 0.62],
        [99, man[0], man[1] + 0.62],
      ]);
      planned = since > dies - 0.9;
      up = Math.sin(clamp((since - dies + 0.5) / 0.6, 0, 1) * Math.PI) * 0.3;
      jaw = during(since, dies - 1, dies - 0.6, dies, dies + 0.6) * 0.6;
    } else if (attack) {
      const man = LINE[attack.man];
      const stays = won ? 1.7 : 5;
      [along, away] = told(since, [
        [0, ...home],
        [attack.when - 1.4, ...home],
        [attack.when, man[0], man[1] + 0.42],
        [attack.when + stays, man[0], man[1] + 0.42],
        [attack.when + stays + 0.1, man[0], man[1] + 0.42],
      ]);
      planned = since > attack.when - 0.8 && since < attack.when + stays;
      up = Math.sin(clamp((since - attack.when + 0.5) / 0.55, 0, 1) * Math.PI) * 0.26;
      jaw =
        during(since, attack.when - 1, attack.when - 0.6, attack.when + stays, attack.when + stays + 0.5) *
        0.4;
    } else if (!killed && i === 0) {
      // It tries, meets the spears, and thinks better of it.
      [along, away] = told(since, [
        [0, ...home],
        [CHARGE - 1.3, ...home],
        [CHARGE, 0, 0.98],
        [CHARGE + 1.2, 0.1, 1.05],
        [CHARGE + 1.3, 0.1, 1.05],
      ]);
      jaw = during(since, CHARGE - 1, CHARGE - 0.6, CHARGE + 1, CHARGE + 1.6) * 0.6;
    }
    const free = dies > 99 && since > LEAVES + i * 0.15;
    let runs = 0;
    if (won && free) {
      runs = since - LEAVES - i * 0.15;
      const far = runs * runs * 0.35 + runs * 0.5;
      [along, away] = [along + (along < 0 ? -0.35 : 0.35) * far * 0.5, away + far];
      looks = facing - Math.PI / 2;
      share = 1 - between(far, 5.5, 8);
      planned = false;
    } else if (!won && since > 14 + i * 0.3) {
      const waiting = idle(i);
      const back = between(since, 14 + i * 0.3, 17);
      const [hereX, hereZ] = at(along, away);
      place(waiting.x * back + hereX * (1 - back), waiting.z * back + hereZ * (1 - back), waiting.turn);
      return;
    } else if (since < 2.6) {
      const waiting = idle(i);
      const comes = between(since, 0, 2.6);
      const [toX, toZ] = at(along, away);
      place(lerp(waiting.x, toX, comes), lerp(waiting.z, toZ, comes), looks);
      return;
    }
    place(...at(along, away), looks);

    function place(x, z, turn) {
      const was = walkers[i];
      let walker = follow(was, { x, z, turn }, pack.stride);
      if (planned && was) {
        // In the leap it is where it has to be.
        const [near, round] = [0.25, 0.3];
        walker = {
          ...walker,
          x: lerp(walker.x, x, near),
          z: lerp(walker.z, z, near),
          turn: walker.turn + Math.atan2(Math.sin(turn - walker.turn), Math.cos(turn - walker.turn)) * round,
        };
      }
      walkers[i] = walker;
      const size = usual * share;
      const down = between(since, dies, dies + 0.45);
      const drag = down ? carried(i) : 0;
      if (down) {
        const { spot } = offstage(along, away, Math.max(0, drag - 0.17));
        const [deadX, deadZ] = drag > 0.17 ? spot : at(along, away);
        const small = size * clamp((1 - drag) * 5, 0, 1);
        const y = groundHeight(deadX, deadZ) + 0.055 * small * down;
        putWild(kind, deadX, y, deadZ, walker.turn, small, {
          lean: 1.5 * down * (i ? -1 : 1),
          neck: -0.3 * down,
          jaw: 0.25 * down,
          legs: 0.3 + Math.sin(since * 14) * 0.25 * during(since, dies, dies + 0.2, dies + 1.2, dies + 2),
        });
        dust(...at(along, away), since - dies - 0.3, 1.4);
        bloodOnGround(...at(along, away), during(since, dies + 0.4, dies + 4, 19, 22) * 0.38);
        return;
      }
      putAnimal(kind, {
        x: walker.x,
        z: walker.z,
        turn: walker.turn + (attack && planned ? Math.sin(time * 8) * 0.12 : 0),
        size,
        up,
        ...stepping(walker.walked, pack.stride, walker.going),
        neck: attack && since > attack.when && planned ? -0.95 : 0,
        jaw: Math.max(jaw, roars * 0.7),
        swish: Math.sin(time * 4 + i) * 0.5,
      });
      if (runs > 0.3 && runs < 4) {
        dust(walker.x, walker.z, (time * 2.4 + i * 0.3) % 1, 0.7);
      }
    }
  });

  // How far a dead animal or a dead man has been carried off.
  function carried(i) {
    return clamp((since - 15 - i * 0.6) / 6.4, 0, 1);
  }

  // ---- The dogs ----
  for (const side of [-1, 1]) {
    const chases = won ? Math.max(0, since - LEAVES - 0.3) : 0;
    const back = between(since, won ? 13.5 : 10, won ? 20 : 15);
    const near = told(since, [
      [0.4, -2.6],
      [3.6, 0.75],
      [CHARGE - 0.8, 0.8],
      [CHARGE, 0.45],
      [CHARGE + 1, 0.9],
    ])[0];
    const goes = Math.min(3.2, chases * 1.3) * (1 - back);
    const away = near * (1 - back) + goes - back * 2.8;
    const [x, z] = at(side * (1.25 + goes * 0.15), away);
    const barks = during(since, 3, 3.6, 12, 13) * Math.max(0, Math.sin(time * 9 + side));
    const key = "dog" + side;
    const dog = (walkers[key] = follow(walkers[key], { x, z, turn: facing - Math.PI / 2 }, 0.16));
    const size = 1.15 * Math.min(clamp((since - 0.2) * 2, 0, 1), clamp((1 - back) * 6, 0, 1));
    putAnimal("dog", {
      x: dog.x,
      z: dog.z,
      turn: dog.turn,
      size,
      ...stepping(dog.walked, 0.16, dog.going),
      jaw: barks * 0.5,
      neck: barks * 0.25,
      swish: Math.sin(time * 9 + side) * 0.5,
    });
  }

  // ---- The hunters ----
  LINE.forEach(([along, away], i) => {
    const who = people + i;
    const fallen = falls.find(({ man }) => man === i);
    const comes = clamp(since / 3.4, 0, 1);
    if (comes < 1) {
      const { spot, leaves } = offstage(along, away, 1 - comes);
      drawWalking(...spot, leaves + Math.PI, comes * 2.6, who, {
        load: "spear",
        amount: 1.4,
        size: clamp(comes * 6, 0, 1),
      });
      return;
    }
    const [x, z] = at(along, away);
    if (fallen && since > fallen.when) {
      broughtDown(x, z, who, since - fallen.when, i);
      return;
    }
    if (!won && since > 10.5) {
      // Whoever is left runs for it.
      const gone = clamp((since - 10.5 - i * 0.2) / 2.8, 0, 1);
      const { spot, leaves } = offstage(along, away, gone);
      if (gone < 1) {
        drawWalking(...spot, leaves, gone * 2.6, who, { amount: 1.5, size: clamp((1 - gone) * 6, 0, 1) });
      }
      return;
    }
    // The third one throws his spear, if there's a second animal to hit.
    const throws = i === 2 && killed > 1;
    const flies = throws ? (since - SECOND + 0.4) / 0.4 : -1;
    if (flies > 0 && flies < 1) {
      const from = [x, standingHeight(x, z) + 0.45, z];
      const [toX, toZ] = at(along, away + 0.8);
      const to = [toX, groundHeight(toX, toZ) + 0.2, toZ];
      const here = from.map((value, k) => lerp(value, to[k], flies));
      const turn = -Math.atan2(to[2] - from[2], to[0] - from[0]);
      putThing("harpoon", ...here, turn, 1, 0, -0.35);
    }
    const carries = won ? carried(0) : 0;
    if (carries > 0) {
      const { spot, leaves } = offstage(along, away, carries);
      if (carries < 1) {
        const size = clamp((1 - carries) * 6, 0, 1);
        const hauls = i !== 1 && killed > (i ? 1 : 0);
        drawWalking(...spot, leaves, carries * 2.6, who, { load: hauls ? "haul" : "spear", size });
      }
      return;
    }
    const cheers = won && since > LEAVES + 1.6;
    const job = cheers
      ? dead && i === 0
        ? "headDown"
        : ["clap", "waveBoth", "laugh"][i % 3]
      : throws && since > SECOND - 0.4
        ? "peer"
        : throws && since > SECOND - 1.6
          ? "aim"
          : since > CHARGE - 1.2
            ? "stab"
            : "guard";
    const when =
      job === "aim" ? since - SECOND + 0.4 : job === "stab" ? (since - CHARGE) * 3.6 + Math.PI / 2 : beat;
    drawAtWork(x, z, facing, job, who, when, { still: true });
  });

  function broughtDown(x, z, who, ago, i) {
    const down = between(ago, 0, 0.35);
    const drag = won ? carried(0) : 0;
    const { spot, leaves } = offstage(LINE[i][0], LINE[i][1], drag);
    let size = clamp((1 - drag) * 6, 0, 1);
    let [hereX, hereZ] = drag ? spot : [x, z];
    if (won) {
      // Somebody comes for him.
      const comes = clamp((since - 12.4) / 2.6, 0, 1);
      if (comes > 0 && drag < 0.9) {
        const share = drag ? Math.min(1, drag + 0.13) : 1 - comes * 0.87;
        const helper = offstage(LINE[i][0], LINE[i][1], share).spot;
        const turn = comes < 1 ? leaves + Math.PI : leaves;
        const looks = { load: drag ? "haul" : undefined, size: clamp((1 - share) * 6, 0, 1) };
        drawWalking(...helper, turn, comes * 2.2 + drag * 2.6, people + 10 + i, looks);
      }
    } else {
      // Whatever has brought him down takes him along.
      const beast = walkers[falls.find(({ man }) => man === i).by];
      const goes = since > 14 && beast ? between(since, 14, 14.6) : 0;
      if (goes) {
        const jaws = [beast.x + Math.cos(beast.turn + 0.7) * 0.4, beast.z - Math.sin(beast.turn + 0.7) * 0.4];
        [hereX, hereZ] = [lerp(x, jaws[0], goes), lerp(z, jaws[1], goes)];
        size *= 1 - between(since, 16.2, 17.8);
      }
    }
    const y = lerp(standingHeight(x, z) + HIP, groundHeight(hereX, hereZ) + LYING, down);
    const pose = {
      turn: facing,
      pitch: -1.47 * down,
      roll: Math.sin(time * 7) * 0.12 * down * (ago < 3 ? 1 : 0),
      size: smooth(size),
    };
    drawTumbling([hereX, y, hereZ], pose, ago < 2.6 ? "fendOff" : "limp", who, beat * 2.6);
    dust(x, z, ago - 0.25, 1);
    bloodOnGround(x, z, during(ago, 0.8, 3.5, 12, 15) * 0.4);
  }
}

// People who had been working there run back a little, watch, and cheer or weep when it's over.
export function onlookers(spots, { at, facing, job, room }, hunt, since, beat) {
  const over = 14;
  spots.forEach(([along, away, who], i) => {
    const spot = [
      [0, along, away],
      [0.5 + i * 0.3, along, away],
      [2 + i * 0.3, along * 1.3 + (i - 1) * 0.5, away - room],
      [18, along * 1.3 + (i - 1) * 0.5, away - room],
      [21.5, along, away],
    ];
    const { here, way, moving } = toldAhead(since, spot);
    const [x, z] = at(...here);
    if (moving > 0.2) {
      const [nextX, nextZ] = at(here[0] + way[0], here[1] + way[1]);
      drawWalking(x, z, Math.atan2(nextX - x, nextZ - z), here[0] * 0.4 + here[1], who, {
        amount: 1 + moving * 0.4,
      });
      return;
    }
    const now =
      since < 0.5
        ? job
        : since < over
          ? "peer"
          : since > 21
            ? job
            : hunt.won
              ? ["waveBoth", "clap", "laugh"][i % 3]
              : i
                ? "handsOnHead"
                : "weep";
    drawAtWork(x, z, facing, now, who, beat + i * 2, { still: true });
  });
}
