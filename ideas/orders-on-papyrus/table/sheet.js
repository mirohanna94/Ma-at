// What is written on the five scrolls. The cities scroll has a row for each city: its name, a seal for each group of its people
// who are at home, and the grain that they grow. The other four are War, Building, The land and The desert, each with its jobs and who is on them.
/* global CREW_CITIES */
import {
  BLACK,
  BLUE,
  CITIES,
  COIL,
  dateOf,
  dice,
  GUILDS,
  inkNow,
  JOB_WORDS,
  JOBS,
  layRow,
  PARTS,
  RED,
  ruler,
  words,
  WORK,
} from "./ink.js";
import {
  atMost,
  BEST_LAND,
  cannotGo,
  cityOf,
  comesTo,
  crewsAt,
  crewsFrom,
  eatenNow,
  fullHarvest,
  groupName,
  guildName,
  harvestNow,
  harvestOf,
  isBest,
  isOpen,
  leftNow,
  nameOf,
  ROOM_FOR,
  sealFile,
  state,
} from "./season.js";

export const UNIT = 360; // so many of a sheet's own numbers make one step on the table
export const CITIES_SCROLL = PARTS.length;
const SIGNS_OF = WORK.map(({ signs }) => signs);
export const PART_OF = WORK.map(({ part }) => part);
// The guilds' work comes after what anybody can do.
const jobsOn = (part) => PART_OF.flatMap((its, job) => (its === part && isOpen(job) ? [job] : []));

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
const rowTop = (city) => page.first + city * page.row;
// Where a group's seal lies while its people are at home, and where it lies at a job.
export function homeSpot(crew) {
  const [x, y, step] = page.seals;
  return [x + crewsFrom(cityOf(crew)).indexOf(crew) * step, rowTop(cityOf(crew)) + y];
}
export function jobSpot(job, at) {
  const [x, y, size] = clayBox(job, at);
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
  const city = Math.floor((y - page.first) / page.row);
  if (city < 0 || city >= CITIES.length) {
    return null;
  }
  const [first, , step] = page.seals;
  return { city, crew: crewsFrom(city)[Math.round((x - first) / step)] ?? null };
}
const cellTop = (job) => page.title[1] + 14 + jobsOn(PART_OF[job]).indexOf(job) * page.cell;
export const jobAt = (part, y) =>
  jobsOn(part).find((job) => y >= cellTop(job) && y < cellTop(job) + page.cell) ?? null;
export const redBox = (job) => [
  page.red[0] - 3,
  cellTop(job) + page.red[1] - page.red[3],
  page.red[4] + 6,
  page.red[3] * 4.4,
];
export function clayBox(job, at) {
  const [x, y, size, step] = page.clay;
  return [x + at * step, cellTop(job) + y, size];
}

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
  drawHeap(ctx, [x, top + stands], grain, most, BEST_LAND, { widest, tallest, seed: city + 51 });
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
  const date = dateOf(state.year, state.season);
  inkNow(ctx, layRow(date.signs, signs, dice(state.year * 3 + 1)), 0.9, RED);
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
        : layRow(SIGNS_OF[job], [x - wide / 2, y - tall / 2, wide, tall], dice(crew * 20 + job)),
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
  CITIES.forEach(([name], city) => {
    const top = rowTop(city);
    rule(8, top, wide - 8, top, 1, BLACK);
    const [x, y, size, room] = page.name;
    words(ctx, name, x, top + y, size, BLACK, { room });
    if (city !== growing) {
      drawCityHeap(ctx, city, harvestOf(city, held));
    }
  });
  CREW_CITIES.forEach((_, crew) => {
    if (crew === held) {
      wash(ctx, orderBox(crew), "#d9a22e77");
    }
    ring(ctx, ...homeSpot(crew), page.seals[3] * 28.5);
    if (crew !== writing) {
      drawOrder(ctx, crew, state.jobs[crew]);
    }
  });
  const end = rowTop(CITIES.length);
  rule(8, end, wide - 8, end, 1.5, BLACK);
  const [size, step] = page.foot;
  const lost = fullHarvest() - harvestNow();
  const room = wide - 2 * page.title[0];
  const middle = { align: "center", room };
  const harvest = `Harvest ${harvestNow()} ${COIL}${lost ? `, ${lost} lost` : ""}`;
  words(ctx, harvest, wide / 2, Math.min(end + step, tall - 26), size, BLACK, middle);
  const eats = `Orders eat ${eatenNow()}, ${leftNow()} ${COIL} left`;
  words(ctx, eats, wide / 2, Math.min(end + step * 2, tall - 8), size, RED, middle);
}

