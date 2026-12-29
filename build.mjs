// Builds the game into dist/, as one index.html with everything inside it.
//   npm run build   build once
//   npm run dev     build, open a local copy, and rebuild whenever a file changes
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { watch } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = fileURLToPath(new URL(".", import.meta.url));
const dist = join(root, "dist");

async function bundle(entry, options = {}) {
  const result = await esbuild.build({
    entryPoints: [join(root, entry)],
    bundle: true,
    minify: true,
    write: false,
    charset: "utf8",
    legalComments: "none",
    logLevel: "warning",
    ...options,
  });
  return result.outputFiles[0].text;
}

export async function build() {
  const [page, style, script, city] = await Promise.all([
    readFile(join(root, "src/page/index.html"), "utf8"),
    bundle("src/page/style.css", { loader: { ".woff2": "dataurl", ".webp": "dataurl", ".svg": "dataurl" } }),
    bundle("src/main.js", {
      format: "esm",
      target: "es2022",
      loader: { ".bin": "binary", ".webp": "dataurl" },
    }),
    bundle("src/cities/view.js", { format: "esm", target: "es2022" }), // only loaded on the way to a city
  ]);
  // The Refresh button on the title wall compares this number with the one on the website.
  const buildTime = String(Math.floor(Date.now() / 1000));
  const html = page
    .replace("%BUILD_TIME%", () => buildTime)
    .replace("%STYLE%", () => style.trim())
    .replace("%SCRIPT%", () => script.trim().replaceAll("</script", "<\\/script"));
  await mkdir(dist, { recursive: true });
  await cp(join(root, "public"), dist, { recursive: true });
  await writeFile(join(dist, "index.html"), html);
  await writeFile(join(dist, "thebes/city.js"), city);
  console.log(`Built dist/index.html (${Math.round(html.length / 1000)} KB)`);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
};

function serve(port) {
  createServer(async (request, response) => {
    let path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
    if (path.endsWith("/")) {
      path += "index.html";
    }
    try {
      const file = await readFile(join(dist, path));
      response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
      response.end(file);
    } catch {
      response.writeHead(404).end("Not found");
    }
  }).listen(port, "127.0.0.1", () => console.log(`Play it at http://localhost:${port}/`));
}

await build();

if (process.argv.includes("--serve")) {
  serve(Number(process.env.PORT) || 8080);
  let waiting;
  watch(join(root, "src"), { recursive: true }, () => {
    clearTimeout(waiting);
    waiting = setTimeout(() => build().catch((error) => console.error(error.message)), 150);
  });
}
