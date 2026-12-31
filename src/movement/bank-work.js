// Where people who work beside the river in their own city settle: papyrus makers and weavers. Each crew gets a place on the
// bank beside its city, clear of buildings, fields and the others.
import { cityModels } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import {
  PALACE_X,
  RIVER_END,
  riverZ,
  SITE_SPOTS,
  VIEW_MIN_X,
  WORK_SPOTS,
  workSpot,
} from "../map/geography.js";
import { lotsOf } from "../map/growing-cities.js";
import { freeLand, OSIRIS_SPOT, THEBAN_TEMPLE } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth, standsOnIsland } from "../map/river-shape.js";
import { landingLiesAt } from "../map/stone-landing.js";
import { isDry } from "../map/waters.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { drawAtWork } from "./river-people.js";
import { landIsFree } from "./river-yards.js";

export const HALF_WIDTH = 1.35;
const BEHIND_THE_PALMS = 1.35;
const HALF_DEPTH = 1.05;
const BEYOND_THE_FIELDS = 1.25;
const PALACE_LAND = 7; // the palace and its grain bins
const CITY_WALLS = 5;
const WORKING = 4;
const FAR_OFF = 12; // the mines, out in the desert
const OLD_TEMPLE = 2.8; // half as wide, with room for a yard beside it

const everybody = []; // one for each trade: { places }
const taken = () => everybody.flatMap(({ list }) => list);

// Open ground: no house of any city, and no place where the pharaoh's crews work.
const LOT = 0.75;
function groundIsOpen({ x, z, side }) {
  const houses = state.cities.flatMap(({ at: place }, index) => lotsOf(index, place).buildings);
  const [templeX, templeSide, , templeWide] = THEBAN_TEMPLE;
  return (
    [-HALF_WIDTH, 0, HALF_WIDTH].every((along) => isDry(x + along, z)) &&
    (side !== templeSide || Math.abs(x - templeX) > HALF_WIDTH + templeWide) &&
    houses.every(
      (house) => Math.abs(house.x - x) > HALF_WIDTH + LOT || Math.abs(house.z - z) > HALF_DEPTH + LOT,
    ) &&
    cityModels.every(
      (model) =>
        Math.abs(model.x - x) > CITY_WALLS ||
        standsOnIsland(model.x, model.z) ||
        Math.sign(model.z - riverZ(model.x)) !== side,
    ) &&
    Object.values(WORK_SPOTS).every(
      ([spotX, away]) =>
        Math.sign(away) !== side || Math.abs(away) > FAR_OFF || Math.abs(spotX - x) > WORKING,
    )
  );
}

// The places of the pharaoh's own crews: the soldiers' camp at the border, the ovens, the vines and the others.
const CREW_WIDE = 1.9; // half as wide
const CREW_DEEP = 1.6;
const clearOfCrews = ({ x, z }) =>
  Object.entries(WORK_SPOTS).every(
    ([name, [spotX, away]]) =>
      name === "old" ||
      Math.abs(spotX - x) >= HALF_WIDTH + CREW_WIDE ||
      Math.abs(riverZ(spotX) + away - z) >= HALF_DEPTH + CREW_DEEP,
  );

// No arm of the river runs through the ground that they need.
const staysDry = ({ x, z, side }) =>
  [-1, -0.5, 0, 0.5, 1].every((share) =>
    [-0.6, 0.2, 1, 1.8].every((back) => isDry(x + share * HALF_WIDTH, z + side * back, 0.1)),
  );

// Where they look when nothing that suits their trade is free, still beside their city.
const FURTHER = Array.from({ length: 40 }, (_, i) => (3.6 + Math.floor(i / 2) * 0.6) * (i % 2 ? -1 : 1));

// `open` is for people who need more room: they settle further out, wherever nothing stands.
function placeFor(city, along, open) {
  const model = cityModels[city];
  const side = model.z > riverZ(model.x) ? 1 : -1;
  const beyond = BEYOND_THE_FIELDS + (open ? BEHIND_THE_PALMS : 0);
  const spotAt = (x) => ({ x, side, z: riverZ(x) + side * (fieldEdge(x) + beyond) });
  const spots = [...along, ...FURTHER]
    .map((far) => spotAt(model.x + far))
    .filter(
      ({ x }) => x > VIEW_MIN_X && x < RIVER_END - 1 && (side > 0 || Math.abs(x - PALACE_X) > PALACE_LAND),
    );
  const built = [...state.built, state.site]
    .map((building) => SITE_SPOTS[building?.at])
    .filter((site) => site && site.s === side);
  const old = workSpot("old");
  const oldTempleHere = Math.sign(old.z - riverZ(old.x)) === side;
  const osirisHere = Math.sign(OSIRIS_SPOT.z - riverZ(OSIRIS_SPOT.x)) === side;
  const awayFromTemple = ({ x }) =>
    (!oldTempleHere || Math.abs(x - old.x) >= OLD_TEMPLE) &&
    (!osirisHere || Math.abs(x - OSIRIS_SPOT.x) >= HALF_WIDTH + 1);
  const clear = (spot) =>
    awayFromTemple(spot) &&
    clearOfCrews(spot) &&
    freeLand(spot.x, spot.z, HALF_WIDTH, HALF_DEPTH) &&
    built.every((site) => Math.abs(site.x - spot.x) > 3) &&
    taken().every((other) => other.side !== side || Math.abs(other.x - spot.x) > 3);
  const apart = (spot) =>
    awayFromTemple(spot) &&
    clearOfCrews(spot) &&
    built.every((site) => Math.abs(site.x - spot.x) > 3) &&
    taken().every((other) => other.side !== side || Math.abs(other.x - spot.x) > 3);
  return (
    (open &&
      spots.find((spot) => apart(spot) && groundIsOpen(spot) && landIsFree(spot, HALF_WIDTH, HALF_DEPTH))) ||
    spots.find((spot) => clear(spot) && staysDry(spot) && landIsFree(spot, HALF_WIDTH, HALF_DEPTH)) ||
    spots.find((spot) => apart(spot) && staysDry(spot) && landIsFree(spot, HALF_WIDTH, HALF_DEPTH)) ||
    spots.find(clear) ||
    spots.find(apart) ||
    spots.find(awayFromTemple) ||
    spots[0] ||
    spotAt(model.x + along[0])
  );
}

