// The scroll as it opens: city by city. Every column is a city. Its people stand in groups of 200, with the work they do now,
// and its harvest lies in a heap at the foot, which gets smaller when a group is taken from the fields. An order stands until
// you change it. Touching a group turns the scroll to the jobs (papyrus.js), and pressing the seal turns it back.

// Every game begins with different land around its cities. LANDS, from numbers.js, has six of them. The rule is in the game's
// own src/rules/city-land.js: green land loses far more than dry land does when its people are away.
let egypt = 0;
const landOf = (city) => LANDS[egypt][time][city]; // the harvest with everybody at home, in hundreds of sacks
const fullHarvest = () => CITIES.reduce((sum, _, city) => sum + landOf(city), 0);
const BEST_LAND = Math.max(...LANDS.flat(2));
const LEFT_WITH_NOBODY = 0.6; // the villages bring in this much by themselves
const PLACES = ["The north", "The middle", "The south"]; // three cities each
const PEOPLE = 200;
const HOME = "Farming at home";

const crewsFrom = (city) => CREW_CITIES.flatMap((from, crew) => (from === city ? [crew] : []));
function harvestOf(city, away = (crew) => !!written[crew]) {
  const crews = crewsFrom(city);
  return Math.round(landOf(city) * (1 - ((1 - LEFT_WITH_NOBODY) * crews.filter(away).length) / crews.length));
}
const harvestNow = () => CITIES.reduce((sum, _, city) => sum + harvestOf(city), 0);

// What moving this crew does to the harvest, for the line below the scroll.
function landLine(crew) {
  const city = CREW_CITIES[crew];
  if (written[crew]) {
    return `${nameOf(crew)}: ${JOBS[written[crew].job].toLowerCase()}. Where to now?`;
  }
  const less = harvestOf(city) - harvestOf(city, (other) => other === crew || !!written[other]);
  return `Taking them from their fields at ${nameOf(crew)} costs ${less} ${COIL} of the harvest.`;
}

// ---------- the season ----------
let before = []; // each crew's job when the season began
let stayed = CREW_CITIES.map(() => 0); // for how many seasons
function startSeason() {
  stayed = stayed.map((count, crew) => ((before[crew] ?? null) === (written[crew]?.job ?? null) ? count + 1 : 1));
  before = written.map((there) => there?.job ?? null);
}
const hasMoved = (crew) => (written[crew]?.job ?? null) !== before[crew];

// ---------- the papyrus by city ----------
let cityBoxes = []; // { box, heap, shown }
let groupBoxes = [];
let look = {};
function layCities() {
  const room = (innerWidth - 32) / 9.8;
  open = room >= 100;
  $("scroll").classList.toggle("open", open);
  const w = open ? Math.min(168, room) : 128;
  const small = H < 640;
  const edge = small ? 15 : 20;
  const sunTall = small ? 26 : 44;
  const titleAt = edge + sunTall + (small ? 25 : 36);
  const signsAt = titleAt + (small ? 11 : 15);
  const signsTall = small ? 32 : 44;
  const nameAt = signsAt + signsTall + (small ? 19 : 25);
  const top = nameAt + 9;
  const letters = Math.min(17, w * 0.118, small ? 15 : 17);
  const line = letters * 1.12;
  const heapTall = Math.min(small ? 58 : 100, w * 0.62, H * 0.17);
  const foot = heapTall + line * 2 + 10;
  const each = CITIES.map((_, city) => Math.min(small ? 168 : 205, (H - edge - foot - top) / crewsFrom(city).length));
  const margin = w * 0.2;
  const long = w * 9.8;
  look = { w, small, letters, line, heapTall, foot, each };
  $("scroll").style.setProperty("--long", long + 32 - 8 + "px");
  sheet.style.width = long + "px";
  const ctx = wideCanvas($("ink"), long, H);
  const roll = dice(9);
  const rule = ruler(ctx, roll);
  paintBorder(rule, long);
  sheet.querySelectorAll(".column").forEach((box) => box.remove());
  cityBoxes = [];
  groupBoxes = [];
  let x = margin;
  PLACES.forEach((place, part) => {
    const right = x + w * 3;
    const sunWide = sunTall * 4.33;
    ctx.drawImage(sun, (x + right - sunWide) / 2, edge + 3, sunWide, sunTall);
    words(ctx, place, (x + right) / 2, titleAt, small ? 25 : 33, BLACK);
    rule(x, signsAt - 5, right, signsAt - 5, 1.2, BLACK);
    rule(x, top - 1, right, top - 1, 0.8, BLACK);
    rule(x, H - edge - foot, right, H - edge - foot, 0.8, BLACK);
    for (let city = part * 3; city < part * 3 + 3; city++) {
      const [name, , signs] = CITIES[city];
      rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
      inkNow(ctx, layRow(signs, [x + 9, signsAt, w - 18, signsTall], roll), small ? 1.4 : 1.8, BLACK);
      words(ctx, name, x + w / 2, nameAt, small ? 18 : 22, BLACK);
      layCity(city, x, top);
      x += w;
    }
    rule(x, signsAt - 5, x, H - edge, 1.2, BLACK);
    x += margin;
  });
  thicken();
}
function layCity(city, left, top) {
  const box = document.createElement("div");
  box.className = "column";
  Object.assign(box.style, { left: left + "px", top: top + "px", width: look.w + "px", height: H - top - 15 + "px", cursor: "inherit" });
  crewsFrom(city).forEach((crew, at) => {
    const group = document.createElement("button");
    group.className = "group";
    Object.assign(group.style, { top: at * look.each[city] + "px", height: look.each[city] + "px" });
    group.append(document.createElement("canvas"));
    group.onclick = () => {
      if (!pulled) {
        turnTo("job", crew);
      }
    };
    groupBoxes[crew] = group;
    box.append(group);
    groupNow(crew);
  });
  const heap = document.createElement("canvas");
  heap.className = "heap";
  Object.assign(heap.style, { top: "auto", bottom: (look.small ? 0 : 5) + "px", width: look.w + "px", height: look.foot + "px" });
  box.append(heap);
  sheet.append(box);
  cityBoxes[city] = { heap, shown: harvestOf(city) };
  heapNow(city, cityBoxes[city].shown);
}

