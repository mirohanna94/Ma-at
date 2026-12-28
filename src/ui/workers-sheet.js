// The sheet for the pharaoh's crews: what each does, and how many the grain can feed.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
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
import { crewCost, hungryCrewAt, MOST_TOWNSPEOPLE } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { COIL, hundredsOfSacks, inUnits } from "../text/amounts.js";
import { CREW_WORK } from "../text/orders.js";
import { BUILDINGS } from "../text/places.js";
import { refreshHud, yieldText } from "./hud.js";
import { playerDid } from "./lesson-steps.js";
import { personFor, say, TITLES } from "./people.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";

export function openWorkers() {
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
      button.innerHTML = drawFace(person.look, "calm");
      button.append(person.n, make("small", "", TITLES[item]));
      button.onclick = () => {
        followOrdersFrom(item);
        orderChanged();
      };
      return button;
    }),
  );
  refreshOrders();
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
  if (cost) {
    lines.push(["cost", inUnits(cost)]);
  }
  return lines;
}

function crewRow(place) {
  const row = make("div", "row");
  const name = make("span", "", workName(place));
  const price = make("em", "no");
  price.append(...coils(crewCost(place)), crewsAt(place) ? " for one more crew" : " a season");
  name.append(price, ...workDetails(place).map(([kind, text]) => make("em", kind, text)));
  const step = (sign, change, label, allowed) => {
    const button = make("button", "", sign);
    button.type = "button";
    button.disabled = !allowed;
    button.setAttribute("aria-label", `${label}: ${workName(place)}`);
    button.onclick = () => {
      changeCrews(place, change);
      orderChanged();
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
function refreshSpareGrain() {
  const spare = spareGrain();
  const element = byId("spare");
  element.classList.toggle("ill", spare < 0);
  element.replaceChildren(
    ...(spare < 0
      ? ["The towns will run ", ...coils(-spare), " short before the next harvest."]
      : spare > 0
        ? ["Once the towns have eaten, you have ", ...coils(spare), " to spend on more crews."]
        : ["Once the towns have eaten, there’s nothing left for more crews."]),
  );
}

function refreshOrders() {
  for (const element of byId("adv").children) {
    element.classList.toggle("on", element.dataset.w === state.advice);
  }
  byId("asay").textContent = state.advice
    ? say(adviserSays(state.advice))
    : "Tap somebody to hear what they would do, or choose for yourself.";
  refreshPopulation();
  refreshSpareGrain();
  byId("rows").replaceChildren(...crewPlacesNow().map(crewRow));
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
    : "From the masses, for one season. They won’t want to come, and they’ll work like it.";
  more.onclick = () => {
    callUpTownspeople(1);
    placeEveryone();
    orderChanged();
  };
  fewer.onclick = () => {
    callUpTownspeople(-1);
    placeEveryone();
    orderChanged();
  };
}

function orderChanged() {
  sound.sfx("pick");
  const scrollTop = byId("work").scrollTop;
  refreshHud();
  refreshOrders();
  byId("work").scrollTop = scrollTop;
}

export function setUpWorkersSheet() {
  byId("s1").onclick = () => {
    if (!busy) {
      openWorkers();
    }
  };
  byId("wok").onclick = () => {
    state.put = state.turn;
    sound.sfx("drop");
    openSheet(null);
    refreshHud();
    saveGame();
    playerDid("workers");
  };
}
