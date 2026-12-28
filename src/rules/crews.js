// Crews: people who keep doing the same work get better at it. The skill belongs to the place, and parents teach their
// children. It fades when the people are sent elsewhere, and it is lost when they die.
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { state } from "./state.js";
import { masonsAtHome, masonsHomeFromWar, townLevel } from "./towns.js";
import { CREW_LEVELS, CREW_LINES, CREW_NAMES } from "../text/crews.js";

const MOST_PRACTICE = 9;
const BONUS = [1, 1.15, 1.3, 1.5];
const REMEMBERED = 3; // seasons away before a crew starts to forget
export const ELITE = 3;

const newCrew = () => ({ practice: 0, hands: 0, turn: -9 });

function crewAt(place) {
  return (state.crews && state.crews[place]) || newCrew();
}

// The master masons of Memphis are an elite crew for as long as they are lent to a building.
// So are Memphis's own children once they have grown up as masons.
const mastersHere = (place) => place === "site" && (!!(state.site && state.site.masons) || masonsAtHome());

// 0 for beginners, then practiced, skilled and elite.
export function crewLevel(place) {
  if (!(place in CREW_NAMES)) {
    return 0;
  }
  const { practice } = crewAt(place);
  return mastersHere(place) ? ELITE : practice >= 7 ? 3 : practice >= 4 ? 2 : practice >= 2 ? 1 : 0;
}

export function crewBonus(place) {
  return BONUS[crewLevel(place)] + (place === "site" && masonsAtHome() && townLevel("masons") > 1 ? 0.25 : 0);
}

export function crewText(place) {
  const level = crewLevel(place);
  return level ? `${CREW_LEVELS[level]}, ${Math.round((crewBonus(place) - 1) * 100)}% more` : "";
}

function setPractice(place, practice, changes = {}) {
  const before = crewLevel(place);
  state.crews = state.crews || {};
  state.crews[place] = {
    ...crewAt(place),
    ...changes,
    practice: Math.round(Math.max(0, Math.min(MOST_PRACTICE, practice)) * 100) / 100,
  };
  const after = crewLevel(place);
  if (after !== before) {
    note(CREW_LINES[place][after > before ? "better" : "worse"][after], after > before ? "good" : "bad");
  }
}

// `worked` holds how many hundreds worked at each place this season.
export function crewsPassSeason(worked) {
  for (const place in CREW_NAMES) {
    const crew = crewAt(place);
    const hands = worked[place] || 0;
    if (hands) {
      // Newcomers know nothing, so they bring the average down. People sent by a big order only carry and haul.
      const known = hands > crew.hands && !state.towns ? (crew.practice * crew.hands) / hands : crew.practice;
      setPractice(place, known + (mastersHere(place) ? 2 : 1), {
        hands: Math.max(hands, crew.hands - 1), // those sent away remember for a while
        turn: state.turn,
      });
    } else if (crew.practice && state.turn - crew.turn > REMEMBERED) {
      setPractice(place, crew.practice - 1);
    }
  }
}

// Children who come of age bring a little skill along, or take some away if nobody could teach them. Only a crew that has
// been working can be changed.
export function teachCrew(place, seasons) {
  if (seasons && crewAt(place).practice) {
    setPractice(place, crewAt(place).practice + seasons);
  }
}

export function crewLosesPeople(place, dead) {
  const { practice, hands } = crewAt(place);
  if (practice && hands) {
    setPractice(place, practice * (1 - Math.min(1, dead / (hands * 100))));
  }
}

// The best crew the commander could ask for, if any is good enough to be worth taking.
export function crewWorthTaking() {
  const places = Object.keys(CREW_NAMES).filter((place) => crewLevel(place) >= 2 && crewAt(place).hands >= 1);
  return places.sort((a, b) => crewAt(b).practice - crewAt(a).practice)[0] || null;
}

// Before a war: the commander wants a hundred of the best crew. `then` returns the next scene.
export function askForCrew(place, then) {
  const lines = CREW_LINES[place];
  return {
    who: "general",
    mood: "pleased",
    text: lines.wanted,
    opts: [
      {
        t: lines.keep,
        f: () => {
          state.levy = null;
          shiftLoyalty("army", -2);
          return then();
        },
      },
      {
        t: "Take a hundred of them.",
        sub: "The army is one stronger. If they die, their skill dies with them",
        f: () => {
          state.levy = place;
          return then();
        },
      },
    ],
  };
}

// The hundred leaves with the army, and takes its share of the skill along. Returns what the army remembers of it.
export function crewMarches(place) {
  const { practice, hands } = crewAt(place);
  setPractice(place, hands > 1 ? practice * (1 - 0.5 / hands) : practice / 2);
  return { place, practice };
}

// `lived` is the part of the army that came home, from 0 to 1.
export function crewComesHome(levy, lived) {
  masonsHomeFromWar(levy.place, lived);
  const { practice } = crewAt(levy.place);
  setPractice(levy.place, practice + (levy.practice - Math.min(levy.practice, practice)) * lived);
  queueScene({
    who: "general",
    mood: lived > 0.95 ? "calm" : "hurt",
    text: CREW_LINES[levy.place][lived > 0.95 ? "home" : "fewer"],
    opts: [{ t: "Let them go back to their work.", f: () => null }],
  });
}
