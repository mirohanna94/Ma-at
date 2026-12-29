// What is written on the five scrolls. The cities scroll has a line for each group of people: the city, what they're doing, and the
// city's heap of grain. The other four are War, Building, The land and The desert, each with its jobs and who is on them.
/* global CREW_CITIES */
import {
  BLACK,
  BLUE,
  CITIES,
  COIL,
  dice,
  GUILDS,
  inkNow,
  JOBS,
  layRow,
  PARTS,
  RED,
  ruler,
  words,
  WORK,
} from "./ink.js";
import {
  BEST_LAND,
  cannotGo,
  cityOf,
  comesTo,
  crewsAt,
  crewsFrom,
  eatenNow,
  FARMING,
  fullHarvest,
  groupName,
  guildName,
  harvestChange,
  harvestNow,
  harvestOf,
  isBest,
  isOpen,
  landOf,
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
const FARM_SIGNS = ["𓍁", "𓇏"];

// A phone is narrow, so its sheets are too, and the two that you work on still fit beside each other.
const WIDE = {
  cities: [520, 720],
  work: [430, 720],
  first: 54,
  line: 60,
  title: [14, 40, 36],
  note: [176, 40, 17],
  seal: [170, 30, 0.8],
  name: [14, 0, 25, 126], // the city, in the middle of its lines, and under it how many of its groups are at home
  home: [14, 20, 16],
  group: [200, 23, 20, 170],
  signs: [200, 31, 50, 20],
  job: [256, 48, 16.5, 128],
  order: [194, 28, 194, 30], // the patch for a new order
  heap: [424, 52, 42],
  grain: [512, 28, 24, 17],
  heapBox: [392, 126],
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
  first: 40,
  line: 52,
  title: [9, 28, 25],
  seal: [18, 25, 0.5],
  note: null,
  name: null,
  home: null,
  group: [37, 22, 18.5, 104],
  signs: null,
  job: [37, 41, 14.5, 102],
  order: [34, 25, 110, 23],
  heap: [156, 27, 27],
  grain: [211, 22, 17.5, 13],
  heapBox: [142, 73],
  foot: [16, 18],
  cell: 114,
  jobName: [10, 21, 20, 206],
  jobSigns: [10, 28, 92, 38],
  clay: [8, 73, 32, 35],
  red: [116, 42, 16, 18, 104],
};
export let page = WIDE;
export const setPage = (narrow) => (page = narrow ? NARROW : WIDE);
export const sizeOf = (index) => (index === CITIES_SCROLL ? page.cities : page.work);

// ---------- where things are ----------
const lineTop = (crew) => page.first + crew * page.line;
// Where a group's seal lies while its people are at home, and where it lies at a job.
export const homeSpot = (crew) => [page.seal[0], lineTop(crew) + page.seal[1]];
export function jobSpot(job, at) {
  const [x, y, size] = clayBox(job, at);
  return [x + size / 2, y + size / 2];
}
export const orderBox = ([x, y, wide, tall], crew) => [x, lineTop(crew) + y, wide, tall];
export const heapBox = (city) => [
  page.heapBox[0],
  lineTop(crewsFrom(city)[0]) + 2,
  page.heapBox[1],
  page.line * crewsFrom(city).length - 4,
];
export function crewAt(y) {
  const crew = Math.floor((y - page.first) / page.line);
  return crew >= 0 && crew < CREW_CITIES.length ? crew : null;
}
export const onGrain = (x) => x > page.heapBox[0];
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
export function drawCityHeap(ctx, city, grain, risk = 0) {
  const crews = crewsFrom(city);
  const middle = lineTop(crews[0]) + (page.line * crews.length) / 2;
  const [x, widest, tallest] = page.heap;
  const most = landOf(city);
  drawHeap(ctx, [x, middle + tallest / 2], grain, most, BEST_LAND, { widest, tallest, seed: city + 51 });
  const [right, , size, small] = page.grain;
  const less = most - Math.round(grain);
  const red = risk ? `${risk} less` : less > 0 ? `${less} lost` : "";
  words(ctx, `${Math.round(grain)} ${COIL}`, right, middle + (red ? 0 : size * 0.3), size, BLACK, {
    align: "right",
  });
  words(ctx, red, right, middle + small * 1.1, small, RED, { align: "right" });
}

const capital = (text) => text[0].toUpperCase() + text.slice(1);
// What a group is doing, as ink that can be written stroke by stroke.
export function orderInk(crew, job) {
  const signs =
    page.signs &&
    layRow(
      job === null ? FARM_SIGNS : SIGNS_OF[job],
      orderBox(page.signs, crew),
      dice(crew * 20 + (job ?? 19)),
    );
  const [x, y, size, room] = page.job;
  return {
    signs,
    text: job !== null ? JOBS[job] : page === WIDE ? FARMING : `${capital(guildName(crew))}, at home`,
    at: [x, lineTop(crew) + y, size, room],
  };
}
export function drawOrder(ctx, crew, job) {
  const { signs, text, at } = orderInk(crew, job);
  if (signs) {
    inkNow(ctx, signs, 1.25, BLACK);
  }
  words(ctx, text, at[0], at[1], at[2], BLACK, { room: at[3] });
}
const [riskNow, isHome] = [(crew) => -harvestChange(crew, 0), (crew) => state.jobs[crew] === null];

// `writing` is the group whose order and heap are being written on patches of their own.
export function drawCities(ctx, { held = null, writing = null } = {}) {
  const [wide, tall] = page.cities;
  const rule = ruler(ctx, dice(9));
  words(ctx, "The cities", ...page.title, BLACK);
  if (page.note) {
    words(ctx, "Each seal is 200 people", ...page.note, BLACK);
    words(ctx, "Grain", page.grain[0], page.note[1], page.note[2], BLACK, { align: "right" });
  }
  CREW_CITIES.forEach((city, crew) => {
    const top = lineTop(crew);
    const second = crew !== crewsFrom(city)[0];
    if (!second) {
      rule(8, top, wide - 8, top, 1, BLACK);
    }
    if (crew === held) {
      wash(ctx, [3, top + 1, wide - 6, page.line - 2], "#d9a22e66");
    }
    ring(ctx, ...homeSpot(crew), page.clay[2] * 0.42);
    const crews = crewsFrom(city);
    if (page.name && !second) {
      const middle = top + (page.line * crews.length) / 2;
      const [x, down, size, room] = page.name;
      words(ctx, nameOf(crew), x, middle + down, size, BLACK, { room });
      const home = crews.filter(isHome).length;
      words(
        ctx,
        `${home} of ${crews.length} at home`,
        page.home[0],
        middle + page.home[1],
        page.home[2],
        home ? BLACK : RED,
      );
    }
    const [x, y, size, room] = page.group;
    words(ctx, page.name ? capital(guildName(crew)) : nameOf(crew), x, top + y, size, BLACK, { room });
    if (crew !== writing) {
      drawOrder(ctx, crew, state.jobs[crew]);
    }
  });
  CITIES.forEach((_, city) => {
    if (writing === null || cityOf(writing) !== city) {
      drawCityHeap(
        ctx,
        city,
        harvestOf(city),
        held !== null && cityOf(held) === city && isHome(held) ? riskNow(held) : 0,
      );
    }
  });
  const end = lineTop(CREW_CITIES.length);
  rule(8, end, wide - 8, end, 1.5, BLACK);
  const [size, step] = page.foot;
  const lost = fullHarvest() - harvestNow();
  const room = wide - 2 * page.title[0];
  words(
    ctx,
    `Harvest ${harvestNow()} ${COIL}${lost ? `, ${lost} lost` : ""}`,
    wide / 2,
    Math.min(end + step, tall - 26),
    size,
    BLACK,
    { align: "center", room },
  );
  words(
    ctx,
    `Orders eat ${eatenNow()}, ${leftNow()} ${COIL} left`,
    wide / 2,
    Math.min(end + step * 2, tall - 8),
    size,
    RED,
    { align: "center", room },
  );
}

// The red ink of a job: what it eats and brings, or what it would with the people whose seal you hold.
export function redInk(job, held = null) {
  const crews = crewsAt(job);
  const [x, y, size, step, room] = page.red;
  const { guild } = WORK[job];
  let lines = crews.length ? comesTo(job, crews) : guild ? [`Led by ${GUILDS[guild]}`] : [];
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
