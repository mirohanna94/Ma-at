// A plain floor to look at the soldiers and their moves. ?show=<move>,<move> puts each move in a row, one man for each step of time.
import * as THREE from "./three.js";
import { dress, look, pending, shared } from "./lib.js";
import { ABOVE, BONES, loadMen, men, showMen } from "./men.js";
import { MOVES, heading, loadMoves, place, sample } from "./moves.js";
const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("view"), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(num("lens", 30), innerWidth / innerHeight, 0.05, 400);
scene.fog = new THREE.FogExp2("#d9c6a6", 0.0001); scene.background = new THREE.Color("#c9b190");
const sun = new THREE.DirectionalLight("#ffd9a8", 3.6), sky = new THREE.HemisphereLight("#a9bedd", "#a9835a", 1.5);
sun.position.set(-6, 7, 6); shared.uSun.value.copy(sun.position).normalize(); shared.uHaze.value = 0; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.02; sun.shadow.bias = -0.0005;
const c = sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.far = 40;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), dress(new THREE.MeshStandardMaterial({ color: "#a98a62", roughness: 1 }))); floor.receiveShadow = true;
floor.visible = !q.has("bare"); scene.add(sun, sky, floor, men);
await Promise.all([loadMen(), loadMoves(q.get("moves") || "")]); look("ground"); await Promise.all(pending);
const rowsOf = (q.get("show") || Object.keys(MOVES).join(",")).split(","), steps = num("steps", 10), kinds = (q.get("kinds") || "egyptian,libyan,officer,cropped,townsman").split(",");
const SKIN = ["#74462c", "#875a3b", "#9d7050", "#5f3a26"], WOOL = ["#c9b48c", "#8f4a33", "#6f7d63", "#d8cdb4"], list = [];
rowsOf.forEach((name, j) => { const m = MOVES[name]; for (let k = 0; k < steps; k++) {
  const pose = new Float32Array(BONES * 4), root = [0, 0, 0], at = new Float32Array(BONES * 3), kind = kinds[(num("same", 0) ? j : k) % kinds.length];
  sample(name, num("from", 0) + (m.lasts - num("from", 0)) * (k / Math.max(1, steps - (m.loop ? 0 : 1))), pose, root); heading(pose, root, num("turn", 0.5));
  root[0] += (k - (steps - 1) / 2) * num("gap", 1.1); root[2] -= j * num("deep", 2.2); root[1] -= j * num("down", 0); place(pose, root, at);
  list.push({ kind, row: list.length, pose, at, tone: new THREE.Color(SKIN[(k + j) % 4]), cloth: new THREE.Color(kind === "libyan" ? WOOL[(k + j) % 4] : "#e9dfc9"), seed: (k * 0.37 + j * 0.11) % 1, wears: { egyptian: 1, cropped: 1, officer: 2, libyan: 3 }[kind] || 0, blood: num("blood", 0), beard: kind === "libyan" ? 1 : 0.15 });
} });
const eye = (q.get("eye") || "0,1.6,12").split(",").map(Number), to = (q.get("at") || "0,0.95,0").split(",").map(Number);
camera.position.set(...eye); camera.lookAt(...to); camera.updateMatrixWorld();
showMen(list, camera.position, new THREE.Vector3().subVectors(new THREE.Vector3(...to), camera.position).normalize(), num("reach", 1));
renderer.render(scene, camera); window.done = true;
