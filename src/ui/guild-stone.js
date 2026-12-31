// The stone where the guilds are looked after: how each one is doing and what it needs at the new year, teaching a city a new
// trade, what the scribes work on, and what the farms grow besides grain. A button beside the season's orders opens it.
import { byId, make } from "../lib/dom.js";
import { crewOfGuild, guildPower, guildsOf, peopleIn, FULL_GUILD, yearlyOf } from "../guilds/guilds.js";
import { HONEY_FOR, honeyGoesTo, sendHoneyTo, SOW, sowFirst, sownFirst } from "../guilds/farm-goods.js";
import {
  canCopy,
  copyScroll,
  keptSecret,
  knows,
  leftToStudy,
  scrolls,
  studyNow,
  studyThis,
  SUBJECTS,
} from "../guilds/findings.js";
import { askedOf } from "../guilds/secrets.js";
import { FINDINGS } from "../guilds/findings-text.js";
import { inWords } from "../guilds/in-words.js";
import { inOrder, yearlyNeeds } from "../guilds/guilds-season.js";
import { closedHarbours, openHarbour } from "../guilds/harbours.js";
import { closeGuild, openGuildAgain } from "../guilds/keeping.js";
import { goldToStart, inStore, missingInTurn, missingToStart } from "../guilds/supplies.js";
import {
  canStepUp,
  canTeach,
  canTeachIn,
  canTeachMore,
  givesWay,
  knowsAlready,
  masterIsWaiting,
  moreChildrenNeed,
  startGuild,
  startNeeds,
  stepUp,
  stepUpNeeds,
  teachMore,
} from "../guilds/teaching.js";
import { tradeName } from "../guilds/scenes.js";
import { GUILD_STONE as WORDS, GUILDS } from "../guilds/text.js";
import { buildersFree, cityWork, seasonsLeft } from "../guilds/city-walls.js";
import { CITY_WORK } from "../guilds/city-walls-text.js";
import { workTime } from "./city-work-panel.js";
import { TRADE_IDS, TRADES } from "../guilds/trades.js";
import { readAlone } from "../writings/scenes.js";
import { SHELF } from "../writings/talk.js";
import { WORKS } from "../writings/works.js";
import { worksHere } from "../writings/writings.js";
import { learningNow } from "../guilds/guilds.js";
import {
  allRoads,
  buildersAreFree,
  buildersGuild,
  canLay,
  isFinished,
  needsCarvers,
  roadBeingLaid,
  seasonsToGo,
  stopLaying,
} from "../roads/roads.js";
import { askAboutRoads, begin, roadFacts } from "../roads/scenes.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { askToTearUp } from "../mines/scenes.js";
import { WINDOW } from "../mines/text.js";
import { ROAD_STONE } from "../roads/text.js";
import { state } from "../rules/state.js";
import { canPayFor, giveExtra, workshop } from "../regalia/season.js";
import { EXTRA_GOLD, HALVES, isPaid } from "../regalia/store.js";
import { EXTRA } from "../regalia/text.js";
import { canHold, festivalGuild } from "../festival/rules.js";
import { theyAskForIt } from "../festival/scenes.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { backToPalace } from "../movement/camera.js";
import { showDialog } from "./dialog.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";
import { carvedChoice } from "./workshop-lines.js";

const MONTHS = 4; // in a season

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const line = (text, kind = "") => make("small", kind, text);
const lower = (text) => text[0].toLowerCase() + text.slice(1);

function timeUntil(turn) {
  const months = Math.max(1, turn - state.turn) * MONTHS;
  return months >= 24
    ? fill(WORDS.time.long, { years: months === 24 ? "two" : (months / 12).toFixed(1).replace(".0", "") })
    : months === 12
      ? WORDS.time.year
      : fill(WORDS.time.months, { months });
}

// Which city and which trade the pharaoh is looking at, before the school is opened.
let city = null;
let trade = null;
let begins = "school"; // or a whole guild
let redrawAll = () => {};

export function closeGuilds() {
  byId("guilds").hidden = true;
}

