// Puts Egypt together, moves the camera, and answers the buttons.
import * as THREE from "./three.js";
import {
  TAU,
  allLooks,
  chance,
  clamp,
  copies,
  failed,
  look,
  mix,
  pending,
  shared,
  smooth,
  statuesReady,
} from "./lib.js";
import { Life, birds, smokeLight } from "./life.js";
import { WATER, air, buildLand, buildSky, height, litter, plant, pool, river, valleyTrees } from "./land.js";
import { BEFORE, LASTS, SEASONS, flyover } from "./flyover.js";
import { SPOTS, orders, show, square, standing } from "./thebes.js";
import { place as placeIn, quarter } from "./quarters.js";
import { STREET, home, neighbourhood } from "./homes.js";
import { HALL, buildTemple } from "./temple.js";
import { blockSledge, buildCity, cargoBoat, shrine } from "./city.js";
import {
  cliffTemple,
  coffinSledge,
  fortress,
  giantSledge,
  giants,
  oasis,
  paintersVillage,
  pyramids,
  quarry,
} from "./desert.js";

const $ = (id) => document.getElementById(id),
  phone = matchMedia("(pointer:coarse)").matches,
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Every place: what it looks like from its first view, and the states it can be in
const FATE = {
  new: "In its glory",
  building: "Being built",
  sacked: "Just robbed",
  sand: "Lost to the sand",
};
export const PLACES = [
  {
    id: "season",
    name: "Season change",
    part: "season",
    eye: [-250, 44, -1395],
    at: [-1850, 82, -1160],
    states: { flood: SEASONS.flood.name, growing: SEASONS.growing.name, harvest: SEASONS.harvest.name },
    note: "Three days pass on the way. Pick the season that begins.",
  },
  {
    id: "thebes",
    name: "Tap on Thebes",
    part: "square",
    hour: 16.2,
    eye: [-432, 172, 58],
    at: [-134, 0, 50],
    states: { mine: "Your Thebes", other: "Another pharaoh’s Thebes" },
    note: "Tap a place, and somebody comes out to talk. Each half has room for one guild, and you choose which.",
  },
  {
    id: "temple",
    name: "Giant temple",
    part: "temple",
    eye: [-205, 74, 128],
    at: [60, 10, 2],
    states: { new: FATE.new, building: FATE.building, sacked: FATE.sacked, sand: FATE.sand },
    note: "The size of the real Karnak. The hall has all 134 columns, and the two tallest obelisks are 30 metres.",
  },
  {
    id: "hall",
    name: "Hall of columns",
    part: "temple",
    hour: 10.5,
    eye: [19, 2.6, -1.6],
    at: [60, 8.5, 1.5],
    states: { new: FATE.new, building: FATE.building, sacked: FATE.sacked, sand: FATE.sand },
    walk: true,
    note: "Walk in. The light comes only from the high stone windows, as it did then.",
  },
  {
    id: "city",
    name: "Crowded city",
    part: "city",
    eye: [-60, 82, 540],
    at: [170, -10, 330],
    states: { day: "Any day", festival: "Festival", raided: "After a raid", sand: FATE.sand },
    full: true,
    note: "Every house has a roof somebody lives on. The slider sets how full the city is.",
  },
  {
    id: "street",
    name: "In the streets",
    part: "city",
    eye: [-233, 1.9, 53.5],
    at: [-150, 2.6, 60],
    states: { day: "Any day", festival: "Festival", raided: "After a raid", sand: FATE.sand },
    full: true,
    walk: true,
    note: "The market outside the temple gate, at the height of your own eyes.",
  },
  {
    id: "procession",
    name: "Feast of Amun",
    part: "city",
    set: "festival",
    eye: [-214, 16, 34],
    at: [-96, 3, -3],
    states: { day: "Any day", festival: "Festival", raided: "After a raid", sand: FATE.sand },
    note: "Priests carry the god from his temple to his golden barge, and the whole city comes to see.",
  },
  {
    id: "harbour",
    name: "Harbour",
    part: "city",
    eye: [-392, 24, 74],
    at: [-262, 1, -8],
    states: { day: "Any day", festival: "Festival", raided: "After a raid", sand: FATE.sand },
    note: "Cargo comes off the boats and goes up to the market.",
  },
  {
    id: "cliff",
    name: "Temple under the cliffs",
    part: "cliff",
    hour: 8.4,
    eye: [-1600, 62, 20],
    at: [-1880, 30, -100],
    states: { new: FATE.new, sand: FATE.sand },
    note: "Two terraces cut against the mountain, after Hatshepsut's temple.",
  },
  {
    id: "giants",
    name: "Giants in the rock",
    part: "giants",
    hour: 8.6,
    eye: [-1022, 17, 1602],
    at: [-1112, 15, 1560],
    states: { new: FATE.new, building: FATE.building, sand: FATE.sand },
    note: "Four seated pharaohs, twenty metres tall, cut out of the cliff, after Abu Simbel.",
  },
  {
    id: "fortress",
    name: "Desert fortress",
    part: "fortress",
    eye: [-395, 66, 1424],
    at: [-226, 4, 1552],
    states: { new: "At peace", attacked: "Under attack", sand: FATE.sand },
    note: "After Buhen in Nubia. Soldiers drill inside, and Nubian families live outside the wall.",
  },
  {
    id: "haul",
    name: "Moving a statue",
    part: "quarry",
    hour: 13.8,
    eye: [1346, 17, -418],
    at: [1318, 12, -454],
    follow: "giant",
    states: { new: "At work" },
    note: "172 men on four ropes, as a real tomb painting shows. One man pours water in front so that the sledge slides.",
  },
  {
    id: "quarry",
    name: "Granite quarry",
    part: "quarry",
    eye: [1462, 44, -330],
    at: [1562, 5, -412],
    states: { new: "At work" },
    note: "The great obelisk on the ground was never lifted. One like it still lies at Aswan.",
  },
  {
    id: "village",
    name: "Painters' village",
    part: "village",
    hour: 8.8,
    eye: [-1652, 48, 612],
    at: [-1752, 18, 536],
    states: { new: "Any day" },
    note: "The people who painted the royal tombs lived here. A funeral is passing on the road below.",
  },
  {
    id: "pyramids",
    name: "Pyramids",
    part: "pyramids",
    hour: 8.2,
    eye: [-1560, 72, -980],
    at: [-1850, 50, -1170],
    states: { new: FATE.new, building: FATE.building, sand: "Stripped and worn" },
    note: "White and smooth with a gold tip when they were new, and brown steps once people took the outer stone.",
  },
  {
    id: "oasis",
    name: "Oasis",
    part: "oasis",
    eye: [1392, 28, 692],
    at: [1530, 2, 616],
    states: { new: "Any day" },
    note: "Water, palms, herders, and a long line of donkeys coming in from the valley.",
  },
];
const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas: $("view"),
    antialias: true,
    stencil: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: params.has("still"),
  });
} catch {
  $("wait").textContent = "This browser can't draw in 3D. Try another browser, or a computer.";
  throw new Error("no 3D");
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2("#d9c6a6", 0.0001);
const camera = new THREE.PerspectiveCamera(55, 1, 0.4, 9500),
  sun = new THREE.DirectionalLight("#fff", 3),
  sky = new THREE.HemisphereLight("#9fc0e6", "#c79d6c", 1);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target, sky);
