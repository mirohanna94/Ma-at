// A draft of the season's orders as one long papyrus. Each city has a seal. Press it onto a column, and a brush writes the
// city's name below the clay, one stroke after another, and then what the work costs and brings, in red.
// SIGNS, from strokes.js, holds the strokes. TIMES, from numbers.js, comes from the game's own rules: now, and two years
// later, when more cities have a guild. A city's seal has its guild's sign under its own.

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
    ["Work the acacia woods", ["𓈙𓈖", "𓆓𓏏", "𓆭"]],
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
const GUILDS = {
  builders: "builders",
  soldiers: "spearmen",
  keepers: "keepers",
  smiths: "smiths",
  artists: "artists",
  weavers: "weavers",
  papyrusmakers: "papyrus makers",
  winemakers: "winemakers",
};
let time = 0; // 0 is now, 1 is two years later
// CREW_CITIES has the city of every crew. Most cities send one crew of 200 people, and Thebes sends two.
const nameOf = (crew) => CITIES[CREW_CITIES[crew]][0];
const pictureOf = (what, crew, when = time) =>
  [what, nameOf(crew).toLowerCase(), TIMES[when].guilds[crew]].filter(Boolean).join("-") + ".webp";
const SLOTS = 3;
const COIL = "𓍢"; // a coil of rope is a hundred
const HINT = {
  city: "Everybody stays where they are until you move them. Touch a group.",
  job: "Press a city’s seal onto the work you want its people to do.",
};
let by = "city"; // the scroll opens city by city (cities.js), and shows the same orders by "job" too
const hint = () => HINT[by] + (open || by === "city" ? "" : " Pull the papyrus sideways to see the rest.");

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
  ctx.font = `${size}px Hand, Coil`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = `rgb(${colour.join()})`;
  ctx.fillText(text, x, y);
  if (text.includes(COIL)) {
    ctx.fillText(text, x + 0.45, y); // the coil is a thin sign
  }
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
let thud = () => {};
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
      thud = () => {
        const [low, fades] = [audio.createOscillator(), audio.createGain()];
        low.frequency.setValueAtTime(130, audio.currentTime);
        low.frequency.exponentialRampToValueAtTime(48, audio.currentTime + 0.12);
        fades.gain.setValueAtTime(0.16, audio.currentTime);
        fades.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16);
        low.connect(fades).connect(audio.destination);
        low.start();
        low.stop(audio.currentTime + 0.2);
      };
      scratch = (on) => loud.gain.setTargetAtTime(on ? 0.035 + Math.random() * 0.03 : 0, audio.currentTime, 0.012);
    } catch {
      // no sound then
    }
  },
  { once: true },
);

// ---------- the papyrus ----------
let H, wide, columns, open; // columns: [{ left, box }]. `open` is when the whole scroll fits on the screen
const written = CREW_CITIES.map(() => null); // where each crew is: { job, slot, box }
const SPACES = [0.24, 0.2]; // at both ends, and between two parts, in columns
const ACROSS = SPACES[0] * 2 + SPACES[1] * (PARTS.length - 1) + JOBS.length;
const NARROWEST = 82;

