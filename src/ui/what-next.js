// The bar at the bottom can be put away with a click, so that it doesn't cover Egypt. A small stone is left of it, which brings it
// back. On a computer it stays as the player left it. On a phone it covers too much, so it begins put away, and goes away again
// once a step is chosen or the map is touched. What is said about all of Egypt, from far away, opens from a stone as well.
import { byId } from "../lib/dom.js";
import { sound } from "../sound/music.js";

const small = matchMedia("(max-width: 760px), (max-height: 480px)");
const AWAY = "maat-bar-away";
const wasPutAway = () => {
  try {
    return !!localStorage.getItem(AWAY);
  } catch {
    return false;
  }
};
function remember(away) {
  try {
    if (away) {
      localStorage.setItem(AWAY, "1");
    } else {
      localStorage.removeItem(AWAY);
    }
  } catch {
    // Without a store it opens again next time.
  }
}

function open(box, button, is) {
  byId(box).classList.toggle("open", is);
  byId(button).setAttribute("aria-expanded", String(is));
}
const showBar = (is) => {
  open("foot", "whatnext", is);
  byId("whatnext").setAttribute("aria-label", is ? "Put this away" : "What next?");
};
const showRealm = (is) => {
  open("realm", "realmopen", is);
  byId("realmopen").setAttribute("aria-label", is ? "Put this away" : "Your Egypt");
};
const closeRealm = () => byId("realm").classList.contains("lesson") || showRealm(false);
const foldOnPhones = () => small.matches && showBar(false);

export function setUpWhatNext() {
  const asItWas = () => showBar(!small.matches && !wasPutAway());
  asItWas();
  small.addEventListener("change", asItWas);
  byId("whatnext").onclick = () => {
    const is = !byId("foot").classList.contains("open");
    sound.sfx("page");
    byId("info").hidden = true;
    showBar(is);
    if (!small.matches) {
      remember(!is);
    }
  };
  byId("realmopen").onclick = () => {
    sound.sfx("page");
    showRealm(!byId("realm").classList.contains("open"));
  };
  byId("steps").addEventListener("click", (event) => event.target.closest("button") && foldOnPhones());
  byId("c").addEventListener("pointerdown", () => {
    foldOnPhones();
    closeRealm();
  });
  addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      foldOnPhones();
      closeRealm();
    }
  });
}
