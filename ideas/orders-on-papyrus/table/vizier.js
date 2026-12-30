// Your vizier writes the season's work out before you sit down. You can put your seal on it as it is, or change what you like, and you
// can ask why about anything that is on the scrolls. In some games the vizier wants something else. Nobody tells you, but whatever
// they say that isn't true goes against something that you can see for yourself.
import { CITIES, JOBS } from "./ink.js";
import {
  canFeed,
  cannotGo,
  cityOf,
  comesTo,
  crewsAt,
  eatenNow,
  groupName,
  guildOf,
  harvestOf,
  isBest,
  isOpen,
  leftNow,
  nameOf,
  state,
} from "./season.js";

const job = (name) => JOBS.indexOf(name);
const [TRAIN, WEAPONS, GOLD] = [job("Train soldiers"), job("Make weapons"), job("Dig for gold")];
// honest: does it well. gold: sends more people to the mine than it says, and keeps what they bring. army: gives a commander
// who is turning against you as many men as they ask for.
let kinds = [];
export let vizier = "honest";
export function newVizier() {
  if (!kinds.length) {
    kinds = ["honest", "gold", "army"]
      .map((kind) => [Math.random(), kind])
      .sort(([a], [b]) => a - b)
      .map(([, kind]) => kind);
  }
  vizier = kinds.pop();
}

// ---------- the plan ----------
const missed = (crew) => {
  const [was, city] = [state.jobs[crew], cityOf(crew)];
  state.jobs[crew] = null;
  const loss = harvestOf(city) - harvestOf(city, crew);
  state.jobs[crew] = was;
  return loss;
};
const KEEP = 40; // hundreds of sacks that a careful vizier leaves in the stores
function send(where, keep, choose = (crew) => missed(crew) - (isBest(crew, where) ? 9 : 0)) {
  if (!isOpen(where)) {
    return;
  }
  const [crew] = state.jobs
    .flatMap((at, one) => (at === null && !state.yours.has(one) && !cannotGo(one, where) ? [one] : []))
    .filter((one) => canFeed(one, where))
    .sort((a, b) => choose(a) - choose(b));
  if (crew === undefined) {
    return;
  }
  state.jobs[crew] = where;
  if (leftNow() < keep) {
    state.jobs[crew] = null;
  }
}
// What takes turns, from one season to the next.
const TURNS = [
  ["Work the acacia woods", "Make papyrus"],
  ["Weave linen", "Work the acacia woods"],
  ["Tend the vines", "Carve statues"],
];
// What you can tell the vizier that you want to see. The plans work towards it, season after season.
const GOALS = [
  {
    want: "A new canal",
    thing: "the canal",
    jobs: ["Mend the canals", "Mend the canals", "Mend the canals", "Bring stone"],
    takes: 4,
    says: "A canal, my lord? Then I’ll put three groups on the digging, and one on the stone for the banks. It’ll take more than a year.",
  },
  {
    want: "The temple finished",
    thing: "the temple",
    jobs: ["Build a temple", "Build a temple", "Bring stone", "Bring stone"],
    takes: 5,
    says: "I’d like to live to see it, my lord. I’ll double the people at the temple and at the quarry, but they eat more there than anywhere except the mine.",
  },
  {
    want: "A fleet",
    thing: "the fleet",
    jobs: ["Build a cedar boat", "Work the acacia woods", "Work the acacia woods", "Weave linen"],
    takes: 4,
    says: "Boats need timber first and sails last, my lord, so that’s where I’ll send people.",
  },
  {
    want: "Full grain stores",
    thing: "the grain stores",
    jobs: [],
    keep: 92,
    takes: 3,
    says: "Then the best thing that I can do is to leave people in their fields, my lord. There’ll be less to look at, but nobody will go hungry if the flood fails.",
  },
];
export const goals = GOALS.map(({ want }) => want);
// Gives the vizier's answer: what it takes, and what has to wait for it.
export function setGoal(which) {
  const busyWith = () => JOBS.flatMap((name, at) => (crewsAt(at).length ? [name] : []));
  const before = busyWith();
  state.goal = { which, seasons: 0 };
  writePlan();
  const now = busyWith();
  const waits = before.filter((name) => !now.includes(name)).map((name) => name.toLowerCase());
  const cost = waits.length ? ` There’s nobody left this season to ${list(waits)}, so that has to wait.` : "";
  return `${GOALS[which].says}${cost} I’ve changed the scrolls.`;
}
function goalNow() {
  if (!state.goal) {
    return "";
  }
  const { thing, takes } = GOALS[state.goal.which];
  const { seasons } = state.goal;
  return seasons >= takes
    ? ` And ${thing}, my lord: we’re done. Tell me what you’d like to see next.`
    : seasons
      ? ` I haven’t forgotten ${thing}. We’re ${seasons * 2 < takes ? "still at the beginning" : seasons * 2 === takes ? "about halfway" : "nearly there"}.`
      : "";
}
// A season has gone by.
export function goalMovesOn() {
  if (state.goal) {
    state.goal.seasons++;
  }
}
export function writePlan() {
  state.jobs = state.jobs.map((at, crew) => (state.yours.has(crew) ? at : null));
  state.claims = {};
  if (state.wish) {
    send(state.wish.job, 0);
  }
  const goal =
    state.goal && state.goal.seasons < GOALS[state.goal.which].takes ? GOALS[state.goal.which] : null;
  const keep = goal?.keep ?? KEEP;
  goal?.jobs.forEach((name) => send(job(name), 24));
  if (vizier === "gold") {
    send(GOLD, 0);
    // People who will be missed, though the vizier says that they won't.
    send(GOLD, 0, (crew) => (guildOf(crew) ? 99 : Math.abs(missed(crew) - 9)));
    const there = crewsAt(GOLD);
    if (there.length > 1) {
      state.claims[GOLD] = comesTo(GOLD, there.slice(0, 1))[1];
    }
  } else if (vizier === "army") {
    send(TRAIN, 0);
    send(TRAIN, 0);
    send(TRAIN, 0, (crew) => (guildOf(crew) ? 99 : Math.abs(missed(crew) - 9)));
    send(WEAPONS, 0);
  }
  for (const name of [
    "Build a temple",
    "Bring stone",
    "Mend the canals",
    "Dig for gold",
    "Build a cedar boat",
    "Train soldiers",
    ...TURNS[state.season],
  ]) {
    if (!crewsAt(job(name)).length) {
      send(job(name), keep);
    }
  }
}