// A line ruled by hand along a stick.
function ruler(ctx, roll) {
  return (x1, y1, x2, y2, thick, colour) => {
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
}
// The border of the real scroll: a brown band and a yellow one between black lines.
function paintBorder(rule, long) {
  for (const [y, way] of [[7, 1], [H - 7, -1]]) {
    rule(0, y + way * 2.5, long, y + way * 2.5, 5, [201, 150, 62]);
    rule(0, y + way * 7.5, long, y + way * 7.5, 5, [150, 62, 28]);
    for (const at of [0, 5, 10.3]) {
      rule(0, y + way * at, long, y + way * at, 0.9, BLACK);
    }
  }
}

function layOut() {
  H = view.clientHeight;
  if (by === "city") {
    layCities();
    return;
  }
  const room = (innerWidth - 32) / ACROSS;
  open = room >= NARROWEST;
  $("scroll").classList.toggle("open", open);
  wide = open ? Math.min(150, room) : Math.max(104, Math.min(140, H * 0.17));
  const small = H < 700;
  const edge = small ? 15 : 20; // the painted border
  const sunTall = small ? 32 : 54;
  const titleAt = edge + sunTall + (small ? 29 : 42);
  const signsAt = titleAt + (small ? 10 : 15);
  const signsTall = small ? 36 : 50;
  const letters = Math.min(17, wide * 0.165, small ? 15 : 17); // how big the small writing is
  const line = letters * 1.1;
  const jobAt = signsAt + signsTall + 3;
  const top = jobAt + line * 3 + 9;
  const foot = line * 5;
  const each = Math.min(124, (H - edge - 2 - foot - top) / SLOTS);
  const [margin, between] = SPACES.map((share) => share * wide);
  const long = wide * ACROSS;
  $("scroll").style.setProperty("--long", long + 32 - 8 + "px");
  sheet.style.width = long + "px";
  const ctx = wideCanvas($("ink"), long, H);
  const roll = dice(7);

  const rule = ruler(ctx, roll);
  paintBorder(rule, long);

  sheet.querySelectorAll(".column").forEach((box) => box.remove());
  columns = [];
  layOut.letters = letters;
  let x = margin;
  let job = 0;
  for (const [title, jobs] of PARTS) {
    const right = x + jobs.length * wide;
    const sunWide = Math.min((right - x) * 0.86, sunTall * 4.33);
    ctx.drawImage(sun, (x + right - sunWide) / 2, edge + 3 + (sunTall - sunWide / 4.33) / 2, sunWide, sunWide / 4.33);
    words(ctx, title, (x + right) / 2, titleAt, small ? 27 : 35, BLACK);
    rule(x, signsAt - 5, right, signsAt - 5, 1.2, BLACK);
    rule(x, top - 4, right, top - 4, 0.8, BLACK);
    for (const [name, signs] of jobs) {
      rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
      inkNow(ctx, layRow(signs, [x + 9, signsAt, wide - 18, signsTall], roll), small ? 1.4 : 1.8, BLACK);
      let size = letters;
      while (wrap(name, size, wide - 7).length > 2) {
        size -= 0.5;
      }
      const lines = wrap(name, size, wide - 7);
      lines.forEach((text, at) => words(ctx, text, x + wide / 2, jobAt + line * (at + 1 + (2 - lines.length) / 2), size, BLACK));
      words(ctx, `${TIMES[time].brings[job][1][0]} ${COIL} a city`, x + wide / 2, jobAt + line * 3, letters * 0.95, RED);
      columns.push({ left: x, box: columnBox(job, x, top, H - edge - top) });
      job++;
      x += wide;
    }
    rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
    x += between;
  }
  Object.assign(layOut, { each, small, letters, line, foot });
  written.forEach((place, crew) => {
    if (place) {
      place.box = crewBox(crew, place.job, place.slot);
      finish(crew, place.box);
    }
  });
  JOBS.forEach((_, at) => sumNow(at));
  if (held !== null) {
    showWhatIf(held);
  }
  thicken();
}
function wrap(text, size, room) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const longer = (lines.at(-1) + " " + word).trim();
    if (lines.at(-1) && widthOf(longer, size) > room) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = longer;
    }
  }
  return lines;
}
const measure = document.createElement("canvas").getContext("2d");
function widthOf(text, size) {
  measure.font = `${size}px Hand, Coil`;
  return measure.measureText(text).width;
}

function columnBox(job, left, top, height) {
  const box = document.createElement("div");
  box.className = "column";
  box.dataset.job = job;
  box.tabIndex = 0;
  box.setAttribute("role", "button");
  box.setAttribute("aria-label", JOBS[job]);
  Object.assign(box.style, { left: left + "px", top: top + "px", width: wide + "px", height: height + "px" });
  box.onclick = () => !pulled && held !== null && place(held, job);
  box.onkeydown = (event) => event.target === box && event.key === "Enter" && box.onclick();
  const sum = document.createElement("canvas");
  sum.className = "sum";
  const would = document.createElement("p");
  would.className = "would";
  would.style.fontSize = layOut.letters + "px";
  box.append(sum, would);
  sheet.append(box);
  return box;
}

