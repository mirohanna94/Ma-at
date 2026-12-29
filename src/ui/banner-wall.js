// The season's work, on the four stones in the court. Every crew is a banner with the sign of its city. They all stand in
// the field at the bottom, where people farm and work at their own trades, and the pharaoh moves them onto a stone, which
// has a place for each job. A banner can be dragged, or tapped and then the place tapped.
import { byId, make } from "../lib/dom.js";
import {
  bannerSize,
  cityCrews,
  citiesSendingTribute,
  cityName,
  crewsAt,
  crewsOf,
  FULL_CREW,
  hungryCrewAt,
  inAList,
  madeAtHome,
  MARCHING,
  paysFromHome,
  sendsTribute,
  skillAt,
  tradeOf,
} from "../rules/city-crews.js";
import { crewPlacesNow, crewResult, estimateText, harvestBecauseOfHome, sendCrew } from "../rules/orders.js";
import { quarrelAt } from "../rules/quarrels.js";
import { state } from "../rules/state.js";
import { guildTasksNow, isGuildTask, whyNotTo } from "../guilds/guild-tasks.js";
import { NOT_THERE, TASKS } from "../guilds/guild-tasks-text.js";
import { isShop } from "../rules/workshops.js";
import { stoneComing } from "../rules/stone-boats.js";
import { crewCost, handsAt, stoneFrom, shortHandedPlace, shortHandedText } from "../rules/work.js";
import { homeOfGod } from "../gods/faith.js";
import { sound } from "../sound/music.js";
import { amountOf, inUnits, unitOf } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import {
  EMBLEMS,
  FIELD,
  FOREMAN_SAYS,
  OPINIONS,
  PAYS_TAX,
  PAYS_TRIBUTE,
  PICK_A_PLACE,
  SHORT_OF_PEOPLE,
} from "../text/city-crews.js";
import { CREW_WORK } from "../text/orders.js";
import { SHOP_WORK } from "../text/metals.js";
import { BUILDINGS } from "../text/places.js";
import { STONES } from "../text/agendas.js";
import { carveText } from "./carving.js";
import {
  isInView,
  isNarrow,
  lineOf,
  lookAt,
  setUpStones,
  showStones,
  stepBack,
  stepCloser,
  stonesShown,
} from "./court-stones.js";
import { personFor } from "./people.js";
import { followStones } from "./stones-visit.js";
import { yieldText } from "./hud.js";
import { taskLines, taskName } from "./guild-task-lines.js";
import { craftText, shopLines, shopsNow } from "./workshop-lines.js";
import { coils } from "./workers-sheet.js";

const RED = [150, 40, 20];
const BROWN = [120, 62, 28];
const FAR_ENOUGH = 7; // pixels before a press becomes a drag
const TIME_TO_TURN = 450; // a banner held over a stone at the side brings that stone into view

// The people of a crew, as the Egyptians wrote them, carved beside their banner.
const PEOPLE_AT = { barracks: "\u{1300E}" };
const AT_WORK = "\u{13028}";

let picked = null; // the crew whose banner is in the pharaoh's hand
let afterMove = () => {};

const nameOf = (place) =>
  place === "site"
    ? "Build " + BUILDINGS[state.site.type].n.replace(/^A/, "a")
    : isGuildTask(place)
      ? taskName(place)
      : (CREW_WORK[place] ?? SHOP_WORK[place]);
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);

export function putDown() {
  picked = null;
}

export function showWall(carved) {
  if (carved) {
    picked = null;
  }
  let count = 0;
  const banners = (crews) => crews.map((crew) => banner(crew, carved, count++));
  const open = [...crewPlacesNow(), ...shopsNow(), ...(state.childhood ? [] : guildTasksNow())];
  byId("work").classList.toggle("choosing", !!picked);
  showStones((index) => {
    const places = STONES[index].places.filter((place) => open.includes(place));
    return places.map((place) => job(place, banners(crewsOf(place)), carved, places.length === 1));
  });
  showField(carved);
  if (carved) {
    for (const emblem of byId("steles").querySelectorAll(".emblem")) {
      carveText(emblem, { rgb: RED, keep: 1.2, fat: 0.02, lit: 1, mid: true });
    }
    for (const person of byId("steles").querySelectorAll(".crowd b")) {
      carveText(person, { rgb: BROWN, keep: 0.9, fat: 0.02, lit: 1 });
    }
  }
}

