// The small windows about a city, a ruin, a building or a workplace.
import { drawFace } from "../art/faces.js";
import { citySpot, oldCitySpot } from "../art/spots.js";
import { campText, fill } from "../army/words.js";
import { THE_CITY } from "../text/childhood.js";
import { stepAway } from "./beside-you.js";
import { sayOnBoard } from "./on-the-water.js";
import { firstVisit } from "../events/as-a-child.js";
import { visitCity } from "../events/city-visits.js";
import { enemyName, march, marching } from "../invasion/enemies.js";
import { byId, make } from "../lib/dom.js";
import { SITE_BY_ID } from "../map/sites.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { goldFrom, pullDownOwn, stoneFrom } from "../rules/building.js";
import { artisansThere, whoRaisesIt } from "../guilds/great-works.js";
import { SHARED } from "../guilds/great-works-text.js";
import { askAboutForebear, isForebears } from "../rules/forebears.js";
import { crewText } from "../rules/crews.js";
import { masonsAtWork, MEMPHIS } from "../rules/masons.js";
import { moodText, whyLines } from "../rules/city-moods.js";
import { refusesToWork } from "../rules/cities.js";
import { mineCost } from "../rules/mine.js";
import { WINDOW } from "../mines/text.js";
import { WAITING } from "../text/first-morning.js";
import { isEmptyMine, mineLines } from "./mine-lines.js";
import { siteHasWater } from "../rules/river.js";
import { estimateText } from "../rules/orders.js";
import { standWith } from "../rules/stand.js";
import { ordersGiven } from "../rules/changed-orders.js";
import { crewsInShops } from "../rules/city-crews.js";
import { craftText } from "./workshop-lines.js";
import { state } from "../rules/state.js";
import { canSailTo, monthsLeft, seenThisSeason } from "../rules/time.js";
import { shortHandedPlace, shortHandedText, townspeopleText, workRate } from "../rules/work.js";
import { townText } from "../rules/towns.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { REFUSING } from "../text/city-growth.js";
import { CITY_WORKS } from "../text/metals.js";
import { BUILDINGS, WORKPLACES } from "../text/places.js";
import { buildingWall, wallFading } from "../text/walls.js";
import { CARE } from "../text/upkeep.js";
import { osiris, stillServes } from "../rules/upkeep.js";
import { lostTemple } from "../events/lost-temple.js";
import { canBeReached, hasItsStone, isDestroyed, stoneAt, wordsOnStone } from "../rules/lost-temples.js";
import { CITY_STATUES } from "../text/placed-statues.js";
import { GREATER_TEMPLE, LOSS_STONE, PANEL as LOST_PANEL } from "../text/lost-temple.js";
import { COLOUR_NAMES, ON_THE_QUAY } from "../regalia/text.js";
import { careFor } from "./upkeep-panel.js";
import { cityWorkFor } from "./city-work-panel.js";
import { noteChanges, rememberEgypt, showChanges } from "./center-stage.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { personFor } from "./people.js";
import { sailTo } from "./sailing.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";
import { readyWall } from "./wall-picture.js";
import { openWorkers } from "./workers-sheet.js";

// Counts the small windows, so that one still waiting for its picture doesn't open over a newer one.
let popupsAsked = 0;

const capital = (text) => text[0].toUpperCase() + text.slice(1);

function whyNoBoat(cityIndex) {
  return state.childhood
    ? "Your father isn’t going there today"
    : state.opening
      ? WAITING.noBoat
      : state.away && state.away.king
        ? "You are at war"
        : state.cities[cityIndex].held
          ? "You can’t sail there now"
          : seenThisSeason(cityIndex)
            ? "You’ve been here this season"
            : monthsLeft()
              ? "You’re resting this season"
              : "No time left this season";
}

// "Its people refine gold for you. They know how to do it now."
const shopText = (index) =>
  crewsInShops()
    .filter((crew) => crew.city === index)
    .map((crew) => `${CITY_WORKS[crew.place]} ${craftText(crew)}`);

// What people there think of the pharaoh, and what they remember. Never as a number.
const feelingLines = (city) =>
  state.childhood || city.held ? [] : [moodText(city), ...colourLine(city), ...whyLines(city)];
// Whose colour the city has hung along the river.
const colourLine = ({ colour, dead }) =>
  colour && !dead
    ? [
        ON_THE_QUAY[colour.reign === state.reign ? "yours" : "old"].replace(
          "{colour}",
          COLOUR_NAMES[colour.is],
        ),
      ]
    : [];