const lamps = Array.from({ length: phone ? 2 : 4 }, () => {
  const l = new THREE.PointLight("#ff9a45", 0, 60, 1.6);
  scene.add(l);
  return l;
});

// ---- parts of the world, made again when their state changes
const parts = {},
  state = {
    season: "flood",
    square: "mine",
    south: "mine",
    north: "mine",
    homes: "open",
    temple: "new",
    city: "day",
    cliff: "new",
    giants: "new",
    fortress: "new",
    quarry: "new",
    village: "new",
    pyramids: "new",
    oasis: "new",
  };
let full = phone ? 0.55 : 0.8;
const makers = {
  square: (s, life) => square(state.city === "sand" || state.city === "raided" ? "gone" : s, life),
  south: (s, life) => guildGround("south", life),
  north: (s, life) => guildGround("north", life),
  homes: (s, life) =>
    state.city === "sand" || state.city === "raided" ? { group: new THREE.Group() } : neighbourhood(life),
  season: () => ({ group: new THREE.Group() }),
  temple: buildTemple,
  city: (s, life) => buildCity(s, life, full),
  cliff: cliffTemple,
  giants,
  fortress,
  quarry,
  village: paintersVillage,
  pyramids,
  oasis,
};
const guildGround = (side, life) =>
  state.city === "sand" || state.city === "raided"
    ? { group: new THREE.Group() }
    : quarter(side, standing(side), life);
const sledShapes = {};
const sled = (kind) =>
  (sledShapes[kind] ??= { block: blockSledge, giant: giantSledge, coffin: coffinSledge, shrine }[kind]());
function make(name) {
  const was = parts[name];
  if (was) {
    scene.remove(was.group);
    was.group.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose();
    });
  }
  const life = new Life(name.length * 97 + 3);
  life.sledges = [];
  const made = makers[name](state[name], life),
    group = new THREE.Group();
  group.add(made.group, life.finish());
  for (const w of made.water || []) group.add(pool(w));
  if (made.trees?.length) plant(made.trees, group);
  const sleds = life.sledges.map((s) => {
    const at = new THREE.Group();
    copies(sled(s.kind), [[0, 0, 0, 0]], at);
    const dx = s.to[0] - s.from[0],
      dz = s.to[2] - s.from[2];
    at.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(s.to[1] - s.from[1], Math.hypot(dx, dz)), "YZX");
    group.add(at);
    at.traverse((m) => (m.castShadow = false));
    return { ...s, at, L: Math.hypot(dx, dz) };
  });
  parts[name] = { ...made, group, life, sleds };
  scene.add(group);
  stale = true;
  if (name === "temple") {
    const h = made.hall;
    shared.uHall.value.set(h ? h.x0 : 0, h ? -h.z : 0, h ? h.x1 : 0, h ? h.z : 0);
    shared.uHallTop.value = h ? h.top : 0;
  }
}
let stale = true;

// ---- the sun, the moon and the colour of the air
let hour = 9.2;
const C = (h) => new THREE.Color(h),
  blend = (list, x) => {
    let k = 0;
    while (k < list.length - 2 && x > list[k + 1][0]) k++;
    const [a, ca] = list[k],
      [b, cb] = list[k + 1];
    return ca.clone().lerp(cb, clamp((x - a) / (b - a)));
  };
const SKY = {
  light: [
    [-0.05, C("#ff7a3a")],
    [0.06, C("#ff9a50")],
    [0.22, C("#ffc890")],
    [0.55, C("#fff0dc")],
  ],
  zenith: [
    [-0.3, C("#05070f")],
    [-0.1, C("#141b38")],
    [0.05, C("#34589a")],
    [0.3, C("#2b68b8")],
    [0.8, C("#1f5fb8")],
  ],
  horizon: [
    [-0.3, C("#0b0f1c")],
    [-0.12, C("#2e2a44")],
    [0.02, C("#c98a68")],
    [0.16, C("#dcbc9a")],
    [0.45, C("#b9c6cf")],
  ],
  glow: [
    [-0.3, C("#0b0f1c")],
    [-0.12, C("#5a3140")],
    [0.02, C("#ff8a42")],
    [0.2, C("#ffd49a")],
    [0.6, C("#f6e8cc")],
  ],
};
let exposure = 1,
  base = 1;
