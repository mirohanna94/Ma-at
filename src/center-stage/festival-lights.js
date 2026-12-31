// The light of the lamps at the festival: a flame with a glow round it that reaches the people beside it, and a pool of light on the
// ground. It is made up afresh in every picture, and drawn over the night without any real light, which a phone couldn't bear.
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  CircleGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedMesh,
  Object3D,
  Points,
  ShaderMaterial,
} from "three";
import { renderer, world } from "../art/stage.js";

const MOST = 24;
const glow = { value: new Color("#ff8a30") };

const FLAMES = `
attribute vec2 light; // how bright it is, and how large
uniform float tall;
varying float shine;
varying float wide;
void main() {
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * seen;
  gl_Position.z -= 0.0008 * gl_Position.w;
  shine = light.x;
  gl_PointSize = shine > 0.003 ? clamp(light.y * tall * projectionMatrix[1][1] * 0.5 / -seen.z, 2.0, 420.0) : 0.0;
}`;
const FLAME = `
uniform vec3 glow;
varying float shine;
void main() {
  vec2 at = (gl_PointCoord - 0.5) * 2.0;
  float away = length(at);
  float soft = max(0.0, 1.0 - away);
  // The flame itself is higher than it is wide.
  float core = smoothstep(0.085, 0.02, length(at * vec2(1.7, 0.85) + vec2(0.0, 0.03)));
  gl_FragColor = vec4((glow * soft * soft * 0.3 + vec3(1.0, 0.8, 0.45) * core * 1.4) * shine, 1.0);
  #include <colorspace_fragment>
}`;
const POOLS = `
varying vec2 at;
varying float shine;
void main() {
  at = position.xz;
  shine = instanceColor.r;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  gl_Position.z -= 0.0009 * gl_Position.w;
}`;
const POOL = `
uniform vec3 glow;
varying vec2 at;
varying float shine;
void main() {
  float soft = max(0.0, 1.0 - length(at));
  gl_FragColor = vec4(glow * soft * soft * 0.27 * shine, 1.0);
  #include <colorspace_fragment>
}`;

let flames = null;
let pools = null;
let count = 0;
const tall = { value: 1 };
const place = new Object3D();
const much = new Color();

function build() {
  const look = { transparent: true, depthWrite: false, blending: AdditiveBlending };
  const shape = new BufferGeometry();
  shape.setAttribute(
    "position",
    new Float32BufferAttribute(new Float32Array(MOST * 3), 3).setUsage(DynamicDrawUsage),
  );
  shape.setAttribute(
    "light",
    new Float32BufferAttribute(new Float32Array(MOST * 2), 2).setUsage(DynamicDrawUsage),
  );
  flames = new Points(
    shape,
    new ShaderMaterial({ ...look, uniforms: { glow, tall }, vertexShader: FLAMES, fragmentShader: FLAME }),
  );
  flames.renderOrder = 8;
  const round = new CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  pools = new InstancedMesh(
    round,
    new ShaderMaterial({ ...look, uniforms: { glow }, vertexShader: POOLS, fragmentShader: POOL }),
    MOST,
  );
  pools.setColorAt(0, much);
  pools.renderOrder = 6;
  for (const mesh of [flames, pools]) {
    mesh.frustumCulled = false;
    world.add(mesh);
  }
}

export function startLights() {
  if (!flames) {
    build();
  }
  count = 0;
}

/** A flame here, `size` across with its glow. Its pool of light lies on the ground at `floor`. */
export function putLight(x, y, z, floor, size, bright) {
  if (count === MOST || bright <= 0.003) {
    return;
  }
  flames.geometry.attributes.position.setXYZ(count, x, y, z);
  flames.geometry.attributes.light.setXY(count, bright, size);
  place.position.set(x, floor, z);
  place.scale.setScalar(size * 0.95);
  place.updateMatrix();
  pools.setMatrixAt(count, place.matrix);
  pools.setColorAt(count, much.setRGB(bright, bright, bright));
  count++;
}

export function finishLights() {
  tall.value = renderer.domElement.height;
  flames.geometry.setDrawRange(0, count);
  flames.geometry.attributes.position.needsUpdate = flames.geometry.attributes.light.needsUpdate = true;
  pools.count = count;
  pools.instanceMatrix.needsUpdate = pools.instanceColor.needsUpdate = true;
  flames.visible = pools.visible = count > 0;
}
export function putOutLights() {
  if (flames) {
    flames.visible = pools.visible = false;
  }
}
