// The ground of a town that you walk into: pale paving on the way to the god, at the river and on the squares, trodden earth in the
// lanes, dust and shade at the foot of the houses, and a stone bank. It is one small picture of the town seen from above, and the
// stones themselves are drawn by the material, so it costs no more shapes.
import { DataTexture, LinearFilter, RGBAFormat, Vector4 } from "three";
import { clamp } from "../lib/maths.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { BANK, CORNER } from "../map/district-ground.js";

const EACH = 14; // spots of the picture to one house
const HOUSE_DEEP = 0.42;
const LARGEST_SIZE = 1.3;
const FOOT = 0.2; // how far from a wall the ground is dark
const QUAY = 0.12;

const near = (far, reach) => clamp(1 - far / reach, 0, 1);

/** { picture, place } of a city: red is paving, green trodden earth, blue the foot of a wall and alpha when its house is built. */
export function groundPicture(plan, squares) {
  const [left, right] = [Math.min(...squares.map(({ u }) => u)), Math.max(...squares.map(({ u }) => u)) + 1];
  const deep = Math.max(...squares.map(({ v }) => v)) + 1 - BANK;
  const [wide, tall] = [Math.ceil((right - left) * EACH), Math.ceil(deep * EACH)];
  const spots = new Uint8Array(wide * tall * 4);
  // Puts `value(u, v)` into one colour wherever it's stronger than what is there.
  const paint = (colour, u0, v0, u1, v1, value) => {
    const rowTo = Math.min(tall - 1, Math.ceil((v1 - BANK) * EACH));
    const columnTo = Math.min(wide - 1, Math.ceil((u1 - left) * EACH));
    for (let row = Math.max(0, Math.floor((v0 - BANK) * EACH)); row <= rowTo; row++) {
      for (let column = Math.max(0, Math.floor((u0 - left) * EACH)); column <= columnTo; column++) {
        const at = (row * wide + column) * 4;
        const found = value(left + (column + 0.5) / EACH, (row + 0.5) / EACH + BANK);
        const strength = typeof found === "number" ? found : found[0];
        if (strength * 255 > spots[at + colour]) {
          spots[at + colour] = strength * 255;
          if (colour === 2) {
            spots[at + 3] = found[1] * 255;
          }
        }
      }
    }
  };
  const flat = (colour, u0, v0, u1, v1, soft = 0.12) =>
    paint(colour, u0 - soft, v0 - soft, u1 + soft, v1 + soft, (u, v) =>
      near(Math.max(u0 - u, u - u1, v0 - v, v - v1, 0), soft),
    );

  // The way to the god, the strip along the river, the square in front of his corner, and the markets.
  flat(0, -1.05, BANK, 1.05, plan.templeFront);
  flat(0, left, BANK, right, QUAY);
  if (plan.shrines) {
    const { u, v } = plan.shrines.corner;
    flat(0, u - CORNER.wide, 0, -1, v + CORNER.deep);
  }
  for (const { u, v, wide: across, deep: down } of plan.squares) {
    paint(0, u - across - 0.4, v - down - 0.4, u + across + 0.4, v + down + 0.4, (a, b) =>
      near(Math.hypot((a - u) / across, (b - v) / down) - 0.92, 0.12),
    );
  }
  for (const { u0, v0, u1, v1 } of plan.streets) {
    const long = Math.hypot(u1 - u0, v1 - v0) || 1;
    const reach = 0.42;
    paint(
      1,
      Math.min(u0, u1) - reach,
      Math.min(v0, v1) - reach,
      Math.max(u0, u1) + reach,
      Math.max(v0, v1) + reach,
      (u, v) => {
        const share = clamp(((u - u0) * (u1 - u0) + (v - v0) * (v1 - v0)) / long ** 2, 0, 1);
        return near(Math.hypot(u - u0 - (u1 - u0) * share, v - v0 - (v1 - v0) * share), reach) ** 0.7;
      },
    );
  }
  for (const { u, v } of plan.yards) {
    flat(1, u - 0.5, v - 2.2, u + 0.5, v - 1, 0.5); // everybody goes in and out there
  }
  for (const plot of plan.plots) {
    const [u, v] = plan.toPlan(plot.x, plot.z);
    const [cos, sin] = [Math.cos(plot.turn), Math.sin(plot.turn)];
    const reach = plot.wide / 2 + FOOT + 0.25;
    paint(2, u - reach, v - reach, u + reach, v + reach, (a, b) => {
      const there = plan.toMap(a, b);
      const [dx, dz] = [(there.x - plot.x) / HOUSE_SIZE, (there.z - plot.z) / HOUSE_SIZE];
      const out = Math.hypot(
        Math.max(0, Math.abs(dx * cos - dz * sin) - plot.wide / 2),
        Math.max(0, Math.abs(dx * sin + dz * cos) - HOUSE_DEEP / 2),
      );
      return [near(out, FOOT), clamp(plot.from / LARGEST_SIZE, 0, 1)];
    });
  }
  const picture = new DataTexture(spots, wide, tall, RGBAFormat);
  picture.magFilter = picture.minFilter = LinearFilter;
  picture.needsUpdate = true;
  return { picture, place: { value: new Vector4(left, BANK, wide / EACH, tall / EACH) } };
}