function light() {
  const a = ((hour - 6) / 12) * Math.PI,
    dir = V(Math.cos(a), Math.sin(a) * 0.86, 0.5 * Math.max(0.3, Math.sin(a))).normalize(),
    e = dir.y,
    night = 1 - smooth(-0.14, 0.05, e);
  const moon = e < -0.03;
  const d = moon
    ? V(-0.45, 0.62, 0.5).normalize()
    : V(dir.x, Math.max(dir.y, film ? 0.028 : 0.045), dir.z).normalize();
  shared.uSun.value.copy(d);
  shared.uNight.value = night;
  air.zenith.copy(blend(SKY.zenith, e));
  air.horizon.copy(blend(SKY.horizon, e));
  shared.uGlow.value.copy(blend(SKY.glow, e));
  const L = blend(SKY.light, e),
    power = moon ? 1.15 * smooth(0.03, 0.2, -e) : smooth(-0.03, 0.2, e) * 3.6 + 0.15;
  sun.color.copy(moon ? C("#7e97d8") : L);
  sun.intensity = power;
  air.light.copy(sun.color).multiplyScalar(moon ? 0.12 : clamp(power / 3.6));
  smokeLight()?.copy(air.light).lerp(air.horizon, 0.4);
  scene.fog.color.copy(air.horizon);
  sky.color.copy(air.zenith).lerp(air.horizon, 0.45).multiplyScalar(1.5);
  sky.groundColor
    .copy(L)
    .multiply(C("#a97c50"))
    .multiplyScalar(moon ? 0.12 : 0.35 + 0.5 * smooth(0, 0.4, e));
  if (moon) sky.groundColor.set("#26304e");
  sky.intensity = mix(1.25, 4.2, night);
  base = mix(0.92, 1.95, night);
  stale = true;
}
const shade = { x: 1e9, z: 0, r: 0 };
function shadows() {
  // the sharp part of the shadows follows what you look at
  const low = eye.y - ground(eye.x, eye.z),
    r = clamp(low * 2.4 + 55, 70, 620),
    fx = Math.cos(yaw) * Math.cos(pitch),
    fz = Math.sin(yaw) * Math.cos(pitch),
    x = eye.x + fx * r * 0.62,
    z = eye.z + fz * r * 0.62;
  if (
    !stale &&
    Math.hypot(x - shade.x, z - shade.z) < shade.r * 0.14 &&
    Math.abs(r - shade.r) < shade.r * 0.2
  )
    return;
  stale = false;
  shade.x = x;
  shade.z = z;
  shade.r = r;
  const y = ground(x, z),
    c = sun.shadow.camera;
  sun.target.position.set(x, y, z);
  sun.position.set(x, y, z).addScaledVector(shared.uSun.value, 1500);
  c.left = c.bottom = -r;
  c.right = c.top = r;
  c.near = 200;
  c.far = 2600;
  c.updateProjectionMatrix();
  sun.shadow.normalBias = r / 900;
  renderer.shadowMap.needsUpdate = true;
}

// ---- camera: turn round a place, or walk
const eye = V(...PLACES[0].eye);
let yaw = 0,
  pitch = 0,
  dist = 200,
  walking = false,
  place = PLACES[0],
  flight = null,
  idle = 0,
  touched = false,
  tour = null;
const focus = V(...PLACES[0].at);
function ground(x, z) {
  let y = Math.max(height(x, z), WATER + 0.5);
  if (Math.abs(z) < 12 && x > -236 && x < 0) y = Math.max(y, 0.07);
  if (x > -1884 && x < -1800 && Math.abs(z + 100) < 58) y = 20;
  else if (x <= -1884 && x > -1985 && Math.abs(z + 100) < 58) y = 26.5;
  else if (Math.abs(z + 100) < 5.5 && x > -1800 && x < -1751) y = 14 + 6 * (1 - (x + 1797) / 46);
  return y;
}
const aim = () => {
  const d = focus.clone().sub(eye);
  dist = d.length();
  yaw = Math.atan2(d.z, d.x);
  pitch = Math.asin(d.y / dist);
};
// The temple and the city around it are left to the sand together
function change(part, s) {
  const again = [part];
  state[part] = s;
  const twin = { temple: "city", city: "temple" }[part];
  if (twin && (s === "sand") !== (state[twin] === "sand")) {
    state[twin] = s === "sand" ? "sand" : twin === "city" ? "day" : "new";
    again.push(twin);
  }
  shared.uEmpty.value = state.city === "sand" ? 1 : 0;
  if (part === "city" || part === "temple") again.push("square", "south", "north", "homes");
  if (part === "square") {
    show(s);
    again.push("south", "north");
  }
  again.forEach(make);
  if (part === "square") nameSigns();
}
const setHour = (h) => {
  hour = h;
  $("hour").value = h;
  light();
  clock();
};
function go(id, jump) {
  hush();
  if (id === "thebes" && (state.city === "sand" || state.city === "raided")) change("city", "day");
  if (id === "season" && !params.has("still")) {
    play(state.season);
    try {
      history.replaceState(null, "", "#season");
    } catch {}
    return;
  }
  if (film) stop();
  lens(LENS());
  place = byId[id];
  if (place.set && state[place.part] !== place.set) change(place.part, place.set);
  idle = 0;
  if (hour < 18.3) setHour(place.hour || 15.4);
  walking = !!place.walk;
  const to = V(...place.eye),
    at = V(...place.at),
    narrow = innerWidth / innerHeight < 0.75 && !place.walk;
  if (narrow && id === "thebes") {
    to.set(-196, 236, 500);
    at.set(-136, 0, 104);
  } else if (narrow)
    to.sub(at)
      .multiplyScalar(place.id === "procession" ? 1 : 1.45)
      .add(at);
  if (jump || calm) {
    eye.copy(to);
    focus.copy(at);
    aim();
    flight = null;
  } else {
    const far = eye.distanceTo(to);
    flight = {
      from: eye.clone(),
      to,
      look: focus.clone(),
      at,
      t: 0,
      time: clamp(1.6 + far / 700, 1.8, 5),
      up: clamp(far * 0.16, 0, 330),
    };
  }
  panel();
  try {
    history.replaceState(null, "", "#" + id);
  } catch {}
}
const keys = {};
let stick = { x: 0, y: 0 };
function move(dt, now) {
  if (flight) {
    flight.t += dt / flight.time;
    const t = clamp(flight.t),
      s = t * t * t * (t * (6 * t - 15) + 10);
    eye.lerpVectors(flight.from, flight.to, s);
    eye.y += Math.sin(Math.PI * s) * flight.up;
    focus.lerpVectors(flight.look, flight.at, smooth(0.1, 0.85, t));
    eye.y = Math.max(eye.y, ground(eye.x, eye.z) + (flight.t > 0.9 ? 1.7 : 6 * Math.sin(Math.PI * s) + 1.7));
    aim();
    if (t >= 1) flight = null;
    return;
  }
  const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y,
    r = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x;
  if (f || r) {
    touched = true;
    idle = 0;
    tour = null;
    const v = (walking ? (keys.shift ? 14 : 5.5) : clamp(dist * 0.55, 10, 420)) * dt,
      cx = Math.cos(yaw),
      cz = Math.sin(yaw),
      dx = (cx * f - cz * r) * v,
      dz = (cz * f + cx * r) * v;
    eye.x = clamp(eye.x + dx, -3000, 2300);
    eye.z = clamp(eye.z + dz, -2300, 2400);
    focus.x += dx;
    focus.z += dz;
    if (walking) bump();
  }
  if (walking) {
    const y = ground(eye.x, eye.z) + 1.72 + (f || r ? Math.sin(now * 9) * 0.035 : 0);
    eye.y += (y - eye.y) * Math.min(1, dt * 9);
    focus.set(
      eye.x + Math.cos(yaw) * Math.cos(pitch) * 20,
      eye.y + Math.sin(pitch) * 20,
      eye.z + Math.sin(yaw) * Math.cos(pitch) * 20,
    );
  } else {
    idle += dt;
    const sl = place.follow && !touched && parts[place.part].sleds.find((s) => s.kind === place.follow);
    if (sl) {
      const x = sl.at.position.x - 14;
      focus.x = x;
      eye.x = x + place.eye[0] - place.at[0];
    }
    if (!calm && (!touched || tour)) yaw += dt * 0.014;
    eye.set(
      focus.x - Math.cos(yaw) * Math.cos(pitch) * dist,
      focus.y - Math.sin(pitch) * dist,
      focus.z - Math.sin(yaw) * Math.cos(pitch) * dist,
    );
    const low = ground(eye.x, eye.z) + 2;
    if (eye.y < low) eye.y = low;
  }
  if (tour && !flight && (tour.wait -= dt) < 0) {
    tour.k = (tour.k + 1) % tour.stops.length;
    step();
  }
}
function bump() {
  if (eye.x < HALL.x0 || eye.x > HALL.x1 || Math.abs(eye.z) > HALL.z || state.temple === "sand") return;
  const push = (x, z, r) => {
    const dx = eye.x - x,
      dz = eye.z - z,
      d = Math.hypot(dx, dz);
    if (d < r && d > 0) {
      eye.x = x + (dx / d) * r;
      eye.z = z + (dz / d) * r;
    }
  };
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) push(HALL.x0 + 6 + i * 8.5, s * 5.7, 2.5);
  const s = Math.sign(eye.z) || 1,
    k = Math.round((Math.abs(eye.z) - 13.2) / 5.6),
    i = Math.round((eye.x - HALL.x0 - 4.2) / 5.72);
  if (k >= 0 && k < 7 && i >= 0 && i < 9) push(HALL.x0 + 4.2 + i * 5.72, s * (13.2 + k * 5.6), 1.95);
}

