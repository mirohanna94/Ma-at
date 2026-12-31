// Grass and crops along the river.
import { DoubleSide, Float32BufferAttribute } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addCopies, material, models } from "./shapes.js";
import { addRiverStrip } from "./water.js";
import { wearDown } from "./worn.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { channelOffset, fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { scatter } from "../map/scatter.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { inHippoPool } from "../map/waters.js";

// Meadow along the river: lush in some places and thin in others, and its outer edge creeps out over the sand. `outer` is which
// end of the strip that edge is.
const MEADOW = `
{
  float cloud = texture2D(grainPicture, meadowAt.xy * 0.19 + 0.2).r - 0.5;
  float mottle = texture2D(grainPicture, meadowAt.xy * 0.83 + 0.31).g - 0.5;
  float fine = texture2D(grainPicture, meadowAt.xy * 3.1).g - 0.5;
  float speck = texture2D(grainPicture, meadowAt.xy * 4.7).b - 0.5;
  float lush = cloud * 1.5 + mottle * 0.9;
  vec3 green = diffuseColor.rgb;
  diffuseColor.rgb = mix(green * vec3(0.66, 0.86, 0.62), green * vec3(1.3, 1.16, 0.95), smoothstep(-0.45, 0.45, lush));
  diffuseColor.rgb *= 1.0 + mottle * 0.35 + fine * 0.55 + speck * 0.3;
  float inside = meadowAt.z + cloud * 0.5 + mottle * 0.3 + fine * 0.2;
  float thin = smoothstep(0.55, 0.2, inside);
  diffuseColor.rgb = mix(diffuseColor.rgb, green * vec3(1.55, 1.25, 1.0), thin * 0.6);
  diffuseColor.a *= smoothstep(0.08, 0.3, inside);
}`;
function meadow(look, outer) {
  const worn = look.onBeforeCompile;
  look.transparent = true;
  look.onBeforeCompile = (shader, renderer) => {
    worn(shader, renderer);
    shader.vertexShader =
      "varying vec3 meadowAt;\nattribute float inward;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "meadowAt = vec3(position.xz, inward);\n#include <project_vertex>",
      );
    shader.fragmentShader =
      "varying vec3 meadowAt;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        () => MEADOW + "\n#include <roughnessmap_fragment>",
      );
  };
  look.customProgramCacheKey = () => "meadow";
  look.outer = outer;
  return look;
}
export const grassLooks = [0, 1].map((outer) =>
  meadow(wearDown(material("#5d7a35", { side: DoubleSide }), { strength: 1.3 }), outer),
);
// How far each corner of a strip is from its outer edge.
function giveInward(strip) {
  const { position } = strip.geometry.attributes;
  const wide = (i) => Math.abs(position.getZ(i) - position.getZ(i % 2 ? i - 1 : i + 1));
  const inward = Array.from({ length: position.count }, (_, i) =>
    i % 2 === strip.material.outer ? 0 : wide(i),
  );
  strip.geometry.setAttribute("inward", new Float32BufferAttribute(inward, 1));
  strip.renderOrder = -1; // it's see-through at its edge, and lies below everything else that is
}

let grassStrips;
export const cropSpots = [];
export let crops;

// North of this the whole land is green, and the ground itself is coloured (ground.js).
const STRIPS_FROM = -4;

// Four small plants where there was a big one.
const fourOf = (plant) =>
  mergeGeometries(
    [
      [-0.24, -0.22],
      [0.25, -0.26],
      [-0.27, 0.25],
      [0.22, 0.24],
    ].map(([x, z], i) =>
      plant
        .clone()
        .scale(0.5, 0.5, 0.5)
        .rotateY(i * 1.4)
        .translate(x, 0, z),
    ),
  );

export function buildFields() {
  grassStrips = [
    addRiverStrip(
      (x) => -fieldEdge(x),
      (x) => -riverHalfWidth(x) - 0.3,
      0.085,
      grassLooks[0],
      STRIPS_FROM,
      97,
      215,
    ),
    addRiverStrip(
      (x) => riverHalfWidth(x) + 0.3,
      (x) => fieldEdge(x),
      0.085,
      grassLooks[1],
      STRIPS_FROM,
      97,
      215,
    ),
  ];
  grassStrips.forEach(giveInward);
  for (const [field, fromX, toX] of [
    ["delta", -20, -9],
    ["middle", 31.5, 39.5],
    ["thebes", 55.7, 63.7],
  ]) {
    for (let x = fromX; x < toX; x += 0.62) {
      for (const side of [-1, 1]) {
        for (let z = riverHalfWidth(x) + 0.65; z < fieldEdge(x) - 0.15; z += 0.62) {
          if (!(
            scatter() < 0.12 ||
            RIVERSIDE_CITIES.some(
              (cityIndex) =>
                CITY_SPOTS[cityIndex].s === side &&
                Math.abs(x - CITY_SPOTS[cityIndex].x) < 3.2 &&
                Math.abs(z - channelOffset(cityIndex, x)) < 0.42,
            )
          )) {
            const spot = [x + scatter() * 0.2, 0.08, riverZ(x) + side * z, 0.62, scatter() * 3, field];
            if (inHippoPool(spot[0], spot[2]) > 1.25) {
              cropSpots.push(spot);
            }
          }
        }
      }
    }
  }
  crops = ["wheatA", "wheatB"].map((item) =>
    addCopies(
      fourOf(models[item]),
      material("#ffffff", {
        vertexColors: true,
      }),
      cropSpots,
      false,
    ),
  );
}
