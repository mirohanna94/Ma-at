// Guarding the border, and raiding across it. Some seasons the guards stop smugglers and take their gold, and in some there's
// nobody. Once they've been there for a while and are taken away, somebody notices. Soldiers from a guild can also be sent
// over the border for a season, from the war stone, and the people they rob don't forget it.
import { companiesAt } from "../army/companies.js";
import { ARMY_NOTES } from "../army/text.js";
import { CITIES } from "../text/cities.js";
import { guildById, guildOf, guildsOf, guildStore } from "./guilds.js";
import { calmAsks, fill, masterOf, says } from "./scenes.js";
import { ATTACKED, BORDER_NOTES, CAUGHT, INFORMER, RAID } from "./border-text.js";
import { ENEMIES, rememberWrong } from "../invasion/enemies.js";
import { kushKeepsPeace } from "../lands/nubia.js";
import { note, queueScene } from "../rules/chronicle.js";
import {
  cityName,
  crewById,
  crewsFeel,
  crewsOf,
  crewWorth,
  MARCHING,
  crewsLosePeople,
} from "../rules/city-crews.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { guestPerson, newGuest } from "../rules/later.js";
import { bringGold, weapons } from "../rules/metals.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { placeEveryone } from "../rules/orders.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";

const FINDS = 0.42; // how likely a season is to bring smugglers
const FIGHTS = 0.14;
const KNOWN_FOR = 2; // seasons on guard before anybody across the border has got used to it
const COMES = 0.8; // how likely it is that somebody attacks once the guards have gone
const TELLS_THE_TRUTH = 0.7;

export const guard = () => (guildStore().guard ??= { seasons: 0 });
const atHome = () => !(state.away && state.away.king);
const round = (number) => Math.round(number * 10) / 10;

export function borderPassesSeason() {
  raidersComeHome();
  const crews = crewsOf("border");
  const watch = state.guilds.guard;
  if (!crews.length) {
    if (watch) {
      nobodyOnGuard(watch);
    }
    return;
  }
  const before = guard();
  before.seasons++;
  if (before.attackAt) {
    // They came back in time.
    delete before.attackAt;
    delete before.stopped;
    note(BORDER_NOTES.back, "good");
  }
  const power = crews.reduce((sum, crew) => sum + crewWorth(crew, "border"), 0);
  const luck = random();
  if (luck < FIGHTS) {
    const dead = Math.max(2, Math.round(randInt(8, 18) / Math.max(1, power)));
    peopleDie(dead, "border");
    note(fill(BORDER_NOTES.fight, { dead }), "bad");
  } else if (luck < FIGHTS + FINDS) {
    const gold = round((1 + random() * 1.8) * power);
    if (!before.caught && atHome()) {
      before.caught = 1;
      queueScene(smugglersCaught(crews[0], gold));
    } else {
      bringGold(gold);
      note(fill(BORDER_NOTES.found, { gold }), "good");
    }
  } else {
    note(pick(BORDER_NOTES.nothing));
  }
}

function nobodyOnGuard(watch) {
  if (watch.seasons >= KNOWN_FOR && !watch.stopped) {
    watch.stopped = state.turn;
    if (random() < COMES) {
      watch.attackAt = state.turn + randInt(2, 4);
    }
    watch.toldAt = (watch.attackAt ?? state.turn + 3) - 1;
  }
  if (watch.toldAt <= state.turn) {
    delete watch.toldAt;
    if (atHome() && (watch.attackAt || random() < 1 - TELLS_THE_TRUTH)) {
      queueScene(somebodyHasHeard(watch));
    }
  }
  if (watch.attackAt <= state.turn) {
    delete watch.attackAt;
    delete watch.stopped;
    watch.seasons = 0;
    queueScene(borderIsAttacked());
  }
}

// ---- What they catch ----