// `along` is how far along the river from the city's gate they may settle, best first. Nobody moves in the middle of a
// season: places() chooses again when the season turns or the crews change.
// `whose` gives the crews, if they aren't the ones that the pharaoh sent to a workshop. They need more room, unless `open` says
// they don't. Whoever takes over from a crew that has left the same city gets its yard.
export function bankWork(shop, along, whose = null, open = !!whose) {
  const ours = { list: [] };
  let known = "";
  everybody.push(ours);
  return {
    places() {
      const crews = whose ? whose() : crewsOf(shop);
      const key = [state.turn, state.reign, ...crews.map((crew) => crew.id + "@" + crew.city)].join();
      if (key !== known) {
        known = key;
        const before = ours.list;
        ours.list = [];
        for (const crew of crews) {
          const theirs = before.filter((place) => place.city === crew.city);
          const old =
            theirs.find((place) => place.id === crew.id) ??
            theirs.find((place) => !crews.some(({ id }) => id === place.id) && !ours.list.includes(place));
          const stays = old && landIsFree(old, HALF_WIDTH, HALF_DEPTH);
          const spot = stays ? old : placeFor(crew.city, along, open);
          ours.list.push({ ...spot, id: crew.id, city: crew.city });
        }
      }
      return ours.list;
    },
  };
}

// A guild that does its work somewhere else on the bank takes its ground along. With null it's back where it was.
export function moveBankWork(place, x) {
  if (x === null) {
    Object.assign(place, place.before);
    delete place.before;
  } else {
    place.before ??= { x: place.x, z: place.z };
    Object.assign(place, { x, z: riverZ(x) + place.side * (fieldEdge(x) + BEYOND_THE_FIELDS) });
  }
}

// Where wild animals have come into the fields, the ordinary work on that piece of the bank makes way for the people who run.
let attacked = []; // { x, side, long }
export const clearBank = (pieces) => (attacked = pieces.length ? [...attacked, ...pieces] : []);
// From 0 to 1, for boats that make room for it.
export const attackNear = (x, side) =>
  attacked.reduce(
    (most, piece) =>
      piece.side === side ? Math.max(most, 1 - Math.max(0, Math.abs(piece.x - x) - 2.5) / 2.5) : most,
    0,
  );
// The same for whoever walks along the road, when it's on dry land.
export const roadUnsafe = (x, side) =>
  attacked.reduce((most, { x: middle, side: its, unsafe = 0 }) => {
    const near = Math.max(0, Math.min(1, (3 - Math.abs(middle - x)) / 0.7));
    return its === side ? Math.max(most, near * unsafe) : most;
  }, 0);
export const attackedAt = (x, side) =>
  attacked.some((piece) => piece.side === side && Math.abs(piece.x - x) < piece.long);

// `except` is a place that may be close by, because the same people work there.
export const bankWorkStandsOn = (x, side, except) =>
  attackedAt(x, side) ||
  landingLiesAt(x, side) ||
  taken().some(
    (place) => place.id !== except?.id && place.side === side && Math.abs(place.x - x) < HALF_WIDTH + 1.2,
  );

// The ground that they need, as far back as the smiths' awnings, for whoever has to walk around it.
export const bankWorkCovers = (x, z) =>
  taken().some(
    (place) =>
      Math.abs(place.x - x) < HALF_WIDTH && Math.abs(place.z + place.side * 0.4 - z) < HALF_DEPTH + 0.3,
  );
export const bankWorkKey = () =>
  taken()
    .map((place) => place.x.toFixed(1))
    .join();

// ---- Drawing at a place: `along` the river, and `away` from it ----

export const at = ({ x, z, side }, along, away) => [x + along, z + side * away];

export function put(name, place, along, away, turn = 0, size = 1, lift = 0.02, tilt = 0) {
  const [x, z] = at(place, along, away);
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size, tilt);
}

export function work(place, along, away, [lookAlong, lookAway], job, number, beat, more) {
  const [x, z] = at(place, along, away);
  drawAtWork(x, z, Math.atan2(lookAlong, place.side * lookAway), job, number, beat, more);
}

// The water's edge in front of them.
export const bankOf = (place, along) => {
  if (place.gate) {
    return at(place, along * 0.5, place.gate); // in a yard inside a city they come from its gate
  }
  const x = place.x + along;
  return [x, riverZ(x) + place.side * (riverHalfWidth(x) + 0.42)];
};
