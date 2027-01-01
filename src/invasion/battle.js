// The day that the enemy arrives: the last choice, the battle, and what to do with the ones who gave up.
import { horsesCaught } from "../horses/horses.js";
import { horsesTaken } from "../horses/scenes.js";
import { addBond, addFolk, addTrust } from "../rules/cities.js";
import { victoryStela } from "../events/victory-stela.js";
import { callBattle } from "../rules/battle.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { someDead } from "../rules/deaths.js";
import { catchIllness } from "../rules/doctor.js";
import { FACTIONS } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater } from "../rules/later.js";
import { putUpMemorial } from "../rules/memorials.js";
import { cheerEveryone } from "../rules/moods.js";
import { deedPullsKing } from "../rules/nature.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";
import { CITIES } from "../text/cities.js";
import { ARRIVAL, AT_THE_WALL, BATTLE, LAST_CHOICE, LOST, PRICE, PRISONER, WON } from "./battle-text.js";
import {
  deathsText,
  defenders,
  fill,
  loseFighters,
  march,
  ourStrength,
  peopleHelp,
  rememberWrong,
  wordsFor,
} from "./enemies.js";
import { cityFalls } from "./lost-city.js";
import { wallHolds } from "../guilds/city-walls.js";
import { askAboutWall, theWallHeld, theyGaveUp } from "../guilds/city-walls-scenes.js";
import { STILL_OUTSIDE } from "../guilds/city-walls-text.js";
import { random } from "../rules/random.js";
import { asked, byNature, order, queueMarch, speak } from "./scene.js";
import { endMarch, factsOfMarch, giveThemLand, goldPrice, grainPrice } from "./talks.js";

const cityOfMarch = () => state.cities[march().city];
const GIVES_UP = { hunger: 0.3, gold: 0.4, grudge: 0.2 }; // how likely it is, each season outside a high wall

export function enemyArrives() {
  if (march().siege) {
    stillOutside();
    return;
  }
  const { plan, quiet, hidden, paid } = march();
  march().here = 1;
  const walls = plan === "walls" || plan === "shelter";
  if (walls) {
    addFolk(cityOfMarch(), plan === "shelter" ? -2 : -6);
    state.grain = Math.max(0, state.grain - 3);
  }
  if (hidden) {
    addTrust(cityOfMarch(), -10);
    addBond(cityOfMarch(), -8);
  }
  if (quiet === "within") {
    march().opened = 1;
  }
  const how =
    quiet === "within" ? "within" : quiet === "returned" ? "returned" : hidden ? "secret" : plan || "open";
  queueMarch(theLastChoice(ARRIVAL[how], { paid }));
}

// They're camped outside a high wall, and everybody inside is eating what's left.
function stillOutside() {
  if (random() < GIVES_UP[march().why]) {
    endMarch("gone");
    theyGaveUp();
    return;
  }
  addFolk(cityOfMarch(), -5);
  state.grain = Math.max(0, state.grain - 2);
  queueMarch(theLastChoice(STILL_OUTSIDE.text));
}

function theLastChoice(text, more) {
  const { quiet, why, asksPrice } = march();
  const { see, people } = AT_THE_WALL;
  const mayPay = !quiet && !asksPrice;
  return speak("general", "afraid", text, {
    more,
    asks: [
      asked(see, see.text),
      asked(people, peopleHelp() ? people.with : people.against),
      ...askAboutWall(),
    ],
    opts: [
      order(LAST_CHOICE.lead, () => fight(true)),
      order(LAST_CHOICE.send, () => fight(false)),
      ...(mayPay ? [order(LAST_CHOICE.pay, () => theirPrice(why))] : []),
      order(LAST_CHOICE.leave, () => {
        deedPullsKing("leavesCity");
        shiftLoyalty("army", -5);
        doDeed(fill("You put the people of {city} on boats, and let the city go"), {
          mercy: 2,
          kin: 1,
          soldiers: -1,
        });
        cityFalls(0, LOST.leaderLeft);
        return null;
      }),
    ],
  });
}

// It costs more now than it would have before they walked here.
function theirPrice(why) {
  march().asksPrice = 1;
  if (why === "grudge") {
    return speak("general", "afraid", PRICE.grudge, { opts: theLastChoice("").opts.filter(isOrder) });
  }
  const kind = why === "hunger" ? "grain" : "gold";
  const price = kind === "grain" ? grainPrice() + 4 : goldPrice() + 3;
  return speak("general", "calm", PRICE[why], {
    more: { price },
    opts: [
      {
        t: PRICE.pay,
        unlike: "very brave",
        sub: "Costs " + price + " " + kind,
        ok: () => state[kind] >= price,
        f: () => {
          state[kind] -= price;
          deedPullsKing("paysThemOff");
          shiftLoyalty("army", -8);
          endMarch("gone");
          note(fill("{Foe} were paid to go away from {city}."));
          if (kind === "gold") {
            state.easyMark = state.turn;
            comeBackLater("heard-that-you-pay", [2, 4], factsOfMarch());
          }
          return { mood: "hurt", text: PRICE.paid };
        },
      },
      ...theLastChoice("").opts.filter(isOrder),
    ],
  });
}

