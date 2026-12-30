// node play-live.cjs <folder with the page> [pictures.png]
// Plays the page as a person does (its own clock, the button pressed) and reads whether the men's legs move
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const root = process.argv[2], T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".bin": "application/octet-stream" };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } if (f.endsWith("raid.js")) d = Buffer.from(d.toString() + "\nwindow.warNow = () => war;\n"); r.writeHead(200, { "Content-Type": T[path.extname(f)] || "text/plain" }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 360, height: 220 } });
  p.on("pageerror", (e) => console.log("ERR", e.message)); await p.route(/fonts\.g/, (r) => r.abort());
  await p.goto(`http://localhost:${s.address().port}/`); await p.waitForSelector("body.seen", { timeout: 60000 }); await p.waitForTimeout(2500);
  const look = () => p.evaluate(() => {
    const w = window.warNow(), M = w.b.men.filter((m) => !m.gone && !m.fall), c = {}; let moving = 0;
    for (const m of M) if (Math.hypot(m.vx, m.vz) > 1.5) { moving++; c[m.clip] = (c[m.clip] || 0) + 1; }
    return { now: +w.b.now.toFixed(1), men: M.length, speedNaN: M.filter((m) => !(m.speed >= 0)).length, reallyNaN: M.filter((m) => m.really !== undefined && !(m.really >= 0)).length, moving, clips: c };
  });
  console.log("before", JSON.stringify(await look()));
  await p.click("#go");
  for (let k = 0; k < 5; k++) { await p.waitForTimeout(6000); console.log(JSON.stringify(await look())); }
  if (process.argv[3]) { // pictures of the page itself, one after the other
    const shots = []; for (let k = 0; k < 12; k++) shots.push((await p.screenshot({ type: "jpeg", quality: 90 })).toString("base64"));
    const q = await b.newPage({ viewport: { width: 1440, height: 660 } }); await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,360px)">` + shots.map((x) => `<img src="data:image/jpeg;base64,${x}">`).join("")); await q.screenshot({ path: process.argv[3] });
  }
  await b.close(); s.close();
})();
