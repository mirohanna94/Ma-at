// The people who come to the stone for the men who died in a war: widows in blue-grey linen, with their hair loose and dust
// on it, the children, and somebody's father. At first they are there all day. Years later one still comes with bread and beer.
import { drawScene, drawSmall } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import { unevenness } from "../map/land-spots.js";
import { memorialSpot } from "../map/memorial-spots.js";
import { isFresh, memorials, mournersAt } from "../rules/memorials.js";
import { manLook, widowLook } from "./looks.js";
import { speaksFrom } from "./jobs/job-tools.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawWalking, landShows, peopleShow, standingHeight } from "./river-people.js";
import { bankWorkKey } from "./bank-work.js";
import { blockedAround, doorsNear, visitNow, wayBetween } from "./town-ways.js";

const NUMBERS = 9600; // tells these people apart from everybody else
const FACING_THE_STONE = Math.PI;
const PACE = 0.2;
const SIZE = 0.52; // next to the stone, which is as big as the houses

// Beside and in front of the stone, what each of them does, and whether there's a child with them.
const PLACES = [
  { across: 0.02, away: 0.62, job: "dustOnHead" },
  { across: -0.42, away: 0.66, job: "bowedDown", child: 1 },
  { across: 0.46, away: 0.7, job: "wail" },
  { across: -0.2, away: 1.06, job: "wail" },
  { across: 0.3, away: 1.1, job: "headDown", man: true },
  { across: -0.62, away: 1.12, job: "weep", child: 1 },
  { across: 0.68, away: 1.16, job: "dustOnHead" },
];
const OWN_PACE = { dustOnHead: 2.2, bowedDown: 2, wail: 3, weep: 2.5, headDown: 2 };

let ways = {};
let waysFor = "";

const spotOf = ({ city, at }) => memorialSpot(city, at);

export const memorialStandsOn = (x, z) =>
  memorials().some((stone) => {
    const spot = spotOf(stone);
    return spot && Math.abs(spot.x - x) < 2.1 && Math.abs(spot.z + 0.5 - z) < 2.4;
  });

function wayTo(stone, spot, number) {
  const key = stone.city + (stone.at ?? "");
  if (!(key in ways)) {
    const blocked = blockedAround(spot);
    const door = doorsNear(spot).find(({ x, z, far }) => far > 1.8 && !blocked(x, z));
    const end = [spot.x + 0.95, spot.z + 0.75];
    ways[key] = door ? wayBetween([door.x, door.z], end, blocked) : null;
  }
  return ways[key];
}

// One more who comes from home with bread and beer, stays for a while, and goes back.
function visitor(way, number, time) {
  const now = visitNow(way, time, { pace: PACE, stay: 30, home: 14, facing: -FACING_THE_STONE * 0.75 });
  const look = { look: widowLook(number) };
  if (now.doing === "going" || now.doing === "leaving") {
    const load = now.doing === "going" ? "breadBasket" : undefined;
    drawWalking(now.x, now.z, now.turn, now.walked, number, { ...look, load, group: number });
  } else if (now.doing === "there") {
    drawAtWork(now.x, now.z, now.turn, "prayWithGift", number, now.share * Math.PI * 2, {
      ...look,
      still: true,
    });
  } else {
    drawAtWork(now.x, now.z, now.turn, "headDown", number, time * 2, look);
  }
}

// Dust runs through her fingers while her hands are over her head.
function dust(x, z, turn, beat, size) {
  const share = (((beat / 22) % 1) + 1) % 1;
  if (share < 0.42 || share > 0.66) {
    return;
  }
  for (let i = 0; i < 5; i++) {
    const fall = ((share - 0.42) * 14 + i / 5) % 1;
    const side = (unevenness(i, 3) - 0.5) * 0.12;
    putThing(
      "earthPiece",
      x + Math.sin(turn) * 0.07 + side,
      standingHeight(x, z) + size * (0.62 - fall * 0.4),
      z + Math.cos(turn) * 0.07 + side * 0.4,
      i,
      0.35,
    );
  }
}

export function animateMourners(time) {
  const stones = memorials().map(({ city, turn }) => city + "." + turn);
  const key = [...stones, bankWorkKey()].join();
  if (waysFor !== key) {
    waysFor = key;
    ways = {};
  }
  memorials().forEach((stone, index) => {
    const spot = spotOf(stone);
    if (!spot || !landShows(spot.x)) {
      return;
    }
    const people = mournersAt(stone, workAt(spot.x));
    const ground = (x, z) => standingHeight(x, z) - 0.02;
    const put = (name, dx, dz, turn, size = 1) =>
      putThing(name, spot.x + dx, ground(spot.x + dx, spot.z + dz), spot.z + dz, turn, size);
    const number = NUMBERS + index * 24;
    const fresh = isFresh(stone);
    drawScene(
      spot,
      () => {
        if (people) {
          put("breadAndBeer", -0.12, 0.34, 0.1);
          put("lotusFlowers", 0.16, 0.32, 0.4);
        }
        if (people > 2) {
          put("breadAndBeer", 0.36, 0.36, -0.3, 0.9);
          put("lotusFlowers", -0.38, 0.34, -0.5);
        }
        if (!people || !peopleShow(spot.x, 3)) {
          return;
        }
        for (const [i, place] of PLACES.entries()) {
          if (i >= people) {
            break;
          }
          const x = spot.x + place.across;
          const z = spot.z + place.away;
          const turn = Math.atan2(spot.x + place.across * 0.35 - x, spot.z - z);
          // After a year nobody throws dust any more. They sit with him for a while.
          const job = fresh ? place.job : ["bowedDown", "headDown"][i % 2];
          const beat = time * OWN_PACE[job] + i * 7.3;
          drawAtWork(x, z, turn, job, number + i, beat, {
            look: place.man ? manLook(number + i) : widowLook(number + i),
            still: true,
          });
          if (job === "dustOnHead") {
            dust(x, z, turn, beat, 0.62);
          }
          if (place.child && fresh) {
            drawAtWork(x - 0.25, z + 0.08, turn + 0.25, "headDown", number + 10 + i, time * 2 + i, {
              child: true,
              still: true,
            });
          }
        }
      },
      undefined,
      SIZE,
    );
    if (!people || !peopleShow(spot.x, 3)) {
      return;
    }
    // Over the stone, so that the words don't cover it.
    speaksFrom("memorial", spot.x, spot.z, 1.75);
    const way = wayTo(stone, spot, number);
    if (way && people > 1) {
      drawSmall(() => visitor(way, number + 20, time), SIZE);
    }
  });
}