// ---- Thebes, where the city itself is the menu
let spot = null;
const signs = {};
Object.assign(SPOTS, STREET);
for (const id in SPOTS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "sign";
  b.innerHTML = "<span></span>";
  b.firstChild.textContent = SPOTS[id].name;
  b.onclick = () => visit(id);
  $("signs").append(b);
  signs[id] = b;
}
const shown = (id) =>
  spot === "homes" ? SPOTS[id].parent === "homes" && !home.later : !spot && !SPOTS[id].parent;
function nameSigns() {
  for (const id in SPOTS)
    signs[id].firstChild.textContent = id === "mayor" && !SPOTS.mayor.needs() ? "The mayor" : SPOTS[id].name;
  signs.mayor.classList.toggle("needs", SPOTS.mayor.needs());
  for (const side of ["south", "north"])
    signs[side].classList.toggle(
      "needs",
      standing(side).level === "empty" || standing(side).level === "fading",
    );
}
function fly(to, at) {
  const from = eye.clone(),
    far = from.distanceTo(to);
  touched = true;
  if (calm) {
    eye.copy(to);
    focus.copy(at);
    aim();
  } else
    flight = {
      from,
      to,
      look: focus.clone(),
      at,
      t: 0,
      time: clamp(1.1 + far / 160, 1.4, 3.2),
      up: clamp(far * 0.05, 0, 20),
    };
}
function hush() {
  spot = null;
  document.body.classList.remove("talking");
  $("talk").hidden = true;
}
function visit(id) {
  const s = SPOTS[id];
  spot = id;
  const at = V(...s.look),
    to = V(...s.eye);
  if (s.quarter && innerWidth < innerHeight) at.y += 4;
  to.sub(at)
    .multiplyScalar(s.wide && innerWidth < innerHeight ? 1.5 : 0.9)
    .add(at);
  fly(to, at);
  if (s.from && !orders.met[id]) {
    orders.met[id] = shared.uTime.value + 0.7;
    make("square");
  }
  document.body.classList.add("talking");
  speak(s.talk());
}
function speak(t) {
  $("who").textContent = t.who || SPOTS[spot].who;
  $("said").textContent = t.text;
  answers(t.say || [{ say: "Leave them to it.", leave: true }]);
}
function answers(list) {
  $("say").replaceChildren(
    ...list.map((a) => {
      const b = document.createElement("button");
      b.type = "button";
      b.append("“" + a.say + "”");
      if (a.leave || a.plain) b.textContent = a.say;
      if (a.cost) {
        const c = document.createElement("small");
        c.textContent = a.cost;
        b.append(c);
      }
      b.onclick = () => {
        if (a.leave) return leave();
        if (a.change) return remake(a);
        const act = () => {
          a.do?.();
          if (a.do) {
            make(SPOTS[spot].part || "square");
            nameSigns();
          }
          speak(a.next ? a.next() : a.again ? SPOTS[spot].talk() : { who: a.who, text: a.text });
          if (a.do && !a.next && !a.again) back();
        };
        a.veil ? curtain(a, act) : act();
      };
      return b;
    }),
  );
  $("talk").hidden = false;
  $("talk").focus({ preventScroll: true });
}
// A quarter changes behind a dark screen, because years go by. A finished order needs no years
function remake(a) {
  const side = SPOTS[spot].quarter,
    turn = () => {
      Object.assign(standing(side), a.change);
      make(side);
      nameSigns();
      if (a.change.trade) {
        orders.met[side] = shared.uTime.value;
        make("square");
      }
      speak(a.text ? { text: a.text } : SPOTS[side].talk());
      above(side);
    };
  curtain(a, turn);
}
function curtain(a, turn) {
  if (params.has("still")) return turn();
  const v = $("veil");
  v.textContent = a.veil || "";
  v.hidden = false;
  v.offsetWidth;
  v.classList.add("on");
  setTimeout(() => {
    turn();
    setTimeout(
      () => {
        v.classList.remove("on");
        setTimeout(() => (v.hidden = true), 700);
      },
      a.veil ? 900 : 120,
    );
  }, 650);
}
// High enough over the gate to see the whole quarter
const inside = (side, [x, y, z]) => placeIn(side, x, y, z);
function above(side) {
  const [x, y, z] = inside(side, innerWidth < innerHeight ? [-4, 58, -138] : [-34, 46, -122]);
  const to = V(x, y, z),
    at = V(...inside(side, [0, 0, -8]));
  if (calm || params.has("still")) {
    eye.copy(to);
    focus.copy(at);
    aim();
    flight = null;
  } else fly(to, at);
}
// After an order the view draws back a little, so that you see it happen
function back() {
  const at = focus.clone(),
    to = eye.clone().sub(at).multiplyScalar(1.55).add(at);
  to.y += 5;
  fly(to, at);
}
function leave() {
  const up = spot && SPOTS[spot].parent;
  hush();
  if (up) return visit(up);
  go("thebes");
}
// While somebody talks, the picture moves up, so that the words don't cover them
let lift = 0;
function lifted(dt) {
  const talk = $("talk"),
    w = innerWidth,
    h = innerHeight,
    beside = w >= h,
    goal = talk.hidden
      ? 0
      : beside
        ? clamp((talk.offsetWidth - 60) / w, 0, 0.5) * 0.5
        : clamp((talk.offsetHeight - 40) / h, 0, 0.6) * 0.62;
  if (goal === lift) return;
  lift += (goal - lift) * Math.min(1, dt * 4);
  if (Math.abs(goal - lift) < 0.002) lift = goal;
  lift
    ? camera.setViewOffset(w, h, beside ? -lift * w : 0, beside ? 0 : lift * h, w, h)
    : camera.clearViewOffset();
}
const onto = V(0, 0, 0);
function placeSigns() {
  const here = place.id === "thebes" && !film && !flight;
  $("signs").hidden = !here;
  if (!here) return;
  const w = innerWidth,
    h = innerHeight;
  const taken = [];
  for (const id of Object.keys(signs).sort((a, b) => (signs[b].y || 0) - (signs[a].y || 0))) {
    const b = signs[id],
      on = shown(id);
    b.hidden = !on;
    if (!on) continue;
    onto.set(...SPOTS[id].at).project(camera);
    const from = !$("talk").hidden && w >= h ? $("talk").offsetWidth - 60 : 0;
    let x = ((onto.x + 1) / 2) * w,
      y = ((1 - onto.y) / 2) * h;
    if (onto.z > 1) {
      x = x > w / 2 ? 0 : w;
      y = h * 0.45;
    }
    const side = b.offsetWidth / 2 + 10;
    const inside = x > side + from && x < w - side && onto.z < 1;
    x = clamp(x, side + from, w - side);
    y = clamp(y, 150, h - ($("talk").hidden || w >= h ? 170 : $("talk").offsetHeight - 40));
    b.y = y;
    let up = 0;
    const wide = b.offsetWidth / 2 + 4;
    for (let k = 0; k < 6; k++) {
      const hit = taken.find((t) => Math.abs(t.x - x) < t.wide + wide && Math.abs(t.y - (y - up)) < 27);
      if (!hit) break;
      up = y - hit.y + 28;
    }
    taken.push({ x, y: y - up, wide });
    b.style.setProperty("--up", up + "px");
    b.classList.toggle("off", !inside);
    b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
}
function nearestSign(x, y) {
  let best = null,
    far = 120;
  for (const id in signs) {
    if (!shown(id) || signs[id].hidden) continue;
    onto.set(...SPOTS[id].at).project(camera);
    if (onto.z > 1) continue;
    const d = Math.hypot(((onto.x + 1) / 2) * innerWidth - x, ((1 - onto.y) / 2) * innerHeight - y);
    if (d < far) {
      far = d;
      best = id;
    }
  }
  return best;
}

// ---- the flight while a season changes
let film = null;
const LENS = () => (innerWidth < innerHeight ? 66 : 52),
  lens = (v) => {
    if (Math.abs(camera.fov - v) > 0.01) {
      camera.fov = v;
      camera.updateProjectionMatrix();
    }
  };
function play(season) {
  state.season = season;
  if (state.city === "sand" || state.city === "raided") change("city", "day");
  if (state.temple !== "new") change("temple", "new");
  if (state.pyramids !== "new") change("pyramids", "new");
  tour = null;
  walking = false;
  flight = null;
  place = byId.season;
  film = { time: calm ? LASTS : 0, season, drawn: 0 };
  document.body.classList.add("film");
  $("saying").textContent = SEASONS[season].say;
  panel();
  filmed(0);
  exposure = base;
}
function filmed(dt) {
  film.time = Math.min(LASTS, film.time + dt);
  const now = flyover(film.time),
    w = shared.uSeason.value,
    axis = { flood: "x", growing: "y", harvest: "z" };
  w.set(0, 0, 0);
  w[axis[BEFORE[film.season]]] = 1 - now.turned;
  w[axis[film.season]] = now.turned;
  hour = now.hour % 24;
  const was = stale;
  light();
  film.drawn += dt;
  if (film.drawn < (phone ? 0.12 : 0.05)) stale = was;
  else film.drawn = 0;
  eye.copy(now.eye);
  eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 8);
  focus.copy(now.look);
  aim();
  lens(innerWidth < innerHeight ? now.lens * 1.3 : now.lens);
  $("saying").style.opacity = smooth(0.5, 2, film.time) * (1 - smooth(6, 7.5, film.time));
  if (film.time >= LASTS) stop();
}
function stop() {
  film = null;
  idle = 0;
  touched = true;
  document.body.classList.remove("film");
  setHour(clamp(hour, 4.5, 20.5));
  stale = true;
  panel();
}

