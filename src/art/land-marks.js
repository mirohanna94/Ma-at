// Turns what the land remembers into a list of things standing on it.
// Each thing has a name that stays the same from season to season, so that src/art/living-land.js can tell
// what is new, what changed and what is gone.
import { berth, clearBerths, hullSize } from "../movement/river-traffic.js";
import { WOODS, woodSpot } from "../map/wood-spots.js";
import { cityModels } from "./city-models.js";
import { canalRuns, markCanals } from "./canals.js";
import { cityCovers, drawAgain } from "./great-city.js";
import { groundHeight } from "./ground.js";
import { floorUnder } from "./city-floor.js";
import { boatHeightThisSeason } from "./seasons.js";
import { isBoat, moorBoats } from "../movement/boats-afloat.js";
import { markWoods } from "./acacia-marks.js";
import { markDesert } from "./desert-marks.js";
import { markMedjay } from "./medjay-marks.js";
import { markSettlements, townStandsOn } from "./settlement-marks.js";
import { markGrowingTowns } from "./growing-town-marks.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { smallMark } from "./small-scenes.js";
import { markRoads } from "./road-marks.js";
import { lossStoneSpot, siteSpot } from "./spots.js";
import { LOT_DEPTH, LOT_WIDTH } from "../map/city-lots.js";
import { GREAT_CITY } from "../map/great-city.js";
import { lotsOf, sizeNear } from "../map/growing-cities.js";
import { keepsOff, makeWayFor, NARROW, spotOfWork } from "../map/statue-ground.js";
import { clearRubble, layRubble } from "../map/rubble.js";
import { ENEMY_STONE_SPOTS } from "../map/foreign-lands.js";
import { fromRiver, riverZ, SITE_SPOTS, stretchX, workSpot } from "../map/geography.js";
import { memorialSpot } from "../map/memorial-spots.js";
import { alongTrack, DESERT_PLACES } from "../map/desert-spots.js";
import { DITCH_SPOTS, FARM_SPOTS, houseSpots, unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth, standsOnIsland } from "../map/river-shape.js";
import { plotOf } from "../map/river-life-spots.js";
import { dryStretch, farFromStreams, isDry as isLand, toDryLand } from "../map/waters.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { march, marching } from "../invasion/enemies.js";
import { craftSize, craftSizeOf, farmDecay, farmSize, landMemory, templeAt, VILLAGE } from "../rules/land.js";
import { stonesOnTheMap } from "../rules/enemy-stones.js";
import { isDry, leftBehind, PLACE_OF, seamOf } from "../mines/mines.js";
import { signsOnTheMap } from "../mines/shut-mines.js";
import { SHAFTS } from "../map/mine-spots.js";
import { secretWay } from "../map/secret-way.js";
import { lostStones } from "../rules/lost-temples.js";
import { memorials } from "../rules/memorials.js";
import { beforeFire, beforeGodFalls, isFallingNow } from "../movement/raid-clock.js";
import { state } from "../rules/state.js";
import { howWorn } from "../rules/upkeep.js";
import { memphisTown } from "../rules/towns.js";

const GRAIN_IN_BIN = 15;
const MOST_BINS = 10; // two rows, because the garden of the palace begins behind them
const MANY_DEAD = 100; // on one memorial

let marks = [];
// Everything that stands on the land since it was last worked out.
export const standingMarks = () => marks;

// The room that the greater temples take up, and the stones for lost ones, from the middle of the building site. Nothing else
// stands there.
const ROOM_FOR_GREATER = { wide: 2.35, back: -3, front: 3.3 };
const ROOM_FOR_STONE = { wide: 0.8, back: -0.5, front: 1.3 };
let keptFree = [];
function keepRoom() {
  const room = ([x, z], { wide, back, front }) => ({ x, z, wide, back, front });
  keptFree = [
    ...[...state.built, state.site]
      .filter((one) => one?.great)
      .map(({ at }) => room(siteSpot(at), ROOM_FOR_GREATER)),
    ...lostStones().map(({ at }) => room(lossStoneSpot(at), ROOM_FOR_STONE)),
  ];
}
const isKeptFree = (px, pz) =>
  keptFree.some(({ x, z, wide, back, front }) => Math.abs(px - x) < wide && pz - z > back && pz - z < front);

function mark(name, kind, x, z, size = 1, turn = 0, lift = 0) {
  if (isKeptFree(x, z) && !name.startsWith("lossStone")) {
    return;
  }
  // The trees in the woods are cut down first, so they stay until then (src/canals/woods-in-the-way.js).
  if (!/^(canal|city|wood)/.test(name) && canalRuns(x, z, /acacia/i.test(kind) ? 1.4 : 0.6)) {
    return;
  }
  if (cityCovers(x, z, 0.03) && !/^city\d/.test(name)) {
    return;
  }
  marks.push({ name, kind, x, z, size, turn, lift });
}

// Tied-up boats rise and sink with the river, however deep it is under them.
function markBoat(name, kind, x, z, size, turn) {
  mark(name, kind, x, z, size, turn, boatHeightThisSeason() + 0.02 - groundHeight(x, z));
}

// At the bank, where there's room between the others that are tied up there.
function tieUp(name, kind, wanted, side, size) {
  const [half, wide] = hullSize(kind === "canoe" ? "canoe" : kind.replace("TiedUp", ""), size);
  const x = berth("land " + name, { x: wanted, side, half, wide, stays: true });
  if (x === null) {
    return;
  }
  const z = riverZ(x) + side * (riverHalfWidth(x) - 0.12);
  // Where an arm leaves the river its water lies higher, and would come over the side.
  if (farFromStreams(x, z) > half) {
    markBoat(name, kind, x, z, size, Math.PI / 2 + roadTurn(x));
  }
}

