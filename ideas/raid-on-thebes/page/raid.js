// Puts the raid on the screen: Thebes at its true size, the evening light, the camera, the general's choices and the ending.
import * as THREE from "./three.js";
import { Builder, chance, clamp, failed, pending, shared, smooth, statuesReady } from "./lib.js";
import { Life, smokeLight } from "./life.js";
import { WATER, air, buildLand, buildSky, height, plant, pool, valleyTrees } from "./land.js";
import { square, standing } from "./thebes.js";
import { quarter } from "./quarters.js";
import { neighbourhood } from "./homes.js";
import { buildTemple } from "./temple.js";
import { buildCity } from "./city.js";
import { loadMen, men, showMen } from "./men.js";
import { loadMoves } from "./moves.js";
import { arms, clearDropped, makeArms } from "./arms.js";
import { THEBES } from "./field.js";
import { raid } from "./war.js";
import { clearEffects, makeEffects, puff, sendEffects } from "./effects.js";
import { crowd, listen, play, setSound, sounding, startSound } from "./sound.js";
import { directorFor } from "./camera.js";

const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), still = params.has("still"), phone = matchMedia("(pointer:coarse)").matches, V = (x, y, z) => new THREE.Vector3(x, y, z);
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $("view"), antialias: true, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: still }); } catch { $("wait").textContent = "This browser can't draw in 3D. Try another browser, or a computer."; throw new Error("no 3D"); }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2("#d9c6a6", 0.0001);
const camera = new THREE.PerspectiveCamera(40, 1, 0.15, 9000), sun = new THREE.DirectionalLight("#fff", 3), sky = new THREE.HemisphereLight("#9fc0e6", "#c79d6c", 1);
sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 2048 : 4096); sun.shadow.bias = -0.0003; scene.add(sun, sun.target, sky);
const fires = Array.from({ length: 2 }, () => { const l = new THREE.PointLight("#ff8a35", 0, 70, 1.5); scene.add(l); return l; });

// ---- Thebes. The people of the streets have run; only those far off, on their roofs, still stand and look
const FIELD = THEBES, WALL = FIELD.wall.x, parts = [];
const FAR = (p) => Math.hypot(p.from[0] + 90, p.from[2]) > 330 && Math.hypot(p.to[0] + 90, p.to[2]) > 330;
function add(name, make) {
  const life = new Life(name.length * 97 + 3); life.sledges = []; const made = make(life); life.list = life.list.filter((p) => p.kind === "person" && FAR(p)); const group = new THREE.Group(); group.add(made.group, life.finish());
  for (const w of made.water || []) group.add(pool(w)); if (made.trees?.length) plant(made.trees, group); scene.add(group); parts.push({ ...made, group, life });
  if (name === "temple") { const h = made.hall; shared.uHall.value.set(h ? h.x0 : 0, h ? -h.z : 0, h ? h.x1 : 0, h ? h.z : 0); shared.uHallTop.value = h ? h.top : 0; }
}
const ground = (x, z) => { let y = Math.max(height(x, z), WATER + 0.5); if (Math.abs(z) < 12 && x > -236 && x < 0) y = Math.max(y, 0.07); if (x >= 0 && x < 75 && Math.abs(z) < 12) y = 0.05; return y; };

// ---- the wall across the road, and the two leaves of the temple gate
const wall = new THREE.Group(), leaves = [];
function buildWall() { const b = new Builder(); for (const s of [-1, 1]) { b.use("mud", "#d9b98a").box(WALL, 0, s * 14, 2.6, 3, 19.2, { top: [2.3, 19] }); b.use("mud", "#efe0c0").box(WALL, 0, s * 5.2, 3.2, 4.3, 2.6, { top: [2.8, 2.3] }); for (let k = 0; k < 13; k++) b.use("mud", "#d9b98a").box(WALL - 0.95, 3, s * (7.4 + k * 1.3), 0.4, 0.95, 0.75, { top: [0.4, 0.5] }); } b.meshes(wall); scene.add(wall); }
function buildGate() { for (const s of [-1, 1]) { const b = new Builder(); b.use("plain", "#6d4526"); for (let k = 0; k < 6; k++) b.dye(k % 2 ? "#6d4526" : "#7a5030").box(0, 0.05, -s * (0.36 + k * 0.7), 0.34, 14.5, 0.68, { low: 0.8 }); for (const y of [1.6, 6, 10.4, 13.6]) b.use("gold", "#c98a4a").box(-0.05, y, -s * 2.1, 0.5, 0.5, 4.15); const g = new THREE.Group(); b.meshes(g); g.position.set(FIELD.gate.x - 1, 0, s * (FIELD.gate.half - 0.05)); scene.add(g); leaves.push([g, s]); } }