function smugglersCaught(crew, gold) {
  const smuggler = newGuest(CAUGHT.role, { f: 0 });
  const guild = guildOf(crew);
  const who = guild ? masterOf(guild) : "foreman" + crew.id;
  const facts = { smuggler: guestPerson(smuggler).n };
  const say = (text) => fill(text, facts);
  const keep = () => {
    bringGold(gold);
    note(fill(BORDER_NOTES.found, { gold }), "good");
  };
  return says(
    who,
    "pleased",
    say(CAUGHT.open),
    [
      {
        t: CAUGHT.hire,
        sub: `You keep ${gold} gold`,
        f: () => {
          keep();
          guard().informer = { ...guestPerson(smuggler) };
          return says(smuggler, "pleased", CAUGHT.hireAnswer);
        },
      },
      {
        t: CAUGHT.punish,
        sub: `You keep ${gold} gold`,
        f: () => {
          keep();
          doDeed("You had smugglers beaten and sent to the mines", { justice: 1, mercy: -1 });
          return says(who, "calm", CAUGHT.punishAnswer);
        },
      },
      {
        t: CAUGHT.free,
        f: () => {
          doDeed("You let smugglers go home with their goods", { mercy: 1, justice: -1 });
          return says(smuggler, "calm", CAUGHT.freeAnswer);
        },
      },
    ],
    calmAsks(CAUGHT.asks.map((ask) => ({ t: ask.t, text: say(ask.text) }))),
  );
}

// Somebody whom you don't quite trust. He may be right.
function somebodyHasHeard(watch) {
  const who = newGuest(INFORMER.role, { f: 0 });
  if (watch.informer) {
    Object.assign(guestPerson(who), watch.informer, { r: INFORMER.role });
  }
  const known = !!watch.informer;
  return says(
    who,
    "calm",
    known ? INFORMER.known : INFORMER.stranger,
    [
      {
        t: INFORMER.believe,
        sub: INFORMER.believeSub,
        f: () => says(who, "pleased", INFORMER.believeAnswer),
      },
      {
        t: INFORMER.pay,
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          return says(who, "calm", INFORMER[watch.attackAt ? "payTrue" : "payFalse"]);
        },
      },
      {
        t: INFORMER.doubt,
        f: () => {
          delete watch.informer;
          return says(who, "calm", INFORMER.doubtAnswer);
        },
      },
    ],
    INFORMER.asks.map((ask) => ({ mood: "calm", t: ask.t, text: ask[watch.attackAt ? "true" : "false"] })),
  );
}

function borderIsAttacked() {
  const city = pick([7, 8].filter((index) => !state.cities[index].dead && !state.cities[index].held)) ?? 4;
  const stopped = companiesAt(city).length > 0;
  const grain = Math.min(state.grain, stopped ? 1 : randInt(3, 6));
  const dead = peopleDie(stopped ? randInt(3, 9) : randInt(15, 40));
  state.grain -= grain;
  pleaseCity(city, -10);
  note(fill(BORDER_NOTES.attacked, { dead, grain }), "bad");
  return says(
    "general",
    "hurt",
    fill(ATTACKED.open, { dead, grain: `${grain} grain` }) +
      (stopped ? " " + fill(ARMY_NOTES.stopped, { city: CITIES[city].n }) : ""),
    [
      {
        t: ATTACKED.chase,
        ok: () => state.at.barracks >= 1 || guildsOf("soldiers").length > 0,
        f: () => {
          const won = random() < 0.55 + (guildsOf("soldiers").length ? 0.25 : 0);
          state.grain += won ? Math.ceil(grain / 2) : 0;
          cheerEveryone(won ? 3 : -1);
          return says("general", won ? "pleased" : "hurt", won ? ATTACKED.chaseWon : ATTACKED.chaseLost);
        },
      },
      {
        t: ATTACKED.comfort,
        sub: "Costs 3 grain",
        ok: () => state.grain >= 3,
        f: () => {
          state.grain -= 3;
          pleaseCity(city, 10);
          doDeed("You sent bread to people whose farms had been burned", { bread: 1, mercy: 1 });
          return says("general", "calm", ATTACKED.comfortAnswer);
        },
      },
      { t: ATTACKED.nothing, f: () => says("general", "hurt", ATTACKED.nothingAnswer) },
    ],
    calmAsks(ATTACKED.asks),
  );
}