const roadTurn = (x) => -Math.atan2(riverZ(x + 0.5) - riverZ(x - 0.5), 1);

// Where each house of a farm stands: along the river, away from the river, and the farm size it takes.
const FARM_HOUSES = [
  [0, 0, 1],
  [-0.62, 0.5, 3],
  [0.62, 0.42, 4],
  [0.02, 0.72, 5],
  [-0.66, -0.22, 5],
  [0.64, -0.3, 6],
  [-0.7, 1.1, 6],
];
const SMALL_FARM = 0.62; // near the great city
const COMMON_HOUSES = ["houseLow", "houseAwning", "houseLow", "houseTall"];

// A farm is a hamlet of a few families, with its doors to the river.
const FAMILIES = [
  [0, 0],
  [-0.62, 0.3],
  [0.62, 0.22],
  [0.06, 0.85],
];

function markFarm(name, spot, age, idle, hasPlot) {
  const { x, z, side, row } = spot;
  const size = farmSize(age);
  const decay = farmDecay(idle);
  const chance = unevenness(x, z);
  const flip = chance < 0.5 ? -1 : 1;
  // Farms among the fields stand on mounds, above the flood.
  const raised = row < 0 ? 0.1 : 0;
  const near = sizeNear(x, SMALL_FARM);
  const hamlet = smallMark(mark, spot, FAMILIES, 0.48);
  const oneTree = smallMark(mark, spot, FAMILIES.slice(0, 1), 0.62);
  const place = (part, kind, alongFull, awayFull, scale = 1, turn = 0, lift = raised) => {
    const [along, away] = [alongFull * near, awayFull * near];
    // Not every family has a palm of its own.
    const palm = part.startsWith("palm");
    if (part !== "mound" && part !== "drift") {
      (palm ? oneTree : hamlet)(
        name + part,
        kind,
        x + along * flip,
        z + side * away,
        scale * near,
        turn,
        lift / 0.48,
      );
      return;
    }
    // On its own side of any arm of the river that runs past the farm.
    const dry = toDryLand({ x: x + along * flip, z: z + side * away }, part === "yard" ? 0.75 : 0.32);
    mark(name + part, kind, dry.x, dry.z, scale * near, turn, lift);
  };
  if (raised) {
    place("mound", "mound", 0, 0.2, 1, chance * 6, 0);
  }
  if (decay >= 4) {
    place("drift", "drift", 0, 0, 1 + chance * 0.4, chance * 6);
    return;
  }
  place("yard", "yard", 0, 0.1, size >= VILLAGE ? 1.85 : size > 2 ? 1.5 : 1.1, roadTurn(x));
  FARM_HOUSES.forEach(([along, away, needed], index) => {
    if (size < needed && !(index === 0 && size === 0)) {
      return;
    }
    const uneven = unevenness(x + index, z);
    const kind =
      decay >= 3
        ? "ruin"
        : decay === 2
          ? "houseEmpty"
          : size === 0
            ? "hut"
            : index === 0 && size >= 6
              ? "houseWhite"
              : COMMON_HOUSES[Math.floor(uneven * 4)];
    place("house" + index, kind, along, away, 0.92 + uneven * 0.2, (uneven - 0.5) * 0.3);
  });
  if (size >= 2 && decay < 3) {
    place("palm", chance < 0.5 ? "palmA" : "palmB", -0.34, -0.42, 0.62 + chance * 0.3, chance * 6);
  }
  if (size >= 5 && decay < 3) {
    place("palm2", "palmB", 0.36, 0.95, 0.75, chance * 9);
  }
  if (decay < 2) {
    if (size >= 2) {
      place("cow", "cow", 0.42, -0.36, 1, chance * 6);
      place("goat", "goat", 0.16, -0.5, 1, chance * 9);
    }
    if (size >= 3) {
      place("silo", "silo", 0.36, 0.06);
      place("goat2", "goat", 0.02, -0.6, 0.9, chance * 4);
    }
    if (size >= 4) {
      place("silo2", "silo", 0.36, 0.3, 0.9);
      place("donkey", "donkey", -0.32, 0.2, 1, chance * 7);
    }
    if (size >= VILLAGE) {
      place("shrine", "shrine", 0.6, 0.98, 0.8);
    }
    if (state.season === 2 || (state.season === 0 && size > 2)) {
      place("sheaves", "sheaves", -0.16, -0.32, 1, chance);
    }
  }
  // The rows nearest the river work the black land itself. The others make their own.
  if (row < 1) {
    for (let i = 0; i < 8; i++) {
      const cropX = x + ((i % 4) - 1.5) * 0.46;
      const cropZ = riverZ(cropX) + side * (riverHalfWidth(cropX) + 0.62 + (Math.floor(i / 4) + 0.2) * 0.52);
      // While a strip is worked, src/movement/river-fields.js shows it furrow by furrow.
      if (row === 0 && !plantedAlready(x) && !(hasPlot && !decay)) {
        markCrop(name + "crop" + i, cropX, cropZ, decay, unevenness(i, x), 0.62);
      }
    }
  } else if (decay < 3) {
    place("green", "green", 0, -0.95, 0.56);
    place("green2", "green", 0.62, -0.95, 0.42);
    for (let i = 0; i < 4; i++) {
      markCrop(name + "crop" + i, x - 0.6 + i * 0.4, z - side * (0.95 + (i % 2) * 0.24), decay, chance, 0.5);
    }
  }
}

