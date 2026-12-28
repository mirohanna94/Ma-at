// Four standing stones in the court, which can be looked at one, two or four at a time.
import { drawFace, COURT_LOOKS } from "../../src/art/faces.js";
import { addCarving } from "../../src/art/carved-face.js";
import { carveText } from "../../src/ui/carving.js";
import { CITIES } from "../../src/text/cities.js";
import { EMBLEMS } from "../../src/text/city-crews.js";

const $ = (id) => document.getElementById(id);
const STONES = [
  {
    t: "War",
    jobs: [
      ["train", "Train soldiers", "𓀎"],
      ["border", "Guard the border", "𓀙"],
      ["raid", "Raid Kush", "𓀜"],
    ],
  },
  {
    t: "Building",
    jobs: [
      ["temple", "Build a temple", "𓀨"],
      ["stone", "Bring stone", "𓀨"],
      ["old", "Strip the old temple", "𓀨"],
    ],
  },
  {
    t: "The land",
    jobs: [
      ["canals", "Mend the canals", "𓀨"],
      ["vines", "Tend the vineyards", "𓀨"],
    ],
  },
  {
    t: "The desert",
    jobs: [
      ["gold", "Dig for gold", "𓀨"],
      ["copper", "Dig for copper", "𓀨"],
    ],
  },
];
const LOOKS = { ...COURT_LOOKS, trader: { hat: "short", skin: "#a8683c", robe: "#c9803a" } };
const WHO = {
  general: "Your commander",
  priest: "The high priest",
  vizier: "Your vizier",
  trader: "The caravan master",
  queen: "Your wife",
};
// Who stands behind which stone, and what they say with nobody on it, with one crew, and with two or more.
const SEASONS = [
  {
    name: "Everybody wants something",
    want: [
      [
        [
          "general",
          "You’ve given me nobody, Pharaoh, and Kush will hear about it.",
          "I can hold the border with these men, but I can’t do more than that.",
          "With this many men, nobody in Kush will trouble your son.",
        ],
      ],
      [
        [
          "priest",
          "The god is still waiting for his roof, Pharaoh.",
          "It’s a beginning, and I’ll tell the god that more are coming.",
          "The god will have his roof, and he’ll know who sent the men.",
        ],
      ],
      [
        [
          "vizier",
          "The canals are full of mud, and the flood won’t wait for us.",
          "They can clear the big canal, but not the small ones.",
          "Now the water will reach every field that it should.",
        ],
      ],
      [
        [
          "trader",
          "I promised three captains gold, and nobody is digging for it.",
          "One crew will find something, if the wells hold out.",
          "I’ll bring you back more than you sent out, Pharaoh.",
        ],
      ],
    ],
  },
  {
    name: "Two of them want the same stone",
    want: [
      [],
      [
        [
          "priest",
          "The god is still waiting for his roof, Pharaoh.",
          "It’s a beginning, and I’ll tell the god that more are coming.",
          "The god will have his roof, and he’ll know who sent the men.",
        ],
        [
          "vizier",
          "The old temple is full of good stone, and nobody prays there.",
          "One crew is slow work, but the stone costs us nothing.",
          "We’ll have our stone, whatever the priest says about it.",
        ],
      ],
      [],
      [
        [
          "trader",
          "I promised three captains gold, and nobody is digging for it.",
          "One crew will find something, if the wells hold out.",
          "I’ll bring you back more than you sent out, Pharaoh.",
        ],
      ],
    ],
  },
  {
    name: "Only the commander wants men",
    want: [
      [
        [
          "general",
          "There were fires across the border again last night, Pharaoh.",
          "They’ll see one crew coming, and they’ll wait until it goes home.",
          "Let them light their fires now. We’ll be there to see who does it.",
        ],
      ],
      [],
      [],
      [],
    ],
  },
];
const ORDER = ["bub", "sai", "mem", "her", "hrm", "abd", "wst", "edf", "ele"];
const city = (id) => CITIES.find((one) => one.id === id);

const at = { edf: "train", wst: "border", mem: "temple" };
let season = 0;
let zoom = 4;
let focus = 0;
let picked = null;
let given = false;

const crewsOn = (stone) => ORDER.filter((id) => STONES[stone].jobs.some(([job]) => job === at[id]));
const banner = (id) =>
  `<button type="button" class="banner${picked === id ? " held" : ""}" data-crew="${id}" style="--god:${city(id).flag}"><i class="cloth"></i><span class="emblem">${EMBLEMS[id]}</span>${city(id).n}</button>`;

function stoneHtml(stone, index) {
  return `<h2><span>${stone.t}</span></h2>${stone.jobs
    .map(([job, name, man]) => {
      const crews = ORDER.filter((id) => at[id] === job);
      const men = Math.max(
        1,
        Math.floor((innerWidth < 760 ? 3 : zoom === 1 ? 7 : 5) / Math.max(1, crews.length)) -
          (crews.length > 1 ? 1 : 0),
      );
      return `<div class="job${crews.length ? "" : " none"}" data-job="${job}"><h4>${name}</h4><div class="row">${crews
        .map(
          (id) =>
            banner(id) + (crews.length < 3 ? `<span class="men">${`<b>${man}</b>`.repeat(men)}</span>` : ""),
        )
        .join("")}</div></div>`;
    })
    .join("")}`;
}