function banner(crew, carved, index) {
  const { n } = tradeOf(crew);
  const button = make("button", "banner stays");
  button.type = "button";
  button.dataset.crew = crew.id;
  button.disabled = carved;
  button.style.setProperty("--i", index);
  button.style.setProperty("--god", CITIES[homeOfGod(crew.city)].flag);
  button.setAttribute("aria-pressed", String(picked === crew));
  button.setAttribute("aria-label", `${cityName(crew)}, ${n}`);
  button.append(make("i", "cloth"), make("span", "emblem", EMBLEMS[CITIES[crew.city].id]), cityName(crew));
  // Two crews of one city can have different trades.
  const twins = cityCrews().filter((other) => other.city === crew.city);
  if (twins.some((other) => tradeOf(other).n !== n)) {
    button.append(make("em", "", n));
  }
  button.title = tradeOf(crew).note;
  // The fewer they are, the smaller their banner.
  button.style.setProperty("--people", bannerSize(crew));
  return button;
}

function job(place, banners, carved, only) {
  const box = make("div", "job");
  box.dataset.place = place;
  box.classList.toggle("only", only);
  box.classList.toggle("nobody", !banners.length);
  box.classList.toggle("suits", !!picked && skillAt(picked, place) === "best");
  const [roomy, tight] = roomForBanners(only);
  box.classList.toggle("many", banners.length > roomy);
  box.classList.toggle("crowded", banners.length > tight);
  const heading = make("h4", "", nameOf(place));
  if (!carved) {
    const price = make("small", "price");
    price.append(...coils(crewCost(place)), banners.length ? " for one more" : " a season");
    heading.append(" ", price);
  }
  const stand = make("div", "stand");
  stand.append(
    ...banners.flatMap((one) => [one, ...(banners.length < 3 ? [crowd(place, banners.length)] : [])]),
  );
  const words = make("div", "comes");
  words.append(...whatComesOfIt(place));
  box.append(heading, stand, words);
  return box;
}

// How many banners fit at their full size, and how many when they stand closer.
function roomForBanners(only) {
  const stones = stonesShown();
  if (isNarrow()) {
    return stones === 1 ? (only ? [4, 8] : [2, 3]) : stones === 2 ? (only ? [1, 4] : [0, 0]) : [0, 0];
  }
  return only ? [6, 12] : stones === 1 ? [4, 7] : stones === 2 ? [3, 5] : [1, 2];
}

function crowd(place, crews) {
  const people = make("span", "crowd");
  people.setAttribute("aria-hidden", "true");
  const room = isNarrow() ? 2 : stonesShown() === 1 ? 4 : 3;
  for (let count = 0; count < Math.max(1, Math.floor(room / crews) - (crews - 1)); count++) {
    people.append(make("b", "", PEOPLE_AT[place] ?? AT_WORK));
  }
  return people;
}

// What you'd see of it: the work itself, how good the people are, and who dies.
function whatComesOfIt(place) {
  if (isShop(place)) {
    return shopLines(place);
  }
  if (isGuildTask(place)) {
    return taskLines(place);
  }
  if (!crewsAt(place)) {
    return [];
  }
  const { result, cost } = crewResult(place);
  const done = place === "site" && result.t !== "No stone" ? estimateText() : yieldText(result);
  const lines = [make("small", "gain", done || "Nothing yet")];
  if (place === "quarry") {
    const { waits } = stoneComing(stoneFrom(handsAt("quarry")));
    if (waits >= 0.1) {
      lines.push(make("small", "cost", `${inUnits(`${waits} stone`)} will wait for a boat`));
    }
  }
  if (quarrelAt(place)) {
    lines.push(make("small", "cost", "Two of these crews are fighting"));
  }
  if (hungryCrewAt(place)) {
    lines.push(make("small", "cost", "One crew is hungry"));
  }
  if (place === shortHandedPlace()) {
    lines.push(make("small", "cost", shortHandedText()));
  }
  if (cost) {
    lines.push(make("small", "cost", inUnits(cost)));
  }
  return lines;
}

