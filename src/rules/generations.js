// Whoever came to work in the same good year grows old in the same year too. So a boom that the pharaoh caused is followed by a
// gap, a generation later, until the children have grown up. Ordinary growth leaves none. Somebody says so a year before, and
// the sheet of the workers counts the seasons. It often happens to the heir of whoever caused it.
//
// state.booms is a list of { turn, people, land, told }. See docs/STATE.md.
import { note, queueScene } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";
import { OLD_ONES, OLD_ONES_LEAVE, OLD_ONES_NOTES } from "../text/generations.js";

const A_BOOM = 3; // hundreds of new people in one year
const A_GENERATION = 18; // seasons, which is about as long as a pharaoh reigns
const WARNING = 3;
const A_YEAR = 3;
const STOP = 2 / 3; // of them, because some have a child who is old enough
const FEWEST = 10; // hundreds of people there always are
const SCENES_APART = 7; // seasons, so that the same man doesn't come every year

const inPeople = (hundreds) => (hundreds * 100).toLocaleString("en");
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const leaves = (boom) => boom.turn + A_GENERATION;
const stops = (boom) => Math.round(boom.people * STOP);

/** Called with the hundreds of people who have just begun to work. `land` says whether they came to live on new fields. */
export function peopleCame(people, land) {
  if (people >= A_BOOM) {
    (state.booms ??= []).push({ turn: state.turn, people, land: land ? 1 : 0 });
  }
}

/** Once a season, as it begins. */
export function generationsPassSeason() {
  for (const boom of [...(state.booms ?? [])]) {
    const left = leaves(boom) - state.turn;
    if (left <= 0) {
      state.booms.splice(state.booms.indexOf(boom), 1);
      const people = Math.min(stops(boom), Math.max(0, state.people - FEWEST));
      if (people) {
        state.people -= people;
        note(fill(OLD_ONES_NOTES.stopped, { people: inPeople(people) }));
      }
    } else if (left <= WARNING && !boom.told) {
      boom.told = 1;
      tell(boom);
    }
  }
}

function tell(boom) {
  const away = state.away && state.away.king;
  if (state.childhood || away || state.turn - (state.oldOnesCame ?? -99) < SCENES_APART) {
    note(fill(OLD_ONES_NOTES.warned, { people: inPeople(stops(boom)) }));
    return;
  }
  state.oldOnesCame = state.turn;
  queueScene(oldOnes(boom));
}

function oldOnes(boom) {
  return {
    who: OLD_ONES.who,
    mood: "calm",
    text: fill(OLD_ONES.text[boom.land ? "land" : "harvest"], { people: inPeople(stops(boom)) }),
    asks: [{ ...OLD_ONES.ask, mood: "calm" }],
    opts: [
      {
        t: OLD_ONES.rest,
        f: () => {
          cheerEveryone(2);
          doDeed("You let people rest when they’d grown old", { mercy: 1 });
          return { mood: "pleased", text: OLD_ONES.rested };
        },
      },
      {
        t: OLD_ONES.stay,
        sub: OLD_ONES.staySub,
        f: () => {
          const now = state.booms?.find(({ turn, told }) => told && turn === boom.turn); // the game may have been saved since
          if (now) {
            now.turn += A_YEAR;
          }
          cheerEveryone(-4);
          doDeed("You kept old people at work for another year", { bread: -1, mercy: -1 });
          return { mood: "hurt", text: OLD_ONES.stayed };
        },
      },
    ],
  };
}

/** How many stop working next, and when, once somebody has said so. Empty if nobody has. */
export function whoStopsNext() {
  const [next] = (state.booms ?? []).filter(({ told }) => told).sort((one, other) => one.turn - other.turn);
  if (!next) {
    return "";
  }
  const seasons = leaves(next) - state.turn;
  return fill(OLD_ONES_LEAVE[seasons > 1 ? 1 : 0], { people: inPeople(stops(next)), seasons });
}
