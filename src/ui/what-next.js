// The bar at the bottom covers too much of a phone. There it is folded away into a small stone, which brings it up when it is
// pressed. Wider screens always show the bar. Which screens are small is decided in style.css, under #whatnext.
import { byId } from "../lib/dom.js";
import { sound } from "../sound/music.js";

const isOpen = () => byId("foot").classList.contains("open");

function showBar(open) {
  byId("foot").classList.toggle("open", open);
  byId("whatnext").setAttribute("aria-expanded", String(open));
}

export function setUpWhatNext() {
  byId("whatnext").onclick = () => {
    sound.sfx("page");
    byId("info").hidden = true;
    showBar(!isOpen());
  };
  // Choosing a step, touching the map or pressing Escape folds it away again.
  byId("steps").addEventListener("click", (event) => event.target.closest("button") && showBar(false));
  byId("c").addEventListener("pointerdown", () => showBar(false));
  addEventListener("keydown", (event) => event.key === "Escape" && showBar(false));
}
