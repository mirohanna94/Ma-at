// The season's orders. The scribe's room (src/scribe/) has the scrolls and what is written on them. This is the page round it: opening
// and closing it, sealing the orders or changing them, and the stones for whatever isn't a season's work.
import { byId } from "../lib/dom.js";
import {
  changingOrders,
  giveOrders,
  goodReason,
  letOrdersStand,
  ordersGiven,
  patienceLost,
  startChanging,
} from "../rules/changed-orders.js";
import { crewsWorking } from "../rules/city-crews.js";
import { openingIsOver, openingStage } from "../rules/first-morning.js";
import { placeEveryone } from "../rules/orders.js";
import { whoStopsNext } from "../rules/generations.js";
import { callUpTownspeople, populationText } from "../rules/population.js";
import { state } from "../rules/state.js";
import { vizierWritesPlan } from "../rules/vizier-plan.js";
import { MOST_TOWNSPEOPLE } from "../rules/work.js";
import {
  openScrolls,
  prepareRoom,
  refreshRoom,
  sealScrolls,
  vizierAgrees,
  vizierGreets,
} from "../scribe/room.js";
import { sound } from "../sound/music.js";
import { OVER_HIS_SHOULDER } from "../text/childhood.js";
import { CALLED_UP, CHANGING, NEW_BUILDING } from "../text/orders.js";
import { closeArmies, setUpArmyStone, showArmies } from "./army-stone.js";
import { firstMonthAtCourt, firstMorning, stillToHear } from "./first-morning.js";
import { accuseVizier, warFromTheScribe } from "./from-the-scribe.js";
import { closeGuilds, setUpGuildStone, showGuilds } from "./guild-stone.js";
import { refreshHud } from "./hud.js";
import { playerDid } from "./lesson-steps.js";
import { saveGame } from "./saves.js";
import { flyToScribe } from "./scribe-visit.js";
import { busy } from "./session.js";
import { leaveTheScribe, openSheet } from "./sheets.js";
import { closeTrades, setUpTrades, showTrades } from "./trades-panel.js";

const TIME_TO_LOOK = 1400; // at the sealed scrolls, before the page closes
let sealing = 0;

// While the player is still a boy, his father stands behind him and says what to do next.
function fatherSays(where) {
  const { start, picked, home, other, finish } = OVER_HIS_SHOULDER;
  const words = { start, picked, home }[where] ?? (OVER_HIS_SHOULDER[where] ?? other) + finish;
  byId("asay").textContent = `Your father: “${words}”`;
}

export async function openWorkers() {
  sealing++;
  const page = byId("work");
  page.classList.remove("settling");
  sound.start();
  sound.sfx("page");
  openSheet("work");
  closeStones();
  const isNew = vizierWritesPlan();
  refreshHud();
  refreshPage();
  const arrived = await flyToScribe(ordersGiven(), somebodyMoved);
  if (arrived && openingStage()) {
    firstMorning(refreshPage);
  } else if (arrived && !state.childhood && !ordersGiven() && state.plan.greeted !== state.turn) {
    state.plan.greeted = state.turn;
    vizierGreets(isNew);
  }
}

// `where` is where somebody has just gone, or "start" or "picked".
function somebodyMoved(where) {
  if (state.childhood && !ordersGiven()) {
    fatherSays(where);
  }
  if (where !== "picked") {
    refreshHud();
    refreshPage();
  }
}

function closeStones() {
  closeTrades();
  closeGuilds();
  closeArmies();
  showCallUp(false);
  byId("besides").classList.remove("shown");
}

function refreshPage() {
  const [given, changing, boy] = [ordersGiven(), changingOrders(), !!state.childhood];
  byId("wok").hidden = given || stillToHear();
  byId("wok").disabled = boy && !crewsWorking().length;
  byId("think").hidden = !changing;
  byId("change").hidden = !given;
  byId("summon").hidden = boy || (given && !state.called);
  byId("gowar").hidden = boy;
  refreshCallUp();
  showTrades(changedOnAStone);
  showGuilds(changedOnAStone);
  showArmies(changedOnAStone);
}
// Something was chosen on one of the stones, and the scrolls may say something else now.
function changedOnAStone() {
  refreshHud();
  refreshPage();
  refreshRoom();
}

// Who these people are, and the button to call up more of them for one season.
function refreshCallUp() {
  const called = state.called || 0;
  const [more, fewer] = [byId("call-up"), byId("send-home")];
  byId("souls").textContent =
    `About ${populationText()} people live in the Two Lands. ${whoStopsNext()}`.trim();
  byId("called").textContent = called ? CALLED_UP.now.replace("{count}", called) : CALLED_UP.before;
  more.textContent = called ? "Summon 100 more" : "Summon 100 people";
  more.disabled = called >= MOST_TOWNSPEOPLE;
  more.hidden = ordersGiven();
  fewer.hidden = !called || ordersGiven();
}
function callUp(change) {
  callUpTownspeople(change);
  placeEveryone();
  sound.sfx("pick");
  changedOnAStone();
}
function showCallUp(shown) {
  byId("callup").hidden = !shown;
  byId("summon").setAttribute("aria-expanded", shown);
}

async function sealOrders() {
  closeStones();
  const learning = state.childhood || openingStage();
  if (!learning && !(await vizierAgrees())) {
    return;
  }
  const mine = ++sealing;
  const page = byId("work");
  page.classList.add("settling");
  giveOrders();
  const first = openingIsOver();
  saveGame();
  refreshHud();
  await sealScrolls();
  sound.sfx("drop");
  await new Promise((done) => setTimeout(done, window.__fast ? 5 : TIME_TO_LOOK));
  if (mine !== sealing || page.hidden) {
    return;
  }
  if (first) {
    await firstMonthAtCourt();
    page.classList.remove("settling");
    return;
  }
  leaveTheScribe();
  page.classList.remove("settling");
  if (state.childhood) {
    playerDid("workers"); // his father is waiting to talk about it
  }
}

export function setUpWorkersSheet() {
  setUpTrades();
  setUpGuildStone();
  setUpArmyStone();
  byId("s1").onclick = () => {
    if (!busy && byId("work").hidden) {
      openWorkers();
    }
  };
  byId("toscribe").onclick = () => {
    if (!busy) {
      openWorkers();
    }
  };
  byId("wok").onclick = sealOrders;
  byId("think").onclick = () => {
    letOrdersStand();
    leaveTheScribe();
    saveGame();
  };
  byId("change").onclick = () => {
    const words = goodReason() ? NEW_BUILDING : CHANGING[patienceLost()];
    startChanging();
    refreshPage();
    openScrolls(words);
  };
  byId("morework").onclick = () => {
    const shown = byId("besides").classList.toggle("shown");
    byId("morework").setAttribute("aria-expanded", shown);
  };
  // Only one stone is open at a time.
  byId("besides").addEventListener("click", (event) => {
    byId("besides").classList.remove("shown");
    if (event.target.id !== "summon") {
      showCallUp(false);
    }
  });
  byId("summon").onclick = () => {
    const shown = byId("callup").hidden;
    closeStones();
    showCallUp(shown);
  };
  byId("callupx").onclick = () => showCallUp(false);
  byId("call-up").onclick = () => callUp(1);
  byId("send-home").onclick = () => callUp(-1);
  byId("gowar").onclick = warFromTheScribe;
  byId("accuse").onclick = accuseVizier;
  // So that nothing has to be fetched when the pharaoh goes there.
  addEventListener("load", () => prepareRoom().catch(() => {}));
}
