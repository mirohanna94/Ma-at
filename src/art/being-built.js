// Buildings that are still being built. Nothing slides up out of the ground or grows like a plant: the building has its full
// place and size from the first day, and its walls get higher by one row of bricks or blocks at a time, each row laid from one
// corner to the opposite one. A number from 0 (bare ground) to 1 (finished) says how far it has come. It can stand still, and it
// can go backwards.
//
//   const work = buildInRows(mesh, { rows: 12, wall: 0.06 });   work.set(0.4);
//
// Many copies of one shape can each have a number of their own:
//
//   const work = buildCopiesInRows(copies, { rows: 12, wall: 0.06 });   work.set(copyNumber, 0.4);
//
// `wall` is how thick the walls are, so that you look down into a house that has no roof yet, and see an earth floor. Leave it
// out for whatever is solid all through, such as a pyramid. The shape has to be closed, with an underside too. With `shell` it is only a skin over something
// else, such as the smooth casing of a pyramid. With `oneWay` every row begins at the same corner,
// and `joints: false` is for earth, which has no bricks in it. The people who do the work are in src/movement/builders-at-work.js.
import {
  Color,
  DoubleSide,
  FrontSide,
  InstancedBufferAttribute,
  MeshDepthMaterial,
  RGBADepthPacking,
  ShaderChunk,
  Vector3,
} from "three";

const BRICK = "#b08a5c";
const EARTH = "#8a6a45";

// Whether something has been laid yet, for a place in the shape's own measurements. `shareOf` is where the number comes from.
const HELPERS = `
uniform vec3 rowsFrom; uniform vec3 rowsSize; uniform float rowCount; uniform float brickLength; uniform float oneWay;
varying vec3 vLaidAt; varying float vLaid;
vec2 rowsLaid() { float all = clamp(vLaid, 0.0, 1.0) * rowCount; return vec2(floor(all), fract(all)); }
// How far along its row a place is, from 0 to 1. Every second row starts at the other end.
float alongRow(vec3 at, float row) {
  vec2 brick = floor((at.xz - rowsFrom.xz) / brickLength + 0.5 * mod(row, 2.0)) * brickLength;
  float along = clamp(dot(brick / max(rowsSize.xz, vec2(1e-4)), vec2(0.5)), 0.0, 0.999);
  return oneWay > 0.5 || mod(row, 2.0) < 0.5 ? along : 0.999 - along;
}
bool isLaid(vec3 at) {
  float row = floor(clamp((at.y - rowsFrom.y) / rowsSize.y, 0.0, 0.9999) * rowCount);
  vec2 done = rowsLaid();
  return vLaid >= 1.0 || row < done.x || (row == done.x && alongRow(at, row) < done.y);
}
`;

const VERTEX = (shareOf) => `#include <begin_vertex>
vLaidAt = position; vLaid = ${shareOf};
// The underside is lifted a little, because the ground isn't level and would show through it.
if (vLaid < 1.0 && normal.y < -0.9 && position.y < rowsFrom.y + rowsSize.y * 0.01) transformed.y += 0.12;`;

// Looking down into the work you see the back of a wall. If the line of sight crosses the top of a wall on the way there, then
// that's what is drawn: the top of the bricks that were laid last.
const TOPS = `
varying vec3 vEyeAt; varying vec3 vUpwards;
uniform float wallThick; uniform float joints; uniform vec3 brickColour; uniform vec3 earthColour;
bool isWall(vec3 at) {
  vec2 edge = min(at.xz - rowsFrom.xz, rowsFrom.xz + rowsSize.xz - at.xz);
  return min(edge.x, edge.y) > -1e-3 && (wallThick <= 0.0 || min(edge.x, edge.y) < wallThick);
}
vec3 topAt = vec3(0.0);
bool topIsSeen(float row) {
  float height = rowsFrom.y + rowsSize.y * row / rowCount;
  vec3 sight = vLaidAt - vEyeAt;
  if (vEyeAt.y < height || vLaidAt.y > height) { return false; }
  vec3 at = vEyeAt + sight * ((height - vEyeAt.y) / sight.y);
  topAt = at;
  return isWall(at) && isLaid(at - vec3(0.0, rowsSize.y / rowCount * 0.5, 0.0));
}
`;

const WHERE = `
bool within = vLaid < 1.0 && !gl_FrontFacing;
bool onTop = within && (topIsSeen(rowsLaid().x + 1.0) || topIsSeen(rowsLaid().x));`;

