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
import {
  adviserSays,
  canAddCrew,
  changeCrews,
  crewPlacesNow,
  crewResult,
  crewsAt,
  estimateText,
  followOrdersFrom,
  placeEveryone,
  spareGrain,
} from "../rules/orders.js";
import { callUpTownspeople, populationText } from "../rules/population.js";
import { state } from "../rules/state.js";
import {
  crewCost,
  hungryCrewAt,
  MOST_TOWNSPEOPLE,
  shortHandedPlace,
  shortHandedText,
} from "../rules/work.js";
import { sound } from "../sound/music.js";
import { COIL, hundredsOfSacks, inUnits } from "../text/amounts.js";
import { CARVED, CHANGING, CREW_WORK, NEW_BUILDING } from "../text/orders.js";
import { BUILDINGS } from "../text/places.js";
import { carveWords, engraveOnly, makeStone } from "./big-stone.js";
import { standingFigure } from "./court-wall.js";
import { playerDid } from "./lesson-steps.js";
import { refreshHud, yieldText } from "./hud.js";
import { personFor, say, TITLES } from "./people.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";
import { readyCourt } from "./wall-picture.js";

const RED = [150, 40, 20];
const TIME_TO_READ = 2600; // the carved numbers stay in view this long before the menu closes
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
  refreshWorkers(
    ordersGiven() ? CARVED : state.advice ? adviserSays(state.advice) : "These are your own orders.",
  );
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
  byId("rows").replaceChildren(...crewPlacesNow().map((place) => crewRow(place, carved)));
  if (carved) {
    [...byId("rows").children].forEach((row, index) => {
      row.style.setProperty("--i", index);
      carveWords(row.querySelector("b"), { rgb: RED, keep: 1.2, fat: 0.03, lit: 1 });
    });
  }
}

function workName(place) {
  return place === "site" ? "Build " + BUILDINGS[state.site.type].n.replace(/^A/, "a") : CREW_WORK[place];
}

// What you'd see of it: the work itself, how good the people are, and who dies.
function workDetails(place) {
  if (!crewsAt(place)) {
    return [];
  }
  const { result, crew, cost } = crewResult(place);
  const done = place === "site" && result.t !== "No stone" ? estimateText() : yieldText(result);
  const lines = [["", done || "Nothing yet"]];
  if (crew) {
    lines.push(["", crew]);
  }
  if (hungryCrewAt(place)) {
    lines.push(["cost", "A hungry crew, a quarter less"]);
  }
  if (place === shortHandedPlace()) {
    lines.push(["cost", shortHandedText()]);
  }
  if (cost) {
    lines.push(["cost", inUnits(cost)]);
  }
  return lines;
}

function crewRow(place, carved) {
  const row = make("div", "row");
  const name = make("span", "", workName(place));
  const price = make("em", "no");
  price.append(...coils(crewCost(place)), crewsAt(place) ? " for one more crew" : " a season");
  if (!carved) {
    name.append(price); // what one more would cost only matters while there's still a choice
  }
  name.append(...workDetails(place).map(([kind, text]) => make("em", kind, text)));
  if (carved) {
    row.classList.toggle("nobody", !crewsAt(place));
    row.append(name, make("b", "", String(crewsAt(place))));
    return row;
  }
  const step = (sign, change, label, allowed) => {
    const button = make("button", "", sign);
    button.type = "button";
    button.disabled = !allowed;
    button.setAttribute("aria-label", `${label}: ${workName(place)}`);
    button.onclick = () => {
      changeCrews(place, change);
      workersChanged();
    };
    return button;
  };
  row.append(
    name,
    step("−", -1, "One crew fewer", crewsAt(place) > 0),
    make("b", "", String(crewsAt(place))),
    step("+", 1, "One crew more", canAddCrew(place)),
  );
  return row;
}

// Grain is shown in hundreds of sacks, with a coil of rope for each hundred, as in the top corner.
const coils = (grain) => [hundredsOfSacks(grain) + " ", make("i", "hg", COIL)];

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
  byId("wtitle").textContent = carved ? "Your orders this season" : "Which crews will you feed?";
  byId("wsub").hidden = carved;
  byId("callup").hidden = carved && !state.called;
  byId("think").textContent = changing ? "Let them stand" : "I am still weighing this";
  byId("think").hidden = byId("wok").hidden = carved;
  byId("change").hidden = !carved;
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
  const scrollTop = byId("work").scrollTop;
  refreshHud();
  refreshWorkers(null);
  byId("work").scrollTop = scrollTop;
}

export function setUpWorkersSheet() {
  makeStone(byId("work"), "#wok, #think, #change");
  byId("s1").onclick = async () => {
    sound.start();
    // The menu opens with the advisers already standing in it.
    await readyCourt();
    if (!busy) {
      openWorkers();
    }
  };
  byId("wok").onclick = () => {
    giveOrders();
    sound.sfx("drop");
    refreshHud();
    refreshWorkers(CARVED);
    saveGame();
    // The plus and minus signs are gone and the numbers are cut, so let the pharaoh see it.
    const sheet = byId("work");
    sheet.classList.add("settling");
    byId("rows").scrollIntoView({ block: "center" });
    clearTimeout(closing);
    if (state.childhood) {
      // His father is waiting to talk about it.
      setTimeout(
        () => {
          openSheet(null);
          playerDid("workers");
        },
        window.__fast ? 5 : TIME_TO_READ,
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
    byId("work").scrollTop = 0;
  };
}