// ---- the tour of everything
const STOPS = [
  ["temple", "building"],
  ["temple", "new"],
  ["hall", "new"],
  ["procession", "festival"],
  ["city", "festival"],
  ["harbour", "festival"],
  ["cliff", "new"],
  ["village", "new"],
  ["giants", "new"],
  ["giants", "sand"],
  ["fortress", "attacked"],
  ["haul", "new"],
  ["oasis", "new"],
  ["pyramids", "new"],
  ["temple", "sand"],
];
function step() {
  const [id, s] = tour.stops[tour.k];
  const p = byId[id];
  if (state[p.part] !== s) change(p.part, s);
  go(id);
  walking = false;
  tour.wait = 9;
  panel();
}

// ---- buttons
function panel() {
  $("places").innerHTML = PLACES.map(
    (p) => `<button type="button" data-id="${p.id}" aria-pressed="${p === place}">${p.name}</button>`,
  ).join("");
  const on = $("places").querySelector('[aria-pressed="true"]');
  on &&
    $("places").scrollTo({
      left: on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2,
      behavior: calm ? "auto" : "smooth",
    });
  const list = Object.entries(place.states);
  $("states").innerHTML =
    list.length > 1
      ? list
          .map(
            ([k, t]) =>
              `<button type="button" data-state="${k}" aria-pressed="${state[place.part] === k}">${t}</button>`,
          )
          .join("")
      : "";
  $("states").hidden = list.length < 2;
  $("name").textContent = place.name;
  $("note").textContent = place.note;
  $("fullRow").hidden = !place.full;
  $("walk").setAttribute("aria-pressed", walking);
  $("walk").textContent = walking ? "Fly" : "Walk";
  $("tour").setAttribute("aria-pressed", !!tour);
  $("tour").textContent = tour ? "Stop tour" : "Show me everything";
  $("stick").hidden = !(walking && phone);
}
const busy = (fn) => {
  $("busy").hidden = false;
  setTimeout(() => {
    fn();
    $("busy").hidden = true;
  }, 40);
};
$("places").onclick = (e) => {
  const id = e.target.dataset.id;
  if (id) {
    tour = null;
    touched = false;
    go(id);
  }
};
$("states").onclick = (e) => {
  const s = e.target.dataset.state;
  if (s && place.part === "season") {
    busy(() => play(s));
    return;
  }
  if (s && s !== state[place.part]) {
    tour = null;
    busy(() => {
      change(place.part, s);
      panel();
    });
  }
};
$("walk").onclick = () => {
  tour = null;
  walking = !walking;
  touched = true;
  if (walking) {
    flight = null;
    const x = mix(eye.x, focus.x, 0.55),
      z = mix(eye.z, focus.z, 0.55);
    const back = V(x, 0, z);
    if (!place.walk) {
      back.y = ground(x, z) + 1.72;
      flight = {
        from: eye.clone(),
        to: back,
        look: focus.clone(),
        at: V(focus.x, ground(focus.x, focus.z) + 3, focus.z),
        t: 0,
        time: 2.2,
        up: 0,
      };
    }
  } else {
    focus.set(
      eye.x + Math.cos(yaw) * 60,
      ground(eye.x + Math.cos(yaw) * 60, eye.z + Math.sin(yaw) * 60) + 4,
      eye.z + Math.sin(yaw) * 60,
    );
    const to = eye.clone();
    to.y += 45;
    to.x -= Math.cos(yaw) * 40;
    to.z -= Math.sin(yaw) * 40;
    flight = { from: eye.clone(), to, look: focus.clone(), at: focus.clone(), t: 0, time: 1.8, up: 0 };
  }
  panel();
};
$("tour").onclick = () => {
  if (film) stop();
  if (tour) {
    tour = null;
    panel();
  } else {
    tour = { k: 0, stops: STOPS, wait: 0 };
    step();
  }
};
$("hour").oninput = (e) => {
  hour = +e.target.value;
  light();
  clock();
};
const clock = () =>
  ($("hourName").textContent =
    hour < 5.6
      ? "Before dawn"
      : hour < 7
        ? "Dawn"
        : hour < 11
          ? "Morning"
          : hour < 14
            ? "Noon"
            : hour < 16.8
              ? "Afternoon"
              : hour < 18.3
                ? "Sunset"
                : "Night");
