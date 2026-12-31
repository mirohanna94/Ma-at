// The master of the miners comes when a road to a mine is about to be laid, if he thinks that the gold won't last. He's nearly
// always right, but a greedy one who keeps things to himself may say it about a good mine, so that his own people can have it.
// What happens then is in secret-digging.js, and all the words are in miners-text.js.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { crewOfGuild } from "../guilds/guilds.js";
import { newMaster } from "../guilds/teaching.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { note } from "../rules/chronicle.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { canLay, seasonsOf, seasonsToGo } from "../roads/roads.js";
import { begin } from "../roads/scenes.js";
import { everybodyGoesHome } from "./mines-season.js";
import { guessOf, PLACE_OF } from "./mines.js";
import { ASKED, HOW_LONG, LOOKED, MINER_NOTES, NO_GUILD_LEFT, OUTLIVED, TIME, WARNS } from "./miners-text.js";
import {
  asHeReadsIt,
  guildThatSaid,
  isAThief,
  minersGuild,
  natureOfMaster,
  openMine,
  pickClaim,
  seamAt,
  seasonsLeftIn,
  shutMine,
  stillDug,
} from "./shut-mines.js";
import { WHERE } from "./text.js";

const SEASONS = 3; // in a year
const WORTH_IT = 9; // seasons that a road has to be used for, once it's there
const PLENTY = 14; // and what must be left for somebody to want it for himself
const TEMPTED = 0.6;
const LOOKER_IS_WRONG = { honest: 0.15, lie: 0.3 }; // with a liar's people showing him round
const DOUBT = 3; // seasons after which a foreman wonders why the mine hasn't ended

const calm = (asks) => asks.map((ask) => ({ mood: "calm", ...ask }));
const yearsIn = (seasons) => Math.min(TIME.length - 1, Math.round(seasons / SEASONS));
const THINKS_AGAIN = 3; // seasons
export const voice = (seam) => (seam.said.lie ? "lie" : "honest");

// Decides what he says about this mine, once every few seasons: how many years he gives it, whether that's too few for a road,
// and whether it's a lie.
function hisWord(road, guild) {
  const seam = seamAt(MINE_ROADS[road].to);
  if (seam.word && state.turn - seam.word.turn < THINKS_AGAIN && seam.word.guild === guild.id) {
    return seam.word;
  }
  const takes = roadTakes(road);
  const read = asHeReadsIt(seam);
  const word = { turn: state.turn, guild: guild.id, years: yearsIn(read), warns: 0, lie: 0 };
  // Only gold, because nobody builds a house out of copper, and only once in a reign. Everybody can see when a mine stands on props.
  const canLie = seam.metal === "gold" && !seam.props && state.mines.lied !== state.reign && isAThief(guild);
  if (read < takes + WORTH_IT) {
    word.warns = 1;
  } else if (canLie && seasonsLeftIn(seam) > takes + PLENTY && random() < TEMPTED) {
    Object.assign(word, { years: pickClaim(), warns: 1, lie: 1 });
  }
  return (seam.word = word);
}
const roadTakes = (road) => seasonsToGo({ id: road, done: 0 }) ?? seasonsOf({ id: road });
const canBeRead = (seam) => !!seam && !seam.said && !seam.shut && !seam.dry;

// For the master builder, who is asked before a road is begun.
export function howLongItLasts(road) {
  const seam = seamAt(MINE_ROADS[road].to);
  const guild = minersGuild();
  if (!guild || !seam) {
    return { t: HOW_LONG.t, text: HOW_LONG.noGuild };
  }
  if (!canBeRead(seam)) {
    return { t: HOW_LONG.t, text: HOW_LONG.said };
  }
  const { years, warns } = hisWord(road, guild);
  return { t: HOW_LONG.t, text: warns ? HOW_LONG.coming : fill(HOW_LONG.good, { time: TIME[years] }) };
}

// Before the builders begin on a road. `lay` is what would have happened if he hadn't come. Gives nothing if he stays at home.
export function minersMayWarn(road, lay) {
  const id = MINE_ROADS[road].to;
  const guild = minersGuild();
  const word = guild && canBeRead(seamAt(id)) && hisWord(road, guild);
  if (!word?.warns) {
    return null;
  }
  const takes = roadTakes(road);
  const seam = seamAt(id);
  seam.said = { turn: state.turn, until: state.turn + word.years * SEASONS, lie: word.lie, guild: guild.id };
  if (word.lie) {
    state.mines.lied = state.reign;
  }
  const who = masterOf(guild);
  const how = voice(seam);
  const answer = (text) => says(who, "calm", text);
  return withQuestions(
    says(
      who,
      "calm",
      fill(WARNS.open, { time: TIME[word.years], road: TIME[yearsIn(Math.max(SEASONS, takes))] }),
      [
        { t: WARNS.dig, f: () => answer(WARNS.digAnswer[how]) },
        {
          t: WARNS.close,
          sub: WARNS.closeSub,
          f: () => {
            closeMine(id);
            return answer(WARNS.closeAnswer[how]);
          },
        },
        {
          t: WARNS.look,
          sub: WARNS.lookSub,
          ok: () => state.gold >= 1,
          f: () => {
            state.gold -= 1;
            comeBackSurely("miner-looked", [2, 4], { id, road });
            return answer(WARNS.lookAnswer[how]);
          },
        },
        {
          t: WARNS.lay,
          f: () => {
            lay();
            seam.said.road = 1;
            return answer(WARNS.layAnswer[how]);
          },
        },
      ],
      calm([
        { t: WARNS.how.t, text: WARNS.how[how] },
        { t: WARNS.foreman.t, text: WARNS.foreman.guess[guessOf(id)] },
        { t: WARNS.gain.t, text: WARNS.gain[how] },
      ]),
    ),
  );
}

