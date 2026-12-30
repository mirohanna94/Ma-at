// Runs in the browser that draw-hands.mjs opens. It is not part of the game.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Hand, POSES } from "../../src/scribe/figure.js";

const WIDE = 520;
const HIGH = 1040;
const SEEN = 1.0; // how much of the table fits across the picture

function cloth() {
  // A wad of wet linen: a ball pressed flat, with folds.
  const shape = new THREE.SphereGeometry(0.2, 90, 60);
  const at = shape.attributes.position;
  const p = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i);
    const round = Math.atan2(p.z, p.x);
    const folds =
      1 +
      0.07 * Math.sin(round * 3 + 0.6) +
      0.045 * Math.sin(round * 7 + p.y * 9) +
      0.015 * Math.sin(round * 13);
    const creases = 0.2 * Math.sin(p.x * 21 + 5 * p.z) + 0.12 * Math.sin(p.z * 37 - p.x * 12);
    at.setXYZ(i, p.x * folds * 1.05, p.y * 0.45 * (1 + creases), p.z * folds * 0.72);
  }
  shape.computeVertexNormals();
  return new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: "#cfc7b6", roughness: 1 }));
}
function pen() {
  const reed = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.014, 0.8, 14),
    new THREE.MeshStandardMaterial({ color: "#c79a4b", roughness: 0.7 }),
  );
  stem.position.y = 0.44;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.014, 0.08, 14),
    new THREE.MeshStandardMaterial({ color: "#1d130c", roughness: 0.6 }),
  );
  tip.rotation.x = Math.PI;
  tip.position.y = 0;
  reed.add(stem, tip);
  return reed;
}

globalThis.drawHand = async (bytes, which) => {
  const raw = Uint8Array.from(atob(bytes), (letter) => letter.charCodeAt(0));
  const { scene: model } = await new GLTFLoader().parseAsync(raw.buffer, "");
  const hand = new Hand(model, 1);
  const pose = which === "pen" ? POSES.pen : POSES.rest;
  hand.between(pose, pose, 0);

  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.0265, 0.34, 40),
    new THREE.MeshPhysicalMaterial({ color: "#80492d", roughness: 0.6, sheen: 0.25, sheenColor: "#ffb58a" }),
  );
  arm.rotation.x = Math.PI / 2;
  arm.scale.x = 1.12;
  arm.position.z = 0.175;
  hand.band.add(arm);
  for (const [z, thick, colour, metal] of [
    [0.004, 0.0042, "#c8952f", 0.4],
    [0.011, 0.005, "#2d6f86", 0],
    [0.0185, 0.005, "#2d6f86", 0],
    [0.0255, 0.0042, "#c8952f", 0.4],
  ]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, thick / 0.03, 10, 40),
      new THREE.MeshStandardMaterial({ color: colour, roughness: 0.4, metalness: metal }),
    );
    ring.scale.set(0.0315, 0.0275, 0.03);
    ring.position.z = z;
    hand.band.add(ring);
  }

  const stage = new THREE.Scene();
  stage.add(new THREE.HemisphereLight("#fff6e4", "#a9825a", 2.1));
  const sun = new THREE.DirectionalLight("#fff0d4", 2.4);
  sun.position.set(-2, 5, -1.5);
  stage.add(sun);
  // The fingers point along -z. The scribe sits across from you, so they come down the screen.
  const holder = new THREE.Group();
  holder.add(hand.group);
  stage.add(holder);
  let touches;
  if (which === "pen") {
    hand.group.rotation.set(-0.1, 0, 0.5);
    hand.group.updateMatrixWorld(true);
    const pinch = hand.group.localToWorld(hand.pinch.clone());
    const reed = pen();
    reed.position.set(pinch.x + 0.04, pinch.y - 0.12, pinch.z - 0.11);
    // It leans back over the first finger, towards the shoulder.
    reed.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(-0.5, 0.75, 0.3).normalize(),
    );
    holder.add(reed);
    touches = reed.position.clone();
  } else {
    const wad = cloth();
    const middle = hand.group.localToWorld(hand["middle-fingerTip"].clone());
    wad.position.set(middle.x - 0.02, middle.y - 0.07, middle.z + 0.08);
    holder.add(wad);
    touches = wad.position.clone();
  }
  holder.rotation.y = which === "pen" ? 0.35 : 0.2;
  holder.updateMatrixWorld(true);
  touches.applyMatrix4(holder.matrixWorld);

  const camera = new THREE.OrthographicCamera(-SEEN / 2, SEEN / 2, SEEN, -SEEN, 0.1, 20);
  camera.up.set(0, 0, 1);
  camera.position.set(touches.x, 6, touches.z + SEEN * 0.72);
  camera.lookAt(camera.position.x, 0, camera.position.z);
  camera.updateMatrixWorld(true);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(WIDE, HIGH, false);
  renderer.setClearColor(0, 0);
  renderer.render(stage, camera);
  const seen = touches.project(camera);
  return {
    picture: renderer.domElement.toDataURL("image/png"),
    point: [(seen.x + 1) / 2, (1 - seen.y) / 2].map((part) => Math.round(part * 1000) / 1000),
  };
};