// The three named fields already have crops of their own, from src/art/fields.js.
const plantedAlready = (x) => (x > -20.3 && x < -8.7) || (x > 31.2 && x < 39.8) || (x > 55.4 && x < 64);

function markCrop(name, x, z, decay, chance, size) {
  const small = smallMark(mark, { x, z }, FOUR_PLANTS, 0.5);
  if (decay) {
    small(name, "weeds", x, z, size * (1 + chance * 0.6), chance * 6);
  } else if (state.season) {
    small(name, state.season === 1 ? "wheatGreen" : "wheatRipe", x, z, size, chance * 6);
  }
}
const FOUR_PLANTS = [
  [-0.12, -0.12],
  [0.12, -0.1],
  [-0.1, 0.12],
  [0.13, 0.13],
];

const ROAD_HALF = 1; // of the piece of road that runs past a farm

function markFarms(land) {
  for (const field in land.farms) {
    const { age, idle } = land.farms[field];
    age.forEach((seasons, index) => {
      const spot = FARM_SPOTS[field][index];
      if (spot && !townStandsOn(spot.x, spot.z) && !cityCovers(spot.x, spot.z, 0.06)) {
        markFarm(field + index + ".", spot, seasons, idle[index], Boolean(plotOf(field, index)));
        if (idle[index] < 6 && spot.row <= 0) {
          const zAt = (x) => riverZ(x) + spot.side * (fieldEdge(x) + 1.02);
          const x = dryStretch(
            spot.x,
            zAt,
            ROAD_HALF,
            (atX, atZ) => isLand(atX, atZ) && !canalRuns(atX, atZ),
          );
          if (x !== null) {
            mark("road" + field + index, "road", x, zAt(x), 1, roadTurn(x));
          }
        }
      }
    });
  }
}

// Little gardens beside a ditch, each with its own shape.
const BEDS = [
  [-0.24, -0.3],
  [0.05, -0.12],
  [0.3, -0.32],
  [-0.3, 0.04],
  [0.32, 0.06],
  [-0.12, 0.27],
  [0.2, 0.36],
];

function markDitches(land) {
  for (let i = 0; i < Math.floor(land.ditches); i++) {
    const spot = DITCH_SPOTS[i];
    if (!spot) {
      break;
    }
    const { x, side, near } = spot;
    const wet = i < Math.floor(land.wet);
    const z = riverZ(x) + side * (riverHalfWidth(x) + 0.35 + 2.5);
    const name = "ditch" + i + ".";
    // Long enough for the widest part of the Delta: two lengths, the second only where the fields are wide.
    const lengths = near > fromRiver(4) ? 2 : 1;
    for (let part = 0; part < lengths; part++) {
      const partZ = z + side * part * 3.4;
      mark(name + "bank" + part, "ditchBank", x, partZ);
      mark(name + "fill" + part, wet ? "ditchWater" : "ditchSand", x, partZ);
    }
    for (let j = 0; j < 6; j++) {
      const along = j % 2 ? 0.66 : -0.66;
      const away = near + 1 + Math.floor(j / 2) * 1.05;
      const patchZ = riverZ(x) + side * away;
      if (away > riverHalfWidth(x) + 5.2 + (lengths - 1) * 3.4) {
        continue;
      }
      if (wet) {
        smallMark(mark, { x: x + along, z: patchZ }, BEDS, 0.5)(
          name + "green" + j,
          "green",
          x + along,
          patchZ,
          0.62,
          j,
        );
      }
      for (let k = 0; k < 3; k++) {
        const chance = unevenness(j + k, x);
        markCrop(
          name + "crop" + j + "." + k,
          x + along + (k - 1) * 0.26,
          patchZ + (chance - 0.5) * 0.5,
          wet ? 0 : 1,
          chance,
          0.5,
        );
      }
    }
    if (wet) {
      mark(name + "palm", "palmA", x + 1.1, riverZ(x) + side * (near + 0.6), 0.56, i);
      mark(name + "palm2", "palmB", x - 1.05, riverZ(x) + side * (near + 2.9), 0.62, i * 2);
    }
  }
}

const citySpots = {};

// How big each thing is drawn, where it isn't 1.
export const STATUE_SIZE = {
  pharaoh: 1.5,
  kneelingPharaoh: 1.45,
  sphinx: 1.05,
  lionGoddess: 1.35,
  scribeStatue: 1.4,
  victoryStela: 1.3,
  enemyStone: 1.3,
};

/** How a statue that the pharaoh placed is drawn: { model, size, plinth, lift }, and the floor that it stands on. */
export function lookOfPlaced({ kind, much, spot: [x, z] }) {
  return {
    model: kind === "pharaoh" ? "seatedPharaoh" : kind,
    size: STATUE_SIZE[kind] * much,
    plinth: much * NARROW,
    lift: 0.12 * much * NARROW,
    floor: floorUnder(x, z),
  };
}

// Everybody who comes past walks round what the pharaoh has placed.
const walkedRound = new Set();
function goRoundPlaced(name, work, index) {
  const [x, z] = work.spot;
  const { x: cityX, z: cityZ } = cityModels[index];
  const far = Math.hypot(x - cityX, z - cityZ) || 1;
  const half = keepsOff(work.much);
  const out = { x: (x - cityX) / far, z: (z - cityZ) / far };
  layRubble(name, { x, z, side: { x: 1, z: 0 }, out, long: half, wide: half, share: 1 });
  walkedRound.add(name);
}

