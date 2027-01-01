// What is written on the five scrolls. The cities scroll has a row for each city: its name, a seal for each group of its people
// who are at home, and the grain that they grow. The other four are War, Building, The land and The desert, each with its jobs and who is on them.
import { state } from "../rules/state.js";
import {
  BLACK,
  BLUE,
  COIL,
  dateOf,
  dice,
  inkNow,
  JOB_WORDS,
  layRow,
  RED,
  ruler,
  words,
  wrap,
} from "./ink.js";
import {
  atMost,
  bestLand,
  cannotGo,
  CITY_ROWS,
  claimOf,
  cityOf,
  comesTo,
  crewsAt,
  crewsFrom,
  eatenNow,
  fullHarvest,
  groupName,
  groups,
  guildName,
  harvestNow,
  harvestOf,
  isBest,
  isGuildWork,
  isLost,
  jobName,
  jobOf,
  jobsOn,
  leaders,
  leftNow,
  nameOf,
  nothingToDo,
  oneEats,
  partOf,
  PARTS,
  sealFile,
  signsOf,
  wouldBring,
} from "./season.js";
import { CITIES } from "../text/cities.js";
import { SHEET } from "./text.js";

export const UNIT = 360; // so many of a sheet's own numbers make one step on the table
export const CITIES_SCROLL = PARTS.length;

// A phone is narrow, so its sheets are too, and the two that you work on still fit beside each other.
const WIDE = {
  cities: [520, 720],
  work: [430, 720],
  first: 54,
  row: 66, // a city
  title: [14, 40, 36],
  note: [176, 40, 17],
  date: { signs: [170, 11, 122, 33], words: [303, 35, 17, 120] }, // [left, top, wide, tall] and [left, down, size, room]
  name: [14, 40, 23, 116],
  seals: [162, 27, 62, 0.8], // the first one's place, the step to the next, and how big they are
  word: [61, 14.5, 58], // what each group is, or what it's doing
  signs: [38, 22],
  heap: [434, 50, 46, 56], // middle, widest, tallest, and where it stands
  grain: [512, 34, 25, 17],
  heapBox: [400, 118],
  foot: [20, 24],
  cell: 130,
  jobName: [178, 29, 26, 244],
  jobSigns: [16, 10, 148, 52],
  clay: [16, 73, 46, 51],
  red: [178, 53, 20.5, 22, 244],
};
const NARROW = {
  cities: [215, 620],
  work: [225, 620],
  first: 47,
  row: 58,
  title: [9, 32, 25],
  note: null,
  date: { signs: [108, 8, 100, 20], words: [108, 42, 13.5, 100], middle: true },
  name: [9, 17, 17.5, 110],
  seals: [24, 38, 35, 0.52],
  word: null,
  signs: [25, 16],
  heap: [178, 34, 30, 55],
  grain: [209, 17, 17.5, 13],
  heapBox: [152, 62],
  foot: [16, 18],
  cell: 113,
  jobName: [10, 21, 20, 206],
  jobSigns: [10, 28, 92, 38],
  clay: [8, 73, 32, 35],
  red: [116, 42, 16, 18, 104],
};
export let page = WIDE;
export const setPage = (narrow) => (page = narrow ? NARROW : WIDE);
export const sizeOf = (index) => (index === CITIES_SCROLL ? page.cities : page.work);

// ---------- where things are ----------
const rowTop = (city) => page.first + CITY_ROWS.indexOf(city) * page.row;
// Where a group's seal lies while its people are at home, and where it lies at a job.
export function homeSpot(crew) {
  const [x, y, step] = page.seals;
  return [x + crewsFrom(cityOf(crew)).indexOf(crew) * step, rowTop(cityOf(crew)) + y];
}
export function jobSpot(job, at, count) {
  const [x, y, size] = clayBox(job, at, count);
  return [x + size / 2, y + size / 2];
}
// The part of a row that belongs to one group, for a new order.
export function orderBox(crew) {
  const [x, y] = homeSpot(crew);
  const { seals, word, row } = page;
  const wide = seals[2] - 2;
  const top = y - page.signs[1];
  return [x - wide / 2, top, wide, (word ? rowTop(cityOf(crew)) + row - 1 : y + page.signs[1]) - top];
}
export const heapBox = (city) => [page.heapBox[0], rowTop(city) + 2, page.heapBox[1], page.row - 4];
// What you touch on the cities scroll: a city, and one of its groups if you touched its place.
export function rowAt(x, y) {
  const city = CITY_ROWS[Math.floor((y - page.first) / page.row)];
  if (city === undefined || isLost(city)) {
    return null;
  }
  const [first, , step] = page.seals;
  return { city, crew: crewsFrom(city)[Math.round((x - first) / step)] ?? null };
}
// A scroll with many jobs on it gives each of them less room.
const cellOf = (part) =>
  Math.min(page.cell, (page.work[1] - page.title[1] - 26) / Math.max(1, jobsOn(part).length));
