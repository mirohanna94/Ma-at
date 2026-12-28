// The sheet for sharing out the workers.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { followAdvice, planFrom } from "../rules/advisers.js";
import {
  changingOrders,
  giveOrders,
  goodReason,
  letOrdersStand,
  ordersGiven,
  patienceLost,
  startChanging,
} from "../rules/changed-orders.js";
import { crewText } from "../rules/crews.js";
import { mineCost } from "../rules/mine.js";
import { callUpTownspeople, populationText } from "../rules/population.js";
import { state } from "../rules/state.js";
import {
  fitWorkers,
  shortHandedPlace,
  shortHandedText,
  townspeopleText,
  MOST_TOWNSPEOPLE,
  workersAtHome,
  workResult,
} from "../rules/work.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { CARVED, CHANGING, NEW_BUILDING } from "../text/orders.js";
import { BUILDINGS, WORKPLACES } from "../text/places.js";
import { carveWords, engraveOnly, makeStone } from "./big-stone.js";
import { standingFigure } from "./court-wall.js";
import { refreshHud, yieldText } from "./hud.js";
import { playerDid } from "./lesson-steps.js";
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
        const plan = followAdvice(item);
        refreshHud();
        refreshWorkers(plan.text);
      };
      return button;
    }),
  );
  refreshWorkers(
    ordersGiven() ? CARVED : state.advice ? planFrom(state.advice).text : "These are your own orders.",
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
  let total = 0;
  for (const place in state.at) {
    total += state.at[place];
  }
  const idle = workersAtHome() - total;
  refreshPopulation();
  byId("wleft").textContent = carved
    ? ""
    : idle > 0
      ? idle + "00 people are waiting"
      : "Everyone has a place. Take from one to add to another.";
  byId("wleft").classList.toggle("on", !carved && idle > 0);
  const places = Object.keys(WORKPLACES).filter(
    (place) =>
      !(place === "site" && !state.site) &&
      !(place === "old" && state.old <= 0) &&
      !(state.season === 0 && (WORKPLACES[place].field || place === "vines")) &&
      !(place === "vines" && state.dry),
  );
  byId("rows").replaceChildren(
    ...places.map((place) => {
      const workplace = WORKPLACES[place];
      const place2 = state.at[place];
      const row = make("div", "row");
      const label = make(
        "span",
        "",
        place === "site"
          ? BUILDINGS[state.site.type].n
              .replace(/^A(n| pair of)? /, "")
              .replace(/^./, (letter) => letter.toUpperCase())
          : workplace.n,
      );
      const result = workResult(place);
      const result2 = workResult(place, 1);
      const hint = make(
        "em",
        (place2 && result.v) || (!place2 && result2.v) ? "" : "no",
        place2
          ? yieldText(result) || "Nothing yet"
          : result2.v
            ? yieldText({
                ...result2,
                t: "",
              }) + " for each hundred"
            : "",
      );
      label.append(hint);
      const cost = place === "mine" && mineCost(place2);
      if (cost) {
        label.append(make("em", "cost", inUnits(cost)));
      }
      if (place2 && crewText(place)) {
        label.append(make("em", "", crewText(place)));
      }
      if (townspeopleText(place)) {
        label.append(make("em", "cost", townspeopleText(place)));
      }
      if (place === shortHandedPlace()) {
        label.append(make("em", "cost", shortHandedText()));
      }
      if (!place2) {
        hint.className = "no";
      }
      if (carved) {
        row.classList.toggle("nobody", !place2);
        row.append(label, make("b", "", place2));
        return row;
      }
      const button = make("button", "", "−");
      const button2 = make("button", "", "+");
      button.type = button2.type = "button";
      button.setAttribute("aria-label", "Fewer at " + workplace.n);
      button2.setAttribute("aria-label", "More at " + workplace.n);
      button.disabled = !place2;
      button2.disabled = idle <= 0 || place2 >= workplace.cap;
      button.onclick = () => {
        state.at[place]--;
        workersChanged();
      };
      button2.onclick = () => {
        state.at[place]++;
        workersChanged();
      };
      row.append(label, button, make("b", "", place2), button2);
      return row;
    }),
  );
  if (carved) {
    [...byId("rows").children].forEach((row, index) => {
      row.style.setProperty("--i", index);
      carveWords(row.querySelector("b"), { rgb: RED, keep: 1.2, fat: 0.03, lit: 1 });
    });
  }
}

// Before the orders are given, once they are carved, and while they are being changed.
function refreshButtons(carved) {
  const changing = changingOrders();
  byId("work").classList.toggle("given", carved);
  byId("wtitle").textContent = carved ? "Your orders this season" : "Where will everyone work?";
  byId("wsub").hidden = carved;
  byId("callup").hidden = carved && !state.called;
  byId("think").textContent = changing ? "Let them stand" : "I am still weighing this";
  byId("think").hidden = byId("wok").hidden = carved;
  byId("change").hidden = !carved;
}

// Who these people are, and the button to call up more of them for one season.
function refreshPopulation() {
  const called = state.called || 0;
  byId("souls").textContent =
    `About ${populationText()} people live in the Two Lands. These are the ones called up to work for you.`;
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
    workersChanged();
  };
  fewer.onclick = () => {
    callUpTownspeople(-1);
    fitWorkers();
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
    fitWorkers();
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
    fitWorkers();
    openSheet(null);
    refreshHud();
    saveGame();
    playerDid("workers");
  };
  byId("change").onclick = () => {
    const words = goodReason() ? NEW_BUILDING : CHANGING[patienceLost()];
    startChanging();
    refreshWorkers(words);
    byId("work").scrollTop = 0;
  };
}
