// Builds the loading trial into one page with everything inside it.
//   node ideas/cargo-boats/packing/build.mjs <out.html>
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const bundle = async (entry, options = {}) => {
  const result = await esbuild.build({
    entryPoints: [here(entry)],
    bundle: true,
    minify: true,
    write: false,
    charset: "utf8",
    legalComments: "none",
    logLevel: "warning",
    loader: { ".woff2": "dataurl", ".webp": "dataurl", ".svg": "dataurl" },
    ...options,
  });
  return result.outputFiles[0].text;
};
const [page, style, script] = await Promise.all([
  readFile(here("page.html"), "utf8"),
  bundle("page.css"),
  bundle("main.js", { format: "esm", target: "es2022" }),
]);
const html = page
  .replace("%STYLE%", () => style.trim())
  .replace("%SCRIPT%", () => script.trim().replaceAll("</script", "<\\/script"));
await writeFile(process.argv[2], html);
console.log(`Built ${process.argv[2]} (${Math.round(html.length / 1000)} KB)`);