// Where a banner has been taken out, the wheat is left standing.
function showField(carved) {
  const field = byId("field");
  const scrolled = field.querySelector(".stand")?.scrollLeft;
  const crews = cityCrews().filter((crew) => !state.cities[crew.city].held);
  const atHome = crews.filter((crew) => !crew.place);
  field.dataset.place = "";
  field.className = [!atHome.length && "bare", state.season === 0 && "water"].filter(Boolean).join(" ");
  const stand = make("div", "stand");
  stand.append(
    ...crews.map((crew, index) => {
      const plot = make("div", "plot" + (crew.place ? " left" : ""));
      plot.append(crew.place ? cityName(crew) : banner(crew, carved, index));
      return plot;
    }),
  );
  const words = make("p", "", "");
  words.append(make("b", "", FIELD.title), ". ");
  if (atHome.length) {
    const [before, after] = FIELD.tax.split("{things}");
    words.append(before, ...homeAmounts(madeAtHome()), after);
    const cities = citiesSendingTribute();
    if (cities.length) {
      words.append(
        " " + fill(FIELD[cities.length > 1 ? "tributes" : "tribute"], { cities: inAList(cities) }),
      );
    }
    const harvest = harvestBecauseOfHome();
    if (harvest) {
      words.append(" The harvest will be ", ...coils(harvest), " bigger because they’re there.");
    }
  } else {
    words.append(FIELD.empty);
  }
  field.replaceChildren(words, stand);
  stand.scrollLeft = scrolled || 0;
}

// "8 𓍢 of grain, 6 deben of gold and 25 jars of wine"
function homeAmounts(things) {
  const made = Object.entries(things).filter(([, amount]) => amount > 0);
  return made.flatMap(([thing, amount], index) => [
    index ? (index === made.length - 1 ? " and " : ", ") : "",
    ...(thing === "grain" ? coils(amount) : [amountOf(thing, amount) + " " + unitOf(thing)]),
    " of " + thing,
  ]);
}

const inWords = (things) =>
  inAList(
    Object.entries(things).map(
      ([thing, amount]) => `${amountOf(thing, amount)} ${unitOf(thing)} of ${thing}`,
    ),
  );

// Who they are, in the words of somebody at court. The pharaoh never sees a number for what they think.
function aboutCrew(crew) {
  const { n, note, homeNote } = tradeOf(crew);
  const missing = Math.round((FULL_CREW - crew.men) / 10) * 10;
  return [
    `The ${n} of ${cityName(crew)}. ${note}.`,
    fill(sendsTribute(crew) ? PAYS_TRIBUTE : PAYS_TAX, {
      home: homeNote,
      things: inWords(paysFromHome(crew)),
    }),
    fill(OPINIONS.find(([below]) => crew.love < below)[1], { n: crew.foreman.n }),
    craftText(crew),
    missing ? fill(SHORT_OF_PEOPLE, { dead: missing }) : "",
    PICK_A_PLACE,
  ]
    .filter(Boolean)
    .join(" ");
}

function whatHeSays(crew, place, index) {
  const { n } = tradeOf(crew);
  const skill = place && skillAt(crew, place);
  const words = !place
    ? FOREMAN_SAYS.home
    : crew.love < 30
      ? FOREMAN_SAYS.unhappy
      : crew.guild && skill !== "best"
        ? fill(FOREMAN_SAYS.proud[index % 2], { trade: n })
        : skill === "other"
          ? fill(FOREMAN_SAYS.other[place], { trade: n })
          : FOREMAN_SAYS[skill][index % 2];
  return `${crew.foreman.n} of ${cityName(crew)}: “${words}”`;
}

function moveTo(crew, place) {
  picked = null;
  if ((crew.place || "") === place) {
    afterMove(aboutCrew(crew).replace(PICK_A_PLACE, "").trim(), place || "home");
    return;
  }
  const whyNot = isGuildTask(place) && whyNotTo(crew, place);
  if (whyNot) {
    afterMove(NOT_THERE[whyNot] + (whyNot === "nothing" ? TASKS[place].nothing : ""), crew.place || "home");
    return;
  }
  sendCrew(crew, place || null);
  sound.sfx("drop");
  afterMove(whatHeSays(crew, place, state.turn + crew.id), place || "home");
}