const fitOf = (job) => cellOf(partOf(job)) / page.cell;
const cellTop = (job) => page.title[1] + 14 + jobsOn(partOf(job)).indexOf(job) * cellOf(partOf(job));
export const jobAt = (part, y) =>
  jobsOn(part).find((job) => y >= cellTop(job) && y < cellTop(job) + cellOf(part)) ?? null;
export function redBox(job) {
  const [x, y, , step, room] = page.red;
  const [top, fit] = [cellTop(job), fitOf(job)];
  return [x - 3, top + (y - step) * fit, room + 6, (page.cell - y + step - 3) * fit];
}
// They lie beside each other, and when there are many of them each lies half over the last one.
export function clayBox(job, at, count = crewsAt(job).length) {
  const [x, y, size, step] = page.clay;
  const fit = fitOf(job);
  const between = Math.min(step, (step * (PLACES - 1)) / Math.max(1, count - 1));
  return [x + at * between, cellTop(job) + y * fit, size * fit];
}
const PLACES = 3; // that are drawn for each job

// ---------- drawing ----------
export const pictures = {};
function sealInk(ctx, crew, x, y, size) {
  ctx.save();
  ctx.shadowColor = "#3a200a90";
  ctx.shadowBlur = size * 0.09;
  ctx.shadowOffsetY = size * 0.06;
  ctx.drawImage(pictures[sealFile(crew)], x, y, size, size);
  ctx.restore();
}
// Where a seal can lie.
function ring(ctx, x, y, size, leads) {
  ctx.setLineDash(leads ? [] : [3, 5]);
  ctx.lineWidth = leads ? 2 : 1.2;
  ctx.strokeStyle = leads ? `rgb(${BLUE.join()})` : `rgb(${BLACK.join(" ")} / 0.5)`;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
}
const wash = (ctx, [x, y, wide, tall], colour) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, wide - 2, tall - 2, 7);
  ctx.fill();
};

