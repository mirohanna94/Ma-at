// What a boat leaves behind her on the water: two long arms that start at the bow and spread, short crests that run off them, and
// churned white water at her stern. All the wakes are one shape, which src/movement/wakes.js fills in again in every frame.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Mesh,
  ShaderMaterial,
} from "three";
import { dimAtNight } from "./daylight.js";
import { world } from "./stage.js";
import { FOAM, ripplesPicture, waterClock } from "./water-look.js";

export const ROWS = 34; // along one wake
const ACROSS = 3;
const MOST = 90; // boats under way at once

// `wake` is how far across this corner is (-1 to 1), how far behind the bow, how wide the wake is here to each side, and how
// wide the boat is. `much` is how strong it is here, and how much of the churned water is left.
const VERTEX = `
attribute vec4 wake;
attribute vec2 much;
varying vec4 vWake;
varying vec2 vMuch;
varying vec2 place;
void main() {
  // So that the arms stay straight where the wake grows wider.
  vWake = vec4(wake.x * wake.z, wake.yzw);
  vMuch = much;
  place = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = `
uniform sampler2D ripples;
uniform float time;
uniform vec3 foam;
uniform vec3 trough;
varying vec4 vWake;
varying vec2 vMuch;
varying vec2 place;
void main() {
  float across = abs(vWake.x);
  float behind = vWake.y;
  float reach = vWake.z;
  float hull = vWake.w;
  // One pixel, as far as it reaches on the water. From high up every line is at least that wide, and fainter instead.
  float grain = max(fwidth(vWake.x), 0.0008);
  float cloud = texture2D(ripples, place * 0.31 + vec2(time * 0.01, 0.0)).b - 0.5;
  float small = texture2D(ripples, place * 0.9 - vec2(0.0, time * 0.015)).b - 0.5;
  float inward = reach - across + cloud * hull * 0.5;

  // The arms: a white crest, broken here and there, with the dark side of the wave behind it.
  float thick = hull * (0.13 + 0.08 * smoothstep(0.0, hull * 8.0, behind));
  float line = max(thick, grain * 0.7);
  float faint = pow(min(1.0, thick / line), 0.6);
  float middle = hull * 0.3 + line;
  float arm = 1.0 - smoothstep(line * 0.55, line, abs(inward - middle));
  arm *= smoothstep(-0.14, 0.0, small * 0.8 + cloud * 0.4 + 0.2 - 0.013 * behind / hull) * faint;
  float dark = 1.0 - smoothstep(0.0, hull * 0.9, abs(inward - middle - hull * 0.75));

  // Short crests that peel off the arms towards the middle.
  float turn = (behind + across * 1.5) / (hull * 1.9) + cloud * 0.5;
  float wave = abs(fract(turn) - 0.5) * 2.0;
  float inside = smoothstep(hull * 0.4, hull * 1.0, inward) * (1.0 - smoothstep(hull * 1.6, hull * 3.6, inward));
  float close = 1.0 - smoothstep(0.12, 0.4, grain / hull);
  float crest = smoothstep(0.8, 0.95, wave) * inside * smoothstep(hull * 4.0, hull * 7.0, behind) * close;
  crest *= smoothstep(-0.12, 0.1, small + cloud);

  // Churned water behind her, white at first and then torn into patches.
  float patches = texture2D(ripples, place * 1.15 + vec2(cloud * 0.2, time * 0.02)).b * 0.6
    + texture2D(ripples, place * 2.6 - vec2(time * 0.015, 0.0)).g * 0.4;
  float churned = 1.0 - smoothstep(hull * 0.2, hull * (0.8 + 0.035 * behind / hull), across + small * hull * 0.8);
  float level = mix(0.66, 0.36, vMuch.y * churned);
  float churn = smoothstep(level, level + 0.09, patches) * churned * smoothstep(0.0, 0.25, vMuch.y);
  churn = mix(churned * 0.5 * vMuch.y, churn, close);

  float white = clamp(max(max(arm * 0.85, crest * 0.5), churn * 0.72), 0.0, 1.0) * vMuch.x;
  float deep = dark * 0.3 * vMuch.x * (1.0 - white);
  float all = white + deep;
  if (all < 0.004) discard;
  gl_FragColor = vec4(mix(trough, foam, white / all), all);
  #include <colorspace_fragment>
}`;

let shape;
export function buildWakes() {
  const corners = MOST * ROWS * ACROSS;
  shape = new BufferGeometry();
  const add = (name, size) => {
    const values = new BufferAttribute(new Float32Array(corners * size), size);
    values.setUsage(DynamicDrawUsage);
    shape.setAttribute(name, values);
  };
  add("position", 3);
  add("wake", 4);
  add("much", 2);
  const order = [];
  for (let boat = 0; boat < MOST; boat++) {
    for (let row = 0; row + 1 < ROWS; row++) {
      const at = (boat * ROWS + row) * ACROSS;
      for (const side of [0, 1]) {
        const [near, far] = [at + side, at + side + ACROSS];
        order.push(near, far, near + 1, near + 1, far, far + 1);
      }
    }
  }
  shape.setIndex(order);
  const look = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ripples: { value: ripplesPicture() },
      time: waterClock,
      foam: { value: new Color(FOAM) },
      trough: { value: new Color("#0c3040") },
    },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  dimAtNight(look.uniforms.foam.value, look.uniforms.trough.value);
  const mesh = new Mesh(shape, look);
  mesh.name = "wakes";
  mesh.frustumCulled = false;
  mesh.renderOrder = 2; // on top of the flood
  world.add(mesh);
}

let boats = 0;
export function startWakes() {
  boats = 0;
}
/** One wake, as ROWS rows from the bow backwards: { x, z, sideX, sideZ, behind, reach, much, churn }. */
export function putWake(rows, height, hull) {
  if (boats === MOST) {
    return;
  }
  const { position, wake, much } = shape.attributes;
  let at = boats++ * ROWS * ACROSS;
  for (const row of rows) {
    for (const across of [-1, 0, 1]) {
      const out = across * row.reach;
      position.setXYZ(at, row.x + row.sideX * out, height, row.z + row.sideZ * out);
      wake.setXYZW(at, across, row.behind, row.reach, hull);
      much.setXY(at, row.much, row.churn);
      at++;
    }
  }
}
export function finishWakes() {
  shape.setDrawRange(0, boats * (ROWS - 1) * 12);
  Object.values(shape.attributes).forEach((values) => {
    values.clearUpdateRanges();
    values.addUpdateRange(0, boats * ROWS * ACROSS * values.itemSize);
    values.needsUpdate = true;
  });
}