function peopleHtml(index) {
  const people = SEASONS[season].want[index];
  const crews = Math.min(2, crewsOn(index).length);
  return people
    .map(([who, ...lines], place) => {
      const side = people.length === 1 ? "one" : place ? "right" : "left";
      const mood = ["hurt", "calm", "pleased"][crews];
      return `<div class="person ${side}"><button type="button" class="head" data-who="${who}" data-line="${lines[crews]}" aria-label="${WHO[who]}">${drawFace(LOOKS[who], mood, { carved: false })}</button><p><b>${WHO[who]}</b>${lines[crews]}</p></div>`;
    })
    .join("");
}

const firstShown = () => (zoom === 4 ? 0 : zoom === 2 ? Math.min(focus, 2) : focus);

function place() {
  const W = innerWidth;
  const S = $("room").clientHeight;
  const phone = W < 760;
  const rects = [];
  const heads = phone ? (zoom === 4 ? 58 : zoom === 2 ? 126 : 158) : zoom === 4 ? 150 : 168;
  if (zoom === 4 && phone) {
    const w = (W - 36) / 2;
    const h = (S - 44) / 2;
    for (let i = 0; i < 4; i++)
      rects.push([12 + (i % 2) * (w + 12), 44 + (i > 1 ? h : 0) + heads, w, h - heads - 6]);
  } else if (zoom === 4) {
    const side = W > 1000 ? 210 : 16;
    const w = (W - side * 2 - 3 * 20) / 4;
    for (let i = 0; i < 4; i++) rects.push([side + i * (w + 20), heads, w, S - heads]);
  } else {
    const peek = phone ? 18 : 52;
    const gap = phone ? 10 : 34;
    const n = zoom;
    const w = Math.min(n === 2 ? 480 : 660, (W - 2 * peek - (n + 1) * gap) / n);
    const from = firstShown();
    const start = (W - n * w - (n - 1) * gap) / 2;
    for (let i = 0; i < 4; i++) {
      let left = start + (i - from) * (w + gap);
      if (i < from) left = peek - w - (from - 1 - i) * (w + gap);
      if (i >= from + n) left = W - peek + (i - from - n) * (w + gap);
      rects.push([left, heads, w, S - heads]);
    }
  }
  document.body.dataset.zoom = zoom;
  document.querySelectorAll(".stele").forEach((stele, i) => {
    const [x, y, w, h] = rects[i];
    stele.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const shown = i >= firstShown() && i < firstShown() + zoom;
    stele.classList.toggle("peek", !shown);
  });
}

function carveAll() {
  const red = { rgb: [150, 40, 20], keep: 1.2, fat: 0.02, lit: 1, mid: true };
  document
    .querySelectorAll(".stele h2 span")
    .forEach((word) => carveText(word, { rgb: [150, 40, 20], keep: 0.9, fat: 0.01 }));
  if (given) {
    document.querySelectorAll(".stele .emblem").forEach((sign) => carveText(sign, red));
    document
      .querySelectorAll(".stele .men b")
      .forEach((man) => carveText(man, { rgb: [120, 62, 28], keep: 0.9, fat: 0.02, lit: 1 }));
  }
}

function say(words) {
  $("words").innerHTML = words;
}

function show() {
  document.body.classList.toggle("given", given);
  document.body.classList.toggle("holding", !!picked);
  document.querySelectorAll(".stele").forEach((stele, i) => {
    stele.querySelector(".in").innerHTML = stoneHtml(STONES[i], i);
    stele.querySelector(".people").innerHTML = peopleHtml(i);
  });
  $("stand").innerHTML = ORDER.map((id) =>
    at[id] ? `<div class="plot left">${city(id).n}</div>` : `<div class="plot">${banner(id)}</div>`,
  ).join("");
  $("closer").disabled = zoom === 1;
  $("back").disabled = zoom === 4;
  $("sobeit").textContent = given ? "Change your orders" : "So be it";
  $("next").textContent = "Try another season";
  place();
  carveAll();
}

const HINT =
  "<b>At home.</b> They farm and work at their own trades. Move a banner onto a stone to give that city’s crew a job.";
function goTo(level, stone = focus) {
  zoom = level;
  focus = Math.max(0, Math.min(3, stone));
  show();
}
const closer = (stone) => zoom > 1 && goTo(zoom / 2, stone);
const back = () => zoom < 4 && goTo(zoom * 2);

function send(id, job) {
  if (job) at[id] = job;
  else delete at[id];
  picked = null;
  say(job ? `<b>${city(id).n}</b> has a new job.` : `<b>${city(id).n}</b> stays at home.`);
  show();
}

