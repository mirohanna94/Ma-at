// The flight over Egypt while a season changes: where the camera is, what hour it is, and how far the season has come.
import * as THREE from "./three.js";
import { clamp, smooth } from "./lib.js";

export const SEASONS = {
  flood: { name: "The flood", say: "The Nile rises over the fields" },
  growing: { name: "The growing", say: "The water goes down, and the fields turn green" },
  harvest: { name: "The harvest", say: "The grain is ripe" },
};
export const BEFORE = { flood: "harvest", growing: "flood", harvest: "growing" };

// Seconds, where the camera is, what it looks at, the hour (24 and more is the next day), and how wide it sees.
// The hours run from one dawn to the sunset of the third day.
const PATH = [
  [0, [-655, 20, 1180], [-600, 16, 700], 5.7, 50],
  [4, [-610, 34, 760], [-330, 14, 330], 9, 50],
  [8, [-440, 62, 380], [-70, 8, 120], 14.5, 50],
  [11.5, [-285, 48, 150], [10, 14, 10], 17.65, 48],
  [15, [-170, 36, 40], [40, 16, 0], 22, 48],
  [18.5, [-40, 74, -190], [190, 4, -460], 29.4, 50],
  [22, [40, 104, -470], [-250, 0, -760], 34, 50],
  [26, [-110, 92, -880], [-760, 10, -1050], 53.6, 42],
  [30, [-190, 58, -1250], [-1700, 60, -1190], 64.6, 27],
  [38, [-250, 44, -1395], [-1850, 82, -1160], 65.79, 19],
];
export const LASTS = PATH[PATH.length - 1][0];
const curve = (k) =>
  new THREE.CatmullRomCurve3(
    PATH.map((p) => new THREE.Vector3(...p[k])),
    false,
    "centripetal",
  );
const ways = [curve(1), curve(2)];

// Goes smoothly through every number of the list, and never past one of them.
function through(k, time) {
  let i = 0;
  while (i < PATH.length - 2 && time > PATH[i + 1][0]) i++;
  const gap = (n) => PATH[n + 1][0] - PATH[n][0];
  const rise = (n) => (PATH[n + 1][k] - PATH[n][k]) / gap(n);
  const slope = (n) =>
    n === 0
      ? rise(0)
      : n === PATH.length - 1
        ? rise(n - 1) * 0.6
        : rise(n - 1) * rise(n) <= 0
          ? 0
          : (2 * rise(n - 1) * rise(n)) / (rise(n - 1) + rise(n));
  const t = clamp((time - PATH[i][0]) / gap(i)),
    a = t * t * t,
    b = t * t;
  return (
    (2 * a - 3 * b + 1) * PATH[i][k] +
    (a - 2 * b + t) * gap(i) * slope(i) +
    (3 * b - 2 * a) * PATH[i + 1][k] +
    (a - b) * gap(i) * slope(i + 1)
  );
}

const places = PATH.map((p, k) => [p[0], 0, 0, k]);
function along(time) {
  let i = 0;
  while (i < PATH.length - 2 && time > PATH[i + 1][0]) i++;
  const gap = (n) => PATH[n + 1][0] - PATH[n][0],
    rise = (n) => 1 / gap(n);
  const slope = (n) => (n === 0 ? rise(0) : n === PATH.length - 1 ? 0 : 2 / (gap(n - 1) + gap(n)));
  const t = clamp((time - places[i][0]) / gap(i)),
    a = t * t * t,
    b = t * t;
  return clamp(
    ((2 * a - 3 * b + 1) * i +
      (a - 2 * b + t) * gap(i) * slope(i) +
      (3 * b - 2 * a) * (i + 1) +
      (a - b) * gap(i) * slope(i + 1)) /
      (PATH.length - 1),
  );
}

export function flyover(time) {
  const at = along(time);
  return {
    eye: ways[0].getPoint(at),
    look: ways[1].getPoint(at),
    hour: through(3, time),
    lens: through(4, time),
    turned: smooth(4, 27, time),
  };
}