// What a city has put up for itself outside its walls, and what the pharaoh placed in it. Gives back what houses have to make
// way for.
function markCityWorks(name, lots, memory, index) {
  const city = state.cities[index];
  const taken = [];
  const works = city.dead ? [] : (memory.works ?? []);
  const placed = works.filter((work) => work.spot);
  if (makeWayFor(index, city.at ? [] : placed.map((work) => spotOfWork(index, city.at, work)))) {
    drawAgain(index);
  }
  for (const work of works) {
    const { kind, list, place } = work;
    const fallen = work.fallen && !beforeGodFalls(index);
    const lot = work.spot ? spotOfWork(index, city.at, work) : lots[list][place];
    if (!lot) {
      continue;
    }
    const { x, z } = lot;
    if (work.spot && !fallen) {
      const { size, plinth, lift, floor, model } = lookOfPlaced(work);
      const up = floor - groundHeight(x, z);
      const { turn } = lot;
      const looks = howWorn(work) ? model + howWorn(work) : model;
      marks.push(
        { name: name + "plinth" + place, kind: "statuePlinth", x, z, size: plinth, turn, lift: up },
        { name: name + list + place, kind: looks, x, z, size, turn, lift: up + lift },
      );
      goRoundPlaced(name + "round" + place, work, index);
      taken.push((spot) => Math.hypot(spot.x - x, spot.z - z) < 0.5 + keepsOff(work.much));
      continue;
    }
    const whole = kind === "pharaoh" ? "seatedPharaoh" : kind;
    const drawn = list === "statues" && howWorn(work) ? whole + howWorn(work) : whole;
    if (STATUE_SIZE[kind]) {
      const much = work.spot ? lot.size * NARROW : lot.size;
      mark(name + "plinth" + place, "statuePlinth", x, z, much, lot.turn ?? 0);
    }
    const much = lot.size ?? 1;
    if (fallen) {
      // It was one turn or another that it came down, and that decides how it broke.
      const seed = work.fallen * 31 + index * 7 + place;
      marks.push({
        name: name + list + place,
        kind: drawn,
        x,
        z,
        size: STATUE_SIZE[kind] * much,
        much,
        seed,
        index,
        place,
        ...(work.spot ? { turn: lot.turn, narrow: NARROW, floor: floorUnder(x, z) } : {}),
      });
    } else {
      mark(
        name + list + place,
        drawn,
        x,
        z,
        (STATUE_SIZE[kind] ?? 1) * much,
        0,
        STATUE_SIZE[kind] ? 0.12 * much : 0,
      );
    }
    if (kind === "fireTower") {
      mark(name + "fire", "towerFire", x, z, lot.size);
    }
    const room = list === "buildings" ? [LOT_WIDTH + 0.28, LOT_DEPTH + 0.28] : [0.5, 0.55];
    // Nobody builds a house in front of a stela, so that the picture can be seen.
    const inFront = kind === "victoryStela" || kind === "enemyStone" ? 1.45 : room[1];
    taken.push((spot) => Math.abs(spot.x - x) < room[0] && spot.z - z > -room[1] && spot.z - z < inFront);
  }
  // A city that grows past its walls doesn’t show the new one yet.
  lots.wall.slice(0, city.at || city.dead ? (memory.wall ?? 0) : 0).forEach((piece, i) => {
    mark(name + "wall" + i, city.dead ? "cityWallRuin" : piece.kind, piece.x, piece.z, 1, piece.turn);
    taken.push((spot) => Math.abs(spot.x - piece.x) < 0.42 && Math.abs(spot.z - piece.z) < 0.42);
  });
  return taken;
}

function markCities(land) {
  walkedRound.forEach(clearRubble);
  walkedRound.clear();
  state.cities.forEach((city, index) => {
    const memory = land.cities[index];
    const model = cityModels[index];
    if (!memory || model.x === undefined) {
      return;
    }
    const key = index + (city.at ?? "");
    const side = city.at ? SITE_SPOTS[city.at].s : model.s;
    const spots = (citySpots[key] ??= houseSpots(model.x, model.z, side, 2.12, 1.42, 6));
    const name = "city" + key + ".";
    const size = Math.round(memory.size);
    const most = Math.round(memory.most);
    const taken = markCityWorks(name, lotsOf(index, city.at), memory, index);
    // The families leave room to stand in front of their stone.
    const stones = memorials().filter((one) => one.city === index && one.at === city.at);
    const stone = stones.length && memorialSpot(index, city.at);
    if (stone) {
      taken.push(({ x, z }) => Math.abs(x - stone.x) < 0.95 && z > stone.z - 0.65 && z < stone.z + 1.5);
    }
    const grows = !city.at && !city.dead; // its houses and yards are in src/art/great-city.js
    if (grows && index === GREAT_CITY) {
      return;
    }
    const open = spots.filter((spot) => !taken.some((spaces) => spaces(spot)));
    open.slice(0, grows ? 0 : Math.max(size, most)).forEach((spot) => {
      const { x, z, chance } = spot;
      const i = spots.indexOf(spot);
      const order = open.indexOf(spot);
      // An enemy who holds the city has burnt two houses out of three.
      const burnt = city.wrecked > 0.3 && i % 3 && !beforeFire(index);
      const lived = order < size && !burnt;
      const rich = city.folk > 62;
      const special = lived && i % 9 === 8 ? (i % 2 ? "stall" : "shrine") : null;
      const kind = !lived
        ? order - size < 4 && !city.dead && !burnt
          ? "houseEmpty"
          : "ruin"
        : (special ?? (rich && chance > 0.7 ? "houseWhite" : COMMON_HOUSES[Math.floor(chance * 4)]));
      mark(name + i, kind, x, z, special ? 0.78 : 0.8 + chance * 0.14, special ? 0 : (chance - 0.5) * 0.14);
      if (lived) {
        mark(name + "yard" + i, "yard", x, z, 0.86);
      }
      if (lived && i % 7 === 3) {
        mark(name + "palm" + i, "palmB", x + 0.36, z - 0.3, 0.62 + chance * 0.2, chance * 6);
      }
    });
    if (!city.dead) {
      const boats = Math.min(5, Math.floor(size / 7));
      for (let i = 0; i < boats; i++) {
        // The middle is left clear for the city's landing.
        const boatX = model.x + [-1.9, -2.8, 1.9, 2.8, 3.7][i];
        tieUp(name + "boat" + i, i % 2 ? "canoe" : "feluccaTiedUp", boatX, side, i % 2 ? 0.62 : 0.2);
      }
    }
  });
}