// ---- the evening. The sun stands low behind the men who come from the river
const C = (h) => new THREE.Color(h), blend = (list, x) => { let k = 0; while (k < list.length - 2 && x > list[k + 1][0]) k++; const [a, ca] = list[k], [b, cb] = list[k + 1]; return ca.clone().lerp(cb, clamp((x - a) / (b - a))); };
const SKY = { light: [[-0.05, C("#ff7a3a")], [0.06, C("#ff9a50")], [0.22, C("#ffc890")], [0.55, C("#fff0dc")]], zenith: [[-0.3, C("#05070f")], [-0.1, C("#141b38")], [0.05, C("#34589a")], [0.3, C("#2b68b8")], [0.8, C("#1f5fb8")]], horizon: [[-0.3, C("#0b0f1c")], [-0.12, C("#2e2a44")], [0.02, C("#c98a68")], [0.16, C("#dcbc9a")], [0.45, C("#b9c6cf")]], glow: [[-0.3, C("#0b0f1c")], [-0.12, C("#5a3140")], [0.02, C("#ff8a42")], [0.2, C("#ffd49a")], [0.6, C("#f6e8cc")]] };
let base = 1;
function light(hour) {
  const a = ((hour - 6) / 12) * Math.PI, e0 = Math.sin(a) * 0.86, dir = V(Math.cos(a), Math.max(e0, 0.05), 0.42).normalize(), e = dir.y, night = 1 - smooth(-0.14, 0.05, e);
  shared.uSun.value.copy(dir); shared.uNight.value = night; air.zenith.copy(blend(SKY.zenith, e)); air.horizon.copy(blend(SKY.horizon, e)); shared.uGlow.value.copy(blend(SKY.glow, e)); const L = blend(SKY.light, e), power = smooth(-0.03, 0.2, e) * 3.9 + 0.3;
  sun.color.copy(L); sun.intensity = power; air.light.copy(L).multiplyScalar(clamp(power / 3.6)); smokeLight()?.copy(air.light).lerp(air.horizon, 0.4); scene.fog.color.copy(air.horizon); sky.color.copy(air.zenith).lerp(air.horizon, 0.5).multiplyScalar(1.6); sky.groundColor.copy(L).multiply(C("#b98a5c")).multiplyScalar(0.55 + 0.5 * smooth(0, 0.4, e)); sky.intensity = 1.75; base = 1.12;
}
function shadows(focus, r) { const c = sun.shadow.camera; sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(shared.uSun.value, 420); c.left = c.bottom = -r; c.right = c.top = r; c.near = 60; c.far = 700; c.updateProjectionMatrix(); sun.shadow.normalBias = r / 1100 + 0.008; }

