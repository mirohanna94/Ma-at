// Day and night on the map: a gold evening, a blue night and the sun moving round. It is one light and a few colours, which cost
// nothing. The hours are in hours.js, how the shadows of buildings are kept in still-shadows.js, the lamps in town-lamps.js.
import { Color, Vector3 } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { GIZA_SHIFT } from "../map/geography.js";
import { blend, darkness, DAY_LASTS, FIRST, lightFrom, lookAt, NOON, shadowsEvery } from "./hours.js";
import { showSky } from "./sky.js";
import { setSoftShade } from "./soft-shade.js";
import { skyLight, stage, sunLight } from "./stage.js";
import { shadowsMoved } from "./still-shadows.js";
import { wallsUpClose } from "./worn.js";

export const day = { at: FIRST, dark: 0, gloom: 0 };

// What isn't lit by the sun, such as foam and fish, gets darker by itself. Each of these colours is changed in place.
const byItself = [];
export function dimAtNight(...colours) {
  byItself.push(...colours.map((colour) => ({ colour, bright: colour.clone() })));
}

const EVENING = 0.6;
const MORNING = 0.05;
/** For something that is to be seen by daylight for so many seconds. If the day is too far gone, it's the next morning. */
export function waitForDaylight(seconds) {
  if (day.at + seconds / DAY_LASTS > EVENING) {
    day.at = MORNING;
  }
}

const DUSK = 0.705;
const LAST_OF_NIGHT = 0.905;
/** For something that begins at dusk, and with `last` just before the morning. Nobody may see it change. */
export const waitForNight = (last) => (day.at = last ? LAST_OF_NIGHT : DUSK);

/** At the end of a reign the light goes out of the land, and comes back with the next pharaoh. */
export function mournLand(mourning) {
  day.gloom = mourning ? 1 : 0;
}

const CLEAR = { power: 1.6, sheen: 0.7, sky: new Color("#dbe5f3"), ground: new Color("#c79468") };

const NOON_SUN = new Vector3(-13, 20, 9).normalize();
const from = new Vector3().copy(NOON_SUN);
const held = { x: Infinity, z: 0, zoom: 1, from: new Vector3(), since: 0 };
const tint = new Color();

const PYRAMIDS_X = GIZA_SHIFT - 11;
const WIDE = 17;
const DEEP = 15;
const TO_SPARE = 0.16; // how far the view may go before the shadows have to follow it, as a share of what they cover
const right = new Vector3();
const up = new Vector3();
const UPWARDS = new Vector3(0, 1, 0);

function placeSun(x, z, zoom) {
  Object.assign(held, { x, z, zoom, since: 0 });
  held.from.copy(from);
  sunLight.target.position.set(x, 0, z);
  sunLight.position
    .copy(from)
    .multiplyScalar(34 * zoom)
    .add(sunLight.target.position);
  right.crossVectors(UPWARDS, from).normalize();
  up.crossVectors(from, right);
  const covers = (axis) => (Math.abs(axis.x) * WIDE + Math.abs(axis.z) * DEEP) * (1 + TO_SPARE) * zoom;
  const lens = sunLight.shadow.camera;
  lens.right = covers(right);
  lens.left = -lens.right;
  lens.top = covers(up) + 1.5 * zoom;
  lens.bottom = -lens.top;
  lens.far = 80 * zoom;
  lens.updateProjectionMatrix();
  sunLight.shadow.normalBias = 0.05 * zoom;
  shadowsMoved();
}

/**
 * Lets time pass and lights the land. `x` and `z` are the middle of the view on the stage, `distance` how far off the camera is,
 * `zoom` how much the shadows have to cover, `clear` how much we look into a town that has sharper light, and `inside` how much we are in the court or the palace, where it is always day.
 */
export function lightTheLand(seconds, { x, z, distance, zoom, inside, clear = 0 }) {
  day.at = (day.at + seconds / DAY_LASTS) % 1;
  day.dark = darkness(day.at) * (1 - inside);
  const now = blend(lookAt(day.at), NOON, inside);
  const left = 1 - day.gloom;
  // Down in a town that you walk into, the sun is stronger and the sky weaker, so that everything has a bright side and a dark one.
  const sharp = clear * (1 - day.dark) * (1 - inside);
  now.sky.lerp(CLEAR.sky, sharp * 0.7);
  now.ground.lerp(CLEAR.ground, sharp * 0.7);
  sunLight.color.copy(now.sun);
  sunLight.intensity = now.power * lerp(0.3, 1, left) * lerp(1, CLEAR.power, sharp);
  skyLight.color.copy(now.sky);
  skyLight.groundColor.copy(now.ground);
  skyLight.intensity = now.sheen * lerp(0.2, 1, left) * lerp(1, CLEAR.sheen, sharp);
  setSoftShade(clear * (1 - inside) * (1 - day.dark * 0.4));
  wallsUpClose.value = clear * (1 - inside);
  stage.background.copy(now.haze);
  stage.fog.color.copy(now.haze);
  showSky(seconds, clear * (1 - inside), now.haze, day.dark);
  // As bright as it is, next to noon, in each colour.
  const share = (name) =>
    clamp(
      (now.sky[name] * now.sheen + now.sun[name] * now.power) /
        (NOON.sky[name] * NOON.sheen + NOON.sun[name] * NOON.power),
      0,
      1,
    ) * lerp(0.25, 1, left);
  tint.setRGB(share("r"), share("g"), share("b"));
  byItself.forEach(({ colour, bright }) => colour.copy(bright).multiply(tint));

  from.copy(lightFrom(day.at)).lerp(NOON_SUN, inside).normalize();
  held.since += seconds;
  const jumped = held.from.dot(from) < 0.99; // to the moon's place, or on the way into the court
  const passed =
    held.since >= shadowsEvery(distance, Math.abs(x + PYRAMIDS_X) < distance * 0.6) &&
    held.from.dot(from) < 0.999999;
  const strayed = Math.max(Math.abs(x - held.x) / WIDE, Math.abs(z - held.z) / DEEP) > TO_SPARE * held.zoom;
  const zoomed = Math.abs(zoom / held.zoom - 1) > 0.08;
  if (jumped || passed || strayed || zoomed) {
    placeSun(x, z, zoom);
  }
}
