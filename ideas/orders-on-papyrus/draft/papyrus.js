// A draft of the season's orders as one long papyrus. A flake of stone stands for a city's people. Touch it to a column
// and a brush writes the city's name there, one stroke after another. SIGNS, from strokes.js, holds the strokes.

const BLACK = [30, 20, 14];
const RED = [158, 42, 22];
// Each string is a stack of signs, read downwards, and the stacks stand side by side.
const PARTS = [
  ["War", [
    ["Train soldiers", ["𓀎", "𓏥"]],
    ["Make weapons", ["𓐍𓂝", "𓅱", "𓌙"]],
  ]],
  ["Building", [
    ["Build a temple", ["𓀨", "𓊹", "𓉗"]],
    ["Bring stone", ["𓇋", "𓈖𓂋", "𓊌"]],
    ["Cut acacia", ["𓈙𓈖", "𓆓𓏏", "𓆭"]],
    ["Carve statues", ["𓏏𓏏", "𓅱", "𓀾"]],
  ]],
  ["The land", [
    ["Mend the canals", ["𓌸", "𓂋𓈘"]],
    ["Tend the vines", ["𓇋", "𓂋𓊪", "𓏊"]],
    ["Make papyrus", ["𓅓", "𓆓𓏏", "𓏛"]],
    ["Weave linen", ["𓏠𓈖", "𓐍𓏏", "𓋳"]],
  ]],
  ["The desert", [
    ["Dig for gold", ["𓋞", "𓈒", "𓏥"]],
    ["Dig for copper", ["𓈔𓏏", "𓏥"]],
    ["Refine gold", ["𓋞", "𓏭", "𓀀"]],
  ]],
];
const PEOPLE = ["𓊖", "𓀀", "𓏥"]; // the town, and its people
const CITIES = [
  ["Sais", "𓈤", ["𓊃𓏏", "𓄿", "𓅱"]],
  ["Bubastis", "𓈳", ["𓉐", "𓎯", "𓏏"]],
  ["Memphis", "𓈠", ["𓏠𓈖", "𓄤", "𓉴"]],
  ["Herakleopolis", "𓉌", ["𓇓", "𓏏𓈖", "𓀔"]],
  ["Hermopolis", "𓉆", ["𓏾", "𓏌"]],
  ["Abydos", "𓈽", ["𓍋", "𓃀", "𓈋"]],
  ["Thebes", "𓈹", ["𓌀", "𓏏"]],
  ["Edfu", "𓈷", ["𓌥", "𓃀"]],
  ["Elephantine", "𓈶", ["𓍋", "𓃀", "𓃰"]],
];
const JOBS = PARTS.flatMap(([, jobs]) => jobs.map(([name]) => name));
const SLOTS = 3;
const HINT = "Pick up a stone and touch it to a column. Pull the papyrus sideways to see the rest.";

const $ = (id) => document.getElementById(id);
const view = $("view");
const sheet = $("sheet");
const pen = $("pen");
const sharp = Math.min(2, devicePixelRatio || 1);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rest = (ms) => new Promise((done) => setTimeout(done, ms));
const frame = () => new Promise(requestAnimationFrame);

function dice(seed) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- ink ----------

// Lays a row of stacks inside a box and gives back pen strokes: lists of [x, y, thickness].
function layRow(stacks, [left, top, width, height], roll) {
  const GAP = 0.09 * height;
  const natural = 0.8 * (height / 215); // a tall sign fills the row
  const laid = stacks.map((stack) => {
    const signs = [...stack].map((sign) => SIGNS[sign]);
    const between = GAP * 0.8 * (signs.length - 1);
    const tall = signs.reduce((sum, sign) => sum + sign.h, 0);
    const size = Math.min(natural * 1.25, (height - between) / tall);
    return { signs, size, wide: Math.max(...signs.map((sign) => sign.w * size)), tall: tall * size + between };
  });
  const wide = laid.reduce((sum, { wide }) => sum + wide, 0) + GAP * (laid.length - 1);
  const fit = Math.min(1, width / wide);
  let x = left + (width - wide * fit) / 2;
  const strokes = [];
  for (const { signs, size, wide, tall } of laid) {
    let y = top + (height - tall * fit) / 2;
    for (const sign of signs) {
      const s = size * fit;
      const dx = x + (wide * fit - sign.w * s) / 2 + (roll() - 0.5) * 1.6;
      const dy = y + (roll() - 0.5) * 1.6;
      const lean = (roll() - 0.5) * 0.07;
      const [a, b] = [roll() * 6, roll() * 6];
      for (const flat of sign.s) {
        const stroke = [];
        for (let i = 0; i < flat.length; i += 3) {
          const [px, py] = [flat[i] * s, flat[i + 1] * s];
          // no hand draws a line quite straight
          stroke.push([
            dx + px - py * lean + Math.sin(py / 7 + a) * 0.45,
            dy + py + px * lean + Math.sin(px / 8 + b) * 0.45,
            flat[i + 2] * s,
          ]);
        }
        strokes.push(stroke);
      }
      y += sign.h * s + GAP * 0.8 * fit;
    }
    x += (wide + GAP) * fit;
  }
  return strokes;
}

