// Two or more men fighting on the plain floor, so that every blow can be looked at. ?pairs=&seed=&start=&step=&count= makes a strip of moments.
import * as THREE from "./three.js";
import { dress, look, pending, shared } from "./lib.js";
import { loadMen, men, showMen } from "./men.js";
import { loadMoves } from "./moves.js";
import { arms, makeArms } from "./arms.js";
import { battle } from "./battle.js";
import { begin } from "./clash.js";
const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d), W = num("w", 400), H = num("h", 400), count = num("count", 12), across = num("across", 6);
document.body.style.background = "#222"; const sheet = document.getElementById("view"); sheet.width = W * across; sheet.height = H * Math.ceil(count / across); const pen = sheet.getContext("2d"), canvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(num("lens", 32), W / H, 0.05, 400); scene.background = new THREE.Color("#c9b190"); scene.fog = new THREE.FogExp2("#d9c6a6", 0.0001);
const sun = new THREE.DirectionalLight("#ffd9a8", 3.6), sky = new THREE.HemisphereLight("#a9bedd", "#a9835a", 1.5); sun.position.set(-6, 7, 6); shared.uSun.value.copy(sun.position).normalize(); shared.uHaze.value = 0; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.02; const c = sun.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; c.far = 40;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), dress(new THREE.MeshStandardMaterial({ color: "#a98a62", roughness: 1 }))); floor.receiveShadow = true;
await Promise.all([loadMen(), loadMoves()]); makeArms(); scene.add(sun, sky, floor, men, arms); look("ground"); await Promise.all(pending);
const told = []; let last = null;
const b = battle({ seed: num("seed", 1), happen: (what, x, y) => { if (what !== "meet" && what !== "miss") told.push(b.now.toFixed(2) + " " + what + (what === "fall" ? " " + x.fallKind : "")); if (what === "fall") last = x; } });
const pairs = num("pairs", 1); for (let k = 0; k < pairs; k++) { const z = (k - (pairs - 1) / 2) * 2.4, p = b.add(0, -1.6, z, Math.PI / 2, { task: "seek", weapon: q.get("ours") || undefined }), n = b.add(1, 1.6, z, -Math.PI / 2, { task: "seek", weapon: q.get("theirs") || undefined }); const f = b.pair(p, n); if (q.has("bare")) { if (q.get("bare").includes("0")) p.shield = null; if (q.get("bare").includes("1")) n.shield = null; } if (q.has("round")) n.shield = "round"; const c = q.get("clash"); if (c === "tackle") { n.x = 7; n.vx = -4; f.runs = n; } else if (c) { f.next = 99; const [x, y] = q.has("turn") ? [n, p] : [p, n]; f.start = () => { if (f.started || !f.ready || b.now < 0.5) return; f.started = true; begin(b, f, c, x, y); if (q.has("wins")) f.clash.wins = q.get("wins") === "x" ? x : y; }; } }
const step_ = b.step; b.step = (dt) => { for (const f of b.fights) f.start?.(); step_(dt); };
b.power = [num("p0", 1), num("p1", 1)];
const eye = new THREE.Vector3(...(q.get("eye") || "0.5,1.7,6").split(",").map(Number)), at = new THREE.Vector3(...(q.get("at") || "0,0.95,0").split(",").map(Number)); const front = at.clone().sub(eye).normalize();
const dt = 1 / 60, start = num("start", 0), step = num("step", 0.15); let when = 0, k = 0; const until = q.get("until"); // until=fall waits for the first man to fall
let began = start; if (until) { while (!last && when < 60) { b.step(dt); b.show(dt); when += dt; } began = when + num("after", 0); }
while (k < count) {
  while (when < began + k * step) { b.step(dt); b.show(dt); when += dt; }
  const f = last || b.men[0], x = q.has("follow") ? (b.men[0].at[0] + b.men[1].at[0]) / 2 : 0, z = q.has("follow") ? (b.men[0].at[2] + b.men[1].at[2]) / 2 : 0; void f;
  camera.position.set(eye.x + x, eye.y, eye.z + z); camera.lookAt(at.x + x, at.y, at.z + z); camera.updateMatrixWorld(); sun.position.set(-6 + x, 7, 6 + z); sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld();
  b.show(0); showMen(b.men.filter((m) => !m.gone), camera.position, front); renderer.render(scene, camera); pen.drawImage(canvas, (k % across) * W, Math.floor(k / across) * H); pen.fillStyle = "#222"; pen.fillText(when.toFixed(2), (k % across) * W + 8, Math.floor(k / across) * H + 14); k++;
}
console.warn(told.join(" | ")); window.done = true;
