// The vineyard's year. Bare canes are tied up at the start of the planting, come into leaf and set their grapes.
// In the harvest the grapes darken, are picked row by row and trodden. The leaves turn and fall in the flood.
// Rows that nobody looks after stay brown.
import { workSpot } from "../../map/geography.js";
import { unevenness } from "../../map/land-spots.js";
import { craftSize } from "../../rules/land.js";
import { state } from "../../rules/state.js";
import { lerp } from "../../lib/maths.js";
import { workAt, workDone } from "../river-clock.js";
import { besideTheJars, SCRIBE, scribeIsThere } from "../scribes-boat.js";
import {
  drawAtWork,
  drawCarrier,
  drawWalking,
  landShows,
  peopleShow,
  standingHeight,
} from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, turnOf, worker } from "./job-tools.js";

const POSTS = 4;
const GAP = 0.7;
const HANDS_FOR_ALL = 3;
const TOP = 0.53;

// Where each row starts: the oldest three in the middle, and three more for each step the vineyard has grown.
function rowsOf({ x, z }) {
  const rows = [0, 1, 2].map((i) => ({ x, z: z - 0.15 + i * 0.62 }));
  for (let i = 0; i < craftSize("vines") * 3; i++) {
    const column = i % 3;
    rows.push({
      x: x + [0, 2.95, -2.95][column],
      z: z + 2.35 + Math.floor(i / 3) * 0.6 - (column ? 1.7 : 0),
    });
  }
  return rows;
}

const WILD = { leaf: 0.5, kind: "vineLeavesDead", grape: 0, fallen: 1 };

// How the tended rows look now: how full the leaves are, which leaves, how big the grapes are and which grapes.
function lookOf(now, done, picked) {
  if (now.season === 1) {
    return {
      leaf: lerp(0, 1, Math.max(0, (done - 0.18) / 0.62)),
      kind: "vineLeaves",
      grape: Math.max(0, (done - 0.7) / 0.3) * 0.65,
      grapes: "grapesGreen",
    };
  }
  if (now.season === 2) {
    return {
      leaf: 1,
      kind: picked && now.month === 4 ? "vineLeavesTired" : "vineLeaves",
      grape: picked ? 0 : 0.8 + Math.min(1, done / 0.4) * 0.65,
      grapes: done > 0.16 ? "grapes" : "grapesGreen",
    };
  }
  return { leaf: 0.9 * (1 - done), kind: "vineLeavesTired", grape: 0, fallen: Math.min(1, done * 2) };
}

function drawRow(row, number, look) {
  for (let i = 0; i < POSTS; i++) {
    const chance = unevenness(number * 5 + i, 3);
    const x = row.x - 1.05 + i * GAP;
    put("vinePost", x, row.z);
    const leaf = Math.min(1, look.leaf) * (0.85 + chance * 0.35);
    put(look.kind, x + 0.18, row.z, {
      turn: chance > 0.5 ? Math.PI : 0,
      size: leaf * 1.12,
      lift: TOP - (1 - leaf) * 0.02,
    });
    put(look.kind, x + 0.5, row.z, { turn: chance * 0.6, size: leaf * 0.85, lift: TOP });
    for (let j = 0; j < 3; j++) {
      const side = j % 2 ? -1 : 1;
      put(look.grapes ?? "grapes", x + 0.06 + j * 0.23, row.z + side * 0.2, {
        size: look.grape * (0.95 + unevenness(i + j, number) * 0.35),
        lift: TOP - 0.24,
        turn: j + number,
      });
    }
    if (look.fallen) {
      put("fallenLeaves", x + 0.2, row.z + 0.12, { turn: chance * 6, size: look.fallen * 1.2 });
    }
  }
}

// Men tread the grapes, holding on to the beam above them, and the juice is poured into jars.
function tread({ x, z }, time, share, jars, people) {
  const vatX = x + 2.45;
  const vatZ = z - 0.35;
  put("wineVat", vatX, vatZ);
  put("juice", vatX, vatZ, { lift: 0.07 + share * 0.12 });
  if (people) {
    for (let i = 0; i < 4; i++) {
      drawWalking(
        vatX - 0.36 + i * 0.24,
        vatZ + (i % 2 ? 0.1 : -0.1),
        i % 2 ? 0 : Math.PI,
        time * 0.24 + i * 0.09,
        JOB_NUMBERS + 20 + i,
        {
          y: standingHeight(vatX, vatZ) + 0.1 + share * 0.06,
        },
      );
    }
    speaksFrom("vines", vatX, vatZ - 0.1);
    worker(vatX + 0.85, vatZ - 0.75, [vatX, vatZ], "mould", 25, time);
  }
  for (let i = 0; i < jars; i++) {
    put("wineJar", vatX + 0.95 + (i % 4) * 0.2, vatZ - 0.4 + Math.floor(i / 4) * 0.2, {
      turn: i,
      size: 0.95,
    });
  }
}

const SEEN_JARS = 28;

