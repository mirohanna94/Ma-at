// The sky over a town that you walk into, seen from low over the river: haze along the ground, blue above it, and a few clouds that
// drift. It is one large ball round the camera, and it isn't there when you look at the land from above.
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { camera, stage } from "./stage.js";
import { grainPicture } from "./worn.js";

const BLUE = new Color("#7fb2d6");
const CLOUD = new Color("#fffaf0");
const NIGHT = new Color("#1d2748");
const DRIFTS = 0.0035;
let ball;

function build() {
  const look = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    uniforms: {
      haze: { value: new Color() },
      blue: { value: new Color() },
      cloud: { value: new Color() },
      grain: { value: grainPicture() },
      drift: { value: 0 },
      share: { value: 0 },
    },
    vertexShader: `varying vec3 towards;
void main() {
  towards = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `const float ROUND = 4.0 / 6.2831853;
uniform vec3 haze, blue, cloud;
uniform sampler2D grain;
uniform float drift, share;
varying vec3 towards;
void main() {
  vec3 way = normalize(towards);
  float up = max(0.0, way.y);
  vec3 colour = mix(haze, blue, smoothstep(0.0, 0.085, up));
  // Clouds lie flat and get closer together towards the horizon. The pattern goes round a whole number of times, so it has no edge.
  vec2 at = vec2(atan(way.x, -way.z) * ROUND, up * 9.0);
  float soft = texture2D(grain, at + vec2(drift, 0.13)).r;
  float fine = texture2D(grain, at * vec2(2.25, 2.6) + vec2(drift * 1.7, 0.4)).g;
  float thick = smoothstep(0.47, 0.64, soft * 0.72 + fine * 0.33) * smoothstep(0.015, 0.04, up);
  float under = texture2D(grain, at + vec2(drift, 0.16)).r;
  colour = mix(colour, mix(cloud, haze, clamp((under - soft) * 3.0 + 0.25, 0.0, 0.6)), thick * 0.85);
  gl_FragColor = vec4(mix(haze, colour, share), 1.0);
  #include <colorspace_fragment>
}`,
  });
  ball = new Mesh(new SphereGeometry(100, 32, 24), look);
  ball.renderOrder = -100;
  ball.frustumCulled = false;
  stage.add(ball);
}

/** `share` is how much of it there is, `haze` the colour at the horizon, `dark` how much it is night. */
export function showSky(seconds, share, haze, dark) {
  if (!ball) {
    if (!share) {
      return;
    }
    build();
  }
  ball.visible = share > 0;
  if (!share) {
    return;
  }
  const { uniforms } = ball.material;
  ball.position.copy(camera.position);
  uniforms.haze.value.copy(haze);
  uniforms.blue.value.copy(BLUE).lerp(NIGHT, dark).lerp(haze, 0.12);
  uniforms.cloud.value.copy(CLOUD).lerp(haze, 0.25 + dark * 0.65);
  uniforms.drift.value += seconds * DRIFTS;
  uniforms.share.value = share;
}
