// When the new wine is shut, somebody from the scribes' guild goes down to the vineyard to write on the jars. The boat lies at the
// scribes' own city all year. In the first month of the flood he is rowed to the vineyard, walks up to the jars and
// writes, and in the last month he is rowed home again. Without a scribes' guild nobody comes, and the jars stay blank.
import { drawSmall } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import { scribesLabelJars } from "../guilds/benefits.js";
import { guildsOf, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ, workSpot } from "../map/geography.js";
import { state } from "../rules/state.js";
import { manLook } from "./looks.js";
import { turnBetween } from "./noticing.js";
import { mooredAt } from "./moorings.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawWalking, peopleShow, standingHeight, waterTop } from "./river-people.js";
import { berth, headingOf, hullSize, passes, sail } from "./river-traffic.js";

const NUMBER = 2690;
const HIM = manLook(8);
const ROWER = manLook(31);
const SIZE = 0.55; // of the boat and of those in it, next to the people at the vineyard
const PACE = 1.5; // on the river
const COMES_IN = 4.2; // along the river, how far off she begins to turn in to the bank
const LANDS = 4.6; // seconds that takes, because she slows down
const TURNS_ROUND = 3.2;
const STANDS_UP = 0.8;
const WALKS = 0.42;
const [HALF, WIDE] = hullSize("canoe", 1.25 * SIZE);
const BESIDE = 2.6; // along the bank, from the middle of a city
const BY_THE_JARS = 1.45; // between the vines and the jars, so that nothing hides him
const SEAT = 0.26;

// Where he is: "home", "out" on the river, "landing", "walking" up to the jars, "there", "leaving", "back" on the river, "mooring".
// `lies` is which way the boat points at the bank.
let trip = null;

/** Where he stands while he writes, beside the jars of the new wine: { x, z }. */
export function besideTheJars() {
  const { x, z } = workSpot("vines");
  return { x: x - 1.7, z: z - 0.3 };
}
/** Whether he is at the jars. */
export const scribeIsThere = () => trip?.stage === "there";
/** What he's doing now, for the tests. */
export const whereScribeIs = () => trip && { stage: trip.stage, boat: trip.boat };
/** The piece of bank where his boat comes in, which the fishermen leave free all year. */
export function hisLanding(x, side, reach) {
  const { x: vines, z } = workSpot("vines");
  return side === Math.sign(z - riverZ(vines)) && Math.abs(x - vines + BY_THE_JARS) < reach + HALF + 0.5;
}
export const SCRIBE = { number: NUMBER, look: HIM };

const homeOf = () =>
  guildsOf("scribes").find((guild) => isWholeGuild(guild) && strengthOf(guild) > 0)?.city ?? null;

function bankPlace(name, x, side, near = 9) {
  const { season } = workAt(x);
  const d = mooredAt(x, side, WIDE, season);
  const at = berth("scribe " + name, { x, side, half: HALF, wide: WIDE, d, far: near });
  // Where the whole bank is taken she lies outside another boat.
  return at === null ? { x, d: side * (d - 2.5 * WIDE) } : { x: at, d: side * d };
}

// The last season's grapes are in the jars: there's nothing to write on otherwise.
const hasWork = () => (state.last?.[2]?.vines || 0) > 0;

function begins(city) {
  const { season, month } = workAt(workSpot("vines").x);
  const works = season === 0 && hasWork();
  // Whoever opens the game in the middle of it finds him where he would be by now.
  return { city, stage: works && month > 1 && month < 4 ? "there" : "home", age: 0 };
}

const next = (stage) => Object.assign(trip, { stage, age: 0 });

const smooth = (share) => share * share * (3 - 2 * share);

function rowed(from, to, way, seconds) {
  const ship = sail("the scribe's boat", {
    x: from.x,
    d: from.d,
    speed: way * PACE,
    long: HALF,
    wide: WIDE,
    seconds,
  });
  return { x: ship.x, d: ship.d, turn: headingOf(ship, way) };
}

// In one bend from the river to the bank, always bow first, and slower and slower.
function comesIn(from, to, share) {
  const at = (part) => ({ x: lerp(from.x, to.x, part), d: lerp(from.d, to.d, smooth(part)) });
  const part = 1 - (1 - share) ** 1.6;
  const { x, d } = at(part);
  const [behind, ahead] = [at(Math.max(0, part - 0.02)), at(Math.min(1, part + 0.02))];
  const bow = Math.atan2(ahead.x - behind.x, riverZ(ahead.x) + ahead.d - riverZ(behind.x) - behind.d);
  // She was already steering when she began.
  const turn = lerp(from.turn, bow, Math.min(1, part * 5));
  return { x, d, turn };
}

