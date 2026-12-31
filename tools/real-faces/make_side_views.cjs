// Takes the pictures public/faces/crown-<kind>-<taste>.webp from the side, of the models in src/crown-room/models.js.
//   node tools/real-faces/make_side_views.cjs      (needs Playwright with Chromium)
const { chromium } = require("playwright");
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const root = join(__dirname, "../..");
const esbuild = require(join(root, "node_modules/esbuild"));

const page = `
import * as T from "three";
import { crownModel } from "./src/crown-room/models.js";
const WIDE = 1100, HIGH = 1300, PIXELS = 450; // for each unit of the model
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(WIDE, HIGH);
renderer.localClippingEnabled = true;
const stage = new T.Scene();
const room = new T.Scene();
room.background = new T.Color("#4a3420");
for (const [x, y, z, much] of [[-6, 5, -4, 9], [-6, 1, 5, 3], [-3, 7, 2, 5], [-7, 0.5, 0, 1.6]]) {
  const panel = new T.Mesh(new T.BoxGeometry(3, 3, 0.1), new T.MeshBasicMaterial({ color: new T.Color("#fff0d4").multiplyScalar(much) }));
  panel.position.set(x, y, z);
  panel.lookAt(0, 0, 0);
  room.add(panel);
}
stage.environment = new T.PMREMGenerator(renderer).fromScene(room, 0.03).texture;
const sun = new T.DirectionalLight("#fff3dc", 2.2);
sun.position.set(-5, 5, -4);
stage.add(sun, new T.HemisphereLight("#fff3dc", "#5a4028", 0.7));
const near = new T.Plane(new T.Vector3(-1, 0, 0), 0.1); // the other half of a band is behind the head
const camera = new T.OrthographicCamera(-550 / PIXELS, 550 / PIXELS, 1200 / PIXELS, -100 / PIXELS, 0.1, 20);
camera.position.set(-6, 0.45, 0);
camera.lookAt(0, 0, 0);
window.taken = {};
const tastes = ["", "-soldier", "-priest", "-splendid", "-plain"];
const all = ["band", ...["circlet", "blue", "double"].flatMap((kind) => tastes.map((taste) => kind + taste))];
for (const name of all) {
  const [kind, taste] = name.split("-");
  const crown = crownModel(kind, undefined, taste);
  crown.traverse((part) => {
    part.visible = !["streamer", "horn"].includes(part.name); // from the side these are only a line, or point at you
    if (part.name === "feather") {
      part.rotation.set(0, Math.sign(part.position.x) * Math.PI / 2, 0);
      part.material.emissive.set("#fff");
      part.material.emissiveMap = part.material.map;
      part.material.emissiveIntensity = 0.45;
    }
    if (part.material) {
      part.material.clippingPlanes = kind === "circlet" || kind === "band" ? [near] : [];
      part.material.needsUpdate = true;
    }
  });
  stage.add(crown);
  renderer.render(stage, camera);
  stage.remove(crown);
  window.taken[name] = renderer.domElement.toDataURL("image/webp", 0.88);
}
`;
(async () => {
  const built = await esbuild.build({
    stdin: { contents: page, resolveDir: root },
    bundle: true,
    write: false,
    format: "iife",
  });
  const browser = await chromium.launch({
    args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const tab = await browser.newPage();
  await tab.addScriptTag({ content: built.outputFiles[0].text });
  const taken = await tab.evaluate(() => window.taken);
  for (const [kind, picture] of Object.entries(taken)) {
    writeFileSync(
      join(root, `public/faces/crown-${kind}.webp`),
      Buffer.from(picture.split(",")[1], "base64"),
    );
  }
  await browser.close();
})();