// `redrawStones` is called when something here changes what the court shows.
export function showGuilds(redrawStones) {
  redrawAll = redrawStones;
  const open = !state.childhood && !!state.cityCrews;
  byId("guildsb").hidden = !open;
  if (!open) {
    closeGuilds();
    return;
  }
  byId("gutitle").textContent = WORDS.title;
  byId("guildsb").textContent = WORDS.button;
  const { scrollTop } = byId("guilds"); // it would jump to the top otherwise
  byId("gulist").replaceChildren(
    line(WORDS.about, "about"),
    ...harboursNow(),
    guildsNow(),
    ...roadsNow(),
    ...newGuild(),
    ...scribesNow(),
    ...shelfNow(),
    ...farmsNow(),
  );
  byId("guilds").scrollTop = scrollTop;
}

export function setUpGuildStone() {
  byId("guildsb").onclick = () => {
    sound.sfx("page");
    byId("trades").hidden = true;
    byId("armies").hidden = true;
    byId("guilds").hidden = !byId("guilds").hidden;
    byId("guilds").scrollTop = 0;
  };
  byId("guildsx").onclick = () => {
    sound.sfx("page");
    closeGuilds();
  };
}

function button(text, about, act, disabled = false) {
  const element = make("button", "", text);
  element.type = "button";
  element.disabled = disabled;
  if (about) {
    element.append(line(about));
  }
  element.onclick = () => {
    act();
    sound.sfx("drop");
    saveGame();
    redrawAll();
  };
  return element;
}

const harboursNow = () =>
  closedHarbours().map((place) => {
    const row = make("div", "guild");
    row.append(
      make("p", "", fill(WORDS.closedHarbour, { city: CITIES[place].n })),
      button(WORDS.openHarbour, "", () => openHarbour(place)),
    );
    return row;
  });

function guildsNow() {
  const grown = inOrder();
  const missing = missingInTurn(grown.map((guild) => ({ trade: guild.trade, needs: yearlyNeeds(guild) })));
  const box = make("div", "guildlist");
  box.append(
    ...grown.map((guild, index) => guildRow(guild, guild.closed ? [] : missing[index], index, grown.length)),
    ...learningNow().map((guild) => guildRow(guild, [])),
  );
  if (!box.childElementCount) {
    box.append(line(WORDS.none));
  }
  return box;
}

const nameOf = (what, where, school) =>
  fill(school ? WORDS.schoolOf : WORDS.guildOf, {
    trade: school ? lower(GUILDS[what].n) : GUILDS[what].n,
    city: CITIES[where].n,
  });

function guildRow(guild, missing, index = 0, count = 0) {
  const { sign } = GUILDS[guild.trade];
  const row = make("div", `guild ${guild.leaves ? "leaving" : guild.how}`);
  row.dataset.trade = guild.trade;
  const learning = guild.how === "learning";
  const people = peopleIn(guild) / FULL_GUILD;
  const how = guild.closed ? "closed" : guild.leaves ? "leaving" : guild.how;
  const needs = Object.entries(yearlyNeeds(guild));
  const hard = missing.filter(([, , soft]) => !soft);
  const crew = crewOfGuild(guild);
  const about = make("div");
  about.append(
    make("b", "", nameOf(guild.trade, guild.city, guild.school)),
    line(
      fill(WORDS.how[how], { time: learning ? timeUntil(guild.ready) : "" }),
      { thriving: "gain", learning: "" }[how] ?? "cost",
    ),
  );
  if (guild.school) {
    about.append(line(WORDS.isSchool), ...(WORDS.leads[guild.trade] ? [line(WORDS.leads[guild.trade])] : []));
  }
  if (guild.rising) {
    about.append(line(fill(WORDS.rising, { time: timeUntil(guild.rising) }), "gain"));
  }
  if (!learning) {
    about.append(line(WORDS.people[people > 0.9 ? "full" : people > 0.35 ? "some" : "few"]));
    if (!guild.closed) {
      about.append(
        line(fill(WORDS.nextYear, { things: inWords(needs) })),
        hard.length
          ? line(fill(WORDS.willMiss, { things: inWords(hard) }), "cost")
          : line(WORDS.willHave, "gain"),
      );
    }
    if (!TRADES[guild.trade].best.length && crew?.place) {
      about.append(line(WORDS.away, "cost"));
    }
    if (guild === buildersGuild()) {
      about.append(...buildersNow());
    }
    if (guild === festivalGuild() && state.season !== 0) {
      about.append(line(WORDS.festivalWhen));
    }
    if (guild === workshop()) {
      about.append(extraGold());
    }
    if (guild.teaching) {
      about.append(line(fill(WORDS.teaching, { time: timeUntil(guild.teaching) })));
    }
    about.append(buttonsFor(guild, index, count));
  }
  row.append(make("i", "hg", sign), about);
  return row;
}

