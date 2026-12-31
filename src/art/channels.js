// The side channels that bring water to the cities, and how they dry up.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial } from "three";
import { cityCovers } from "./great-city.js";
import { tint } from "./seasons.js";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { floodWater, waterMaterial } from "./water.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { channelOffset, fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { state } from "../rules/state.js";

export const channels = {};

export function animateChannels(seconds) {
  const game = state;
  for (const key in channels) {
    const channel = channels[key];
    const city = game.cities[key];
    const water = city.water ?? 1;
    channel.lv = lerp(channel.lv, water, seconds * 0.7);
    // Once the city has been built over it, no piece of it is left lying beside the houses.
    const showBeds = floodWater.material.opacity < 0.45 && !cityCovers(channel.x, channel.z);
    channel.bed.visible = showBeds;
    channel.wat.visible = channel.lv > 0.03 && showBeds;
    channel.wat.material.opacity = 0.94 * clamp(channel.lv * 2.2, 0, 1);
    channel.wat.material.color
      .set("#357478")
      .lerp(tint.set("#7f8f4a"), clamp(1.1 - channel.lv * 1.6, 0, 0.8));
    channel.dead.material.opacity = clamp(1 - channel.lv * 1.5, 0, 0.96);
    channel.dead.visible = channel.dead.material.opacity > 0.02;
    channel.bed.material.color.set("#a8804c").lerp(tint.set("#e0bd84"), clamp(1 - channel.lv * 2, 0, 1));
  }
}

export function buildChannels() {
  for (const cityIndex of RIVERSIDE_CITIES) {
    const spot = CITY_SPOTS[cityIndex];
    const channelStrip = (halfWidth, height, look, fromX, toX, centreAt) => {
      const parts = [];
      const parts2 = [];
      for (let i = 0; i <= 44; i++) {
        const x = lerp(fromX, toX, i / 44);
        const centre = centreAt(x);
        parts.push(x, height, centre - halfWidth(x), x, height, centre + halfWidth(x));
        if (i < 44) {
          const at = i * 2;
          parts2.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
        }
      }
      const shape = new BufferGeometry();
      shape.setAttribute("position", new Float32BufferAttribute(parts, 3));
      shape.setIndex(parts2);
      shape.computeVertexNormals();
      const mesh = new Mesh(shape, look);
      mesh.receiveShadow = true;
      world.add(mesh);
      return mesh;
    };
    const middleAt = (x) => riverZ(x) + spot.s * channelOffset(cityIndex, x);
    const bed = channelStrip(
      (x) =>
        Math.max(
          0.02,
          ((fieldEdge(x) - riverHalfWidth(x)) / 2) * clamp((3.6 - Math.abs(x - spot.x)) / 0.9, 0, 1),
        ),
      0.092,
      new MeshStandardMaterial({
        color: "#dcb57a",
        transparent: true,
        opacity: 0,
        roughness: 1,
        side: DoubleSide,
        depthWrite: false,
      }),
      spot.x - 3.6,
      spot.x + 3.6,
      (x) => riverZ(x) + (spot.s * (fieldEdge(x) + riverHalfWidth(x))) / 2,
    );
    const water2 = channelStrip(
      () => 0.4,
      0.1,
      wearDown(material("#a8804c", { side: DoubleSide })),
      spot.x - 3.3,
      spot.x + 3.3,
      middleAt,
    );
    const water = waterMaterial();
    water.color.set("#357478");
    const dead = channelStrip(() => 0.32, 0.112, water, spot.x - 3.25, spot.x + 3.25, middleAt);
    dead.renderOrder = 1;
    channels[cityIndex] = {
      dead: bed,
      bed: water2,
      wat: dead,
      lv: 1,
      x: spot.x,
      z: middleAt(spot.x),
      s: spot.s,
    };
  }
}