// Whoever has come in from beyond the border: still on the hills, sitting round a city they hold, or given land there.
function markCamps() {
  state.cities.forEach((city, index) => {
    const model = cityModels[index];
    const onTheWay = marching() && march().city === index && (march().here || march().at - state.turn <= 1);
    const guests = city.settlers || (marching() && march().quiet === "within" && march().city === index);
    if (model.x === undefined || city.dead || isFallingNow(index) || !(onTheWay || city.held || guests)) {
      return;
    }
    const side = city.at ? SITE_SPOTS[city.at].s : model.s;
    // Nobody pitches a tent on the island. They are on the bank across from it.
    const middle = standsOnIsland(model.x, model.z)
      ? riverZ(model.x) + side * (fieldEdge(model.x) + 2)
      : model.z;
    const far = onTheWay && !guests && !city.held;
    // Tents go outside whatever the city has built beyond its walls.
    const built = landMemory().cities[index]?.works?.length || landMemory().cities[index]?.wall;
    const tents = city.held ? 12 : far ? 9 : 6;
    for (let i = 0; i < tents; i++) {
      const chance = unevenness(index + i, 7);
      // Those who hold a city camp all along its back wall. The others keep to one side.
      const x =
        model.x +
        (city.held ? -3 + (i % 6) * 1.2 : far ? -2 + (i % 5) : (built ? 4.2 : 2.9) + (i % 3) * 0.8) +
        chance * 0.3;
      const row = Math.floor(i / (city.held ? 6 : far ? 5 : 3));
      const z =
        middle +
        side *
          ((far ? (march().siege ? (built ? 4.6 : 3.2) : 5.6) : city.held ? (built ? 3.9 : 2.5) : 1.1) +
            row * 0.85 +
            chance * 0.25);
      mark("camp" + index + "." + i, "woolTent", x, z, 0.95 + chance * 0.3, chance * 6);
      if (!guests && i % 3 === 0) {
        mark("campSpears" + index + "." + i, "spears", x + 0.5, z + 0.1, 0.9, chance * 6);
      }
    }
  });
}

function markQuarry() {
  const size = craftSize("quarry");
  const { x, z } = workSpot("quarry");
  // Shelves cut into the granite, one higher than the last, with the open side towards the workers.
  for (let row = 0; row < size; row++) {
    const columns = 5 + Math.floor(row / 2);
    for (let column = 0; column < columns; column++) {
      const inFront = column === columns - 1;
      for (let level = inFront ? 0 : Math.max(0, row - 1); level <= row; level++) {
        mark(
          `quarry${row}.${column}.${level}`,
          (column + row + level) % 3 ? "granite" : "graniteDark",
          x + 2.7 + row * 0.7 + Math.sin(column * 1.9) * 0.04,
          z - 0.9 + column * 0.64,
          1,
          0,
          level * 0.42,
        );
      }
    }
  }
  if (size >= 4) {
    mark("quarryObelisk", "unfinishedObelisk", x + 0.4, z + 2.5, 1, 1.4);
  }
  const huts = Math.min(9, size * 2);
  for (let i = 0; i < huts; i++) {
    mark(
      "quarryHut" + i,
      "stoneHut",
      x - 1.8 + (i % 5) * 0.66 + unevenness(i, 6) * 0.25,
      z + 3.5 + Math.floor(i / 5) * 0.68,
      1,
      i,
    );
  }
  const loose = Math.min(14, state.at.quarry * 2);
  for (let i = 0; i < loose; i++) {
    mark(
      "quarryBlock" + i,
      "graniteBlock",
      x - 1.4 + (i % 7) * 0.46,
      z - 1.03,
      1,
      unevenness(i, 1) * 0.5,
      Math.floor(i / 7) * 0.22,
    );
  }
}

const TRACKS_EVERY = 5; // spots of the way
const DESERTED = 20; // seasons that nobody has been to a mine

function markMine(land, metal) {
  const place = PLACE_OF[metal];
  const idle = isDry(metal) ? DESERTED : land.crafts[place].idle;
  markCamp(metal, seamOf(metal), craftSize(place), idle);
}