// The palace jars that are kept beside the vineyard, more of them the more wine there is.
function keepJars({ x, z }) {
  const jars = Math.min(SEEN_JARS, Math.ceil(state.wine * 1.5));
  for (let i = 0; i < jars; i++) {
    const row = i < 14 ? 0 : 1;
    put("wineJar", x + 3.3 + (i % 7) * 0.2, z + 0.25 - Math.floor((i % 14) / 7) * 0.2, {
      lift: 0.02 + row * 0.24,
      turn: i,
      size: 0.95,
    });
  }
}

// In the flood the new wine is shut with clay, and the jars are carried to the others. If the
// scribes' guild has sent somebody down (scribes-boat.js), he writes on each of them.
function sealJars({ x, z }, now, hands, time) {
  const yardX = x - 3.3;
  const yardZ = z - 0.4;
  const made = 6 + hands * 3;
  const gone = Math.round(inMonth(now, 4) * made);
  for (let i = gone; i < made; i++) {
    put("wineJar", yardX + (i % 6) * 0.22, yardZ - Math.floor(i / 6) * 0.22, { turn: i, size: 0.95 });
  }
  if (!peopleShow(x, 4)) {
    return;
  }
  worker(yardX + 0.2, yardZ + 0.42, [yardX + 0.2, yardZ], now.month < 3 ? "mould" : "pick", 40, time);
  worker(yardX + 0.75, yardZ + 0.42, [yardX + 0.75, yardZ], "mould", 41, time);
  if (scribeIsThere()) {
    const { x: hisX, z: hisZ } = besideTheJars();
    drawAtWork(hisX, hisZ, Math.atan2(-0.6, -0.3), "write", SCRIBE.number, time * 3, {
      look: SCRIBE.look,
      eases: true,
    });
  }
  if (now.month > 2) {
    for (let i = 0; i < 2; i++) {
      drawCarrier(
        [yardX + 1.35, yardZ - 0.25 + 0.15 * i],
        [x + 3.1, z - 0.6 + 0.15 * i],
        JOB_NUMBERS + 43 + i,
        time,
        "carriedJar",
      );
    }
  }
}

export function animateVineyard(time) {
  const spot = workSpot("vines");
  if (!landShows(spot.x)) {
    return;
  }
  const now = workAt(spot.x);
  const done = workDone(now, 45);
  const rows = rowsOf(spot);
  // In the harvest only what was planted can be picked, and in the flood the leaves of the last harvest fall.
  const planted =
    now.season === 1 ? HANDS_FOR_ALL : now.season === state.season ? state.planted.vines || 0 : HANDS_FOR_ALL;
  const hands = now.season === 0 ? state.last[2]?.vines || 0 : handsIn("vines", now);
  const grown = now.season === 2 ? planted : hands;
  const tended = Math.ceil(rows.length * Math.min(1, (grown + 1) / (HANDS_FOR_ALL + 1))) * (grown ? 1 : 0);
  const pickers = now.season === 2 ? hands : 0;
  const picking = pickers ? inMonth(now, 3) : 0;
  rows.forEach((row, index) => {
    const picked = pickers > 0 && turnOf(picking, index, tended) >= 1;
    const look = index < tended ? lookOf(now, done, picked) : WILD;
    if (now.season === 2 && index < tended && !hands && done > 0.5) {
      look.kind = "vineLeavesDead"; // grown, and left to rot
      look.fallen = 1;
    }
    drawRow(row, index, look);
  });
  if (now.season === 0 && hands) {
    sealJars(spot, now, hands, time);
  }
  keepJars(spot);
  const jars = pickers ? Math.round(inMonth(now, 4) * (4 + hands * 6)) : 0;
  const treading = pickers > 0 && now.month >= 3;
  if (treading || craftSize("vines") > 2) {
    tread(spot, time, treading ? 0.3 + inMonth(now, 4) * 0.7 : 0, jars, treading && now.month === 4);
  }
  if (!hands || !tended || !now.season || !peopleShow(spot.x, 4)) {
    return;
  }
  const at = Math.min(
    tended - 1,
    Math.floor((now.month === 3 && pickers ? picking : (time / 60) % 1) * tended),
  );
  const job = now.season === 1 && now.month === 1 ? "hoe" : "pick";
  for (let i = 0; i < 2 + hands * 2; i++) {
    const row = rows[(at + Math.floor(i / 2)) % tended];
    const x = row.x - 0.9 + (i % 2) * 1.3 + unevenness(i, 2) * 0.4;
    worker(x, row.z + 0.27, [x, row.z], job, i, time);
    if (!i && !(treading && now.month === 4)) {
      speaksFrom("vines", x, row.z + 0.27);
    }
  }
  const load = now.season === 1 ? "waterYoke" : now.month === 3 ? "fruitBasket" : undefined;
  for (let i = 0; i < hands + 1 && load; i++) {
    const row = rows[(at + i) % tended];
    const from = now.season === 1 ? [spot.x - 1.8, spot.z - 1.5] : [row.x + 0.2 * i, row.z + 0.32];
    const to = now.season === 1 ? [row.x - 0.6 + i * 0.4, row.z + 0.32] : [spot.x + 2.3, spot.z + 0.15];
    drawCarrier(from, to, JOB_NUMBERS + 30 + i, time, load);
  }
}
