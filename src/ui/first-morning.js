// The first morning of a new game: looking around Egypt, the vizier in the scribe's room, somebody else who comes in before the
// orders are sealed, and the first month at court. The rules are in src/rules/first-morning.js.
import { mattersPassMonth } from "../matters/matters.js";
import { groupName, jobOf, send } from "../scribe/season.js";
import { goesOut, hear, layOut, roomIsOpen, showRound, writeDown } from "../scribe/room.js";
import {
  choosePlan,
  openingStage,
  plannedCrew,
  rollPharaoh,
  vizierHasSpoken,
  whatRivalWants,
} from "../rules/first-morning.js";
import { monthAtCourt } from "../rules/court-month.js";
import { state } from "../rules/state.js";
import { spendMonth } from "../rules/time.js";
import { pharaohSent, planNow } from "../rules/vizier-plan.js";
import { ANSWERS, RIVALS, SEAL_SIGNS, VIZIER, WAITING } from "../text/first-morning.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";
import { goToCourt } from "./sheets.js";
import { showPage } from "./story-page.js";
import { runQueue } from "./turn.js";
import { readyCourt } from "./wall-picture.js";

// ---------- the sign ----------
// Whoever didn't play the childhood chooses a sign for the pharaoh's seal instead.
export async function chooseSign(title, text) {
  await showPage(title, [...text, SEAL_SIGNS.text], SEAL_SIGNS.signs, null, "abydos-fresh");
  rollPharaoh();
}

// ---------- looking around ----------
const LOOKS_FOR = 45_000; // until somebody reminds the player that the palace is waiting
const HAS_SEEN = 4; // different things, after which it comes sooner
const AT_LEAST = 18_000;
let looked = null; // { since, things, timer }
let reminded = false;

function remind() {
  if (openingStage() === "look" && !reminded) {
    reminded = true;
    refreshHud();
  }
}
export function startLooking() {
  clearTimeout(looked?.timer);
  reminded = false;
  looked = { since: Date.now(), things: new Set(), timer: setTimeout(remind, LOOKS_FOR) };
}
// The player has pointed at this, or touched it.
export function hasSeen(thing) {
  if (openingStage() !== "look" || !looked || reminded) {
    return;
  }
  looked.things.add(thing);
  if (looked.things.size === HAS_SEEN) {
    clearTimeout(looked.timer);
    looked.timer = setTimeout(remind, Math.max(4000, AT_LEAST - (Date.now() - looked.since)));
  }
}
// What the foot of the screen says, or "" while there's nothing to say yet.
export const openingWords = () =>
  openingStage() === "look" ? (reminded ? WAITING.vizier : "") : openingStage() ? WAITING.seal : "";
export const palaceShines = () => openingStage() === "look" && reminded;

// ---------- in the scribe's room ----------
let round = false; // somebody is being shown round, or the scribe is still writing it down
export const stillToHear = () => round || ["look", "rival"].includes(openingStage());

const wait = (ms) => new Promise((done) => setTimeout(done, window.__fast ? 5 : ms));
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const the = (id) => `the ${groupName(id)}`;
let mornings = 0;

// Each step can end with the player walking out. Then it's told again from there the next time.
export async function firstMorning(refreshPage) {
  const mine = ++mornings;
  const here = () => mine === mornings && roomIsOpen();
  planNow().greeted = planNow().came = state.turn; // nobody else comes in this season
  round = false;
  if (!stillToHear()) {
    return;
  }
  round = true;
  showRound(true);
  const stayed = await hearsEverybody(here);
  if (mine === mornings) {
    round = false;
  }
  if (stayed) {
    showRound(false);
    refreshHud();
    refreshPage();
  }
}

// Says whether the player stayed until the end.
async function hearsEverybody(here) {
  if (openingStage() === "look") {
    if (!(await vizierExplains()) || !here()) {
      return false;
    }
    vizierHasSpoken();
    saveGame();
    goesOut(0);
    await wait(2000);
    if (!here()) {
      return false;
    }
  }
  return (await somebodyElse()) && here();
}

async function vizierExplains() {
  const says = (text, answers) => hear({ who: "vizier", mood: "calm", text }, answers);
  const crew = plannedCrew();
  if ((await says(VIZIER.comes[state.king.knows ? "grewUp" : "skipped"], [VIZIER.whatNow])) === null) {
    return false;
  }
  layOut(crew.place);
  const plan = fill(VIZIER.plan, { people: the(crew.id) });
  const asked = await says(plan, [VIZIER.sounds, VIZIER.change]);
  if (asked === null || (asked === 1 && (await says(VIZIER.howToChange, [VIZIER.sounds])) === null)) {
    return false;
  }
  return (await says(VIZIER.leaves, [VIZIER.goodbye])) !== null;
}

async function somebodyElse() {
  const { who, place, crews } = whatRivalWants();
  const words = RIVALS[who];
  const says = (text, answers, mood = "calm") => hear({ who, mood, text }, answers);
  const facts = { people: the(crews[0]), more: the(crews[1]) };
  const both = [ANSWERS.yes, ANSWERS.no];
  let answer = await says(fill(words.asks, facts), [...both, words.question]);
  if (answer === 2) {
    answer = await says(words.answer, both);
  }
  if (answer === null) {
    return false;
  }
  const rivals = answer === 0;
  choosePlan(rivals);
  hear({ who, mood: rivals ? "pleased" : "hurt", text: words[rivals ? "yes" : "no"] }, []);
  goesOut(rivals ? 5200 : 6500);
  if (rivals) {
    await wait(1200);
    for (const crew of crews) {
      await writeDown(crew, place);
    }
    // Whoever walks out while the scribe is writing has still said yes.
    for (const crew of crews.filter((one) => jobOf(one) !== place)) {
      const was = jobOf(crew);
      send(crew, place);
      pharaohSent(crew, was, place);
    }
  } else {
    await wait(1500);
  }
  saveGame();
  return true;
}

// ---------- at court ----------
// Straight from the scribe to the hall, where the first matters of the reign are waiting.
export async function firstMonthAtCourt() {
  await readyCourt();
  await goToCourt();
  spendMonth();
  mattersPassMonth();
  monthAtCourt();
  refreshHud();
  runQueue();
}
