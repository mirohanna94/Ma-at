// The stone of the army: what each soldiers' guild can train, and every company with how it looks, who leads it and where it
// could be sent. Nobody's loyalty is shown here, because nobody could tell the pharaoh. A button beside the orders opens it.
import { sendCompany, monthsTo, sendPay } from "../army/army-season.js";
import { canPay, payFor, wasPaidNow } from "../army/character.js";
import { PAY } from "../army/character-text.js";
import { liveWithSoldiers, monthWithSoldiers } from "../army/camp.js";
import {
  AT_WAR,
  companies,
  companiesAt,
  isStanding,
  leaderOf,
  onTheRiver,
  THEBES,
} from "../army/companies.js";
import { ARMY_STONE as WORDS } from "../army/text.js";
import { costOf, guildsThatTrain, KINDS, train, whyNot } from "../army/training.js";
import { capital, fill, learningInWords, looksOf, menInWords, nameOfCity } from "../army/words.js";
import { byId, make } from "../lib/dom.js";
import { inAList } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { amountOf, COIL, hundredsOfSacks, unitOf } from "../text/amounts.js";
import { showDialog } from "./dialog.js";
import { saveGame } from "./saves.js";
import { openSheet } from "./sheets.js";
import { runQueue } from "./turn.js";

let sending = null; // the company whose journey is being chosen
let redrawAll = () => {};

const line = (text, kind = "") => make("small", kind, text);
const oneThing = ([thing, amount]) =>
  thing === "grain"
    ? `${hundredsOfSacks(amount)} ${COIL} of grain`
    : `${amountOf(thing, amount)} ${unitOf(thing)} of ${thing}`;
const inWords = (things) => inAList(things.map(oneThing));

export function closeArmies() {
  byId("armies").hidden = true;
  sending = null;
}

export function showArmies(redrawStones) {
  redrawAll = redrawStones;
  const open =
    !state.childhood && !!state.cityCrews && (guildsThatTrain().length > 0 || companies().length > 0);
  byId("armiesb").hidden = !open;
  if (!open) {
    closeArmies();
    return;
  }
  byId("armiesb").textContent = byId("artitle").textContent = WORDS.button;
  const { scrollTop } = byId("armies"); // it would jump to the top otherwise
  byId("arlist").replaceChildren(line(WORDS.about, "about"), ...guildsNow(), ...companiesNow());
  byId("armies").scrollTop = scrollTop;
}

export function setUpArmyStone() {
  byId("armiesb").onclick = () => {
    sound.sfx("page");
    byId("trades").hidden = true;
    byId("guilds").hidden = true;
    byId("armies").hidden = !byId("armies").hidden;
    byId("armies").scrollTop = 0;
  };
  byId("armiesx").onclick = () => {
    sound.sfx("page");
    closeArmies();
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

function guildsNow() {
  const guilds = guildsThatTrain();
  if (!guilds.length) {
    return [line(WORDS.noGuild)];
  }
  return guilds.flatMap(({ city, how }) => {
    const choices = make("div", "wall-choice");
    choices.append(...KINDS.map((kind) => trainButton(city, kind)));
    const learning = learningInWords(city);
    return [
      make("h4", "", fill(WORDS.guild, { city: nameOfCity(city) })),
      line(fill(WORDS.give, { many: how === "thriving" ? WORDS.two : WORDS.one }), "about"),
      choices,
      ...(learning ? [line(fill(WORDS.learning, { men: learning, city: nameOfCity(city) }), "gain")] : []),
    ];
  });
}

function trainButton(city, kind) {
  const why = whyNot(city, kind);
  const cost = costOf(kind);
  const about = Array.isArray(why)
    ? fill(WORDS.missing, { things: inWords(why) })
    : why
      ? fill(WORDS.why[why], { city: nameOfCity(city) })
      : fill(WORDS.takes, { things: inWords(Object.entries(cost)) }) +
        (kind === "spear" && !cost.copper ? ". " + WORDS.ownSpears : "");
  return button(WORDS[kind], about, () => train(city, kind), !!why);
}

function companiesNow() {
  if (!companies().length) {
    return [line(WORDS.none)];
  }
  const cities = state.cities.map((_, city) => city).filter((city) => companiesAt(city).length);
  const abroad = companies().filter((company) => company.at === AT_WAR);
  return [
    ...cities.flatMap((city) => [
      make("h4", "", fill(WORDS.at, { city: nameOfCity(city), leader: leaderOf(city).n })),
      ...companiesAt(city).map(companyRow),
      livingWithThem(city),
      payThem(city),
    ]),
    ...(onTheRiver().length ? [make("h4", "", WORDS.river), ...onTheRiver().map(companyRow)] : []),
    ...(abroad.length ? [make("h4", "", WORDS.war), ...abroad.map(companyRow)] : []),
    line(WORDS.whose),
  ];
}

function livingWithThem(city) {
  if (city !== THEBES) {
    return line(WORDS.campAway);
  }
  return button(
    WORDS.camp,
    WORDS.campSub,
    () => {
      const scene = liveWithSoldiers();
      closeArmies();
      openSheet(null);
      showDialog(scene).then(runQueue);
    },
    !monthWithSoldiers(),
  );
}

// The gold goes through whoever leads them, and what becomes of it there is found out in the camp.
function payThem(city) {
  const facts = { gold: payFor(city), Leader: capital(leaderOf(city).n) };
  const about = wasPaidNow(city) ? PAY.done : fill(canPay(city) ? PAY.sub : PAY.short, facts);
  return button(PAY.button, about, () => sendPay(city), !canPay(city));
}

function companyRow(company) {
  const { kind, home, at, way, hungry } = company;
  const row = make("div", "guild company");
  row.dataset.kind = kind;
  const about = make("div");
  about.append(
    make(
      "b",
      "",
      capital(menInWords(company)) + (home === at ? "" : ", " + fill(WORDS.from, { city: nameOfCity(home) })),
    ),
    line(looksOf(company)),
  );
  if (hungry && state.turn - hungry < 2) {
    about.append(line(WORDS.hungry, "cost"));
  }
  if (way) {
    about.append(line(fill(WORDS.onTheWay, { city: nameOfCity(at), months: WORDS.months[way.months] })));
  } else if (at !== AT_WAR) {
    about.append(sending === company.id ? whereTo(company) : sendButton(company));
  }
  row.append(make("i", "hg", WORDS.sign), about);
  return row;
}

const sendButton = (company) => button(WORDS.send, "", () => (sending = company.id));

function whereTo(company) {
  const row = make("div", "wall-choice");
  const months = (city) => WORDS.months[monthsTo(company.at, city)];
  row.append(
    make("p", "", fill(WORDS.where, { home: nameOfCity(company.home) })),
    ...state.cities
      .map((_, city) => city)
      .filter((city) => city !== company.at && isStanding(city))
      .map((city) =>
        button(nameOfCity(city), months(city), () => {
          sendCompany(company, city);
          sending = null;
        }),
      ),
    button(WORDS.stay, "", () => (sending = null)),
  );
  return row;
}
