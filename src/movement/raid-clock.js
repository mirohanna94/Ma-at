// The raid that is being watched: which city, and how many seconds it has gone on. The rules have already settled
// everything when somebody comes to tell the pharaoh, so until its moment comes the map has to show things as they were.
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { ABYDOS, isNearCity } from "../rules/upkeep.js";

export const RAID_LASTS = 15;
export const FIRE = 2.8;
export const WALLS = [3.6, 11]; // when the walls start to come down, and when they are down
export const GOD = 9.4; // the golden god, and the pharaoh's buildings nearby
export const OSIRIS = [4.5, 8.6]; // the ropes are pulled tight, and he comes down

export const raid = { city: -1, age: 0, x: 0 };

export function beginRaid(city, x) {
  raid.x = x;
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

export const beforeFire = (index) => now().city === index && now().age < FIRE;
export const beforeGodFalls = (index) => now().city === index && now().age < GOD;
export const beforeOsirisFalls = () => now().city === ABYDOS && now().age < OSIRIS[1];
export const beforeRaidOn = (building) =>
  !!building.torn && now().city >= 0 && now().age < GOD && isNearCity(building, now().city);