const crewOfButton = (button) => cityCrews().find((crew) => crew.id === +button.dataset.crew);
const placeUnder = (x, y) => {
  const place = document.elementFromPoint(x, y)?.closest("[data-place]");
  return place?.closest(".aside") ? null : place;
};
const stoneAside = (x, y) => document.elementFromPoint(x, y)?.closest(".stele.aside")?.dataset.stone;

// `changed` is told what to say each time something has moved, and where to: "picked", "home" or a workplace.
export function setUpWall(changed) {
  afterMove = changed;
  const wall = byId("work");
  setUpStones(() => {
    if (!wall.hidden) {
      showWall(wall.classList.contains("given"));
      followStones();
    }
  });

  wall.addEventListener("click", (event) => {
    const { target } = event;
    const stele = target.closest(".stele");
    const looks = target.closest(".looks");
    if (looks && !stele.classList.contains("aside")) {
      changed(`${personFor(looks.dataset.who).n}: “${lineOf(looks.dataset.who)}”`);
      return;
    }
    if (stele && !isInView(+stele.dataset.stone)) {
      lookAt(stonesShown(), +stele.dataset.stone);
      return;
    }
    const button = target.closest(".banner");
    const place = target.closest("[data-place]");
    if (!picked && !button) {
      if (stele) {
        stepCloser(+stele.dataset.stone);
      } else if (target.closest("#room") && !target.closest("button")) {
        stepBack();
      } else if (isNarrow() && target.closest("#field")) {
        changed(byId("field").querySelector("p").textContent);
      }
      return;
    }
    if (wall.classList.contains("given")) {
      return;
    }
    if (button && !picked) {
      const crew = crewOfButton(button);
      if (crew.place !== MARCHING) {
        picked = crew;
        changed(aboutCrew(crew), "picked");
      }
    } else if (picked && place) {
      moveTo(picked, place.dataset.place);
    }
  });

  wall.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".banner");
    if (!button || button.disabled || event.button) {
      return;
    }
    const crew = crewOfButton(button);
    const { width, height, left, top } = button.getBoundingClientRect();
    let flying = null;
    let over = null;
    let aside;
    let turning = 0;
    const move = ({ clientX: x, clientY: y, pointerId }) => {
      if (pointerId !== event.pointerId) {
        return;
      }
      if (!flying) {
        if (Math.hypot(x - event.clientX, y - event.clientY) < FAR_ENOUGH || crew.place === MARCHING) {
          return;
        }
        flying = button.cloneNode(true);
        flying.classList.add("flying");
        flying.style.width = width + "px";
        flying.style.height = height + "px";
        document.body.append(flying);
        button.classList.add("lifted");
        picked = null;
        sound.sfx("pick");
      }
      flying.style.left = left + x - event.clientX + "px";
      flying.style.top = top + y - event.clientY + "px";
      over?.classList.remove("over");
      over = placeUnder(x, y);
      over?.classList.add("over");
      const stone = stoneAside(x, y);
      if (stone !== aside) {
        aside = stone;
        clearTimeout(turning);
        if (stone) {
          turning = setTimeout(() => lookAt(stonesShown(), +stone), TIME_TO_TURN);
        }
      }
    };
    const finish = ({ type, pointerId }) => {
      if (pointerId !== event.pointerId) {
        return;
      }
      clearTimeout(turning);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", finish);
      removeEventListener("pointercancel", finish);
      if (!flying) {
        return;
      }
      flying.remove();
      button.classList.remove("lifted");
      over?.classList.remove("over");
      // The click that ends a drag isn't a tap.
      const swallow = (click) => click.stopPropagation();
      wall.addEventListener("click", swallow, true);
      setTimeout(() => {
        wall.removeEventListener("click", swallow, true);
        if (over?.isConnected && type === "pointerup") {
          moveTo(crew, over.dataset.place);
        }
      });
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", finish);
    addEventListener("pointercancel", finish);
  });
}
