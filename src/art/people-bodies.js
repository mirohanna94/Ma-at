// The people's bodies, hair and clothes: shapes in four sizes of detail, bent on the graphics card. What each person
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
import { WIND, wind } from "./wind.js";

export const BONE_COUNT = 19;
export const MOST_BODIES = 430;
const NUMBERS_IN_A_ROW = BONE_COUNT * 2 * 4;
const LEVELS = 4;
const CLOSE_LEVELS = 2; // this many of them show folds, braids, eyes and sheen; the rest are plain

const LINEN = "#f3ead6";
const METRE = 0.42; // how long a metre is on the map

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
  ...wind,
};

// Waves that run through cloth and hair towards the loose end, from -1 to 1. `at` is a place on somebody who stands still.
const WAVES = `
  float wavesAt(vec3 at, float who) {
    float round_ = at.x * 13.0 + at.z * 9.0 + who * 40.0;
    float down = at.y * 15.0 + windTime * 8.5;
    return 0.62 * sin(down + round_) + 0.38 * sin(down * 1.7 - round_ * 1.9 + 2.0 * sin(windTime * 1.3 + who * 9.0));
  }`;

const BEND = `
  ${WIND}
  ${WAVES}
  attribute vec4 bones, holds, paint, person, tone, looks, opened;
  uniform highp sampler2D peopleRows;
  varying vec4 vPaint;
  varying vec4 vTone;
  varying vec2 vPicture;
  varying float vLinen;
  varying float vStyle;
  varying vec3 vStands;
  varying vec3 vCovered;
  varying float vBlown;
  // How straight up a bone stands, from 1 to -1. The thighs are 13 and 16.
  float uprightness(int bone) {
    vec4 turn = texelFetch(peopleRows, ivec2(bone * 2, int(person.x + 0.5)), 0);
    return 1.0 - 2.0 * (turn.x * turn.x + turn.z * turn.z);
  }
  // How far a gust carries this point, in metres: nothing at a belt or on the head, the most at a hem or the end of a braid.
  float looseness(vec3 at) {
    int is = int(paint.w * 255.0 / 40.0 + 0.5);
    if (is != 1 && is != 3) return 0.0;
    float onHead = 0.0;
    for (int i = 0; i < 4; i++) onHead += int(bones[i] + 0.5) == 4 ? holds[i] : 0.0;
    if (is == 3 || onHead > 0.15) {
      float feather = is == 1 ? smoothstep(1.84, 2.0, at.y) * 0.07 : 0.0;
      return max(feather, 0.25 * pow(clamp((1.68 - at.y) / 0.3, 0.0, 1.0), 1.25));
    }
    // Cloth on the lap of somebody who sits stays there.
    float stood = smoothstep(0.1, 0.8, min(uprightness(13), uprightness(16)));
    float sleeve = 0.03 * smoothstep(0.2, 0.42, abs(at.x)) * step(1.0, at.y);
    return max(sleeve, (0.04 + 0.42 * stood) * pow(clamp((1.0 - at.y) / 0.85, 0.0, 1.0), 1.15));
  }
  vec3 turned(vec4 turn, vec3 at) {
    return at + 2.0 * cross(turn.xyz, cross(turn.xyz, at) + turn.w * at);
  }
  void bendBody(inout vec3 place, inout vec3 facing) {
    vec3 stands = place;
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
    vBlown = 0.0;
    #ifdef USE_INSTANCING
      float loose = windShows > 0.0 ? looseness(stands) : 0.0;
      if (loose > 0.0) {
        // The wind as this person feels it, whichever way they are turned.
        vec3 blows = normalize(downwind * mat3(instanceMatrix));
        float gust = 0.22 + 0.78 * gustAt(instanceMatrix[3].xz);
        // It fills the side that is turned away from it, and presses the other side against the body.
        float lee = mix(0.08, 1.0, smoothstep(-0.55, 0.85, dot(facing, blows)));
        vBlown = min(1.0, loose * 7.0) * gust * windShows;
        float swings = 0.8 + 0.3 * sin(windTime * 3.7 + tone.w * 30.0 - stands.y * 3.0);
        place += blows * loose * lee * gust * swings * windShows;
        // The loose end flaps, and rises a little as it fills.
        float flaps = (0.016 + 0.14 * loose) * (0.3 + 0.7 * lee) * vBlown;
        place += facing * flaps * wavesAt(stands, tone.w);
        place.y += 0.22 * loose * lee * lee * gust * windShows;
      }
    #endif
  }`;