// Scribes painted grain as a yellow heap. A dotted line shows how big it would be with everybody at home.
export function drawHeap(
  ctx,
  [middle, low],
  grain,
  most,
  scale,
  { widest = 128, tallest = 104, seed = 5 } = {},
) {
  const shape = (amount) => {
    const size = Math.sqrt(amount / scale);
    const [wide, tall] = [(widest / 2) * size, tallest * size];
    ctx.beginPath();
    ctx.moveTo(middle - wide, low);
    ctx.bezierCurveTo(
      middle - wide * 0.72,
      low - tall * 0.5,
      middle - wide * 0.4,
      low - tall,
      middle,
      low - tall,
    );
    ctx.bezierCurveTo(
      middle + wide * 0.4,
      low - tall,
      middle + wide * 0.72,
      low - tall * 0.5,
      middle + wide,
      low,
    );
    ctx.closePath();
    return [wide, tall];
  };
  if (grain < most - 0.5) {
    shape(most);
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = `rgb(${RED.join()})`;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const [wide, tall] = shape(grain);
  ctx.fillStyle = "#cf9a2e";
  ctx.fill();
  ctx.save();
  ctx.clip();
  const roll = dice(seed);
  for (let i = 0; i < wide * tall * 0.09; i++) {
    const [x, y] = [middle + (roll() - 0.5) * 2 * wide, low - roll() * tall];
    ctx.fillStyle = roll() < 0.6 ? "#8a5313" : "#f0cd70";
    ctx.beginPath();
    ctx.ellipse(x, y, 2.1, 1.1, roll() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  shape(grain);
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = `rgb(${BLACK.join()})`;
  ctx.stroke();
}
export function drawCityHeap(ctx, city, grain) {
  const [x, widest, tallest, stands] = page.heap;
  const top = rowTop(city);
  const most = atMost(city);
  drawHeap(ctx, [x, top + stands], grain, most, bestLand(), { widest, tallest, seed: city + 51 });
  const [right, down, size, small] = page.grain;
  const less = most - Math.round(grain);
  words(ctx, `${Math.round(grain)} ${COIL}`, right, top + down, size, BLACK, { align: "right" });
  if (less && page.note) {
    words(ctx, `${less} lost`, right, top + down + small * 1.1, small, RED, { align: "right" });
  }
}

// The season these orders are for.
function drawDate(ctx) {
  const { signs, words: at, middle } = page.date;
  const year = state.year - state.king.start + 1;
  const date = dateOf(year, state.season);
  inkNow(ctx, layRow(date.signs, signs, dice(year * 3 + 1)), 0.9, RED);
  const [left, down, size, room] = at;
  const align = middle ? "center" : "left";
  words(ctx, date.text, middle ? left + room / 2 : left, down, size, RED, { align, room });
}
const capital = (text) => text[0].toUpperCase() + text.slice(1);
// What stands at a group's place in the row, as ink that can be written stroke by stroke: what they are, or the sign and the word
// for where they've gone.
export function orderInk(crew, job) {
  const [x, y] = homeSpot(crew);
  const [wide, tall] = page.signs;
  return {
    signs:
      job === null
        ? null
        : layRow(
            job === "march" ? ["𓀎"] : signsOf(job),
            [x - wide / 2, y - tall / 2, wide, tall],
            dice(crew * 20 + job.length),
          ),
    text: page.word && (job === null ? capital(guildName(crew)) : JOB_WORDS[job]),
    colour: job === null ? BLACK : RED,
    at: page.word && [x, rowTop(cityOf(crew)) + page.word[0], page.word[1], page.word[2]],
  };
}
export function drawOrder(ctx, crew, job) {
  const { signs, text, colour, at } = orderInk(crew, job);
  if (signs) {
    inkNow(ctx, signs, 1, BLACK);
  }
  if (text) {
    words(ctx, text, at[0], at[1], at[2], colour, { align: "center", room: at[3] });
  }
}

// `writing` is the group whose order is being written on a patch of its own, and `growing` the city whose heap is.
export function drawCities(ctx, { held = null, writing = null, growing = null } = {}) {
  const [wide, tall] = page.cities;
  const rule = ruler(ctx, dice(9));
  words(ctx, "The cities", ...page.title, BLACK);
  drawDate(ctx);
  if (page.note) {
    words(ctx, "Grain", page.grain[0], page.note[1], page.note[2], BLACK, { align: "right" });
  }
  CITY_ROWS.forEach((city) => {
    const name = CITIES[city].n;
    const top = rowTop(city);
    rule(8, top, wide - 8, top, 1, BLACK);
    const [x, y, size, room] = page.name;
    words(ctx, name, x, top + y, size, isLost(city) ? RED : BLACK, { room });
    if (isLost(city)) {
      const lost = SHEET[state.cities[city].dead ? "dead" : "held"];
      words(ctx, lost, page.word ? page.seals[0] - 20 : x, top + y + (page.word ? 0 : 20), size * 0.8, RED);
    } else if (city !== growing) {
      drawCityHeap(ctx, city, harvestOf(city, held));
    }
  });
  groups().forEach((crew) => {
    if (crew === held) {
      wash(ctx, orderBox(crew), "#d9a22e77");
    }
    ring(ctx, ...homeSpot(crew), page.seals[3] * 28.5);
    if (crew !== writing) {
      drawOrder(ctx, crew, jobOf(crew));
    }
  });
  const end = page.first + CITY_ROWS.length * page.row;
  rule(8, end, wide - 8, end, 1.5, BLACK);
  const [size, step] = page.foot;
  const lost = fullHarvest() - harvestNow();
  const room = wide - 2 * page.title[0];
  const middle = { align: "center", room };
  const harvest =
    state.season === 0
      ? SHEET.underWater
      : `Harvest ${harvestNow()} ${COIL}${lost > 0 ? `, ${lost} lost` : ""}`;
  words(ctx, harvest, wide / 2, Math.min(end + step, tall - 26), size, BLACK, middle);
  const left = leftNow();
  const eats = `Orders eat ${eatenNow()}, ${left < 0 ? `${-left} ${COIL} short` : `${left} ${COIL} left`}`;
  words(ctx, eats, wide / 2, Math.min(end + step * 2, tall - 8), size, RED, middle);
}

// The vizier wrote the plan, so until you change that job yourself, it says what the vizier wrote.
function asWritten(job) {
  const lines = comesTo(job);
  const claim = claimOf(job);
  return claim ? [lines[0], claim] : lines;
}
// The red ink of a job: what it eats and brings, or what it would with the people whose seal you hold. Long lines go on below, as
// far as there is room.
export function redInk(job, held = null) {
  const crews = crewsAt(job);
  const fit = fitOf(job);
  const [x, y, full, between, room] = page.red;
  const [size, step] = [full * Math.max(fit, 0.86), between * Math.max(fit, 0.82)];
  let lines;
  if (held !== null && !crews.includes(held)) {
    const whyNot = cannotGo(held, job);
    lines = whyNot
      ? [whyNot]
      : [
          // Papyrus also says what it buys, and there's no room for more.
          ...(job === "scrolls" ? [] : [`With ${page === WIDE ? groupName(held) : nameOf(held)}:`]),
          ...comesTo(job, held),
        ];
  } else if (crews.length) {
    lines = asWritten(job);
    if (isGuildWork(job)) {
      lines.unshift(`Led by ${page === WIDE ? groupName(crews[0]) : nameOf(crews[0])}`);
    }
  } else {
    lines = nothingToDo(job)
      ? [nothingToDo(job)]
      : [
          ...(isGuildWork(job) ? [`Led by ${leaders(job)}`] : []),
          `${SHEET.oneEats} ${oneEats(job)} ${COIL}`,
          ...wouldBring(job),
        ];
  }
  const most = Math.max(2, Math.floor(((page.cell - y - 4) * fit) / step) + 1);
  // Half a sentence could say something else, so what doesn't fit is left out whole.
  const fits = [];
  for (const text of lines) {
    const wrapped = wrap(text, size, room);
    if (fits.length && fits.length + wrapped.length > most) {
      break;
    }
    fits.push(...wrapped.slice(0, most));
  }
  return fits.map((text, line) => ({ text, at: [x, cellTop(job) + y * fit + line * step, size, room] }));
}
export function drawWork(ctx, part, { held = null, writing = null } = {}) {
  const [wide] = page.work;
  const rule = ruler(ctx, dice(part + 21));
  words(ctx, PARTS[part], ...page.title, BLACK);
  drawDate(ctx);
  for (const job of jobsOn(part)) {
    const top = cellTop(job);
    const fit = fitOf(job);
    const crews = crewsAt(job);
    const colour = isGuildWork(job) ? BLUE : BLACK;
    rule(8, top, wide - 8, top, 1, BLACK);
    if (held !== null && !crews.includes(held) && !cannotGo(held, job) && isBest(held, job)) {
      wash(ctx, [3, top + 2, wide - 6, cellOf(part) - 4], "#d9a22e55");
    }
    const [x, y, across, tall] = page.jobSigns;
    const signs = layRow(signsOf(job), [x, top + y * fit, across, tall * fit], dice(job.length + 7));
    inkNow(ctx, signs, (tall * fit) / 22, colour);
    const [nameX, nameY, size, room] = page.jobName;
    words(ctx, jobName(job), nameX, top + nameY * fit, size * Math.max(fit, 0.86), colour, { room });
    for (let at = 0; at < PLACES; at++) {
      const [left, above, big] = clayBox(job, at, PLACES);
      ring(ctx, left + big / 2, above + big / 2, big * 0.42, at === 0 && isGuildWork(job)); // the first is for the experts
    }
    if (job !== writing) {
      redInk(job, held).forEach(({ text, at }) =>
        words(ctx, text, at[0], at[1], at[2], RED, { room: at[3] }),
      );
    }
  }
}
// What is on the outside of a rolled-up scroll: its name, and the seals of the people whose orders are in it.
export const LABEL = 54;
export const CREST = 42; // the strip with seals on the roll at the top
// The seals of whoever is on this scroll, on the roll at its top edge, so that you see them while it lies half under another one.
export function drawCrest(ctx, part) {
  const [wide] = page.work;
  const crews = jobsOn(part).flatMap(crewsAt);
  const big = Math.min(CREST, (wide * 0.9) / Math.max(1, crews.length));
  crews.forEach((crew, at) =>
    sealInk(ctx, crew, wide * 0.96 - (crews.length - at) * big, (CREST - big) / 2, big * 0.96),
  );
}
export function drawLabel(ctx, part) {
  const [wide] = page.work;
  const size = Math.min(30, wide * 0.1);
  words(ctx, PARTS[part], wide * 0.07, LABEL / 2 + size * 0.3, size, BLACK);
  const crews = jobsOn(part).flatMap(crewsAt);
  const big = Math.min(36, (wide * 0.56) / Math.max(4, crews.length));
  crews.forEach((crew, at) =>
    sealInk(ctx, crew, wide * 0.95 - (crews.length - at) * big, (LABEL - big) / 2, big * 0.94),
  );
}
