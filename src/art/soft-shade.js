// Soft shade where things meet: in corners, under roofs, behind columns and around feet. It's only there down in a town that
// you walk into. The picture is drawn as always, but onto a sheet that also keeps how far away everything is. Then two more
// passes find the corners from those distances and darken them. A phone or a tablet goes without.
import {
  BufferGeometry,
  Camera,
  DepthTexture,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedIntType,
  Vector2,
  WebGLRenderTarget,
} from "three";
import { isRich, spared } from "./detail.js";
import { camera, renderer, stage } from "./stage.js";

const FAINTEST = 0.02;
const REACH = 0.3; // how far a corner is felt, on the map

let strength = 0;
/** `much` is 0 on the map and 1 down in the town. */
export function setSoftShade(much) {
  strength = isRich && !spared.on ? much : 0;
}

const COVER = "varying vec2 at;\nvoid main() {\n  at = uv;\n  gl_Position = vec4(position.xy, 0.0, 1.0);\n}";

const FIND_CORNERS = `
varying vec2 at;
uniform sampler2D distances;
uniform mat4 lens;
uniform mat4 unlens;
uniform vec2 dot1;
vec3 placeAt(vec2 spot) {
  vec4 place = unlens * vec4(vec3(spot, texture2D(distances, spot).r) * 2.0 - 1.0, 1.0);
  return place.xyz / place.w;
}
void main() {
  if (texture2D(distances, at).r > 0.9995) {
    gl_FragColor = vec4(1.0);
    return;
  }
  vec3 here = placeAt(at);
  vec3 r = placeAt(at + vec2(dot1.x, 0.0)) - here;
  vec3 l = here - placeAt(at - vec2(dot1.x, 0.0));
  vec3 u = placeAt(at + vec2(0.0, dot1.y)) - here;
  vec3 d = here - placeAt(at - vec2(0.0, dot1.y));
  vec3 facing = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  float wide = REACH * lens[1][1] / -here.z * 0.5;
  float turn = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
  float shut = 0.0;
  for (int i = 0; i < LOOKS; i++) {
    float share = (float(i) + 0.5) / float(LOOKS);
    float way = turn + float(i) * 2.39996;
    vec2 spot = at + vec2(cos(way) * dot1.x / dot1.y, sin(way)) * wide * share;
    vec3 there = placeAt(spot) - here;
    float far = length(there);
    float up = max(0.0, dot(there, facing) / max(far, 1e-4) - 0.12);
    shut += up * smoothstep(REACH * 1.6, REACH * 0.4, far);
  }
  gl_FragColor = vec4(clamp(1.0 - shut / float(LOOKS) * 2.6, 0.0, 1.0));
}`
  .replaceAll("LOOKS", "14")
  .replaceAll("REACH", REACH.toFixed(2));

const PUT_IN = `
varying vec2 at;
uniform sampler2D picture;
uniform sampler2D distances;
uniform sampler2D corners;
uniform vec2 dot1;
uniform vec2 nearFar;
uniform float strength;
float away(vec2 spot) {
  float deep = texture2D(distances, spot).r;
  return nearFar.x * nearFar.y / (nearFar.y - deep * (nearFar.y - nearFar.x));
}
void main() {
  vec4 colour = texture2D(picture, at);
  float here = away(at);
  float total = 0.0;
  float weight = 0.0;
  for (int x = -2; x <= 2; x++) {
    for (int y = -2; y <= 2; y++) {
      vec2 spot = at + vec2(float(x), float(y)) * dot1;
      float same = max(0.02, 1.0 - abs(away(spot) - here) * 12.0);
      total += texture2D(corners, spot).r * same;
      weight += same;
    }
  }
  float shut = (1.0 - total / weight) * strength * smoothstep(34.0, 14.0, here);
  // Shade in a sunny town is warm, because its light has bounced off the walls.
  gl_FragColor = vec4(colour.rgb * mix(vec3(1.0), vec3(0.36, 0.27, 0.25), shut), 1.0);
}`;

let sheets;
function makeSheets() {
  const pass = (fragmentShader, uniforms) =>
    new ShaderMaterial({
      vertexShader: COVER,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
  const whole = new BufferGeometry();
  whole.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  whole.setAttribute("uv", new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const picture = new WebGLRenderTarget(1, 1, {
    samples: 4,
    colorSpace: SRGBColorSpace,
    internalFormat: "RGBA8",
  });
  picture.depthTexture = new DepthTexture(1, 1, UnsignedIntType);
  // Colours are kept as they go to the screen, so that nothing changes when this is switched on.
  picture.isXRRenderTarget = true;
  const corners = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const distances = { value: picture.depthTexture };
  const dot1 = { value: new Vector2() };
  const find = pass(FIND_CORNERS, {
    distances,
    dot1,
    lens: { value: new Matrix4() },
    unlens: { value: new Matrix4() },
  });
  const putIn = pass(PUT_IN, {
    distances,
    dot1,
    picture: { value: picture.texture },
    corners: { value: corners.texture },
    nearFar: { value: new Vector2() },
    strength: { value: 0 },
  });
  const cover = new Mesh(whole, find);
  cover.frustumCulled = false;
  const scene = new Scene();
  scene.add(cover);
  return { picture, corners, find, putIn, cover, scene, eye: new Camera() };
}

const size = new Vector2();
const sizeNow = new Vector2();
/** Draws the land, with the shade in it when we are down in a town. */
export function drawLand() {
  if (strength < FAINTEST) {
    renderer.render(stage, camera);
    return;
  }
  sheets ??= makeSheets();
  const { picture, corners, find, putIn, cover, scene, eye } = sheets;
  renderer.getDrawingBufferSize(size);
  renderer.getSize(sizeNow);
  picture.setSize(size.x, size.y);
  corners.setSize(sizeNow.x, sizeNow.y);
  find.uniforms.dot1.value.set(1 / sizeNow.x, 1 / sizeNow.y);
  find.uniforms.lens.value = camera.projectionMatrix;
  find.uniforms.unlens.value = camera.projectionMatrixInverse;
  putIn.uniforms.nearFar.value.set(camera.near, camera.far);
  putIn.uniforms.strength.value = strength;
  renderer.setRenderTarget(picture);
  renderer.render(stage, camera);
  const shadows = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  cover.material = find;
  renderer.setRenderTarget(corners);
  renderer.render(scene, eye);
  cover.material = putIn;
  renderer.setRenderTarget(null);
  renderer.render(scene, eye);
  renderer.shadowMap.autoUpdate = shadows;
}
