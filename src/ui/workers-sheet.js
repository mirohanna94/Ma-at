// The sheet for the pharaoh's one big order each season.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { adviserSays, followOrderFrom, giveOrder, orderResult, ordersNow } from "../rules/orders.js";
import { callUpTownspeople, populationText } from "../rules/population.js";
import { state } from "../rules/state.js";
import { MOST_TOWNSPEOPLE } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { amountOf, inUnits } from "../text/amounts.js";
import { LESS_FARMING, ORDER_LINES } from "../text/orders.js";
import { BUILDINGS } from "../text/places.js";
import { refreshHud, yieldText } from "./hud.js";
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
        followOrderFrom(item);
        orderChanged();
      };
      return button;
    }),
  );
  refreshOrders();
}

function orderName(order) {
  if (order === "farm") {
    return ORDER_LINES.farm[state.season - 1];
  }
  return order === "build" ? "Build " + BUILDINGS[state.site.type].n.replace(/^A/, "a") : ORDER_LINES[order];
}

// What you'd see of it: the work itself, the harvest it leaves you, how good the people are, and who dies.
function orderDetails(order) {
  const { harvest, result, crew, cost } = orderResult(order);
  const lines = [];
  if (result) {
    lines.push(["", yieldText(result) || "Nothing yet"]);
  }
  if (harvest) {
    lines.push([
      result ? "no" : "",
      (result && LESS_FARMING[state.season] ? LESS_FARMING[state.season] + ": " : "+") +
        amountOf("grain", harvest) +
        " sacks at harvest",
    ]);
  }
  if (crew) {
    lines.push(["", crew]);
  }
  if (cost) {
    lines.push(["cost", inUnits(cost)]);
  }
  return lines;
}

function refreshOrders() {
  for (const element of byId("adv").children) {
    element.classList.toggle("on", element.dataset.w === state.advice);
  }
  byId("asay").textContent = state.advice
    ? say(adviserSays(state.advice))
    : "Tap somebody to hear what they would do, or choose for yourself.";
  refreshPopulation();
  byId("rows").replaceChildren(
    ...ordersNow().map((order) => {
      const button = make("button", "order" + (state.order === order ? " on" : ""));
      button.type = "button";
      button.setAttribute("aria-pressed", String(state.order === order));
      button.append(orderName(order), ...orderDetails(order).map(([kind, text]) => make("em", kind, text)));
      button.onclick = () => {
        giveOrder(order);
        orderChanged();
      };
      return button;
    }),
  );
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
    giveOrder(state.order);
    orderChanged();
  };
  fewer.onclick = () => {
    callUpTownspeople(-1);
    giveOrder(state.order);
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
  };
}
