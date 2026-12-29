// Puts filmed forms together for the art review page, and adds the game's still pictures.
//   node tools/art-review/gather.mjs <folder with filmed forms> <page folder>
//   node tools/art-review/gather.mjs --pictures <page folder>      the walls, faces and rooms
// Every thing becomes one clip with its forms side by side, two in a row, and one picture of the same. things.json in the
// page folder gets a record of it. A thing that was there before is replaced, and everything else is left alone.
import { execFile, execSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import * as esbuild from "esbuild";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../../", import.meta.url));
const [from, page] = process.argv.slice(2);
if (!page) {
  throw new Error("Say which folder the forms are in, and which folder the page is in.");
}
await mkdir(join(page, "clips"), { recursive: true });

// In the order that the page shows them.
const GROUPS = [
  ["raids", "Raids"],
  ["wear", "Wearing away"],
  ["gods", "Golden gods"],
  ["statues", "Statues"],
  ["cities", "Cities"],
  ["buildings", "Buildings"],
  ["towns", "Farms and towns"],
  ["work", "Work"],
  ["boats", "Boats"],
  ["river", "River and lands"],
  ["walls", "Temple walls"],
  ["people", "Faces and rooms"],
];
const ACROSS = 2;

const lengthOf = async (film) =>
  Number(
    (await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", film]))
      .stdout,
  );

// `files` are all the same size. A clip is made as well if there are films.
async function sideBySide(id, files, wide, high, films) {
  const places = files.map((_, i) => `${(i % ACROSS) * wide}_${Math.floor(i / ACROSS) * high}`).join("|");
  const stack = async (inputs, out, more, before = []) => {
    const each = inputs.map((_, i) => `[${i}:v]scale=${wide}:${high},setsar=1[v${i}]`).join(";");
    const joined = inputs.map((_, i) => `[v${i}]`).join("");
    const filter =
      inputs.length > 1
        ? `${each};${joined}xstack=inputs=${inputs.length}:layout=${places}:fill=0xe6c48d[out]`
        : `[0:v]scale=${wide}:${high}[out]`;
    const args = inputs.flatMap((file) => [...before, "-i", file]);
    await run("ffmpeg", [
      "-loglevel",
      "error",
      "-y",
      ...args,
      "-filter_complex",
      filter,
      "-map",
      "[out]",
      ...more,
      out,
    ]);
  };
  await stack(files, join(page, "clips", id + ".jpg"), ["-frames:v", "1", "-q:v", "4"]);
  if (films) {
    // The short ones go round again until the longest is over.
    const lengths = await Promise.all(films.map(lengthOf));
    await stack(
      films,
      join(page, "clips", id + ".mp4"),
      "-c:v libx264 -preset fast -crf 27 -pix_fmt yuv420p -movflags +faststart -an"
        .split(" ")
        .concat("-t", Math.max(...lengths)),
      ["-stream_loop", "-1"],
    );
  }
}

const today = new Date().toISOString().slice(0, 10);
const added = [];
const record = ({ id, group, name, note, forms }, wide, high, moves) =>
  added.push({ id, group, name, ...(note && { note }), forms, wide, high, moves, filmed: today });

async function gatherFilms() {
  const lists = (await readdir(from)).filter((file) => file.endsWith(".json"));
  for (const list of lists) {
    const thing = JSON.parse(await readFile(join(from, list), "utf8"));
    const files = (kind) => thing.forms.map((_, i) => join(from, `${thing.id}-${i + 1}.${kind}`));
    await sideBySide(thing.id, files("jpg"), 640, 480, files("mp4"));
    record(thing, 640, 480, true);
    console.log(thing.id);
  }
}

// ---- Pictures that don't move ----

const wall = (id, name, forms) => ({ id: "wall-" + id, group: "walls", name, forms });
const LOOKS = {
  fresh: "Newly painted",
  worn1: "After one reign",
  worn2: "After two reigns",
  old: "After three reigns",
  hacked: "Hacked by an heir",
  "over-fresh": "Carved over by an heir",
  "over-worn2": "Carved over, and worn",
};
const PAINTED = {
  hathor: "The wall in your pyramid",
  "amun-boat": "The wall in your temple",
  horus: "The wall by your obelisks",
  smiths: "The wall in your fort",
  fishermen: "The wall at your quay",
};
const WALLS = [
  ...Object.entries(PAINTED).map(([first, name]) =>
    wall(
      first,
      name,
      Object.entries(LOOKS).map(([look, label]) => [label, `walls/${first}-${look}.webp`]),
    ),
  ),
  wall("temples", "Walls in the cities’ temples", [
    ["Bubastis", "walls/cat-worn2.webp"],
    ["Memphis", "walls/carpenters-old.webp"],
    ["Herakleopolis", "walls/rope-old.webp"],
    ["Hermopolis", "walls/scribes-old.webp"],
    ["Thebes", "walls/thutmose-old.webp"],
    ["Sais", "walls/weavers-old.webp"],
    ["Abydos", "walls/abydos-worn2.webp"],
    ["Edfu", "walls/horus-worn2.webp"],
    ["Elephantine", "walls/ships-worn2.webp"],
  ]),
  wall("scenes", "Walls for one scene each", [
    ["Masons", "walls/masons-fresh.webp"],
    ["The heart", "walls/heart-old.webp"],
    ["The vineyard", "walls/vineyard-fresh.webp"],
    ["Senet", "walls/senet-fresh.webp"],
    ["Abydos", "walls/abydos-fresh.webp"],
  ]),
];
const ROOMS = {
  id: "palace-rooms",
  group: "people",
  name: "Rooms of the palace",
  forms: [
    ["Your room", "rooms/yours.webp"],
    ["Throne room", "rooms/throne.webp"],
    ["The children’s room", "rooms/children.webp"],
    ["Garden", "rooms/garden.webp"],
    ["Kitchen", "rooms/kitchen.webp"],
    ["Your wife’s room", "rooms/wall.webp"],
  ],
};
const PEOPLE = {
  queen: "Your wife",
  vizier: "The vizier",
  priest: "The high priest",
  general: "The commander",
  governor: "The governor",
  eyes: "The spy",
  scribe: "The scribe",
};
const MOODS = ["Calm", "Pleased", "Angry", "Afraid", "Hurt"];

async function gatherPictures() {
  const sketch = await mkdtemp(join(tmpdir(), "art-pictures-"));
  const { chromium } = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
  const browser = await chromium.launch();
  const tab = await browser.newPage();
  // Whatever its shape, a picture is shown whole, so all the forms of a thing get the same frame.
  const frame = async (html, wide, high, file) => {
    await tab.setViewportSize({ width: wide, height: high });
    const at = join(sketch, "frame.html");
    await writeFile(
      at,
      `<!DOCTYPE html><meta charset="utf-8"><style>*{margin:0}body{background:#d9bd8b}</style>${html}`,
    );
    await tab.goto("file://" + at);
    await tab.evaluate(() => Promise.all([...document.images].map((one) => one.decode())));
    await tab.screenshot({ path: file, type: "jpeg", quality: 92 });
  };
  const gather = async (thing, wide, high, htmlOf) => {
    const files = [];
    for (const [i, form] of thing.forms.entries()) {
      files.push(join(sketch, `${thing.id}-${i}.jpg`));
      await frame(htmlOf(form), wide, high, files[i]);
    }
    await sideBySide(thing.id, files, wide, high);
    record({ ...thing, forms: thing.forms.map(([name]) => name) }, wide, high, false);
    console.log(thing.id);
  };
  const image = ([, file]) =>
    `<img src="file://${join(root, "public", file)}" style="width:100vw;height:100vh;object-fit:contain">`;
  for (const thing of WALLS) {
    await gather(thing, 1212, 288, image);
  }
  await gather(ROOMS, 960, 560, ([, file]) => image([, file]).replace("contain", "cover"));

  const { outputFiles } = await esbuild.build({
    stdin: {
      contents:
        'export { drawFace, COURT_LOOKS } from "./src/art/faces.js"; export { addCarving } from "./src/art/carved-face.js";',
      resolveDir: root,
    },
    bundle: true,
    write: false,
    format: "iife",
    globalName: "faces",
  });
  const stone = join(root, "src/page/images/wall.webp");
  for (const [who, name] of Object.entries(PEOPLE)) {
    const thing = { id: "face-" + who, group: "people", name, forms: MOODS.map((mood) => [mood]) };
    await gather(
      thing,
      560,
      560,
      ([mood]) =>
        `<div id="f" style="width:560px;height:560px;background:url(file://${stone}) center/cover"></div>
        <script>${outputFiles[0].text.replaceAll("</script", "<\\/script")}
        faces.addCarving();
        f.innerHTML = faces.drawFace(faces.COURT_LOOKS.${who}, "${mood.toLowerCase()}", { carved: true });
        f.firstChild.style.cssText = "width:460px;height:auto;margin:36px 50px";</script>`,
    );
  }
  await browser.close();
}

await (from === "--pictures" ? gatherPictures() : gatherFilms());

// ---- The list ----

const listFile = join(page, "things.json");
const known = await readFile(listFile, "utf8").then(JSON.parse, () => ({ things: [] }));
const things = known.things.map((thing) => added.find(({ id }) => id === thing.id) ?? thing);
things.push(...added.filter(({ id }) => !things.some((thing) => thing.id === id)));
const order = GROUPS.map(([id]) => id);
things.sort((one, other) => order.indexOf(one.group) - order.indexOf(other.group));
// One thing on each line, so that a change to one is easy to see and to make by hand.
await writeFile(
  listFile,
  `{"groups":${JSON.stringify(GROUPS.map(([id, name]) => ({ id, name })))},\n"things":[\n${things.map((thing) => JSON.stringify(thing)).join(",\n")}\n]}\n`,
);
await copyFile(join(root, "tools/art-review/page.html"), join(page, "index.html"));
console.log(`${added.length} added, ${things.length} in all`);