// The painters and the jewellers, in the artisans' own workshop. Either of them can have a little more, or both.
function extraGold() {
  const row = make("div", "wall-choice");
  row.append(make("p", "", EXTRA.title));
  for (const half of HALVES) {
    const [name, about] = EXTRA[half];
    const paid = isPaid(half);
    const choice = button(
      name,
      fill(about, { gold: inWords([["gold", EXTRA_GOLD]]) }),
      () => giveExtra(half, !paid),
      !paid && !canPayFor(half),
    );
    choice.setAttribute("aria-pressed", String(paid));
    row.append(choice);
  }
  return row;
}

// Walls and wrecked cities are chosen on the map, by tapping the city.
function buildersNow() {
  const work = cityWork();
  if (!work) {
    return [line(CITY_WORK.ask), line(CITY_WORK.asked)];
  }
  const facts = { city: CITIES[work.city].n, time: workTime(seasonsLeft(work.what, work.city)) };
  return [
    buildersFree()
      ? line(fill(CITY_WORK.now[work.what], facts), "gain")
      : line(fill(CITY_WORK.stands, facts), "cost"),
  ];
}

function buttonsFor(guild, index, count) {
  const row = make("div", "wall-choice");
  if (count > 1 && !guild.closed) {
    row.append(
      index === 0 && guild.first
        ? line(WORDS.isFirst)
        : button(WORDS.first, "", () => (guild.first = state.turn + 1)),
    );
  }
  if (canStepUp(guild)) {
    const needs = stepUpNeeds(guild);
    const missing = missingToStart(guild.trade, needs);
    const gold = goldToStart(guild.trade, needs);
    const cost = fill(WORDS.riseSub, { things: inWords(Object.entries(needs)) || "nothing" });
    row.append(
      button(WORDS.rise, cost, () => stepUp(guild), missing.length > 0),
      ...(gold
        ? [
            button(WORDS.riseBuy, fill(WORDS.buySub, { things: inWords([["gold", gold]]) }), () =>
              stepUp(guild, true),
            ),
          ]
        : []),
    );
  }
  if (guild === festivalGuild() && canHold()) {
    const ask = make("button", "", WORDS.festival);
    ask.type = "button";
    ask.append(line(WORDS.festivalSub));
    ask.onclick = () => leaveAndAsk(theyAskForIt({ yours: 1 }));
    row.append(ask);
  }
  if (canTeachMore(guild)) {
    const needs = moreChildrenNeed(guild);
    row.append(
      button(
        WORDS.teach,
        fill(WORDS.teachSub, { things: inWords(Object.entries(needs)) || "nothing" }),
        () => teachMore(guild),
        missingToStart(guild.trade, needs).length > 0,
      ),
    );
  }
  row.append(
    guild.closed
      ? button(WORDS.reopen, "", () => openGuildAgain(guild))
      : button(WORDS.close, "", () => closeGuild(guild)),
  );
  return row;
}

// The roads that the builders have laid, and asking them for another.
function roadsNow() {
  const roads = allRoads();
  if (!buildersGuild() && !roads.length) {
    return [];
  }
  const parts = [make("h4", "", ROAD_STONE.title), line(ROAD_STONE.about), ...roads.map(roadRow)];
  if (!buildersGuild()) {
    parts.push(line(ROAD_STONE.needsBuilders, "cost"));
  } else if (buildersAreFree()) {
    const ask = make("button", "", ROAD_STONE.ask);
    ask.type = "button";
    ask.onclick = () => leaveAndAsk(askAboutRoads());
    parts.push(ask);
  }
  return parts;
}

