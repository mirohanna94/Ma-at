// The people's bodies, hair and clothes: shapes in three sizes of detail, bent on the graphics card. What each person
// wears comes from src/movement/looks.js. Everything on one person bends with the same bones.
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
const parts = {}; // for each body, way of wearing hair and piece of clothing, one mesh for every level of detail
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
  attribute vec4 bones, holds, paint, person, tone, looks, opened;
  uniform highp sampler2D peopleRows;
  varying vec4 vPaint;
  varying vec4 vTone;
  varying vec2 vPicture;
  varying float vLinen;
  varying float vStyle;
  varying vec3 vStands;
  vec3 turned(vec4 turn, vec3 at) {
    return at + 2.0 * cross(turn.xyz, cross(turn.xyz, at) + turn.w * at);
  }
  void bendBody(inout vec3 place, inout vec3 facing) {
    place += opened.xyz * OPEN_REACH * (place.x > 0.0 ? person.y : person.z);
    // Stout people reach further out everywhere, their clothes too, and thin people less far.
    place += facing * abs(opened.w) * looks.x * 0.075;
    // Skin under the clothes is pulled in. The arms never are.
    if (opened.w > 0.0) {
      place -= facing * 0.03 * smoothstep(looks.y, looks.y + 0.03, place.y) *
        (1.0 - smoothstep(looks.z - 0.03, looks.z, place.y));
    }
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

// What each part is made of, as the shapes give it: 0 skin, 1 linen, 2 a painted belt, 3 hair, 4 eyes, 5 leather, 6 a collar
// of beads. `vStyle` is for skin 1 with a stubbly chin, 2 with a shaved head, 4 with grey hair, added up. For hair it is 1 with
// curls and 0 with strands. For cloth it is the pattern, plus 4 for every step along the colours of it.
const COLOUR = `
  {
    vec3 colour = vPaint.rgb;
    int madeOf = int(vPaint.w * 255.0 / 40.0 + 0.5);
    if (madeOf == 0) {
      vec3 marks = texture2D(peopleMarks, vPicture).rgb;
      colour = vTone.rgb * texture2D(peopleSkin, vPicture).rgb / 0.8;
      float style = floor(vStyle + 0.5);
      bool grey = style > 3.5;
      style = mod(style, 4.0);
      vec3 hair = grey ? vec3(0.42, 0.40, 0.37) : vec3(0.028, 0.020, 0.016);
      float shaved = style > 1.5 ? smoothstep(eyeHeight + 0.03, eyeHeight + 0.036, vStands.y) : 0.0;
      shaved = style > 1.5 && vStands.z < 0.02 ? 1.0 : shaved;
      colour = mix(colour, hair, marks.r * 0.93 * (1.0 - shaved * 0.88));
      colour = mix(colour, vec3(0.015, 0.012, 0.012), marks.g * 0.8);
      colour = mix(colour, hair, mod(style, 2.0) * marks.b * 0.55);
      peopleRoughness = 0.62;
    } else if (madeOf == 1) {
      float folds = 0.955 + 0.045 * sin(vPicture.x * 96.0 + sin(vPicture.y * 3.0 + vTone.w * 9.0) * 2.0);
      colour *= vTone.rgb * linen * folds * vLinen;
      float pattern = mod(floor(vStyle + 0.5), 4.0);
      float wanted = floor((vStyle + 0.5) / 4.0);
      vec3 dye = wanted < 0.5 ? vec3(0.34, 0.06, 0.035) : wanted < 1.5 ? vec3(0.05, 0.10, 0.25)
        : wanted < 2.5 ? vec3(0.04, 0.20, 0.17) : vec3(0.48, 0.26, 0.05);
      float down = vPicture.y;
      if (pattern > 2.5) {
        // A net of beads over the linen.
        vec2 net = vec2(vPicture.x * 18.0, down * 15.0);
        vec2 lines = abs(fract(vec2(net.x + net.y, net.x - net.y)) - 0.5);
        float beads = smoothstep(0.38, 0.44, max(lines.x, lines.y));
        colour = mix(colour, dye, beads * step(0.06, down) * 0.85);
      } else if (pattern > 1.5) {
        colour = mix(colour, dye, step(0.72, fract(vPicture.x * 22.0)) * step(0.001, down) * 0.8);
      } else if (pattern > 0.5) {
        float hem = step(0.62, down) * step(fract(down * 11.0), 0.5);
        colour = mix(colour, dye, hem * 0.85);
      }
      colour = mix(colour, vec3(0.36, 0.26, 0.17), smoothstep(0.3, 1.0, vPicture.y) * 0.16);
    } else if (madeOf == 3) {
      float rows = vPicture.y * 13.0;
      float curls = 0.55 + 0.9 * abs(sin(vPicture.x * 75.0 + floor(rows) * 1.57)) * sin(fract(rows) * 3.1416);
      float strands = 0.85 + 0.35 * sin(vPicture.x * 340.0);
      colour = vTone.rgb * (vStyle > 0.5 ? curls : strands);
    } else if (madeOf == 4) {
      colour = vec3(0.05, 0.035, 0.03);
    } else if (madeOf == 5) {
      colour *= vTone.rgb;
    } else if (madeOf == 6) {
      float row = floor(vPicture.y * 5.0);
      colour = row < 0.5 ? vec3(0.60, 0.36, 0.07) : row < 1.5 ? vec3(0.05, 0.12, 0.32)
        : row < 2.5 ? vec3(0.42, 0.06, 0.04) : row < 3.5 ? vec3(0.72, 0.66, 0.52) : vec3(0.04, 0.28, 0.24);
      colour *= 0.75 + 0.35 * abs(sin(vPicture.x * 150.0));
      colour = mix(colour, vTone.rgb, vStyle);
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
        vPaint = paint; vTone = tone; vPicture = uv; vLinen = person.w; vStyle = looks.w; vStands = position;`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = bentPlace;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec4 vPaint; varying vec4 vTone; varying vec2 vPicture; varying float vLinen;
        varying float vStyle; varying vec3 vStands;
        const float eyeHeight = EYE_HEIGHT;
        uniform sampler2D peopleSkin, peopleMarks; uniform vec3 linen;
        float peopleRoughness = 0.9;`.replace("EYE_HEIGHT", bodies.man.eye[1].toFixed(4)),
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
  for (const [name, { covers, levels }] of Object.entries(shapesList.parts)) {
    parts[name] = { covers, levels: [] };
    for (const level of levels) {
      const shape = readShape(bytes, level, shapesList);
      const person = eachPerson(shape, "person");
      const tone = eachPerson(shape, "tone");
      const looks = eachPerson(shape, "looks");
      const mesh = new InstancedMesh(shape, look, MOST_BODIES);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.customDepthMaterial = shadow;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      world.add(mesh);
      parts[name].levels.push({ mesh, person, tone, looks });
    }
  }
  const loader = new TextureLoader();
  loader.load(skin, (picture) => (shared.peopleSkin.value = picture));
  loader.load(marks, (picture) => (shared.peopleMarks.value = picture));
}

export function startBodies() {
  rowsUsed = 0;
  for (const name in parts) {
    for (const { mesh } of parts[name].levels) {
      mesh.count = 0;
    }
  }
}

function addPart(name, level, matrix, colour, linen, seed, open, build, low, high, style) {
  const { mesh, person, tone, looks } = parts[name].levels[level];
  const copy = mesh.count++;
  mesh.setMatrixAt(copy, matrix);
  person.setXYZW(copy, rowsUsed, open[1], open[0], linen);
  tone.setXYZW(copy, colour.r, colour.g, colour.b, seed);
  looks.setXYZW(copy, build, low, high, style);
}

// Adds one person. `look` says what they wear (src/movement/looks.js), and `skin` is their own colour. `turns` has x, y, z and
// w for each bone, `places` where each joint is, in metres, and `open` how far each hand is open.
export function addBody(look, detail, matrix, turns, places, joints, open, skin) {
  if (rowsUsed === MOST_BODIES) {
    return;
  }
  const level = Math.min(detail, LEVELS - 1);
  const { body, build, linen, seed, style, wears } = look;
  let [low, high] = [9, 9];
  for (const { part } of wears) {
    const { covers } = parts[part];
    if (covers) {
      low = Math.min(low, covers[0]);
      high = high === 9 ? covers[1] : Math.max(high, covers[1]);
    }
  }
  addPart(body, level, matrix, skin, linen, seed, open, build, low, high, style);
  for (const { part, colour, style: pattern = 0 } of wears) {
    addPart(part, level, matrix, colour, linen, seed, open, build, 9, 9, pattern);
  }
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
  for (const name in parts) {
    for (const { mesh, person, tone, looks } of parts[name].levels) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) {
        sendOnly(mesh.instanceMatrix, mesh.count);
        sendOnly(person, mesh.count);
        sendOnly(tone, mesh.count);
        sendOnly(looks, mesh.count);
      }
    }
  }
  rowPicture.needsUpdate = rowsUsed > 0;
}