// ---------- what the vizier says ----------
export const VIZIER_FACE = "stout";
const wished = () =>
  state.wish && crewsAt(state.wish.job).length
    ? ` I’ve found people for what ${state.wish.who} asked for.`
    : "";
export const greeting = () => `${(state.year > 3 ? AGAIN : GREETINGS)[vizier]}${goalNow()}${wished()}`;
const AGAIN = {
  honest: "It’s written out again, my lord. Ask me about anything that you’d have done differently.",
  gold: "It’s all in order again, my lord. You only have to put your seal on it.",
  army: "There’s still talk of trouble in Kush, my lord, so I’ve kept the men in the barracks.",
};
const GREETINGS = {
  honest:
    "I’ve written the season’s work out for you, my lord, but it’s only what I would do. Open a scroll and ask me why about anything you like. Then change it, or put your seal on it.",
  gold: "It’s all written out, my lord, and there’s nothing in it that needs to trouble you. You only have to put your seal on it. Though if Pharaoh has a question, naturally I’ll answer it.",
  army: "I’ve written it all out, my lord. The commander hears of trouble in Kush, so I’ve put more men in the barracks this season. Ask me about any of it, or put your seal on it.",
};
export const invites = "What would you like to know, my lord? Touch anything on the scrolls.";

const sacks = (hundreds) =>
  hundreds === 0 ? "hardly anything" : hundreds === 1 ? "a hundred sacks" : `${hundreds} hundred sacks`;
const the = (crew) => `the ${groupName(crew)}`;
const list = (names) => names.join(" and ").replace(/ and (?=.* and )/g, ", ");
const upper = (text) => text[0].toUpperCase() + text.slice(1);

