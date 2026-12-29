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
const glyphs = (await readFile(here + "glyphs.woff2")).toString("base64");
const solid = (await readFile(here + "glyphs-solid.woff2")).toString("base64");
const page = (await readFile(root + "src/page/index.html", "utf8"))
  .replace("%BUILD_TIME%", "0")
  .replace("%STYLE%", () => style)
  .replace(
    "</style>",
    () =>
      `@font-face{font-family:Glyph;src:url(data:font/woff2;base64,${glyphs})}@font-face{font-family:GlyphSolid;src:url(data:font/woff2;base64,${solid})}</style>`,
  )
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
// Words of the time, except for the garden, which is a pool and a tree. The spymaster is "the eyes and ears".
const SIGNS = {
  hers: "𓈞𓏏𓁐",
  yours: "𓉐𓉻",
  children: "𓄟𓀔",
  kitchen: "𓏐𓏊",
  garden: "𓈙𓆭",
  shrine: "𓊹𓉐",
  commander: "𓅓𓂋𓀎",
  spymaster: "𓁹𓄔",
  scrolls: "𓉐𓏛",
  guards: "𓀎𓏥",
  empty: "𓆄𓅱",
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
const drawPalace = async ([who, plan]) => {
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
      ([place, NAMES, SIGNS, plan]) => {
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
            { x: near + (wall - near) * (wall > 5 ? 0.7 : 0.45), y: 0, z: (left + right) / 2 },
            innerWidth / innerHeight,
          );
          const name = document.createElement("div");
          name.className = "draft-name";
          name.style.cssText = "position:fixed;inset:0;z-index:9;pointer-events:none";
          name.innerHTML = `<span class="place-name" style="left:${x * 100}%;top:${y * 100}%"><i data-sign="${SIGNS[what]}">${SIGNS[what]}</i>${NAMES[what]}</span>`;
          document.body.append(name);
        }
      },
      [place, NAMES, SIGNS, plan],
    );
    await tab.waitForTimeout(2500);
    await tab.screenshot({ path: `${out}/${who}-${tag}.jpg`, type: "jpeg", quality: 90, timeout: 90000 });
  }
  await tab.close();
};
// One after the other, because each needs the whole computer. The fifth word says which of them to draw.
for (const palace of Object.entries(PALACES)) {
  if (!process.argv[5] || process.argv[5].split(",").includes(palace[0])) {
    await drawPalace(palace);
  }
}
await browser.close();
server.close();
await rm(root + "dist/draft.html");
