// The hours of the day on the map: what colour everything has, where the light comes from, and how dark it is. One light is the
// sun by day and the moon by night. It changes places while it gives no light at all, just after sunset and just before dawn,
// so nobody sees the shadows jump. src/art/daylight.js lights the land with this.
import { Color, Vector3 } from "three";
import { clamp, lerp } from "../lib/maths.js";

export const DAY_LASTS = 150; // seconds from one morning to the next
const SUN_GONE = 0.735;
const MOON_GONE = 0.93;
export const FIRST = 0.12; // a game begins in the morning

// `at` is a moment of the day, from one morning (0) to the next (1). `power` is how strong the sun or the moon is.
const LOOKS = [
  { at: 0, sun: "#ffdcae", power: 1.95, sky: "#fff1e2", ground: "#d3ac84", sheen: 1.65, haze: "#f1d3a8" },
  { at: 0.09, sun: "#fff0d2", power: 2.3, sky: "#fff8ea", ground: "#d8b688", sheen: 1.75, haze: "#f1d9ab" },
  { at: 0.5, sun: "#fff0d2", power: 2.3, sky: "#fff8ea", ground: "#d8b688", sheen: 1.75, haze: "#f1d9ab" },
  { at: 0.61, sun: "#ffc685", power: 2.25, sky: "#ffeacf", ground: "#cf9f74", sheen: 1.5, haze: "#f0c287" },
  { at: 0.685, sun: "#ff8a47", power: 1.35, sky: "#ecbca6", ground: "#93695f", sheen: 1.35, haze: "#dd9470" },
  { at: SUN_GONE, sun: "#ff7a4a", power: 0, sky: "#a99fc6", ground: "#5d5068", sheen: 1.3, haze: "#77688f" },
  { at: SUN_GONE, sun: "#b4c8ff", power: 0, sky: "#a99fc6", ground: "#5d5068", sheen: 1.3, haze: "#77688f" },
  { at: 0.785, sun: "#b4c8ff", power: 0.95, sky: "#728ad2", ground: "#374070", sheen: 1.15, haze: "#303c66" },
  { at: 0.885, sun: "#b4c8ff", power: 0.95, sky: "#728ad2", ground: "#374070", sheen: 1.15, haze: "#303c66" },
  { at: MOON_GONE, sun: "#b4c8ff", power: 0, sky: "#a7a3cb", ground: "#5f566f", sheen: 1.3, haze: "#7f7296" },
  { at: MOON_GONE, sun: "#ff9f78", power: 0, sky: "#a7a3cb", ground: "#5f566f", sheen: 1.3, haze: "#7f7296" },
  { at: 0.97, sun: "#ffb98a", power: 1.25, sky: "#efccc0", ground: "#a47d6e", sheen: 1.45, haze: "#e7b79b" },
  { at: 1, sun: "#ffdcae", power: 1.95, sky: "#fff1e2", ground: "#d3ac84", sheen: 1.65, haze: "#f1d3a8" },
].map((look) => ({
  ...look,
  sun: new Color(look.sun),
  sky: new Color(look.sky),
  ground: new Color(look.ground),
  haze: new Color(look.haze),
}));
export const NOON = LOOKS[1];

const DEGREES = Math.PI / 180;
// `round` is how far the light stands from due south, towards the east where it rises. On the stage, north is +x and east is
// +z. It never comes quite down to the ground, because shadows would then reach over everything.
function towards(round, high) {
  const flat = Math.cos(high * DEGREES);
  return new Vector3(
    -Math.cos(round * DEGREES) * flat,
    Math.sin(high * DEGREES),
    Math.sin(round * DEGREES) * flat,
  );
}

/** Where the light comes from at a moment of the day. */
export function lightFrom(at) {
  if (at >= SUN_GONE && at < MOON_GONE) {
    const share = (at - SUN_GONE) / (MOON_GONE - SUN_GONE);
    return towards(lerp(52, 18, share), 48);
  }
  const share = (at >= MOON_GONE ? at - MOON_GONE : at + 1 - MOON_GONE) / (SUN_GONE + 1 - MOON_GONE);
  return towards(lerp(66, -52, share), 22 + 36 * Math.sin(Math.PI * share));
}

/** The colours of a moment of the day. */
export function lookAt(at) {
  const next = LOOKS.findIndex((look) => look.at > at);
  const [from, to] = [LOOKS[next - 1], LOOKS[next]];
  return blend(from, to, (at - from.at) / (to.at - from.at));
}
export function blend(from, to, share) {
  const colour = (name) => from[name].clone().lerp(to[name], share);
  return {
    sun: colour("sun"),
    sky: colour("sky"),
    ground: colour("ground"),
    haze: colour("haze"),
    power: lerp(from.power, to.power, share),
    sheen: lerp(from.sheen, to.sheen, share),
  };
}

/** How dark it is, from 0 to 1. The lamps go by this. */
export const darkness = (at) => Math.min(clamp((at - 0.655) / 0.1, 0, 1), clamp((0.975 - at) / 0.06, 0, 1));

// Buildings only need new shadows when the sun has moved far enough to tell, and close by that is sooner. The pyramids are so
// high that their shadows would be seen to tick.
const UP_CLOSE = 14;
const FAR_OFF = 30;
export const shadowsEvery = (distance, pyramids = false) =>
  Math.min(lerp(0.25, 1, clamp((distance - UP_CLOSE) / (FAR_OFF - UP_CLOSE), 0, 1)), pyramids ? 0.5 : 1);
