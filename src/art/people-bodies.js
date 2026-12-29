// The people's bodies: skinned shapes in three sizes of detail, bent on the graphics card.
// Everybody drawn is one row of a picture that holds how each of their bones is turned and where it is.
// The shapes come from ideas/serious-workers/make-people. The soldiers of the raid are made from the same body.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  DynamicDrawUsage,
  FloatType,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  NearestFilter,
  RGBADepthPacking,
  RGBAFormat,
  TextureLoader,
} from "three";
import { world } from "./stage.js";

export const BONE_COUNT = 19;
export const MOST_BODIES = 430;
const NUMBERS_IN_A_ROW = BONE_COUNT * 2 * 4;
const LEVELS = 3;

const LINEN = "#f3ead6";

export const bodies = {}; // the joints and hands of a man and of a child, in metres
const kinds = {}; // for each way of wearing hair, one mesh for every level of detail
let rowsUsed = 0;

const rows = new Float32Array(NUMBERS_IN_A_ROW * MOST_BODIES);
const rowPicture = new DataTexture(rows, BONE_COUNT * 2, MOST_BODIES, RGBAFormat, FloatType);
rowPicture.magFilter = rowPicture.minFilter = NearestFilter;

// Until the pictures have been read, everybody has plain skin.
function plain(red, green, blue) {
  const picture = new DataTexture(new Uint8Array([red, green, blue, 255]), 1, 1);
  picture.needsUpdate = true;
  return picture;
}
const shared = {
  peopleRows: { value: rowPicture },
  peopleSkin: { value: plain(204, 204, 204) },
  peopleMarks: { value: plain(0, 0, 0) },
  linen: { value: new Color(LINEN) },
};

const BEND = `
  attribute vec4 bones, holds, paint, person, tone;
  attribute vec3 opened;
  uniform highp sampler2D peopleRows;
  varying vec4 vPaint;
  varying vec4 vTone;
  varying vec2 vPicture;
  varying float vLinen;
  vec3 turned(vec4 turn, vec3 at) {
    return at + 2.0 * cross(turn.xyz, cross(turn.xyz, at) + turn.w * at);
  }
  void bendBody(inout vec3 place, inout vec3 facing) {
    place += opened * OPEN_REACH * (place.x > 0.0 ? person.y : person.z);
    vec3 newPlace = vec3(0.0);
    vec3 newFacing = vec3(0.0);
    float all = 0.0;
    int row = int(person.x + 0.5);
    for (int i = 0; i < 4; i++) {
      float share = holds[i];
      if (share < 0.004) continue;
      int bone = int(bones[i] + 0.5) * 2;
      vec4 turn = texelFetch(peopleRows, ivec2(bone, row), 0);
      newPlace += share * (turned(turn, place) + texelFetch(peopleRows, ivec2(bone + 1, row), 0).xyz);
      newFacing += share * turned(turn, facing);
      all += share;
    }
    place = newPlace / all;
    facing = normalize(newFacing);
  }`;

// What each part is made of, as the shapes give it: 0 skin, 1 linen, 2 a painted belt, 3 hair, 4 eyes, 5 leather.
const COLOUR = `
  {
    vec3 colour = vPaint.rgb;
    int madeOf = int(vPaint.w * 255.0 / 40.0 + 0.5);
    if (madeOf == 0) {
      vec3 marks = texture2D(peopleMarks, vPicture).rgb;
      colour = vTone.rgb * texture2D(peopleSkin, vPicture).rgb / 0.8;
      colour = mix(colour, vec3(0.028, 0.020, 0.016), marks.r * 0.93);
      colour = mix(colour, vec3(0.015, 0.012, 0.012), marks.g * 0.8);
      peopleRoughness = 0.62;
    } else if (madeOf == 1) {
      float folds = 0.955 + 0.045 * sin(vPicture.x * 96.0 + sin(vPicture.y * 3.0 + vTone.w * 9.0) * 2.0);
      colour *= linen * folds * vLinen;
      colour = mix(colour, vec3(0.36, 0.26, 0.17), smoothstep(0.3, 1.0, vPicture.y) * 0.16);
    } else if (madeOf == 3) {
      colour *= 0.85 + 0.35 * sin(vPicture.x * 340.0);
    } else if (madeOf == 4) {
      colour = vec3(0.05, 0.035, 0.03);
    }
    diffuseColor.rgb = colour;
  }`;

function bendVertices(shader, reach) {
  Object.assign(shader.uniforms, shared);
  shader.vertexShader = shader.vertexShader.replace(
    "#include <common>",
    `#include <common>\n${BEND.replace("OPEN_REACH", reach.toFixed(4))}`,
  );
}

function bodyLook(reach) {
  const look = new MeshStandardMaterial({ roughness: 0.9, side: DoubleSide });
  look.onBeforeCompile = (shader) => {
    bendVertices(shader, reach);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 bentPlace = position; vec3 objectNormal = normal; bendBody(bentPlace, objectNormal);
        vPaint = paint; vTone = tone; vPicture = uv; vLinen = person.w;`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = bentPlace;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec4 vPaint; varying vec4 vTone; varying vec2 vPicture; varying float vLinen;
        uniform sampler2D peopleSkin, peopleMarks; uniform vec3 linen;
        float peopleRoughness = 0.9;`,
      )
      .replace("#include <color_fragment>", COLOUR)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = peopleRoughness;");
  };
  look.customProgramCacheKey = () => "people";
  return look;
}