function crewBox(crew, job, slot) {
  const box = document.createElement("button");
  box.className = "crew";
  box.setAttribute("aria-label", `${nameOf(crew)}. Take it off`);
  Object.assign(box.style, { top: slot * layOut.each + "px", height: layOut.each + "px" });
  const clay = new Image();
  clay.src = pictureOf("clay", crew);
  clay.alt = "";
  clay.className = "clay";
  clay.draggable = false;
  clay.style.width = claySize() + "px";
  box.append(document.createElement("canvas"), clay);
  box.onclick = (event) => {
    if (held === null && !pulled) {
      event.stopPropagation();
      wash(crew);
      say(`The people of ${nameOf(crew)} go home to their fields.`);
    }
  };
  columns[job].box.append(box);
  return box;
}

const claySize = () => Math.min(60, layOut.each * 0.44, wide * 0.6);
// What the brush writes for a city: strokes for the signs, then its name in our letters.
function crewInk(crew) {
  const roll = dice(crew + 11);
  const tall = layOut.each;
  const nameTall = Math.min(layOut.small ? 15 : 19, wide * 0.18);
  const [name, , signs] = CITIES[CREW_CITIES[crew]];
  const size = Math.min(nameTall, (nameTall * (wide - 8)) / widthOf(name, nameTall));
  const from = claySize() + 4;
  return {
    strokes: layRow(signs, [9, from, wide - 18, tall - from - nameTall - 7], roll),
    thick: layOut.small ? 1.3 : 1.7,
    name,
    size,
    nameAt: tall - 8,
  };
}
function finish(crew, box) {
  const ctx = wideCanvas(box.firstChild, wide, layOut.each);
  const { strokes, thick, name, size, nameAt } = crewInk(crew);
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
    const task = waiting.shift();
    if (task.write) {
      await task.write();
      continue;
    }
    const { crew, box, job } = task;
    if (box && (!box.isConnected || box.classList.contains("washed"))) {
      continue;
    }
    if (!box) {
      await (still ? sumNow(job) : writeSum(job));
      continue;
    }
    if (still) {
      finish(crew, box);
      continue;
    }
    const well = inkwell();
    if (well) {
      await carryPen(...well, 260);
      await rest(70);
    }
    await writeOne(box, crewInk(crew), wide, layOut.each);
  }
  writing = false;
  const well = inkwell();
  await (well ? carryPen(well[0] + 14, well[1] + 36, 500, -4) : carryPen(innerWidth * 0.8, innerHeight + 60, 450, -30));
  if (!writing) {
    pen.style.opacity = well ? 1 : 0;
  }
}

