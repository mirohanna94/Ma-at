// The stone where the player gives the palace another name. It opens from the name that hangs over the rooms (src/ui/palace.js).
import { byId, make } from "../lib/dom.js";
import { FIRST_NAME, homeName, LONGEST_NAME, renameHome } from "../palace/name.js";
import { sound } from "../sound/music.js";
import { NAMING } from "../text/palace.js";
import { carveHeading, makeStone } from "./big-stone.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";

const stone = () => byId("naming");

export function showHomeName() {
  byId("palace-name").textContent = homeName();
  byId("pname").replaceChildren(make("span", "", homeName()), make("small", "", NAMING.rename));
}

function close() {
  stone().hidden = true;
  byId("pname").focus({ preventScroll: true });
}

function giveName(name) {
  renameHome(name);
  showHomeName();
  refreshHud();
  saveGame();
  close();
}

function open() {
  const field = make("input");
  field.type = "text";
  field.maxLength = LONGEST_NAME;
  field.value = homeName();
  field.autocomplete = "off";
  field.spellcheck = false;
  field.setAttribute("aria-label", NAMING.ask);
  const button = (text, className, act) => {
    const made = make("button", className, text);
    made.type = "button";
    made.onclick = act;
    return made;
  };
  const accept = button(NAMING.accept, "big", () => giveName(field.value));
  field.onkeydown = (event) => event.key === "Enter" && accept.click();
  const inside = make("div", "p");
  inside.append(
    make("h2", "", NAMING.ask),
    make("p", "", NAMING.why),
    field,
    accept,
    ...(homeName() === FIRST_NAME
      ? [button(NAMING.leave, "lk", close)]
      : [button(NAMING.first, "lk", () => giveName(FIRST_NAME))]),
  );
  const box = make("div", "t wall");
  box.append(make("div", "band"), inside, make("div", "band"));
  stone().replaceChildren(box);
  stone().hidden = false;
  carveHeading(stone());
  field.select();
}

export function setUpHomeName() {
  makeStone(stone());
  // While somebody types, the letters don't turn the map, and Escape closes only this stone.
  stone().addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Escape") {
      close();
    }
  });
  byId("pname").onclick = () => {
    sound.sfx("page");
    open();
  };
}