$("full").onchange = (e) =>
  busy(() => {
    full = +e.target.value;
    make("city");
  });
$("hide").onclick = () => {
  document.body.classList.toggle("bare");
  $("hide").textContent = document.body.classList.contains("bare") ? "Show buttons" : "Hide buttons";
};
const view = $("view"),
  hands = new Map();
let pinch = 0;
const pressed = { x: 0, y: 0, t: 0 };
view.onpointerdown = (e) => {
  Object.assign(pressed, { x: e.clientX, y: e.clientY, t: performance.now() });
  if (film) {
    film.time = LASTS;
    return;
  }
  view.setPointerCapture(e.pointerId);
  hands.set(e.pointerId, [e.clientX, e.clientY]);
  if (flight) flight = null;
  tour && ((tour = null), panel());
  touched = true;
  view.focus({ preventScroll: true });
};
view.onpointermove = (e) => {
  const was = hands.get(e.pointerId);
  if (!was) return;
  const dx = e.clientX - was[0],
    dy = e.clientY - was[1];
  hands.set(e.pointerId, [e.clientX, e.clientY]);
  if (hands.size === 2) {
    const [a, b] = [...hands.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) dist = clamp((dist * pinch) / d, 8, 2600);
    pinch = d;
    pan(dx / 2, dy / 2);
    return;
  }
  if (e.buttons === 2 || e.shiftKey) return pan(dx, dy);
  const s = walking ? 0.0034 : 0.0042;
  yaw += (walking ? -dx : dx) * s;
  pitch = clamp(pitch + (walking ? dy : -dy) * s, walking ? -1.3 : -1.5, walking ? 1.35 : 0.25);
};
const pan = (dx, dy) => {
  if (walking) return;
  const k = dist * 0.0016,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  focus.x += (s * dx + c * dy) * k;
  focus.z += (-c * dx + s * dy) * k;
  focus.x = clamp(focus.x, -2700, 2200);
  focus.z = clamp(focus.z, -2100, 2300);
};
view.onpointerup = view.onpointercancel = (e) => {
  if (
    e.type === "pointerup" &&
    place.id === "thebes" &&
    !flight &&
    hands.size === 1 &&
    performance.now() - pressed.t < 400 &&
    Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 9
  ) {
    const id = nearestSign(e.clientX, e.clientY);
    if (id) visit(id);
  }
  hands.delete(e.pointerId);
  pinch = 0;
};
view.oncontextmenu = (e) => e.preventDefault();
view.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    touched = true;
    if (flight) flight = null;
    if (!walking) dist = clamp(dist * Math.exp(e.deltaY * 0.0011), 8, 2600);
  },
  { passive: false },
);
addEventListener("keydown", (e) => {
  if (/INPUT|BUTTON/.test(e.target.tagName) && /^(Arrow|Enter| )/.test(e.key)) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});