// One short piece of a stroke. The brush is flat, so a line is thick one way and thin the other, and it runs dry.
function dab(ctx, from, to, thick, colour, wet) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wide = Math.max(thick * (0.62 + 0.62 * Math.abs(Math.sin(angle + 0.6))), to[2] * 1.5);
  const pale = (1 - wet) * 46;
  ctx.strokeStyle = `rgb(${colour.map((c) => Math.round(c + pale)).join()})`;
  ctx.lineWidth = wide;
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(to[0] + 0.01, to[1]);
  ctx.stroke();
}
const wetness = (count) => 1 - ((count % 9) / 9) * 0.85; // a dip lasts nine strokes

function inkNow(ctx, strokes, thick, colour) {
  strokes.forEach((stroke, count) => {
    for (let i = 1; i < Math.max(2, stroke.length); i++) {
      dab(ctx, stroke[i - 1], stroke[i] || stroke[0], thick, colour, wetness(count));
    }
  });
}

function words(ctx, text, x, y, size, colour, align = "center") {
  ctx.font = `${size}px Hand`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = `rgb(${colour.join()})`;
  ctx.fillText(text, x, y);
}
function wideCanvas(canvas, width, height) {
  canvas.width = Math.round(width * sharp);
  canvas.height = Math.round(height * sharp);
  const ctx = canvas.getContext("2d");
  ctx.scale(sharp, sharp);
  ctx.lineCap = ctx.lineJoin = "round";
  return ctx;
}

// ---------- the sound of the brush ----------
let scratch = () => {};
addEventListener(
  "pointerdown",
  () => {
    try {
      const audio = new AudioContext();
      const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      noise.getChannelData(0).forEach((_, i, all) => (all[i] = Math.random() * 2 - 1));
      const [source, band, loud] = [audio.createBufferSource(), audio.createBiquadFilter(), audio.createGain()];
      Object.assign(source, { buffer: noise, loop: true });
      band.type = "bandpass";
      band.frequency.value = 2600;
      loud.gain.value = 0;
      source.connect(band).connect(loud).connect(audio.destination);
      source.start();
      scratch = (on) => loud.gain.setTargetAtTime(on ? 0.035 + Math.random() * 0.03 : 0, audio.currentTime, 0.012);
    } catch {
      // no sound then
    }
  },
  { once: true },
);

// ---------- the papyrus ----------
let H, wide, columns; // columns: [{ left, box }]
const written = CITIES.map(() => null); // where each city's people are: { job, slot, box }

