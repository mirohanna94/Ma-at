// The keepers of the dead: one of them who robs a tomb once the linen stops coming, and a new priest who would rather have
// his own people bury the dead.
import { crewOfGuild, guildById } from "./guilds.js";
import { calmAsks, factsOf, fill, masterOf, says } from "./scenes.js";
import { PRIEST, ROBBED } from "./keepers-text.js";
import { godFrom, homeOfGod, shiftFollowing, templePriest } from "../gods/faith.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { bringGold } from "../rules/metals.js";

export function robbedTomb(guild) {
  const master = masterOf(guild);
  const thief = newGuest(ROBBED.role, { f: 0 });
  const facts = { ...factsOf(guild), thief: guestPerson(thief).n };
  const later = { id: guild.id, guest: thief };
  const say = (text) => fill(text, facts);
  const judge = () =>
    says(thief, "afraid", say(ROBBED.thief), [
      {
        t: ROBBED.mercy,
        unlike: "very harsh, very devout",
        f: () => {
          doDeed("You spared a keeper of the dead who had robbed a tomb to feed his family", {
            mercy: 2,
            gods: -1,
          });
          comeBackLater("keeper-who-robbed", [4, 8], { ...later, spared: 1 });
          return says(thief, "hurt", ROBBED.mercyAnswer);
        },
      },
      {
        t: ROBBED.punish,
        f: () => {
          doDeed("You had a keeper of the dead punished for robbing a tomb", {
            justice: 2,
            gods: 1,
            mercy: -1,
          });
          crewsFeel(crewOfGuild(guild) || { love: 0 }, -8);
          comeBackLater("keeper-who-robbed", [4, 8], later);
          return says(master, "hurt", say(ROBBED.punishAnswer));
        },
      },
      {
        t: ROBBED.gold,
        unlike: "devout",
        f: () => {
          bringGold(2);
          doDeed("You kept the gold that was stolen from a dead man", { gods: -3, old: -2, wealth: 1 });
          return says(master, "angry", ROBBED.goldAnswer);
        },
      },
    ]);
  return says(
    master,
    "hurt",
    say(ROBBED.open),
    [
      { t: ROBBED.bring, f: judge },
      {
        t: ROBBED.quiet,
        f: () => {
          shiftLoyalty("priests", -3);
          return says(master, "hurt", ROBBED.quietAnswer);
        },
      },
    ],
    calmAsks(ROBBED.asks.map((ask) => ({ t: ask.t, text: say(ask.text) }))),
  );
}

export function newPriestWants(guild) {
  const priest = templePriest(guild.city);
  const who = newGuest(fill(PRIEST.role, factsOf(guild)), { f: priest.hat === "queen" ? 1 : 0 });
  guestPerson(who).n = priest.n || guestPerson(who).n;
  const facts = { ...factsOf(guild), god: godFrom(homeOfGod(guild.city)).g };
  const say = (text) => fill(text, facts);
  return says(
    who,
    "calm",
    say(PRIEST.open),
    [
      {
        t: PRIEST.his,
        f: () => {
          const crew = crewOfGuild(guild);
          if (crew) {
            crew.men = Math.round(crew.men / 2);
          }
          guild.how = guild.how === "thriving" ? "struggling" : guild.how;
          shiftFollowing(guild.city, 12);
          pleaseCity(guild.city, 5);
          comeBackLater("keepers-sent-away", [2, 4], { id: guild.id });
          return says(who, "pleased", PRIEST.hisAnswer);
        },
      },
      {
        t: PRIEST.old,
        f: () => {
          shiftFollowing(guild.city, -8);
          doDeed("You let the old keepers go on burying the dead", { old: 1, justice: 1 });
          return says(who, "hurt", PRIEST.oldAnswer);
        },
      },
      {
        t: PRIEST.both,
        sub: "Costs 2 gold",
        ok: () => state.gold >= 2,
        f: () => {
          state.gold -= 2;
          shiftFollowing(guild.city, 4);
          return says(who, "calm", say(PRIEST.bothAnswer));
        },
      },
    ],
    calmAsks(PRIEST.asks.map((ask) => ({ t: ask.t, text: say(ask.text) }))),
  );
}

onLater({
  "keeper-who-robbed": ({ id, guest, spared }) => {
    const guild = guildById(id);
    if (!guild) {
      return null;
    }
    const master = masterOf(guild);
    const say = (text) => fill(text, { ...factsOf(guild), thief: guestPerson(guest).n });
    const lines = ROBBED.later[spared ? "spared" : "punished"];
    return says(master, "calm", say(lines.open), [
      {
        t: lines.yes,
        f: () => {
          pleaseCity(guild.city, 4);
          return says(master, "pleased", say(lines.yesAnswer));
        },
      },
      { t: lines.no, f: () => says(master, "hurt", say(lines.noAnswer)) },
    ]);
  },
  "keepers-sent-away": ({ id }) => {
    const guild = guildById(id);
    if (!guild) {
      return null;
    }
    const master = masterOf(guild);
    return says(master, "hurt", PRIEST.away.open, [
      {
        t: PRIEST.away.back,
        f: () => {
          shiftFollowing(guild.city, -5);
          const crew = crewOfGuild(guild);
          if (crew) {
            crew.men = Math.min(guild.most, crew.men + 60);
          }
          return says(master, "pleased", PRIEST.away.backAnswer);
        },
      },
      { t: PRIEST.away.no, f: () => says(master, "hurt", PRIEST.away.noAnswer) },
    ]);
  },
});
