// Does anything on the Nile go through anything else? Plays a busy river in every season, looks at every boat and everybody
// near the water many times a second, and says who went through whom, for how long and where.
//   node tools/river-check/river-check.mjs [seconds]     It needs Playwright with Chromium.
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";

const { chromium } = createRequire(import.meta.url)("playwright");
const seconds = Number(process.argv[2] || 120);
const root = new URL("../../", import.meta.url).pathname;
const bundle = async (entry, more = {}) =>
  (await build({ entryPoints: [entry], bundle: true, write: false, charset: "utf8", ...more })).outputFiles[0]
    .text;
const [page, style, script] = await Promise.all([
  readFile(root + "src/page/index.html", "utf8"),
  bundle(root + "src/page/style.css", {
    loader: { ".woff2": "dataurl", ".webp": "dataurl", ".svg": "dataurl" },
  }),
  bundle(root + "tools/river-check/watch.js", {
    format: "esm",
    target: "es2022",
    loader: { ".bin": "binary", ".webp": "dataurl" },
  }),
]);
const file = join(await mkdtemp(join(tmpdir(), "river-")), "index.html");
await writeFile(
  file,
  page
    .replace("%BUILD_TIME%", () => "0")
    .replace("%STYLE%", () => style)
    .replace("%SCRIPT%", () => script.replaceAll("</script", "<\\/script")),
);

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const NAMES = ["flood", "planting", "harvest"];
const results = await Promise.all(
  [0, 1, 2].map(async (season) => {
    const tab = await browser.newPage({ viewport: { width: 400, height: 300 } });
    tab.on("pageerror", (error) => console.log("Page error:", error.message));
    await tab.goto("file://" + file, { timeout: 180000 });
    await tab.waitForFunction(() => window.riverCheck);
    await tab.evaluate((which) => window.riverCheck.begin(which, true), season);
    return tab.evaluate((long) => window.riverCheck.run(long, 0.05), seconds);
  }),
);
await browser.close();
let total = 0;
results.forEach(({ found, people, boats, waited, whoIsWet, swerved }, season) => {
  console.log(
    `\n${NAMES[season]}: ${boats} boats, ${people} people near the water, ${seconds} seconds. The longest that a boat waited: ${waited.toFixed(0)} s. Out of their lanes: ${(swerved * 100).toFixed(0)}%`,
  );
  const rows = Object.entries(found).sort(([, one], [, other]) => other.seconds - one.seconds);
  for (const [kind, { seconds: long, deepest, at }] of rows) {
    total += long;
    console.log(`  ${long.toFixed(1).padStart(6)} s  ${kind}, ${deepest} deep, ${at}`);
  }
  for (const [who, long] of whoIsWet.sort(([, one], [, other]) => other - one).slice(0, 5)) {
    console.log(`      ${long.toFixed(1)} s of people: ${who}`);
  }
});
console.log(`\n${total.toFixed(1)} seconds in all`);