const orderNames = [LAST_CHOICE.lead.t, LAST_CHOICE.leave.t];
const isOrder = (option) =>
  orderNames.some((name) => fill(name) === option.t) || option.t === fill(LAST_CHOICE.send.t);

function fight(self) {
  deedPullsKing(self ? "leads" : "letsOthersGo");
  const { inside, secured, quiet, city } = march();
  const opened = inside && !secured && quiet !== "within";
  if (opened) {
    march().opened = 1;
  }
  callBattle({
    me: ourStrength(),
    companies: defenders(),
    defend: true,
    foe: march().n,
    see: march().counted,
    self,
    place: CITIES[city].n,
    text: fill((self ? BATTLE.self : BATTLE.sent) + (opened ? BATTLE.opened : "")),
    done: (won, fallen) => (won ? enemyBeaten(self, fallen) : cityLost(self, opened, fallen)),
  });
  return null;
}

function enemyBeaten(self, fallen) {
  const { plan, why } = march();
  const dead = loseFighters(someDead(10, 50)) + fallen;
  putUpMemorial(march().city, dead);
  const loot = plan === "open" ? 3 : 0;
  state.gold += loot;
  addBond(cityOfMarch(), 10);
  addTrust(cityOfMarch(), 14);
  cheerEveryone(3);
  shiftLoyalty("army", self ? 12 : 7);
  if (self) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
    state.king.nick = state.king.nick || fill("who stood at {city}");
  } else {
    state.fac.army.amb = clamp(state.fac.army.amb + 0.12, 0, 1.6);
  }
  endMarch("won");
  horsesTaken(horsesCaught());
  note(fill("{Foe} were beaten at {city}. ") + capitalDead(dead), "good");
  queueMarch(
    speak("general", "pleased", self ? WON.self : WON.sent, {
      more: { dead: deathsText(dead) },
      asks: [asked(WON.left, WON.left[why], { mood: why === "gold" ? "calm" : "hurt" })],
      opts: [
        {
          t: "Read me their names tonight. And bring me the chief.",
          unlike: "very guarded, very harsh",
          ...(loot ? { sub: "Brought home " + loot + " gold" } : {}),
          f: () => {
            recordDeed("names", 1);
            queueMarch(chiefOnHisKnees(self));
            return null;
          },
        },
      ],
    }),
  );
}

const inFacts = ({ guest, chief }) => ({ guest, chief });

const capitalDead = (dead) => (dead ? dead + " of your people died." : "Nobody of yours died.");

function chiefOnHisKnees(self) {
  const { chief, why, foe, city } = march();
  // The carver comes with his drawing once it's known what became of the chief.
  const stela = (fate) =>
    victoryStela({ foe, city, led: self ? 1 : 0, fate, ...(fate === "land" ? inFacts(factsOfMarch()) : {}) });
  const { ask, land, home, mine, kill } = PRISONER;
  const text = chief.r.startsWith("Brother") ? PRISONER.brother : PRISONER.open;
  return speak("chief", "calm", text, {
    asks: [
      asked(ask, byNature(chief, ask)),
      asked(PRISONER.why, PRISONER.why[why], { mood: why === "gold" ? "calm" : "hurt" }),
    ],
    opts: [
      order(
        land,
        () => {
          giveThemLand(why === "hunger" ? 200 : 100);
          stela("land");
        },
        {
          says: wordsFor(land, why === "hunger" ? "hunger" : "any"),
          mood: why === "hunger" ? "hurt" : "calm",
        },
      ),
      order(
        home,
        () => {
          state.grain -= 3;
          recordDeed("mercy", 1);
          doDeed(fill("You sent {foe} home with bread after you had beaten them"), {
            mercy: 3,
            bread: 1,
            soldiers: -1,
          });
          comeBackLater("bow-from-the-chief", 9, factsOfMarch());
          stela("home");
        },
        { ok: () => state.grain >= 3 },
      ),
      order(
        mine,
        () => {
          state.gold += 6;
          recordDeed("gold");
          doDeed(fill("You sent {foe} to die in the gold mine"), { mercy: -3, wealth: 2 });
          rememberWrong(foe, { killed: 1 });
          stela("dead");
        },
        { mood: "hurt" },
      ),
      order(
        kill,
        () => {
          recordDeed("kill");
          doDeed(fill("You had {chief} killed on his knees"), { mercy: -3, soldiers: 1 });
          rememberWrong(foe, { killed: 1 });
          stela("dead");
        },
        { mood: "angry" },
      ),
    ],
  });
}

function cityLost(self, opened, fallen) {
  const { city, siege, quiet } = march();
  const held = !opened && quiet !== "within" && wallHolds(city, siege);
  const dead = loseFighters(held ? someDead(20, 70) : someDead(40, 120)) + fallen;
  shiftLoyalty("army", -8);
  if (self) {
    state.king.left -= 2;
    state.king.hurt = 1;
    catchIllness("wound");
  }
  if (held) {
    theWallHeld(self, dead);
    return;
  }
  cityFalls(dead, opened ? LOST.doorkeeper : LOST.leader, opened);
}
