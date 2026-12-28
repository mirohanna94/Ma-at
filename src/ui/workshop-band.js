// The specialists' part of the workers' wall: crews who refine gold, make weapons, make papyrus or weave in their own city. They stay there
// until the pharaoh takes them out, so they are kept apart from the season's orders.
import { byId, make } from "../lib/dom.js";
import { cityName, crewsOf } from "../rules/city-crews.js";
import {
  copperFound,
  copperWaiting,
  inHundreds,
  loadsOnTheRiver,
  metalIn,
  qualityOf,
  shopMakes,
  weapons,
} from "../rules/metals.js";
import {
  lessFlax,
  linenGoesTo,
  linenMade,
  linenOnTheWay,
  sendLinenTo,
  WHO_IT_IS_FOR,
} from "../rules/linen.js";
import { papyrusMade, papyrusOnTheWay, seasonsOfPapyrus } from "../rules/papyrus.js";
import { state } from "../rules/state.js";
import { isShop, SHOPS, shopSkill } from "../rules/workshops.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { LINEN_SHOP } from "../text/linen.js";
import { PAPYRUS_SHOP } from "../text/papyrus.js";
import { sound } from "../sound/music.js";
import { saveGame } from "./saves.js";
import { CRAFT_SKILL, SHOPS as WORDS, WHEN } from "../text/metals.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const inBars = (metal, amount) => `${amountOf(metal, amount)} ${unitOf(metal)} of ${metal}`;

export const shopsNow = () =>
  Object.keys(SHOPS).filter((shop) => shop !== "smithy" || copperFound() || crewsOf(shop).length);

// `pocket` draws one place with its banners, as for every other job.
export function showWorkshops(pocket, carved) {
  const band = byId("workshops");
  band.hidden = !!state.childhood;
  if (band.hidden) {
    return;
  }
  const words = make("p");
  words.append(make("b", "", WORDS.title), ". ", carved ? "" : WORDS.about);
  const shops = make("div", "shops");
  shops.append(...shopsNow().map((shop) => pocket(shop)));
  // Once the orders are carved, only the shops with somebody in them are left.
  band.classList.toggle("nobody", carved && !shopsNow().some((shop) => crewsOf(shop).length));
  band.replaceChildren(words, shops, ...(crewsOf("looms").length ? [whoTheLinenIsFor()] : []));
}

// Where the metal is, and what will come of it.
export function shopLines(shop) {
  if (shop === "scrolls") {
    return papyrusLines();
  }
  if (shop === "looms") {
    return linenLines();
  }
  const metal = SHOPS[shop];
  const crews = crewsOf(shop);
  const line = (text, kind = "") => make("small", kind, text);
  const lines = [];
  if (!crews.length) {
    lines.push(
      line(
        metal === "copper" && copperWaiting()
          ? fill(WORDS.waiting, { things: inBars(metal, copperWaiting()) })
          : WORDS[shop + "Empty"],
      ),
    );
  }
  for (const city of new Set(crews.map((crew) => crew.city))) {
    const name = cityName({ city });
    const coming = loadsOnTheRiver().filter((load) => load.metal === metal && load.to === city);
    const there = metalIn(city, metal);
    if (there) {
      lines.push(line(fill(WORDS.there, { things: inBars(metal, there), city: name })));
    }
    for (const load of coming) {
      lines.push(
        line(fill(WORDS.coming, { things: inBars(metal, load.n), city: name, when: WHEN[load.months] })),
      );
    }
    if (!there && !coming.length) {
      lines.push(line(`${name}: ${fill(WORDS.nothing, { metal }).toLowerCase()}`));
    }
  }
  const made = crews.reduce((sum, crew) => sum + shopMakes(crew).made, 0);
  if (made) {
    lines.push(
      line(metal === "gold" ? `+${inBars(metal, made)}` : `+weapons for ${inHundreds(made)} men`, "gain"),
    );
  }
  const { men, q } = weapons();
  if (shop === "smithy" && men >= 1) {
    lines.push(line(fill(WORDS.armed, { quality: qualityOf(q), men: inHundreds(men) })));
  }
  return lines;
}

function papyrusLines() {
  const line = (text, kind = "") => make("small", kind, text);
  const crews = crewsOf("scrolls");
  const seasons = seasonsOfPapyrus();
  const made = crews.reduce((sum, crew) => sum + papyrusMade(crew), 0);
  return [
    ...(crews.length ? [] : [line(PAPYRUS_SHOP.empty)]),
    line(fill(PAPYRUS_SHOP.left[Math.min(2, seasons)], { seasons }), seasons ? "" : "cost"),
    ...papyrusOnTheWay().map((load) =>
      line(fill(PAPYRUS_SHOP.coming, { things: inRolls(load.n), when: WHEN[load.months] })),
    ),
    ...(made ? [line(fill(PAPYRUS_SHOP.gain, { things: inRolls(made) }), "gain")] : []),
  ];
}
function linenLines() {
  const line = (text, kind = "") => make("small", kind, text);
  const crews = crewsOf("looms");
  const made = crews.reduce((sum, crew) => sum + linenMade(crew), 0);
  return [
    ...(crews.length ? [] : [line(LINEN_SHOP.empty)]),
    ...(state.linen ? [line(fill(LINEN_SHOP.have, { things: inBars("linen", state.linen) }))] : []),
    ...linenOnTheWay().map((load) =>
      line(fill(LINEN_SHOP.coming, { things: inBars("linen", load.n), when: WHEN[load.months] })),
    ),
    ...(crews.length && lessFlax() ? [line(LINEN_SHOP.barley, "cost")] : []),
    ...(made ? [line(fill(LINEN_SHOP.gain, { things: inBars("linen", made) }), "gain")] : []),
  ];
}

// Three carved choices. It holds until the pharaoh changes it.
function whoTheLinenIsFor() {
  const row = make("div", "linen-for");
  row.append(make("p", "", LINEN_SHOP.whoFor));
  for (const goal of WHO_IT_IS_FOR) {
    const [name, about] = LINEN_SHOP.goes[goal];
    const button = make("button", "", name);
    button.type = "button";
    button.setAttribute("aria-pressed", String(goal === linenGoesTo()));
    button.append(make("small", "", about));
    button.onclick = () => {
      sendLinenTo(goal);
      sound.sfx("drop");
      saveGame();
      row.replaceWith(whoTheLinenIsFor());
    };
    row.append(button);
  }
  return row;
}

const inRolls = (amount) => `${amountOf("papyrus", amount)} ${unitOf("papyrus")}`;

// How good a crew is at the trade it works at now.
export const craftText = (crew) =>
  isShop(crew.place) ? CRAFT_SKILL[crew.place][shopSkill(crew, crew.place)] : "";
