// A city that the enemy holds: what they break, how it goes on without you, and three ways to get it back.
import { hundredsToMarch } from "../army/companies.js";
import { comparedInWords, readyToMarch } from "../army/words.js";
import { enemyStoneInCity, enemyStoneRemains } from "../events/enemy-stone.js";
import { victoryStela } from "../events/victory-stela.js";
import { armyStrength, callBattle } from "../rules/battle.js";
import { newNoble } from "../rules/characters.js";
import { addBond, addFolk, addTrust } from "../rules/cities.js";
import { raidersBurn } from "../rules/city-harm.js";
import { remembers } from "../rules/city-moods.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { peopleJoin, someDead } from "../rules/deaths.js";
import { catchIllness } from "../rules/doctor.js";
import { FACTIONS } from "../rules/factions.js";
import { doDeed, forgetPerson } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest } from "../rules/later.js";
import { putUpMemorial } from "../rules/memorials.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { enemiesBreakStatue } from "../rules/statue-damage.js";
import { ABYDOS, enemiesWreck, osiris } from "../rules/upkeep.js";
import { spendMonth } from "../rules/time.js";
import { clamp } from "../lib/maths.js";
import { CITIES } from "../text/cities.js";
import { OSIRIS_FALLS } from "../text/upkeep.js";
import { piecesOfOsiris } from "../events/upkeep.js";
import { LOST } from "./battle-text.js";
import { deathsText, fill, heldCity, loseFighters, march } from "./enemies.js";
import { CHIEF_WRITES, HOME_AGAIN, LETTER_OUT, TAKE_BACK } from "./lost-city-text.js";
import { buildersOffer, theWallIsBroken } from "../guilds/city-walls-scenes.js";
import { asked, order, queueMarch, speak } from "./scene.js";
import { endMarch, factsOfMarch, goldPrice } from "./talks.js";

const STAYS = { gold: 3, hunger: Infinity, grudge: 9 }; // seasons before they leave by themselves

export function cityFalls(dead, text, traitor) {
  const { city: index, why } = march();
  const city = state.cities[index];
  const story = { more: { dead: deathsText(dead) } };
  const hadStatue = enemiesBreakStatue(index, fill("{foe}"));
  if (!hadStatue) {
    city.god = clamp(city.god - 18, 0, 100);
  }
  enemiesWreck(index, fill("{foe}"), march().foe);
  theWallIsBroken(index);
  city.held = { turn: state.turn };
  raidersBurn(index, march().foe);
  march().fell = dead;
  city.stage = city.hot = 0;
  march().traitor = traitor ? 1 : 0;
  addFolk(city, -18);
  addTrust(city, dead ? -10 : -4);
  state.grain = Math.max(0, state.grain - 6);
  state.gold = Math.max(0, state.gold - 2);
  cheerEveryone(-4);
  shiftLoyalty("gov", -5);
  FACTIONS.forEach((faction) => shiftLoyalty(faction, -3));
  enemyStoneInCity(march().foe, index);
  endMarch("held");
  note(
    fill("{city} was lost to {foe}. ") + (dead ? dead + " people died." : "Everybody was taken off by boat."),
    "bad",
  );
  const who = traitor ? newGuest(fill("Doorkeeper of the temple, {city}")) : "noble" + index;
  const { god, left, back, blame } = LOST;
  queueMarch(
    speak(who, "hurt", text, {
      ...story,
      look: { raid: index },
      asks: [
        asked(god, index === ABYDOS ? OSIRIS_FALLS : hadStatue ? god.statue : god.shrine, { mood: "hurt" }),
        asked(left, left[why], { mood: "hurt" }),
      ],
      opts: [
        // The doorkeeper never opened the gate, and isn't to blame for getting out.
        order(back, () => void addBond(city, 6), {
          says: traitor
            ? "Thank you, my lord. I’ve brought the key with me. I don’t know why. There isn’t a door."
            : back.text,
        }),
        ...(traitor
          ? []
          : [
              order(
                blame,
                () => {
                  recordDeed("scorn");
                  addBond(city, -14);
                },
                { mood: "hurt" },
              ),
            ]),
      ],
    }),
  );
}