// What each part is made of, as the shapes give it: 0 skin, 1 linen, 2 a painted belt, 3 hair, 4 eyes, 5 leather, 6 a collar
// of beads. On skin, linen and hair the paint holds how much of the sky a point sees. `vStyle` is for skin 1 with a stubbly
// chin, 2 with a shaved head, 4 with grey hair, added up. For hair it is 1 with curls and 0 with braids. For cloth it is the
// pattern, plus 4 for every step along the colours of it.
// `peopleHigh` is how far the surface stands out, in metres: folds, braids and beads. It turns the light, not the shape.
const COLOUR = `
  {
    vec3 colour = vPaint.rgb;
    peopleIs = int(vPaint.w * 255.0 / 40.0 + 0.5);
    if (peopleIs == 0 || peopleIs == 1 || peopleIs == 3) {
      peopleShade = vPaint.r;
      colour = vec3(1.0);
    }
    if (peopleIs == 0) {
      // Skin well under the clothes is left out, so that no knee comes through a dress when somebody kneels.
      if (vCovered.z < 0.5 && vStands.y > vCovered.x + 0.03 && vStands.y < vCovered.y - 0.02) discard;
      vec3 marks = texture2D(peopleMarks, vPicture).rgb;
      vec3 spots = texture2D(peopleSkin, vPicture).rgb / 0.8;
      colour = vTone.rgb * spots;
      float style = floor(vStyle + 0.5);
      bool grey = style > 3.5;
      style = mod(style, 4.0);
      vec3 hair = grey ? vec3(0.42, 0.40, 0.37) : vec3(0.028, 0.020, 0.016);
      float shaved = style > 1.5 ? smoothstep(eyeHeight + 0.03, eyeHeight + 0.036, vStands.y) : 0.0;
      shaved = style > 1.5 && vStands.z < 0.02 ? 1.0 : shaved;
      colour = mix(colour, hair, marks.r * 0.93 * (1.0 - shaved * 0.88));
      colour = mix(colour, vec3(0.015, 0.012, 0.012), marks.g * 0.8);
      colour = mix(colour, hair, mod(style, 2.0) * marks.b * 0.55);
      // Clothes throw shade on the legs below them.
      peopleShade *= 1.0 - 0.5 * smoothstep(vCovered.x - 0.13, vCovered.x, vStands.y) * step(vCovered.x, 5.0) * step(vStands.y, vCovered.x + 0.05);
      peopleRoughness = 0.6;
      #ifdef CLOSE
        // Dusty feet, and skin that shines a little where it is worn smooth.
        float dust = smoothstep(0.42, 0.02, vStands.y) * (0.25 + 0.55 * soft(vStands * vec3(30.0, 18.0, 30.0) + vTone.w * 40.0));
        colour = mix(colour, vec3(0.50, 0.33, 0.17), dust * 0.6);
        peopleRoughness = 0.44 + 0.3 * dust + 0.16 * soft(vStands * 45.0) + marks.r * 0.3;
        peopleHigh = 0.0016 * soft(vStands * 60.0) + 0.002 * dot(spots, vec3(0.33));
      #endif
    } else if (peopleIs == 1) {
      colour = vTone.rgb * linen * vLinen;
      float pattern = mod(floor(vStyle + 0.5), 4.0);
      float wanted = floor((vStyle + 0.5) / 4.0);
      vec3 dye = wanted < 0.5 ? vec3(0.34, 0.06, 0.035) : wanted < 1.5 ? vec3(0.05, 0.10, 0.25)
        : wanted < 2.5 ? vec3(0.04, 0.20, 0.17) : vec3(0.48, 0.26, 0.05);
      float down = vPicture.y;
      if (pattern > 2.5) {
        // A net of beads over the linen.
        vec2 net = vec2(vPicture.x * 18.0, down * 15.0);
        vec2 lines = abs(fract(vec2(net.x + net.y, net.x - net.y)) - 0.5);
        float beads = smoothstep(0.38, 0.44, max(lines.x, lines.y)) * step(0.06, down);
        colour = mix(colour, dye, beads * 0.85);
        peopleHigh += beads * 0.004;
      } else if (pattern > 1.5) {
        colour = mix(colour, dye, step(0.72, fract(vPicture.x * 22.0)) * step(0.001, down) * 0.8);
      } else if (pattern > 0.5) {
        float hem = step(0.62, down) * step(fract(down * 11.0), 0.5);
        colour = mix(colour, dye, hem * 0.85);
      }
      colour = mix(colour, vec3(0.36, 0.26, 0.17), smoothstep(0.3, 1.0, down) * 0.16);
      #ifdef CLOSE
        // Creases that run down the cloth, and on about a third of the pieces the narrow pleats of good linen.
        vec3 at = vStands * vec3(21.0, 4.0, 21.0) + vTone.w * 50.0;
        float creases = soft(at + 0.9 * soft(vStands * 9.0));
        peopleHigh += 0.0065 * creases + 0.0012 * soft(vStands * vec3(70.0, 24.0, 70.0));
        float pleats = vPicture.x * 58.0;
        if (fract(vTone.w * 7.0) < 0.36 && pattern < 1.5) {
          peopleHigh += 0.0045 * abs(sin(pleats * 3.1416)) * fades(pleats);
          colour *= mix(1.0, 0.86 + 0.18 * abs(sin(pleats * 3.1416)), fades(pleats));
        }
        colour *= 0.93 + 0.12 * creases;
      #endif
    } else if (peopleIs == 3) {
      #ifdef CLOSE
        peopleRoughness = 0.66;
        if (vStyle > 0.5) {
          // Rows of small curls, each row half a curl further along.
          float row = vPicture.y * 13.0;
          // Fewer fit round the head near the crown.
          float many = max(4.0, floor(34.0 * sin(min((floor(row) + 0.5) / 13.0 / 0.55, 1.0) * 1.5)));
          vec2 curl = vec2(vPicture.x * many + 0.5 * mod(floor(row), 2.0), row);
          vec2 off = fract(curl) - 0.5;
          float round_ = 1.0 - smoothstep(0.1, 0.62, length(off));
          float seen = fades(vPicture.x * many) * fades(row);
          peopleHigh = 0.011 * round_ * seen;
          colour = vTone.rgb * mix(0.95, 0.45 + 0.95 * round_ + 0.2 * sin(length(off) * 34.0 + atan(off.y, off.x)), seen);
        } else {
          // Braids: every one is two strands over each other, all the way down.
          float braid = vPicture.x * (vPicture.y > 0.24 ? 32.0 : vPicture.y > 0.11 ? 16.0 : 8.0);
          float across = fract(braid) - 0.5;
          float strand = abs(sin((vPicture.y * 30.0 + sign(across) * 0.25 + across * 1.2) * 3.1416));
          float round_ = sqrt(max(0.0, 1.0 - 4.0 * across * across));
          float seen = fades(braid);
          peopleHigh = (0.009 * round_ + 0.003 * strand * round_) * seen;
          colour = vTone.rgb * mix(0.95, 0.3 + 0.75 * round_ + 0.35 * strand, seen);
        }
      #else
        float rows = vPicture.y * 13.0;
        float curls = 0.55 + 0.9 * abs(sin(vPicture.x * 75.0 + floor(rows) * 1.57)) * sin(fract(rows) * 3.1416);
        colour = vTone.rgb * (vStyle > 0.5 ? curls : 0.95);
      #endif
    } else if (peopleIs == 4) {
      float middle = length((vPicture - 0.5) * 0.04);
      colour = mix(vec3(0.03, 0.016, 0.01), vec3(0.62, 0.56, 0.48), smoothstep(0.0058, 0.0068, middle));
      peopleRoughness = 0.25;
    } else if (peopleIs == 5) {
      colour *= vTone.rgb;
      #ifdef CLOSE
        colour *= 0.8 + 0.35 * soft(vStands * 40.0);
        peopleRoughness = 0.55;
      #endif
    } else if (peopleIs == 6) {
      float row = vPicture.y * 5.0;
      colour = row < 1.0 ? vec3(0.60, 0.36, 0.07) : row < 2.0 ? vec3(0.05, 0.12, 0.32)
        : row < 3.0 ? vec3(0.42, 0.06, 0.04) : row < 4.0 ? vec3(0.72, 0.66, 0.52) : vec3(0.04, 0.28, 0.24);
      float bead = abs(sin(vPicture.x * 150.0)) * sin(fract(row) * 3.1416);
      colour *= 0.6 + 0.6 * bead;
      colour = mix(colour, vTone.rgb, vStyle);
      peopleHigh = 0.006 * bead;
      peopleRoughness = 0.35;
    }
    #ifdef CLOSE
      peopleHigh += 0.012 * wavesAt(vStands, vTone.w) * vBlown;
    #endif
    diffuseColor.rgb = colour;
  }`;

