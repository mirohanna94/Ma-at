// Stone that was cut and laid by hand, for the pyramids and what stands round them: courses of blocks, each with a shade and a
// tilt of its own, white limestone that the wind has browned at the foot, and red granite left rough. It's all worked out from
// where a place is in the model, so a pyramid that is still being built, or has fallen in, has the same blocks.
import { material } from "./shapes.js";
import { grainPicture } from "./worn.js";

export const COURSE = 0.1; // how high a row of blocks is

/** Where the blocks of a row meet: every `length`, moved along by `shift` of a length. */
export const blocksOf = (row) => ({ length: 0.17 + 0.03 * ((row * 3) % 4), shift: (row * 0.37) % 1 });

const NAMES = "varying vec3 stonePlace;\n";
const HELPERS = `
uniform sampler2D grainPicture;
float stoneChance(vec3 at) { return fract(sin(dot(at, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
vec3 stoneTilt = vec3(0.0);
`;
const BLOCKS = `#include <color_fragment>
{
  vec3 facing = abs(normalize(cross(dFdx(stonePlace), dFdy(stonePlace))));
  bool level = facing.y > 0.9;
  bool alongZ = facing.x > facing.z;
  vec2 at = level ? stonePlace.xz : vec2(alongZ ? stonePlace.z : stonePlace.x, stonePlace.y);
  float side = level ? 5.0 : alongZ ? sign(stonePlace.x) : 3.0 * sign(stonePlace.z);
  float dots = max(length(dFdx(stonePlace)), length(dFdy(stonePlace)));
  vec3 own = diffuseColor.rgb;
  float granite = smoothstep(1.8, 2.05, own.r / max(own.g, 0.001));
  float pale = max(granite, smoothstep(0.33, 0.39, own.b / max(own.r, 0.001)));
  float laid = max(pale, 1.0 - smoothstep(0.3, 0.42, facing.y)); // blown sand has no blocks in it

  float high = at.y / ${COURSE.toFixed(3)} + (level ? 0.0 : 0.002);
  float row = floor(high);
  float count = mod(row, 100.0);
  float length_ = 0.17 + 0.03 * mod(count * 3.0, 4.0);
  float along = at.x / length_ + fract(count * 0.37);
  vec3 block = vec3(floor(along), row, side);
  float each = stoneChance(block);
  float other = stoneChance(block + 7.3);
  vec2 inBlock = vec2(fract(along), fract(high));
  vec2 edge = min(inBlock, 1.0 - inBlock) * vec2(length_, ${COURSE.toFixed(3)});

  float cloud = texture2D(grainPicture, at * 0.21 + side * 0.17).r - 0.5;
  float mottle = texture2D(grainPicture, at * 0.9 + each).g - 0.5;
  float speck = texture2D(grainPicture, at * 3.1).b - 0.5;
  float fine = 1.0 - smoothstep(0.006, 0.02, dots);

  // Each block came from another part of the quarry: most are white, some yellower and a few grey.
  vec3 stone = own * (0.9 + 0.16 * each);
  stone = mix(stone, own * vec3(0.98, 0.86, 0.66), smoothstep(0.72, 0.98, other) * 0.75);
  stone = mix(stone, own * vec3(0.82, 0.82, 0.86), smoothstep(0.2, 0.02, other) * 0.55);
  stone *= 1.0 + cloud * 0.16 + (mottle * 0.13 + speck * 0.05) * fine;
  // The wind has rubbed the lowest rows brown, and rain has run down from the joints.
  if (!level) {
    float ragged = stonePlace.y + cloud * 0.9 + (each - 0.5) * 0.16;
    stone *= mix(vec3(1.0), vec3(0.93, 0.78, 0.56), smoothstep(0.85, 0.0, ragged) * 0.75);
    float run = texture2D(grainPicture, vec2(at.x * 1.3, at.y * 0.1 + 0.3)).g;
    stone *= mix(vec3(1.0), vec3(0.86, 0.76, 0.62), smoothstep(0.54, 0.78, run) * 0.6);
  }
  // Granite is left as it came from the quarry, in fat red blocks with black and pink in them.
  float grit = texture2D(grainPicture, at * 2.3).b;
  vec3 red = own * (0.72 + 0.42 * each) * (1.0 + mottle * 0.3);
  red = mix(red, vec3(0.1, 0.06, 0.06), step(0.8, grit) * 0.4 * fine);
  red = mix(red, vec3(0.8, 0.5, 0.4), step(grit, 0.16) * 0.4 * fine);
  stone = mix(stone, red, granite);

  // The upper edge of a block catches the light, and the joint under it is dark. Far away only the rows are left.
  float rows = 1.0 - smoothstep(0.022, 0.05, dots);
  float ends = 1.0 - smoothstep(0.012, 0.034, dots);
  float wide = mix(0.0032, 0.008, granite);
  vec2 joint = 1.0 - smoothstep(vec2(wide), vec2(wide + dots * 1.1), edge);
  joint *= vec2(ends, rows) * mix(1.0, 0.62, smoothstep(0.004, 0.03, dots));
  float dark = max(joint.x * 0.8, joint.y);
  float lip = smoothstep(0.7, 0.93, inBlock.y) - smoothstep(0.3, 0.0, inBlock.y);
  stone *= 1.0 + lip * rows * (level ? 0.0 : mix(0.055, 0.16, granite));
  stone *= mix(vec3(1.0), vec3(0.62, 0.51, 0.39), dark);
  diffuseColor.rgb = mix(own * (1.0 + cloud * 0.25 + mottle * 0.2), stone, laid);

  vec2 round = (inBlock - 0.5) * granite * 0.5;
  stoneTilt = (vec3(each, other, fract(each * 7.7)) - 0.5) * 0.17 * laid * ends;
  stoneTilt += (alongZ ? vec3(0.0, round.y, round.x) : vec3(round.x, round.y, 0.0)) * ends;
}`;
const TILTED = `#include <normal_fragment_begin>
normal = normalize(normal + stoneTurn * stoneTilt);`;

function layBlocks(look) {
  look.onBeforeCompile = (shader) => {
    shader.uniforms.grainPicture = { value: grainPicture() };
    shader.vertexShader =
      NAMES +
      "varying mat3 stoneTurn;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        () => "#include <begin_vertex>\nstonePlace = position;\nstoneTurn = mat3(modelViewMatrix);",
      );
    shader.fragmentShader =
      NAMES +
      "varying mat3 stoneTurn;\n" +
      HELPERS +
      shader.fragmentShader
        .replace("#include <color_fragment>", () => BLOCKS)
        .replace("#include <normal_fragment_begin>", () => TILTED);
  };
  look.customProgramCacheKey = () => "cut stone";
  return look;
}

export const cutStone = layBlocks(material("#ffffff", { vertexColors: true, roughness: 0.88 }));
