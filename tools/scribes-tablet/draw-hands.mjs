// Photographs the scribe's own right hand (src/scribe/figure.js) for the tablet at the top of the screen: once with a pen, and
// once with the wad of linen that washes the ink off. It lies as seen from above, reaching down from the top edge.
//   node tools/scribes-tablet/draw-hands.mjs <folder>
// Needs Playwright's Chromium and ImageMagick.
import { execFileSync, execSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = fileURLToPath(new URL("../../", import.meta.url));
const { chromium } = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
const folder = process.argv[2];
if (!folder) {
  throw new Error("Say which folder the pictures go in.");
}
await mkdir(folder, { recursive: true });

const { outputFiles } = await esbuild.build({
  entryPoints: [join(root, "tools/scribes-tablet/hands-on-film.js")],
  bundle: true,
  write: false,
  format: "iife",
  plugins: [
    {
      name: "show-the-hand",
      setup: (build) =>
        build.onLoad({ filter: /scribe[\\/]figure\.js$/ }, async ({ path }) => ({
          contents: (await readFile(path, "utf8")) + "\nexport { Hand };",
        })),
    },
  ],
});
const glb = (await readFile(join(root, "public/scribe/hand-right.glb"))).toString("base64");
const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const tab = await browser.newPage();
tab.on("pageerror", (error) => console.log(error.message));
tab.on("console", (message) => console.log(message.text()));
await tab.setContent("<body></body>");
await tab.addScriptTag({ content: outputFiles[0].text });
for (const name of ["pen", "cloth"]) {
  const { picture, point } = await tab.evaluate(
    ([bytes, which]) => globalThis.drawHand(bytes, which),
    [glb, name],
  );
  const file = join(folder, `hand-${name}`);
  await writeFile(file + ".png", Buffer.from(picture.split(",")[1], "base64"));
  execFileSync("convert", [file + ".png", "-resize", "50%", "-quality", "88", file + ".webp"]);
  console.log(basename(file), "touches the board at", point);
}
await browser.close();
