// What the guilds who work at home give the pharaoh: merchants bring things from abroad, artists look after the temples,
// and the keepers of the dead look after the dead. Physicians are in spreading.js, and scribes in findings.js.
import { crewOfGuild, guildPower, guildsOf, guildStore } from "./guilds.js";
import { round } from "./supplies.js";
import { GUILD_NOTES } from "./text.js";
import { factsOf, fill } from "./scenes.js";
import { hasExtra, makers, sellAbroad } from "./sold-abroad.js";
import { factsOfMaker, merchantsAreHeard } from "./sold-abroad-scenes.js";
import { SOLD_NOTES } from "./sold-abroad-text.js";
import { newPriestWants, robbedTomb } from "./keepers-scenes.js";
import { homeOfGod } from "../gods/faith.js";
import { nubia } from "../lands/nubia.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { inAList } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { bringGold } from "../rules/metals.js";
import { cheerEveryone } from "../rules/moods.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";

const GOLD = 1; // a year, for a full guild. The rest is tax on what other guilds make: see sold-abroad.js
const CEDAR = 2;
const MYRRH = 1; // with the south at peace and trading
const PAINTED = 1.4; // what a season of care does for each temple. They lose 0.8 by themselves
const ROBS = 0.4; // how likely it is, each year, that a keeper who isn't paid robs a tomb

const grown = (trade) => guildsOf(trade).filter(({ how }) => how !== "learning");

export const tradesWithTheSouth = () => !!state.lands?.nubia && !!(nubia().deal || nubia().under);

// Myrrh comes down the river with the yearly trade. Merchants know whom to ask for more.
export function merchantsComeHome() {
  const store = guildStore();
  const power = guildPower("merchants");
  const south = tradesWithTheSouth();
  if (south) {
    store.myrrh = round((store.myrrh || 0) + MYRRH);
  }
  const [guild] = grown("merchants");
  if (!guild || !power) {
    nobodyCarriesIt(store);
    return;
  }
  const gold = Math.round(GOLD * power * 10) / 10;
  const cedar = Math.max(1, Math.round(CEDAR * power));
  const myrrh = south ? round(MYRRH * power) : 0;
  bringGold(gold);
  state.cedar = (state.cedar || 0) + cedar;
  store.myrrh = round(store.myrrh + myrrh);
  const things = [`${gold} gold`, `${cedar} cedar`, ...(myrrh ? [`${myrrh} myrrh`] : [])];
  note(fill(GUILD_NOTES.merchants, { ...factsOf(guild), things: inAList(things) }), "good");
  extraIsSold(guild);
}

function extraIsSold(guild) {
  const sold = sellAbroad(guild);
  const { sellers, short, tax, tribute } = sold;
  if (sellers.length) {
    bringGold(tax + tribute);
    const things = inAList(sellers.map((maker) => fill(SOLD_NOTES.from, factsOfMaker(maker))));
    note(fill(SOLD_NOTES[tribute ? "tribute" : "sold"], { ...factsOf(guild), things, tax, tribute }), "good");
  }
  if (short.length) {
    const who = inAList(short.map((maker) => fill(SOLD_NOTES.who, factsOfMaker(maker))));
    note(fill(SOLD_NOTES.short, { who }), "bad");
  }
  merchantsAreHeard(guild, sold);
}

// Said once, so that the pharaoh knows what merchants would be good for.
function nobodyCarriesIt(store) {
  const maker = makers().find(hasExtra);
  if (maker && !store.unsold) {
    store.unsold = 1;
    note(fill(SOLD_NOTES.unsold, factsOfMaker(maker)));
  }
}

export function templesArePainted() {
  const power = guildPower("artists");
  if (!power) {
    return;
  }
  state.cities.forEach((city) => {
    if (!city.dead && !city.held) {
      city.god = Math.min(100, city.god + PAINTED * power);
    }
  });
  cheerEveryone(0.8 * power);
}

export function keepersPassSeason() {
  const [guild] = grown("keepers");
  if (!guild) {
    return;
  }
  const city = state.cities[guild.city];
  const power = guildPower("keepers");
  shiftLoyalty("priests", 0.7 * power);
  const god = homeOfGod(guild.city);
  const turned = guild.god !== undefined && guild.god !== god;
  guild.god = god;
  if (turned && !(state.away && state.away.king)) {
    queueScene(newPriestWants(guild));
  }
  if (state.season !== 0) {
    return;
  }
  if (guild.how === "thriving" && power > 0.4) {
    // Offerings are made at the tombs of the pharaohs before this one, so their names are still said.
    doDeed(
      "You see to it that your people are wrapped and buried properly, and that the old tombs have bread",
      {
        gods: 1,
        mercy: 1,
        old: 1,
      },
    );
    if (!state.deeds.some((deed) => deed.k === "unburied" && deed.good && deed.r === state.reign)) {
      recordDeed("unburied", 1);
    }
  } else if (guild.how === "struggling") {
    doDeed("People were buried in mats, because there was no linen for them", { gods: -1, mercy: -1 });
  } else if (guild.how === "fading") {
    doDeed("The dead are lying in the sand, with nobody to wrap them", { gods: -3, mercy: -1, old: -1 });
    shiftLoyalty("priests", -4);
    cheerEveryone(-2);
    city.folk = Math.max(0, city.folk - 4);
    recordDeed("unburied");
  }
  if (
    guild.how !== "thriving" &&
    crewOfGuild(guild) &&
    !guild.robbed &&
    random() < ROBS &&
    state.q.length < 3
  ) {
    guild.robbed = 1;
    queueScene(robbedTomb(guild));
  }
}
