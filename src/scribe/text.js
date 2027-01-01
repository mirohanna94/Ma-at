// Everything that is written on the scrolls or said over them.

export const SHEET = {
  held: "Not ours now",
  dead: "Nobody lives there",
  underWater: "The fields are under water",
};
export const COMES_TO = {
  nothing: "Nothing yet",
  waits: "{stone} will wait for a boat",
  fighting: "Two of these groups are fighting",
  hungry: "One group is hungry",
  ready: ["Ready this season", "Ready next season", "Ready in {seasons} seasons"],
  more: "Later they bring {sacks} sacks more at each harvest",
  // The overseer's guesses, as they fit on a scroll.
  short: {
    "The overseer thinks it’ll be finished this season": "Done this season",
    "The overseer thinks it’ll take less than a year": "Less than a year",
    "The overseer says a year, or perhaps two": "A year, or perhaps two",
    "The overseer says two or three years": "Two or three years",
    "The overseer says three or four years, if nothing goes wrong": "Three or four years",
    "The overseer would rather not say how long it’ll take": "A very long time",
  },
};
// What each kind of work is, on the scroll under its numbers.
export const JOB_SAYS = {
  barracks: "They learn to fight as your soldiers.",
  border: "They watch for anyone who crosses it.",
  smithy: "Smiths turn copper into weapons.",
  site: "They raise it a little every season.",
  quarry: "You need stone for all that you build.",
  old: "It’s close by, but the priests will mind.",
  wood: "Acacia is for boats and furnaces.",
  statues: "They carve the gods, or you, in stone.",
  works: "They wall a city, or put it up again.",
  canals: "Strong banks keep a high flood out.",
  newFields: "With help they’re ready years sooner.",
  vines: "The wine goes to feasts and temples.",
  scrolls: "Scribes need it, and the rest is sold.",
  looms: "Linen is for sails, burials and trade.",
  shipyard: "A cedar boat carries what ten small ones do.",
  mine: "Gold buys whatever you can’t grow.",
  copper: "The smiths can’t do much without it.",
  refine: "Gold is worth more once it’s refined.",
  crafts: "Smiths make useful things of copper.",
};
// What the numbers mean, on the slip that comes up when you point at some work.
export const EXACTLY = {
  instead: { "No boat": "There’s no boat to fetch it with" },
  here: "{people} are doing this.",
  nobody: "Nobody is doing this. This is what one group would do:",
  with: "With the {people} here as well:",
  alone: "With the {people} here:",
  eats: "They eat {sacks} sacks of grain this season.",
  brings: "They bring in {what}.",
  fields: "While they’re away, the harvest loses {sacks} sacks.",
  leaders: "{leaders} have to lead it.",
  wouldLeave: "That would leave {sacks} sacks to spare until the harvest.",
  wouldStarve: "That would leave you {sacks} sacks short before the harvest, and people would go hungry.",
  left: "After all your orders, {sacks} sacks are left until the harvest.",
  short: "After all your orders, you’re {sacks} sacks short before the harvest, and people will go hungry.",
};
// What the things that come of it are good for. Each has to fit on a line or two beside the signs.
export const WORTH = {
  linen: "Sells for {gold} deben",
  stone: "{building} takes {stone} blocks",
  copper: "Makes weapons for {men} men",
  acacia: "A furnace burns {logs} a season",
};
export const WHY_NOT = {
  nothing: "There’s nothing to do there yet",
  nobody: "First send {leaders}",
  full: "Nobody there could keep an eye on more people",
};

