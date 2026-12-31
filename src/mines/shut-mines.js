// What the master of the miners has said about a mine, a mine that the pharaoh closed because of it, and the people who go on
// digging there in secret. Nobody says anything here: that is in miners-word.js and secret-digging.js. The map asks this file too.
import { SEAMS, SHAFTS } from "../map/mine-spots.js";
import { guildById, guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { natureFrom } from "../rules/sliders.js";
import { craftSizeOf } from "../rules/land.js";
import { randInt, random, rollTraits } from "../rules/random.js";
import { state } from "../rules/state.js";
import { isDry, minesNow } from "./mines.js";

const A_CREW = 2; // what is dug in a season, if nobody has begun
const READS_WITHIN = 0.15; // how far off a master can be who has looked at the stone
const [GENEROUS, OPEN] = [3, 4]; // the sliders that make a thief: see src/rules/sliders.js
const SECRETLY = 1.5; // gold a season, for twenty people who know what they're doing
export const SIGNS_AFTER = 1; // seasons until there's something to notice

export const seamAt = (id) => minesNow().seams[id];
export const minersGuild = () => guildsOf("miners").find(isWholeGuild);

// A master is somebody with sliders like everybody else, once it matters. A new one is somebody new.
export function natureOfMaster({ master }) {
  return (master.nature ??= natureFrom(rollTraits(), master.age));
}
export const isAThief = (guild) => {
  const { tr } = natureOfMaster(guild);
  return tr[GENEROUS] > 1 && tr[OPEN] > 1;
};

// How many seasons people could go on digging as they do now. Nobody but a master of the miners could say.
export const seasonsLeftIn = ({ left, pace }) => left / (pace || A_CREW);
export const asHeReadsIt = (seam) => seasonsLeftIn(seam) * (1 - READS_WITHIN + random() * 2 * READS_WITHIN);

// ---- A mine that was closed ----

export const isShut = (metal) => !!seamAt(minesNow().at[metal])?.shut;
export const shutMine = (id) => (seamAt(id).shut = state.turn || 1);
export function openMine(id) {
  delete seamAt(id).shut;
}

// Mines that he called finished, and where the pharaoh's own people don't dig any more.
export const calledFinished = () =>
  Object.keys(minesNow().seams).filter((id) => {
    const { said, shut, metal } = seamAt(id);
    return said && !said.known && (shut || minesNow().at[metal] !== id);
  });

// ---- Digging in secret ----

export const secretAt = (id) => seamAt(id)?.said?.secret;
export const secretlyDug = () =>
  Object.keys(minesNow().seams).filter((id) => secretAt(id) && !secretAt(id).over && !seamAt(id).said.known);
export const guildThatSaid = (id) => guildById(seamAt(id).said.guild);

// As a season ends. Returns the places where it has just begun.
export function digSecretly() {
  const begun = [];
  for (const id of calledFinished()) {
    const seam = seamAt(id);
    const { said } = seam;
    if (!said.lie || seam.dry) {
      continue;
    }
    if (!guildThatSaid(id)) {
      said.known = 1; // there's nobody left to do it, and nobody to ask
      continue;
    }
    if (!said.secret) {
      said.secret = { since: state.turn, taken: 0 };
      begun.push(id);
      continue;
    }
    const took = Math.min(seam.left, SECRETLY);
    seam.left = Math.round((seam.left - took) * 100) / 100;
    said.secret.taken += took;
    if (!seam.left) {
      seam.dry = state.turn;
      said.secret.over = state.turn;
    }
  }
  return begun;
}

// Where they dig: the last opening that was made, because it's in front of all the others.
function mouthOf(id) {
  const work = minesNow().at.gold === id ? state.land?.crafts?.mine?.work : seamAt(id).work;
  const [along, away] = SHAFTS[Math.max(0, Math.min(SHAFTS.length, craftSizeOf(work || 0)) - 1)];
  return { x: SEAMS[id].x + along, z: SEAMS[id].z + away };
}
// What somebody who looks at the map could notice: where, and how long it has been going on. In seasons.
export const signsOnTheMap = () =>
  secretlyDug()
    .map((id) => ({ ...SEAMS[id], seasons: state.turn - secretAt(id).since, mouth: mouthOf(id) }))
    .filter(({ seasons }) => seasons >= SIGNS_AFTER);

export const mayBeLookedAt = () => calledFinished().find((id) => !isBeingLookedAt(id));
export const isBeingLookedAt = (id) => (seamAt(id).said.sent ?? -1) >= state.turn;
export const pickClaim = () => randInt(1, 2); // in TIME
export const stillDug = (metal, id) => minesNow().at[metal] === id && !isDry(metal);