// Where people dig, or used to. The names have the place in them, so that a camp stays what it was when people leave it.
function markCamp(metal, seam, size, idle) {
  const name = seam.id === "first" || seam.id === "copper" ? "" : seam.id;
  const place = name + PLACE_OF[metal];
  const { x, z } = seam;
  if (!size) {
    return;
  }
  SHAFTS.slice(0, size).forEach(([along, away], i) => {
    mark(place + "shaft" + i, "shaft", x + along, z + away, 0.95 + unevenness(i, 2) * 0.3, 0);
    mark(place + "spoil" + i, "spoil", x + along + 1, z + away + 0.8, 0.7 + size * 0.09, 0);
    if (idle > 5) {
      mark(place + "mineSand" + i, "drift", x + along, z + away + 0.45, 1, i);
    } else {
      mark(place + "ore" + i, "ore", x + along - 0.45, z + away + 0.6, 1, i);
    }
  });
  for (let i = 0; i < size * 3; i++) {
    const hutX = x - 1.4 + (i % 6) * 0.62 + unevenness(i, 7) * 0.25;
    mark(
      place + "mineHut" + i,
      idle > 8 ? "ruin" : "stoneHut",
      hutX,
      z + 2.6 + Math.floor(i / 6) * 0.68,
      idle > 8 ? 0.7 : 1,
      i,
    );
  }
  if (metal === "gold") {
    markMineTrack(seam, name, size, idle > 5);
  } else {
    markCopperTrack(seam, name, size, idle > 5);
  }
}

// Fresh tracks from a mine where nobody should be, a longer line of them the longer it goes on.
function markSecretWays() {
  for (const seam of signsOnTheMap()) {
    secretWay(seam)
      .filter((spot, i) => i % TRACKS_EVERY === 0)
      .slice(0, 4 + seam.seasons * 4)
      .forEach(({ x, z, dx, dz }, i) =>
        mark("secretTracks" + seam.id + i, "freshTracks", x, z, 1, -Math.atan2(dz, dx), 0.03),
      );
  }
}

// The way from the copper mine to the river, and the herders' well beside it.
function markCopperTrack({ track, well, depot }, name, size, leftAlone) {
  alongTrack(track, 1.05).forEach(({ x, z, dx, dz }, i) =>
    mark(name + "copperRoad" + i, "roadShort", x, z, 1, -Math.atan2(dz, dx), 0.05),
  );
  alongTrack(track, 3).forEach(({ x, z, dx, dz }, i) => {
    const length = Math.hypot(dx, dz);
    mark(name + "copperCairn" + i, "cairn", x - (dz / length) * 0.42, z + (dx / length) * 0.42, 1, i);
  });
  const { x, z } = well;
  mark(name + "copperWell", leftAlone ? "drift" : "well", x, z);
  if (!leftAlone) {
    mark(name + "copperTent", "tent", x - 1.4, z + 0.3, 0.9, 0.7);
    mark(name + "copperJars", "waterStore", depot.x + 0.9, depot.z + 0.2);
    if (size > 1) {
      mark(name + "copperDepot", "stoneHut", depot.x + 1.5, depot.z - 0.3, 1.2, 0.2);
    }
  }
}

// The gold road from the hills down to the boats, with a well below the mine and another half way.
function markMineTrack(mine, name, size, leftAlone) {
  const { track, well, farWell, depot } = mine;
  alongTrack(track, 1.05).forEach(({ x, z, dx, dz }, i) =>
    mark(name + "goldRoad" + i, "roadShort", x, z, 1, -Math.atan2(dz, dx), 0.05),
  );
  alongTrack(track, 2.6).forEach(({ x, z, dx, dz }, i) => {
    const length = Math.hypot(dx, dz);
    mark(name + "goldCairn" + i, "cairn", x - (dz / length) * 0.42, z + (dx / length) * 0.42, 1, i);
  });
  const { x, z } = well;
  if (leftAlone) {
    mark(name + "mineWell", "drift", x, z, 1);
    mark(name + "mineFarWell", "drift", farWell.x, farWell.z, 1);
    return;
  }
  mark(name + "mineWell", "well", x, z, 1.15);
  mark(name + "mineFarWell", "well", farWell.x, farWell.z);
  mark(name + "mineFarJars", "waterStore", farWell.x - 0.8, farWell.z + 0.3);
  mark(name + "mineWellTent", "tent", x + 1.5, z - 0.5, 0.9, 0.4);
  if (size > 1) {
    mark(name + "mineWellTree", "acacia", x + 1.1, z + 0.9, 1, 1);
    mark(name + "mineJars", "waterStore", depot.x + 0.9, depot.z + 0.2);
    mark(name + "mineDepot", "stoneHut", depot.x + 1.6, depot.z - 0.4, 1.3, 0.2);
  }
  if (size > 2) {
    mark(name + "mineWellTree2", "acacia", x - 0.4, z - 1.3, 0.85, 3);
    mark(name + "mineWellHut", "stoneHut", x + 2.2, z + 0.4, 1.15, 0.5);
  }
  if (size > 3) {
    mark(name + "mineTower", "tower", mine.x - 3.9, mine.z - 2.9, 0.95);
  }
}

// The vines themselves change from month to month: see src/movement/jobs/vineyard.js.
function markVines() {
  const size = craftSize("vines");
  const { x, z } = workSpot("vines");
  if (size >= 2) {
    mark("vineHouse", "houseAwning", x - 2.5, z - 0.1);
  }
  if (size >= 5) {
    mark("vineHouse2", "houseWhite", x - 3.3, z - 0.05);
  }
}

function markOvens() {
  const size = craftSize("ovens");
  const { x, z } = workSpot("ovens");
  for (let i = 0; i < size * 2; i++) {
    mark("oven" + i, "oven", x + 2.2 + (i % 3) * 0.66, z + 0.3 + Math.floor(i / 3) * 0.72);
  }
  for (let i = 0; i < size; i++) {
    mark("bread" + i, "breadRack", x - 2.2 - (i % 2) * 0.62, z + 0.4 + Math.floor(i / 2) * 0.5);
  }
  for (let i = 0; i < size * 2 - 1; i++) {
    const chance = unevenness(i, 3);
    const bakerX = x - 2 + (i % 6) * 0.74;
    mark(
      "baker" + i,
      COMMON_HOUSES[Math.floor(chance * 4)],
      bakerX,
      z + 2.5 + Math.floor(i / 6) * 0.72,
      0.88,
    );
    mark("bakerYard" + i, "yard", bakerX, z + 2.5 + Math.floor(i / 6) * 0.72, 0.9);
  }
}

