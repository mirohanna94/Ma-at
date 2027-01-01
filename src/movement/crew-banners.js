// Crews on the map. Each walks from its city to its work under its own banner, and walks home again afterwards. They set
// off once the orders have been given, not while the pharaoh is still moving banners about on the wall.
import { CanvasTexture, DoubleSide, Group, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { addMesh, box, cylinder, paintedMaterial } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { homeOfGod } from "../gods/faith.js";
import { lerp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { quayEdge, riverHalfWidth } from "../map/river-shape.js";
import { ordersGiven } from "../rules/changed-orders.js";
import { bannerSize, MARCHING } from "../rules/city-crews.js";
import { cityColour, paletteOf } from "../regalia/store.js";
import { state } from "../rules/state.js";
import { isGuildTask } from "../guilds/guild-tasks.js";
import { isShop } from "../rules/workshops.js";
import { CITIES } from "../text/cities.js";
import { EMBLEMS } from "../text/city-crews.js";

const GROUPS = 2; // of a hundred people, drawn as three each
const SPEED = 8;
const BANNER_SIZE = 1.25;

let game = null;
let onTheMap = new Map(); // crew id → { place, home, walkers }
const banners = new Map(); // crew id → { group, cloth, god }

// Where each crew is on the map, in the order that they stand in at each place.
export function crewsOnTheMap() {
  const crews = state.cityCrews || [];
  const fresh = game !== state;
  if (fresh) {
    game = state;
    onTheMap = new Map();
  }
  for (const crew of crews) {
    const known = onTheMap.get(crew.id);
    // Specialists work in their own city, so they never set out.
    const place =
      crew.place === MARCHING || isShop(crew.place) || isGuildTask(crew.place) ? null : crew.place;
    if (!known) {
      if (place && (fresh || ordersGiven())) {
        onTheMap.set(crew.id, { crew, place, walkers: [], arrived: fresh });
      }
    } else if (crew.place === MARCHING) {
      onTheMap.delete(crew.id); // gone with the army's boats
    } else if (ordersGiven()) {
      known.place = place; // none is the way home
    }
  }
  for (const [id, { crew }] of onTheMap) {
    if (!crews.includes(crew)) {
      onTheMap.delete(id);
    }
  }
  return [...onTheMap.values()];
}

export const GROUPS_IN_A_CREW = GROUPS;

const homeX = (crew) => CITY_SPOTS[crew.city].x;
export function homeSpot(crew, member) {
  const x = homeX(crew) + (member - 2.5) * 0.3;
  return [x, riverZ(x) + CITY_SPOTS[crew.city].s * (quayEdge(x, CITY_SPOTS[crew.city].s) + 1.6), 0];
}

// One step along the bank. It follows the river, and crosses it only if the work is on the other side.
export function stepAlongRiver(walker, goalX, goalZ, seconds) {
  const far = goalX - walker.x;
  if (Math.abs(far) < 3) {
    return false;
  }
  const step = Math.sign(far) * Math.min(Math.abs(far), SPEED * seconds);
  const side = Math.sign(goalZ - riverZ(goalX));
  const bank = walker.z - riverZ(walker.x);
  const x = walker.x + step;
  const path = side * (riverHalfWidth(x) + 1.1);
  walker.z = riverZ(x) + lerp(bank, path, Math.min(1, seconds * 1.6));
  walker.x = x;
  return true;
}

export function crewIsHome(id) {
  onTheMap.delete(id);
}

const textures = {};
function clothTexture(emblem, colour, more = [colour, "#8c2413"]) {
  const key = emblem + colour + more;
  if (!textures[key]) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 160;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#f7ecd2";
    pen.fillRect(0, 0, 128, 160);
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 128, 12);
    pen.fillRect(0, 128, 128, 32);
    pen.fillStyle = more[0];
    pen.fillRect(0, 12, 128, 5);
    pen.fillRect(0, 138, 128, 9);
    pen.fillStyle = more[1];
    pen.strokeStyle = more[1];
    pen.lineWidth = 2;
    pen.textAlign = "center";
    pen.font = "100px Glyph";
    pen.fillText(emblem, 64, 106);
    pen.strokeText(emblem, 64, 106);
    textures[key] = new CanvasTexture(canvas);
    textures[key].colorSpace = SRGBColorSpace;
  }
  return textures[key];
}

function bannerOf(crew) {
  const god = homeOfGod(crew.city);
  // A town that loves the pharaoh dyes its stripes in the pharaoh's colour.
  const own = paletteOf(cityColour(crew.city)?.is);
  let banner = banners.get(crew.id);
  if (!banner) {
    const group = new Group();
    addMesh(cylinder(0.022, 0.028, 1.75, "#7a4a1c", 0, 0.87, 0, 6), paintedMaterial, 0, 0, 0, 0, group);
    addMesh(box(0.62, 0.035, 0.035, "#7a4a1c", 0, 1.68, 0), paintedMaterial, 0, 0, 0, 0, group);
    const cloth = addMesh(
      new PlaneGeometry(0.56, 0.7),
      new MeshLambertMaterial({ side: DoubleSide }),
      0,
      1.31,
      0.03,
      0,
      group,
    );
    group.scale.setScalar(BANNER_SIZE);
    world.add(group);
    banner = { group, cloth, god: null, city: null, own: null };
    banners.set(crew.id, banner);
  }
  // It changes when the city turns to another god, and in another game the same number can be another city's crew.
  if (banner.god !== god || banner.city !== crew.city || banner.own !== own) {
    banner.own = own;
    banner.god = god;
    banner.city = crew.city;
    banner.cloth.material.map = clothTexture(
      EMBLEMS[CITIES[crew.city].id],
      ...(own ? [own.stone, own.others] : [CITIES[god].flag]),
    );
    banner.cloth.material.needsUpdate = true;
  }
  return banner;
}

// Beside the first of them, wherever they are.
export function drawBanners(crews, time) {
  for (const { group } of banners.values()) {
    group.visible = false;
  }
  for (const { crew, walkers } of crews) {
    const [bearer] = walkers;
    if (bearer && bearer.x != null) {
      const { group, cloth } = bannerOf(crew);
      group.visible = true;
      // In the fields everybody is smaller (people.js), so the banner is as well.
      group.scale.setScalar(BANNER_SIZE * bannerSize(crew) * (1 - 0.5 * (bearer.farming ?? 0)));
      group.position.set(bearer.x - 0.3, bearer.walking ? 0.12 : 0.05, bearer.z - 0.12);
      group.rotation.z = bearer.walking ? Math.sin(time * 9 + crew.id) * 0.05 : 0;
      cloth.rotation.x = Math.sin(time * 1.7 + crew.id) * 0.05 - 0.04;
    }
  }
}