// ---- what the eye and ear get from each thing that happens
let plan = null, wordUntil = 0, war = null, director = null, now = 40, shake = 0, slow = 1, slowGoal = 1, playing = false, asked = null, drumAt = 0;
const any = (a, b) => a + Math.random() * (b - a);
function happen(what, x, y, at) {
  const p = at || (y || x)?.at?.slice(6, 9) || [0, 1, 0];
  if (what === "clang") for (let k = 0; k < 9; k++) puff("spark", p[0], p[1], p[2], any(-2.6, 2.6), any(0, 3.2), any(-2.6, 2.6), 0.013, any(0.16, 0.42));
  if (what === "thud") for (let k = 0; k < 3; k++) puff("dust", p[0], p[1], p[2], any(-0.6, 0.6), any(0, 0.6), any(-0.6, 0.6), 0.14, any(0.5, 0.9), 0.35);
  if (what === "cut") { const s = y ? Math.atan2(y.x - (x?.x ?? y.x - 1), y.z - (x?.z ?? y.z)) : 0; for (let k = 0; k < 11; k++) puff("blood", p[0], p[1], p[2], Math.sin(s) * any(-0.4, 2) + any(-0.7, 0.7), any(0, 2), Math.cos(s) * any(-0.4, 2) + any(-0.7, 0.7), any(0.008, 0.022), any(0.35, 0.7), 1); }
  if (what === "fall") { const f = x; for (let k = 0; k < 7; k++) late.push([now + 0.42 + k * 0.03, () => puff("dust", f.at[0] + any(-0.6, 0.6), ground(f.at[0], f.at[2]) + 0.1, f.at[2] + any(-0.6, 0.6), any(-0.9, 0.9), any(0.1, 0.6), any(-0.9, 0.9), any(0.3, 0.6), any(1.2, 2.6), 0.42)]); }
  if (what === "down") for (let k = 0; k < 5; k++) late.push([now + 0.4 + k * 0.03, () => puff("dust", x.at[0] + any(-0.5, 0.5), ground(x.at[0], x.at[2]) + 0.1, x.at[2] + any(-0.5, 0.5), any(-0.9, 0.9), any(0.1, 0.5), any(-0.9, 0.9), any(0.3, 0.5), any(1, 2), 0.4)]);
  if (what === "dust") puff("dust", p[0], p[1], p[2], any(-0.6, 0.6), any(0.1, 0.4), any(-0.6, 0.6), 0.35, any(1, 2), 0.35);
  if (what === "chief") tellWord("Their chief is dead."); if (what === "general") tellWord(war.set.guard === "none" ? "The headman has fallen." : "The general has fallen."); if (what === "duel") tellWord("Everybody else stands back from them.");
  if (what === "gate") { shake = Math.max(shake, 0.4); for (let k = 0; k < 5; k++) puff("dust", FIELD.gate.x - 1.6, any(0.6, 2), x.z + any(-0.4, 0.4), any(-1, 0), any(-0.2, 0.4), any(-0.5, 0.5), 0.25, 1, 0.5); }
  if (what === "contact") { shake = 1; play("horn"); } if (what === "won") play("horn");
  if (["clang", "thud", "cut", "fall", "bow", "miss", "gate"].includes(what)) play(what, p); director?.happened(what, x, y);
}
const late = [];
function tellWord(t) { $("word").textContent = t; $("word").classList.add("on"); wordUntil = now + 3.2; }
const told = {}; function watch() { if (now > wordUntil) $("word").classList.remove("on"); if (asked) return; const say = (k, n, t) => { if (!told[k] && war[k] >= n) { told[k] = 1; tellWord(t); } }; say("broke", 3, "Some of them won’t wait for the order."); say("deserted", 2, "Men who haven’t been paid are slipping away."); say("stayed", 1, "Some of them won’t leave the fallen."); }
function ask(q, answer) {
  asked = q; slowGoal = 0.07; play("horn"); document.body.classList.add("film"); $("who").textContent = q.title; $("said").textContent = q.text; $("talk").hidden = false; director.general();
  $("say").replaceChildren(...q.options.map((o) => { const b = document.createElement("button"); b.type = "button"; b.textContent = "“" + o.say + "”"; b.onclick = () => { if (asked !== q) return; asked = null; $("talk").hidden = true; slowGoal = 1; answer(o.key); director.chosen(o.key); play("drum"); }; return b; }));
  if (still) window.asked = q.options.map((o) => o.key);
}
const say = (n, one, many) => (n === 0 ? `No ${many}` : n === 1 ? `One ${one}` : `${n} ${many}`);
function end(o) {
  const title = o.won ? "They ran for their boats." : o.waited ? "They took what they wanted and left." : "Thebes has fallen to them.";
  const text = o.won ? (o.lost > o.start * 0.55 ? "There aren’t many left on your side to cheer about it." : o.chased ? "Your men followed them all the way to the water, and few of the boats had enough hands to row." : o.prisoners ? "Those who couldn’t run fast enough are on their knees in the road, waiting to hear what you’ll do with them." : "Some of your men are still shouting at the boats, and somebody has started to sing.") : o.waited ? "The gate held and the gods are safe. The people outside it will remember that you stayed in." : o.none ? "The people of the city stood in the road with axes and clubs, and it wasn’t enough. They’re inside the first court." : "They’re inside the first court, and the fires can be seen from across the river.";
  $("ending").textContent = title; $("told").textContent = text; const list = [`${say(o.lost, "of your men", "of your men").replace("No of your men", "None of your men")} fell, out of ${o.start}.`.replaceAll("your men", o.none ? "the people who stood up to them" : "your men"), `${say(o.killed, "of them", "of them").replace("No of them", "None of them")} fell, out of ${o.total}.`, o.grain === 5 ? "The granary is untouched." : o.grain === 0 ? "The whole granary burned." : `${["", "One", "Two", "Three", "Four"][5 - o.grain]} of the five full grain bins burned.`, o.town ? `${say(o.town, "person", "people")} from the market died in the street.` : "Everybody from the market got away."]; if (o.gold || o.stolen) list.push(o.stolen ? `${say(o.gold, "load", "loads")} of gold ${o.gold === 1 ? "is" : "are"} safe. ${say(o.stolen, "man", "men")} carried the rest away and never came back.` : "The gold is safe in the northern houses.");
  if (o.chief) list.push(o.general ? "Their chief is dead, and so is your general." : "Their chief is dead."); else if (o.general) list.push(o.none ? "The headman died in the road." : "Your general died in the road."); if (o.prisoners) list.push(`${say(o.prisoners, "raider was", "raiders were")} taken alive.`); if (o.deserted) list.push(`${say(o.deserted, "man", "men")} ran away in the middle of it, because they hadn’t been paid.`); if (o.broke > 4) list.push("Your men didn’t wait for the order, and left gaps in the line."); if (o.stayed) list.push(`${say(o.stayed, "man", "men")} wouldn’t go back to the gate without the wounded.`);
  $("counts").replaceChildren(...list.map((t) => { const li = document.createElement("li"); li.textContent = t; return li; })); $("end").hidden = false; document.body.classList.remove("film");
}

