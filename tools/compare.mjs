// Plays two builds of the game side by side with the same dice, the same clock and the same clicks,
// and reports the first difference. Use it after moving code around, when nothing should have changed.
//   node tools/compare.mjs old.html dist/index.html [seeds] [actions] [WIDTHxHEIGHT]
// Set QUICK=1 to skip drawing the map: many more actions in the same time, but no pictures.
// Set KEEP=file.json to keep the old build's saved game, and SAVE=file.json to start from one. It needs Playwright with Chromium.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";

const { chromium } = createRequire(import.meta.url)("playwright");
const [oldFile, newFile, seeds = "3", actions = "400", size = "1280x800"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const quick = Boolean(process.env.QUICK);
const firstSeed = Number(process.env.FIRST ?? 1);
const startSave = process.env.SAVE && readFileSync(process.env.SAVE, "utf8");

// Runs inside the page before the game does: seeded dice, a clock that only moves when told to,
// and an audio device that writes down what it is asked to play.
function control({ seed, startSave, quick }) {
  if (quick) {
    for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
      WebGL2RenderingContext.prototype[name] = () => {};
    }
  }
  let dice = seed;
  window.rolls = 0;
  Math.random = () => {
    window.rolls++;
    dice = (dice + 0x6d2b79f5) | 0;
    let t = Math.imul(dice ^ (dice >>> 15), 1 | dice);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let now = 1000;
  let ids = 1;
  const timers = new Map();
  let frames = new Map();
  performance.now = () => now;
  Date.now = () => 1.7e12 + now;
  window.setTimeout = (run, delay = 0, ...rest) => (
    timers.set(ids, { at: now + (+delay || 0), run, rest }),
    ids++
  );
  window.setInterval = (run, every, ...rest) => (
    timers.set(ids, { at: now + every, run, rest, every }),
    ids++
  );
  window.clearTimeout = window.clearInterval = (id) => timers.delete(id);
  window.requestAnimationFrame = (run) => (frames.set(ids, run), ids++);
  window.cancelAnimationFrame = (id) => frames.delete(id);
  const settle = async () => {
    for (let i = 0; i < 12; i++) {
      await Promise.resolve();
    }
  };
  window.advance = async (ms, frameCount = 1) => {
    for (let i = 0; i < frameCount; i++) {
      const end = now + ms / frameCount;
      for (;;) {
        const due = [...timers]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
        if (!due) {
          break;
        }
        const [id, timer] = due;
        now = Math.max(now, timer.at);
        if (timer.every) {
          timer.at += timer.every;
        } else {
          timers.delete(id);
        }
        timer.run(...timer.rest);
        await settle();
      }
      now = end;
      const run = frames;
      frames = new Map();
      for (const callback of run.values()) {
        callback(now);
      }
      await settle();
    }
  };
  window.played = [];
  const recorder = (path) =>
    new Proxy(function () {}, {
      get(target, key) {
        if (typeof key === "symbol" || key === "then") {
          return undefined;
        }
        if (path === "audio" && key === "currentTime") {
          return now / 1000;
        }
        if (key === "sampleRate") {
          return 8000;
        }
        if (key === "state") {
          return "running";
        }
        if (key === "getChannelData") {
          return () => new Float32Array(20000);
        }
        return key in target &&
          Object.hasOwn(target, key) &&
          key !== "prototype" &&
          key !== "length" &&
          key !== "name"
          ? target[key]
          : recorder(path + "." + key);
      },
      set(target, key, value) {
        window.played.push(path + "." + String(key) + "=" + (typeof value === "function" ? "~" : value));
        return true;
      },
      apply(target, self, args) {
        window.played.push(path + "(" + args.map((a) => (typeof a === "number" ? a : typeof a)).join() + ")");
        return recorder(path);
      },
    });
  window.AudioContext = function () {
    return recorder("audio");
  };
  window.maat = {};
  window.__fast = false;
  if (startSave && !localStorage.getItem("maat-kings-1")) {
    localStorage.setItem("maat-kings-1", startSave);
  }
  const errors = (window.problems = []);
  addEventListener("error", (event) => errors.push(event.message));
  addEventListener("unhandledrejection", (event) => errors.push(String(event.reason)));
}

// What the player could do right now, and one of those things done.
function act(roll) {
  // A tap, a drag, a zoom or a key on the map.
  function touchMap(share) {
    const canvas = document.getElementById("c");
    canvas.setPointerCapture = () => {};
    const kind = Math.floor(share * 8);
    const x = ((share * 977) % 1) * innerWidth;
    const y = ((share * 7919) % 1) * innerHeight;
    const send = (type, px, py, rest) =>
      canvas.dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: px, clientY: py, ...rest }),
      );
    if (kind < 4) {
      send("pointerdown", x, y);
      send("pointerup", x, y);
      return `tap ${x.toFixed()},${y.toFixed()}`;
    }
    if (kind < 6) {
      const button = kind === 5 ? 2 : 0;
      send("pointerdown", x, y, { button });
      send("pointermove", innerWidth / 2, innerHeight / 2);
      send("pointerup", innerWidth / 2, innerHeight / 2);
      return `drag from ${x.toFixed()},${y.toFixed()}`;
    }
    if (kind === 6) {
      const deltaY = (((share * 131) % 1) - 0.5) * 2400;
      canvas.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY }));
      return "zoom " + deltaY.toFixed();
    }
    const key = ["q", "e", "r", "f", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"][
      Math.floor(share * 5003) % 8
    ];
    window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    return "key " + key;
  }

  const table = (window.maat && window.maat.table) || (window.__n && window.__n.BT);
  if (table && table.open && table.waiting && table.opt && table.opt.length && roll < 0.93) {
    const choice = table.opt[Math.floor(roll * 997) % table.opt.length];
    table.choose(choice);
    return "senet move";
  }
  const seen = (element) =>
    !element.disabled && element.getClientRects().length && getComputedStyle(element).visibility !== "hidden";
  let buttons = [...document.querySelectorAll("button")].filter(seen);
  const over = ["#war", "#endc", "#hall", "#dlg", "#intro", "#book", "#placeb", "#title"];
  const layer = over
    .map((s) => document.querySelector(s))
    .find((e) => e && !e.hidden && e.getClientRects().length);
  if (layer) {
    const inside = buttons.filter((b) => layer.contains(b) || (layer.id === "placeb" && b.closest("#marks")));
    if (!inside.length) {
      return "wait";
    }
    buttons = inside;
  }
  buttons = buttons.filter((b) => !["towall", "renew"].includes(b.id));
  if (!layer && roll > 0.3 && roll < 0.5) {
    return touchMap((roll - 0.3) * 5);
  }
  const go = buttons.find((b) => b.id === "go");
  if (go && roll < 0.3) {
    go.click();
    return "End season";
  }
  if (!buttons.length) {
    return "wait";
  }
  const button = buttons[Math.floor(((roll * 7919) % 1) * buttons.length)];
  button.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 300, clientY: 300 }));
  return "click " + (button.id || button.className) + ": " + button.textContent.slice(0, 60);
}