async function writeOne(box, { strokes, thick, name, size, nameAt }, wide, tall) {
  const ctx = wideCanvas(box.firstChild, wide, tall);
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

// ---------- the red ink ----------
const crewsIn = (job) => written.reduce((mask, there, crew) => mask | (there?.job === job ? 1 << crew : 0), 0);
const costOf = (job) => TIMES[time].brings[job][crewsIn(job)]?.[0] || 0;
// The column says what it's about already, so "+300 blocks of stone" is only "+300 blocks".
const short = (text) =>
  text
    .replace(/ of (stone|acacia|wine|papyrus|linen|gold|copper)/, "")
    .replace(/^The overseer (says|thinks it’ll be|thinks it’ll take|would rather not say.*) ?/, "")
    .replace(/^./, (letter) => letter.toUpperCase());
function sumLines(job, mask = crewsIn(job)) {
  if (!mask) {
    return [];
  }
  const [eats, brings, dies] = TIMES[time].brings[job][mask];
  return [`Eats ${eats} ${COIL}`, short(brings), dies].filter(Boolean).flatMap((text) => wrap(text, layOut.letters, wide - 8));
}
function sumCanvas(job) {
  const canvas = columns[job].box.querySelector(".sum");
  const lines = sumLines(job);
  const tall = Math.max(1, lines.length) * layOut.line + 8;
  canvas.style.height = tall + "px";
  return { canvas, lines, ctx: wideCanvas(canvas, wide, tall) };
}
function sumNow(job) {
  const { lines, ctx } = sumCanvas(job);
  lines.forEach((text, at) => words(ctx, text, wide / 2, layOut.line * (at + 1) - 1, layOut.letters, RED));
}
const writeSum = (job) => writeLines(sumCanvas(job), wide);
async function writeLines({ canvas, lines, ctx }, wide, line = layOut.line, letters = layOut.letters) {
  if (!lines.length) {
    return;
  }
  const well = inkwell();
  if (well) {
    await carryPen(well[0] + 42, well[1], 220); // the red ink is beside the black
  }
  for (const [at, text] of lines.entries()) {
    const long = widthOf(text, letters);
    const left = (wide - long) / 2;
    const low = line * (at + 1) - 1;
    let spot = canvas.getBoundingClientRect();
    await carryPen(spot.left + left, spot.top + low, at ? 90 : 260);
    let before = performance.now();
    for (let done = 0; done < long; ) {
      await frame();
      if (!canvas.isConnected) {
        return;
      }
      const now = performance.now();
      done = Math.min(long, done + Math.min(50, now - before) * 0.3);
      before = now;
      spot = canvas.getBoundingClientRect();
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, low - line * 0.84, left + done + 1, line * 1.16);
      ctx.clip();
      ctx.clearRect(0, low - line * 0.84, wide, line * 1.16);
      words(ctx, text, wide / 2, low, letters, RED);
      ctx.restore();
      holdPen(spot.left + left + done, spot.top + low - 3 + Math.sin(done * 0.9) * 3);
      scratch(true);
    }
    scratch(false);
  }
}
// What each column would be like with this city's people too.
function showWhatIf(crew) {
  columns.forEach(({ box }, job) => {
    const would = box.querySelector(".would");
    would.replaceChildren();
    const mask = crewsIn(job);
    const more = mask | (1 << crew);
    if (mask === more) {
      would.textContent = "They’re here now";
    } else if (!TIMES[time].brings[job][more]) {
      would.textContent = "No room";
    } else {
      const skill = TIMES[time].suits[job][crew];
      if (skill !== "other") {
        const note = document.createElement("b");
        note.textContent = skill === "best" ? "Best at this" : "Good at this";
        would.append(note);
      }
      const [eats, brings, dies] = TIMES[time].brings[job][more];
      would.append(`Eats ${eats} ${COIL}`, document.createElement("br"), short(brings), ...(dies ? [document.createElement("br"), dies] : []));
    }
  });
}
function tally() {
  const eaten = JOBS.reduce((sum, _, job) => sum + costOf(job), 0);
  const left = TIMES[time].spare - eaten;
  $("tally").classList.toggle("short", left < 0);
  $("tally").textContent =
    `Harvest ${harvestNow()} of ${fullHarvest()} ${COIL}. Orders eat ${eaten}, ` +
    (left < 0 ? `${-left} too much.` : `${left} left.`);
}

