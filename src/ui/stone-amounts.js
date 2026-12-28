// A list of amounts on a big stone, for any menu where the pharaoh decides how much. While you decide, every row has a minus
// and a plus. Once you say so be it, the signs are gone and the numbers are cut into the stone one after another.
// The look is in style.css, under "amounts on a stone". No menu uses it at the moment: see ideas/menus-in-stone/.
import { make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { carveWords } from "./big-stone.js";

const RED = [150, 40, 20];

//   rows     what can be given an amount: { key, name, most, hint: (amount) => "what it does" }
//   amounts  { key: number }, changed as the player presses
//   total    how much there is to share out
//   changed  called with what is left over, after every press and once at the start
// Put `element` on a stone that is already on the screen before calling `carve`, because the size of the letters has to be
// known. `open` takes the orders back again.
export function amountsOnStone({ rows, amounts, total, changed = () => {} }) {
  const element = make("div", "amounts");
  const left = () => total - rows.reduce((sum, { key }) => sum + amounts[key], 0);

  function rowFor({ key, name, most = total, hint }, carved) {
    const row = make("div", "amount");
    const label = make("div", "", name);
    const words = hint?.(amounts[key]);
    if (words) {
      label.append(make("em", "", words));
    }
    const number = make("b", "", amounts[key]);
    if (carved) {
      row.classList.toggle("nothing", !amounts[key]);
      row.append(label, number);
      return row;
    }
    const button = (sign, says, step, disabled) => {
      const press = make("button", "stays", sign);
      press.type = "button";
      press.setAttribute("aria-label", says + name);
      press.disabled = disabled;
      press.onclick = () => {
        amounts[key] += step;
        sound.sfx("pick");
        open();
      };
      return press;
    };
    row.append(
      label,
      button("−", "Less for ", -1, amounts[key] <= 0),
      number,
      button("+", "More for ", 1, left() <= 0 || amounts[key] >= most),
    );
    return row;
  }

  function open() {
    element.classList.remove("cut");
    element.replaceChildren(...rows.map((row) => rowFor(row, false)));
    changed(left());
  }

  function carve() {
    element.classList.add("cut");
    element.replaceChildren(...rows.map((row) => rowFor(row, true)));
    [...element.children].forEach((row, index) => {
      row.style.setProperty("--i", index);
      carveWords(row.querySelector("b"), { rgb: RED, keep: 1.2, fat: 0.03, lit: 1 });
    });
  }

  open();
  return { element, open, carve };
}