// What stands over the scrolls while you work.
export const HINTS = {
  all: "Touch a scroll to go through it, or put your seal on all of it.",
  pick: "Touch a seal, and then the work for those people.",
  place: "Touch the work that you want for the {people}.",
  move: "Touch other work for the {people}, or their empty place to send them home.",
  pickFirst: "First touch the seal of the people you want to send.",
  marching: "The {people} are marching with the army.",
  atHome: "The {people} are at home already.",
  there: "The {people} are doing that now.",
  ask: "Touch a seal, a city or any work, and ask why.",
  sealed: "The orders are sealed, and the runners have them.",
  given: "You’ve sealed this season’s orders.",
  goingHome: "The {people} are going home",
  loses: "The harvest loses {sacks}.",
  gains: "The harvest gains {sacks}.",
  same: "The harvest stays the same.",
  noFields: "The fields are under water, so nobody misses them there.",
  leaderless: "With nobody to lead them, {people} went home too.",
};
export const BUTTONS = {
  back: "Look at all five",
  seal: "Seal the orders",
  ask: "Ask your vizier",
  key: "The seals",
  want: "I’d like to see…",
  enough: "That’s all",
  send: "Send them",
  notNow: "Not this season",
  bringHome: "Bring them home",
  leave: "Leave them there",
  more: "More",
};
export const KEY =
  "Each seal is a group of up to 200 people. Its colour and its lower sign are their trade, and the small sign above is their city.";

// ---------- the vizier ----------
export const GREETING = {
  first: {
    honest:
      "I’ve written the season’s work out for you, Pharaoh, but it’s only what I would do. Open a scroll and ask me why about anything you like. Then change it, or put your seal on it.",
    gold: "It’s all written out, Pharaoh, and there’s nothing in it that needs to trouble you. You only have to put your seal on it. Though if you have a question, naturally I’ll answer it.",
    army: "I’ve written it all out, Pharaoh. The commander hears of trouble in Kush, so I’ve put more men in the barracks this season. Ask me about any of it, or put your seal on it.",
  },
  again: {
    honest: "It’s written out again, Pharaoh. Ask me about anything that you’d have done differently.",
    gold: "It’s all in order again, Pharaoh. You only have to put your seal on it.",
    army: "There’s still talk of trouble in Kush, Pharaoh, so I’ve kept the men in the barracks.",
  },
  agreed: "It’s written down as we agreed, Pharaoh. You can still change any of it before you seal it.",
};
export const ASK_AWAY = "What would you like to know, Pharaoh? Touch anything on the scrolls.";
export const WHAT_TO_SEE = "Tell me what you’d like to see, Pharaoh, and I’ll plan for it.";

// What you can tell the vizier that you want to see one day.
export const WISHES = {
  canal: {
    want: "A new canal",
    thing: "the canal",
    byHand:
      "A canal, Pharaoh? There are no builders free to dig it, but anybody can hold a hoe. People can begin on {name} by hand, and it’ll take them about five times as long.",
    says: "A canal, Pharaoh? Then the builders can begin on {name}, and I’ll give them whoever I can spare to carry the mud away. It’ll take a while.",
  },
  building: {
    want: "The building finished",
    thing: "the building",
    says: "I’d like to live to see it, Pharaoh. I’ll put more people there and at the quarry, but they eat more there than nearly anywhere.",
  },
  gold: {
    want: "More gold",
    thing: "the treasury",
    says: "Then somebody has to go into the desert, Pharaoh. I’ll see that there’s always a group at the mine, for as long as we can feed them.",
  },
  soldiers: {
    want: "A stronger army",
    thing: "the army",
    says: "Then I’ll keep two groups in the barracks, Pharaoh. It takes a year before you’d want to stand behind them.",
  },
  grain: {
    want: "Full grain stores",
    thing: "the grain stores",
    says: "Then the best thing that I can do is to leave people in their fields, Pharaoh. There’ll be less to look at, but nobody will go hungry if the flood fails.",
  },
};
export const WISH = {
  waits: " There’s nobody left this season for {work}, so that has to wait.",
  changed: " I’ve changed the scrolls.",
  done: " And {thing}, Pharaoh: we’re there. Tell me what you’d like to see next.",
  still: " I haven’t forgotten {thing}.",
  for: "That’s for {thing}, Pharaoh, as you asked. ",
};