export function closeMine(id) {
  shutMine(id);
  everybodyGoesHome(PLACE_OF[seamAt(id).metal]);
  note(fill(MINER_NOTES.closed, { where: WHERE[id] }), "odd");
}

// ---- Somebody else has looked at the rock ----

function whatHeFound(seam) {
  const how = voice(seam);
  const wrong = random() < LOOKER_IS_WRONG[how];
  return how === "lie" ? (wrong ? "fooled" : "differs") : wrong ? "hopeful" : "agrees";
}

function heLooked({ id, road }) {
  const seam = seamAt(id);
  if (!seam?.said || seam.said.known || !stillDug(seam.metal, id)) {
    return null;
  }
  const found = whatHeFound(seam);
  const who = newGuest(LOOKED.who, { f: 0, old: 1 });
  const answer = (text) => says(who, "calm", text);
  const doubts = found === "differs" || found === "hopeful";
  return says(who, "calm", LOOKED.open[found], [
    ...(doubts && guildThatSaid(id) ? [{ t: LOOKED.call, f: () => heIsAsked(id) }] : []),
    {
      t: LOOKED.lay,
      ok: () => canLay(road),
      f: () => {
        begin(road);
        seam.said.road = 1;
        return answer(LOOKED.layAnswer);
      },
    },
    { t: LOOKED.dig, f: () => answer(LOOKED.digAnswer) },
    ...(doubts
      ? []
      : [
          {
            t: LOOKED.close,
            f: () => {
              closeMine(id);
              return answer(LOOKED.closeAnswer);
            },
          },
        ]),
  ]);
}

// His guild has fallen apart since.
export function nobodyToAsk(id) {
  seamAt(id).said.known = 1;
  openMine(id);
  return says("vizier", "calm", NO_GUILD_LEFT.open, [{ t: NO_GUILD_LEFT.ok, f: () => null }]);
}

// There is no proof. Somebody timid who has lied can't bear it.
function heIsAsked(id) {
  const seam = seamAt(id);
  const guild = guildThatSaid(id);
  if (!guild) {
    return nobodyToAsk(id);
  }
  const who = masterOf(guild);
  const how = voice(seam);
  const confesses = seam.said.lie && natureOfMaster(guild).tr[0] > 1;
  seam.said.known = seam.said.lie; // he won't try it with this one again
  return says(
    who,
    confesses ? "afraid" : how === "honest" ? "hurt" : "calm",
    ASKED[how === "honest" ? "honest" : confesses ? "confesses" : "denies"],
    [
      {
        t: ASKED.stay,
        f: () => {
          if (confesses) {
            doDeed("You let somebody keep his place who had owned up to a lie", { mercy: 1, truth: 1 });
          }
          return says(who, "calm", ASKED.stayAnswer[how]);
        },
      },
      {
        t: ASKED.away,
        f: () => {
          const text = ASKED.awayAnswer[how];
          if (seam.said.lie) {
            doDeed("You sent away a master of the miners who had lied to you", { justice: 1 });
          } else {
            doDeed("You sent away a master of the miners who had told you the truth", {
              justice: -2,
              truth: -1,
            });
            crewsFeel(crewOfGuild(guild) ?? {}, -12);
          }
          const scene = says(who, "hurt", text);
          newMaster(guild);
          return scene;
        },
      },
    ],
  );
}

// A mine that should have ended long ago, and hasn't. Returns whether somebody has come about it.
export function hasOutlivedIt(id) {
  const seam = seamAt(id);
  const { said } = seam;
  return (
    !!said?.lie &&
    !said.known &&
    !said.doubted &&
    !said.road &&
    stillDug(seam.metal, id) &&
    state.turn >= said.until + DOUBT &&
    !!guildThatSaid(id)
  );
}
export function foremanWonders(id, foreman) {
  seamAt(id).said.doubted = 1;
  return says(foreman, "calm", OUTLIVED.open, [
    { t: OUTLIVED.call, f: () => heIsAsked(id) },
    { t: OUTLIVED.on, f: () => says(foreman, "pleased", OUTLIVED.onAnswer) },
  ]);
}

onLater({ "miner-looked": heLooked });
