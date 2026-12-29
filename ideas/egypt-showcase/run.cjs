// Plays with the showcase as a person would, and reports errors. Usage: node run.cjs
const { chromium } = require("playwright"),
  http = require("http"),
  fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "page"),
  type = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".json": "application/json",
    ".webp": "image/webp",
  };
(async () => {
  const s = http
    .createServer((q, a) => {
      const f = path.join(root, q.url.split("?")[0].replace(/\/$/, "/index.html"));
      fs.readFile(f, (e, d) => {
        a.writeHead(e ? 404 : 200, { "content-type": type[path.extname(f)] || "text/plain" });
        a.end(d);
      });
    })
    .listen(0);
  const b = await chromium.launch({
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    }),
    p = await b.newPage({ viewport: { width: 420, height: 300 } });
  let bad = 0;
  p.on("console", (m) => {
    if (m.type() === "error" && !/fonts|ERR_/.test(m.text())) {
      bad++;
      console.log("page:", m.text().slice(0, 600));
    }
  });
  p.on("pageerror", (e) => {
    bad++;
    console.log("ERROR", e.stack.slice(0, 600));
  });
  await p.goto(`http://localhost:${s.address().port}/#giants`);
  await p.waitForSelector("body.ready", { timeout: 30000 });
  const say = async (t) =>
    console.log(
      t,
      "|",
      await p.textContent("#name"),
      "|",
      await p.getAttribute("#states [aria-pressed=true]", "data-state").catch(() => "-"),
      "|",
      await p.textContent("#speed"),
    );
  const click = (q) => p.evaluate((q) => document.querySelector(q).click(), q);
  await say("opened at its link");
  await click("[data-id=city]");
  await p.waitForTimeout(3000);
  await click("[data-state=sand]");
  await p.waitForTimeout(2500);
  await say("city lost");
  await click("[data-id=temple]");
  await p.waitForTimeout(1500);
  await say("temple follows");
  await click("[data-state=new]");
  await p.waitForTimeout(2500);
  await click("[data-id=city]");
  await p.waitForTimeout(1500);
  await say("city back");
  await p.evaluate(() => {
    const f = document.getElementById("full");
    f.value = 1;
    f.dispatchEvent(new Event("change"));
    const h = document.getElementById("hour");
    h.value = 20;
    h.dispatchEvent(new Event("input"));
  });
  await p.waitForTimeout(3000);
  await say("full city at night");
  await click("#walk");
  await p.focus("#view");
  await p.keyboard.down("w");
  await p.waitForTimeout(1500);
  await p.keyboard.up("w");
  await say("walked");
  await p.mouse.move(200, 120);
  await p.mouse.down();
  await p.mouse.move(260, 140, { steps: 4 });
  await p.mouse.up();
  await click("#walk");
  await click("#hide");
  await click("#hide");
  await click("[data-id=season]");
  await p.waitForTimeout(4000);
  console.log(
    "flying",
    await p.evaluate(
      () => document.body.classList.contains("film") + " " + document.getElementById("saying").textContent,
    ),
  );
  await p.mouse.click(200, 150);
  await p.waitForTimeout(2500);
  await say("skipped to the sunset");
  await click("[data-state=harvest]");
  await p.waitForTimeout(3000);
  console.log(
    "flying",
    await p.evaluate(
      () => document.body.classList.contains("film") + " " + document.getElementById("saying").textContent,
    ),
  );
  await p.mouse.click(200, 150);
  await p.waitForTimeout(2000);
  await click("#tour");
  await p.waitForTimeout(9000);
  await say("tour");
  console.log("errors:", bad);
  await b.close();
  s.close();
})();