function layOut() {
  H = view.clientHeight;
  wide = Math.max(102, Math.min(150, H * 0.17));
  const small = H < 600;
  const edge = small ? 15 : 20; // the painted border
  const sunTall = small ? 38 : 60;
  const titleAt = edge + sunTall + (small ? 34 : 44);
  const signsAt = titleAt + (small ? 12 : 16);
  const signsTall = small ? 46 : 62;
  const jobAt = signsAt + signsTall + 20;
  const top = jobAt + 10;
  const each = (H - edge - 4 - top) / SLOTS;
  const [margin, between] = [wide * 0.42, wide * 0.3];
  const long = margin * 2 + between * (PARTS.length - 1) + wide * JOBS.length;
  sheet.style.width = long + "px";
  const ctx = wideCanvas($("ink"), long, H);
  const roll = dice(7);

  // A line ruled by hand along a stick.
  const rule = (x1, y1, x2, y2, thick, colour) => {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 22);
    let last = [x1, y1, 0];
    for (let i = 1; i <= steps; i++) {
      const off = (roll() - 0.5) * 0.9;
      const next = [x1 + ((x2 - x1) * i) / steps + (x1 === x2 ? off : 0), y1 + ((y2 - y1) * i) / steps + (y1 === y2 ? off : 0), 0];
      ctx.strokeStyle = `rgb(${colour.join()})`;
      ctx.lineWidth = thick * (0.85 + roll() * 0.3);
      ctx.beginPath();
      ctx.moveTo(last[0], last[1]);
      ctx.lineTo(next[0], next[1]);
      ctx.stroke();
      last = next;
    }
  };
  // The border of the real scroll: a brown band and a yellow one between black lines.
  for (const [y, way] of [[7, 1], [H - 7, -1]]) {
    rule(0, y + way * 2.5, long, y + way * 2.5, 5, [201, 150, 62]);
    rule(0, y + way * 7.5, long, y + way * 7.5, 5, [150, 62, 28]);
    for (const at of [0, 5, 10.3]) {
      rule(0, y + way * at, long, y + way * at, 0.9, BLACK);
    }
  }

  const longest = Math.max(...JOBS.map((name) => widthOf(name, 19)));
  const jobSize = Math.min(20, (19 * (wide - 9)) / longest);
  columns = [];
  let x = margin;
  let job = 0;
  for (const [title, jobs] of PARTS) {
    const right = x + jobs.length * wide;
    const sunWide = Math.min((right - x) * 0.86, sunTall * 4.33);
    ctx.drawImage(sun, (x + right - sunWide) / 2, edge + 3 + (sunTall - sunWide / 4.33) / 2, sunWide, sunWide / 4.33);
    words(ctx, title, (x + right) / 2, titleAt, small ? 27 : 35, BLACK);
    rule(x, signsAt - 5, right, signsAt - 5, 1.2, BLACK);
    for (const [name, signs] of jobs) {
      rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
      inkNow(ctx, layRow(signs, [x + 9, signsAt, wide - 18, signsTall], roll), small ? 1.6 : 2, RED);
      words(ctx, name, x + wide / 2, jobAt, jobSize, RED);
      columns.push({ left: x, box: columnBox(job, x, top, H - edge - top) });
      job++;
      x += wide;
    }
    rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
    x += between;
  }
  layOut.each = each;
  layOut.small = small;
  written.forEach((place, city) => {
    if (place) {
      place.box = crewBox(city, place.job, place.slot);
      finish(city, place.box);
    }
  });
  thicken();
}
const measure = document.createElement("canvas").getContext("2d");
function widthOf(text, size) {
  measure.font = `${size}px Hand`;
  return measure.measureText(text).width;
}

function columnBox(job, left, top, height) {
  sheet.querySelector(`[data-job="${job}"]`)?.remove();
  const box = document.createElement("div");
  box.className = "column";
  box.dataset.job = job;
  box.tabIndex = 0;
  box.setAttribute("role", "button");
  box.setAttribute("aria-label", JOBS[job]);
  Object.assign(box.style, { left: left + "px", top: top + "px", width: wide + "px", height: height + "px" });
  box.onclick = () => !pulled && held !== null && place(held, job);
  box.onkeydown = (event) => event.target === box && event.key === "Enter" && box.onclick();
  sheet.append(box);
  return box;
}

function crewBox(city, job, slot) {
  const box = document.createElement("button");
  box.className = "crew";
  box.setAttribute("aria-label", `${CITIES[city][0]}. Wash it off`);
  Object.assign(box.style, { top: slot * layOut.each + "px", height: layOut.each + "px" });
  box.append(document.createElement("canvas"));
  box.onclick = (event) => {
    if (held === null && !pulled) {
      event.stopPropagation();
      wash(city);
      say(`The people of ${CITIES[city][0]} stay at home.`);
    }
  };
  columns[job].box.append(box);
  return box;
}

