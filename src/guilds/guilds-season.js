// What happens to the guilds as each season ends, and once a year, at the flood, when they're given their supplies.
import {
  allGuilds,
  crewOfGuild,
  guildsAreOpen,
  guildsIn,
  guildStore,
  growsBackTo,
  yearlyOf,
} from "./guilds.js";
import { sailsAreFine } from "./benefits.js";
import { keepersPassSeason, merchantsComeHome, templesArePainted } from "./year.js";
import { bareWallsAreCarved } from "./great-works.js";
import { honeyIsGivenOut } from "./farm-goods.js";
import { scribesWork, scrollsGrowOld } from "./findings.js";
import { yearOf } from "./keeping.js";
import {
  factsOf,
  fill,
  lastOfTheMasters,
  oldTradeAsks,
  schoolOpens,
  theyAreGrown,
  theyAskForASchool,
  theyAskToBeAGuild,
  theyAreAGuild,
  tradeName,
  wentShort,
  wordWasKept,
} from "./scenes.js";
import { borderPassesSeason } from "./border.js";
import { writingPassesSeason } from "../writings/scenes.js";
import { nobodyStaysForNothing } from "./guild-tasks.js";
import { cityWorkEnds } from "./city-walls-scenes.js";
import { give } from "./supplies.js";
import {
  becomeAGuild,
  canStepUp,
  canTeachIn,
  childrenAreGrown,
  endGuild,
  hardlyAnybody,
  hasRisen,
  newMaster,
} from "./teaching.js";
import { GUILD_NOTES } from "./text.js";
import { tradeFor } from "./trades.js";
import { regaliaPassesSeason } from "../regalia/season.js";
import { note, queueScene } from "../rules/chronicle.js";
import { cityCrews, crewsFeel, inAList, MARCHING } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { hasPractised } from "../rules/workshops.js";

const FADES = 20; // people who leave a guild that's falling apart, each season
const FADES_BARE = 30; // if it was given next to nothing
const GIVES_WAY = 25; // while a new trade takes over
const ASKS = 0.5; // how likely people are to ask for a school in a season when they could
const QUIET = 3; // seasons between two of them
const SCHOOL_IS_SURE = 6; // seasons after its children have grown up, before a school asks to be a guild
const MASTERS_LIVE = 66;

const atHome = () => !(state.away && state.away.king);

export function guildsPassSeason() {
  if (!guildsAreOpen()) {
    cityCrews(); // sets them up in a game that was saved before there were any
  }
  schoolsPassSeason();
  if (state.season === 0) {
    guildsPassYear();
  }
  peopleLeave();
  sailsChange();
  templesArePainted();
  bareWallsAreCarved();
  keepersPassSeason();
  scribesWork();
  writingPassesSeason();
  borderPassesSeason();
  cityWorkEnds();
  regaliaPassesSeason();
  nobodyStaysForNothing();
  somebodyWantsASchool();
}

// Everybody on the river gets new sails once there are weavers, and has to patch them again when the guild is gone.
function sailsChange() {
  const store = guildStore();
  const fine = sailsAreFine();
  if (fine !== !!store.sails) {
    store.sails = fine ? 1 : 0;
    note(GUILD_NOTES[fine ? "newSails" : "oldSails"], fine ? "good" : "bad");
  }
}

function schoolsPassSeason() {
  for (const guild of allGuilds()) {
    if (state.cities[guild.city].dead) {
      endGuild(guild);
      continue;
    }
    if (!guild.met && guild.how === "learning" && atHome()) {
      guild.met = 1;
      queueScene(schoolOpens(guild));
    }
    if (guild.how === "learning" && guild.ready <= state.turn) {
      const older = childrenAreGrown(guild);
      note(fill(GUILD_NOTES[older ? "grown" : "grownAlone"], factsOf(guild)), "good");
      queueScene(theyAreGrown(guild, older?.leaves ? older : null));
    }
    if (hasRisen(guild)) {
      becomeAGuild(guild);
      note(fill(GUILD_NOTES.rose, factsOf(guild)), "good");
      queueScene(theyAreAGuild(guild));
    }
    if (guild.teaching <= state.turn) {
      delete guild.teaching;
      guild.most = 200;
      const crew = crewOfGuild(guild);
      if (crew) {
        crew.men = growsBackTo(crew);
      }
      note(fill(GUILD_NOTES.taught, factsOf(guild)), "good");
    }
  }
}

// The one that the pharaoh put first is supplied first. The others go by how long they've been there.
export const inOrder = () =>
  allGuilds()
    .filter((guild) => guild.how !== "learning")
    .sort((one, other) => (other.first || 0) - (one.first || 0) || one.id - other.id);

