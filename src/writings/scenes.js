// The master of the scribes brings a finished scroll, and it's read: at once, from the shelf, or to somebody at home.
//
// A scene with `read` opens the scroll on the screen (src/ui/scroll.js). Its `opts` are for when there is no screen.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { partner } from "../marriage/store.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { pleaseCity } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { BRINGING, BRINGS, EVENING } from "./talk.js";
import { pagesOf, scribesWrite, workChanges, worksHere, writings } from "./writings.js";
import { WORKS } from "./works.js";

const PROUD = 3; // how much it pleases the city where it was written
const FIRST_TIME = 5;
const AGAIN = 1;

export const factsOfWork = (work) => ({ it: WORKS[work].it, n: WORKS[work].n });

/** Opens a scroll. `after` gets whether any of it was really read, and gives back what is said next. */
export function readWork(work, who, after) {
  const done = ({ longest }) => {
    workChanges(work, longest);
    return after(!!longest);
  };
  const pages = pagesOf(work);
  return {
    who,
    mood: "calm",
    text: WORKS[work].n,
    read: { scroll: "work", pages, start: 1, done },
    opts: [{ t: BRINGING.rollUp, f: () => done({ longest: pages[0].key }) }],
  };
}

export function writingPassesSeason() {
  const finished = scribesWrite(!state.away?.king);
  if (finished) {
    note(fill(BRINGING.note, factsOfWork(finished.work)), "good");
    pleaseCity(finished.guild.city, PROUD);
    queueScene(theyBringIt(finished));
  }
}

export function theyBringIt({ guild, work }) {
  const who = masterOf(guild);
  const readNow = () =>
    readWork(work, who, (read) =>
      work === "doomed"
        ? askAboutTheEnd(who)
        : says(who, read ? "pleased" : "calm", read ? BRINGS[work].after : BRINGING.unread),
    );
  return withQuestions(
    says(
      who,
      "pleased",
      BRINGS[work].open,
      [
        { t: BRINGING.read, f: readNow },
        {
          t: BRINGING.later,
          f: () => (work === "doomed" ? askAboutTheEnd(who) : says(who, "calm", BRINGING.laterAnswer)),
        },
      ],
      BRINGING.asks.map((ask) => ({ mood: "calm", ...ask })),
    ),
  );
}

function askAboutTheEnd(who) {
  const { leave, leaveAnswer, ...ends } = BRINGING.end;
  return says(who, "calm", BRINGS.doomed.after, [
    { t: leave, f: () => says(who, "calm", leaveAnswer) },
    ...["wife", "dog"].map((end) => ({
      t: ends[end],
      f: () => {
        writings().end = end;
        return says(who, "pleased", ends[end + "Answer"]);
      },
    })),
  ]);
}

/** From the stone of the guilds, alone and as often as you like. */
export const readAlone = (work) => readWork(work, "scribe", () => null);

/** An answer for an evening at home, if there's a scroll to read. `goOn(mood, text, L)` is the evening going on. */
export const eveningScroll = (goOn) =>
  worksHere().length
    ? [
        {
          t: EVENING.ask,
          f: () => ({
            who: "queen",
            mood: "pleased",
            text: EVENING.which,
            opts: [
              ...[...worksHere()].reverse().map((work) => ({
                t: WORKS[work].n + ".",
                f: () => readWork(work, "queen", (read) => heardAtHome(work, read, goOn)),
              })),
              { t: EVENING.none, f: () => goOn("calm", EVENING.noneAnswer, 0) },
            ],
          }),
        },
      ]
    : [];

function heardAtHome(work, read, goOn) {
  if (!read) {
    return goOn("calm", EVENING.noneAnswer, 0);
  }
  const { heard } = writings();
  const name = partner().n + ":" + work;
  if (heard.includes(name)) {
    return goOn("pleased", EVENING.again, AGAIN);
  }
  heard.push(name);
  return goOn("pleased", lineFor(partner(), EVENING.heard[work]), FIRST_TIME);
}

/** The same, for a pharaoh whose evening ends after it. */
export const eveningScrollAndSleep = () =>
  eveningScroll((mood, text, L) => {
    shiftLoyalty("family", L);
    return { who: "queen", mood, text };
  });