// What the brush writes for a city: strokes for the signs, then its name in our letters.
function crewInk(city) {
  const roll = dice(city + 11);
  const tall = layOut.each;
  const nameTall = layOut.small ? 17 : 21;
  const row = (tall - nameTall - 12) / 2;
  const [name, , signs] = CITIES[city];
  const size = Math.min(nameTall, (nameTall * (wide - 10)) / widthOf(name, nameTall));
  return {
    strokes: [
      ...layRow(signs, [10, 5, wide - 20, row], roll),
      ...layRow(PEOPLE, [10, 8 + row, wide - 20, row], roll),
    ],
    thick: layOut.small ? 1.5 : 1.9,
    name,
    size,
    nameAt: tall - 7,
  };
}
function finish(city, box) {
  const ctx = wideCanvas(box.firstChild, wide, layOut.each);
  const { strokes, thick, name, size, nameAt } = crewInk(city);
  inkNow(ctx, strokes, thick, BLACK);
  words(ctx, name, wide / 2, nameAt, size, BLACK);
}

// ---------- the brush ----------
const nib = { x: innerWidth * 0.8, y: innerHeight + 60, turn: -30 };
function holdPen(x, y, turn = -58, press = 0) {
  Object.assign(nib, { x, y, turn });
  pen.style.transform = `translate(${x}px, ${y - 3 - press}px) rotate(${turn}deg)`;
}
async function carryPen(x, y, ms, turn = -58) {
  const from = { ...nib };
  const start = performance.now();
  for (let t = 0; t < 1; ) {
    t = Math.min(1, (performance.now() - start) / ms);
    const e = t * t * (3 - 2 * t);
    holdPen(from.x + (x - from.x) * e, from.y + (y - from.y) * e, from.turn + (turn - from.turn) * e, Math.sin(e * Math.PI) * 26);
    await frame();
  }
}
function inkwell() {
  const { left, top, width, height } = $("palette").getBoundingClientRect();
  return width ? [left + width * 0.09, top + height * 0.5] : null;
}

const waiting = [];
let writing = false;
async function writeAll() {
  if (writing) {
    return;
  }
  writing = true;
  pen.style.opacity = 1;
  while (waiting.length) {
    const { city, box } = waiting.shift();
    if (!box.isConnected || box.classList.contains("washed")) {
      continue;
    }
    if (still) {
      finish(city, box);
      continue;
    }
    const well = inkwell();
    if (well) {
      await carryPen(...well, 260);
      await rest(70);
    }
    await writeOne(city, box);
  }
  writing = false;
  const well = inkwell();
  await (well ? carryPen(well[0] + 14, well[1] + 36, 500, -4) : carryPen(innerWidth * 0.8, innerHeight + 60, 450, -30));
  if (!writing) {
    pen.style.opacity = well ? 1 : 0;
  }
}

async function writeOne(city, box) {
  const { strokes, thick, name, size, nameAt } = crewInk(city);
  const ctx = wideCanvas(box.firstChild, wide, layOut.each);
  const gone = () => !box.isConnected || box.classList.contains("washed");
  const at = () => box.getBoundingClientRect();
  const speed = (0.95 + waiting.length * 0.9) * (wide / 116); // pixels in a millisecond
  let spot = at();
  await carryPen(spot.left + strokes[0][0][0], spot.top + strokes[0][0][1], 340);
  let before = performance.now();
  let budget = 0;
  const tick = async () => {
    await frame();
    const now = performance.now();
    budget += Math.min(50, now - before) * speed;
    before = now;
    spot = at();
  };
  for (const [count, stroke] of strokes.entries()) {
    budget -= 16 * speed; // lifting the brush
    for (let i = 1; i < Math.max(2, stroke.length); i++) {
      const [from, to] = [stroke[i - 1], stroke[i] || stroke[0]];
      while (budget <= 0) {
        scratch(false);
        await tick();
        if (gone()) {
          return;
        }
        holdPen(spot.left + from[0], spot.top + from[1], -58 + from[0] * 0.05, i === 1 ? 5 : 0);
        scratch(i > 1);
      }
      budget -= Math.hypot(to[0] - from[0], to[1] - from[1]);
      dab(ctx, from, to, thick, BLACK, wetness(count));
    }
  }
  // the name, from left to right
  const long = widthOf(name, size);
  const left = (wide - long) / 2;
  for (let done = 0; done < long; ) {
    budget = 0;
    await tick();
    if (gone()) {
      return;
    }
    done = Math.min(long, done + budget * 0.24);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, nameAt - size, left + done + 1, size * 1.5);
    ctx.clip();
    ctx.clearRect(0, nameAt - size * 0.86, wide, size * 1.4);
    words(ctx, name, wide / 2, nameAt, size, BLACK);
    ctx.restore();
    holdPen(spot.left + left + done, spot.top + nameAt - size * 0.25 + Math.sin(done * 0.9) * size * 0.25);
    scratch(true);
  }
  scratch(false);
}

