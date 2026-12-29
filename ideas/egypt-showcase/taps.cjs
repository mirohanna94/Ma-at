// Taps every place in Thebes and gives every answer, and reports errors. Usage: node taps.cjs [0, 1 or 2 for the places, 3, 4 or 5 for the guild quarters, nothing for all]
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
  half = process.argv[2];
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
    p = await b.newPage({ viewport: { width: 320, height: 560 } });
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
  await p.goto(`http://localhost:${s.address().port}/#thebes`);
  await p.waitForSelector("body.ready", { timeout: 40000 });
  const tap = (name) => p.evaluate((n) => document.querySelectorAll(".sign")[n].click(), name);
  const words = () =>
    p.evaluate(() => ({
      open: !document.getElementById("talk").hidden,
      who: document.getElementById("who").textContent,
      said: document.getElementById("said").textContent,
      say: [...document.querySelectorAll("#say button")].map((b) => b.textContent),
    }));
  const answer = (k) => p.evaluate((k) => document.querySelectorAll("#say button")[k].click(), k);
  const names = await p.evaluate(() => [...document.querySelectorAll(".sign")].map((b) => b.textContent));
  if (!+half) console.log("signs:", names.join(", "));
  for (const [i, name] of names.entries()) {
    if (/quarter/.test(name)) continue;
    if (half != null && i % 3 !== +half) continue;
    for (let k = 0; k < 4; k++) {
      if (k && /mayor/.test(name)) {
        await p.reload();
        await p.waitForSelector("body.ready", { timeout: 40000 });
      }
      await tap(i);
      await p.waitForTimeout(250);
      const w = await words();
      if (!w.open) {
        bad++;
        console.log("nobody came out at", name);
        break;
      }
      const many = w.say.length;
      if (k >= many) {
        await answer(many - 1);
        break;
      }
      await answer(k);
      await p.waitForTimeout(250);
      const r = await words();
      console.log(`${name} | ${w.say[k]} | ${r.open ? r.said : "closed"}`);
      if (r.open) {
        await answer(r.say.length - 1);
        await p.waitForTimeout(150);
        const after = await words();
        if (after.open && after.who !== "The street of workshops") {
          bad++;
          console.log("did not close:", name, after.who);
        }
      }
    }
  }
  // a quarter: choose a guild, let it grow, give it an order, let it down, bring it back, and give its ground away
  const pick = async (text) => {
    const ok = await p.evaluate((t) => {
      const b = [...document.querySelectorAll("#say button")].find((x) => x.textContent.includes(t));
      b?.click();
      return !!b;
    }, text);
    if (!ok) {
      bad++;
      console.log("no answer", text);
    }
    await p.waitForTimeout(text === "Give this ground" ? 200 : 3000);
    return words();
  };
  const north = names.findIndex((n) => /Empty/.test(n)),
    both = ["Smiths", "Weavers", "Boatmen", "Winemakers", "Scribes"].filter(
      (_, k) => half == null || k % 3 === +half - 3,
    );
  if (both.length) {
    await tap(north);
    await p.waitForTimeout(300);
  }
  let first = true;
  for (const g of both) {
    if (!first) await pick("Give this ground");
    first = false;
    let w = await pick(g);
    console.log(g, "|", w.who, "|", w.said.slice(0, 60));
    w = await pick("ten years");
    console.log("  grown |", w.said.slice(0, 60));
    const order = w.say[0].slice(1, 9);
    w = await pick(order);
    console.log("  " + order, "|", w.said.slice(0, 60));
    await answer(w.say.length - 1);
    await p.waitForTimeout(3500);
    await tap(north);
    await p.waitForTimeout(300);
    console.log(
      "  after |",
      (await words()).said.slice(0, 60),
      "| sign:",
      await p.evaluate((n) => document.querySelectorAll(".sign")[n].textContent, north),
    );
    w = await pick("Stop sending");
    if (g === both[0]) {
      w = await pick("Send everything");
      w = await pick("Stop sending");
    }
    if (!/like this/.test(w.said)) {
      bad++;
      console.log("not fading", w.said);
    }
  }
  if (both.length) await answer((await words()).say.length - 1);
  await p.evaluate(() => document.querySelector("[data-state=other]").click());
  await p.waitForTimeout(2500);
  console.log(
    "another pharaoh:",
    await p.evaluate(() =>
      [...document.querySelectorAll(".sign")]
        .map((b) => b.textContent)
        .filter((t) => /quarter/.test(t))
        .join(", "),
    ),
  );
  await p.keyboard.press("Escape");
  await p.waitForTimeout(3500);
  console.log(
    "signs back:",
    await p.evaluate(() =>
      [...document.querySelectorAll(".sign")]
        .filter((b) => !b.hidden)
        .map((b) => b.textContent)
        .join(", "),
    ),
    "| errors:",
    bad,
  );
  await b.close();
  s.close();
})();
