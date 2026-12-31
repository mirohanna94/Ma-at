// What plotters do between the first bad thought and the night they come for the pharaoh. How fast they go, how they try
// to do it, and how much they give away all depend on the sliders of the one who leads them.
// Everything they do leaves a sign, and everything can be undone by a pharaoh who notices in time.
import { familyAtCourt } from "../families/kinship.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { catchIllness } from "./doctor.js";
import { FACTION_LEADER, FACTIONS } from "./factions.js";
import { nameOfPost } from "./people-names.js";
import { deedPullsKing } from "./nature.js";
import { pick, random } from "./random.js";
import { is, lineFor } from "./sliders.js";
import { state } from "./state.js";
import { tasterDiesInstead } from "./taster.js";
import { TURNED, willPlot } from "./turned.js";
import { knifeInTheNight } from "../palace/knife.js";
import { livesHere } from "../palace/store.js";
import { HOW_HE_GOT_IN } from "../palace/text.js";
import { FACTION_NAMES } from "../text/people.js";
import * as say from "../text/plotters.js";

const OVER = 12; // a plot this small has been given up, and its preparations with it
const PREPARES = 30; // far enough along to look for friends and to buy the guard
const TRIES = 50; // far enough along to try something early
const STILL_WITH_THEM = 55; // friends who like the pharaoh better than this stay at home on the night
const MEDJAY_STAY = 3; // seasons

const leaderOf = (faction) => state.pers[FACTION_LEADER[faction]];
const plotIn = (faction) => state.fac[faction];
const named = (text, plotters, friends) =>
  text.replace("{plotters}", FACTION_NAMES[plotters]).replace("{friends}", FACTION_NAMES[friends] || "");

// How quickly a plot grows, where 1 is an ordinary season's work.
export function plotPace(faction) {
  const leader = leaderOf(faction);
  return (
    1.15 +
    (is(leader, "brave") ? 0.2 : 0) +
    (is(leader, "harsh") ? 0.2 : 0) +
    (is(leader, "grasping") ? 0.15 : 0) +
    (livesHere(FACTION_LEADER[faction]) ? 0.3 : 0) - // already past the guard
    (is(leader, "gentle", true) ? 0.25 : 0)
  );
}

// The brave don't wait until everything is ready, so there's less time to find them.
export function readyToStrike(faction) {
  const leader = leaderOf(faction);
  return plotIn(faction).plot >= (is(leader, "brave", true) ? 80 : is(leader, "brave") ? 90 : 100);
}

// They ask their own relatives before anybody else.
function lookForFriends(faction) {
  const family = familyAtCourt(FACTION_LEADER[faction]);
  const isFamily = (other) => (family.includes(FACTION_LEADER[other]) ? 1 : 0);
  const friends = FACTIONS.filter(
    (other) => other !== faction && plotIn(other).L < STILL_WITH_THEM && willPlot(other),
  ).sort((one, other) => isFamily(other) - isFamily(one) || plotIn(one).L - plotIn(other).L)[0];
  if (!friends) {
    return false;
  }
  plotIn(faction).friends = friends;
  shiftLoyalty(friends, -5);
  note(named(lineFor(leaderOf(faction), say.JOINED_SIGNS), faction, friends), "odd");
  return true;
}

function buyTheGuard(faction) {
  const plot = plotIn(faction);
  if (medjayAtTheDoor()) {
    return false;
  }
  plot.door = 1;
  note(lineFor(leaderOf(faction), say.DOOR_SIGNS), "odd");
  return true;
}

export const medjayAtTheDoor = () => state.turn < (state.king.medjayUntil || 0);

function bringTheMedjay() {
  state.king.medjayUntil = state.turn + MEDJAY_STAY;
  FACTIONS.forEach((faction) => (plotIn(faction).door = 0));
}

// The timid send something and stay at home. Whoever sleeps in the palace needs no bow and no boat, and the brave come in at
// night. The harsh send a man with a bow.
function chooseAttempt(leader, post) {
  if (is(leader, "timid")) {
    return "figs";
  }
  if (livesHere(post) || (is(leader, "brave", true) && !is(leader, "harsh"))) {
    return "knife";
  }
  return is(leader, "harsh") || is(leader, "brave", true) ? "arrow" : "barge";
}

