// Thebes drawn at its true size, for when the pharaoh goes there. It is a bundle of its own (see build.mjs) that the game only
// loads on the way to the city, and src/ui/city-view.js opens and closes it. It knows nothing about the rules: it is told how
// the city looks (src/events/thebes-look.js), which signs to put up, and where to fly, and it says which sign was tapped.
import * as THREE from "three";
import {
  allLooks,
  chance,
  clamp,
  copies,
  failed,
  filesAt,
  loadStatues,
  look as material,
  mix,
  pending,
  shared,
  smooth,
} from "./tools.js";
import { Life, birds, smokeLight } from "./life.js";
import { WATER, air, buildLand, buildSky, height, litter, plant, pool, river, valleyTrees } from "./land.js";
import { buildTemple } from "./temple.js";
import { blockSledge, buildCity, cargoBoat, shrine } from "./houses.js";
import { neighbourhood } from "./neighbourhood.js";
import { quarter } from "./quarters.js";
import { square } from "./square.js";
import { SPOTS, VIEWS } from "./spots.js";

const PICTURES =
  "capital ceiling column column-n ground ground-n maat maat-n mud mud-n obelisk obelisk-n stone stone-n walls walls-n walls2 walls2-n".split(
    " ",
  );
const sizeFor = (phone) => (phone ? "small" : "large");
// Gets everything into the browser while the boat is still sailing, so that the city can be built as soon as it's there.
export const fetchEarly = ({ files, version, phone }) =>
  Promise.all(
    ["statues.json", ...PICTURES.map((name) => `${sizeFor(phone)}/${name}.webp`)].map((name) =>
      fetch(files + name + version).then((answer) => answer.blob()),
    ),
  );

const SEASONS = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const vector = ([x, y, z]) => new THREE.Vector3(x, y, z);
const breathe = () => new Promise((done) => setTimeout(done, 15));

// ---- the colours of the air, by how high the sun is
const colour = (hex) => new THREE.Color(hex);
const SKY = {
  light: [
    [-0.05, colour("#ff7a3a")],
    [0.06, colour("#ff9a50")],
    [0.22, colour("#ffc890")],
    [0.55, colour("#fff0dc")],
  ],
  zenith: [
    [-0.3, colour("#05070f")],
    [-0.1, colour("#141b38")],
    [0.05, colour("#34589a")],
    [0.3, colour("#2b68b8")],
    [0.8, colour("#1f5fb8")],
  ],
  horizon: [
    [-0.3, colour("#0b0f1c")],
    [-0.12, colour("#2e2a44")],
    [0.02, colour("#c98a68")],
    [0.16, colour("#dcbc9a")],
    [0.45, colour("#b9c6cf")],
  ],
  glow: [
    [-0.3, colour("#0b0f1c")],
    [-0.12, colour("#5a3140")],
    [0.02, colour("#ff8a42")],
    [0.2, colour("#ffd49a")],
    [0.6, colour("#f6e8cc")],
  ],
};
function blend(list, x) {
  let k = 0;
  while (k < list.length - 2 && x > list[k + 1][0]) {
    k++;
  }
  const [from, one] = list[k];
  const [to, other] = list[k + 1];
  return one.clone().lerp(other, clamp((x - from) / (to - from)));
}