// ---------- giving and taking back ----------
let held = null; // the city whose flake is in your hand
const flakes = [];
let quiet;
function say(text) {
  $("say").textContent = text;
  clearTimeout(quiet);
  quiet = setTimeout(() => ($("say").textContent = held === null ? HINT : $("say").textContent), 5000);
}
function pick(city) {
  held = city;
  document.body.classList.toggle("holding", city !== null);
  flakes.forEach((flake, index) => {
    flake.classList.toggle("picked", index === city);
    flake.classList.toggle("used", !!written[index] && index !== city);
  });
}
function place(city, job) {
  const now = written[city];
  if (now?.job === job) {
    pick(null);
    return;
  }
  const taken = written.filter((there) => there?.job === job).map((there) => there.slot);
  const slot = [0, 1, 2].find((free) => !taken.includes(free));
  if (slot === undefined) {
    pick(null);
    say("There’s no room left in that column.");
    return;
  }
  if (now) {
    wash(city);
  }
  const box = crewBox(city, job, slot);
  written[city] = { job, slot, box };
  pick(null);
  say(`${CITIES[city][0]}: ${JOBS[job].toLowerCase()}.`);
  waiting.push({ city, box });
  writeAll();
}
// Scribes wiped ink away with something wet, and a trace of it stayed.
function wash(city) {
  const { box, job, slot } = written[city];
  written[city] = null;
  columns[job].box.querySelector(`.washed[data-slot="${slot}"]`)?.remove();
  box.dataset.slot = slot;
  box.tabIndex = -1;
  box.classList.add("washed");
  pick(held);
}

const columnAt = (x, y) => document.elementFromPoint(x, y)?.closest(".column");
CITIES.forEach(([name, emblem], city) => {
  const flake = document.createElement("button");
  flake.className = "flake";
  flake.style.cssText = `--turn:${[-3, 2, -1, 3, -2, 2, -3, 1, 3][city]}deg;--flip:${city % 2 ? -1 : 1}`;
  const stone = new Image();
  stone.src = `o${[1, 3, 2, 3, 1, 2, 3, 1, 2][city]}.webp`;
  stone.alt = "";
  stone.className = "stone";
  stone.draggable = false;
  const canvas = document.createElement("canvas");
  const label = document.createElement("span");
  label.textContent = name;
  flake.append(stone, canvas, label);
  $("flakes").append(flake);
  flakes.push(flake);

  let from = null;
  let flying = null;
  let over = null;
  let last = null;
  const drop = () => {
    over?.classList.remove("over");
    flying?.remove();
    from = flying = over = null;
  };
  const edge = () => {
    if (flying) {
      const pull = last.x < 60 ? -9 : last.x > innerWidth - 60 ? 9 : 0;
      view.scrollLeft += last.y < view.getBoundingClientRect().bottom ? pull : 0;
      requestAnimationFrame(edge);
    }
  };
  flake.onpointerdown = (event) => {
    from = { x: event.clientX, y: event.clientY };
    flake.setPointerCapture(event.pointerId);
  };
  flake.onpointermove = (event) => {
    if (!from) {
      return;
    }
    last = { x: event.clientX, y: event.clientY };
    if (!flying && Math.hypot(last.x - from.x, last.y - from.y) > 7) {
      pick(city);
      const { width, height } = flake.getBoundingClientRect();
      flying = flake.cloneNode(true);
      flying.classList.remove("used");
      flying.classList.add("flying");
      flying.lastChild.remove();
      flying.querySelector("canvas").replaceWith(copyOf(canvas));
      Object.assign(flying.style, { width: width + "px", height: height + "px" });
      document.body.append(flying);
      edge();
    }
    if (flying) {
      flying.style.left = last.x - flying.offsetWidth / 2 + "px";
      flying.style.top = last.y - flying.offsetHeight * 0.6 + "px";
      const now = columnAt(last.x, last.y);
      if (now !== over) {
        over?.classList.remove("over");
        now?.classList.add("over");
        over = now;
      }
    }
  };
  let dragged = false;
  flake.onpointerup = () => {
    dragged = !!flying;
    if (flying) {
      const job = over?.dataset.job;
      drop();
      job === undefined ? pick(null) : place(city, +job);
    }
    from = null;
  };
  flake.onpointercancel = () => {
    drop();
    pick(null);
  };
  flake.onclick = () => {
    if (dragged) {
      dragged = false;
      return;
    }
    pick(held === city ? null : city);
    if (held !== null) {
      say(`${name}. Touch the column where you want its people.`);
    }
  };
});
function copyOf(canvas) {
  const copy = document.createElement("canvas");
  [copy.width, copy.height] = [canvas.width, canvas.height];
  copy.style.cssText = canvas.style.cssText;
  copy.getContext("2d").drawImage(canvas, 0, 0);
  return copy;
}
function markFlakes() {
  flakes.forEach((flake, city) => {
    const size = Math.min(flake.clientWidth, flake.clientHeight) * 0.56;
    const canvas = flake.querySelector("canvas");
    canvas.style.width = canvas.style.height = size + "px";
    const ctx = wideCanvas(canvas, size, size);
    inkNow(ctx, layRow([CITIES[city][1]], [2, 2, size - 4, size - 4], dice(city + 40)), size < 46 ? 0.9 : 1.3, BLACK);
  });
}