// Why somebody is doing that work at all.
export const REASONS = {
  barracks:
    "Men who haven’t held a spear for a year have to learn it all over again, so I like to keep a few of them at it, even when nobody’s threatening us.",
  border: "Somebody has to stand at the border, Pharaoh, or nobody will tell us who has crossed it.",
  smithy: "The spears in the store are older than the men who’d carry them, so new ones are being made.",
  site: "A building takes years, Pharaoh, and it only grows while somebody’s working on it. People watch it going up from their fields, and they know whose name will be on it.",
  quarry:
    "Everything you build begins with stone, and it’s better to have it lying there than to have masons waiting for it.",
  old: "It’s good stone, Pharaoh, and it’s closer than Aswan. But the priests don’t like to watch it.",
  wood: "We need acacia for boats and for mending things, and there’s never quite enough of it.",
  statues: "A statue is slow work, but it’ll still be standing there when all of us are gone.",
  works: "Only the builders’ guild knows how to do that, Pharaoh, so I let them get on with it.",
  canals:
    "If the flood comes too high, the banks are all that stands between the river and the villages, so I’d never leave a season without somebody on them.",
  newFields:
    "There’s water beside that land already, Pharaoh, and the families there can only turn so much of it in a season. With more hands we’ll be eating from it years sooner, and more families will come to live on it.",
  vines: "The wine keeps, Pharaoh, and it’s welcome at every feast and every temple.",
  scrolls: "Your scribes use more papyrus than you’d believe, and what they don’t use, we can sell.",
  looms: "We need linen for sails and for burials, and neither of those can wait until somebody has time.",
  shipyard: "The boatmen know how to work cedar, and one of those boats carries what ten small ones do.",
  mine: "Gold pays for whatever we can’t grow. But it eats more grain than most things here, and people die in that heat when there are too many of them.",
  copper: "The smiths can’t do much without copper.",
  refine: "Gold is worth more once it’s clean, so somebody has to stand at the fires.",
  crafts: "People will always pay for a good copper pot, Pharaoh, and the farmers want better tools.",
};
export const NOBODY = {
  barracks: "I’ve nobody training, because I’d sooner have them in their fields.",
  mine: "I’ve left the mine alone this season. It eats more grain than nearly anything else on these scrolls.",
  works:
    "Your builders could do it, Pharaoh, but they need something to begin on. Touch a city on the map, and they can wall it, or tell me that you’d like to see a canal.",
  newFields:
    "The families there are making those fields by themselves, Pharaoh, and they’ll get to the end of it one day. If you need the grain sooner, send them some help, but then somebody else’s fields will have to do without.",
  shipyard: "The boatmen are waiting for you to order a big boat, Pharaoh.",
};
export const LATER = [
  "I couldn’t do everything at once, Pharaoh, so I’ve left that for another season.",
  "There’s nobody on that, Pharaoh. I thought that it could wait, but it’s yours to decide.",
  "I went back and forth about that one, Pharaoh, and in the end I kept the people in their fields.",
];
export const ANSWERS = {
  goldClaimed:
    "The seam is running thin, Pharaoh, so it takes two groups to bring up what one used to. That’s mining for you. I wouldn’t spend your evening on it.",
  goldFound:
    "Does it come to that much? Then somebody at the mine has been telling me the wrong number, Pharaoh. I’ll look into it myself, so there’s no need to send anybody else.",
  goldFarmers: "{who}? They’ll hardly be missed at home, Pharaoh. I doubt that you’d notice it at harvest.",
  armyTrains:
    "There’s trouble coming from Kush, Pharaoh. I have it from the commander, who has it from the commander’s own scouts, so I didn’t see any need to send others.",
  armyArms:
    "If Kush comes, we’ll want spears for all these new men. The commander asked to keep them in the barracks, and not in your stores.",
  armyExperts:
    "{who} teach the others, Pharaoh. They’ve been with the commander for years, and I think that they’d follow no one else.",
  armyFarmers:
    "The commander asked for {the} by name. I thought it was odd to take people who are sowing, but the commander was very sure of it.",
  armyElephantine:
    "Elephantine, Pharaoh? It’s as quiet there as it ever was. The people at the border sit and trade ivory with Kush all day.",
  yours: " You sent {people} there yourself.",
  skilled: " It goes best with {people}, because it’s their trade.",
  calledHome: "You called {the} home yourself, Pharaoh, and that gives us {sacks} more at harvest.",
  yourOrder: "That was your own order, Pharaoh. It costs us {sacks} at harvest to have {the} away.",
  green:
    "{city} is green land, Pharaoh. If {the} left it, we’d lose {sacks}, so they’re the last people I’d send anywhere.",
  inHand:
    "I’ve kept {the} in hand, Pharaoh. Having them away would cost us {sacks} at harvest, so if you want something done well, send them.",
  home: "{who} bring in {sacks}. You could send them somewhere, Pharaoh, but then somebody has to feed them on the way.",
  flooded:
    "{who} are at home, Pharaoh. The fields are under water, so this is the season when nobody would miss them there.",
  best: "{who} know that work better than anybody, Pharaoh, and having them away costs us {sacks} at harvest.",
  somebody: "Somebody has to do it, Pharaoh, and {the} cost us {sacks} at harvest.",
  greener: " From greener land it would be a good deal more.",
  noLoss:
    "It’s a good season to send {the} away, Pharaoh. The fields are under water, so nobody misses them.",
  marching: "{who} are marching with the army, Pharaoh, so they aren’t mine to send.",
  goodLand:
    "{city} has some of the best land that we have, Pharaoh, so I’m careful about whom I take from there.",
  poorLand: "There isn’t much green land at {city}, so we don’t lose a great deal when people leave.",
  grows: " It’ll bring in {sacks} with the people who are at home now.",
  canGrow: " It can bring in {sacks} in a good year.",
  grain: "The work eats {eats} this season, and that leaves {left}. ",
  short: "The work eats {eats} this season, and then we’re {left} short before the harvest is in. ",
  little: "It’s less than I’d like, Pharaoh, if the flood should fail.",
  enough: "I like to keep some back, Pharaoh, in case the flood fails.",
  bringThemHome: "I’d bring somebody home, Pharaoh, before the towns find out.",
};

