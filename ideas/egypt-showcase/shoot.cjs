// Takes pictures of the showcase, or of the flyover with film:<season>:<seconds>,
// of somebody in Thebes with visit:<spot>:<answer>, or of a guild quarter with guild:<trade>:<young, thriving, thriving+ or fading>[:low]. Usage: node shoot.cjs <out folder> <width>x<height> place:state:hour[:eye x,y,z>at x,y,z] ...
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
  const [out, wh, ...shots] = process.argv.slice(2),
    [w, h] = wh.split("x").map(Number);
  const s = http
    .createServer((q, a) => {
      const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
      fs.readFile(f, (e, d) => {
        a.writeHead(e ? 404 : 200, { "content-type": type[path.extname(f)] || "text/plain" });
        a.end(d);
      });
    })
    .listen(0);
  const b = await chromium.launch({
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    }),
    p = await b.newPage({ viewport: { width: w, height: h } });
  p.on(
    "console",
    (m) =>
      (m.type() === "error" || m.text().includes("THREE")) && console.log("page:", m.text().slice(0, 900)),
  );
  p.on("pageerror", (e) => {
    console.log("ERROR", e.stack.slice(0, 900));
    process.exit(1);
  });
  const t = Date.now();
  await p.goto(`http://localhost:${s.address().port}/?still`);
  await p
    .waitForFunction(() => window.showcase?.ready(), null, { timeout: 90000 })
    .catch(() => {
      console.log("not ready");
      process.exit(1);
    });
  console.log("opened in", Date.now() - t);
  for (const q of shots) {
    const [id, st, hr, view] = q.split(":");
    if (id === "visit") {
      await p.evaluate(([a, k]) => showcase.visit(a || undefined, k ? +k : undefined), [st, hr]);
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${out}/visit-${st || "all"}-${hr || ""}.png`, timeout: 60000 });
      continue;
    }
    if (id === "guild") {
      await p.evaluate(
        ([t, l, v]) => showcase.guild("north", t, l.replace("+", ""), l.endsWith("+"), v === "low"),
        [st, hr, view],
      );
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${out}/guild-${st}-${hr}-${view || ""}.png`, timeout: 60000 });
      continue;
    }
    if (id === "film") {
      console.log(q, JSON.stringify(await p.evaluate(([a, t]) => showcase.film(a, +t), [st, hr])));
      await p.screenshot({ path: `${out}/film-${st}-${hr}.png`, timeout: 60000 });
      continue;
    }
    const info = await p.evaluate(
      ([id, st, hr, view]) => {
        showcase.go(id, st || undefined);
        if (hr) showcase.hour(+hr);
        if (view) showcase.eye(...view.split(">").map((v) => v.split(",").map(Number)));
        const a = showcase.shot(3);
        showcase.shot(0.1);
        return { ...a, ...showcase.heavy() };
      },
      [id, st, hr, view],
    );
    await p.screenshot({
      path: `${out}/${id}-${st}-${hr}${view ? "-" + view.length + view.slice(0, 5).replace(/[^\d]/g, "") : ""}.png`,
      timeout: 60000,
    });
    console.log(q, JSON.stringify(info));
  }
  await b.close();
  s.close();
})();