// Why somebody is doing that work at all.
const REASONS = {
  "Train soldiers":
    "Men who haven’t held a spear for a year have to learn it all over again, so I like to keep a few of them at it, even when nobody’s threatening us.",
  "Make weapons":
    "The spears in the store are older than the men who’d carry them, so I’m having new ones made.",
  "Build a temple":
    "A temple takes years, my lord, and it only grows while somebody’s working on it. People watch it going up from their fields, and they know whose name will be on it.",
  "Bring stone":
    "Everything you build begins with stone, and it’s better to have it lying there than to have masons waiting for it.",
  "Work the acacia woods":
    "We need acacia for boats and for mending things, and there’s never quite enough of it.",
  "Carve statues": "A statue is slow work, but it’ll still be standing there when all of us are gone.",
  "Mend the canals":
    "If the flood comes too high, the banks are all that stands between the river and the villages, so I’d never leave a season without somebody on them.",
  "Tend the vines": "The wine keeps, my lord, and it’s welcome at every feast and every temple.",
  "Make papyrus": "Your scribes use more papyrus than you’d believe, and what they don’t use, we can sell.",
  "Weave linen":
    "We need linen for sails and for burials, and neither of those can wait until somebody has time.",
  "Dig for gold":
    "Gold pays for whatever we can’t grow. But it eats more grain than anything else here, and people die in that heat, so I’ve sent as few as I could.",
  "Dig for copper": "The smiths can’t do much without copper.",
  "Refine gold": "Gold is worth more once it’s clean, so somebody has to stand at the fires.",
  "Raid across the border": "The spearmen think that they’ll come home with gold.",
  "Wall a city": "A wall takes a few seasons, and by the time you need one it’s too late to begin.",
  "Build a cedar boat":
    "The boatmen know how to work cedar now, and one of those boats carries what ten small ones do.",
};
const NOBODY = {
  "Train soldiers":
    "I’ve nobody training, because it’s quiet at the borders and I’d sooner have them sowing.",
  "Dig for gold":
    "I’ve left the mine alone this season. It eats more grain than anything else on these scrolls.",
  "Raid across the border":
    "I wouldn’t start a quarrel with anybody without your word, my lord. Only the spearmen could go in any case.",
  "Wall a city":
    "Your builders could do it, my lord, but they can’t be in two places. If you want a wall, send them first, and others can help them.",
};
const LATER = [
  "I couldn’t do everything at once, my lord, so I’ve left that for another season.",
  "There’s nobody on that, my lord. I thought that it could wait, but it’s yours to decide.",
  "I went back and forth about that one, my lord, and in the end I kept the people in their fields.",
];
function aboutJob(where) {
  const crews = crewsAt(where);
  const [eats] = comesTo(where, crews.length ? crews : [0]);
  if (!crews.length) {
    const reason = NOBODY[JOBS[where]] || LATER[where % LATER.length];
    return `${reason} We have ${sacks(leftNow())} left to feed people with.`;
  }
  if (state.wish?.job === where && !state.claims[where]) {
    return `${upper(state.wish.who)} asked for it, my lord, and you said yes. ${REASONS[JOBS[where]]}`;
  }
  const goal = state.goal && GOALS[state.goal.which];
  if (goal?.jobs.includes(JOBS[where]) && !(vizier === "gold" && where === GOLD)) {
    return `That’s for ${goal.thing}, my lord, as you asked. ${REASONS[JOBS[where]]}`;
  }
  if (vizier === "gold" && where === GOLD) {
    return state.claims[GOLD]
      ? "The seam is running thin, my lord, so it takes two groups to bring up what one used to. That’s mining for you. I wouldn’t spend your evening on it."
      : "Does it come to that much? Then somebody at the mine has been telling me the wrong number, my lord. I’ll look into it myself, so there’s no need to send anybody else.";
  }
  if (vizier === "army" && (where === TRAIN || where === WEAPONS)) {
    return where === TRAIN
      ? "There’s trouble coming from Kush, my lord. I have it from the commander, who has it from the commander’s own scouts, so I didn’t see any need to send others."
      : "If Kush comes, we’ll want spears for all these new men. The commander asked to keep them in the barracks, and not in your stores.";
  }
  const yours = crews.filter((crew) => state.yours.has(crew));
  const own = yours.length ? ` You sent ${list(yours.map(the))} there yourself.` : "";
  const experts = crews.filter((crew) => guildOf(crew) && isBest(crew, where));
  const skilled = experts.length
    ? ` It goes best with ${list(experts.map(the))}, because it’s their trade.`
    : "";
  return `${REASONS[JOBS[where]]}${own || skilled} It ${eats.toLowerCase().replace(/ \S+$/, "")} hundred sacks.`.replace(
    "It eats 1 hundred",
    "It eats a hundred",
  );
}
function aboutCrew(crew) {
  const [where, loss] = [state.jobs[crew], missed(crew)];
  const who = upper(the(crew));
  if (state.yours.has(crew)) {
    return where === null
      ? `You called ${the(crew)} home yourself, my lord, and that gives us ${sacks(loss)} more at harvest.`
      : `That was your own order, my lord. It costs us ${sacks(loss)} at harvest to have ${the(crew)} away.`;
  }
  if (vizier === "gold" && where === GOLD && !guildOf(crew)) {
    return `${who}? They’ll hardly be missed at home, my lord. I doubt that you’d notice it at harvest.`;
  }
  if (vizier === "army" && where === TRAIN) {
    return guildOf(crew)
      ? `${who} teach the others, my lord. They’ve been with the commander for years, and they’d follow that man anywhere.`
      : `The commander asked for ${the(crew)} by name. I thought it was odd to take people who are sowing, but the commander was very sure of it.`;
  }
  if (where === null) {
    return loss >= 9
      ? `${nameOf(crew)} is green land, my lord. If ${the(crew)} left it, we’d lose ${sacks(loss)}, so they’re the last people I’d send anywhere.`
      : guildOf(crew)
        ? `I’ve kept ${the(crew)} in hand, my lord. Having them away would cost us ${sacks(loss)} at harvest, so if you want something done well, send them.`
        : `${who} bring in ${sacks(loss)}. You could send them somewhere, my lord, but then somebody has to be fed on the way.`;
  }
  if (guildOf(crew) && isBest(crew, where)) {
    return `${who} know that work better than anybody, my lord, and having them away costs us ${sacks(loss)} at harvest.`;
  }
  return `Somebody has to do it, my lord, and ${the(crew)} cost us ${sacks(loss)} at harvest.${loss <= 4 ? " From greener land it would be a good deal more." : ""}`;
}
function aboutCity(city) {
  const [name] = CITIES[city];
  const away = state.jobs.flatMap((at, crew) => (at !== null && cityOf(crew) === city ? [crew] : []));
  if (vizier === "army" && name === "Elephantine") {
    return "Elephantine, my lord? It’s as quiet there as it ever was. The people at the border sit and trade ivory with Kush all day.";
  }
  const land =
    harvestOf(city) + away.reduce((sum, crew) => sum + missed(crew), 0) >= 30
      ? `${name} has some of the best land that we have, so I’m careful about whom I take from there.`
      : `There isn’t much green land at ${name}, so we don’t lose a great deal when people leave.`;
  return `${land} It brings in ${sacks(harvestOf(city))} with the people who are at home now.`;
}
const aboutGrain = () =>
  `The work eats ${sacks(eatenNow())} this season, and that leaves ${sacks(leftNow())}. ${
    leftNow() < KEEP
      ? "It’s less than I’d like, my lord, if the flood should fail."
      : "I like to keep some back, my lord, in case the flood fails."
  }`;
export const explain = ({ crew = null, where = null, city = null }) =>
  crew !== null
    ? aboutCrew(crew)
    : where !== null
      ? aboutJob(where)
      : city !== null
        ? aboutCity(city)
        : aboutGrain();

// Whether the plan still has in it what the vizier would rather that you didn't see, and who should be brought home then.
export function whatIsHidden() {
  const where = { gold: GOLD, army: TRAIN }[vizier];
  const crews =
    where === undefined ? [] : crewsAt(where).filter((crew) => !guildOf(crew) && !state.yours.has(crew));
  return crewsAt(where).length > 1 && crews.length ? { kind: vizier, crew: crews.at(-1) } : null;
}