// `settings`: canvas, signs (an empty element for the signs), files (the address of the pictures), version, look, phone, calm
// (no movement that nobody asked for), onTap(spot), and onLost() for when the graphics card gives up or is far too slow (unless `patient`).
export async function openCity(settings) {
  const { canvas, signs: signBox, phone, calm, onTap, onLost } = settings;
  filesAt.url = settings.files;
  filesAt.version = settings.version;
  filesAt.size = sizeFor(phone);
  failed.count = 0;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: !!settings.still,
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#d9c6a6", 0.0001);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.4, 9500);
  const sun = new THREE.DirectionalLight("#fff", 3);
  const sky = new THREE.HemisphereLight("#9fc0e6", "#c79d6c", 1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.bias = -0.00008;
  scene.add(sun, sun.target, sky);
  const lamps = Array.from({ length: phone ? 2 : 4 }, () => new THREE.PointLight("#ff9a45", 0, 60, 1.6));
  scene.add(...lamps);

  let closed = false;
  let now = 40; // seconds, for everything that moves by itself
  let look = settings.look;

  // ---- the parts of the city, each made again when what it shows has changed
  const parts = {};
  const times = { met: {} }; // when each thing was first seen
  const full = phone ? 0.55 : 0.8;
  const gone = () => look.city === "sand" || look.city === "raided";
  const nothing = () => ({ group: new THREE.Group() });
  const PARTS = {
    square: {
      from: () => [
        look.city,
        look.bins,
        look.books,
        look.tents,
        look.street,
        look.today,
        Object.keys(times.met),
      ],
      make: (life) => (gone() ? nothing() : square(look, times, life)),
    },
    south: {
      from: () => [look.city, look.quarters.south],
      make: (life) => (gone() ? nothing() : quarter("south", look.quarters.south, life)),
    },
    north: {
      from: () => [look.city, look.quarters.north],
      make: (life) => (gone() ? nothing() : quarter("north", look.quarters.north, life)),
    },
    homes: {
      from: () => [look.city, look.home, look.today.fight, look.today.loaves],
      make: (life) => (gone() ? nothing() : neighbourhood(look.home, times, life)),
    },
    temple: { from: () => [look.temple], make: (life) => buildTemple(look.temple, life) },
    city: { from: () => [look.city], make: (life) => buildCity(look.city, life, full) },
  };
  const shownFrom = {};
  const sledShapes = {};
  const sled = (kind) => (sledShapes[kind] ??= (kind === "shrine" ? shrine : blockSledge)());
  let shadowsAreOld = true;

  function make(name) {
    const old = parts[name];
    if (old) {
      scene.remove(old.group);
      throwAway(old.group);
    }
    const life = new Life(name.length * 97 + 3);
    life.sledges = [];
    const made = PARTS[name].make(life);
    const group = new THREE.Group();
    group.add(made.group, life.finish());
    for (const water of made.water || []) {
      group.add(pool(water));
    }
    if (made.trees?.length) {
      plant(made.trees, group);
    }
    const sleds = life.sledges.map((one) => {
      const at = new THREE.Group();
      copies(sled(one.kind), [[0, 0, 0, 0]], at);
      const [x, y, z] = one.to.map((value, k) => value - one.from[k]);
      at.rotation.set(0, Math.atan2(-z, x), Math.atan2(y, Math.hypot(x, z)), "YZX");
      at.traverse((mesh) => (mesh.castShadow = false));
      group.add(at);
      return { ...one, at, long: Math.hypot(x, z) };
    });
    parts[name] = { ...made, group, life, sleds };
    scene.add(group);
    shadowsAreOld = true;
    if (name === "temple") {
      const hall = made.hall;
      shared.uHall.value.set(hall ? hall.x0 : 0, hall ? -hall.z : 0, hall ? hall.x1 : 0, hall ? hall.z : 0);
      shared.uHallTop.value = hall ? hall.top : 0;
    }
  }
  function throwAway(group) {
    group.traverse((item) => {
      if (item.isInstancedMesh) {
        item.dispose();
      }
      if (item.geometry && !item.geometry.userData.keep) {
        item.geometry.dispose();
      }
    });
  }
  const changedParts = () =>
    Object.keys(PARTS).filter((name) => shownFrom[name] !== JSON.stringify(PARTS[name].from()));
  function makeAgain(names) {
    for (const name of names) {
      shownFrom[name] = JSON.stringify(PARTS[name].from());
      make(name);
    }
  }
  function noticeTimes() {
    for (const thing in look.today) {
      if (look.today[thing]) {
        times[thing] ??= now;
      } else {
        delete times[thing];
      }
    }
    shared.uEmpty.value = look.city === "sand" ? 1 : 0;
    shared.uSeason.value.copy(SEASONS[look.season]);
  }

  // ---- the sun, the moon and the colour of the air
  let hour = look.hour;
  let exposure = 1;
  let brightness = 1;
  function light() {
    const angle = ((hour - 6) / 12) * Math.PI;
    const way = new THREE.Vector3(
      Math.cos(angle),
      Math.sin(angle) * 0.86,
      0.5 * Math.max(0.3, Math.sin(angle)),
    ).normalize();
    const up = way.y;
    const night = 1 - smooth(-0.14, 0.05, up);
    const moon = up < -0.03;
    const from = moon
      ? new THREE.Vector3(-0.45, 0.62, 0.5).normalize()
      : new THREE.Vector3(way.x, Math.max(way.y, 0.045), way.z).normalize();
    shared.uSun.value.copy(from);
    shared.uNight.value = night;
    air.zenith.copy(blend(SKY.zenith, up));
    air.horizon.copy(blend(SKY.horizon, up));
    shared.uGlow.value.copy(blend(SKY.glow, up));
    const warm = blend(SKY.light, up);
    const power = moon ? 1.15 * smooth(0.03, 0.2, -up) : smooth(-0.03, 0.2, up) * 3.6 + 0.15;
    sun.color.copy(moon ? colour("#7e97d8") : warm);
    sun.intensity = power;
    air.light.copy(sun.color).multiplyScalar(moon ? 0.12 : clamp(power / 3.6));
    smokeLight()?.copy(air.light).lerp(air.horizon, 0.4);
    scene.fog.color.copy(air.horizon);
    sky.color.copy(air.zenith).lerp(air.horizon, 0.45).multiplyScalar(1.5);
    sky.groundColor
      .copy(warm)
      .multiply(colour("#a97c50"))
      .multiplyScalar(moon ? 0.12 : 0.35 + 0.5 * smooth(0, 0.4, up));
    if (moon) {
      sky.groundColor.set("#26304e");
    }
    sky.intensity = mix(1.25, 4.2, night);
    brightness = mix(0.92, 1.95, night);
    shadowsAreOld = true;
  }
  // The hours always go forwards, so from one week to the next you see a night go by.
  let hoursLeft = 0;
  let sweep = 0;
  function letTimePass(seconds) {
    if (!hoursLeft) {
      return;
    }
    const step = Math.min(hoursLeft, seconds * sweep);
    hoursLeft -= step;
    hour = (hour + step) % 24;
    if (hoursLeft < 0.001) {
      hoursLeft = 0;
      hour = look.hour;
    }
    light();
  }
  function goToHour(next) {
    const away = (((next - hour) % 24) + 24) % 24;
    if (away < 0.01) {
      return;
    }
    if (calm) {
      hour = next;
      light();
      return;
    }
    hoursLeft = away;
    sweep = away / 3.2;
  }

  // ---- the camera: it turns round whatever it looks at
  const start = VIEWS.thebes;
  const upright = () => canvas.clientWidth < canvas.clientHeight;
  const eye = vector(start.eye);
  const focus = vector(start.look);
  let yaw = 0;
  let pitch = 0;
  let distance = 200;
  let flight = null;
  let touched = false;
  function ground(x, z) {
    const y = Math.max(height(x, z), WATER + 0.5);
    return Math.abs(z) < 12 && x > -236 && x < 0 ? Math.max(y, 0.07) : y;
  }
  function aim() {
    const way = focus.clone().sub(eye);
    distance = way.length();
    yaw = Math.atan2(way.z, way.x);
    pitch = Math.asin(way.y / distance);
  }
  function fly(to, at) {
    if (calm || settings.still) {
      eye.copy(to);
      focus.copy(at);
      aim();
      flight = null;
      return;
    }
    const far = eye.distanceTo(to);
    flight = {
      from: eye.clone(),
      to,
      look: focus.clone(),
      at,
      time: 0,
      lasts: clamp(1.1 + far / 160, 1.4, 3.4),
      up: clamp(far * 0.05, 0, 20),
    };
  }
  function move(seconds) {
    if (flight) {
      flight.time += seconds / flight.lasts;
      const t = clamp(flight.time);
      const eased = t * t * t * (t * (6 * t - 15) + 10);
      eye.lerpVectors(flight.from, flight.to, eased);
      eye.y += Math.sin(Math.PI * eased) * flight.up;
      focus.lerpVectors(flight.look, flight.at, smooth(0.1, 0.85, t));
      eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 1.7);
      aim();
      if (t >= 1) {
        flight = null;
      }
      return;
    }
    if (!calm && !touched) {
      yaw += seconds * 0.012;
    }
    eye.set(
      focus.x - Math.cos(yaw) * Math.cos(pitch) * distance,
      focus.y - Math.sin(pitch) * distance,
      focus.z - Math.sin(yaw) * Math.cos(pitch) * distance,
    );
    eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 2);
  }

  // The sharp part of the shadows follows what you look at.
  const shade = { x: 1e9, z: 0, wide: 0 };
  let drawn = 0;
  function shadows() {
    const low = eye.y - ground(eye.x, eye.z);
    const wide = clamp(low * 2.4 + 55, 70, 620);
    const x = eye.x + Math.cos(yaw) * Math.cos(pitch) * wide * 0.62;
    const z = eye.z + Math.sin(yaw) * Math.cos(pitch) * wide * 0.62;
    const near =
      Math.hypot(x - shade.x, z - shade.z) < shade.wide * 0.14 &&
      Math.abs(wide - shade.wide) < shade.wide * 0.2;
    if ((!shadowsAreOld && near) || (hoursLeft && drawn % 4)) {
      return;
    }
    shadowsAreOld = false;
    Object.assign(shade, { x, z, wide });
    const y = ground(x, z);
    const lens = sun.shadow.camera;
    sun.target.position.set(x, y, z);
    sun.position.set(x, y, z).addScaledVector(shared.uSun.value, 1500);
    Object.assign(lens, { left: -wide, bottom: -wide, right: wide, top: wide, near: 200, far: 2600 });
    lens.updateProjectionMatrix();
    sun.shadow.normalBias = wide / 900;
    renderer.shadowMap.needsUpdate = true;
  }

  // ---- fingers and the mouse
  const fingers = new Map();
  let pinch = 0;
  let pressed = null;
  const listening = new AbortController();
  const on = (target, name, act, more = {}) =>
    target.addEventListener(name, act, { signal: listening.signal, ...more });
  on(canvas, "pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    pressed = { x: event.clientX, y: event.clientY, at: performance.now() };
    touched = true;
  });
  on(canvas, "pointermove", (event) => {
    const before = fingers.get(event.pointerId);
    if (!before) {
      return;
    }
    const x = event.clientX - before[0];
    const y = event.clientY - before[1];
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    if (flight) {
      return;
    }
    if (fingers.size > 1) {
      const [one, other] = [...fingers.values()];
      const apart = Math.hypot(one[0] - other[0], one[1] - other[1]);
      if (pinch) {
        zoom(pinch / apart);
      }
      pinch = apart;
      return;
    }
    yaw += x * 0.004;
    pitch = clamp(pitch - y * 0.003, -1.45, 0.3);
  });
  for (const name of ["pointerup", "pointercancel"]) {
    on(canvas, name, (event) => {
      const quick = pressed && performance.now() - pressed.at < 400;
      if (
        name === "pointerup" &&
        quick &&
        !flight &&
        fingers.size === 1 &&
        Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 9
      ) {
        const spot = nearestSign(event.clientX, event.clientY);
        if (spot) {
          onTap(spot);
        }
      }
      fingers.delete(event.pointerId);
      pinch = 0;
    });
  }
  on(canvas, "contextmenu", (event) => event.preventDefault());
  on(canvas, "wheel", (event) => (event.preventDefault(), zoom(Math.exp(event.deltaY * 0.0011))), {
    passive: false,
  });
  on(canvas, "webglcontextlost", (event) => {
    event.preventDefault();
    if (!closed) {
      onLost();
    }
  });
  const zoom = (times) => {
    touched = true;
    if (!flight) {
      distance = clamp(distance * times, 5, 900);
    }
  };

  // ---- the signs on the places
  let signs = [];
  const point = new THREE.Vector3();
  function putUpSigns(list) {
    signs = list.map(({ at, sign, needs }) => {
      const button = document.createElement("button");
      const words = document.createElement("span");
      words.textContent = sign;
      button.type = "button";
      button.className = "citysign" + (needs ? " needs" : "");
      button.append(words);
      button.onclick = () => onTap(at);
      return { at, button, y: 0 };
    });
    signBox.replaceChildren(...signs.map(({ button }) => button));
  }
  // Which part of the screen the words don't cover: { left, bottom, top } in points from the edges.
  let covered = { left: 0, bottom: 0 };
  function placeSigns() {
    signBox.classList.toggle("flying", !!flight);
    const wide = canvas.clientWidth;
    const high = canvas.clientHeight;
    const taken = [];
    for (const one of [...signs].sort((a, b) => b.y - a.y)) {
      const { button, at } = one;
      point.set(...SPOTS[at].at).project(camera);
      const half = button.offsetWidth / 2 + 4;
      let x = ((point.x + 1) / 2) * wide;
      let y = ((1 - point.y) / 2) * high;
      if (point.z > 1) {
        x = x > wide / 2 ? 0 : wide;
        y = high * 0.45;
      }
      const from = covered.left + half + 6;
      const inside =
        x > from &&
        x < wide - half - 6 &&
        y > (covered.top || 0) &&
        y < high - covered.bottom - 4 &&
        point.z < 1;
      x = clamp(x, from, wide - half - 6);
      y = clamp(y, (covered.top || 0) + 54, high - covered.bottom - 12);
      one.y = y;
      let up = 0;
      for (let k = 0; k < 7; k++) {
        const hit = taken.find(
          (other) => Math.abs(other.x - x) < other.half + half && Math.abs(other.y - (y - up)) < 27,
        );
        if (!hit) {
          break;
        }
        up = y - hit.y + 28;
      }
      taken.push({ x, y: y - up, half });
      button.style.setProperty("--up", up + "px");
      button.classList.toggle("off", !inside);
      button.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    }
  }
  function nearestSign(x, y) {
    let best = null;
    let far = 90;
    for (const { at } of signs) {
      point.set(...SPOTS[at].at).project(camera);
      const away = Math.hypot(
        ((point.x + 1) / 2) * canvas.clientWidth - x,
        ((1 - point.y) / 2) * canvas.clientHeight - y,
      );
      if (point.z < 1 && away < far) {
        far = away;
        best = at;
      }
    }
    return best;
  }
  // The picture moves out from behind the words.
  const shift = { x: 0, y: 0 };
  function makeRoom(seconds) {
    const wide = canvas.clientWidth;
    const high = canvas.clientHeight;
    const goal = { x: covered.left * 0.5, y: covered.bottom * 0.5 };
    const quick = settings.still ? 1 : Math.min(1, seconds * 4);
    shift.x += (goal.x - shift.x) * quick;
    shift.y += (goal.y - shift.y) * quick;
    if (Math.abs(shift.x) + Math.abs(shift.y) > 0.5) {
      camera.setViewOffset(wide, high, -shift.x, shift.y, wide, high);
    } else {
      camera.clearViewOffset();
    }
  }

  // ---- boats on the river
  const luck = chance(321);
  const fleet = Array.from({ length: phone ? 34 : 58 }, (_, k) => ({
    z: luck.between(-2100, 2300),
    side: luck.between(-84, 84),
    speed: (k % 2 ? 1 : -1) * luck.between(1.2, 2.6),
    size: luck.between(0.55, 1.2),
    kind: k % 3,
  }));
  const boats = [];
  const spare = new THREE.Object3D();
  function sail() {
    const span = 4400;
    boats.forEach((set, kind) => {
      fleet
        .filter((boat) => boat.kind === kind)
        .forEach((boat, k) => {
          const z = ((((boat.z + boat.speed * now + 2150) % span) + span) % span) - 2150;
          const turn = Math.atan2(river(z + 4) - river(z), 4);
          spare.position.set(
            river(z) + boat.side,
            WATER - 0.55 * boat.size + Math.sin(now * 1.1 + k) * 0.06,
            z,
          );
          spare.rotation.set(
            Math.sin(now * 0.8 + k * 2) * 0.02,
            (boat.speed > 0 ? -Math.PI / 2 : Math.PI / 2) + turn,
            Math.sin(now * 0.6 + k) * 0.025,
          );
          spare.scale.setScalar(boat.size);
          spare.updateMatrix();
          set.forEach((mesh) => mesh.setMatrixAt(k, spare.matrix));
        });
      set.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
    });
  }

  // ---- one picture
  const best = settings.still || Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
  let sharpness = best;
  let reach = phone ? 0.5 : 1; // how far away things are still drawn finely
  function size() {
    const wide = canvas.clientWidth || innerWidth;
    const high = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(sharpness);
    renderer.setSize(wide, high, false);
    camera.aspect = wide / high;
    camera.fov = wide < high ? 66 : 52;
    camera.updateProjectionMatrix();
  }
  on(window, "resize", size);

  const guests = new Set();
  function moveSleds() {
    for (const { sleds } of Object.values(parts)) {
      for (const one of sleds) {
        const way = ((((now * one.speed + one.phase * one.long * 2) / one.long) % 1) + 1) % 1;
        one.at.position.set(...one.from.map((value, k) => mix(value, one.to[k], way)));
        one.at.visible = way > 0.015 && way < 0.985;
      }
    }
  }
  function lightLamps() {
    const night = shared.uNight.value;
    if (night < 0.05) {
      lamps.forEach((lamp) => (lamp.intensity = 0));
      return;
    }
    const away = ([x, , z]) => Math.hypot(x - focus.x, z - focus.z);
    const near = Object.values(parts)
      .flatMap((part) => part.life.lamps)
      .filter((lamp) => away(lamp) < 200)
      .sort((one, other) => away(one) - away(other));
    lamps.forEach((lamp, k) => {
      const at = near[k * 3];
      lamp.intensity = at ? night * (11 + at[3] * 3) * (0.9 + 0.1 * Math.sin(now * 11 + k * 5)) : 0;
      if (at) {
        lamp.position.set(at[0], at[1] + 1.4, at[2]);
      }
    });
  }
  function frame(seconds) {
    drawn++;
    shared.uTime.value = now;
    letTimePass(seconds);
    moveSleds();
    guests.forEach(({ tick }) => tick?.(now, seconds));
    move(seconds);
    makeRoom(seconds);
    sail();
    camera.position.copy(eye);
    camera.lookAt(
      eye.x + Math.cos(yaw) * Math.cos(pitch),
      eye.y + Math.sin(pitch),
      eye.z + Math.sin(yaw) * Math.cos(pitch),
    );
    camera.updateMatrixWorld();
    placeSigns();
    exposure += (brightness - exposure) * Math.min(1, seconds * 1.6);
    renderer.toneMappingExposure = exposure;
    for (const part of Object.values(parts)) {
      part.see?.(eye, reach);
      part.tick?.();
      part.life.see(eye, reach);
    }
    lightLamps();
    shadows();
    renderer.render(scene, camera);
  }

  // When the pictures come slowly, they get less sharp first, and then less is drawn far away.
  let last = performance.now();
  let since = last;
  let count = 0;
  let slow = 0;
  let quick = 0;
  let hopeless = 0;
  function notice(at) {
    count++;
    if (at - since < 1000) {
      return;
    }
    const each = (count * 1000) / (at - since);
    count = 0;
    since = at;
    if (document.hidden) {
      return;
    }
    slow = each < 27 ? slow + 1 : each > 52 ? 0 : slow;
    quick = each > 52 ? quick + 1 : 0;
    if (each < 6 && !settings.patient) {
      hopeless++;
      if (hopeless > 7) {
        onLost(); // this one can't do it, so the game goes on without the city
        return;
      }
    } else {
      hopeless = 0;
    }
    if (slow > 1) {
      slow = 0;
      if (sharpness > 0.8) {
        sharpness *= 0.82;
      } else {
        reach = Math.max(0.35, reach * 0.8);
      }
      size();
    }
    if (quick > 9 && sharpness < best) {
      quick = 0;
      sharpness = Math.min(best, sharpness * 1.1);
      size();
    }
  }
  function loop(at) {
    if (closed) {
      return;
    }
    requestAnimationFrame(loop);
    const seconds = Math.min(flight ? 0.4 : 0.1, (at - last) / 1000);
    last = at;
    now += calm ? 0 : seconds;
    frame(seconds);
    notice(at);
  }

  // ---- building it, a piece at a time, so that the page can still answer
  noticeTimes();
  size();
  await loadStatues();
  if (failed.count) {
    close();
    throw new Error("The statues of Thebes didn't load");
  }
  material("ground");
  light();
  await breathe();
  scene.add(buildLand(), buildSky(), pool({ x: -600, z: 0, w: 1100, d: 5600, y: WATER }));
  await breathe();
  const trees = new THREE.Group();
  plant(valleyTrees(), trees);
  litter(trees);
  scene.add(trees);
  ["#efe4cb", "#e2cfa6", "#c9553a"].forEach((cloth, kind) => {
    const group = new THREE.Group();
    const places = fleet.filter((boat) => boat.kind === kind).map(() => [0, 0, 0, 0]);
    const set = copies(cargoBoat(true, cloth), places, group, { cast: false });
    set.forEach((mesh) => (mesh.frustumCulled = false));
    scene.add(group);
    boats.push(set);
  });
  scene.add(
    birds([
      { x: 40, y: 62, z: 10, count: 60, spread: 90 },
      { x: -600, y: 26, z: 60, count: 110, spread: 190 },
      { x: 250, y: 46, z: 350, count: 70, spread: 120 },
      { x: 40, y: 12, z: 140, count: 60, spread: 50, speed: 0.2 },
    ]),
  );
  for (const name of Object.keys(PARTS)) {
    await breathe();
    if (closed) {
      return null;
    }
    makeAgain([name]);
  }
  await Promise.all(pending);
  if (failed.count) {
    close();
    throw new Error("Some of the pictures of Thebes didn't load");
  }
  const opening = upright() ? start.tall : start;
  eye.copy(vector(opening.eye));
  focus.copy(vector(opening.look));
  aim();
  frame(0.016);
  exposure = brightness;
  last = performance.now();
  if (!settings.still) {
    requestAnimationFrame(loop);
  }

  function close() {
    if (closed) {
      return;
    }
    closed = true;
    listening.abort();
    signBox.replaceChildren();
    throwAway(scene);
    for (const one of allLooks?.() ?? []) {
      one.dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return {
    // The whole city or a street of it, with signs to choose from. A null list only takes the signs down.
    overview(name, list) {
      const view = upright() ? VIEWS[name].tall : VIEWS[name];
      touched = false;
      fly(vector(view.eye), vector(view.look));
      putUpSigns(list || []);
    },
    // Up close to one place, where somebody comes out to talk.
    visit(id) {
      const spot = SPOTS[id];
      const at = vector(spot.look);
      if (spot.quarter && upright()) {
        at.y += 4;
      }
      const to = vector(spot.eye)
        .sub(at)
        .multiplyScalar(spot.wide && upright() ? 1.45 : 0.9)
        .add(at);
      touched = true;
      putUpSigns([]);
      fly(to, at);
      if (spot.from) {
        times.met[id] ??= now + 0.7;
        makeAgain(["square"]);
      }
    },
    // The city after something has been decided. `behind` runs what it is given behind a dark screen, for the big changes.
    async update(next, behind) {
      look = structuredClone(next);
      noticeTimes();
      const names = changedParts();
      const big = names.some((name) => name !== "square" && name !== "homes");
      if (big && behind) {
        await behind(() => makeAgain(names));
      } else {
        makeAgain(names);
      }
      goToHour(look.hour);
    },
    covered(next) {
      covered = next;
    },
    // Something else that happens in the city, such as a battle: `group` is drawn with it, and `tick(now, seconds)` is called
    // before each picture. Returns what takes it away again. The plan that says where people can walk is thebes-plan.js.
    add({ group, tick }) {
      const one = { tick };
      guests.add(one);
      scene.add(group);
      shadowsAreOld = true;
      return () => {
        guests.delete(one);
        scene.remove(group);
        throwAway(group);
      };
    },
    // The camera goes there and stays, until the next flight.
    flyTo: (from, at) => fly(vector(from), vector(at)),
    // Draws one picture after `seconds`, for the tests and for taking photographs of it.
    draw(seconds = 1) {
      now += seconds;
      exposure = brightness;
      frame(8);
      frame(0.1);
      return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    },
    stand(from, at) {
      eye.copy(vector(from));
      focus.copy(vector(at));
      aim();
      flight = null;
      touched = true;
    },
    close,
  };
}
