// The sheet for the pharaoh's crews: what each does, and how many the grain can feed.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import {
  changingOrders,
  giveOrders,
  goodReason,
  letOrdersStand,
  ordersGiven,
  patienceLost,
  startChanging,
} from "../rules/changed-orders.js";
import { isOut } from "../rules/childhood.js";
import { adviserSays, followOrdersFrom, placeEveryone, spareGrain } from "../rules/orders.js";
import { callUpTownspeople, populationText } from "../rules/population.js";
import { state } from "../rules/state.js";
import { MOST_TOWNSPEOPLE } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { COIL, hundredsOfSacks } from "../text/amounts.js";
import { OVER_HIS_SHOULDER } from "../text/childhood.js";
import { CARVED, CHANGING, NEW_BUILDING } from "../text/orders.js";
import { ASK_AN_ADVISER, WHOSE_PLAN } from "../text/agendas.js";
import { engraveOnly, makeStone } from "./big-stone.js";
import { standingFigure } from "./court-wall.js";
import { playerDid } from "./lesson-steps.js";
import { closeGuilds, setUpGuildStone, showGuilds } from "./guild-stone.js";
import { closeArmies, setUpArmyStone, showArmies } from "./army-stone.js";
import { closeTrades, setUpTrades, showTrades } from "./trades-panel.js";
import { putDown, setUpWall, showWall } from "./banner-wall.js";
import { enterTheCourt, isNarrow, lookAt } from "./court-stones.js";
import { refreshHud } from "./hud.js";
import { personFor, say, TITLES } from "./people.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";
import { flyToStones, followStones } from "./stones-visit.js";
import { readyCourt } from "./wall-picture.js";

// While the player is still a boy, his father stands behind him and says what to do next.
function fatherSays(where) {
  const { start, picked, home, other, finish } = OVER_HIS_SHOULDER;
  const words = { start, picked, home }[where] ?? (OVER_HIS_SHOULDER[where] ?? other) + finish;
  return `Your father: “${words}”`;
}

const TIME_TO_READ = 2600; // the carved banners stay in view this long before the menu closes
let closing = 0;

export function openWorkers() {
  clearTimeout(closing);
  byId("work").classList.remove("settling");
  sound.start();
  sound.sfx("page");
  openSheet("work");
  byId("adv").replaceChildren(
    ...["vizier", "priest", "general", "governor"].map((item, index) => {
      const person = personFor(item);
      const button = make("button");
      button.type = "button";
      button.dataset.w = item;
      button.style.setProperty("--i", index);
      const figure = standingFigure(item, "work");
      if (figure) {
        button.append(figure);
      } else {
        button.innerHTML = drawFace(person.look, "calm");
      }
      button.append(make("span", "pick", person.n), make("small", "", TITLES[item]));
      button.onclick = () => {
        sound.sfx("pick");
        followOrdersFrom(item);
        refreshHud();
        refreshWorkers(adviserSays(item));
      };
      return button;
    }),
  );
  putDown();
  closeTrades();
  closeGuilds();
  closeArmies();
  enterTheCourt();
  byId("adv").hidden = true;
  refreshWorkers(
    ordersGiven()
      ? CARVED
      : state.advice
        ? adviserSays(state.advice)
        : state.childhood
          ? fatherSays("start")
          : "These are your own orders.",
  );
  flyToStones();
}

export function refreshWorkers(text) {
  const advice = state.advice;
  const carved = ordersGiven();
  refreshButtons(carved);
  if (text != null) {
    byId("asay").textContent = text ? say(text) : "The same as last time.";
  }
  for (const element of byId("adv").children) {
    element.setAttribute("aria-pressed", String(element.dataset.w === advice));
    element.disabled = carved;
  }
  engraveOnly(byId("adv").querySelectorAll(".pick"), (name) => name.parentNode.dataset.w === advice);
  refreshPopulation();
  refreshSpareGrain(carved);
  showWall(carved);
  followStones();
  showTrades(() => showWall(ordersGiven()));
  showGuilds(workersChanged);
  showArmies(workersChanged);
}

// Grain is shown in hundreds of sacks, with a coil of rope for each hundred, as in the top corner.
export const coils = (grain) => [hundredsOfSacks(grain) + "\u00a0", make("i", "hg", COIL)];

