// What the stones say about specialists: crews who refine gold, make weapons or papyrus, weave, cut acacia or carve stone in their own
// city. They stay there until the pharaoh takes them out, so they are kept apart from the season's orders.
import { byId, make } from "../lib/dom.js";
import { furnaceBurns, papyrusIsFine } from "../guilds/benefits.js";
import { cityName, crewsOf } from "../rules/city-crews.js";
import {
  copperFound,
  copperWaiting,
  inHundreds,
  loadsOnTheRiver,
  metalIn,
  qualityOf,
  shopWillMake,
  weapons,
} from "../rules/metals.js";
import {
  acaciaOnTheWay,
  BURNS,
  cutTheWoods,
  boatsComeFirst,
  feedTheFurnaces,
  FOR_BOATS,
  keepForBoats,
  furnacesBurnIt,
  grownAt,
  HOW,
  howWoodsAreCut,
  placesToPlant,
  wildGrown,
  cityOfWood,
  growNewWoods,
  newWoodsWanted,
  treesInNewWood,
  woodOf,
  woodWork,
} from "../rules/acacia.js";
import {
  lessFlax,
  linenGoesTo,
  linenMade,
  linenOnTheWay,
  sendLinenTo,
  WHO_IT_IS_FOR,
} from "../rules/linen.js";
import { cedarFromByblos, CEDAR_COSTS } from "../rules/trade.js";
import { papyrusMade, papyrusOnTheWay, SCRIBES_USE, seasonsOfPapyrus } from "../rules/papyrus.js";
import { state } from "../rules/state.js";
import { countCellar, JARS, sendWineTo, WHO_DRINKS, wineGoesTo } from "../rules/wine.js";
import {
  blockOf,
  carvedNext,
  carveNext,
  giantsCanBeCarved,
  seasonsLeft,
  WHAT_TO_CARVE,
} from "../rules/statues.js";
import { copperMakes, makeFromCopper, toolsAddNow, WHAT_COPPER_MAKES } from "../rules/copper-goods.js";
import { GOODS_SHOP } from "../text/copper-goods.js";
import { STATUE_SHOP } from "../text/statues.js";
import { nameOfLot, WINE_SHOP } from "../text/wine.js";
import { isShop, SHOPS, shopSkill } from "../rules/workshops.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { ACACIA_SHOP } from "../text/acacia.js";
import { LINEN_SHOP } from "../text/linen.js";
import { PAPYRUS_SHOP } from "../text/papyrus.js";
import { sound } from "../sound/music.js";
import { saveGame } from "./saves.js";
import { CRAFT_SKILL, SHOPS as WORDS, WHEN } from "../text/metals.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const inBars = (metal, amount) => `${amountOf(metal, amount)} ${unitOf(metal)} of ${metal}`;

export const shopsNow = () =>
  state.childhood
    ? []
    : Object.keys(SHOPS).filter((shop) => SHOPS[shop] !== "copper" || copperFound() || crewsOf(shop).length);

let afterChoice = () => {};

// The choices that belong to these trades: who linen and wine are for, how the woods are cut, and what the furnaces burn. They hold
// until they're changed, so they can be made after the season's orders are carved too. `redraw` shows the stones again.
export function showChoices(redraw) {
  afterChoice = redraw;
  const choices = state.childhood ? [] : choicesNow();
  byId("choices").replaceChildren(...choices);
  return choices.length > 0;
}

// Where the metal is, and what will come of it.
export function shopLines(shop) {
  const lines = linesOf(shop);
  return crewsOf(shop).length ? [make("small", "", WORDS.stay), ...lines] : lines;
}

