// What the scribes' guild finds out. The pharaoh chooses one subject at a time, and a full guild needs about a year for it.
// Everything they learn is written on a real scroll in one city. While scribes work, they copy the old ones. Without them a
// scroll lasts a generation or more, unless something happens to it. `state.know` is still what decides whether it's known.
import { guildPower, guildsOf, guildStore } from "./guilds.js";
import { askedOf, canBeStudied } from "./secrets.js";
import { inStore, round, take } from "./supplies.js";
import { FINDINGS, FOUND } from "./findings-text.js";
import { GUILD_NOTES } from "./text.js";
import { fill, masterOf, says, tradeName } from "./scenes.js";
import { note, queueScene } from "../rules/chronicle.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

const WORK = 3; // seasons for a full guild
const INK = 0.3; // hundreds of rolls each season, besides what the guild needs
const HOUSE_OF_LIFE = 3; // Hermopolis, where the oldest scrolls are
const LASTS = 25; // years that a scroll is safe from age, if nobody copies it
const FALLS_APART = 0.12; // each year after that
const ACCIDENT = 0.012; // each year
const HIGH_WATER = 0.02; // more, in a year when the river comes too high
const COPY_COSTS = 1;

export const SUBJECTS = Object.keys(FINDINGS);
export const knows = (subject) => !!state.know[subject];
export const studyNow = () => state.guilds?.study;
const unknown = () => SUBJECTS.filter((subject) => !knows(subject));
export const leftToStudy = () => unknown().filter(canBeStudied);
// What they could find out if there were a guild to ask.
export const keptSecret = () => unknown().filter((subject) => !canBeStudied(subject));
export function studyThis(subject) {
  const store = guildStore();
  if (store.study !== subject) {
    store.study = subject;
    store.studied = 0;
  }
}

const MICE_GET_LESS = 0.05;

// What the better stores keep of a harvest that would have been lost.
export function grainStoresKeep(harvest) {
  const kept = knows("stores") ? Math.round(harvest * MICE_GET_LESS) : 0;
  if (kept) {
    note(fill(GUILD_NOTES.stores, { grain: kept }), "good");
  }
  return kept;
}

const standing = (city) => !state.cities[city].dead && !state.cities[city].held;

// Something known from before there were scrolls to look after is in the House of Life.
export function scrolls() {
  const store = guildStore();
  for (const subject of SUBJECTS) {
    if (knows(subject)) {
      store.scrolls[subject] ??= { city: HOUSE_OF_LIFE, worn: 0, copy: null };
    } else {
      delete store.scrolls[subject];
    }
  }
  return store.scrolls;
}

// The furthest city from the first scroll, so that no fire and no flood can have both.
const farFrom = (city) =>
  CITIES.map((_, index) => index)
    .filter((index) => index !== city && standing(index))
    .sort(
      (one, other) => Math.abs(CITIES[other].x - CITIES[city].x) - Math.abs(CITIES[one].x - CITIES[city].x),
    )[0];
export const canCopy = (subject) =>
  scrolls()[subject]?.copy === null && guildPower("scribes") > 0 && inStore("papyrus") >= COPY_COSTS;
export function copyScroll(subject) {
  if (canCopy(subject)) {
    const scroll = scrolls()[subject];
    take("papyrus", COPY_COSTS);
    scroll.copy = farFrom(scroll.city) ?? null;
    if (scroll.copy !== null) {
      note(fill(GUILD_NOTES.copied, { what: FINDINGS[subject].about, city: CITIES[scroll.copy].n }), "good");
    }
  }
}