// ---------- giving and taking back ----------
let held = null; // the city whose seal is in your hand
const seals = [];
let quiet;
function say(text) {
  $("say").textContent = text;
  clearTimeout(quiet);
  quiet = setTimeout(() => ($("say").textContent = held === null ? hint() : $("say").textContent), 5000);
}
function pick(crew) {
  held = crew;
  document.body.classList.toggle("holding", crew !== null);
  seals.forEach((seal, index) => {
    seal.classList.toggle("picked", index === crew);
    seal.classList.toggle("used", !!written[index] && index !== crew);
  });
  $("home").hidden = crew === null || !written[crew];
  if (crew !== null) {
    showWhatIf(crew);
  }
}
function place(crew, job, from) {
  const now = written[crew];
  wasAt = now;
  if (now?.job === job) {
    pick(null);
    backToCities();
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
    wash(crew);
  }
  const box = crewBox(crew, job, slot);
  written[crew] = { job, slot, box };
  pick(null);
  tally();
  press(crew, box, from);
  say(`${nameOf(crew)}: ${JOBS[job].toLowerCase()}.`);
  if (!backToCities()) {
    waiting.push({ crew, box });
    writeSums(job);
  }
}
function writeSums(...jobs) {
  for (const job of jobs) {
    if (!waiting.some((task) => task.job === job)) {
      waiting.push({ job });
    }
  }
  writeAll();
}
// The seal comes down on a bit of wet clay, and leaves the city's sign in it.
async function press(crew, box, from) {
  const seal = seals[crew].firstChild;
  const start = from || seal.getBoundingClientRect();
  if (still) {
    return;
  }
  box.classList.add("waiting");
  const flying = seal.cloneNode();
  flying.className = "pressing";
  document.body.append(flying);
  const size = start.width;
  const small = (claySize() * 1.12) / size;
  flying.style.cssText = `left:0;top:0;width:${size}px;height:${size}px`;
  const goal = box.querySelector(".clay").getBoundingClientRect();
  const at = (x, y, scale) => `translate(${x}px, ${y}px) scale(${scale})`;
  const [x, y] = [goal.left + goal.width / 2 - size / 2, goal.top + goal.height / 2 - size / 2];
  const move = (frames, ms, easing) => flying.animate(frames, { duration: ms, easing, fill: "forwards" }).finished;
  await move([{ transform: at(start.left, start.top, 1) }, { transform: at(x, y - 22, small * 1.35) }], from ? 170 : 380, "ease-in-out");
  await move([{ transform: at(x, y - 22, small * 1.35) }, { transform: at(x, y, small) }], 110, "ease-in");
  thud();
  box.classList.remove("waiting");
  await rest(150);
  await move([{ transform: at(x, y, small), opacity: 1 }, { transform: at(x, y - 40, small * 1.5), opacity: 0 }], 330, "ease-out");
  flying.remove();
}
// The clay is broken off. Scribes wiped ink away with something wet, and a trace of it stayed.
function wash(crew) {
  const { box, job, slot } = written[crew];
  written[crew] = null;
  columns[job].box.querySelector(`.washed[data-slot="${slot}"]`)?.remove();
  box.dataset.slot = slot;
  box.tabIndex = -1;
  box.classList.add("washed");
  tally();
  writeSums(job);
  pick(held);
}

const columnAt = (x, y) => document.elementFromPoint(x, y)?.closest(".column");
CREW_CITIES.forEach((_, crew) => {
  const name = nameOf(crew);
  const seal = document.createElement("button");
  seal.className = "seal";
  const face = new Image();
  face.src = pictureOf("seal", crew);
  face.alt = "";
  face.draggable = false;
  seal.append(face, name, document.createElement("small"));
  $("seals").append(seal);
  seals.push(seal);

  let from = null;
  let flying = null;
  let over = null;
  let last = null;
  let dragged = false;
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
  seal.onpointerdown = (event) => {
    from = { x: event.clientX, y: event.clientY };
    seal.setPointerCapture(event.pointerId);
  };
  seal.onpointermove = (event) => {
    if (!from) {
      return;
    }
    last = { x: event.clientX, y: event.clientY };
    if (!flying && Math.hypot(last.x - from.x, last.y - from.y) > 7) {
      pick(crew);
      flying = face.cloneNode();
      flying.className = "pressing";
      flying.style.width = face.offsetWidth + "px";
      document.body.append(flying);
      edge();
    }
    if (flying) {
      flying.style.left = last.x - flying.offsetWidth / 2 + "px";
      flying.style.top = last.y - flying.offsetHeight * 0.7 + "px";
      const now = columnAt(last.x, last.y);
      if (now !== over) {
        over?.classList.remove("over");
        now?.classList.add("over");
        over = now;
      }
    }
  };
  seal.onpointerup = () => {
    dragged = !!flying;
    if (flying) {
      const job = over?.dataset.job;
      const spot = flying.getBoundingClientRect();
      drop();
      job === undefined ? pick(null) : place(crew, +job, spot);
    }
    from = null;
  };
  seal.onpointercancel = () => {
    drop();
    pick(null);
  };
  seal.onclick = () => {
    if (dragged) {
      dragged = false;
      return;
    }
    pick(held === crew ? null : crew);
    if (held !== null) {
      say(`${landLine(crew)}`);
    }
  };
});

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
  const [thin, more] = open ? [16, 0] : innerWidth < 760 ? [16, 16] : [26, 28];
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
  $("turn").hidden = $("later").hidden = $("egypt").hidden = true;
  while (writing && !still) {
    await rest(80);
  }
  $("rollA").style.width = $("rollB").style.width = "50px";
  $("scroll").style.width = $("scroll").offsetWidth + "px";
  await frame();
  $("scroll").classList.add("shut");
  $("scroll").style.width = "";
  await rest(still ? 0 : 1500);
  $("sealed").hidden = $("next").hidden = false;
  clearTimeout(quiet);
  $("say").textContent = "The orders are sealed. Break the clay if you want to change them.";
};
$("sealed").onclick = async () => {
  $("sealed").hidden = $("next").hidden = true;
  $("turn").hidden = $("later").hidden = $("egypt").hidden = false;
  $("scroll").classList.remove("shut");
  await rest(still ? 0 : 1500);
  thicken();
  say(hint());
};