const HELPERS = `
  uniform sampler2D peopleSkin, peopleMarks;
  uniform vec3 linen;
  float peopleRoughness = 0.9;
  float peopleHigh = 0.0;
  float peopleShade = 1.0;
  int peopleIs = 0;
  // A thing that repeats is left out once it is finer than the dots of the screen.
  float fades(float repeats) {
    return 1.0 - smoothstep(0.22, 0.5, fwidth(repeats));
  }
  float dice(vec3 at) {
    at = fract(at * 0.3183099 + 0.1);
    at *= 17.0;
    return fract(at.x * at.y * at.z * (at.x + at.y + at.z));
  }
  // Soft random hills, from 0 to 1.
  float soft(vec3 at) {
    vec3 from = floor(at);
    vec3 way = at - from;
    way = way * way * (3.0 - 2.0 * way);
    vec2 o = vec2(0.0, 1.0);
    return mix(
      mix(mix(dice(from), dice(from + o.yxx), way.x), mix(dice(from + o.xyx), dice(from + o.yyx), way.x), way.y),
      mix(mix(dice(from + o.xxy), dice(from + o.yxy), way.x), mix(dice(from + o.xyy), dice(from + 1.0), way.x), way.y),
      way.z);
  }
  // Turns the light as if the surface stood out by \`high\`.
  vec3 raised(vec3 place, vec3 facing, float high, float side) {
    vec3 right = dFdx(place), up = dFdy(place);
    vec3 a = cross(up, facing), b = cross(facing, right);
    float size = dot(right, a) * side;
    vec3 slope = sign(size) * (dFdx(high) * a + dFdy(high) * b);
    return normalize(abs(size) * facing - slope);
  }`;

