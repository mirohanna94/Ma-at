// Where people who work beside the river in their own city settle: papyrus makers and weavers. Each crew gets a place on the
// bank beside its city, clear of buildings, fields and the others.
import { cityModels } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { PALACE_X, RIVER_END, riverZ, SITE_SPOTS, VIEW_MIN_X, workSpot } from "../map/geography.js";
import { freeLand } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { drawAtWork } from "./river-people.js";
import { landIsFree } from "./river-yards.js";

export const HALF_WIDTH = 1.35;
const HALF_DEPTH = 1.05;
const BEYOND_THE_FIELDS = 1.25;
const PALACE_LAND = 7; // the palace and its grain bins
const OLD_TEMPLE = 2.8; // half as wide, with room for a yard beside it

const everybody = []; // one for each trade: { places }
const taken = () => everybody.flatMap(({ list }) => list);

function placeFor(city, along) {
  const model = cityModels[city];
  const side = model.z > riverZ(model.x) ? 1 : -1;
  const spotAt = (x) => ({ x, side, z: riverZ(x) + side * (fieldEdge(x) + BEYOND_THE_FIELDS) });
  const spots = along
    .map((far) => spotAt(model.x + far))
    .filter(
      ({ x }) => x > VIEW_MIN_X && x < RIVER_END - 1 && (side > 0 || Math.abs(x - PALACE_X) > PALACE_LAND),
    );
  const built = [...state.built, state.site]
    .map((building) => SITE_SPOTS[building?.at])
    .filter((site) => site && site.s === side);
  const old = workSpot("old");
  const oldTempleHere = Math.sign(old.z - riverZ(old.x)) === side;
  const awayFromTemple = ({ x }) => !oldTempleHere || Math.abs(x - old.x) >= OLD_TEMPLE;
  const clear = (spot) =>
    awayFromTemple(spot) &&
    freeLand(spot.x, spot.z, HALF_WIDTH, HALF_DEPTH) &&
    built.every((site) => Math.abs(site.x - spot.x) > 3) &&
    taken().every((other) => other.side !== side || Math.abs(other.x - spot.x) > 3);
  return (
    spots.find((spot) => clear(spot) && landIsFree(spot, HALF_WIDTH, HALF_DEPTH)) ||
    spots.find(clear) ||
    spots.find(awayFromTemple) ||
    spots[0] ||
    spotAt(model.x + along[0])
  );
}

// `along` is how far along the river from the city's gate they may settle, best first. Nobody moves in the middle of a
// season: places() chooses again when the season turns or the crews change.
export function bankWork(shop, along) {
  const ours = { list: [] };
  let known = "";
  everybody.push(ours);
  return {
    places() {
      const crews = crewsOf(shop);
      const key = [state.turn, state.reign, ...crews.map((crew) => crew.id)].join();
      if (key !== known) {
        known = key;
        const before = ours.list;
        ours.list = [];
        for (const crew of crews) {
          const old = before.find((place) => place.id === crew.id && place.city === crew.city);
          const stays = old && landIsFree(old, HALF_WIDTH, HALF_DEPTH);
          const spot = stays ? old : placeFor(crew.city, along);
          ours.list.push({ ...spot, id: crew.id, city: crew.city });
        }
      }
      return ours.list;
    },
  };
}

export const bankWorkStandsOn = (x, side) =>
  taken().some((place) => place.side === side && Math.abs(place.x - x) < HALF_WIDTH + 1.2);

// ---- Drawing at a place: `along` the river, and `away` from it ----

export const at = ({ x, z, side }, along, away) => [x + along, z + side * away];

export function put(name, place, along, away, turn = 0, size = 1, lift = 0.02) {
  const [x, z] = at(place, along, away);
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size);
}

export function work(place, along, away, [lookAlong, lookAway], job, number, beat) {
  const [x, z] = at(place, along, away);
  drawAtWork(x, z, Math.atan2(lookAlong, place.side * lookAway), job, number, beat);
}

// The water's edge in front of them.
export const bankOf = (place, along) => {
  const x = place.x + along;
  return [x, riverZ(x) + place.side * (riverHalfWidth(x) + 0.42)];
};