export function animateScribesBoat(seconds, time) {
  const city = scribesLabelJars() ? homeOf() : null;
  if (city === null) {
    trip = null;
    return;
  }
  if (!trip || trip.city !== city) {
    trip = begins(city);
  }
  trip.age += seconds;
  const { x: cityX, s: citySide } = CITY_SPOTS[city];
  const vines = workSpot("vines");
  const home = bankPlace("at home", cityX - BESIDE, citySide);
  const away = bankPlace("at the vineyard", vines.x - BY_THE_JARS, Math.sign(vines.z - riverZ(vines.x)), 0.4);
  const { season, month } = workAt(vines.x);
  if (trip.stage === "home" && season === 0 && month === 1 && hasWork()) {
    next("out");
  } else if (trip.stage === "there" && (season !== 0 || month === 4)) {
    next("leaving");
  }
  const jars = besideTheJars();
  const shore = { x: (away.x + jars.x) / 2, z: riverZ(away.x) + away.d + Math.sign(away.d) * 0.4 };
  let boat = { ...(trip.stage === "home" || trip.stage === "mooring" ? home : away), turn: Math.PI / 2 };
  if (trip.stage === "out" || trip.stage === "back") {
    const [from, to] = trip.stage === "out" ? [home, away] : [away, home];
    const way = Math.sign(to.x - from.x) || 1;
    const lies = trip.lies ?? Math.PI / 2;
    // If she lies the wrong way round, she is turned on the spot before she's rowed off.
    const turned = lies * way > 0 ? 1 : clamp(trip.age / TURNS_ROUND, 0, 1);
    if (turned < 1) {
      boat = { ...from, turn: lerp(lies, (way * Math.PI) / 2, smooth(turned)) };
    } else {
      boat = rowed(from, to, way, seconds);
      if ((to.x - boat.x) * way < COMES_IN) {
        trip.from = boat;
        next(trip.stage === "out" ? "landing" : "mooring");
      }
    }
  } else if (trip.stage === "landing" || trip.stage === "mooring") {
    boat = comesIn(trip.from, boat, clamp(trip.age / LANDS, 0, 1));
    passes("the scribe's boat lands", boat.x, boat.d, HALF, WIDE, seconds);
    trip.lies = boat.turn;
    if (trip.age >= LANDS) {
      next(trip.stage === "landing" ? "walking" : "home");
    }
  } else if (trip.lies) {
    boat.turn = trip.lies;
  }
  drawBoat(boat, time);
  drawHim([seatIn(boat), shore, jars], time);
}

// Where he sits on board.
const seatIn = ({ x, d, turn }) => ({
  x: x + Math.sin(turn) * SEAT * SIZE,
  z: riverZ(x) + d + Math.cos(turn) * SEAT * SIZE,
});

const MOVES = ["out", "landing", "back", "mooring"];
function drawBoat({ x, d, turn }, time) {
  trip.boat = { x, d, turn };
  if (!peopleShow(x, 6)) {
    return;
  }
  const z = riverZ(x) + d;
  const y = waterTop() + Math.sin(time * 1.3) * 0.008;
  const { stage } = trip;
  const moves = MOVES.includes(stage);
  drawSmall(() => {
    putThing("canoe", x, y, z, turn, [1.25, 1.15, 1.25]);
    const at = (along) => [x + Math.sin(turn) * along * SIZE, z + Math.cos(turn) * along * SIZE];
    if (stage !== "home") {
      const job = moves ? "paddle" : "sit";
      drawAtWork(...at(-0.36), turn, job, NUMBER + 1, time * 3, { y: y + 0.03, look: ROWER, eases: true });
    }
    if (moves) {
      drawAtWork(...at(SEAT), turn, "sit", NUMBER, time * 2, { y: y + 0.03, look: HIM, eases: true });
    }
  }, SIZE);
}

// Up from his seat, over the side and to the jars, in sight the whole way, and back again the same way.
function drawHim(path, time) {
  const { stage } = trip;
  if (stage !== "walking" && stage !== "leaving") {
    return;
  }
  const way = stage === "walking" ? path : path.toReversed();
  const legs = [0, 1].map((leg) => [way[leg + 1].x - way[leg].x, way[leg + 1].z - way[leg].z]);
  const lengths = legs.map((leg) => Math.hypot(...leg));
  const headings = legs.map((leg) => Math.atan2(...leg));
  const far = lengths[0] + lengths[1];
  const age = trip.age - STANDS_UP;
  const walked = clamp(age * WALKS, 0, far);
  if (peopleShow(path[2].x, 4)) {
    const leg = walked < lengths[0] ? 0 : 1;
    const along = (walked - (leg ? lengths[0] : 0)) / lengths[leg];
    // He turns while he walks, not on the spot.
    const corner = clamp((walked - lengths[0]) / 0.3 + 0.5, 0, 1);
    const turn = turnBetween(headings[0], headings[1], corner);
    const [x, z] = [lerp(way[leg].x, way[leg + 1].x, along), lerp(way[leg].z, way[leg + 1].z, along)];
    const share = stage === "walking" ? walked / far : 1 - walked / far;
    const ashore = clamp((share * far) / 0.25, 0, 1);
    const y = lerp(waterTop() + 0.03, standingHeight(x, z), ashore);
    drawSmall(
      () =>
        age < 0
          ? drawAtWork(x, z, turn, "watch", NUMBER, time, { y, look: HIM, eases: true })
          : // He has his writing things under his arm.
            drawWalking(x, z, turn, walked, NUMBER, { load: "scroll", look: HIM, y }),
      lerp(SIZE, 1, share),
    );
  }
  if (walked === far) {
    next(stage === "walking" ? "there" : "back");
  }
}
