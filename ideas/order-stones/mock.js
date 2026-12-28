import { drawFace, COURT_LOOKS } from "../../src/art/faces.js";
import { addCarving } from "../../src/art/carved-face.js";
import { carveText } from "../../src/ui/carving.js";
import { CITIES } from "../../src/text/cities.js";
import { EMBLEMS } from "../../src/text/city-crews.js";
const view = location.hash.slice(1) || "stones";
document.body.className = view + (view == "phone" || view == "court" ? " stones" : "");
const c = (id) => CITIES.find((x) => x.id == id);
const ban = (id) =>
  `<div class="banner" style="--god:${c(id).flag}"><i class="cloth"></i><span class="emblem">${EMBLEMS[id]}</span>${c(id).n}</div>`;
const builder = { hat: "short", skin: "#9c5f38", dark: "#7a4526", robe: "#efe2c2" },
  treasurer = { ...COURT_LOOKS.scribe, skin: "#b5774a", grey: 0, old: 0, robe: "#d9c08a" };
const L = [
  {
    t: "War",
    sign: "𓌙",
    who: "Your commander",
    look: COURT_LOOKS.general,
    mood: "pleased",
    say: "One more crew, Pharaoh, and Kush will never trouble your son.",
    jobs: [
      ["Train soldiers", "𓀎", ["edf", "wst"]],
      ["Guard the border", "𓀙", ["ele"]],
      ["Raid Kush", "𓀜", ["sai"]],
    ],
  },
  {
    t: "Building",
    sign: "𓉐",
    who: "Your master builder",
    look: builder,
    mood: "hurt",
    say: "I have one crew, Pharaoh, and a temple with no roof.",
    jobs: [
      ["Build a temple", "𓀨", ["mem"]],
      ["Bring stone", "𓀨", []],
      ["Take the old temple’s stone", "𓀨", []],
    ],
  },
  {
    t: "The land",
    sign: "𓇏",
    who: "Your vizier",
    look: COURT_LOOKS.vizier,
    mood: "calm",
    jobs: [
      ["Mend the canals", "𓀨", ["her"]],
      ["Tend the vineyards", "𓀨", []],
    ],
    n: 1,
  },
  {
    t: "The desert",
    sign: "𓈊",
    who: "Your treasurer",
    look: treasurer,
    mood: "calm",
    jobs: [
      ["Dig for gold", "𓀨", []],
      ["Dig for copper", "𓀨", []],
    ],
    n: 0,
  },
];
const job = ([n, m, cs]) =>
  `<div class="job ${cs.length ? "" : "none"}"><h4>${n}</h4><div class="row">${cs.map((id) => ban(id) + `<span class="men">${`<b>${m}</b>`.repeat(cs.length > 1 ? 2 : 6)}</span>`).join("")}</div></div>`;
const sheet = (s, k = "") =>
  `<div class="slab ${k}"><div class="in"><div class="top"><span class="wing">𓂃</span><i class="disc"></i><h2><span>${s.t}</span></h2></div>${s.jobs.map(job).join("")}</div></div>`;
const person = (s, w = 1) =>
  `<div class="who"><div class="f">${drawFace(s.look, s.mood, { carved: !document.body.matches(".scrolls,.sealed") })}</div><b>${s.who}</b>${w && s.say ? `<p>“${s.say}”</p>` : ""}</div>`;
const home = (l = ["bub", "her", "hrm", "abd", "wst"]) =>
  `<div id="field"><p><b>At home.</b> They farm and work at their own trades. Take a banner from here and put it on ${document.body.matches(".scrolls") ? "a scroll" : "a stone"}.</p><div class="stand">${["bub", "sai", "mem", "her", "hrm", "abd", "wst", "edf", "ele"].map((id) => (l.includes(id) ? `<div class="plot">${ban(id)}</div>` : `<div class="plot left">${c(id).n}</div>`)).join("")}</div></div>`;
const roll = (s, n) =>
  `<div class="done">${person(s, 0)}<div class="rolled"><i class="e l"></i><i class="e r"></i><i class="s a"></i><i class="s b"></i><i class="clay">𓍹𓇳𓁦𓎟𓍺</i><span>${s.t}</span></div><p>${n}</p></div>`;
const door = (n) => `<div class="door"><i></i><span>${n}</span></div>`;
const M = document.querySelector("main");
if (view == "sealed")
  M.innerHTML = `<h1>So it is written</h1><div class="four">${roll(L[0], "Four crews go to war.")}${roll(L[1], "One crew builds, and he says nothing as he takes it.")}${roll(L[2], "One crew mends the canals.")}${roll({ ...L[3], mood: "hurt" }, "You sent him nobody. It was rolled up empty.")}</div>`;
else if (view == "phone")
  M.innerHTML = `${person(L[0])}<div class="pair"><div class="peek l">${sheet(L[3])}</div>${sheet(L[0])}<div class="peek r">${sheet(L[1])}</div></div>${home(["bub", "her", "hrm", "abd"])}<button>So be it</button>`;
else if (view == "court")
  M.innerHTML = `<div class="room">${["Your wife", "Your children"].map(door).join("")}<div class="four4">${L.map((s) => `<div class="col">${person(s, 0)}${sheet(s)}</div>`).join("")}</div>${["The temple", "The river"].map(door).join("")}</div><div class="foot">${home(["bub", "hrm", "abd"])}<button>So be it</button></div>`;
else
  M.innerHTML = `<div class="pair"><div class="peek l">${sheet(L[3])}</div>${person(L[0])}${sheet(L[0])}${sheet(L[1])}${person(L[1])}<div class="peek r">${sheet(L[2])}</div></div><div class="foot">${home(["bub", "hrm", "abd"])}<button>So be it</button></div>`;
addCarving();
document.fonts
  .load("50px Glyph")
  .then(() => document.fonts.load("50px Men", "𓀎"))
  .then(() => document.fonts.load("bold 30px Caudex"))
  .then(() => {
    if (document.body.classList.contains("stones")) {
      const R = { rgb: [150, 40, 20], keep: 1.2, fat: 0.02, lit: 1, mid: true };
      document
        .querySelectorAll(".slab .emblem,.men b")
        .forEach((e) =>
          carveText(e, e.matches("b") ? { rgb: [120, 62, 28], keep: 0.9, fat: 0.02, lit: 1 } : R),
        );
      document
        .querySelectorAll(".slab h2 span")
        .forEach((e) => carveText(e, { rgb: [150, 40, 20], keep: 0.9, fat: 0.01 }));
    }
    document.body.dataset.ready = 1;
  });