export function scribesWork() {
  const store = guildStore();
  const [guild] = guildsOf("scribes").filter(({ how }) => how !== "learning");
  if (!guild || (state.away && state.away.king)) {
    return;
  }
  if (!store.study || knows(store.study)) {
    delete store.study;
    if (leftToStudy().length && store.askedStudy !== state.turn && !(store.quietStudy > state.turn)) {
      store.quietStudy = state.turn + 3;
      queueScene(whatShallWeStudy(guild));
    }
    return;
  }
  if (!canBeStudied(store.study)) {
    const { about } = FINDINGS[store.study];
    note(fill(FOUND.stopped, { about, trade: tradeName(askedOf(store.study)) }), "bad");
    delete store.study;
    return;
  }
  const power = guildPower("scribes");
  if (!power || inStore("papyrus") < INK) {
    return;
  }
  take("papyrus", INK);
  store.studied = round((store.studied || 0) + power);
  if (store.studied >= WORK) {
    const subject = store.study;
    delete store.study;
    store.studied = 0;
    state.know[subject] = 1;
    scrolls()[subject] = { city: guild.city, worn: 0, copy: null };
    note(fill(FOUND.note, { what: FINDINGS[subject].n.toLowerCase() }), "good");
    queueScene(theyHaveFoundIt(guild, subject));
  }
}

// A few of them at a time. All of them are on the guild stone.
const OFFERED = 4;
const offered = () => {
  const left = leftToStudy();
  const from = state.turn % Math.max(1, left.length);
  return [...left.slice(from), ...left.slice(0, from)].slice(0, OFFERED);
};
const subjectOptions = (guild, who) =>
  offered().map((subject) => ({
    t: FINDINGS[subject].ask,
    sub: FINDINGS[subject].gives,
    f: () => {
      studyThis(subject);
      return says(who, "pleased", FINDINGS[subject].begins);
    },
  }));

function whatShallWeStudy(guild) {
  const who = masterOf(guild);
  return says(
    who,
    "calm",
    FOUND.what,
    [...subjectOptions(guild, who), { t: FOUND.nothing, f: () => says(who, "calm", FOUND.nothingAnswer) }],
    FOUND.asks.map((ask) => ({ mood: "calm", ...ask })),
  );
}

function theyHaveFoundIt(guild, subject) {
  const who = masterOf(guild);
  return says(who, "pleased", FINDINGS[subject].found, [
    {
      t: FOUND.copy,
      sub: `Costs ${COPY_COSTS} papyrus`,
      ok: () => canCopy(subject),
      f: () => {
        copyScroll(subject);
        return says(who, "pleased", FOUND.copyAnswer);
      },
    },
    { t: FOUND.keep, f: () => says(who, "calm", FOUND.keepAnswer) },
  ]);
}

// Once a year. A scroll can burn, drown, be stolen or fall apart with age.
export function scrollsGrowOld() {
  const copied = guildPower("scribes") > 0;
  for (const [subject, scroll] of Object.entries(scrolls())) {
    scroll.worn = copied ? 0 : scroll.worn + 1;
    const why =
      random() < ACCIDENT + (state.flood === "over" ? HIGH_WATER : 0) || !standing(scroll.city)
        ? state.flood === "over"
          ? "flood"
          : pick(["fire", "thief"])
        : scroll.worn > LASTS && random() < FALLS_APART
          ? "old"
          : null;
    if (why) {
      scrollIsGone(subject, scroll, why, copied);
    }
  }
}

export function scrollIsGone(subject, scroll, why, copied) {
  const facts = {
    city: CITIES[scroll.city].n,
    what: FINDINGS[subject].about,
    why: GUILD_NOTES.why[why],
    copy: scroll.copy === null ? "" : CITIES[scroll.copy].n,
  };
  if (scroll.copy !== null && standing(scroll.copy)) {
    note(fill(GUILD_NOTES.scrollCopy, facts), "bad");
    Object.assign(scroll, { city: scroll.copy, copy: null, worn: 0 });
  } else if (copied) {
    note(fill(GUILD_NOTES.scrollSaved, facts), "bad");
    Object.assign(scroll, { city: guildsOf("scribes")[0].city, copy: null, worn: 0 });
  } else {
    note(fill(GUILD_NOTES.scrollLost, facts), "bad");
    delete state.know[subject];
    delete scrolls()[subject];
    queueScene(
      says("scribe", "hurt", fill(FOUND.lost, facts), [
        { t: FOUND.lostSorry, f: () => says("scribe", "calm", FOUND.lostAnswer) },
      ]),
    );
  }
}