// ---------- a group of people ----------
const eachOf = (crew) => look.each[CREW_CITIES[crew]];
// Where everything in a group stands. The people come first, then the work they do, then what it eats and brings.
function groupInk(crew) {
  const { w, letters, line, small } = look;
  const each = eachOf(crew);
  const roll = dice(crew + 31);
  const men = small ? 22 : 30;
  const there = written[crew];
  const guild = GUILDS[TIMES[time].guilds[crew]] || "people";
  const signsAt = 4 + men + line + 5;
  const clay = there ? Math.min(small ? 36 : 44, w * 0.32) : 0;
  const signsTall = small ? 29 : 40;
  const signs = there ? PARTS.flatMap(([, jobs]) => jobs)[there.job][1] : ["𓍁", "𓇏"];
  const name = there ? JOBS[there.job] : HOME;
  const [eats, brings, dies] = there ? TIMES[time].brings[there.job][1 << crew] : [];
  let red = there ? [`Eats ${eats} ${COIL}`, short(brings), dies?.replace(" of thirst", "")].filter(Boolean) : [];
  const nameAt = signsAt + signsTall + line;
  const room = Math.floor((each - nameAt - 6) / line);
  if (red.length > room) {
    red = [red.slice(0, 2).join(", "), ...red.slice(2)];
  }
  const size = Math.min(letters * 1.08, (letters * (w - 10)) / widthOf(name, letters));
  return {
    people: layRow(["𓀀", "𓀀", "𓀀", "𓀀"], [w * 0.14, 4, w * 0.72, men], roll),
    count: `${PEOPLE} ${guild}`,
    countAt: 4 + men + line,
    clay,
    clayAt: [7, signsAt + (signsTall - clay) / 2],
    strokes: layRow(signs, [clay ? clay + 12 : 12, signsAt, w - 24 - clay, signsTall - 2], roll),
    thick: small ? 1.3 : 1.7,
    name,
    size,
    nameAt,
    red: red.flatMap((text) => (widthOf(text, letters) > w - 6 ? wrap(text, letters, w - 6) : [text])).slice(0, Math.max(1, room)),
  };
}
function groupCanvas(crew, ink) {
  const { w, letters } = look;
  const each = eachOf(crew);
  const canvas = groupBoxes[crew].firstChild;
  Object.assign(canvas.style, { width: w + "px", height: each + "px" });
  const ctx = wideCanvas(canvas, w, each);
  inkNow(ctx, ink.people, look.small ? 1.1 : 1.35, BLACK);
  words(ctx, ink.count, w / 2, ink.countAt, Math.min(letters, (letters * (w - 8)) / widthOf(ink.count, letters)), BLACK);
  return ctx;
}
function groupClay(crew, ink) {
  const group = groupBoxes[crew];
  group.querySelector(".clay")?.remove();
  group.setAttribute("aria-label", `${PEOPLE} people of ${nameOf(crew)}. ${ink.name}. ${ink.red.join(". ")}`);
  const kept = stayed[crew];
  group.title = hasMoved(crew) ? "Moved this season" : kept > 1 ? `For ${kept} seasons` : "";
  if (written[crew]) {
    const clay = new Image();
    clay.src = pictureOf("clay", crew);
    clay.alt = "";
    clay.className = "clay";
    clay.draggable = false;
    Object.assign(clay.style, { left: ink.clayAt[0] + "px", top: ink.clayAt[1] + "px", width: ink.clay + "px" });
    group.append(clay);
  }
}
function groupNow(crew) {
  const ink = groupInk(crew);
  const ctx = groupCanvas(crew, ink);
  inkNow(ctx, ink.strokes, ink.thick, BLACK);
  words(ctx, ink.name, look.w / 2, ink.nameAt, ink.size, BLACK);
  ink.red.forEach((text, at) => words(ctx, text, look.w / 2, ink.nameAt + 3 + look.line * (at + 1), look.letters, RED));
  groupClay(crew, ink);
}
// The brush strikes the old order out, and writes the new one after it.
async function writeGroup(crew, was) {
  const group = groupBoxes[crew];
  if (still || by !== "city" || !group.isConnected) {
    if (group.isConnected) {
      groupNow(crew);
    }
    heapTo(CREW_CITIES[crew]);
    return;
  }
  const { w, line, letters } = look;
  const ink = groupInk(crew);
  const now = written[crew];
  // the old order, crossed out in red
  written[crew] = was;
  groupNow(crew);
  const old = groupInk(crew);
  written[crew] = now;
  const ctx = group.firstChild.getContext("2d");
  const spot = group.getBoundingClientRect();
  const well = inkwell();
  if (well) {
    await carryPen(well[0] + 42, well[1], 240);
  }
  const [from, to] = [[10, old.nameAt + 2], [w - 10, old.nameAt - old.size * 0.7 - look.line * 1.4]];
  await carryPen(spot.left + from[0], spot.top + from[1], 300);
  scratch(true);
  for (let done = 0, last = from; done < 1; ) {
    await frame();
    done = Math.min(1, done + 0.055);
    const next = [from[0] + (to[0] - from[0]) * done, from[1] + (to[1] - from[1]) * done, 0];
    dab(ctx, last, next, 3, RED, 1);
    holdPen(spot.left + next[0], spot.top + next[1]);
    last = next;
  }
  scratch(false);
  heapTo(CREW_CITIES[crew]);
  await rest(420);
  if (!group.isConnected) {
    return;
  }
  // the new one
  const under = document.createElement("canvas");
  Object.assign(under.style, { width: w + "px", height: eachOf(crew) + "px" });
  groupCanvas(crew, ink);
  groupClay(crew, ink);
  if (now) {
    thud();
  }
  group.prepend(under); // writeOne writes on the first canvas, and the people stay on the one below
  if (well) {
    await carryPen(...well, 220);
  }
  await writeOne(group, ink, w, eachOf(crew));
  const red = document.createElement("canvas");
  Object.assign(red.style, { width: w + "px", top: ink.nameAt + 4 + "px", height: ink.red.length * line + 8 + "px" });
  if (ink.red.length && group.isConnected) {
    group.append(red);
    await writeLines({ canvas: red, lines: ink.red, ctx: wideCanvas(red, w, ink.red.length * line + 8) }, w, line, letters);
  }
  if (group.isConnected) {
    under.remove();
    red.remove();
    groupNow(crew);
  }
}