// How much grain is spare once everybody has been fed until the next harvest.
function refreshSpareGrain(carved) {
  const spare = spareGrain();
  const element = byId("spare");
  element.hidden = carved && spare >= 0;
  element.classList.toggle("ill", spare < 0);
  element.replaceChildren(
    ...(spare < 0
      ? ["The towns will run ", ...coils(-spare), " short before the next harvest."]
      : spare > 0
        ? ["Once the towns have eaten, you have ", ...coils(spare), " to spend on more crews."]
        : ["Once the towns have eaten, there’s nothing left for more crews."]),
  );
}

// Before the orders are given, once they are carved, and while they are being changed.
function refreshButtons(carved) {
  const changing = changingOrders();
  byId("work").classList.toggle("given", carved);
  byId("wtitle").textContent = carved ? "Your orders this season" : "Where will your crews go?";
  byId("callup").hidden = !!state.childhood || (carved && !state.called);
  byId("think").textContent = changing ? "Let them stand" : "I am still weighing this";
  byId("think").hidden = carved || !!state.childhood;
  byId("wok").hidden = carved;
  byId("wok").disabled = !!state.childhood && !isOut();
  byId("change").hidden = !carved;
  byId("ask").hidden = carved;
  if (carved) {
    byId("adv").hidden = true;
  }
  byId("ask").textContent = ASK_AN_ADVISER[byId("adv").hidden ? 0 : 1];
}

// Who these people are, and the button to call up more of them for one season.
function refreshPopulation() {
  const called = state.called || 0;
  byId("souls").textContent = `About ${populationText()} people live in the Two Lands.`;
  const more = byId("call-up");
  const fewer = byId("send-home");
  more.textContent = called ? "Summon 100 more" : "Summon 100 more people";
  more.disabled = called >= MOST_TOWNSPEOPLE;
  fewer.hidden = !called;
  byId("called").textContent = called
    ? `${called}00 summoned from the masses for this season. They’re disgruntled, and so is everyone they left at home.`
    : ordersGiven()
      ? ""
      : "From the masses, for one season. They won’t want to come, and they’ll work like it.";
  more.onclick = () => {
    callUpTownspeople(1);
    placeEveryone();
    workersChanged();
  };
  fewer.onclick = () => {
    callUpTownspeople(-1);
    placeEveryone();
    workersChanged();
  };
}

function workersChanged() {
  sound.sfx("pick");
  refreshHud();
  refreshWorkers(null);
}

export function setUpWorkersSheet() {
  setUpTrades();
  setUpGuildStone();
  setUpArmyStone();
  makeStone(byId("orders"), "#wok, #think, #change");
  setUpWall((text, where) => {
    workersChanged();
    byId("asay").textContent = state.childhood && where ? fatherSays(where) : text;
  });
  byId("ask").onclick = () => {
    const asking = byId("adv").hidden;
    byId("adv").hidden = !asking;
    putDown();
    refreshWorkers(asking ? WHOSE_PLAN : "These are your own orders.");
    if (asking) {
      lookAt(4); // a plan covers all four stones
    }
  };
  byId("s1").onclick = async () => {
    sound.start();
    // The menu opens with the advisers already standing in it.
    await readyCourt();
    if (!busy) {
      openWorkers();
    }
  };
  byId("wok").onclick = () => {
    closeTrades();
    closeGuilds();
    closeArmies();
    giveOrders();
    sound.sfx("drop");
    refreshHud();
    refreshWorkers(CARVED);
    saveGame();
    // Step back, so that the pharaoh sees everything that has been carved.
    lookAt(isNarrow() ? 1 : 4);
    const sheet = byId("work");
    sheet.classList.add("settling");
    clearTimeout(closing);
    if (state.childhood) {
      // His father is waiting to talk about it.
      setTimeout(
        () => {
          openSheet(null);
          playerDid("workers");
        },
        window.__fast ? 5 : TIME_TO_READ / 2,
      );
      return;
    }
    closing = setTimeout(
      () => {
        if (sheet.classList.contains("settling") && !sheet.hidden) {
          openSheet(null);
          refreshHud();
        }
        sheet.classList.remove("settling");
      },
      window.__fast ? 5 : TIME_TO_READ,
    );
  };
  byId("think").onclick = () => {
    letOrdersStand();
    openSheet(null);
    refreshHud();
    saveGame();
  };
  byId("change").onclick = () => {
    const words = goodReason() ? NEW_BUILDING : CHANGING[patienceLost()];
    startChanging();
    refreshWorkers(words);
  };
}