function guildsPassYear() {
  const troubled = [];
  const given = {};
  for (const guild of inOrder()) {
    guild.master.age++;
    if (guild.master.age > MASTERS_LIVE && random() < 0.2) {
      newMaster(guild);
    }
    if (guild.fed === state.turn) {
      continue; // they have only just begun
    }
    const { share, soft, missing } = guild.closed
      ? { share: 0, soft: 1, missing: [] }
      : give(guild.trade, yearlyNeeds(guild), given);
    guild.soft = soft;
    const news = yearOf(guild, share);
    const promised = guild.promised === state.reign && !guild.closed;
    if (promised) {
      delete guild.promised;
      if (guild.how === "thriving") {
        queueScene(wordWasKept(guild));
      } else {
        doDeed("You gave your word to people in need, and it came to nothing", { justice: -2, bread: -1 });
      }
    }
    if (news) {
      note(
        fill(GUILD_NOTES[news], factsOf(guild)),
        news === "recovered" || news === "stopped" ? "good" : "bad",
      );
    }
    if ((news === "short" || news === "fading") && !guild.closed) {
      troubled.push({ guild, missing, broken: promised });
    }
  }
  const things = Object.entries(given)
    .filter(([thing, amount]) => thing !== "weapons" && amount >= 0.1)
    .map(([thing, amount]) => `${Math.round(amount * 10) / 10} ${thing}`);
  if (things.length) {
    note(fill(GUILD_NOTES.supplied, { things: inAList(things) }));
  }
  // One of them speaks for the others, and it's whoever is worst off.
  troubled.sort((one, other) => (other.guild.how === "fading") - (one.guild.how === "fading"));
  if (troubled.length && atHome()) {
    queueScene(wentShort(troubled[0].guild, troubled[0].missing, troubled[0].broken));
  }
  merchantsComeHome();
  honeyIsGivenOut();
  scrollsGrowOld();
}

// What a guild needs for a year. A better furnace makes smithing cheaper.
export function yearlyNeeds(guild) {
  const needs = yearlyOf(guild);
  if (guild.trade === "smiths" && state.know.furnace) {
    needs.copper /= 2;
    needs.acacia /= 2;
  }
  return needs;
}

function peopleLeave() {
  for (const guild of allGuilds()) {
    const crew = crewOfGuild(guild);
    if (!crew || crew.place === MARCHING) {
      continue;
    }
    const givesWay = guild.leaves <= state.turn;
    if (givesWay && !guild.asked) {
      guild.asked = 1;
      const newer = allGuilds().find(
        (other) => other !== guild && other.city === guild.city && other.how === "thriving",
      );
      if (!newer) {
        delete guild.leaves;
        continue;
      }
      note(fill(GUILD_NOTES.leaves, factsOf(guild)));
      if (atHome()) {
        queueScene(oldTradeAsks(guild, newer));
      }
      continue; // nobody goes before the pharaoh has answered
    }
    const going = givesWay ? GIVES_WAY : guild.how === "fading" ? (guild.bare ? FADES_BARE : FADES) : 0;
    crew.men = Math.max(0, crew.men - going);
    if (guild.how === "fading" && !givesWay) {
      crewsFeel(crew, -2);
    }
    if (going && hardlyAnybody(guild)) {
      note(fill(GUILD_NOTES.gone, factsOf(guild)), "bad");
      const last = endGuild(guild);
      crew.men = Math.max(crew.men, 100); // farmers again, with their neighbours
      if (last) {
        note(fill(GUILD_NOTES.lost, { trade: tradeName(guild.trade) }), "bad");
        if (atHome()) {
          queueScene(lastOfTheMasters(guild));
        }
      }
    }
  }
}

// A crew that has done the same work for years, in a city with room for a school. It's a trade that nobody has yet, unless the
// city has none at all.
function somebodyWantsASchool() {
  const store = guildStore();
  if (state.turn < (store.quiet || 0) || state.q.length > 1 || !atHome() || random() >= ASKS) {
    return;
  }
  const school = allGuilds().find(
    (guild) => canStepUp(guild) && !guild.wished && guild.grown + SCHOOL_IS_SURE <= state.turn,
  );
  if (school) {
    school.wished = 1;
    store.quiet = state.turn + QUIET;
    queueScene(theyAskToBeAGuild(school));
    return;
  }
  for (const crew of cityCrews()) {
    const place = crew.place;
    const trade = place && tradeFor(place);
    if (
      trade &&
      !crew.guild &&
      !crew.wished &&
      hasPractised(crew, place) &&
      canTeachIn(crew.city) &&
      !allGuilds().some((guild) => guild.trade === trade && guildsIn(crew.city).length)
    ) {
      crew.wished = 1;
      store.quiet = state.turn + QUIET;
      queueScene(theyAskForASchool(crew, place));
      return;
    }
  }
}