// ---- Raids ----

export const raidIsOut = () => !!state.guilds?.raid;
// The guild crew that could go, if there is one that isn't busy somewhere else.
export const whoCouldRaid = () =>
  (state.cityCrews || []).find(
    (crew) =>
      guildOf(crew)?.trade === "soldiers" &&
      crew.men >= 60 &&
      (!crew.place || crew.place === "barracks" || crew.place === "border"),
  );
export const RAID_FOOD = 2; // grain

export function planRaid(crew) {
  const guild = guildOf(crew);
  const who = masterOf(guild);
  const goals = ["libya", "coast", ...(kushKeepsPeace() ? [] : ["kush"])];
  return says(who, "pleased", RAID.where, [
    ...goals.map((foe) => ({
      t: RAID.goals[foe],
      sub: `Costs ${RAID_FOOD} grain. They’ll be gone for this season, and it won’t be forgotten`,
      ok: () => state.grain >= RAID_FOOD,
      f: () => {
        state.grain -= RAID_FOOD;
        guildStore().raid = { crew: crew.id, foe, back: state.turn + 1 };
        crew.place = MARCHING;
        placeEveryone();
        note(fill(BORDER_NOTES.raid, { city: cityName(crew) }));
        return says(who, "pleased", RAID.go);
      },
    })),
    { t: RAID.no, f: () => says(who, "calm", RAID.noAnswer) },
  ]);
}

function raidersComeHome() {
  const { raid } = state.guilds;
  if (!raid || raid.back > state.turn) {
    return;
  }
  delete state.guilds.raid;
  const crew = crewById(raid.crew);
  const guild = crew && guildById(crew.guild);
  if (!guild) {
    return;
  }
  const strength = crewWorth(crew, "barracks") + Math.min(0.5, weapons().men * 0.15);
  const won = random() < 0.45 + strength * 0.25;
  crewsLosePeople(MARCHING, won ? randInt(3, 15) : randInt(25, 55));
  crew.place = null;
  crewsFeel(crew, won ? 6 : -10);
  rememberWrong(raid.foe);
  const gold = won ? round(2.5 + random() * 2.5 * strength) : 0;
  const grain = won ? randInt(1, 3) : 0;
  bringGold(gold);
  state.grain += grain;
  doDeed("You sent soldiers over the border to rob people", {
    wealth: 1,
    soldiers: won ? 2 : 1,
    mercy: -1,
  });
  const facts = {
    people: ENEMIES[raid.foe].n,
    home: ENEMIES[raid.foe].inHome,
    gold: `${gold} gold`,
    grain: `${grain} grain`,
  };
  note(fill(BORDER_NOTES[won ? "raidWon" : "raidLost"], facts), won ? "good" : "bad");
  if (atHome()) {
    const who = masterOf(guild);
    queueScene(
      says(
        who,
        won ? "pleased" : "hurt",
        fill(won ? RAID.won : RAID.lost, facts),
        [
          {
            t: RAID.share,
            ok: () => won && state.gold >= 1,
            sub: "Costs 1 gold",
            f: () => {
              state.gold -= 1;
              crewsFeel(crew, 12);
              return says(who, "pleased", RAID.shareAnswer);
            },
          },
          {
            t: won ? RAID.well : RAID.mourn,
            f: () => says(who, "calm", won ? RAID.wellAnswer : RAID.mournAnswer),
          },
        ],
        calmAsks([won ? RAID.askWon : RAID.askLost]),
      ),
    );
  }
}
