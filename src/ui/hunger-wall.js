// The wall of a hungry year. Everybody who still has grain stands on it with their baskets, and the store at the bottom shows
// what is missing. You take baskets away, and what you took is cut out of the stone. The only number says what a basket stands for.
import { byId, make } from "../lib/dom.js";
import { GROUPS } from "../rules/hunger.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { basketMeans, STORE, WHO } from "../text/hunger.js";
import { carveHeading, makeStone } from "./big-stone.js";
import { standingFigure } from "./court-wall.js";
import { refreshHud } from "./hud.js";
import { say } from "./people.js";
import { setBusy } from "./session.js";
import { courtPicture, readyCourt } from "./wall-picture.js";

const FIGURES = { villages: "villager", gods: "priest", soldiers: "general", palace: "queen" };
const TIME_TO_SEE_IT = 1900;

let prepared = false;

function picture(name) {
  const drawn = make("img");
  drawn.alt = "";
  drawn.src = courtPicture(name)?.src ?? "court/" + name + ".webp";
  drawn.draggable = false;
  return drawn;
}

// A basket travels from one place on the wall to another.
function carryAcross(from, to) {
  if (window.__fast || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const flying = picture("basket");
  flying.className = "carried";
  flying.style.cssText = `left:${start.left}px;top:${start.top}px;width:${start.width}px`;
  document.body.append(flying);
  const move = `translate(${end.left - start.left}px, ${end.top - start.top}px) scale(${end.width / start.width})`;
  flying.animate([{ transform: "none" }, { transform: move }], {
    duration: 380,
    easing: "ease-in-out",
  }).onfinish = () => flying.remove();
}

export async function shareOutHunger(scene) {
  setBusy(true);
  byId("info").hidden = byId("tip").hidden = true;
  await readyCourt();
  const wall = byId("hunger");
  if (!prepared) {
    makeStone(wall, ".decide");
    prepared = true;
  }
  return new Promise((done) => {
    // Which baskets have been taken, for each group: [true, false, ...]
    const gone = Object.fromEntries(GROUPS.map((group) => [group, Array(scene.baskets[group]).fill(false)]));
    const countGone = (group) => gone[group].filter(Boolean).length;
    const inStore = () => GROUPS.reduce((sum, group) => sum + countGone(group), 0);

    const words = make("p", "says");
    words.setAttribute("aria-live", "polite");
    const speak = (text) => (words.textContent = inUnits(say(text)));
    const store = make("div", "baskets");
    const soBeIt = make("button", "decide big", "So be it");
    soBeIt.type = "button";
    const baskets = {};

    function press(group, index) {
      const button = baskets[group][index];
      const back = gone[group][index];
      if (!back && inStore() >= scene.short) {
        sound.sfx("page");
        speak(scene.words.TOO_MANY);
        return;
      }
      const spot = store.children[back ? inStore() - 1 : inStore()];
      gone[group][index] = !back;
      carryAcross(...(back ? [spot, button] : [button, spot]));
      sound.sfx(back ? "pick" : "drop");
      refresh();
      const full = inStore() === scene.short;
      speak(
        back
          ? scene.words.GIVING_BACK
          : scene.warn(group, countGone(group)) + (full ? " " + scene.words.FULL : ""),
      );
    }

    function refresh() {
      for (const group of GROUPS) {
        baskets[group].forEach((button, index) => {
          const taken = gone[group][index];
          button.classList.toggle("gone", taken);
          button.setAttribute("aria-pressed", String(taken));
        });
      }
      const filled = inStore();
      [...store.children].forEach((spot, index) => spot.classList.toggle("filled", index < filled));
      store.setAttribute("aria-label", `${filled} of ${scene.short} baskets`);
      soBeIt.disabled = filled < scene.short;
    }

    const registers = GROUPS.map((group) => {
      const register = make("div", "gives");
      const row = make("div", "baskets");
      baskets[group] = gone[group].map((taken, index) => {
        const button = make("button", "basket");
        button.type = "button";
        button.setAttribute("aria-label", "A basket of grain from " + WHO[group].toLowerCase());
        button.append(picture("basket"), picture("basket-gone"));
        button.onclick = () => press(group, index);
        return button;
      });
      row.append(...baskets[group]);
      const side = make("div");
      side.append(make("h3", "", WHO[group]), row);
      register.append(standingFigure(FIGURES[group], "hunger") || make("span", "niche"), side);
      return register;
    });

    for (let index = 0; index < scene.short; index++) {
      const spot = make("span", "basket");
      spot.append(picture("basket"), picture("basket-bare"));
      store.append(spot);
    }
    store.setAttribute("role", "img");
    const storeRow = make("div", "store");
    storeRow.append(make("h3", "", STORE), store, make("p", "means", basketMeans(scene.sacks)));

    const close = (decide) => {
      const answer = decide();
      wall.hidden = true;
      wall.classList.remove("settled");
      refreshHud();
      done(answer);
    };
    soBeIt.onclick = () => {
      // The people who gave stay on the wall as they are now, so let the pharaoh see it.
      wall.classList.add("settled");
      sound.sfx("heavy");
      const taken = Object.fromEntries(GROUPS.map((group) => [group, countGone(group)]));
      setTimeout(() => close(() => scene.take(taken)), window.__fast ? 5 : TIME_TO_SEE_IT);
    };
    const choices = make("div", "choices");
    choices.append(soBeIt);
    if (scene.canBuy()) {
      const buy = make("button", "decide lk", "Take nobody’s, and send for grain ships");
      buy.type = "button";
      buy.append(make("small", "", inUnits(`${scene.price} gold`)));
      buy.onclick = () => close(scene.buy);
      choices.append(buy);
    }
    if (scene.crowns?.ok()) {
      const melt = make("button", "decide lk", scene.crowns.t);
      melt.type = "button";
      melt.append(make("small", "", inUnits(scene.crowns.sub)));
      melt.onclick = () => close(scene.crowns.f);
      choices.append(melt);
    }

    const stone = make("div", "t");
    const page = make("div", "p");
    const heading = make("h2", "", "Whose grain will you take?");
    heading.id = "hungerq";
    const register = make("div", "registers");
    register.append(...registers);
    page.append(heading, words, register, storeRow, choices);
    stone.append(make("div", "band"), page, make("div", "band"));
    wall.replaceChildren(stone);
    speak(scene.text);
    refresh();
    wall.hidden = false;
    wall.scrollTop = 0;
    carveHeading(wall);
    sound.sfx("heavy");
  });
}