export function showCityInfo(index, x, y) {
  const place = CITIES[index];
  const city = state.cities[index];
  if (city.dead) {
    return showRuinInfo(index, x, y);
  }
  const person = personFor("noble" + index);
  const infoEl = byId("info");
  const box = make("div", "tw");
  box.innerHTML = drawFace(person.look, "calm");
  const box2 = make("div");
  box2.append(
    make("h3", "", place.n),
    make("div", "", person.n + (city.noble.plain ? ", chosen by the crowd" : "")),
  );
  box.append(box2);
  const button = make("button", "goto", canSailTo(index) ? "Sail there" : whyNoBoat(index));
  button.type = "button";
  button.disabled = !canSailTo(index);
  if (canSailTo(index)) {
    button.append(make("small", "", "Takes a month"));
  }
  button.onclick = () => {
    infoEl.hidden = true;
    sound.sfx("drop");
    sailTo(citySpot(index), () => (state.childhood ? firstVisit() : visitCity(index)), index);
    if (state.childhood) {
      stepAway();
      sayOnBoard({ who: "father", mood: "calm", text: THE_CITY.onTheWay });
    }
  };
  infoEl.replaceChildren(
    box,
    make("div", "", place.t),
    ...(townText(index) ? [make("div", "", townText(index))] : []),
    ...feelingLines(city).map((text) => make("div", "", text)),
    ...shopText(index).map((text) => make("div", "", text)),
    ...(!city.held && campText(index) ? [make("div", "", campText(index))] : []),
    ...(city.held
      ? [make("div", "ill", capital(enemyName()) + " have taken it. Your commander can try to win it back.")]
      : marching() && march().city === index && !march().quiet
        ? [
            make(
              "div",
              "ill",
              capital(enemyName()) +
                (march().siege
                  ? " are camped outside its wall, and can’t get in."
                  : " are on their way here."),
            ),
          ]
        : []),
    ...(refusesToWork(city) ? [make("div", "ill", REFUSING)] : []),
    ...(city.moved
      ? [
          make(
            "div",
            "ill",
            "It was moved here in the " +
              ["", "first", "second", "third", "fourth"][city.moved.r] +
              " reign, when the river left it.",
          ),
        ]
      : []),
    ...(index === MEMPHIS && masonsAtWork()
      ? [make("div", "", "Its master masons are away, building for you.")]
      : []),
    ...(city.dug ? [make("div", "ill", "Its water runs in a canal named after " + city.dug.k + ".")] : []),
    ...(state.river && state.river.i === index
      ? [
          make(
            "div",
            "ill",
            state.river.dig ? "The river is leaving. They’re digging it out." : "The river is leaving.",
          ),
        ]
      : []),
    ...cityWorkFor(index, () => {
      if (state.q.length) {
        infoEl.hidden = true;
        runQueue();
      } else {
        showCityInfo(index, x, y);
      }
    }),
    button,
  );
  placePopup(infoEl, x, y);
}

export function showRuinInfo(index, x, y) {
  const place = CITIES[index];
  const city = state.cities[index];
  const infoEl = byId("info");
  const button = make("button", "goto", canSailTo(index) ? "Sail there anyway" : whyNoBoat(index));
  button.type = "button";
  button.disabled = !canSailTo(index);
  if (canSailTo(index)) {
    button.append(make("small", "", "Takes a month"));
  }
  button.onclick = () => {
    infoEl.hidden = true;
    sailTo(oldCitySpot(index), () => visitCity(index), index, 1);
  };
  infoEl.replaceChildren(
    make("h3", "", "Where " + place.n + " was"),
    make(
      "div",
      "",
      "The river left in the " +
        ["", "first", "second", "third", "fourth"][city.dead.r] +
        " reign, and after that everybody else did.",
    ),
    button,
  );
  placePopup(infoEl, x, y);
}