function layRows(shader, uniforms, shareOf, close) {
  Object.assign(shader.uniforms, uniforms);
  const attribute = shareOf === "laidShare" ? "attribute float laidShare;\n" : "uniform float laidShare_;\n";
  const eye = `
#ifdef USE_INSTANCING
mat4 wholePlace = modelMatrix * instanceMatrix;
#else
mat4 wholePlace = modelMatrix;
#endif
vEyeAt = (inverse(wholePlace) * vec4(cameraPosition, 1.0)).xyz;
vUpwards = normalize((viewMatrix * wholePlace * vec4(0.0, 1.0, 0.0, 0.0)).xyz);`;
  shader.vertexShader =
    "varying vec3 vLaidAt; varying float vLaid;\n" +
    attribute +
    "uniform vec3 rowsFrom; uniform vec3 rowsSize;\n" +
    (close ? "varying vec3 vEyeAt; varying vec3 vUpwards;\n" : "") +
    shader.vertexShader.replace("#include <begin_vertex>", () => VERTEX(shareOf) + (close ? eye : ""));
  shader.fragmentShader =
    HELPERS +
    (close ? TOPS : "") +
    shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      () => `#include <clipping_planes_fragment>
if (!isLaid(vLaidAt)) discard;
${close ? WHERE : ""}`,
    );
  if (close) {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        () => `if (onTop) {
  // Each brick has its own shade, with a dark line where it meets the next.
  vec2 brick = (topAt.xz - rowsFrom.xz) / brickLength * vec2(1.0, 2.0);
  brick.x += 0.5 * mod(floor(brick.y), 2.0);
  vec2 joint = smoothstep(vec2(0.86, 0.8), vec2(0.96, 0.95), fract(brick));
  float shade = fract(sin(dot(floor(brick), vec2(12.99, 78.23))) * 43758.5);
  float clear = 1.0 - smoothstep(0.25, 0.8, max(fwidth(brick.x), fwidth(brick.y)));
  diffuseColor.rgb = brickColour * (1.0 + ((shade - 0.5) * 0.16 - max(joint.x, joint.y) * 0.22) * clear * joints);
}
else if (within && wallThick <= 0.0) diffuseColor.rgb = brickColour;
else if (within) diffuseColor.rgb = vLaidAt.y < rowsFrom.y + rowsSize.y * 0.02 ? earthColour : brickColour * 0.62;
#include <roughnessmap_fragment>`,
      )
      // The top is drawn where the back of the wall is, so the shadows that fall in there aren't its own.
      .replace("#include <lights_fragment_begin>", () =>
        ShaderChunk.lights_fragment_begin.replaceAll("receiveShadow", "receiveShadow && !onTop"),
      )
      .replace(
        "#include <normal_fragment_maps>",
        () => "#include <normal_fragment_maps>\nif (onTop) normal = normalize(vUpwards);",
      );
  }
}

// A copy of a material, or of the one that shadows are drawn with, that leaves out whatever hasn't been laid yet.
function rowsLook(look, uniforms, shareOf, shell) {
  const rows = look ? look.clone() : new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  const before = look?.onBeforeCompile;
  rows.side = shell ? FrontSide : DoubleSide;
  // The floor lies on the ground, so it has to be drawn a little nearer than it is.
  Object.assign(rows, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 });
  rows.onBeforeCompile = (shader, renderer) => {
    before?.call(look, shader, renderer);
    layRows(shader, uniforms, shareOf, !!look);
  };
  const name = look?.customProgramCacheKey() ?? "shadow";
  rows.customProgramCacheKey = () => "rows " + shareOf + name;
  return rows;
}

function uniformsFor(shape, { rows = 14, wall = 0, brick, colour = BRICK, oneWay = false, joints = true }) {
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  const size = new Vector3().subVectors(max, min);
  return {
    rowsFrom: { value: min.clone() },
    rowsSize: { value: size },
    rowCount: { value: rows },
    brickLength: { value: brick ?? Math.max(size.x, size.z) / 14 },
    oneWay: { value: oneWay ? 1 : 0 },
    joints: { value: joints ? 1 : 0.35 },
    wallThick: { value: wall },
    brickColour: { value: new Color(colour) },
    earthColour: { value: new Color(EARTH) },
    laidShare_: { value: 1 },
  };
}

// For one building. Once it's finished it goes back to its own material.
export function buildInRows(mesh, options = {}) {
  const uniforms = uniformsFor(mesh.geometry, options);
  const finished = mesh.material;
  const rows = rowsLook(finished, uniforms, "laidShare_", options.shell);
  const shadow = rowsLook(null, uniforms, "laidShare_");
  const set = (share) => {
    uniforms.laidShare_.value = share;
    mesh.visible = share > 0;
    mesh.material = share < 1 ? rows : finished;
    mesh.customDepthMaterial = share < 1 ? shadow : undefined;
  };
  return { set, share: () => uniforms.laidShare_.value };
}

// For an InstancedMesh. Drawing one of these costs a little more, so where a whole city stands, it's best to keep the few that are
// being built in a mesh of their own.
export function buildCopiesInRows(copies, options = {}) {
  const uniforms = uniformsFor(copies.geometry, options);
  const shares = new InstancedBufferAttribute(new Float32Array(copies.instanceMatrix.count).fill(1), 1);
  copies.geometry.setAttribute("laidShare", shares);
  copies.material = rowsLook(copies.material, uniforms, "laidShare");
  copies.customDepthMaterial = rowsLook(null, uniforms, "laidShare");
  const set = (copy, share) => {
    if (shares.getX(copy) !== share) {
      shares.setX(copy, share);
      shares.needsUpdate = true;
    }
  };
  return { set, share: (copy) => shares.getX(copy) };
}