// ---------- pulling, rolling up and sealing ----------
let pulled = false;
let grip = null;
view.addEventListener("pointerdown", (event) => {
  pulled = false;
  if (event.pointerType === "mouse") {
    grip = { x: event.clientX, at: view.scrollLeft };
  }
});
addEventListener("pointermove", (event) => {
  if (grip) {
    const by = event.clientX - grip.x;
    if (Math.abs(by) > 5) {
      pulled = true;
      view.classList.add("pulled");
    }
    if (pulled) {
      view.scrollLeft = grip.at - by;
    }
  }
});
addEventListener("pointerup", () => {
  grip = null;
  view.classList.remove("pulled");
  setTimeout(() => (pulled = false));
});
view.addEventListener(
  "wheel",
  (event) => {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      view.scrollLeft += event.deltaY;
    }
  },
  { passive: false },
);
// What has gone past is on the roll, so it gets thicker.
function thicken() {
  if ($("scroll").classList.contains("shut")) {
    return;
  }
  const far = sheet.offsetWidth - view.clientWidth;
  const along = far > 0 ? view.scrollLeft / far : 0.5;
  const [thin, more] = innerWidth < 760 ? [16, 16] : [26, 28];
  $("rollA").style.width = thin + more * along + "px";
  $("rollB").style.width = thin + more * (1 - along) + "px";
}
view.addEventListener("scroll", thicken, { passive: true });

$("clay").onclick = async () => {
  if ($("scroll").classList.contains("shut")) {
    $("sealed").onclick();
    return;
  }
  pick(null);
  while (writing && !still) {
    await rest(80);
  }
  $("rollA").style.width = $("rollB").style.width = "50px";
  $("scroll").style.width = $("scroll").offsetWidth + "px";
  await frame();
  $("scroll").classList.add("shut");
  $("scroll").style.width = "";
  await rest(still ? 0 : 1500);
  $("sealed").hidden = false;
  clearTimeout(quiet);
  $("say").textContent = "The orders are sealed. Break the seal if you want to change them.";
};
$("sealed").onclick = async () => {
  $("sealed").hidden = true;
  $("scroll").classList.remove("shut");
  await rest(still ? 0 : 1500);
  thicken();
  say(HINT);
};

// ---------- start ----------
const sun = new Image();
sun.src = "sun.webp";
let size = "";
function fit() {
  const now = innerWidth + "x" + innerHeight;
  if (now !== size && !$("scroll").classList.contains("shut")) {
    size = now;
    waiting.length = 0;
    layOut();
    markFlakes();
  }
}
(async () => {
  $("say").textContent = HINT;
  await Promise.all([sun.decode(), document.fonts.load("20px Hand"), ...[...document.images].map((image) => image.decode().catch(() => {}))]);
  // Some orders are there already, and one is being written as you arrive.
  [[7, 0], [2, 2], [3, 6], [4, 6]].forEach(([city, job]) => {
    written[city] = { job, slot: written.filter((there) => there?.job === job).length };
  });
  fit();
  pick(null);
  addEventListener("resize", fit);
  await rest(700);
  if (!written[6]) {
    place(6, 0);
  }
})();