// The vizier wrote the plan, so until you change that job yourself, it says what the vizier wrote.
function asWritten(job, crews) {
  const lines = comesTo(job, crews);
  return state.claims[job] ? [lines[0], state.claims[job], ...lines.slice(2)] : lines;
}
// The red ink of a job: what it eats and brings, or what it would with the people whose seal you hold.
export function redInk(job, held = null) {
  const crews = crewsAt(job);
  const [x, y, size, step, room] = page.red;
  const { guild } = WORK[job];
  let lines = crews.length ? asWritten(job, crews) : guild ? [`Led by ${GUILDS[guild]}`] : [];
  if (guild && crews.length) {
    lines.unshift(`Led by ${page === WIDE ? groupName(crews[0]) : nameOf(crews[0])}`);
  }
  if (held !== null && !crews.includes(held)) {
    lines = cannotGo(held, job)
      ? [cannotGo(held, job)]
      : [`With ${page === WIDE ? groupName(held) : nameOf(held)}:`, ...comesTo(job, [...crews, held])];
  }
  return lines.map((text, line) => ({ text, at: [x, cellTop(job) + y + line * step, size, room] }));
}
export function drawWork(ctx, part, { held = null, writing = null } = {}) {
  const [wide] = page.work;
  const rule = ruler(ctx, dice(part + 21));
  words(ctx, PARTS[part][0], ...page.title, BLACK);
  drawDate(ctx);
  for (const job of jobsOn(part)) {
    const top = cellTop(job);
    const crews = crewsAt(job);
    rule(8, top, wide - 8, top, 1, BLACK);
    if (held !== null && !crews.includes(held) && !cannotGo(held, job) && isBest(held, job)) {
      wash(ctx, [3, top + 2, wide - 6, page.cell - 4], "#d9a22e55");
    }
    const [x, y, across, tall] = page.jobSigns;
    inkNow(
      ctx,
      layRow(SIGNS_OF[job], [x, top + y, across, tall], dice(job + 7)),
      tall / 22,
      WORK[job].guild ? BLUE : BLACK,
    );
    const [nameX, nameY, size, room] = page.jobName;
    words(ctx, JOBS[job], nameX, top + nameY, size, WORK[job].guild ? BLUE : BLACK, { room });
    for (let at = 0; at < ROOM_FOR; at++) {
      const [left, above, big] = clayBox(job, at);
      if (at === 0 || !WORK[job].alone) {
        ring(ctx, left + big / 2, above + big / 2, big * 0.42, at === 0 && WORK[job].guild); // the first is for the experts
      }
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
export function drawLabel(ctx, part) {
  const [wide] = page.work;
  const size = Math.min(30, wide * 0.1);
  words(ctx, PARTS[part][0], wide * 0.07, LABEL / 2 + size * 0.3, size, BLACK);
  const crews = jobsOn(part).flatMap(crewsAt);
  const big = Math.min(36, (wide * 0.56) / Math.max(4, crews.length));
  crews.forEach((crew, at) =>
    sealInk(ctx, crew, wide * 0.95 - (crews.length - at) * big, (LABEL - big) / 2, big * 0.94),
  );
}
