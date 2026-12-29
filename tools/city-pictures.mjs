// Takes photographs of a city that is drawn at its true size, without playing up to them. Build the game first.
//   node tools/city-pictures.mjs <folder> <name> ["{ spot, look, phone, covered }"] [another name and settings...]
// `spot` is one of src/cities/spots.js, or thebes or street for the view with the signs. `look` is laid over the ordinary one, and `stand` is
// [[x, y, z], [x, y, z]], where the camera is and what it looks at.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const [folder, ...list] = process.argv.slice(2);
const dist = new URL("../dist", import.meta.url).pathname;
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".json": "application/json" };
const server = createServer(async (request, response) => {
  const path = request.url.split("?")[0];
  try {
    const file = path === "/" ? "<!DOCTYPE html><title>x</title>" : await readFile(join(dist, path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] || "text/html" });
    response.end(file);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const quarter = (trade, level = "thriving", done = false) => ({ trade, level, done });
const ORDINARY = {
  city: "day",
  temple: "new",
  season: 0,
  hour: 16.2,
  bins: 4,
  books: true,
  quarters: { south: quarter("artists"), north: quarter("smiths") },
  street: "waiting",
  home: {
    bread: "",
    well: false,
    fight: "",
    quiet: false,
    child: "",
    goose: false,
    lame: true,
    grown: false,
  },
  today: {},
};
const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
for (let k = 0; k < list.length; k += 2) {
  const {
    spot = "thebes",
    look = {},
    stand,
    phone,
    covered,
    signs = [],
  } = new Function("return " + (list[k + 1] || "{}"))();
  const size = phone ? { width: 390, height: 844 } : { width: 1200, height: 700 };
  const page = await browser.newPage({ viewport: size });
  page.on("pageerror", (error) => console.log("ERROR", error.stack));
  page.on("console", (message) => message.type() === "error" && console.log("page:", message.text()));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.setContent(
    `<style>body{margin:0}canvas{width:100vw;height:100vh;display:block}#s{position:fixed;inset:0;color:#fff;font:19px serif}.citysign{position:absolute;left:0;top:0;background:none;border:0;color:#fff;font:19px serif;text-shadow:0 1px 3px #000}</style><canvas></canvas><div id=s></div>`,
  );
  const began = Date.now();
  const facts = await page.evaluate(
    async ([look, spot, stand, phone, covered, signs]) => {
      const { openCity } = await import("/thebes/city.js");
      const view = await openCity({
        canvas: document.querySelector("canvas"),
        signs: document.querySelector("#s"),
        files: "/thebes/",
        version: "",
        look,
        phone,
        still: 1,
        onTap() {},
        onLost() {},
      });
      if (covered) {
        view.covered(covered);
      }
      if (stand) {
        view.stand(...stand);
      } else if (spot === "thebes" || spot === "street") {
        view.overview(spot, signs);
      } else {
        view.visit(spot);
      }
      view.draw(4);
      return view.draw(4);
    },
    [{ ...ORDINARY, ...look }, spot, stand, phone, covered, signs],
  );
  await page.screenshot({ path: join(folder, list[k] + ".png") });
  console.log(list[k], facts, Date.now() - began, "ms");
  await page.close();
}
await browser.close();
server.close();