function linesOf(shop) {
  if (shop === "scrolls") {
    return papyrusLines();
  }
  if (shop === "looms") {
    return linenLines();
  }
  if (shop === "wood") {
    return acaciaLines();
  }
  if (shop === "statues") {
    return statueLines();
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
          : shop === "crafts"
            ? GOODS_SHOP.empty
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
  const made = shopWillMake(shop);
  if (made) {
    lines.push(
      line(
        shop === "crafts"
          ? fill(GOODS_SHOP.gain[copperMakes()], { things: inBars(metal, made) })
          : metal === "gold"
            ? `+${inBars(metal, made)}`
            : `+weapons for ${inHundreds(made)} men`,
        "gain",
      ),
    );
  }
  if (shop === "crafts") {
    if (crews.length && crewsOf("smithy").length) {
      lines.push(line(GOODS_SHOP.share));
    }
    if (toolsAddNow()) {
      lines.push(line(fill(GOODS_SHOP.tools, { more: toolsAddNow() })));
    }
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
    ...(made ? [line(fill(PAPYRUS_SHOP.gain, { things: inRolls(made) }), "gain"), ...whatItBuys(made)] : []),
  ];
}
// Said before anybody is sent there, so that the pharaoh knows what the people would be giving up their harvest for.
function whatItBuys(made) {
  const spare = made - SCRIBES_USE;
  if (spare < 0.1) {
    return [make("small", "gain", PAPYRUS_SHOP[spare < 0 ? "fewer" : "scribes"])];
  }
  const buys = papyrusIsFine()
    ? fill(PAPYRUS_SHOP.cedar, {
        cedar: amountOf("cedar", (cedarFromByblos() * spare) / CEDAR_COSTS.papyrus),
      })
    : PAPYRUS_SHOP.gold;
  return [make("small", "gain", buys), make("small", "gain", PAPYRUS_SHOP.scribes)];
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

function acaciaLines() {
  const line = (text, kind = "") => make("small", kind, text);
  const crews = crewsOf("wood");
  const work = crews.map((crew) => woodWork(crew));
  const total = (what) => work.reduce((sum, one) => sum + one[what], 0);
  const woodsNow = [...new Set(crews.map(woodOf))];
  return [
    ...(crews.length ? [] : [line(ACACIA_SHOP.empty)]),
    ...(state.acacia ? [line(fill(ACACIA_SHOP.have, { things: inBars("acacia", state.acacia) }))] : []),
    ...acaciaOnTheWay().map((load) =>
      line(fill(ACACIA_SHOP.coming, { things: inBars("acacia", load.n), when: WHEN[load.months] })),
    ),
    ...woodsNow.map((city) =>
      grownAt(city)
        ? line(
            fill(ACACIA_SHOP.left, { wood: cityName({ city: cityOfWood(city) }), trees: grownAt(city) * 10 }),
          )
        : line(fill(ACACIA_SHOP.none, { wood: cityName({ city: cityOfWood(city) }) }), "cost"),
    ),
    ...(total("cut")
      ? [line(fill(ACACIA_SHOP.gain, { things: inBars("acacia", total("logs")) }), "gain")]
      : []),
    ...(!total("cut") && howWoodsAreCut() !== "plant" && work.some(({ newWood }) => newWood?.costsTime)
      ? [line(ACACIA_SHOP.noTime)]
      : []),
    ...woodsNow.flatMap(howLong),
    ...(howWoodsAreCut() === "plant" ? woodsNow.filter((city) => !placesToPlant(city).length) : []).map(
      (city) => line(fill(ACACIA_SHOP.full, { wood: cityName({ city: cityOfWood(city) }) })),
    ),
    ...(total("planted") ? [line(fill(ACACIA_SHOP.planting, { trees: total("planted") * 10 }), "gain")] : []),
  ];
}

// Said beside the choice, because there's little room on the stone.
function newWoodLines() {
  const work = crewsOf("wood").map((crew) => woodWork(crew));
  const line = (text, kind = "") => make("small", kind, text);
  const theirs = work.flatMap(({ newWood }) => newWood || []);
  const [first] = theirs;
  if (!first) {
    return work.length && newWoodsWanted() ? [line(ACACIA_SHOP.noGround)] : [];
  }
  const trees = theirs.reduce((sum, { places }) => sum + places.length, 0) * 10;
  const near = cityName({ city: cityOfWood(first.id) });
  return [
    line(fill(ACACIA_SHOP.newWood, { trees, near, count: treesInNewWood(first.id) * 10 }), "gain"),
    ...(theirs.some(({ costsTime }) => !costsTime) ? [line(ACACIA_SHOP.itself, "gain")] : []),
  ];
}

// The stone that each crew has in its yard, and how long until it's a statue.
function statueLines() {
  const line = (text, kind = "") => make("small", kind, text);
  const crews = crewsOf("statues");
  if (!crews.length) {
    return [line(STATUE_SHOP.empty)];
  }
  return [
    ...crews.map((crew) => {
      const block = blockOf(crew);
      if (!block) {
        return line(STATUE_SHOP.begins[carvedNext(crew)], "gain");
      }
      const seasons = seasonsLeft(crew, block);
      const words = seasons === 1 ? STATUE_SHOP.lastOne : STATUE_SHOP.left;
      return line(fill(words, { what: STATUE_SHOP.going[block.what], seasons }), "gain");
    }),
    ...(state.stone < 0.5 ? [line(STATUE_SHOP.noStone, "cost")] : []),
  ];
}

const whatToCarveNext = () =>
  carvedChoice(
    STATUE_SHOP.what,
    WHAT_TO_CARVE.filter((what) => what !== "giant" || giantsCanBeCarved()),
    STATUE_SHOP.makes,
    () => carvedNext(),
    carveNext,
  );

// What the way of cutting does to a wood, said while there is still time to change it.
function howLong(city) {
  const line = (text, kind) => make("small", kind, text);
  const cut = crewsOf("wood")
    .filter((crew) => woodOf(crew) === city)
    .reduce((sum, crew) => sum + woodWork(crew).cut, 0);
  if (howWoodsAreCut() === "all") {
    return cut ? [line(fill(ACACIA_SHOP.lasts, { seasons: Math.ceil(grownAt(city) / cut) }), "cost")] : [];
  }
  return wildGrown(city) && placesToPlant(city, "few").length ? [line(ACACIA_SHOP.spreads, "gain")] : [];
}

const choicesNow = () => [
  ...(!state.dry && (crewsOf("vines").length || state.cellar) ? [whatTheJarsSay(), whoTheWineIsFor()] : []),
  ...(crewsOf("looms").length ? [whoTheLinenIsFor()] : []),
  ...(crewsOf("wood").length ? [howTheWoodsAreCut()] : []),
  ...(crewsOf("wood").length ? [aboutNewWoods()] : []),
  ...(crewsOf("statues").length ? [whatToCarveNext()] : []),
  ...(crewsOf("crafts").length ? [whatCopperIsFor()] : []),
  ...((state.acacia || furnacesBurnIt()) && ["refine", "smithy", "crafts"].flatMap(crewsOf).length
    ? [whatTheFurnacesBurn()]
    : []),
];

const whatCopperIsFor = () =>
  carvedChoice(GOODS_SHOP.what, WHAT_COPPER_MAKES, GOODS_SHOP.makes, copperMakes, makeFromCopper);

const whoTheWineIsFor = () =>
  carvedChoice(WINE_SHOP.whoFor, WHO_DRINKS, WINE_SHOP.goes, wineGoesTo, sendWineTo);

// The cellar, as somebody with a lamp would read it. A label may say more than is true.
function whatTheJarsSay() {
  const list = make("ul", "jars");
  for (const lot of [...countCellar()].reverse()) {
    const row = make("li", "", nameOfLot(lot));
    row.append(make("small", "", fill(WINE_SHOP.lot, { jars: Math.round(lot.left * JARS) })));
    list.append(row);
  }
  const box = make("div", "wall-choice");
  box.append(make("p", "", list.childElementCount ? WINE_SHOP.title : WINE_SHOP.nothing), list);
  return box;
}

const whoTheLinenIsFor = () =>
  carvedChoice(LINEN_SHOP.whoFor, WHO_IT_IS_FOR, LINEN_SHOP.goes, linenGoesTo, sendLinenTo);
const howTheWoodsAreCut = () =>
  carvedChoice(ACACIA_SHOP.how, HOW, ACACIA_SHOP.ways, howWoodsAreCut, cutTheWoods);
// The guild plants them anyway, so the question is only for other people.
function aboutNewWoods() {
  const others = crewsOf("wood").some((crew) => shopSkill(crew, "wood") !== "best");
  const box = others
    ? carvedChoice(
        ACACIA_SHOP.newWoods,
        ["no", "yes"],
        ACACIA_SHOP.grow,
        () => (newWoodsWanted() ? "yes" : "no"),
        (answer) => growNewWoods(answer === "yes"),
      )
    : make("div", "wall-choice");
  if (!others) {
    box.append(make("p", "", ACACIA_SHOP.newWoodsHere));
  }
  box.append(...newWoodLines());
  return box;
}
const whatTheFurnacesBurn = () =>
  carvedChoice(
    ACACIA_SHOP.furnaces,
    ["no", "yes", "keep"],
    ACACIA_SHOP.fires,
    () => (furnacesBurnIt() ? (boatsComeFirst() ? "keep" : "yes") : "no"),
    (answer) => {
      feedTheFurnaces(answer !== "no");
      keepForBoats(answer === "keep");
    },
  );

// A row of carved choices. What is chosen holds until the pharaoh changes it.
export function carvedChoice(question, choices, words, chosen, choose, after = afterChoice) {
  const row = make("div", "wall-choice");
  row.append(make("p", "", question));
  for (const choice of choices) {
    const [name, about] = words[choice];
    const button = make("button", "", name);
    button.type = "button";
    button.setAttribute("aria-pressed", String(choice === chosen()));
    button.append(
      make(
        "small",
        "",
        fill(about, {
          acacia: inBars("acacia", furnaceBurns(BURNS)),
          boats: inBars("acacia", FOR_BOATS),
        }),
      ),
    );
    button.onclick = () => {
      choose(choice);
      sound.sfx("drop");
      saveGame();
      after();
    };
    row.append(button);
  }
  return row;
}

const inRolls = (amount) => `${amountOf("papyrus", amount)} ${unitOf("papyrus")}`;

// How good a crew is at the trade it works at now.
export const craftText = (crew) =>
  isShop(crew.place) ? CRAFT_SKILL[crew.place][shopSkill(crew, crew.place)] : "";