async function leaveAndAsk(scene) {
  if (!busy) {
    sound.sfx("page");
    backToPalace();
    await openSheet(null); // the camera leaves the court first
    await showDialog(scene);
    saveGame();
    runQueue();
  }
}

function roadRow(road) {
  const facts = roadFacts(road.id);
  const row = make("div", "guild");
  const about = make("div");
  if (road.going) {
    about.append(line(fill(WINDOW.tearing, facts), "cost"));
  } else if (isFinished(road)) {
    const how = road.sand >= 1 ? "covered" : road.sand > 0.2 ? "sandy" : "finished";
    about.append(line(fill(ROAD_STONE[how], facts), how === "finished" ? "gain" : "cost"));
    if (MINE_ROADS[road.id] && !road.going) {
      about.append(button(WINDOW.tear, "", () => leaveAndAsk(askToTearUp(road.id))));
    }
  } else if (roadBeingLaid() === road) {
    const seasons = seasonsToGo(road);
    const months = seasons * MONTHS;
    const time = seasons === null ? "never" : seasons === 1 ? "soon" : months < 24 ? "some" : "long";
    about.append(
      line(
        fill(ROAD_STONE.laying, {
          ...facts,
          time: fill(ROAD_STONE.time[time], { months, years: Math.round(months / 12) }),
        }),
      ),
      button(ROAD_STONE.stop, "", stopLaying),
    );
  } else {
    about.append(
      line(fill(needsCarvers(road) ? ROAD_STONE.needsCarvers : ROAD_STONE.waiting, facts), "cost"),
      button(ROAD_STONE.goOn, "", () => begin(road.id), !canLay(road.id)),
    );
  }
  row.append(about);
  return row;
}

// First the city, then the trade, then what it costs. Nothing is paid until the school is opened.
function newGuild() {
  const cities = CITIES.map((_, index) => index).filter(canTeachIn);
  if (!cities.length) {
    return [];
  }
  if (!cities.includes(city)) {
    city = trade = null;
  }
  const nothing = () => showGuilds(redrawAll);
  const names = Object.fromEntries(cities.map((index) => [index, [CITIES[index].n, whatIsThere(index)]]));
  const parts = [
    make("h4", "", WORDS.start),
    carvedChoice(
      WORDS.whichCity,
      cities,
      names,
      () => city,
      (index) => {
        city = index;
        trade = null;
      },
      nothing,
    ),
  ];
  if (city === null) {
    return parts;
  }
  const trades = TRADE_IDS.filter((one) => canTeach(city, one));
  const words = Object.fromEntries(trades.map((one) => [one, [GUILDS[one].n, ""]]));
  parts.push(
    carvedChoice(
      fill(WORDS.whichTrade, { city: CITIES[city].n }),
      trades,
      words,
      () => trade,
      (one) => (trade = one),
      nothing,
    ),
  );
  if (trade) {
    parts.push(
      carvedChoice(
        WORDS.howMuch,
        ["school", "guild"],
        WORDS.begins,
        () => begins,
        (one) => (begins = one),
        nothing,
      ),
      whatItCosts(),
    );
  }
  return parts;
}

const whatIsThere = (index) =>
  inOrder()
    .filter((guild) => guild.city === index)
    .map((guild) => GUILDS[guild.trade].n)
    .join(", ");

