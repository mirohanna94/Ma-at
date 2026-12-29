// The raid that is being watched: which city, and how many seconds it has gone on. The rules have already settled
// everything when somebody comes to tell the pharaoh, so until its moment comes the map has to show things as they were.
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { ABYDOS, isNearCity } from "../rules/upkeep.js";

// First they come, then the guard of the city tries to hold them, and only then does anything get broken.
export const RAID_LASTS = 21;
export const SEEN = 1.6; // the people see them coming
export const CLASH = [4.6, 8.4]; // the guard fights, and the last of them goes down
export const FIRE = 8.8;
export const WALLS = [9.4, 17]; // when the walls start to come down, and when they are down
export const GOD = 15.6; // the golden god, and the pharaoh's buildings nearby
export const OSIRIS = [11.6, 15.6]; // the ropes are pulled tight, and he comes down

// `tell` is called with what is happening and where, so that the page can say it in words.
export const raid = { city: -1, age: 0, x: 0, tell: null };

export function beginRaid(city, x, tell = null) {
  raid.x = x;
  raid.tell = tell;
  raid.city = city;
  raid.age = 0;
}
export function endRaid() {
  raid.city = -1;
}

// Nobody goes on ploughing next to it.
const EARSHOT = 8;
export const runsFromRaid = (x) => raid.city >= 0 && Math.abs(x - raid.x) < EARSHOT;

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
export const aCityIsFalling = () => now().city >= 0;

export const beforeFire = (index) => now().city === index && now().age < FIRE;
export const beforeGodFalls = (index) => now().city === index && now().age < GOD;
export const beforeOsirisFalls = () => now().city === ABYDOS && now().age < OSIRIS[1];
export const beforeRaidOn = (building) =>
  !!building.torn && now().city >= 0 && now().age < GOD && isNearCity(building, now().city);