function tryEarly(faction) {
  const plot = plotIn(faction);
  const leader = leaderOf(faction);
  const how = chooseAttempt(leader, FACTION_LEADER[faction]);
  plot.tried = 1;
  if (how === "figs" && tasterDiesInstead(faction)) {
    return;
  }
  const night = how === "knife" ? knifeInTheNight(FACTION_LEADER[faction], medjayAtTheDoor()) : null;
  const hurt = night ? night.hurt : random() < (medjayAtTheDoor() ? 0.15 : 0.45);
  if (hurt) {
    state.king.left--;
    catchIllness(how === "figs" ? "poison" : "wound");
  }
  note(
    hurt ? "Somebody tried to kill you, and you were hurt." : "Somebody tried to kill you, and failed.",
    "bad",
  );
  const careful = is(leader, "guarded");
  const clue = night ? HOW_HE_GOT_IN : how === "figs" ? say.HOW_IT_CAME : say.WHO_KNEW;
  queueScene({
    who: "vizier",
    mood: "afraid",
    text: night?.text ?? say.ATTEMPTS[how][hurt ? "hurt" : "missed"],
    asks: [
      { t: clue.t, mood: "afraid", text: clue[careful ? "nobody" : faction] },
      { t: say.NEWS_OF_IT.t, mood: "calm", text: say.NEWS_OF_IT.any },
    ],
    opts: [
      {
        t: "Question everybody who was near it, one at a time.",
        sub: "Takes a month",
        ok: () => state.aud > 0,
        f: () => {
          state.aud--;
          if (random() < (careful ? 0.45 : 0.75)) {
            plot.exposed = 1;
            return { mood: "calm", text: named(say.QUESTIONED.found, faction) };
          }
          FACTIONS.filter((other) => other !== faction).forEach((other) => shiftLoyalty(other, -3));
          return { mood: "hurt", text: say.QUESTIONED.silent };
        },
      },
      {
        t: "Send every guard home, and put the Medjay at my door.",
        unlike: "very brave",
        f: () => {
          bringTheMedjay();
          deedPullsKing("doublesTheGuard");
          return { mood: "calm", text: say.NEW_GUARDS };
        },
      },
      {
        t: "Say that it was an accident, and see who’s surprised.",
        f: () => {
          if (random() < (careful ? 0.2 : 0.55)) {
            plot.exposed = 1;
            return { mood: "calm", text: named(say.PRETENDED.slipped, faction) };
          }
          plot.plot += 6;
          return { mood: "hurt", text: say.PRETENDED.careful };
        },
      },
    ],
  });
}

function giveUp(plot) {
  delete plot.friends;
  delete plot.door;
  delete plot.tried;
  delete plot.leader;
}

// Runs as each season ends. Each plot does one thing at most.
export function plottersPassSeason() {
  if (state.away && state.away.king) {
    return;
  }
  for (const faction of FACTIONS) {
    const plot = plotIn(faction);
    const leader = nameOfPost(FACTION_LEADER[faction]);
    // Whoever takes over from a plotter has to begin again.
    if (plot.plot < OVER || (plot.leader && plot.leader !== leader)) {
      giveUp(plot);
    }
    if (plot.plot < PREPARES || plot.L >= TURNED) {
      continue;
    }
    plot.leader = leader;
    if (plot.plot >= TRIES && !plot.tried && random() < 0.5) {
      tryEarly(faction);
      continue;
    }
    const left = [!plot.friends && lookForFriends, !plot.door && buyTheGuard].filter(Boolean);
    if (left.length && random() < 0.5) {
      pick(left)(faction);
    }
  }
}

// What the plotters have ready on the night: how much weaker the guard is, how many more there are of them, and who.
export function plottersOnTheNight(faction) {
  const plot = plotIn(faction);
  const { friends } = plot;
  const came = friends && plotIn(friends).L < STILL_WITH_THEM;
  if (came) {
    // They were seen, so the spy knows them now.
    plotIn(friends).plot = Math.max(plotIn(friends).plot, 30);
    plotIn(friends).exposed = 1;
  }
  return {
    guard: (plot.door ? -14 : 0) + (medjayAtTheDoor() ? 18 : 0),
    more: came ? 1 : 0,
    text: came ? named(say.NOT_ALONE, faction, friends) : "",
  };
}

// A question for the spy once he has found a plot.
export function askAboutTheDoor(faction) {
  const bought = plotIn(faction).door;
  return {
    t: say.DOOR_ASK.t,
    mood: bought ? "afraid" : "calm",
    text: bought ? say.DOOR_ASK.no : say.DOOR_ASK.yes,
    does: () => (plotIn(faction).door = 0),
  };
}