// Once a season, while they are still there.
export function lostCityPassesSeason() {
  const index = heldCity();
  const city = state.cities[index];
  const { why } = march();
  const seasons = state.turn - city.held.turn;
  addFolk(city, -2);
  if (seasons >= STAYS[why]) {
    regain(why === "gold" ? "emptied" : "bought");
  } else if (seasons === 1) {
    letterFromInside(city, why);
  } else if (why !== "gold" && seasons % 3 === 0) {
    chiefWrites(why);
  }
}

function letterFromInside(city, why) {
  const { coming, bread, silent } = LETTER_OUT;
  queueMarch(
    speak("eyes", "hurt", LETTER_OUT[why], {
      letter: 1,
      opts: [
        order(coming, () => void addTrust(city, 5)),
        order(
          bread,
          () => {
            state.grain -= 3;
            addTrust(city, 10);
            addFolk(city, 6);
            recordDeed("fed", 1);
          },
          { ok: () => state.grain >= 3 },
        ),
        order(
          silent,
          () => {
            recordDeed("deaf");
            addTrust(city, -10);
            remembers(state.cities.indexOf(city), "noAnswer", 0);
          },
          { mood: "hurt" },
        ),
      ],
    }),
  );
}

function chiefWrites(why) {
  const { law, name, gold, no } = CHIEF_WRITES;
  const price = goldPrice();
  queueMarch(
    speak("chief", "calm", CHIEF_WRITES[why], {
      letter: 1,
      more: { price },
      asks: why === "hunger" ? [asked(law, law.text, { who: "vizier" })] : [],
      opts: [
        why === "hunger"
          ? order(name, () => void chiefBecomesLeader(), { who: "vizier" })
          : order(
              { ...gold, sub: "Costs " + price + " gold" },
              () => {
                state.gold -= price;
                shiftLoyalty("army", -5);
                doDeed(fill("You gave back the gold, and {foe} left {city}"), {
                  justice: 1,
                  truth: 1,
                  wealth: -1,
                });
                regain("bought");
              },
              { who: "vizier", ok: () => state.gold >= price },
            ),
        order(no, null, { who: "vizier" }),
      ],
    }),
  );
}

// It happened: Libyan chiefs ended up ruling cities of the Delta in the pharaoh's name, and later as pharaohs.
function chiefBecomesLeader() {
  const index = heldCity();
  const city = state.cities[index];
  const { chief } = march();
  delete city.held;
  forgetPerson("city" + index);
  city.noble = { ...chief, r: fill("Leader of {city}, once chief of the Meshwesh") };
  city.nob2 = 1;
  city.rebel = 0;
  city.bond = 60;
  addFolk(city, 14);
  addTrust(city, 4);
  city.settlers = 1;
  peopleJoin(200);
  shiftLoyalty("priests", -8);
  endMarch("settled");
  note(fill("{chief} knelt to you, and holds {city} in your name."), "good");
  comeBackLater("settlers-son", 9, factsOfMarch());
  enemyStoneRemains(index, "settled");
}

function regain(how) {
  const index = heldCity();
  const city = state.cities[index];
  delete city.held;
  if (march().traitor) {
    newNoble(index);
  }
  city.folk = Math.max(city.folk, 32);
  addTrust(city, how === "fought" ? 16 : 6);
  if (how === "fought") {
    remembers(index, "wonBack", 1);
  }
  addBond(city, how === "fought" ? 14 : 4);
  if (how !== "emptied") {
    cheerEveryone(2);
  }
  endMarch(how === "fought" ? "won" : "gone");
  note(fill("{city} is yours again."), "good");
  // Nobody could put up a stone while the enemy was inside.
  putUpMemorial(index, march().fell ?? 0);
  enemyStoneRemains(index, how);
  const woman = newGuest(fill("Bakes at {city}"), { f: 1 });
  const { accused, hear } = HOME_AGAIN;
  const spoken = {
    who: "general",
    mood: "calm",
    text: fill(accused, { woman: guestPerson(woman).n }),
    opts: [order(hear, () => herStory(woman, city)), ...judgeHer(city, "general")],
  };
  queueMarch(
    speak("general", how === "fought" ? "pleased" : "calm", HOME_AGAIN[how], {
      opts: [{ t: "What is it?", f: () => spoken }],
    }),
  );
  if (index === ABYDOS && osiris().down) {
    piecesOfOsiris();
  }
  buildersOffer(index);
}

