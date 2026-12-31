// What has happened in Thebes that the city itself shows, and that people there remember. In saves from before this there is
// nothing, and then nothing has happened yet.
//
//   street   { how, turn }: the street that the priests wanted. `how` is keep, build or god
//   quarters { south, north }: which guild has each quarter, by its id
//   painted  the turn when painters went to the front towers, byblos the turn when the last boat for cedar left
//   home     the square where people live: bread and shared (turns), checked, well (turn), fight and fightTurn, lame, goose,
//            child (a trade, "pen" or "home"), childYear, childReign, childBy and childByF (whose reign it was), and grown once she has been to court
//   faces    who works there, so that they look the same next time
import { state } from "./state.js";
import { SIDES, settleGuilds } from "./city-quarters.js";
import { random } from "./random.js";

export const THEBES = 4;
export { SIDES };

export const thebes = () => (state.thebes ??= {});
export const home = () => (thebes().home ??= { lame: random() < 0.5 ? 1 : 0 });

// The guild in each quarter. One that has begun moves into whichever is empty, and stays there.
export const guildsBySide = () => settleGuilds(THEBES, (thebes().quarters ??= {}));

// The large thing that the pharaoh asked a guild to make can be asked for again in another reign.
export const workIsDone = (guild) => guild.work?.reign === state.reign;

const YEARS_TO_GROW = 8;
export const girlIsGrown = () => !!home().child && state.year - home().childYear >= YEARS_TO_GROW;