export const GROUND_NAMES = `
uniform sampler2D groundPicture;
uniform vec4 groundPlace;
varying vec2 planPlace;
float groundChance(vec2 cell) { return fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); }
`;

// Works on diffuseColor, with cloud, mottle, speck and level from worn.js.
export const GROUND_WORK = `
  if (level) {
    vec4 here = texture2D(groundPicture, (planPlace - groundPlace.xy) / groundPlace.zw);
    float ragged = cloud * 0.5 + mottle * 0.55;
    // Lanes are darker and redder, with straw and bits of pot trodden into them.
    float trodden = smoothstep(0.12, 0.75, here.g + ragged * 0.5);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.72, 0.62), trodden);
    float bits = texture2D(grainPicture, planPlace * 0.83).b;
    float fine = 1.0 - smoothstep(0.02, 0.07, fwidth(planPlace.x));
    diffuseColor.rgb *= 1.0 + fine * (step(0.965, bits) * 0.35 - step(bits, 0.05) * 0.38);
    // Paving, worn away at its edges. No two stones have the same length or colour.
    float paved = smoothstep(0.42, 0.62, here.r + ragged * 0.55);
    float row = planPlace.y / 0.2;
    float line = floor(row);
    float stoneLong = 0.25 + 0.1 * groundChance(vec2(line, 3.0));
    float along = planPlace.x / stoneLong + groundChance(vec2(line, 7.0)) * 5.0;
    vec2 inStone = abs(fract(vec2(along, row)) - 0.5);
    vec2 blurred = fwidth(planPlace) / vec2(stoneLong, 0.2);
    float seen = 1.0 - smoothstep(0.2, 0.6, max(blurred.x, blurred.y));
    float joint = max(
      smoothstep(0.455 - blurred.x, 0.48, inStone.x),
      smoothstep(0.44 - blurred.y, 0.475, inStone.y)
    );
    float tone = groundChance(vec2(floor(along), line));
    vec3 stone = vec3(0.72, 0.58, 0.38) * (0.86 + 0.22 * mix(0.5, tone, seen));
    stone *= 1.0 - joint * seen * 0.3;
    stone = mix(stone, diffuseColor.rgb, smoothstep(0.12, 0.4, ragged) * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, stone, paved);
    // Shade and dust gather at the foot of a wall, once there is one.
    float stands = smoothstep(0.0, 0.02, citySize - here.a * ${LARGEST_SIZE.toFixed(2)});
    diffuseColor.rgb *= 1.0 - 0.42 * here.b * here.b * stands;
  } else {
    // The bank is dressed stone, in courses, and dark and green where the river wets it.
    float high = wornPlace.y;
    float row = (high + 0.4) / 0.078;
    float line = floor(row);
    float stoneLong = 0.3 + 0.14 * groundChance(vec2(line, 11.0));
    float along = planPlace.x / stoneLong + groundChance(vec2(line, 5.0)) * 5.0;
    vec2 inStone = abs(fract(vec2(along, row)) - 0.5);
    vec2 blurred = fwidth(vec2(planPlace.x, high)) / vec2(stoneLong, 0.078);
    float seen = 1.0 - smoothstep(0.25, 0.7, max(blurred.x, blurred.y));
    float joint = max(smoothstep(0.46 - blurred.x, 0.485, inStone.x), smoothstep(0.43 - blurred.y, 0.47, inStone.y));
    float tone = groundChance(vec2(floor(along), line));
    diffuseColor.rgb = vec3(0.74, 0.6, 0.41) * (0.8 + 0.3 * mix(0.5, tone, seen)) * (1.0 + mottle * 0.4);
    diffuseColor.rgb *= 1.0 - joint * seen * 0.34;
    float wet = 1.0 - smoothstep(0.02, 0.1, high + mottle * 0.06);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.5, 0.36), wet);
  }
`;