function judgeHer(city) {
  const { free, send, punish } = HOME_AGAIN;
  return [
    order(
      free,
      () => {
        recordDeed("just", 1);
        addTrust(city, 6);
        doDeed("You freed a woman who had baked for the enemy", { justice: 2, mercy: 1 });
      },
      { who: "general" },
    ),
    order(send, null, { who: "general" }),
    order(
      punish,
      () => {
        recordDeed("false");
        addTrust(city, -4);
        doDeed("You let a crowd have the woman who had baked for the enemy", { justice: -2, mercy: -2 });
      },
      { who: "general", mood: "hurt" },
    ),
  ];
}

function herStory(woman, city) {
  const { prove } = HOME_AGAIN;
  return {
    who: woman,
    mood: "afraid",
    text: HOME_AGAIN.woman,
    opts: [
      {
        t: prove.t,
        f: () => ({
          who: woman,
          mood: "hurt",
          text: prove.brave,
          opts: [
            {
              t: "Ask him by himself.",
              f: () => ({ who: "general", mood: "calm", text: prove.text, opts: judgeHer(city) }),
            },
            ...judgeHer(city),
          ],
        }),
      },
      ...judgeHer(city),
    ],
  };
}

const theirsNow = () => clamp(march().n - (march().why === "gold" ? 1 : 0), 1, 5);
const oursNow = () => clamp(armyStrength() + (state.cities[heldCity()].you >= 45 ? 1 : 0), 1, 5);

// What the pharaoh can say to the commander while a city is held. One try a season.
export function takeBackOption() {
  if (heldCity() < 0 || hundredsToMarch() < 2 || state.away || march().tried === state.turn) {
    return [];
  }
  return [
    {
      t: fill(TAKE_BACK.t),
      sub: readyToMarch(oursNow()),
      f: () => {
        const helped = state.cities[heldCity()].you >= 45 ? TAKE_BACK.with : fill(TAKE_BACK.without);
        return speak("general", "pleased", TAKE_BACK.ready, {
          more: { matched: comparedInWords(oursNow(), theirsNow()), helped },
          opts: [
            { t: TAKE_BACK.lead, sub: "Takes a month. You may be hurt", f: () => storm(true) },
            { t: TAKE_BACK.send, f: () => storm(false) },
            { t: TAKE_BACK.wait, f: () => ({ mood: "hurt", text: TAKE_BACK.waited }) },
          ],
        });
      },
    },
  ];
}

function storm(self) {
  march().tried = state.turn;
  if (self) {
    spendMonth();
  }
  callBattle({
    me: oursNow(),
    foe: theirsNow(),
    self,
    place: CITIES[heldCity()].n,
    text: fill(TAKE_BACK.battle),
    done: (won) => (won ? cityTakenBack(self) : stillTheirs(self)),
  });
  return null;
}

function cityTakenBack(self) {
  march().fell = (march().fell ?? 0) + loseFighters(someDead(20, 60));
  shiftLoyalty("army", self ? 14 : 9);
  FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
  const { foe, city } = march();
  regain("fought");
  victoryStela({ foe, city, led: self ? 1 : 0 });
}

function stillTheirs(self) {
  const dead = loseFighters(someDead(40, 110));
  march().fell = (march().fell ?? 0) + dead;
  shiftLoyalty("army", -8);
  if (self) {
    state.king.left -= 1;
    state.king.hurt = 1;
    catchIllness("wound");
  }
  note(fill("Your army couldn’t take {city} back. ") + dead + " men died.", "bad");
  queueMarch(
    speak("general", "hurt", TAKE_BACK.lost, {
      more: { dead },
      opts: [{ t: "We’ll try again when we’re stronger.", f: () => null }],
    }),
  );
}