function markBarracks() {
  const size = craftSize("barracks");
  const { x, z } = workSpot("barracks");
  const soldiers = state.at.barracks;
  for (let i = 0; i < Math.min(10, soldiers * 2 - 4); i++) {
    mark("tent" + i, "tent", x - 2 + (i % 5) * 0.95, z + 3.1 + Math.floor(i / 5) * 0.85, 0.8, 0.3);
  }
  for (let i = 0; i < (size >= 2 ? Math.min(4, size) : 0); i++) {
    mark("longHouse" + i, "longHouse", x - 1.7 + (i % 2) * 1.9, z + 4.9 + Math.floor(i / 2) * 0.75);
  }
  if (size >= 3) {
    for (let i = 0; i < 6; i++) {
      mark("campBack" + i, "campWall", x - 2.55 + i * 1.02, z + 6.3);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        mark("campSide" + side + i, "campWall", x + side * 3.06, z + 0.75 + i * 1.02, 1, Math.PI / 2);
      }
    }
  }
  if (size >= 4) {
    for (let i = 0; i < 3; i++) {
      mark("horse" + i, "horse", x + 2.3, z + 2.1 + i * 0.45, 1.1, 0.4);
      mark("chariot" + i, "chariot", x + 1.65, z + 2.1 + i * 0.45, 1.1, 0.2);
    }
  }
  if (size >= 5) {
    [
      [-3.06, 0.3],
      [3.06, 0.3],
      [-3.06, 6.3],
      [3.06, 6.3],
    ].forEach(([along, away], i) => mark("tower" + i, "tower", x + along, z + away));
  }
}

function markTowns(land) {
  for (const place in land.towns) {
    if (!SITE_SPOTS[place]) {
      continue;
    }
    const { work, idle } = land.towns[place];
    const [x, z] = siteSpot(place);
    const lived = idle < 6 || templeAt(place);
    const side = SITE_SPOTS[place].s;
    const spots = (citySpots["town" + place] ??= houseSpots(x, z, side, 1.75, 1.75, 3.9).filter(
      (spot) => Math.abs(spot.z - z - 0.8) > 1.1 || spot.x < x,
    ));
    spots.slice(0, Math.min(16, 2 + Math.floor(work / 3))).forEach((spot, i) => {
      const spotName = "town" + place + i;
      mark(spotName, lived ? "houseRow" : idle < 9 ? "houseEmpty" : "ruin", spot.x, spot.z, 0.95);
      if (lived) {
        mark(spotName + "yard", "yard", spot.x, spot.z, 0.82);
      }
    });
  }
}

// What Memphis's people are known for, or are learning, beside the town. It fills up as the children learn.
function markMemphisYard() {
  const town = memphisTown();
  const model = cityModels[1];
  if (!town || !model) {
    return;
  }
  const learned = town.learning ? 7 - town.learning.left : 0;
  const craft = town.craft || (town.learning && town.learning.craft);
  const size = Math.min(
    12,
    (town.craft ? 5 + town.level * 3 : 0) + (town.learning?.craft === craft ? learned : 0),
  );
  // It stands across the river from Memphis, because temples and pyramids fill the bank beside the town.
  const side = -Math.sign(model.z - riverZ(model.x)) || 1;
  for (let i = 0; i < size; i++) {
    const x = model.x + 4.2 - (i % 4) * 0.66;
    const row = Math.floor(i / 4);
    const z = riverZ(x) + side * (riverHalfWidth(x) + 1.5 + row * 0.75);
    const name = "yardMemphis" + craft + i;
    if (craft === "masons") {
      const kind = i % 4 === 3 ? "houseAwning" : i % 3 === 2 ? "graniteBlock" : "block";
      mark(name, kind, x, z, kind === "block" ? 1.7 : 0.9, unevenness(i, 1) * 0.4);
      if (kind === "block") {
        mark(name + "top", "block", x, z, 1.2, unevenness(i, 2) * 0.6, 0.32);
      }
    } else if (craft === "boats") {
      const boatX = model.x + 5 - i * 0.55;
      tieUp(name, i % 3 ? "canoe" : "cedarBoatTiedUp", boatX, side, i % 3 ? 0.8 : 0.36);
    } else {
      mark(name, i % 3 ? "grainHeap" : "bin", x, z, i % 3 ? 0.9 : 1.1, i);
    }
  }
}

export const STORES_X = stretchX(-16.6) - 4.9;