function shadowLook(reach) {
  const look = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  look.onBeforeCompile = (shader) => {
    bendVertices(shader, reach);
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      "vec3 transformed = position; vec3 unusedFacing = normal; bendBody(transformed, unusedFacing);",
    );
  };
  look.customProgramCacheKey = () => "people-shadow";
  return look;
}

function readShape(bytes, level, { low, high }) {
  const { points } = level;
  const read = (Type, name, each) => new Type(bytes, level[name], points * each);
  const packed = read(Uint16Array, "place", 3);
  const places = Float32Array.from(packed, (number, i) => {
    return low[i % 3] + (number / 65535) * (high[i % 3] - low[i % 3]);
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(places, 3));
  shape.setAttribute("normal", new BufferAttribute(read(Int8Array, "facing", 4), 4, true));
  shape.setAttribute("uv", new BufferAttribute(read(Uint16Array, "picture", 2), 2, true));
  shape.setAttribute("bones", new BufferAttribute(read(Uint8Array, "bones", 4), 4));
  shape.setAttribute("holds", new BufferAttribute(read(Uint8Array, "holds", 4), 4, true));
  shape.setAttribute("paint", new BufferAttribute(read(Uint8Array, "paint", 4), 4, true));
  shape.setAttribute("opened", new BufferAttribute(read(Int8Array, "opened", 4), 4, true));
  shape.setIndex(new BufferAttribute(new Uint16Array(bytes, level.order, level.corners), 1));
  return shape;
}

function eachPerson(shape, name) {
  const numbers = new InstancedBufferAttribute(new Float32Array(MOST_BODIES * 4), 4);
  numbers.setUsage(DynamicDrawUsage);
  shape.setAttribute(name, numbers);
  return numbers;
}

export function buildBodies({ marks, shapes, shapesList, skin }) {
  Object.assign(bodies, shapesList.bodies);
  // The numbers inside need a start that divides by two, which a slice of the file always has.
  const bytes = shapes.buffer.slice(shapes.byteOffset, shapes.byteOffset + shapes.byteLength);
  const look = bodyLook(shapesList.open);
  const shadow = shadowLook(shapesList.open);
  for (const [name, { body, levels }] of Object.entries(shapesList.kinds)) {
    kinds[name] = { body, levels: [] };
    for (const level of levels) {
      const shape = readShape(bytes, level, shapesList);
      const person = eachPerson(shape, "person");
      const tone = eachPerson(shape, "tone");
      const mesh = new InstancedMesh(shape, look, MOST_BODIES);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.customDepthMaterial = shadow;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      world.add(mesh);
      kinds[name].levels.push({ mesh, person, tone });
    }
  }
  const loader = new TextureLoader();
  loader.load(skin, (picture) => (shared.peopleSkin.value = picture));
  loader.load(marks, (picture) => (shared.peopleMarks.value = picture));
}

export const bodyOf = (hair) => bodies[kinds[hair]?.body];
export const bodyNameOf = (hair) => kinds[hair]?.body;

export function startBodies() {
  rowsUsed = 0;
  for (const name in kinds) {
    for (const { mesh } of kinds[name].levels) {
      mesh.count = 0;
    }
  }
}

// Adds one body. `turns` has x, y, z and w for each bone, and `places` where each joint is, in metres.
export function addBody(hair, level, matrix, turns, places, joints, openLeft, openRight, tone, linen, seed) {
  if (rowsUsed === MOST_BODIES) {
    return;
  }
  const { mesh, person, tone: tones } = kinds[hair].levels[Math.min(level, LEVELS - 1)];
  const copy = mesh.count++;
  mesh.setMatrixAt(copy, matrix);
  person.setXYZW(copy, rowsUsed, openLeft, openRight, linen);
  tones.setXYZW(copy, tone.r, tone.g, tone.b, seed);
  let at = rowsUsed * NUMBERS_IN_A_ROW;
  for (let bone = 0; bone < BONE_COUNT; bone++) {
    const x = turns[bone * 4];
    const y = turns[bone * 4 + 1];
    const z = turns[bone * 4 + 2];
    const w = turns[bone * 4 + 3];
    const [jointX, jointY, jointZ] = joints[bone];
    // Where the bone takes the middle of the body, so that the graphics card needs no joints.
    const a = y * jointZ - z * jointY + w * jointX;
    const b = z * jointX - x * jointZ + w * jointY;
    const c = x * jointY - y * jointX + w * jointZ;
    rows[at++] = x;
    rows[at++] = y;
    rows[at++] = z;
    rows[at++] = w;
    rows[at++] = places[bone * 3] - jointX - 2 * (y * c - z * b);
    rows[at++] = places[bone * 3 + 1] - jointY - 2 * (z * a - x * c);
    rows[at++] = places[bone * 3 + 2] - jointZ - 2 * (x * b - y * a);
    rows[at++] = 0;
  }
  rowsUsed++;
}

function sendOnly(numbers, count) {
  numbers.clearUpdateRanges();
  numbers.addUpdateRange(0, count * numbers.itemSize);
  numbers.needsUpdate = true;
}

export function finishBodies() {
  for (const name in kinds) {
    for (const { mesh, person, tone } of kinds[name].levels) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) {
        sendOnly(mesh.instanceMatrix, mesh.count);
        sendOnly(person, mesh.count);
        sendOnly(tone, mesh.count);
      }
    }
  }
  rowPicture.needsUpdate = rowsUsed > 0;
}
