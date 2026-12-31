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
import { drawAtWork, drawWalking, peopleShow, waterTop } from "./river-people.js";
import { berth, headingOf, hullSize, sail } from "./river-traffic.js";

const NUMBER = 2690;
const HIM = manLook(8);
const ROWER = manLook(31);
const SIZE = 0.55; // of the boat and of those in it, next to the people at the vineyard
const PACE = 1.5; // on the river
const COMES_IN = 3; // seconds from the river to the bank, and out again
const TURNS_ROUND = 2.5;
const WALKS = 0.42;
const [HALF, WIDE] = hullSize("canoe", 1.25 * SIZE);
const BESIDE = 2.6; // along the bank, from the middle of a city and from its quay

// Where he is: "home", "out" on the river, "landing", "walking" up to the jars, "there", "leaving", "back" on the river, "mooring".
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
export const SCRIBE = { number: NUMBER, look: HIM };

const homeOf = () =>
  guildsOf("scribes").find((guild) => isWholeGuild(guild) && strengthOf(guild) > 0)?.city ?? null;

function bankPlace(name, x, side) {
  const { season } = workAt(x);
  const d = mooredAt(x, side, WIDE, season);
  const at = berth("scribe " + name, { x, side, half: HALF, wide: WIDE, d, far: 9 });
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
  const away = bankPlace("at the vineyard", vines.x - 1.6, Math.sign(vines.z - riverZ(vines.x)));
  const { season, month } = workAt(vines.x);
  if (trip.stage === "home" && season === 0 && month === 1 && hasWork()) {
    next("out");
  } else if (trip.stage === "there" && (season !== 0 || month === 4)) {
    next("leaving");
  }
  const jars = besideTheJars();
  const shore = { x: away.x, z: riverZ(away.x) + away.d + Math.sign(away.d) * 0.35 };
  let boat = { ...(trip.stage === "home" || trip.stage === "mooring" ? home : away), turn: Math.PI / 2 };
  if (trip.stage === "out" || trip.stage === "back") {
    const [from, to] = trip.stage === "out" ? [home, away] : [away, home];
    const way = Math.sign(to.x - from.x) || 1;
    const ship = sail("the scribe's boat", {
      x: from.x,
      d: from.d,
      speed: way * PACE,
      long: HALF,
      wide: WIDE,
      seconds,
    });
    // Rowed off backwards at first, if she lies the wrong way round.
    const turned = clamp(trip.age / TURNS_ROUND, 0, 1);
    const turn = lerp(trip.lies ?? Math.PI / 2, headingOf(ship, way), turned * turned * (3 - 2 * turned));
    boat = { x: ship.x, d: ship.d, turn };
    if ((to.x - ship.x) * way < 0.4) {
      trip.from = boat;
      next(trip.stage === "out" ? "landing" : "mooring");
    }
  } else if (trip.stage === "landing" || trip.stage === "mooring") {
    const share = clamp(trip.age / COMES_IN, 0, 1);
    const eased = share * share * (3 - 2 * share);
    const { from } = trip;
    boat = {
      x: lerp(from.x, boat.x, eased),
      d: lerp(from.d, boat.d, eased),
      turn: lerp(from.turn, from.turn > 0 ? Math.PI / 2 : -Math.PI / 2, eased),
    };
    trip.lies = boat.turn;
    if (share === 1) {
      next(trip.stage === "landing" ? "walking" : "home");
    }
  } else if (trip.lies) {
    boat.turn = trip.lies;
  }
  drawBoat(boat, time);
  drawHim([shore, { x: jars.x + 0.05, z: shore.z + 0.1 }, jars]);
}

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
      drawAtWork(...at(0.26), turn, "sit", NUMBER, time * 2, { y: y + 0.03, look: HIM });
    }
  }, SIZE);
}

// Along the water's edge first and then up to the jars, so that he doesn't walk through the ones that are full.
function drawHim(path) {
  const { stage, age } = trip;
  if (stage !== "walking" && stage !== "leaving") {
    return;
  }
  const way = stage === "walking" ? path : path.toReversed();
  const lengths = [0, 1].map((leg) => Math.hypot(way[leg + 1].x - way[leg].x, way[leg + 1].z - way[leg].z));
  const far = lengths[0] + lengths[1];
  const walked = Math.min(far, age * WALKS);
  if (peopleShow(path[2].x, 4)) {
    const leg = walked < lengths[0] ? 0 : 1;
    const along = (walked - (leg ? lengths[0] : 0)) / lengths[leg];
    const headings = [0, 1].map((n) => Math.atan2(way[n + 1].x - way[n].x, way[n + 1].z - way[n].z));
    // He turns while he walks, not on the spot.
    const corner = clamp((walked - lengths[0]) / 0.3 + 0.5, 0, 1);
    const turn = turnBetween(headings[0], headings[1], corner);
    const [x, z] = [lerp(way[leg].x, way[leg + 1].x, along), lerp(way[leg].z, way[leg + 1].z, along)];
    const share = stage === "walking" ? walked / far : 1 - walked / far;
    // He has his writing things under his arm.
    drawSmall(
      () => drawWalking(x, z, turn, walked, NUMBER, { load: "scroll", look: HIM }),
      lerp(SIZE, 1, share),
    );
  }
  if (walked === far) {
    next(stage === "walking" ? "there" : "back");
  }
}
