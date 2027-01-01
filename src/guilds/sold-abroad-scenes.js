// The people who come to court about what the merchants sell: their master with the first tax, whoever notices that it isn't all of
// it, and the master again when he's asked about that. The rules are in sold-abroad.js, and the words in sold-abroad-text.js.
import { crewOfGuild, guildById, guildsOf, guildStore, peopleIn } from "./guilds.js";
import { factsOf, fill, masterOf, says } from "./scenes.js";
import { hasExtra, makers, MAKERS, scribesCount } from "./sold-abroad.js";
import {
  FIRST_SALE,
  HARBOUR_COUNTED,
  MERCHANT_CAUGHT,
  NOT_ALL_OF_IT,
  REMEMBERS,
  SOLD_NOTES,
} from "./sold-abroad-text.js";
import { round } from "./supplies.js";
import { newMaster } from "./teaching.js";
import { natureOfMaster } from "../mines/shut-mines.js";
import { note, queueScene, recordDeed } from "../rules/chronicle.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { pleaseCity } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";

const SOMEBODY_WONDERS = 0.35; // each year that some of it is hidden, and there are no scribes to see it
const WORTH_A_HEARING = 0.5; // gold
const SEEN_COMING = 0.3;
const FOUND_EARLY = 0.75; // how much is still there, if nobody has counted

export const factsOfMaker = (guild) => ({ ...factsOf(guild), goods: MAKERS[guild.trade] });
const inFull = (asks, facts) => asks.map((ask) => ({ mood: "calm", ...ask, text: fill(ask.text, facts) }));

// Once a year, when they have come home. At most one of them comes to court.
export function merchantsAreHeard(guild, { sellers, tax, tribute }) {
  if (!sellers.length || state.away?.king) {
    return;
  }
  const store = guildStore();
  if (!store.sells) {
    store.sells = 1;
    queueScene(firstSale(guild, sellers[0], tax + tribute));
  } else if ((guild.hid || 0) >= WORTH_A_HEARING && guild.leftAlone !== guild.master.n && !guild.counted) {
    if (scribesCount()) {
      queueScene(notAllOfIt(guild, "scribes"));
    } else if (random() < SOMEBODY_WONDERS) {
      queueScene(notAllOfIt(guild, "maker"));
    }
  }
}

function firstSale(guild, maker, gold) {
  const who = masterOf(guild);
  const facts = { ...factsOfMaker(maker), gold: Math.max(1, Math.round(gold)) };
  return withQuestions(
    says(
      who,
      "pleased",
      fill(FIRST_SALE.open, facts),
      [
        { t: FIRST_SALE.take, f: () => says(who, "pleased", fill(FIRST_SALE.takeAnswer, facts)) },
        {
          t: FIRST_SALE.give,
          sub: fill(FIRST_SALE.giveSub, facts),
          ok: () => state.gold >= facts.gold,
          f: () => {
            state.gold -= facts.gold;
            pleaseCity(maker.city, 8);
            doDeed(FIRST_SALE.deed, { bread: 1, mercy: 1 });
            return says(who, "calm", FIRST_SALE.giveAnswer);
          },
        },
      ],
      inFull(FIRST_SALE.asks, facts),
    ),
  );
}

// ---- Somebody notices ----

const goldBack = (guild, share) => Math.max(1, Math.round((guild.hid || 0) * share));

function notAllOfIt(guild, seenBy) {
  const maker = makers().find(hasExtra);
  const facts = { ...factsOfMaker(maker), gold: goldBack(guild, 1) };
  const scribes = seenBy === "scribes";
  const who = scribes
    ? masterOf(guildsOf("scribes").find(({ how }) => how === "thriving"))
    : newGuest(NOT_ALL_OF_IT.makerIs, { f: 0 });
  return withQuestions(
    says(
      who,
      "calm",
      fill(NOT_ALL_OF_IT[seenBy], facts),
      [
        { t: NOT_ALL_OF_IT.bring, f: () => merchantIsCaught(guild, scribes ? 1 : FOUND_EARLY) },
        ...(scribes
          ? []
          : [
              {
                t: NOT_ALL_OF_IT.count,
                sub: NOT_ALL_OF_IT.countSub,
                f: () => {
                  guild.counted = 1;
                  note(SOLD_NOTES.harbour);
                  comeBackSurely("harbour-is-counted", [5, 8], { id: guild.id, master: guild.master.n });
                  return says(who, "calm", NOT_ALL_OF_IT.countAnswer);
                },
              },
            ]),
        {
          t: NOT_ALL_OF_IT.leave,
          f: () => {
            guild.leftAlone = guild.master.n;
            theyFeel(guild, 5);
            doDeed(NOT_ALL_OF_IT.leaveDeed, { mercy: 1, justice: -1 });
            return says(who, "calm", NOT_ALL_OF_IT.leaveAnswer[seenBy]);
          },
        },
      ],
      inFull(NOT_ALL_OF_IT.asks[seenBy], facts),
    ),
  );
}

