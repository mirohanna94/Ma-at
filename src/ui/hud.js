// The bar at the top, the numbers on the map and the hint for what to do next.
import { drawFace } from "../art/faces.js";
import { showState } from "../art/show-state.js";
import { visit } from "../events/audiences.js";
import { canWalkThePalace } from "../events/palace.js";
import { enemyName } from "../invasion/enemies.js";
import { byId, make } from "../lib/dom.js";
import { heldPeople } from "../movement/people.js";
import { aCityIsFalling, isFallingNow } from "../movement/raid-clock.js";
import { hatesKing } from "../rules/cities.js";
import { FACTION_LEADER } from "../rules/factions.js";
import { DIG_NEEDED } from "../rules/river.js";
import { copperFound } from "../rules/metals.js";
import { isDry } from "../mines/mines.js";
import { WINDOW } from "../mines/text.js";
import { guessAt, storesAreCounted } from "../rules/papyrus.js";
import { state } from "../rules/state.js";
import { boatReady, monthNow, monthsLeft } from "../rules/time.js";
import { forecastHarvest, grainEaten, headcount, workResult } from "../rules/work.js";
import { sound } from "../sound/music.js";
import { homeName, nameTheHome } from "../palace/name.js";
import { amountOf, COIL, hundredsOfSacks, inUnits, unitOf } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { inWords } from "../text/childhood.js";
import { OATHS } from "../text/oaths.js";
import { BUILDINGS, SEASONS, WORKPLACES } from "../text/places.js";
import { showWhoWaits, whoIsStillThere } from "./at-the-door.js";
import { keepWallFresh } from "./court-visit.js";
import { carvedPerson, carvedWays, carveNames, carveSigns, inRegisters } from "./court-wall.js";
import { showDialog } from "./dialog.js";
import { openingWords } from "./first-morning.js";
import { drag } from "./map-input.js";
import { cityTags, placeTags } from "./map-tags.js";
import { newsSeen, setNewsSeen } from "./news.js";
import { courtOrder, kingLook, personFor, TITLES } from "./people.js";
import { busy, setBusy } from "./session.js";
import { fromThePalace } from "./sailing.js";
import { goToCourt, openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

export const YIELD_GLYPHS = {
  grain: "𓇢",
  stone: "𓊌",
  gold: "𓋞",
  wine: "𓇭",
};

function countMonths(months) {
  return ["no months", "one month", "two months", "three months", "four months"][months];
}

// Grain is shown in hundreds of sacks, and the rest in units of their own.
const inStore = (thing, amount) => (thing === "grain" ? hundredsOfSacks(amount) : amountOf(thing, amount));
const guessedAmount = (thing, amount) => guessAt(thing, Number(inStore(thing, amount).replaceAll(",", "")));
const guessText = (thing, amount) => "~" + guessedAmount(thing, amount).toLocaleString("en");

// What the words say when nobody has papyrus to keep count on.
function guessWords(thing, amount) {
  const guess = guessedAmount(thing, amount) * (thing === "grain" ? 100 : 1);
  return `Perhaps ${guess.toLocaleString("en")} ${unitOf(thing)} of ${thing}. It’s only a guess, because your scribes have no papyrus to keep count on.`;
}

// One thing in the top corner: its sign and how much there is. The words appear under a mouse, or after a tap.
function storeItem(thing, amount, words, low) {
  const box = make("div", low ? "low" : "");
  box.tabIndex = 0;
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", words);
  const paragraph = make("p");
  const guessed = thing !== "workers" && !storesAreCounted() && amount > 0;
  const shown = guessed
    ? guessText(thing, amount)
    : thing === "workers"
      ? String(amount)
      : inStore(thing, amount);
  paragraph.append(make("i", "hg", { ...YIELD_GLYPHS, workers: "𓀀" }[thing]), make("b", "", shown));
  if (thing === "grain") {
    paragraph.append(make("i", "hg coil", COIL));
  }
  box.append(paragraph, make("span", "", words));
  return box;
}

// They talk to you right there, in front of the wall, and you are still at court when they have gone. A pharaoh who is in a
// city sails home first.
export async function seeAtCourt(who) {
  if (state.port != null) {
    openSheet(null);
    await new Promise(fromThePalace);
    await goToCourt();
  }
  const scene = visit(who);
  if (!scene) {
    setBusy(false);
    refreshHud();
    return;
  }
  await showDialog(scene);
  if (state.childhood) {
    openSheet(null); // his father is waiting, and says what comes next
  }
  runQueue();
}

export function refreshHud() {
  const king = state.king;
  const seasonInfo = SEASONS[state.season];
  byId("kf").innerHTML = drawFace(kingLook(), state.king.ill || state.grain < 12 ? "hurt" : "calm");
  byId("kname").textContent = king.n;
  byId("when").textContent =
    seasonInfo.n + ", month " + monthNow() + ", year " + (state.year - king.start + 1);
  const oath = OATHS[king.oath];
  showLesson();
  byId("oath").textContent = oath
    ? (king.met ? "Oath kept: " : "Oath: ") +
      oath.s +
      (oath.need > 1 && !king.met ? " (" + king.done + " of " + oath.need + ")" : "")
    : "";
  const eaten = grainEaten();
  const extra = state.guests + (state.called || 0);
  const grainLeft = Math.max(0, state.grain - eaten + (state.season === 2 ? forecastHarvest() : 0));
  byId("res").replaceChildren(
    storeItem(
      "grain",
      state.grain,
      !storesAreCounted() && state.grain > 0
        ? guessWords("grain", state.grain) + " The coil of rope means a hundred sacks."
        : `${amountOf("grain", state.grain)} sacks of grain, and about ${amountOf("grain", grainLeft)} when this season is over. The coil of rope means a hundred sacks.`,
      grainLeft < 8,
    ),
    ...["stone", "gold", "wine"].map((thing) => {
      const amount = thing === "stone" ? state.stone : Math.floor(state[thing]);
      return storeItem(
        thing,
        amount,
        !storesAreCounted() && amount > 0
          ? guessWords(thing, amount)
          : `${amountOf(thing, amount)} ${unitOf(thing)} of ${thing}`,
      );
    }),
    storeItem(
      "workers",
      extra ? headcount() + " + " + extra + "00" : headcount(),
      extra ? "Workers, and those who are only here for this season" : "Workers",
    ),
  );
  const away = state.away && state.away.king;
  refreshNextStep();
  showWhoWaits();
  byId("cs").textContent = monthsLeft()
    ? "Each person takes a month at court. You have " +
      countMonths(monthsLeft()) +
      " left this season." +
      (courtOrder().some((who) => state.seen[who])
        ? " Whoever you’ve already seen has lost their paint."
        : "") +
      ` An evening in ${homeName()} takes no time.`
    : "There’s no time left this season.";
  const scrollLeft = byId("people").scrollLeft;
  const onTheWall = [];
  byId("people").replaceChildren(
    ...inRegisters(courtOrder(), (item, index) => {
      const person = personFor(item);
      const button = make("button", "pp" + (state.owe && FACTION_LEADER[state.owe] === item ? " ask" : ""));
      button.type = "button";
      button.style.setProperty("--i", index);
      button.disabled = !monthsLeft() || !!state.seen[item];
      const label = item.startsWith("kid")
        ? person.n
        : item === "queen" && state.king.f
          ? "Husband"
          : TITLES[item];
      const carved = carvedPerson(item, label, button.disabled);
      if (carved) {
        button.append(...carved.parts);
        onTheWall.push(carved);
      } else {
        // Without the pictures, the faces still work.
        button.innerHTML = drawFace(
          person.look,
          state.owe && FACTION_LEADER[state.owe] === item ? "hurt" : "calm",
        );
        button.append(label);
      }
      button.title = person.n + (person.r ? ", " + person.r : "");
      if (item.startsWith("kid") && state.heir === +item.slice(3)) {
        button.classList.add("heir");
      }
      if (item === "doctor" && state.king.ill && !button.disabled) {
        button.classList.add("ask");
      }
      button.onclick = () => {
        if (busy) {
          return;
        }
        sound.sfx("page");
        seeAtCourt(item);
      };
      return button;
    }),
  );
  byId("people").scrollLeft = scrollLeft;
  carveNames(onTheWall);
  byId("night").hidden = !!away || !!state.childhood;
  byId("night").disabled = !!state.out;
  byId("walk").hidden = !canWalkThePalace();
  const canSail = boatReady() && !away;
  byId("sail").hidden = !!state.childhood;
  byId("sail").disabled = !canSail;
  byId("sail").title = canSail ? "Choose a city to sail to" : "The boat stays docked for now";
  byId("toscribe").hidden = !!state.childhood;
  byId("walk").title = `${homeName()}, your palace`;
  byId("night").title = state.out ? "You’ve been out already" : "";
  carvedWays();
  carveSigns();
  keepWallFresh();
  for (const place in WORKPLACES) {
    const placeKey = placeTags[place];
    const place2 = state.at[place] || 0;
    const workplace = WORKPLACES[place];
    placeKey.hidden =
      (place === "old" && state.old <= 0 && !place2) ||
      (place === "site" && !state.site && !place2) ||
      (place === "copper" && !copperFound() && !place2) ||
      (place === "border" && !place2);
    placeKey.firstChild.textContent = place2;
    placeKey._n.textContent =
      place === "site" && state.site
        ? BUILDINGS[state.site.type].n
            .replace(/^A(n| pair of)? /, "")
            .replace(/^./, (letter) => letter.toUpperCase())
        : place === "canals" && state.river && state.river.dig
          ? "Digging at " +
            CITIES[state.river.i].n +
            ", " +
            Math.min(100, Math.round((state.river.work / DIG_NEEDED) * 100)) +
            "%"
          : (place === "mine" && isDry("gold")) || (place === "copper" && isDry("copper"))
            ? WINDOW.name
            : workplace.n;
    placeKey.classList.toggle("zero", !place2);
    refreshPlaceTag(place);
  }
  CITIES.forEach((place, index) => {
    const city = state.cities[index];
    cityTags[index].textContent = city.dead
      ? "Ruins of " + place.n
      : city.held && !isFallingNow(index)
        ? place.n + ", held by " + enemyName()
        : place.n;
    cityTags[index].classList.toggle("dead", !!city.dead);
    cityTags[index].classList.toggle("dry", !!(state.river && state.river.i === index));
    cityTags[index].classList.toggle("hot", city.stage === 2);
    cityTags[index].classList.toggle("hate", (!!city.held && !isFallingNow(index)) || hatesKing(city));
  });
  const news = state.log.length - newsSeen;
  if (news > 0 && !aCityIsFalling()) {
    setNewsSeen(state.log.length);
    state.log
      .slice(0, Math.min(4, news))
      .reverse()
      .forEach((entry) => {
        const paragraph = make("p", entry.k, inUnits(nameTheHome(entry.t)));
        byId("news").append(paragraph);
        setTimeout(() => paragraph.remove(), 9e3 + entry.t.length * 45);
      });
    while (byId("news").children.length > 2) {
      byId("news").firstChild.remove();
    }
  }
  sound.mode(state.away && state.away.king ? "war" : ["flood", "planting", "harvest"][state.season]);
  showState();
}

export function yieldText(result) {
  return result.v
    ? "+" +
        (result.u === "%" ? result.v + "% " : inUnits(`${result.v} ${result.u}`) + (result.t ? " " : "")) +
        result.t
    : /^(No stone|No boat|Under|Bare)/.test(result.t)
      ? result.t.replace(/, no work/, "")
      : "";
}

function refreshPlaceTag(place) {
  const placeKey = placeTags[place];
  const place2 = state.at[place] || 0;
  const carrying = heldPeople.on && drag;
  placeKey.classList.remove("gain", "bad");
  let text = "";
  if (carrying && place !== drag.from) {
    const room = WORKPLACES[place].cap - place2;
    const hands = Math.min(drag.n, room);
    if (hands <= 0) {
      text = "Full";
    } else {
      const result = workResult(place);
      const result2 = workResult(place, place2 + hands);
      const change = result2.v - result.v;
      text =
        change > 0
          ? yieldText({
              ...result2,
              v: change,
            })
          : result2.t === "No stone" || result2.t.startsWith("Under")
            ? result2.t
            : "No gain";
      if (change > 0) {
        placeKey.classList.add("gain");
      }
    }
  } else {
    const result = workResult(place);
    if (place2) {
      text = yieldText(result) || "Nothing";
    } else {
      const result2 = workResult(place, 1);
      text = result2.v
        ? yieldText({
            ...result2,
            t: result2.t === "at harvest" ? "" : result2.t,
          }) + " each"
        : /^(Under|Bare)/.test(result2.t)
          ? result2.t.replace(/, no work/, "")
          : "";
    }
    if (place2 && !result.v) {
      placeKey.classList.add("bad");
    }
  }
  placeKey._y.textContent = text;
}

// While he is still the pharaoh's son, the screen shows only what he has learned about, and only the button that the
// lesson is about can be pressed.
const STEPS = ["s1", "s2", "s3", "go"];

function showLesson() {
  const { childhood } = state;
  const shown = childhood?.shown;
  byId("res").hidden = !!shown && !shown.includes("grain");
  byId("res").classList.toggle("only-grain", !!shown && !shown.includes("stores"));
  STEPS.forEach(
    (step) => (byId(step).hidden = (!!shown && !shown.includes(step)) || (!!state.opening && step !== "s2")),
  );
  byId("steps").classList.toggle("only-court", !!state.opening);
  byId("res").classList.toggle("look-at-grain", childhood?.pointAt === "grain");
  byId("foot").hidden = !!childhood && !childhood.talking;
  byId("beside").hidden = !childhood;
  byId("foot").classList.toggle("lesson", !!childhood); // whoever teaches him stays on the screen
  byId("cl").hidden = !!childhood || (!!state.opening && !openingWords());
  byId("steps").hidden = !!childhood && !childhood.next;
  byId("bookb").hidden = !!childhood;
  byId("steps").classList.toggle("learning", !!childhood);
  if (childhood) {
    byId("kname").textContent = childhood.n;
    byId("when").textContent = SEASONS[state.season].n + ", you’re " + inWords(childhood.age);
  }
}

function refreshNextStep() {
  if (state.childhood) {
    const { next } = state.childhood;
    for (const step of STEPS) {
      byId(step).classList.toggle("next", step === next);
      // The workers can be moved again while a season is on.
      byId(step).disabled = step !== next && !(step === "s1" && next === "go");
      if (step !== "go") {
        byId(step).lastChild.textContent = "";
      }
    }
    return;
  }
  if (state.opening) {
    const words = openingWords();
    byId("cl").textContent = words;
    byId("s2").classList.toggle("next", !!words);
    byId("s2").disabled = false;
    byId("s2").lastChild.textContent = "";
    byId("whatnext").classList.toggle("waits", !!words);
    return;
  }
  byId("go").disabled = byId("s3").disabled = false;
  const away = state.away && state.away.king;
  const season = state.season;
  const months = monthsLeft();
  const barge = boatReady();
  const ill = state.king.ill && monthsLeft() && !state.seen.doctor;
  const next = away ? "go" : state.put !== state.turn && !ill ? "s1" : months ? "s2" : "go";
  byId("cl").textContent = away
    ? "You’re at war in the south."
    : ill
      ? "You’re ill. The doctor is waiting to see you."
      : next === "s1"
        ? [
            "The fields are under water. Where will your crews go this season?",
            "The farmers are planting. Where will your crews go this season?",
            "The farmers are bringing the harvest in. Where will your crews go?",
          ][season]
        : next === "s2"
          ? state.turn === 0
            ? "A season is four months. Spend each one at court or in a city."
            : state.turn === 3
              ? "Somebody’s always waiting to see you. After dark, you can slip out and hear what they don’t say."
              : state.turn === 5
                ? "Every city has its own god, and a temple where they keep count."
                : "You have " +
                  countMonths(months) +
                  (barge ? " for the court or a city." : " for the court.")
          : whoIsStillThere() || "Nothing else is waiting for you. Let the season pass.";
  byId("whatnext").classList.toggle("waits", next !== "go");
  for (const buttonId of ["s1", "s2", "s3", "go"]) {
    byId(buttonId).classList.toggle(
      "next",
      buttonId === next || (buttonId === "s3" && next === "s2" && barge),
    );
  }
  const advice = state.advice && personFor(state.advice);
  byId("s1").lastChild.textContent = state.put === state.turn ? "Sealed" : "The same as before";
  byId("s2").lastChild.textContent = months
    ? months + (months > 1 ? " months left" : " month left")
    : "No time left";
  byId("s3").lastChild.textContent = away ? "You’re at war" : barge ? "Boat ready" : "Boat stays docked";
  byId("s1").disabled = byId("s2").disabled = !!away;
}