// ---- one moment
const eyes = V(0, 0, 0), front = V(0, 0, 0), focus = V(0, 0, 0); let dusty = 0;
function world(dt) {
  slow += (slowGoal - slow) * Math.min(1, dt * 3.5); const step = Math.min(dt, 0.05) * slow; now += step; shared.uTime.value = now;
  while (late.length && late[0][0] < now) late.shift()[1]();
  if (war) {
    const n = step > 1 / 45 ? 2 : 1; if (step > 0) for (let k = 0; k < n; k++) war.b.step(step / n); // while it waits for the button, time stands still
    // the feet of running men raise the dust that hangs over the road
    dusty += step; if (dusty > 0.05) { dusty = 0; const M = war.b.men; for (let k = 0; k < 16; k++) { const m = M[Math.floor(Math.random() * M.length)]; if (!m || m.gone || m.fall || m.within) continue; if (m.speed > 2.2) puff("dust", m.x + any(-0.3, 0.3), m.y + 0.12, m.z + any(-0.3, 0.3), m.vx * 0.14, any(0.15, 0.55), m.vz * 0.14, any(0.35, 0.8), any(2.2, 5.5), 0.26); else if (m.fight && Math.random() < 0.3) puff("dust", m.x, m.y + 0.08, m.z, any(-0.4, 0.4), any(0.05, 0.3), any(-0.4, 0.4), 0.3, any(1, 2.4), 0.24); }
      for (const m of M) if (m.weapon === "torch" && !m.gone && !m.fall && m.lastAxis && Math.random() < 0.8) { tip(m); puff("fire", T[0], T[1], T[2], m.vx * 0.5, any(0.7, 1.4), m.vz * 0.5, any(0.1, 0.17), any(0.25, 0.5), 0.9); }
      for (const f of war.burning) { const s = f.size * smooth(0, 5, now - f.since2), [x, y, z] = f.at; for (let k = 0; k < 2; k++) puff("fire", x + any(-1, 1) * s, y + any(0, 0.5), z + any(-1, 1) * s, any(-0.2, 0.4), any(1.6, 3.4), any(-0.3, 0.3), any(0.4, 0.9) * s * 0.6, any(0.5, 1.1), 0.85); if (Math.random() < 0.55) puff("smoke", x + any(-1, 1) * s, y + 2, z + any(-1, 1) * s, any(0.3, 1), any(2.2, 3.6), any(-0.6, 0.1), any(0.9, 1.7) * s * 0.7, any(7, 13), 0.42); }
    }
    watch(); war.burning.forEach((f) => (f.since2 ??= now)); fires.forEach((l, k) => { const f = war.burning[war.burning.length - 1 - k]; l.intensity = f ? 260 * smooth(0, 5, now - f.since2) * (0.85 + 0.15 * Math.sin(now * 13 + k * 2) * Math.sin(now * 7.3)) : 0; if (f) l.position.set(f.at[0], f.at[1] + 3, f.at[2]); });
    leaves.forEach(([g, s]) => (g.rotation.y = s * war.gate * 1.62));
    const alive = war.b.men.length, fight = war.b.fights.length; crowd(clamp(0.12 + (war.phaseRun = war.front > -200 ? 0.3 : 0.15) + fight * 0.012, 0, 0.62) * (alive ? 1 : 0) * (war.over ? 0.8 : 1), 1 - slow); if (now > drumAt && !war.contact) { drumAt = now + 0.72; play("drum"); }
  }
}
const T = [0, 0, 0]; function tip(m) { const q = m.arm; T[0] = q[9] + q[3] * 0.52; T[1] = q[10] + q[4] * 0.52; T[2] = q[11] + q[5] * 0.52; return T; }
let reach = phone ? 0.55 : 1, exposure = 1;
function frame(dt) {
  world(dt); shake *= Math.exp(-dt * 3); director.move(dt, now, shake); const s = director.view; camera.position.copy(s.eye); if (Math.abs(camera.fov - s.lens) > 0.01) { camera.fov = s.lens; camera.updateProjectionMatrix(); } camera.lookAt(s.look); if (s.roll) camera.rotateZ(s.roll); camera.updateMatrixWorld(); eyes.copy(camera.position); front.copy(s.look).sub(eyes).normalize(); listen(eyes.toArray());
  const inside = eyes.x > 15 && eyes.x < 69 && Math.abs(eyes.z) < 51 && eyes.y < 23; exposure += (base * (inside ? 1.8 : 1) - exposure) * Math.min(1, dt * 1.6); renderer.toneMappingExposure = exposure;
  for (const p of parts) { p.see?.(eyes, reach); p.tick?.(); p.life.see(eyes, reach); }
  // nobody stands in front of the lens: whoever is that close is left out until the next cut
  if (war) for (const m of war.b.men) { if (director.fresh) m.hidden = false; if (!m.fall && !m.gone && !director.subjects.includes(m) && Math.hypot(m.x - eyes.x, m.y + 1.1 - eyes.y, m.z - eyes.z) < 1.75) m.hidden = true; } director.fresh = false;
  if (war) { war.b.show(dt * slow); showMen(war.b.men.filter((m) => !m.gone && !m.hidden), eyes, front, reach * clamp(40 / camera.fov, 0.8, 2.2)); }
  sendEffects(); const far = Math.min(s.eye.distanceTo(s.look), 95), r = clamp(far * 0.9 + 9, 14, 90); focus.copy(eyes).addScaledVector(front, Math.min(far, r * 0.95)); shadows(focus, r);
  renderer.info.reset(); renderer.render(scene, camera);
}