let justDragged = false;
document.addEventListener("click", (event) => {
  if (justDragged) return;
  const target = event.target;
  const button = target.closest(".banner");
  if (button && !picked && !given && !button.closest(".peek")) {
    picked = button.dataset.crew;
    say(
      `You’re holding the banner of <b>${city(picked).n}</b>. Touch a job on a stone, or the field to keep them at home.`,
    );
    show();
    return;
  }
  const head = target.closest(".head");
  if (head) {
    say(`<b>${WHO[head.dataset.who]}:</b> “${head.dataset.line}”`);
    return;
  }
  const stele = target.closest(".stele");
  const job = target.closest("[data-job]");
  if (stele && stele.classList.contains("peek")) return goTo(zoom, +stele.dataset.i);
  if (picked && job) return send(picked, job.dataset.job);
  if (picked && target.closest("#field")) return send(picked, null);
  if (picked) {
    picked = null;
    say(HINT);
    return show();
  }
  if (stele) return closer(+stele.dataset.i);
  if (target.closest("#room") && !target.closest("button")) back();
});
$("closer").onclick = (event) => (event.stopPropagation(), closer(focus));
$("back").onclick = (event) => (event.stopPropagation(), back());
$("sobeit").onclick = () => {
  given = !given;
  picked = null;
  say(given ? "<b>So be it.</b> Your orders are carved into the stones." : HINT);
  show();
};
$("next").onclick = () => {
  season = (season + 1) % SEASONS.length;
  given = false;
  picked = null;
  say(`<b>Another season.</b> ${SEASONS[season].name}.`);
  show();
};

// Dragging a banner.
document.addEventListener("pointerdown", (event) => {
  const button = event.target.closest(".banner");
  if (!button || given || event.button || button.closest(".peek")) return;
  const id = button.dataset.crew;
  const box = button.getBoundingClientRect();
  let flying = null;
  let over = null;
  const move = (now) => {
    if (now.pointerId !== event.pointerId) return;
    const dx = now.clientX - event.clientX;
    const dy = now.clientY - event.clientY;
    if (!flying) {
      if (Math.hypot(dx, dy) < 7) return;
      flying = button.cloneNode(true);
      flying.classList.add("flying");
      flying.style.width = box.width + "px";
      document.body.append(flying);
      button.classList.add("lifted");
    }
    flying.style.left = box.left + dx + "px";
    flying.style.top = box.top + dy + "px";
    over?.classList.remove("over");
    over = document
      .elementFromPoint(now.clientX, now.clientY)
      ?.closest(".stele:not(.peek) [data-job], #field");
    over?.classList.add("over");
  };
  const end = (now) => {
    if (now.pointerId !== event.pointerId) return;
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", end);
    removeEventListener("pointercancel", end);
    if (!flying) return;
    flying.remove();
    justDragged = true;
    setTimeout(() => (justDragged = false), 30);
    if (over && now.type === "pointerup") send(id, over.dataset.job || null);
    else show();
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
});

// The wheel, a pinch and the keys.
let wheelRests = 0;
$("room").addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    if (event.timeStamp < wheelRests || Math.abs(event.deltaY) < 4) return;
    wheelRests = event.timeStamp + 550;
    const stele = event.target.closest(".stele");
    event.deltaY < 0 ? closer(stele ? +stele.dataset.i : focus) : back();
  },
  { passive: false },
);
let pinch = 0;
let swipe = null;
const apart = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
$("room").addEventListener(
  "touchstart",
  (event) => {
    pinch = event.touches.length === 2 ? apart(event.touches) : 0;
    swipe = event.touches.length === 1 && !event.target.closest(".banner") ? event.touches[0] : null;
  },
  { passive: true },
);
$("room").addEventListener(
  "touchmove",
  (event) => {
    if (!pinch || event.touches.length !== 2) return;
    const change = apart(event.touches) / pinch;
    if (change > 1.25 || change < 0.8) {
      pinch = 0;
      const stele = event.target.closest(".stele");
      change > 1 ? closer(stele ? +stele.dataset.i : focus) : back();
    }
  },
  { passive: true },
);
$("room").addEventListener("touchend", (event) => {
  if (!swipe || zoom === 4) return;
  const dx = event.changedTouches[0].clientX - swipe.clientX;
  if (Math.abs(dx) > 50) {
    justDragged = true;
    setTimeout(() => (justDragged = false), 400);
    goTo(zoom, firstShown() + (dx < 0 ? 1 : -1));
  }
});
addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" && zoom < 4) goTo(zoom, firstShown() + 1);
  if (event.key === "ArrowLeft" && zoom < 4) goTo(zoom, firstShown() - 1);
  if (event.key === "+" || event.key === "=") closer(focus);
  if (event.key === "-" || event.key === "Escape") back();
});
let resting;
addEventListener("resize", () => {
  clearTimeout(resting);
  resting = setTimeout(show, 120);
});

$("steles").innerHTML = STONES.map(
  (_, i) =>
    `<div class="stele" data-i="${i}"><div class="people"></div><div class="slab"><div class="in"></div></div></div>`,
).join("");
addCarving();
Promise.all([
  document.fonts.load("50px Glyph", EMBLEMS.mem),
  document.fonts.load("50px Men", "𓀎"),
  document.fonts.load("bold 30px Caudex"),
  document.fonts.load("16px Caudex"),
]).then(() => {
  say(HINT);
  show();
  document.body.dataset.ready = 1;
});
