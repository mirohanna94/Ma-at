// The whole screen with its words and buttons, on a computer and on a phone: node shoot-screens.cjs <folder> <out folder> <name=WxH> ...
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const [root, to, ...sizes] = process.argv.slice(2), TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".bin": "application/octet-stream" };
(async () => {
  const server = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => (e ? (s.writeHead(404), s.end()) : (s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "text/plain" }), s.end(d)))); }).listen(0), port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  await Promise.all(sizes.map(async (s) => {
    const [name, wh] = s.split("="), [width, height] = wh.split("x").map(Number), page = await browser.newPage({ viewport: { width, height } }); page.on("pageerror", (e) => console.log(name, "ERROR", e.message, (e.stack || "").split("\n")[1])); page.on("response", (r) => r.status() === 404 && console.log("404", r.url()));
    await page.route(/fonts\.g/, (r) => r.abort()); await page.goto(`http://localhost:${port}/?still&seed=3`); await page.waitForFunction("window.ready", null, { timeout: 170000 }); const shot = (n) => page.screenshot({ path: `${to}/${name}-${n}.png` });
    await page.waitForTimeout(1300); await shot("start"); await page.evaluate(() => { const B = window.battle; B.begin({ seed: 3 }); while (!B.asked()) B.run(1 / 15, 1 / 30); B.run(0.3); B.frame(0.001); }); await page.waitForTimeout(900); await shot("choice");
    await page.evaluate(() => { const B = window.battle; B.choose(0); for (let t = 0; t < 16; t += 1 / 15) { B.run(1 / 15, 1 / 30); } B.frame(0.001); }); await page.waitForTimeout(300); await shot("fight");
    await page.evaluate(() => { const B = window.battle; for (let t = 0; t < 120 && document.getElementById("end").hidden; t += 1 / 10) { if (B.asked()) B.choose(0); B.run(1 / 10, 1 / 20); } B.frame(0.001); }); await page.waitForTimeout(300); await shot("end"); await page.close();
  })); await browser.close(); server.close();
})();