const RAISE = `
  #include <normal_fragment_maps>
  #ifdef CLOSE
    normal = raised(-vViewPosition, normal, peopleHigh * METRE, faceDirection);
  #endif`;

// Little sky reaches the hollows. Close by, some sunlight also comes through skin and linen at the edge of the shade.
const LIGHTEN = `
  #include <lights_fragment_end>
  reflectedLight.indirectDiffuse *= mix(0.3, 1.0, peopleShade);
  reflectedLight.directDiffuse *= mix(0.72, 1.0, peopleShade);
  reflectedLight.directSpecular *= peopleShade;
  #if defined(CLOSE) && NUM_DIR_LIGHTS > 0
    if (peopleIs < 2) {
      float towards = dot(normal, directionalLights[0].direction);
      float through = max(0.0, (towards + 0.4) / 1.4) - max(0.0, towards);
      vec3 passes = peopleIs == 0 ? vec3(0.42, 0.12, 0.05) : vec3(0.26, 0.21, 0.13);
      reflectedLight.directDiffuse += diffuseColor.rgb * passes * directionalLights[0].color * through * peopleShade * RECIPROCAL_PI;
    }
  #endif`;

function bendVertices(shader, reach) {
  Object.assign(shader.uniforms, shared);
  shader.vertexShader = shader.vertexShader.replace(
    "#include <common>",
    `#include <common>\n${BEND.replace("OPEN_REACH", reach.toFixed(4))}`,
  );
}

function bodyLook(reach, close) {
  const look = new MeshStandardMaterial({ roughness: 0.9, side: DoubleSide });
  if (close) {
    look.defines.CLOSE = "";
  }
  look.onBeforeCompile = (shader) => {
    bendVertices(shader, reach);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 bentPlace = position; vec3 objectNormal = normal; bendBody(bentPlace, objectNormal);
        vPaint = paint; vTone = tone; vPicture = uv; vLinen = person.w; vStyle = looks.w; vStands = position; vCovered = vec3(looks.yz, opened.w > 0.0 ? 0.0 : 1.0);`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = bentPlace;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec4 vPaint; varying vec4 vTone; varying vec2 vPicture; varying float vLinen;
        varying float vStyle; varying vec3 vStands; varying vec3 vCovered; varying float vBlown;
        uniform float windTime;
        ${WAVES}
        const float eyeHeight = ${bodies.man.eye[1].toFixed(4)};
        const float METRE = ${METRE.toFixed(4)};
        ${HELPERS}`,
      )
      .replace("#include <color_fragment>", COLOUR)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = peopleRoughness;")
      .replace("#include <normal_fragment_maps>", RAISE)
      .replace("#include <lights_fragment_end>", LIGHTEN);
  };
  look.customProgramCacheKey = () => (close ? "people-close" : "people");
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
  const looksOfLevels = Array.from({ length: LEVELS }, (_, level) =>
    bodyLook(shapesList.open, level < CLOSE_LEVELS),
  );
  const shadow = shadowLook(shapesList.open);
  for (const [name, { covers, levels }] of Object.entries(shapesList.parts)) {
    parts[name] = { covers, levels: [] };
    for (const [detail, level] of levels.entries()) {
      const shape = readShape(bytes, level, shapesList);
      const person = eachPerson(shape, "person");
      const tone = eachPerson(shape, "tone");
      const looks = eachPerson(shape, "looks");
      const mesh = new InstancedMesh(shape, looksOfLevels[detail], MOST_BODIES);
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