// ---- beginning, ending and the buttons
const SET = { guard: "many", nature: "", smiths: "yes", wall: "", general: "careful" };
for (const f of document.querySelectorAll("fieldset")) f.onclick = (e) => { const v = e.target.dataset.v; if (v === undefined) return; SET[f.dataset.set] = v; for (const b of f.querySelectorAll("button")) b.setAttribute("aria-pressed", b === e.target); if (f.dataset.set === "guard") for (const k of ["nature", "smiths", "general"]) $("f-" + k).hidden = v === "none"; if (f.dataset.set === "wall") wall.visible = !!v; if (!playing) ready(); };
let seed = still ? +(params.get("seed") || 1) : Math.floor(Math.random() * 1e9);
function ready() { clearDropped(); clearEffects(); late.length = 0; wall.visible = !!SET.wall; war = raid({ ...SET, smiths: !!SET.smiths, wall: !!SET.wall }, seed, { height: ground, happen, ask, end, waiting: () => !!asked }, FIELD, plan); for (const k in told) delete told[k]; $("word").classList.remove("on"); director = directorFor(war, { ground, phone, random: still ? chance(seed + 5) : Math.random }); war.b.step(1 / 60); hour = 17.0 + (seed % 7) * 0.06; light(hour); }
let hour = 17.2;
function begin() { startSound(); playing = true; $("start").hidden = true; $("end").hidden = true; $("corner").hidden = false; play("horn"); director.begin(); }
$("go").onclick = begin; $("again").onclick = () => { document.body.classList.remove("seen"); setTimeout(() => { seed = Math.floor(Math.random() * 1e9); playing = false; $("end").hidden = true; $("start").hidden = false; $("corner").hidden = true; ready(); document.body.classList.add("seen"); }, still ? 0 : 1100); };
$("sound").onclick = () => { setSound(!sounding()); $("sound").textContent = sounding() ? "Sound off" : "Sound on"; }; $("follow").onclick = () => { director.release(); $("follow").hidden = true; };
const view = $("view"), hands = new Map(); let pinch = 0; const taken = () => { if (!playing) return false; director.take(); $("follow").hidden = false; return true; };
view.onpointerdown = (e) => { view.setPointerCapture(e.pointerId); hands.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; };
view.onpointermove = (e) => { const was = hands.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; if (hands.size === 1 && Math.hypot(dx, dy) < 3 && !director.mine) return; hands.set(e.pointerId, [e.clientX, e.clientY]); if (!taken()) return; if (hands.size === 2) { const [a, b] = [...hands.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) director.zoom(pinch / d); pinch = d; director.pan(dx / 2, dy / 2); } else if (e.buttons === 2 || e.shiftKey) director.pan(dx, dy); else director.turn(dx, dy); };
view.onpointerup = view.onpointercancel = (e) => { hands.delete(e.pointerId); pinch = 0; }; view.oncontextmenu = (e) => e.preventDefault(); view.addEventListener("wheel", (e) => { e.preventDefault(); if (taken()) director.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

const best = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75); let ratio = best;
function size() { renderer.setPixelRatio(still ? 1 : ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } addEventListener("resize", size);
const said = (t) => ($("wait").textContent = t), breathe = () => new Promise((ok) => setTimeout(ok, 20));
let last = 0, slowFrames = 0, quickFrames = 0, since = 0, frames = 0;
function draw(t) { requestAnimationFrame(draw); const dt = Math.min(0.1, (t - last) / 1000); last = t; if (document.hidden) return; if (!playing) slowGoal = slow = 0; else if (!asked) slowGoal = 1; frame(dt); frames++; if (t - since > 1000) { const fps = (frames * 1000) / (t - since); frames = 0; since = t; if (fps < 29) { slowFrames++; quickFrames = 0; } else if (fps > 54) { quickFrames++; slowFrames = 0; } if (slowFrames > 1) { slowFrames = 0; if (ratio > 0.75) ratio *= 0.8; else reach = Math.max(0.35, reach * 0.8); size(); } if (quickFrames > 9 && ratio < best) { quickFrames = 0; ratio = Math.min(best, ratio * 1.1); size(); } } }
async function start() {
  size(); await statuesReady; scene.add(buildLand(), buildSky()); plant(valleyTrees(), scene); await breathe(); add("temple", (l) => buildTemple("new", l)); said("Filling the granary"); await breathe();
  add("square", (l) => square("mine", l)); for (const side of ["south", "north"]) add(side, (l) => quarter(side, standing(side), l)); add("homes", (l) => neighbourhood(l)); said("Building the houses"); await breathe(); add("city", (l) => buildCity("day", l, phone ? 0.5 : 0.8)); buildWall(); buildGate();
  said("Calling the guard"); await Promise.all([loadMen(), loadMoves(), fetch("thebes-ground.json").then((r) => r.json()).then((j) => (plan = j))]); makeArms(); scene.add(men, arms, makeEffects()); await Promise.all(pending); if (failed.count) { said("Part of Thebes didn't load. Reload the page to try again."); return; }
  ready(); frame(0.016); said("Raiders have landed at the quay. This is a draft of how an attack could look in the game, played out live: no two are the same."); $("choose").hidden = false; document.body.classList.add("seen"); if (still) window.ready = true; else { last = performance.now(); requestAnimationFrame(draw); }
}
if (still) window.battle = { scene, begin(o = {}) { Object.assign(SET, o.set || {}); seed = o.seed ?? seed; playing = false; $("end").hidden = true; ready(); begin(); }, run(seconds, step = 1 / 30) { for (let t = 0; t < seconds; t += step) { world(step); director.move(step, now, 0); war.b.show(step * slow); } }, frame, war: () => war, director: () => director, choose(k) { const o = [...$("say").children][k]; if (asked) o.click(); slow = 1; }, asked: () => asked && asked.options.map((o) => o.key), info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }) };
start();