addEventListener("blur", () => {
  for (const k in keys) keys[k] = false;
});
const st = $("stick");
const pull = (e) => {
  const b = st.getBoundingClientRect();
  stick = {
    x: clamp((e.clientX - b.left - b.width / 2) / (b.width / 2), -1, 1),
    y: clamp((e.clientY - b.top - b.height / 2) / (b.height / 2), -1, 1),
  };
  st.style.setProperty("--x", stick.x);
  st.style.setProperty("--y", stick.y);
};
st.onpointerdown = (e) => {
  st.setPointerCapture(e.pointerId);
  pull(e);
};
st.onpointermove = (e) => st.hasPointerCapture(e.pointerId) && pull(e);
st.onpointerup = st.onpointercancel = () => {
  stick = { x: 0, y: 0 };
  st.style.setProperty("--x", 0);
  st.style.setProperty("--y", 0);
};

// ---- boats on the river
const r = chance(321),
  fleet = Array.from({ length: 58 }, (_, k) => ({
    z: r.between(-2100, 2300),
    side: r.between(-84, 84),
    speed: (k % 2 ? 1 : -1) * r.between(1.2, 2.6),
    size: r.between(0.55, 1.2),
    kind: k % 3,
  }));
let boats;
const o = new THREE.Object3D();
function sail(now) {
  boats.forEach((set, kind) => {
    const list = fleet.filter((b) => b.kind === kind);
    list.forEach((b, i) => {
      const span = 4400,
        z = ((((b.z + b.speed * now + 2150) % span) + span) % span) - 2150,
        x = river(z) + b.side,
        turn = Math.atan2(river(z + 4) - river(z), 4);
      o.position.set(x, WATER - 0.55 * b.size + Math.sin(now * 1.1 + i) * 0.06, z);
      o.rotation.set(
        Math.sin(now * 0.8 + i * 2) * 0.02,
        (b.speed > 0 ? -Math.PI / 2 : Math.PI / 2) + turn,
        Math.sin(now * 0.6 + i) * 0.025,
      );
      o.scale.setScalar(b.size);
      o.updateMatrix();
      set.forEach((m) => m.setMatrixAt(i, o.matrix));
    });
    set.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  });
}

// ---- start
function size() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setPixelRatio(params.has("still") ? 1 : ratio);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (!film && place.id !== "season") camera.fov = LENS();
  camera.updateProjectionMatrix();
}
let ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
const best = ratio;
addEventListener("resize", size);
const said = (t) => ($("wait").firstChild.textContent = t),
  breathe = () => new Promise((ok) => setTimeout(ok, 20));
let slow = 0,
  quick = 0,
  reach = phone ? 0.65 : 1,
  frames = 0,
  since = performance.now(),
  last = performance.now(),
  begun = performance.now(),
  now = 40,
  ready = false;