export async function showBuildingInfo(building, index, x, y) {
  const asked = ++popupsAsked;
  const picture = building.bare ? null : await readyWall(buildingWall(building, state.reign));
  if (busy || asked !== popupsAsked) {
    return; // the player has moved on to something else
  }
  const site = SITE_BY_ID[building.at];
  const infoEl = byId("info");
  const kind = BUILDINGS[building.type];
  infoEl.replaceChildren(
    ...(picture ? [picture] : []),
    make("h3", "", building.great ? GREATER_TEMPLE.name : kind.n),
    make(
      "div",
      "",
      site.n +
        ". " +
        (building.cut && !building.hacked
          ? "It has " + building.king + "’s name on it, over somebody else’s."
          : building.r === state.reign
            ? "You built it."
            : (building.hacked ? "Built" : "Built by " + building.king + ",") +
              " in the " +
              ["", "first", "second", "third", "fourth"][building.r] +
              " reign."),
    ),
    ...(!stillServes(building)
      ? []
      : building.type === "quay"
        ? [
            make(
              "div",
              siteHasWater(building.at) ? "" : "ill",
              siteHasWater(building.at)
                ? inUnits("Brings 1 gold every harvest.")
                : "It’s standing in sand. The nearest water is a good walk away.",
            ),
          ]
        : building.type === "fort"
          ? [make("div", "", "The army fights better for it.")]
          : []),
    ...(building.great ? [make("div", "", GREATER_TEMPLE.stones[building.stones])] : []),
    ...careFor(building, () => showBuildingInfo(building, index, x, y)),
    ...(building.bare
      ? [make("div", artisansThere() ? "" : "ill", SHARED.info[artisansThere() ? "going" : "waiting"])]
      : wallHistory(building)),
    ...(building.grudge
      ? [make("div", "ill", "Low on the back wall, somebody from Memphis has carved what they think of you.")]
      : []),
    ...lossStoneLines(building),
    ...decideLostTemple(building),
    buildingButton(building, index),
  );
  placePopup(infoEl, x, y);
}

// What is written on the stone that stands beside it.
function lossStoneLines({ at }) {
  const stone = stoneAt(at);
  return stone ? [make("div", "", LOSS_STONE.beside + " " + wordsOnStone(stone))] : [];
}

// Its keeper comes to talk about it.
function decideLostTemple(building) {
  if (!isDestroyed(building) || !canBeReached(building)) {
    return [];
  }
  const button = make("button", "goto", LOST_PANEL.decide);
  button.type = "button";
  button.append(make("small", "", LOST_PANEL[hasItsStone(building) ? "howAgain" : "how"]));
  button.onclick = () => {
    if (!busy) {
      byId("info").hidden = true;
      sound.sfx("page");
      showDialog(lostTemple(building)).then(runQueue);
    }
  };
  return [button];
}

export function showLossStoneInfo(stone, x, y) {
  const infoEl = byId("info");
  infoEl.replaceChildren(
    make("h3", "", LOSS_STONE.name),
    make("div", "", wordsOnStone(stone)),
    make(
      "div",
      "",
      stone.reign === state.reign ? LOSS_STONE.put : LOSS_STONE.putBy.replace("{by}", stone.by),
    ),
  );
  placePopup(infoEl, x, y);
}

// A statue that a pharaoh had put in a city.
export function showStatueInfo({ work }, x, y) {
  const { name, kind, giant, reign, king, was, turned, fallen } = work;
  const what = fill(CITY_STATUES[giant ? "giant" : kind === "pharaoh" ? "title" : kind], { pharaoh: king });
  const line = (text, look = "", facts = {}) => make("div", look, fill(text, facts));
  const infoEl = byId("info");
  infoEl.replaceChildren(
    make("h3", "", name || what),
    ...(name ? [line(what)] : []),
    reign === state.reign && !was
      ? line(CITY_STATUES.yours)
      : line(CITY_STATUES.by, "", { pharaoh: was ?? king }),
    ...(was ? [line(CITY_STATUES.was, "", { pharaoh: was })] : []),
    ...(turned ? [line(CITY_STATUES.turned, "ill")] : []),
    ...(fallen ? [line(CITY_STATUES.fallen, "ill")] : []),
  );
  placePopup(infoEl, x, y);
}

// The great statue outside Abydos.
export function showOsirisInfo(x, y) {
  const infoEl = byId("info");
  infoEl.replaceChildren(make("h3", "", CARE.osirisName), ...careFor(osiris(), () => showOsirisInfo(x, y)));
  placePopup(infoEl, x, y);
}