function markStores() {
  const top = riverZ(STORES_X) - fromRiver(5.1);
  const full = state.grain / GRAIN_IN_BIN;
  const bins = Math.max(5, Math.min(MOST_BINS, Math.ceil(full)));
  for (let i = 0; i < bins; i++) {
    const x = STORES_X - 1.6 + (i % 5) * 0.8;
    const z = top - Math.floor(i / 5) * 0.86;
    const share = Math.min(1, Math.max(0, full - i));
    mark("bin" + i, "bin", x, z);
    if (share > 0.02) {
      mark("grain" + i, "grain", x, z, 1, 0, 0.06 + share * 0.42);
    }
  }
  for (let i = 0; i < Math.min(6, full - MOST_BINS); i++) {
    mark("heap" + i, "grainHeap", STORES_X - 1.6 + i * 0.75, top + 0.85, 0.8 + unevenness(i, 4) * 0.3, i);
  }
  const rows = Math.ceil(bins / 5);
  for (let i = 0; i < 6; i++) {
    mark("storeBack" + i, "storeWall", STORES_X - 1.75 + i * 0.7, top - rows * 0.86 + 0.25);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < rows + 1; i++) {
      mark("storeSide" + side + i, "storeWall", STORES_X + side * 2.12, top + 0.1 - i * 0.78, 1, Math.PI / 2);
    }
  }
  // Stone, gold and wine stand on the other side of the palace.
  const yardX = stretchX(-16.6) + 3.2;
  const yardZ = riverZ(yardX) - fromRiver(5.3);
  const stone = Math.min(60, Math.floor(state.stone));
  for (let i = 0; i < stone; i++) {
    const level = Math.floor(i / 20);
    mark(
      "stone" + i,
      "block",
      yardX - 0.62 + (i % 5) * 0.37 + level * 0.06,
      yardZ - Math.floor((i % 20) / 5) * 0.31,
      1,
      0,
      level * 0.2,
    );
  }
  mark("treasury", "platform", yardX, yardZ - 2.3);
  for (let i = 0; i < Math.min(30, state.gold); i++) {
    mark(
      "gold" + i,
      "goldPot",
      yardX - 0.6 + (i % 6) * 0.23,
      yardZ - 1.55 - Math.floor(i / 6) * 0.22,
      1,
      i,
      0.07,
    );
  }
  for (let i = 0; i < Math.min(18, state.wine); i++) {
    mark(
      "wine" + i,
      "wineJar",
      yardX - 0.6 + (i % 6) * 0.23,
      yardZ - 2.7 - Math.floor(i / 6) * 0.2,
      0.9,
      i,
      0.07,
    );
  }
}

// The stones for the men who died in a war. They stay when the city is gone.
function markMemorials() {
  for (const { city, at, men } of memorials()) {
    const spot = memorialSpot(city, at);
    if (spot) {
      const kind = men >= MANY_DEAD ? "memorialStoneTall" : "memorialStone";
      mark("memorial" + city + (at ?? ""), kind, spot.x, spot.z, men >= MANY_DEAD ? 0.6 : 0.7);
    }
  }
}

// The stones that enemies have put up in their own countries, once the pharaoh has heard of them.
function markEnemyStones() {
  for (const { id, foe } of stonesOnTheMap()) {
    const { x, z } = ENEMY_STONE_SPOTS[foe];
    mark("enemyStone" + id, "enemyStone", x, z, 1.5);
  }
}

// Where somebody put up a stone for a temple that was destroyed.
function markLossStones() {
  for (const { at } of lostStones()) {
    mark("lossStone" + at, "lossStone", ...lossStoneSpot(at), 0.85);
  }
}

export function landMarks() {
  const land = landMemory();
  marks = [];
  keepRoom();
  clearBerths("land ");
  markFarms(land);
  markDitches(land);
  markCanals(mark);
  markCities(land);
  markEnemyStones();
  markMemorials();
  markLossStones();
  markMemphisYard();
  markSettlements(mark);
  markGrowingTowns(mark);
  markQuarry();
  markMine(land, "gold");
  markMine(land, "copper");
  for (const seam of leftBehind()) {
    markCamp(seam.metal, seam, craftSizeOf(seam.work), DESERTED);
  }
  markSecretWays();
  markDesert(mark);
  markMedjay(mark);
  markRoads(mark);
  markWoods(mark);
  markVines();
  markOvens();
  markBarracks();
  markCamps();
  markTowns(land);
  markStores();
  moorBoats(marks.filter(({ kind }) => isBoat(kind)));
  return marks;
}

// Marks only some things again, for when the builders have come a little further.
function markAgain(isOne, markThem) {
  const others = marks.filter(({ name }) => !isOne(name));
  marks = [];
  markThem(mark);
  const again = marks;
  marks = [...others, ...again];
  return again;
}
export const isOfRoad = (name) => /^(city\d\.)?laid/.test(name);
export const roadMarks = () => markAgain(isOfRoad, markRoads);
export const isOfWood = (name) => name.startsWith("wood");
export const woodMarks = () => markAgain(isOfWood, markWoods);

// The place on the map that a piece of news is about.
export function newsSpot([type, id, index]) {
  if (type === "farm") {
    const spot = FARM_SPOTS[id][Math.min(index, FARM_SPOTS[id].length - 1)];
    return { x: spot.x, z: spot.z };
  }
  if (type === "ditch") {
    const { x, side, near } = DITCH_SPOTS[Math.min(id, DITCH_SPOTS.length - 1)];
    return { x, z: riverZ(x) + side * (near + 1.5) };
  }
  if (type === "craft") {
    const { x, z } = workSpot(id);
    return { x, z: z + 1.5 };
  }
  if (type === "town") {
    const [x, z] = siteSpot(id);
    return { x, z };
  }
  if (type === "wood") {
    return woodSpot(id);
  }
  if (type === "banks") {
    return WOODS[id][WOODS[id].length - 1];
  }
  if (type === "desert") {
    return { x: DESERT_PLACES[id].x, z: DESERT_PLACES[id].z };
  }
  if (type === "growing") {
    return { x: GROWING_SPOTS[id].x, z: GROWING_SPOTS[id].z };
  }
  if (type === "settlement") {
    return { x: SETTLEMENT_SPOTS[id].x, z: SETTLEMENT_SPOTS[id].z };
  }
  return { x: cityModels[id].x, z: cityModels[id].z };
}