// ---------- two years later ----------
function nameGuilds() {
  seals.forEach((seal, crew) => {
    seal.lastChild.textContent = GUILDS[TIMES[time].guilds[crew]] || (nameOf(crew) === "Thebes" ? "farmers" : "");
  });
  $("later").textContent = time ? "Back to now" : "Two years later";
}
$("later").onclick = async () => {
  if ($("scroll").classList.contains("shut")) {
    return;
  }
  pick(null);
  while (writing) {
    await rest(60);
  }
  time = 1 - time;
  nameGuilds();
  seals.forEach((seal, crew) => {
    const next = pictureOf("seal", crew);
    if (!seal.firstChild.src.endsWith("/" + next)) {
      seal.firstChild.src = next;
      if (!still) {
        seal.firstChild.animate([{ filter: "brightness(2.2)" }, { filter: "none" }], 900);
      }
    }
    const clay = written[crew]?.box?.querySelector(".clay");
    if (clay) {
      clay.src = pictureOf("clay", crew);
    }
  });
  layOut();
  tally();
  say(time ? "The people of Memphis are smiths now, and four more cities have learned a trade." : hint());
};

$("turn").textContent = "See it job by job";
$("turn").onclick = () => {
  cameFrom = null;
  turnTo(by === "city" ? "job" : "city");
};
$("home").onclick = () => {
  const crew = held;
  wasAt = written[crew];
  pick(null);
  wash(crew);
  if (!backToCities()) {
    say(movedLine(crew));
  }
};
$("next").onclick = async () => {
  startSeason();
  by = "city";
  size = "";
  $("turn").textContent = "See it job by job";
  await $("sealed").onclick();
  fit();
  say("A new season. Everybody carries on with what they were doing.");
};

$("egypt").onclick = async () => {
  if (turning || $("scroll").classList.contains("shut")) {
    return;
  }
  cameFrom = null;
  await turnTo("city", null, () => {
    egypt = (egypt + 1) % LANDS.length;
    tally();
  });
  say("Another game, another Egypt. Look at the grain.");
};

// ---------- start ----------
// Every picture is ready before anything shows, so that none of them comes in late.
const ready = [0, 1].flatMap((when) =>
  CREW_CITIES.flatMap((_, crew) =>
    ["seal", "clay"].map((what) => {
      const picture = new Image();
      picture.src = pictureOf(what, crew, when);
      return picture;
    }),
  ),
);
const sun = new Image();
sun.src = "sun.webp";
let size = "";
function fit() {
  document.body.dataset.by = by;
  const now = innerWidth + "x" + view.clientHeight;
  if (now !== size && !$("scroll").classList.contains("shut")) {
    size = now;
    waiting.length = 0;
    layOut();
    tally();
  }
}
(async () => {
  await Promise.all([sun.decode(), document.fonts.load("20px Hand"), document.fonts.load("20px Coil", COIL), ...[...document.images, ...ready].map((image) => image.decode().catch(() => {}))]);
  // Last season's orders still stand.
  [[2, 2], [4, 6], [6, 0], [8, 10], [9, 3]].forEach(([crew, job]) => {
    written[crew] = { job, slot: written.filter((there) => there?.job === job).length };
  });
  startSeason();
  nameGuilds();
  fit();
  $("say").textContent = hint();
  pick(null);
  new ResizeObserver(fit).observe(view);
})();