// Your own buildings can only be pulled down. For a forebear's, the scribe asks what you want done.
function buildingButton(building, index) {
  if (isForebears(building)) {
    const button = make("button", "goto", "Decide what happens to it");
    button.type = "button";
    button.onclick = () => {
      if (!busy) {
        byId("info").hidden = true;
        sound.sfx("page");
        showDialog(askAboutForebear(building)).then(runQueue);
      }
    };
    return button;
  }
  const button = make("button", "goto", "Pull it down");
  button.type = "button";
  button.append(
    make(
      "small",
      "",
      inUnits("Brings " + stoneFrom(building) + " stone and " + goldFrom(building) + " gold"),
    ),
  );
  let refused = 0;
  button.onclick = () => {
    if (!busy) {
      if (!refused) {
        refused = 1;
        button.firstChild.textContent = "Yes. Pull it down";
        return;
      }
      byId("info").hidden = true;
      const before = rememberEgypt();
      pullDownOwn(index);
      sound.sfx("heavy");
      refreshHud();
      noteChanges(before);
      showChanges();
    }
  };
  return button;
}

// What has been done to the walls since they were painted.
function wallHistory(building) {
  if (building.hacked) {
    return [
      make(
        "div",
        "ill",
        "The faces and the name are gone. " + building.hacked.k + " had them broken out for the gold.",
      ),
    ];
  }
  if (wallFading(building, state.reign)) {
    return [make("div", "", "Its paintings are fading.")];
  }
  return building.restored ? [make("div", "", building.restored.k + " had its paintings restored.")] : [];
}

export function showPlaceInfo(place, x, y) {
  const workplace = WORKPLACES[place];
  const infoEl = byId("info");
  const empty = isEmptyMine(place);
  infoEl.replaceChildren(
    make("h3", "", empty ? WINDOW.name : workplace.n),
    ...(empty ? [] : [make("div", "", inUnits(workplace.t))]),
    make(
      "div",
      "",
      empty
        ? ""
        : state.at[place] +
            " hundred here" +
            (workplace.safe
              ? ", water for " + workplace.safe + " hundred."
              : ", room for " + workplace.cap + ".") +
            (place === "old" ? inUnits(" About " + state.old + " stone left.") : ""),
    ),
  );
  const cost = place === "mine" && mineCost(state.at.mine);
  if (cost) {
    infoEl.append(make("div", "ill", inUnits(cost) + "."));
  }
  infoEl.append(...mineLines(place));
  if (place === "site" && state.site) {
    infoEl.append(make("div", "", estimateText() + "."));
    if (whoRaisesIt()) {
      infoEl.append(make("div", "", whoRaisesIt() + "."));
    }
  }
  if (townspeopleText(place)) {
    infoEl.append(make("div", "ill", townspeopleText(place) + "."));
  }
  if (crewText(place)) {
    infoEl.append(make("div", "", crewText(place) + "."));
  }
  if (place === shortHandedPlace()) {
    infoEl.append(make("div", "ill", shortHandedText() + "."));
  }
  if (!(state.away && state.away.king)) {
    const box = make("div", "r");
    const button = make("button", "", ordersGiven() ? "See your orders" : "Give the orders");
    button.type = "button";
    button.onclick = () => {
      infoEl.hidden = true;
      openWorkers();
    };
    box.append(button);
    infoEl.append(box);
    if (state.at[place]) {
      const button2 = make(
        "button",
        "goto",
        state.stand === place
          ? "You stood with them today"
          : monthsLeft()
            ? "Go and stand with them"
            : "No time left this season",
      );
      button2.type = "button";
      button2.disabled = !!state.stand || !monthsLeft() || busy;
      if (!state.stand && monthsLeft()) {
        button2.append(make("small", "", "Takes a month"));
      }
      button2.onclick = () => {
        infoEl.hidden = true;
        sound.sfx("drop");
        const line = standWith(place);
        if (line) {
          showDialog(line).then(runQueue);
        }
      };
      infoEl.append(button2);
    }
  }
  if (state.sick && state.at[place] && state.sick.eff < 1 && workRate(place) < 1) {
    infoEl.insertBefore(
      make(
        "div",
        "ill",
        "With " +
          state.sick.n +
          " about, they’re doing " +
          Math.round(workRate(place) * 100) +
          "% of a day’s work.",
      ),
      infoEl.children[3] || null,
    );
  }
  placePopup(infoEl, x, y);
}

function placePopup(popup, x, y) {
  popupsAsked++;
  byId("tip").hidden = true;
  popup.hidden = false;
  const bounds = popup.getBoundingClientRect();
  popup.style.left = Math.max(8, Math.min(screenWidth - bounds.width - 8, x - bounds.width / 2)) + "px";
  popup.style.top =
    (y - bounds.height - 22 > 84
      ? y - bounds.height - 22
      : Math.min(screenHeight - bounds.height - 10, y + 26)) + "px";
}