// ---------- the heap of grain ----------
// Scribes painted grain as a yellow heap. Where the harvest is smaller than the land could give, the rest is only an outline.
function heapNow(city, grain) {
  const { w, foot, heapTall, line, letters } = look;
  const ctx = wideCanvas(cityBoxes[city].heap, w, foot);
  const low = heapTall + 3;
  const shape = (amount) => {
    const size = Math.sqrt(amount / BEST_LAND);
    const [wide, tall] = [w * 0.43 * size, heapTall * 0.94 * size];
    ctx.beginPath();
    ctx.moveTo(w / 2 - wide, low);
    ctx.bezierCurveTo(w / 2 - wide * 0.72, low - tall * 0.5, w / 2 - wide * 0.4, low - tall, w / 2, low - tall);
    ctx.bezierCurveTo(w / 2 + wide * 0.4, low - tall, w / 2 + wide * 0.72, low - tall * 0.5, w / 2 + wide, low);
    ctx.closePath();
    return [wide, tall];
  };
  if (grain < landOf(city) - 0.5) {
    shape(landOf(city));
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = `rgb(${RED.join()} / 0.75)`;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const [wide, tall] = shape(grain);
  ctx.fillStyle = "#cf9a2e";
  ctx.fill();
  ctx.save();
  ctx.clip();
  const roll = dice(city + 51);
  for (let i = 0; i < wide * tall * 0.13; i++) {
    const [x, y] = [w / 2 + (roll() - 0.5) * 2 * wide, low - roll() * tall];
    ctx.fillStyle = roll() < 0.6 ? "#8a5313" : "#f0cd70";
    ctx.beginPath();
    ctx.ellipse(x, y, 1.7, 0.9, roll() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  shape(grain);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = `rgb(${BLACK.join()})`;
  ctx.stroke();
  const less = landOf(city) - Math.round(grain);
  words(ctx, `${Math.round(grain)} ${COIL} of grain`, w / 2, low + line, letters * 1.08, BLACK);
  if (less > 0) {
    words(ctx, `${less} ${COIL} lost`, w / 2, low + line * 2, letters, RED);
  }
}
async function heapTo(city) {
  const [from, to] = [cityBoxes[city].shown, harvestOf(city)];
  const { heap } = cityBoxes[city];
  cityBoxes[city].shown = to;
  const start = performance.now();
  for (let t = still ? 1 : 0; ; ) {
    if (!heap.isConnected) {
      return;
    }
    heapNow(city, from + (to - from) * t * t * (3 - 2 * t));
    if (t === 1) {
      return;
    }
    await frame();
    t = Math.min(1, (performance.now() - start) / 1100);
  }
}

// ---------- turning from cities to jobs and back ----------
let cameFrom = null; // the crew that was touched, so that the scroll turns back once it has an order
let turning = false;
async function turnTo(next, crew = null, meanwhile = () => {}) {
  if (turning || $("scroll").classList.contains("shut")) {
    return;
  }
  turning = true;
  while (writing) {
    await rest(40);
  }
  const way = next === "job" ? -1 : 1;
  const slide = async (from, to, easing) => {
    if (!still) {
      await sheet.animate([{ transform: `translateX(${from}%)`, opacity: from ? 0 : 1 }, { transform: `translateX(${to}%)`, opacity: to ? 0 : 1 }], { duration: 260, easing }).finished;
    }
  };
  await slide(0, way * 24, "ease-in");
  by = next;
  meanwhile();
  cameFrom = crew;
  pick(null);
  size = "";
  fit();
  view.scrollLeft = 0;
  $("turn").textContent = by === "city" ? "See it job by job" : "See it city by city";
  await slide(-way * 24, 0, "ease-out");
  turning = false;
  if (crew !== null && by === "job") {
    pick(crew);
    $("say").textContent = landLine(crew);
    const there = written[crew];
    if (there && !open) {
      view.scrollLeft = columns[there.job].left - view.clientWidth / 2 + wide / 2;
    }
  } else {
    say(hint());
  }
}
// After an order for a crew that was touched among the cities. Says whether the scroll turns back.
let wasAt = null; // where that crew was until now
function backToCities() {
  if (cameFrom === null) {
    return false;
  }
  const [who, was] = [cameFrom, wasAt];
  const moved = hasGone(who, was);
  cameFrom = null;
  (async () => {
    await rest(moved && !still ? 950 : 0);
    // the scroll shows the old order until the brush has changed it
    const now = written[who];
    written[who] = was;
    await turnTo("city");
    written[who] = now;
    tally();
    if (moved) {
      waiting.push({ write: () => writeGroup(who, was) });
      writeAll();
      say(movedLine(who));
    }
  })();
  return true;
}
const hasGone = (crew, was) => (was?.job ?? null) !== (written[crew]?.job ?? null);
function movedLine(crew) {
  const moves = CREW_CITIES.filter((_, other) => hasMoved(other)).length;
  const what = written[crew] ? JOBS[written[crew].job].toLowerCase() : "home to their fields";
  return `${nameOf(crew)}: ${what}. ${moves === 0 ? "Nobody has moved this season." : moves === 1 ? "One move this season." : `${moves} moves this season.`}`;
}
