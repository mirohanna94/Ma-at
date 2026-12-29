// The raid that is being watched: which city, and how many seconds it has gone on. The rules have already settled
// everything when somebody comes to tell the pharaoh, so until its moment comes the map has to show things as they were.
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { ABYDOS, isNearCity } from "../rules/upkeep.js";

// First they come, then the guard of the city tries to hold them, and only then does anything get broken.
export const RAID_LASTS = 28;
export const SEEN = 1.5; // the people see them coming
export const OVER = 16.2; // the last of the guard goes down
export const FIRE = 14.4;
export const WALLS = [16.7, 23]; // when the walls start to come down, and when they are down
export const GOD = 21.6; // the golden god, and the pharaoh's buildings nearby
export const OSIRIS = [18.6, 22.6]; // the ropes are pulled tight, and he comes down

// `tell` is called with what is happening and where, so that the page can say it in words.
// `scene` is the city where it is still being drawn, because when it has been seen the enemy goes off with what they took,
// and the people from round about come home. `seed` decides how the battle goes, and is another one each time.
// `fights` says where two men are fighting, from when to when. `steered` is set once the player moves the view themselves.
export const raid = {
  city: -1,
  scene: -1,
  age: 0,
  x: 0,
  side: 1,
  seed: 0,
  tell: null,
  fights: [],
  steered: false,
  watched: null,
};
export const HOME_AGAIN = RAID_LASTS + 10;

export function beginRaid(city, x, tell = null) {
  raid.x = x;
  raid.tell = tell;
  raid.city = raid.scene = city;
  raid.age = 0;
  Object.assign(raid, { fights: [], steered: false, watched: null });
  raid.seed = (raid.seed * 5 + city + 1 + (state.turn ?? 0)) % 9973;
}
export function endRaid() {
  raid.city = -1;
  raid.age = Math.max(raid.age, RAID_LASTS);
}

// Everybody drops what they're doing, from when the enemy is seen until they have all come home. It is the same moment for
// the land all that time, so that each of them comes back to the place and the work they ran away from.
export const landHoldsStill = () => raid.scene >= 0 && raid.age >= SEEN;
let heldStill = 0;
export function landTime(seconds, time) {
  if (landHoldsStill()) {
    heldStill += seconds;
  }
  return time - heldStill;
}

// A city that has fallen still stands on the map until somebody has come and told the pharaoh.
function untold() {
  const scene = state.q?.find(({ look }) => look?.raid !== undefined);
  return scene ? scene.look.raid : -1;
}

const now = () => (raid.city < 0 ? { city: untold(), age: 0 } : raid);

// How much of the city has come down, from 0 to 1, or nothing when there is no raid there.
export function raidWrecks(index) {
  const { city, age } = now();
  return city === index ? clamp((age - WALLS[0]) / (WALLS[1] - WALLS[0]), 0, 1) : undefined;
}

// The news waits, and the city keeps its own name, until it has been seen to fall.
export const isFallingNow = (index) => now().city === index;
export const isSeenAsHeld = (city) => !!city.held && !isFallingNow(state.cities.indexOf(city));
export const aCityIsFalling = () => now().city >= 0;

export const beforeFire = (index) => now().city === index && now().age < FIRE;
export const beforeGodFalls = (index) => now().city === index && now().age < GOD;
export const beforeOsirisFalls = () => now().city === ABYDOS && now().age < OSIRIS[1];
export const beforeRaidOn = (building) =>
  !!building.torn && now().city >= 0 && now().age < GOD && isNearCity(building, now().city);
