// Films things from the game for the art review page.
//   node tools/art-review/film.mjs <folder>            every thing in things.js
//   node tools/art-review/film.mjs <folder> <id> ...   only these
//   --stills   one picture of each instead of a clip, --large   at 1280 by 720, --sharp   twice as sharp, --form=2   only its second form
//   node tools/art-review/film.mjs --stills <folder>   one small picture of each form, to check the camera first
// Each form becomes <folder>/<id>-<number>.mp4 with a picture, <id>-<number>.jpg, for before it plays.
// Needs ffmpeg and Playwright's Chromium. No graphics card is needed, but it's slow without one.
import { execSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = fileURLToPath(new URL("../../", import.meta.url));
const { chromium } = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
const stills = process.argv.includes("--stills");
const onlyForm = process.argv.find((word) => word.startsWith("--form="))?.slice(7);
const large = process.argv.includes("--large");
const [folder, ...only] = process.argv.slice(2).filter((word) => !word.startsWith("--"));
if (!folder) {
  throw new Error("Say which folder the clips go in.");
}
await mkdir(folder, { recursive: true });
// A frame of the map takes much longer to draw than one model by itself.
const PACE = { map: { rate: 12, seconds: 4 }, model: { rate: 20, seconds: 5 } };

// The film has to know where people have settled to work, which the game keeps to itself.
const TELLS = {
  "guild-work.js": "globalThis.guildYards = yards;",
  "osiris-statue.js": `globalThis.osirisFalls = (seed) => {
    const look = paintedLook();
    const begun = fallOf(heapOf(seed, 0).chosen, 0);
    return { begun, model: brokenOsiris(begun.group(look), 0) };
  };`,
  "city-people.js": `globalThis.patrolIn = (index, runsHome) => {
    const { folk: people, city } = folk.find((one) => one.city.plan.index === index);
    const spots = people
      .filter((one) => one.role?.medjay && !one.runsHome === !runsHome && one.from < city.lived && one.until > city.size)
      .map((one) => whereNow(one, lastTime + (city.hurry ?? 0), 0));
    return spots.find((spot) => (runsHome ? spot.runs : spot.job && !spot.atHome)) ?? spots.find((spot) => !spot.atHome);
  };`,
  "papyrus-guild.js": "globalThis.papyrusGuilds = known;",
  "bank-work.js":
    "globalThis.bankPlace = (city) => { const at = taken().find((one) => one.city === city); return at && [at.x, at.z]; };",
};
const showYards = {
  name: "show-yards",
  setup: (build) =>
    build.onLoad(
      { filter: /src[\\/].*[\\/](guild-work|papyrus-guild|bank-work|osiris-statue|city-people)\.js$/ },
      async ({ path }) => ({
        contents: (await readFile(path, "utf8")) + "\n" + TELLS[basename(path)],
      }),
    ),
};
const bundle = async (entry, options) =>
  (
    await esbuild.build({
      entryPoints: [join(root, entry)],
      bundle: true,
      write: false,
      charset: "utf8",
      ...options,
    })
  ).outputFiles[0].text;
const [page, style, script] = await Promise.all([
  readFile(join(root, "src/page/index.html"), "utf8"),
  bundle("src/page/style.css", { loader: { ".woff2": "dataurl", ".webp": "dataurl", ".svg": "dataurl" } }),
  bundle("tools/art-review/game-on-film.js", {
    loader: { ".webp": "dataurl", ".bin": "binary" },
    format: "esm",
    target: "es2022",
    plugins: [showYards],
  }),
]);
const set = join(await mkdtemp(join(tmpdir(), "art-review-")), "index.html");
await writeFile(
  set,
  page
    .replace("%BUILD_TIME%", () => "0")
    .replace("%STYLE%", () => style)
    .replace("%SCRIPT%", () => script.replaceAll("</script", "<\\/script")),
);

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const tab = await browser.newPage({
  viewport: large ? { width: 1280, height: 720 } : { width: 640, height: 480 },
  deviceScaleFactor: process.argv.includes("--sharp") ? 2 : 1,
});
tab.on("pageerror", (error) => console.log("  page error:", error.message.slice(0, 300)));
await tab.goto("file://" + set, { timeout: 120000 });
await tab.waitForFunction(() => globalThis.film, null, { timeout: 120000 });
await tab.waitForTimeout(3000);
const things = (await tab.evaluate(() => film.things())).filter(
  ({ id }) => !only.length || only.includes(id),
);

const picture = (part, seconds = 0.05) =>
  tab
    .evaluate(([at, length]) => film.draw(at, length), [part, seconds])
    .then((text) => Buffer.from(text, "base64"));

async function filmForm(name, { rate, seconds }) {
  const frames = rate * seconds;
  const maker = spawn(
    "ffmpeg",
    `-loglevel error -y -f image2pipe -framerate ${rate} -c:v mjpeg -i - -c:v libx264 -preset slow -crf ${large ? 20 : 25} -pix_fmt yuv420p -movflags +faststart`
      .split(" ")
      .concat(name + ".mp4"),
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  for (let i = 0; i < frames; i++) {
    const frame = await picture(i / frames, 1 / rate);
    if (!i) {
      await writeFile(name + ".jpg", frame);
    }
    if (!maker.stdin.write(frame)) {
      await once(maker.stdin, "drain");
    }
  }
  maker.stdin.end();
  const [failed] = await once(maker, "close");
  if (failed) {
    throw new Error("ffmpeg stopped with " + failed);
  }
}

let failures = 0;
for (const thing of things) {
  const { id, forms } = thing;
  const began = Date.now();
  const failedBefore = failures;
  for (const index of forms.keys()) {
    if (onlyForm && index + 1 !== +onlyForm) {
      continue;
    }
    const name = join(folder, `${id}-${index + 1}`);
    try {
      const { kind, seconds, rate } = await tab.evaluate(
        ([thing, form]) => film.begin(thing, form),
        [id, index],
      );
      await (stills
        ? picture(0)
            .then((shot) => writeFile(name + ".jpg", shot))
            .then(() => tab.evaluate(() => film.work()))
            .then(({ calls, triangles }) => console.log(`  ${name}: ${calls} calls, ${triangles} triangles`))
        : filmForm(name, { ...PACE[kind], ...(seconds && { seconds }), ...(rate && { rate }) }));
    } catch (error) {
      failures++;
      console.log(`  ${id} ${index + 1} FAILED: ${error.message.slice(0, 300)}`);
    }
  }
  // gather.mjs only takes a thing once this is there, so every form has to be.
  if (failures === failedBefore) {
    await writeFile(join(folder, id + ".json"), JSON.stringify(thing));
  }
  console.log(id, forms.length, Math.round((Date.now() - began) / 1000) + "s");
}
await browser.close();
process.exitCode = failures ? 1 : 0;
