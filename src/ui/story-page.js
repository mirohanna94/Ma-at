// A full page of story with one button. `button` can also be a list of { glyph, n }: signs to choose from. Gives back which it was.
import { byId, make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { CONFESSIONS } from "../text/oaths.js";
import { carveHeading } from "./big-stone.js";
import { readyWall } from "./wall-picture.js";

export async function showPage(title, paragraphs, button, verdict, wall, other) {
  const picture = await readyWall(wall);
  return new Promise((done) => {
    const endcEl = byId("endc");
    const box = make("div", "t wall");
    const box2 = make("div", "p");
    box2.append(make("h2", "", title), ...paragraphs.filter(Boolean).map((item) => make("p", "", item)));
    if (verdict) {
      const list = make("ul");
      [
        ...verdict.bad.map((deed) => ["bad", CONFESSIONS[deed.k].m]),
        ...[...new Set(verdict.good.map((deed) => deed.k))].map((item) => [
          "good",
          {
            bought: "You paid for bread so that nobody would go without.",
            just: "You made the scales honest.",
            fed: "You opened the stores to people who were not yours to feed.",
            heard: "You gave a farmer back his donkeys.",
            mercy: "You let someone live who had tried to kill you.",
            names: "You had every name of the dead read out to you.",
            humble: "You built with what you had.",
            left: "You left a dead man his name.",
            restored: "You gave your forebears’ walls their colours back.",
            gave: "You let the governors keep more than you had to.",
            prayed: "You sat on the temple floor and were nobody’s pharaoh.",
            dug: "You dug for the men, and not for the gold.",
            sat: "You sat with strangers in the dark and listened.",
            carried: "You carried the ones who couldn’t walk.",
            unburied: "Nobody in your country was put in the ground without linen.",
            dug2: "You dug until the water came back.",
          }[item],
        ]),
      ]
        .filter((item) => item[1])
        .slice(0, 8)
        .forEach(([label, text]) => list.append(make("li", label, text)));
      box2.append(list);
    }
    const goOn = (which) => {
      endcEl.hidden = true;
      sound.sfx("page");
      done(which);
    };
    if (Array.isArray(button)) {
      const signs = make("div", "sealsigns");
      signs.append(
        ...button.map(({ glyph, n }, which) => {
          const sign = make("button", "sealsign");
          sign.type = "button";
          sign.append(make("i", "hg", glyph), make("span", "label", n));
          sign.onclick = () => goOn(which);
          return sign;
        }),
      );
      box2.append(signs);
    } else {
      const button2 = make("button", "big", button);
      button2.type = "button";
      button2.style.marginTop = "10px";
      button2.onclick = () => goOn();
      box2.append(button2);
    }
    // A quieter second way on.
    if (other) {
      const link = make("button", "lk", other.t);
      link.type = "button";
      link.onclick = () => {
        other.f();
        goOn();
      };
      box2.append(link);
    }
    box.append(make("div", "band"), ...(picture ? [picture] : []), box2, make("div", "band"));
    endcEl.replaceChildren(box);
    endcEl.hidden = false;
    carveHeading(endcEl);
  });
}
