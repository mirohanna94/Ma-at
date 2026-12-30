// Pictures from the studio: node shoot-studio.cjs <page folder> <width>x<height> <out.png> "<query>" [<out.png> "<query>" ...]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const type = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp" };
(async () => {
  const [root, size, ...jobs] = process.argv.slice(2), [width, height] = size.split("x").map(Number);
  const server = http.createServer((q, a) => fs.readFile(path.join(root, decodeURIComponent(q.url.split("?")[0])), (e, d) => { a.writeHead(e ? 404 : 200, { "content-type": type[path.extname(q.url.split("?")[0])] || "application/octet-stream" }); a.end(d); })).listen(0);
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  await Promise.all(Array.from({ length: jobs.length / 2 }, async (_, k) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|software WebGL/.test(m.text()) && console.log(m.text().slice(0, 1200)));
    page.on("pageerror", (e) => console.log("ERROR", e.stack.slice(0, 700)));
    await page.goto(`http://localhost:${server.address().port}/${jobs[k * 2 + 1].startsWith("pairs") ? "studio-duel" : "studio"}.html?${jobs[k * 2 + 1]}`);
    await page.waitForFunction(() => window.done, null, { timeout: 60000 }).catch(() => console.log("not ready", jobs[k * 2]));
    await page.screenshot({ path: jobs[k * 2], timeout: 60000 });
  }));
  await browser.close(); server.close();
})();