function whatItCosts() {
  const school = begins === "school";
  const needs = startNeeds(city, trade, school);
  const isSoft = ([thing]) => !!TRADES[trade].soft?.includes(thing);
  const all = Object.entries(needs);
  const missing = missingToStart(trade, needs);
  const older = givesWay(city);
  const box = make("div", "guild new");
  const about = make("div");
  about.append(
    make("b", "", nameOf(trade, city, school)),
    line(GUILDS[trade].gives),
    line(fill(WORDS.takes, { things: inWords(all.filter((need) => !isSoft(need))) || "nothing" })),
  );
  const soft = all.filter(isSoft);
  if (soft.length) {
    about.append(line(fill(WORDS.helps, { things: inWords(soft) })));
  }
  about.append(line(fill(WORDS.yearly, { things: inWords(Object.entries(yearlyOf({ trade, school }))) })));
  if (school && WORDS.leads[trade]) {
    about.append(line(WORDS.leads[trade]));
  }
  if (masterIsWaiting(trade)) {
    about.append(line(WORDS.freeMaster, "gain"));
  } else if (knowsAlready(city, trade)) {
    about.append(line(WORDS.practised, "gain"));
  }
  if (older) {
    about.append(
      line(fill(WORDS.replaces, { city: CITIES[city].n, old: lower(GUILDS[older.trade].n) }), "cost"),
    );
  }
  if (missing.length) {
    about.append(line(fill(WORDS.missing, { things: inWords(missing) }), "cost"));
  }
  about.append(
    button(
      WORDS.begin,
      "",
      () => {
        startGuild(city, trade, false, school);
        city = trade = null;
      },
      missing.length > 0,
    ),
  );
  const gold = goldToStart(trade, needs);
  if (gold) {
    about.append(
      button(WORDS.buy, fill(WORDS.buySub, { things: inWords([["gold", gold]]) }), () => {
        startGuild(city, trade, true, school);
        city = trade = null;
      }),
    );
  }
  box.append(make("i", "hg", GUILDS[trade].sign), about);
  return box;
}

function scribesNow() {
  const parts = [];
  const scribes = guildPower("scribes") > 0 && guildsOf("scribes").length > 0;
  if (scribes && leftToStudy().length + keptSecret().length) {
    parts.push(make("h4", "", GUILDS.scribes.n));
  }
  if (scribes && leftToStudy().length) {
    const words = Object.fromEntries(
      leftToStudy().map((subject) => [subject, [FINDINGS[subject].n, FINDINGS[subject].gives]]),
    );
    parts.push(carvedChoice(WORDS.study, leftToStudy(), words, studyNow, studyThis, redrawAll));
  }
  if (scribes && keptSecret().length) {
    const trades = [...new Set(keptSecret().map(askedOf))].map(tradeName);
    parts.push(line(fill(WORDS.keptSecret, { trades: trades.join(" or ") })));
  }
  const known = SUBJECTS.filter(knows);
  if (known.length) {
    parts.push(make("h4", "", WORDS.scrolls), ...known.map(scrollRow));
  }
  return parts;
}

// What the guild has written for the pharaoh, to be read again.
const shelfNow = () =>
  worksHere().length
    ? [
        make("h4", "", SHELF.title),
        line(SHELF.about),
        ...worksHere().map((work) => {
          const row = make("div", "guild scroll");
          const about = make("div");
          const read = make("button", "", SHELF.read);
          read.type = "button";
          read.onclick = () => leaveAndAsk(readAlone(work));
          about.append(make("p", "", WORKS[work].n), read);
          row.append(make("i", "hg", GUILDS.scribes.sign), about);
          return row;
        }),
      ]
    : [];

function scrollRow(subject) {
  const { city: place, copy, worn } = scrolls()[subject];
  const row = make("div", "guild scroll");
  const about = make("div");
  about.append(
    make(
      "p",
      "",
      fill(copy === null ? WORDS.scroll : WORDS.scrollCopy, {
        what: FINDINGS[subject].n,
        city: CITIES[place].n,
        copy: CITIES[copy]?.n,
      }),
    ),
  );
  if (worn > 20) {
    about.append(line(WORDS.scrollWorn, "cost"));
  }
  if (canCopy(subject)) {
    about.append(
      button(WORDS.copy, fill(WORDS.copySub, { things: inWords([["papyrus", 1]]) }), () =>
        copyScroll(subject),
      ),
    );
  }
  row.append(make("i", "hg", GUILDS.scribes.sign), about);
  return row;
}

function farmsNow() {
  const own = ["honey", "herbs", "myrrh"].filter((thing) => inStore(thing) > 0);
  return [
    make("h4", "", WORDS.farms),
    carvedChoice(WORDS.sowFirst, SOW, WORDS.sow, sownFirst, sowFirst, redrawAll),
    ...(own.length
      ? [line(fill(WORDS.store, { things: inWords(own.map((thing) => [thing, inStore(thing)])) }))]
      : []),
    carvedChoice(WORDS.honeyFor, HONEY_FOR, WORDS.honey, honeyGoesTo, sendHoneyTo, redrawAll),
  ];
}