// ---- What becomes of him ----

const theyFeel = (guild, change) => crewOfGuild(guild) && crewsFeel(crewOfGuild(guild), change);

function merchantIsCaught(guild, share) {
  const who = masterOf(guild);
  const nature = natureOfMaster(guild);
  const facts = {
    ...factsOfMaker(makers().find(hasExtra) ?? makers()[0] ?? guild),
    gold: goldBack(guild, share),
  };
  const itIsOver = () => {
    delete guild.hid;
    delete guild.counted;
  };
  const paysBack = () => {
    bringGold(facts.gold);
    itIsOver();
  };
  return withQuestions(
    says(
      who,
      nature.tr[0] > 1 ? "afraid" : "calm",
      fill(lineFor(nature, MERCHANT_CAUGHT.open), facts),
      [
        {
          t: MERCHANT_CAUGHT.forgive,
          sub: fill(MERCHANT_CAUGHT.brings, facts),
          f: () => {
            paysBack();
            theyFeel(guild, 4);
            nature.tr[3] = 1; // he has learned something
            doDeed(MERCHANT_CAUGHT.forgiveDeed, { mercy: 2, justice: -1 });
            comeBackLater("merchant-remembers", [9, 15], { id: guild.id, master: guild.master.n });
            return says(who, "pleased", MERCHANT_CAUGHT.forgiveAnswer);
          },
        },
        {
          t: MERCHANT_CAUGHT.makers,
          sub: MERCHANT_CAUGHT.makersSub,
          f: () => {
            itIsOver();
            new Set(makers().map(({ city }) => city)).forEach((city) => pleaseCity(city, 6));
            nature.tr[3] = 1;
            doDeed(MERCHANT_CAUGHT.makersDeed, { justice: 2, bread: 1 });
            return says(who, "hurt", MERCHANT_CAUGHT.makersAnswer);
          },
        },
        {
          t: MERCHANT_CAUGHT.dismiss,
          sub: fill(MERCHANT_CAUGHT.brings, facts),
          f: () => {
            paysBack();
            theyFeel(guild, -3);
            doDeed(MERCHANT_CAUGHT.dismissDeed, { justice: 2 });
            const { n: next } = newMaster(guild);
            return says(who, "hurt", fill(MERCHANT_CAUGHT.dismissAnswer, { next }));
          },
        },
        {
          t: MERCHANT_CAUGHT.kill,
          sub: fill(MERCHANT_CAUGHT.killSub, facts),
          f: () => {
            paysBack();
            theyFeel(guild, -10);
            recordDeed("kill");
            doDeed(MERCHANT_CAUGHT.killDeed, { mercy: -3, justice: 1, wealth: 1 });
            newMaster(guild);
            return says(who, "hurt", MERCHANT_CAUGHT.killAnswer);
          },
        },
      ],
      inFull(MERCHANT_CAUGHT.asks, facts),
    ),
  );
}

// ---- Months later ----

// The same guild, with the same people in it and the same master.
function stillLeads({ id, master }) {
  const guild = guildById(id);
  return guild && guild.master.n === master && peopleIn(guild) > 0 ? guild : null;
}

onLater({
  "harbour-is-counted": (facts) => {
    const guild = stillLeads(facts);
    if (guildById(facts.id)) {
      delete guildById(facts.id).counted;
    }
    if (!guild?.hid) {
      return null;
    }
    const who = newGuest(HARBOUR_COUNTED.who, { f: 0 });
    const warned = random() < SEEN_COMING;
    return says(who, "calm", HARBOUR_COUNTED[warned ? "warned" : "found"], [
      { t: HARBOUR_COUNTED.bring, f: () => merchantIsCaught(guild, warned ? FOUND_EARLY : 1) },
      { t: HARBOUR_COUNTED.leave, f: () => null },
    ]);
  },
  "merchant-remembers": (facts) => {
    const guild = stillLeads(facts);
    if (!guild) {
      return null;
    }
    const who = masterOf(guild);
    return says(who, "pleased", REMEMBERS.open, [
      {
        t: REMEMBERS.keepsJar,
        sub: REMEMBERS.keepsJarSub,
        f: () => {
          const store = guildStore();
          store.myrrh = round((store.myrrh || 0) + 1);
          return says(who, "pleased", REMEMBERS.keepsJarAnswer);
        },
      },
      {
        t: REMEMBERS.yours,
        f: () => {
          theyFeel(guild, 8);
          return says(who, "pleased", REMEMBERS.yoursAnswer);
        },
      },
    ]);
  },
});
