// Wanders through the talk in Thebes, taking answers at random, and reports errors and what was never reached. Usage: node wander.cjs [seconds] [seed]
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
  },
  seconds = +(process.argv[2] || 45),
  seed = +(process.argv[3] || 1);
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
    p = await b.newPage({ viewport: { width: 200, height: 260 } });
  let bad = 0;
  p.on("pageerror", (e) => {
    bad++;
    console.log("ERROR", e.stack.slice(0, 500));
  });
  await p.goto(`http://localhost:${s.address().port}/?still`);
  await p.waitForFunction(() => window.showcase?.ready(), null, { timeout: 60000 });
  const heard = await p.evaluate(
    async ([seconds, seed]) => {
      let n = seed * 7919;
      const r = () => (n = (n * 16807) % 2147483647) / 2147483647,
        end = performance.now() + seconds * 1000,
        heard = {};
      let steps = 0;
      showcase.visit();
      const signs = [...document.querySelectorAll(".sign")];
      while (performance.now() < end) {
        if (document.getElementById("talk").hidden || r() < 0.05)
          signs[Math.floor(r() * signs.length)].click();
        const talk = document.getElementById("said").textContent,
          who = document.getElementById("who").textContent;
        heard[who + ": " + talk] = (heard[who + ": " + talk] || 0) + 1;
        const list = [...document.querySelectorAll("#say button")];
        if (!list.length) throw new Error("nothing to say after " + talk);
        list[Math.floor(r() * list.length)].click();
        if (++steps % 25 === 0) await new Promise((ok) => setTimeout(ok));
      }
      return { steps, heard };
    },
    [seconds, seed],
  );
  const lines = Object.keys(heard.heard);
  for (const l of lines)
    if (/undefined|null|NaN|\[object|^: /.test(l)) {
      bad++;
      console.log("odd:", l);
    }
  fs.writeFileSync(`/tmp/heard-${seed}.txt`, lines.sort().join("\n"));
  console.log("answers given:", heard.steps, "| different things heard:", lines.length, "| errors:", bad);
  await b.close();
  s.close();
})();