function draw(t) {
  if (!params.has("still")) requestAnimationFrame(draw);
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!ready) return;
  now += calm ? 0 : dt;
  frame(dt);
  frames++;
  if (t - since > 1000) {
    const fps = (frames * 1000) / (t - since);
    frames = 0;
    since = t;
    $("speed").textContent = `${Math.round(fps)} pictures a second`;
    if (document.hidden) return;
    if (fps < 27) {
      slow++;
      quick = 0;
    } else if (fps > 52) {
      quick++;
      slow = 0;
    }
    if (slow > 2) {
      slow = 0;
      if (ratio > 0.8) ratio *= 0.82;
      else reach = Math.max(0.35, reach * 0.8);
      size();
    }
    if (quick > 9 && ratio < best) {
      quick = 0;
      ratio = Math.min(best, ratio * 1.1);
      size();
    }
  }
}
function frame(dt) {
  shared.uTime.value = now;
  for (const p of Object.values(parts))
    for (const s of p.sleds) {
      const t = ((((now * s.speed + s.phase * s.L * 2) / s.L) % 1) + 1) % 1;
      s.at.position.set(mix(s.from[0], s.to[0], t), mix(s.from[1], s.to[1], t), mix(s.from[2], s.to[2], t));
      s.at.visible = t > 0.015 && t < 0.985;
    }
  film ? filmed(dt) : move(dt, now);
  lifted(dt);
  sail(now);
  camera.position.copy(eye);
  camera.lookAt(
    eye.x + Math.cos(yaw) * Math.cos(pitch),
    eye.y + Math.sin(pitch),
    eye.z + Math.sin(yaw) * Math.cos(pitch),
  );
  camera.updateMatrixWorld();
  placeSigns();
  const h = shared.uHall.value,
    inHall =
      shared.uHallTop.value && eye.x > h.x && eye.x < h.z && Math.abs(eye.z) < h.w && eye.y < 23
        ? smooth(0, 7, Math.min(eye.x - h.x, h.z - eye.x) + 3)
        : 0;
  exposure += (base * mix(1, 2.0, inHall) - exposure) * Math.min(1, dt * 1.6);
  renderer.toneMappingExposure = exposure;
  for (const p of Object.values(parts)) {
    p.see?.(eye, reach);
    p.tick?.();
    p.life.see(eye, reach);
  }
  if (shared.uNight.value > 0.05) {
    const near = (place.part === "season" ? parts.city : parts[place.part]).life.lamps
      .concat(
        place.part === "square"
          ? [
              ...parts.temple.life.lamps,
              ...parts.south.life.lamps,
              ...parts.north.life.lamps,
              ...parts.homes.life.lamps,
            ]
          : [],
        place.part === "city" || place.part === "season" ? parts.temple.life.lamps : [],
      )
      .filter((l) => Math.hypot(l[0] - focus.x, l[2] - focus.z) < 260)
      .sort(
        (a, b) => Math.hypot(a[0] - focus.x, a[2] - focus.z) - Math.hypot(b[0] - focus.x, b[2] - focus.z),
      );
    lamps.forEach((l, k) => {
      const q = near[k * 3];
      l.intensity = q ? shared.uNight.value * (11 + q[3] * 3) * (0.9 + 0.1 * Math.sin(now * 11 + k * 5)) : 0;
      if (q) l.position.set(q[0], q[1] + 1.4, q[2]);
    });
  } else lamps.forEach((l) => (l.intensity = 0));
  shadows();
  renderer.info.reset();
  renderer.render(scene, camera);
}
export async function start() {
  size();
  said("Reading the carvings");
  await statuesReady;
  const land = params.get("only");
  look("ground");
  light();
  clock();
  said("Laying out the river and the desert");
  await breathe();
  scene.add(buildLand(), buildSky());
  const water = pool({ x: -600, z: 0, w: 1100, d: 5600, y: WATER });
  scene.add(water);
  await breathe();
  const trees = new THREE.Group();
  plant(valleyTrees(), trees);
  litter(trees);
  scene.add(trees);
  boats = ["#efe4cb", "#e2cfa6", "#c9553a"].map((c, k) => {
    const g = new THREE.Group();
    const set = copies(
      cargoBoat(true, c),
      fleet.filter((b) => b.kind === k).map(() => [0, 0, 0, 0]),
      g,
      { cast: false },
    );
    set.forEach((m) => (m.frustumCulled = false));
    scene.add(g);
    return set;
  });
  scene.add(
    birds([
      { x: 40, y: 62, z: 10, count: 60, spread: 90 },
      { x: -600, y: 26, z: 60, count: 110, spread: 190 },
      { x: 250, y: 46, z: 350, count: 70, spread: 120 },
      { x: -1000, y: 40, z: 1560, count: 40, spread: 90 },
      { x: -1850, y: 120, z: -100, count: 14, spread: 150, size: 1.3, dark: 1, speed: 0.06 },
      { x: 1500, y: 70, z: 600, count: 12, spread: 120, size: 1.3, dark: 1, speed: 0.06 },
      { x: 40, y: 12, z: 140, count: 60, spread: 50, speed: 0.2 },
    ]),
  );
  nameSigns();
  const names = {
    square: "Opening the granary",
    south: "Calling the guilds",
    north: "Calling the guilds",
    homes: "Baking the bread",
    season: "Waiting for the flood",
    temple: "Raising 134 columns",
    city: "Filling the city",
    cliff: "Cutting the cliff temple",
    giants: "Carving the giants",
    fortress: "Building the fortress",
    quarry: "Opening the quarry",
    village: "Painting the tombs",
    pyramids: "Polishing the pyramids",
    oasis: "Planting the oasis",
  };
  for (const k of Object.keys(makers)) {
    said(names[k]);
    await breathe();
    make(k);
  }
  said("Hanging the paintings");
  await Promise.all(pending);
  if (failed.count) {
    said("Part of Egypt didn't load. Reload the page to try again.");
    return;
  }
  const id = location.hash.slice(1);
  go(byId[id] ? id : "season", true);
  sail(now);
  ready = true;
  frame(0.016);
  document.body.classList.add("ready");
  $("wait").hidden = true;
}
if (params.has("still"))
  window.showcase = {
    guild: (side, trade, level, done, low) => {
      if (place.id !== "thebes") go("thebes", true);
      hush();
      Object.assign(standing(side), { trade, level, done: !!done });
      make(side);
      nameSigns();
      flight = null;
      if (low) {
        eye.set(...inside(side, [-5, 9, -69]));
        focus.set(...inside(side, [1, 4.6, -34]));
        aim();
      } else above(side);
      now += 9;
      exposure = 0;
      frame(8);
      frame(0.1);
    },
    visit: (id, k) => {
      if (place.id !== "thebes") go("thebes", true);
      if (id) {
        visit(id);
        if (k != null) {
          flight && (eye.copy(flight.to), focus.copy(flight.at), aim(), (flight = null));
          frame(4);
          $("say").children[k].click();
        }
      }
      if (flight) {
        eye.copy(flight.to);
        focus.copy(flight.at);
        aim();
        flight = null;
      }
      now += 9;
      exposure = 0;
      frame(8);
      frame(0.1);
    },
    film: (season, t) => {
      if (!film) play(season);
      film.time = t;
      filmed(0);
      if (film) film.drawn = 1;
      stale = true;
      now += 1;
      frame(0);
      exposure = base * 1;
      frame(0.0001);
      return { hour, eye: eye.toArray().map(Math.round) };
    },
    go: (id, s) => {
      const p = byId[id];
      if (s && state[p.part] !== s) change(p.part, s);
      go(id, true);
      if (s && state[p.part] !== s) change(p.part, s);
    },
    hour: (h) => {
      hour = h;
      light();
    },
    eye: (a, b) => {
      walking = false;
      eye.set(...a);
      focus.set(...b);
      aim();
      touched = true;
    },
    shot: (s = 0) => {
      now += s;
      exposure = 0;
      for (let k = 0; k < 1; k++) frame(10);
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        people: Object.values(parts).reduce((q, p) => q + p.life.count, 0),
        houses: parts.city.houses,
      };
    },
    ready: () => ready,
    full: (f) => {
      full = f;
      make("city");
    },
    reach: (q) => {
      reach = q;
    },
    heavy: () => {
      const by = {},
        f = new THREE.Frustum().setFromProjectionMatrix(
          new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
        );
      scene.traverseVisible((o) => {
        if (!o.isMesh || (o.frustumCulled && !f.intersectsObject(o))) return;
        const n =
          ((o.geometry.index || o.geometry.attributes.position).count / 3) *
          (o.count ||
            (o.geometry.instanceCount && isFinite(o.geometry.instanceCount) && o.geometry.instanceCount) ||
            1);
        let q = o,
          name = "";
        while (q) {
          const e = Object.entries(parts).find(([, p]) => p.group === q || p.life.group === q);
          if (e) {
            name = e[0] + (e[1].life.group === q ? " life" : "");
            break;
          }
          q = q.parent;
        }
        by[name || "land"] = (by[name || "land"] || 0) + n;
        by.calls = (by.calls || 0) + 1;
      });
      return by;
    },
  };
start().then(() => {
  last = performance.now();
  if (!params.has("still")) requestAnimationFrame(draw);
});
