// The specialists' part of the workers' wall: crews who refine gold or make weapons in their own city. They stay there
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
import { state } from "../rules/state.js";
import { isShop, SHOPS, shopSkill } from "../rules/workshops.js";
import { amountOf, unitOf } from "../text/amounts.js";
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
  band.replaceChildren(words, shops);
}

// Where the metal is, and what will come of it.
export function shopLines(shop) {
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

// How good a crew is at the metal it works now.
export const craftText = (crew) =>
  isShop(crew.place) ? CRAFT_SKILL[crew.place][shopSkill(crew, crew.place)] : "";