// Said when you want to seal orders that the grain won't last for.
export const WARNING = {
  honest:
    "I can’t let you seal this without saying so, Pharaoh. We’d be {sacks} short before the harvest is in, and it’s the children in the villages who’d go hungry first. I’d bring somebody home.",
  gold: "It’s a fine plan, Pharaoh, but there is the matter of the grain. We’d be {sacks} short before the harvest, and hungry people are so very hard to tax. I’d bring somebody home.",
  army: "We’d be {sacks} short before the harvest, Pharaoh. I’ve seen what hungry men do, and I wouldn’t want them at our own gates. I’d bring somebody home.",
  anyway:
    "We’d be {sacks} short before the harvest, Pharaoh, even if everybody stayed at home. I’d still send fewer people out, because every one of them has to be fed while the others go hungry.",
  answers: ["Seal it anyway", "Let me change it"],
  sealed: "As you wish, Pharaoh. I’ll have the stores guarded.",
  changing: "Thank you, Pharaoh. The scrolls are still open.",
};

// ---------- people who come in ----------
// Said after what they want, which is in src/text/agendas.js. They ask for people by name, and how depends on what they think of you.
export const THE_COURT_ASKS = {
  fond: "If you can spare them, I’d take the {people}.",
  cold: "You’ll want to give me the {people}. I’m told that nobody would miss them.",
};
export const THE_COURT_ANSWERS = {
  fond: {
    yes: "Thank you, Pharaoh. I’ll go and tell them myself, before it gets dark.",
    no: "As you like, Pharaoh, and I won’t ask again this season.",
  },
  cold: {
    yes: "Pharaoh is wise. I’ll see to it that people hear whose idea it was.",
    no: "Of course. I’ll remember that I asked.",
  },
};
// Whoever likes you may tell you what they saw, if something is wrong with the plan. Never what it means.
export const SEEN = {
  gold: "Pharaoh, I was at the quay when the last gold came in, and it took four men to carry it. The scroll makes it sound like a purse. I’d have the {people} home again, at least until somebody has counted it.",
  army: "My cousin keeps the gate at Elephantine, Pharaoh, and nothing has come down from Kush all year but ebony and monkeys. I only mention it because the {people} are learning to fight when they should be at home.",
};
