// node ideas/changing-palaces/draft/make.mjs <folder with the museum's pictures> <out folder>
// Draws the palaces of two pharaohs from above, in the real game, for the picture in this folder. Not part of the game.
import { createRequire } from "node:module";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { build } from "esbuild";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , , out] = process.argv;
const root = new URL("../../../", import.meta.url).pathname;
const here = root + "ideas/changing-palaces/draft/";
const swap = {
  name: "swap",
  setup: ({ onResolve }) =>
    onResolve({ filter: /palace-(spot|rooms)\.js$/ }, ({ path, importer }) =>
      importer.startsWith(here) && path.startsWith("./") ? null : { path: here + path.split("/").pop() },
    ),
};
const bundle = async (stdin, more = {}) =>
  (
    await build({
      ...(stdin.contents ? { stdin } : stdin),
      bundle: true,
      write: false,
      charset: "utf8",
      ...more,
    })
  ).outputFiles[0].text;
const script = await bundle(
  {
    resolveDir: root,
    contents: `import "/mnt/project-files/palace-camera/test-copy.js";
import { onScreen } from "./src/movement/palace-camera.js";
import { ROOMS } from "./src/map/palace-spot.js";
window.draft = { onScreen, ROOMS };`,
  },
  { format: "esm", plugins: [swap], nodePaths: [root + "node_modules"] },
);
const style = await bundle(
  { entryPoints: [root + "src/page/style.css"] },
  { loader: { ".woff2": "dataurl", ".webp": "dataurl", ".svg": "dataurl" } },
);
const page = (await readFile(root + "src/page/index.html", "utf8"))
  .replace("%BUILD_TIME%", "0")
  .replace("%STYLE%", () => style)
  .replace("%SCRIPT%", () => script.replaceAll("</script", "<\\/script"));
await mkdir(out, { recursive: true });
await writeFile(root + "dist/draft.html", page);
const picture = async (name) =>
  "data:image/jpeg;base64," + (await readFile(process.argv[2] + "/" + name + ".jpg")).toString("base64");
const paintings = {};
for (const name of ["shrine", "commander", "spymaster", "scrolls", "guards"])
  paintings[name] = await picture(name);

paintings.empty = paintings.commander;

const PALACES = {
  spymaster: { left: "hers", middle: "yours", right: "shrine", wingBack: "spymaster", wingFront: "scrolls" },
  heir: { left: "empty", middle: "yours", right: "children", wingBack: "hers", wingFront: "guards" },
  army: { left: "commander", middle: "yours", right: "children", wingBack: "hers", wingFront: "guards" },
};
const NAMES = {
  hers: "Her rooms",
  yours: "Your rooms",
  children: "The children",
  kitchen: "Kitchens",
  garden: "Garden",
  shrine: "Shrine",
  commander: "The commander",
  spymaster: "The spymaster",
  scrolls: "Scroll room",
  guards: "Guards’ yard",
  empty: "Empty",
};
// A page opened from the disk isn't allowed to draw its own pictures on a canvas, so it is served.
const server = createServer(async ({ url }, reply) => {
  const file = await readFile(root + "dist" + url).catch(() => null);
  reply.writeHead(file ? 200 : 404, {
    "content-type": url.endsWith(".html") ? "text/html; charset=utf-8" : "image/webp",
  });
  reply.end(file);
}).listen(8123);
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl"] });
const views = [
  ["above", 1, null],
  ...(process.argv[4] ?? "")
    .split(",")
    .filter(Boolean)
    .map((v) => ["in-" + v, 1, v]),
];
for (const [who, plan] of Object.entries(PALACES)) {
  const tab = await browser.newPage({ viewport: { width: 1000, height: 640 }, deviceScaleFactor: 2 });
  tab.on("pageerror", (error) => console.log("ERR", error.message));
  await tab.addInitScript(
    ([a, b]) => {
      window.palacePlan = a;
      window.draftPaintings = b;
    },
    [plan, paintings],
  );
  await tab.goto("http://127.0.0.1:8123/draft.html");
  await tab.waitForFunction(() => window.maat, undefined, { timeout: 120000 });
  await tab.waitForTimeout(6000);
  for (const [tag, , place] of views) {
    if (place && !Object.values(plan).includes(place)) continue;
    await tab.evaluate(
      ([place, NAMES, plan]) => {
        document.body.classList.add("at-court", "in-palace");
        for (const id of ["hud", "tags"]) document.getElementById(id).style.display = "none";
        document.querySelectorAll(".draft-name").forEach((name) => name.remove());
        Object.assign(maat.flight, { at: 1, goal: 1 });
        Object.assign(maat.rise, { at: 1, goal: 1 });
        Object.assign(maat.visit, {
          at: place ? 0.42 : 0,
          goal: place ? 0.42 : 0,
          place,
          from: 0,
          atTheDoor: false,
        });
        if (place) return;
        for (const what of [...Object.values(plan), "kitchen", "garden"]) {
          const { near, wall, left, right } = draft.ROOMS[what];
          const [x, y] = draft.onScreen(
            { x: near + (wall - near) * (wall > 5 ? 0.62 : 0.4), y: 0, z: (left + right) / 2 },
            innerWidth / innerHeight,
          );
          const name = document.createElement("div");
          name.className = "draft-name";
          name.textContent = NAMES[what];
          name.style.cssText = `position:fixed;z-index:9;left:${x * 100}%;top:${y * 100}%;transform:translate(-50%,-50%);background:#f0e2c4ee;color:#3d2719;padding:3px 9px;border-radius:3px;font:600 14px Alegreya,Georgia,serif;white-space:nowrap`;
          document.body.append(name);
        }
      },
      [place, NAMES, plan],
    );
    await tab.waitForTimeout(2500);
    await tab.screenshot({ path: `${out}/${who}-${tag}.jpg`, type: "jpeg", quality: 90 });
  }
  await tab.close();
}
await browser.close();
server.close();
await rm(root + "dist/draft.html");
