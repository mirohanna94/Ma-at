// Plays a raid without a person and takes pictures of it: node shoot-raid.cjs <folder with the page> <WxH> <out.png> "seed=1&at=5,9,14&choose=0,1&guard=many&wall=yes&general=proud&cols=3" ["shot=duel&..."]
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const [root, wh, ...jobs] = process.argv.slice(2), [w, h] = wh.split("x").map(Number), TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".bin": "application/octet-stream" };
(async () => {
  const server = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => (e ? (s.writeHead(404), s.end()) : (s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "text/plain" }), s.end(d)))); }).listen(0), port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const run = async (out, query) => {
    const q = new URLSearchParams(query), page = await browser.newPage({ viewport: { width: w, height: h } }); page.on("pageerror", (e) => console.log("ERROR", e.message, (e.stack || "").split("\n")[1])); page.on("console", (m) => m.type() === "error" && !/net::|404/.test(m.text()) && console.log(m.text().slice(0, 600)));
    await page.route(/fonts\.g/, (r) => r.abort()); await page.goto(`http://localhost:${port}/?still&seed=${q.get("seed") || 1}`); await page.waitForFunction("window.ready", null, { timeout: 170000 });
    const times = (q.get("at") || "4").split(",").map(Number), choose = (q.get("choose") || "0,0").split(",").map(Number), cols = +(q.get("cols") || 3), set = {}; for (const k of ["guard", "nature", "smiths", "wall", "general"]) if (q.has(k)) set[k] = q.get(k);
    const pictures = await page.evaluate(async ([times, choose, set, seed, shot, bare]) => {
      const B = window.battle, out = [], c = document.getElementById("view"); if (times[0] > 0) B.begin({ set, seed }); let t = 0, n = 0; const log = [];
      const step = () => { B.run(1 / 30); t += 1 / 30; const a = B.asked(); if (a) { log.push(t.toFixed(1) + " " + a.join("/") + " -> " + a[Math.min(choose[n] || 0, a.length - 1)]); if (!bare) { return true; } B.choose(Math.min(choose[n++] || 0, a.length - 1)); } };
      for (const want of times) { while (t < want) { if (step()) { B.choose(Math.min(choose[n++] || 0, B.asked().length - 1)); } } if (shot) { const s = B.director(); s.mine = true; s.view.eye.set(...shot.slice(0, 3)); s.view.look.set(...shot.slice(3, 6)); s.view.lens = shot[6] || 40; const keep = s.move; s.move = () => {}; B.frame(0.0001); s.move = keep; } else B.frame(0.0001); const w = B.war(); log.push(`${t.toFixed(0)}s ${B.director().name} us ${w.ours ?? "-"} them ${w.theirs ?? "-"} fights ${w.b.fights.length} grain ${w.grain} dead ${w.townDead} ${w.over ? (w.won ? "WON" : "LOST") : ""} ${JSON.stringify(B.info())}`); out.push(c.toDataURL("image/jpeg", 0.9)); await new Promise((ok) => setTimeout(ok, 5)); }
      return { out, log };
    }, [times, choose, set, +(q.get("seed") || 1), q.has("shot") ? q.get("shot").split(",").map(Number) : null, true]);
    console.log(out + "\n  " + pictures.log.join("\n  ")); await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;background:#000;width:${w * cols * (+q.get("scale") || 0.5)}px">` + pictures.out.map((p) => `<img style="width:100%;display:block" src="${p}">`).join("")); await page.locator("body").screenshot({ path: out }); await page.close();
  };
  const list = []; for (let k = 0; k < jobs.length; k += 2) list.push(run(jobs[k], jobs[k + 1])); await Promise.all(list); await browser.close(); server.close();
})();