function look() {
  const page = document.body.cloneNode(true);
  page.querySelectorAll("script").forEach((script) => script.remove());
  const looks = page.innerHTML.replace(/\s+/g, " ").replace(/> </g, "><").trim();
  const played = window.played.splice(0).join("\n");
  return {
    page: looks,
    save: localStorage.getItem("maat-kings-1"),
    rolls: window.rolls,
    played,
    problems: window.problems.join(),
  };
}

const files = { "/old/": oldFile, "/new/": newFile };
const server = createServer((request, response) => {
  const file = files[new URL(request.url, "http://x").pathname];
  response.writeHead(file ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
  response.end(
    file
      ? readFileSync(file)
          .toString()
          .replace(/<meta name="build"[^>]*>/, "")
      : "",
  );
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

async function open(path, seed) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  await context.addInitScript(control, { seed, startSave, quick });
  const page = await context.newPage();
  await page.goto(`http://localhost:${port}${path}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.evaluate(() => advance(3000, 3));
  await page.waitForTimeout(200);
  return page;
}

// Two surfaces at the same depth can swap a pixel or two, so a handful is not a difference.
const measure = await (await browser.newContext()).newPage();
async function differentPixels(p, q) {
  return measure.evaluate(
    async (pictures) => {
      const [m, n] = await Promise.all(
        pictures.map(async (picture) => {
          const image = await createImageBitmap(
            await (await fetch("data:image/png;base64," + picture)).blob(),
          );
          const pen = new OffscreenCanvas(image.width, image.height).getContext("2d");
          pen.drawImage(image, 0, 0);
          return pen.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let count = 0;
      for (let i = 0; i < m.length; i += 4) {
        count += Math.max(...[0, 1, 2].map((k) => Math.abs(m[i + k] - n[i + k]))) > 8;
      }
      return count;
    },
    [p, q].map((picture) => picture.toString("base64")),
  );
}

let mostPixels = 0;
mkdirSync("/tmp/compare", { recursive: true });
let failed = false;
for (let seed = firstSeed; seed < firstSeed + +seeds && !failed; seed++) {
  const [a, b] = await Promise.all([open("/old/", seed * 7717), open("/new/", seed * 7717)]);
  let dice = seed * 48271;
  const roll = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
  let pictures = 0;
  let sounds = 0;
  for (let step = 0; step <= +actions; step++) {
    const r = roll();
    const did = step ? await Promise.all([a, b].map((page) => page.evaluate(act, r))) : ["start", "start"];
    await Promise.all([a, b].map((page) => page.evaluate(() => advance(1500, 2))));
    const [x, y] = await Promise.all([a, b].map((page) => page.evaluate(look)));
    sounds += x.played.length;
    const wrong = did[0] !== did[1] ? "action" : Object.keys(x).find((key) => x[key] !== y[key]);
    if (wrong || x.problems) {
      failed = true;
      console.log(
        `Seed ${seed}, action ${step} (${did[0]}): ${wrong ? wrong + " differs" : "error " + x.problems}`,
      );
      if (wrong !== "action") {
        const [p, q] = [String(x[wrong]), String(y[wrong])];
        const at = [...p].findIndex((c, i) => c !== [...q][i]);
        console.log("old:", p.slice(Math.max(0, at - 150), at + 250));
        console.log("new:", q.slice(Math.max(0, at - 150), at + 250));
      } else {
        console.log(did);
      }
      console.log("new problems:", y.problems);
      break;
    }
    if (!quick && step % 20 === 0) {
      const [p, q] = await Promise.all([a.screenshot(), b.screenshot()]);
      pictures++;
      const wrongPixels = p.equals(q) ? 0 : await differentPixels(p, q);
      mostPixels = Math.max(mostPixels, wrongPixels);
      if (wrongPixels > 40) {
        failed = true;
        writeFileSync(`/tmp/compare/old-${width}-${seed}.png`, p);
        writeFileSync(`/tmp/compare/new-${width}-${seed}.png`, q);
        console.log(`Seed ${seed}, action ${step}: the pictures differ, see /tmp/compare/`);
        break;
      }
    }
  }
  if (process.env.KEEP) {
    writeFileSync(process.env.KEEP, await a.evaluate(() => localStorage.getItem("maat-kings-1") || ""));
  }
  const at = await a.evaluate(() => {
    const save = JSON.parse(localStorage.getItem("maat-kings-1") || "{}");
    return `reign ${save.reign}, year ${save.year}, log ${save.log && save.log.length}`;
  });
  if (!failed) {
    console.log(
      `Seed ${seed}: the same for ${actions} actions, ${pictures} pictures (at most ${mostPixels} pixels apart), ${sounds} characters of sound (${at})`,
    );
  }
  await Promise.all([a.context().close(), b.context().close()]);
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
