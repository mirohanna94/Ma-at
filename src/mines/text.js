// Everything that is said and written about mines that are found and run dry, and about what becomes of their roads.

// Where each place is, as somebody would say it after "a mine" or "gold".
export const WHERE = {
  first: "up the dry valley, behind the red rocks",
  copper: "in the green hills on the way to the Red Sea",
  west: "in the hills behind Hardai",
  near: "high in the hills over the Red Sea",
  thebes: "in the desert east of Thebes",
  south: "in the hills behind Elephantine",
  hills: "in the high hills south-east of Elephantine",
  kush: "in the desert past the rapids",
  far: "far out in the south, on the way to Kush",
};
export const METAL = { gold: "gold", copper: "copper" };

export const NOTES = {
  thin: "There’s less {metal} in the rock at the mine than there was.",
  dry: "The {metal} mine {where} has run dry.",
  gone: "People went out into the desert to look for {metal}.",
  found: "{Metal} was found {where}.",
  nothing: "The people who went looking for {metal} came back with nothing.",
  moved: "The miners took down their tents and went to the new mine {where}.",
  torn: "{Road} is gone. The wells are filled in, and the stones were carried away.",
  tornBegun: "People have been sent to tear up {road}.",
  byMine: "{Foe} came in from the desert along {road}, and drank from your wells on the way.",
};

export const FOREMAN = "Foreman at the {metal} mine";
export const LOOKER = "A miner who went out looking";

// Which of the three is used depends on what he thinks, and he can be wrong.
export const GUESS = [
  "A year, Pharaoh, or two if the rock’s kind to us. I wouldn’t plan anything for my grandchildren around it.",
  "Some years, I’d say, Pharaoh, if one crew digs and nobody’s in a hurry. Send twice as many people and you’ll have it out in half the time.",
  "Longer than I’ll be here to dig it, Pharaoh. But I said that about the last one as well, and I’m only looking at the outside of a hill.",
];

export const LOOK = {
  open: "You want another {metal} mine, Pharaoh? I’d be glad of one. I don’t like living off a single hill. Where should we begin?",
  no: "Let’s wait a little longer.",
  noAnswer:
    "As you like, Pharaoh. The hills will be there tomorrow. I can’t say the same for what’s inside this one.",
  near: "Look in the hills near here.",
  nearSub: "Costs 2 grain. A road could be carried on to it",
  far: "Go a long way out, where nobody has looked.",
  farSub: "Costs 4 grain. There may be much more of it, or nothing",
  nearAnswer:
    "I’ll send four people who know rock when they see it, Pharaoh, and a boy to look after the donkeys. You’ll hear from us before the next season’s out.",
  farAnswer:
    "Then I’ll choose people who don’t have small children, Pharaoh. If they’re not back in two seasons, I’ll go and look for them myself.",
};

export const THIN = {
  open: "I wanted you to hear this from me, Pharaoh, before the man who weighs the {metal} tells you that we’re stealing it. We aren’t. The seam used to be as wide as my hand, and now it’s as wide as my finger. We break as much rock as we ever did, and there’s less in the bottom of the bowl.",
  long: "How long has it got?",
  any: {
    t: "Is there more of it nearby?",
    text: "There could be, Pharaoh. A hill doesn’t keep it all in one place. My father used to say that you should look for the next mine while you’re still eating from this one, and then he never did it, and we were hungry for two years.",
  },
  on: "Dig on, and tell me if it changes.",
  onAnswer: "We will, Pharaoh. When it stops, I’ll come myself.",
};

export const DRY = {
  open: "It’s finished, Pharaoh. We followed the seam until it was as thin as a hair, and then it went into the rock and didn’t come out again. We dug for another nine days, because nobody wanted to be the one who said it. The {metal} mine’s a hole in a hill now. I’ve sent everybody home, and I came here with the tools.",
  why: {
    t: "Did you see it coming?",
    text: "I knew that it would end, Pharaoh. I didn’t know that it would be this season. If you’d asked me last year, I’d have told you something different, and I’d have meant it.",
  },
  road: {
    t: "What about the road?",
    text: "It’s still a good road, Pharaoh, and it’s got water on it. It just doesn’t go anywhere now. If we find something in the hills near it, you’d only have to lay the last piece. If we don’t, then I can’t tell you who’ll be using it.",
  },
  known: "Go to the other place we know of, {where}.",
  knownAnswer:
    "I’ve wanted to get at that hill for a long time, Pharaoh. We’ll go as soon as the water skins are full.",
  leave: "Let everybody rest. We’ll do without it.",
  leaveAnswer:
    "Then I’m going to sleep in a house, Pharaoh. If you want to look again one day, you’ll find me in it.",
};

export const IDLE = {
  open: "Nobody’s brought us any {metal} for a long time, Pharaoh, and what’s in the treasury only goes one way. The old foreman’s still alive. He says there’s more of it out there, but he says it like somebody who’s tired of his wife’s cooking. Shall we send people to look?",
  no: "Not yet.",
  noAnswer: "As you like, Pharaoh. I’ll go on counting what we have. It doesn’t take me long any more.",
};

export const FOUND = {
  open: {
    near: "Smell this, Pharaoh. Well, it doesn’t smell of anything, but look at the edge of it, there, where it’s broken. That’s {metal}. It came out of a hill {where}. We’d walked past it twice, and then the donkey sat down, and I sat down as well, and it was behind my head.",
    far: "I’ve been gone so long that my wife had given my bed to her mother, Pharaoh. But look at this. It’s {metal}, and there’s a whole hillside of it {where}. One of us didn’t come home. We put the first piece that we broke off into his hands, and we covered him with stones.",
  },
  deeper:
    "You’ll laugh, Pharaoh. We walked for a month, and then we went back to the old hole {where}, to sleep out of the wind, and somebody put his foot through the floor. There’s another seam underneath. They must have stopped digging about an arm’s length too soon.",
  much: "How much is there?",
  road: "Would we need a new road?",
  roadOn:
    "Only a piece of one, Pharaoh. Your road ends close enough that we saw the roof of the last well from the top of the hill. The builders could carry it on from there, and it’d take them far less time than the first part did.",
  roadNew:
    "You’d need all of it, Pharaoh. It’s nowhere near any road that you’ve laid. And I’d think about it first, because I can tell you what the outside of that hill looks like, but I can’t tell you what’s inside.",
  move: "Take everybody there, and dig.",
  moveSub: "Leaves the mine you have now",
  moveAnswer: "They’ll be glad, Pharaoh. A new place has no graves in it yet.",
  moveRoad: "Take everybody there, and carry the road on to it.",
  moveRoadAnswer:
    "I’ll tell the builders to look for our smoke, Pharaoh. If the hill’s empty in a year, I hope that they’ll still talk to me.",
  wait: "Keep the place secret, and dig where we are until it’s finished.",
  waitAnswer:
    "I’ve piled some stones there, Pharaoh, in a way that looks like nothing. I’ll know them when I see them.",
};

export const NOTHING = {
  open: "We found some very pretty stones, Pharaoh. I’ve brought you one. It isn’t worth anything. We looked behind every hill that we could reach before the water was half gone, and then we came home, because that’s how you come home.",
  again: "Go out again, somewhere else.",
  againSub: "Costs 3 grain",
  againAnswer: "I thought that you’d say that, Pharaoh. I haven’t taken my sandals off.",
  no: "That’s enough. Go home.",
  noAnswer: "You can keep the stone, Pharaoh.",
};

// The runner who comes when an enemy uses a mine road. See src/invasion/warning.js.
export const RUNNER = {
  who: "Water carrier from the second well",
  open: "They’re on your road, Pharaoh. I look after the second well on the way to the mine, and I thought that they were our people coming in early, so I put the bowls out. There were too many of them. {Foe}, with spears, walking in a line down the middle of it as if it had been laid for them. I ran by the side, where it’s dark. They’ll be at {city} before the season’s over.",
  ask: {
    t: "Why would they come that way?",
    text: "There’s water on it, Pharaoh. They could never have crossed that desert before, not so many of them. You made it so that people could walk there without dying, and they’re people.",
  },
};

export const AFTER_ENEMY = {
  open: "I’ve walked the road to the mine, Pharaoh, to see how they did it. It wasn’t clever. They went from one of our wells to the next, slept under our roofs, and came out at the river with their feet dry. As long as that road’s there, anybody can do it again. I’d tear it up and fill in the wells.",
  mine: {
    t: "What would happen to the miners?",
    working:
      "They’d be back on the old track, Pharaoh, with the water on their backs. More of them would die. I won’t tell you anything else, because I know that you’d find out.",
    dry: "What miners, Pharaoh? The place is empty. We’re keeping the wells clean for whoever wants to rob us.",
  },
  tear: "Tear it up, and fill in the wells.",
  tearSub: "Gives {stone} stone. Gone by the end of the season",
  tearAnswer:
    "I’ll send the men who lost friends, Pharaoh. They’ll do it properly. By the time they’ve finished, it’ll look as if nobody had ever been there.",
  guard: "Keep it, and put soldiers at the wells.",
  guardSub: "Costs 1 grain every season",
  guardAnswer:
    "It’s the dullest post in Egypt, Pharaoh, so I’ll send the ones who talk too much. They won’t stop an army. But most armies would sooner go where nobody’s looking.",
  leave: "Leave it as it is. They won’t try it twice.",
  leaveAnswer: "I hope you’re right, Pharaoh. I’d have tried it twice.",
};

export const TO_NOWHERE = {
  who: "Soldier from the desert patrol",
  open: "You’ve got a road out there that goes to an empty hole, Pharaoh. We followed it to see. The wells are still good, and somebody’s been sleeping beside them who doesn’t want to be found, because they’d swept their footprints away. You don’t do that if you’re herding goats. I thought that you should know.",
  ask: {
    t: "What would you do with it?",
    text: "I’d fill in the wells, Pharaoh, and nobody could walk there any more, them or us. But a miner told me that where there’s been one seam there’s often another, and then you’d wish that you had your road back.",
  },
  tearAnswer:
    "We’ll do it on the way home, Pharaoh. It’s a pity. It’s the only good water between here and the sea.",
  leave: "Leave it. There may be something else out there.",
  leaveAnswer: "Then we’ll look in on it now and then, Pharaoh, and make a lot of noise when we’re coming.",
};

export const TEAR = {
  open: "You want {road} torn up, Pharaoh? I can do it. We’d fill in the wells, carry off the stones that are worth carrying, and let the wind do the rest. No enemy would come that way again, and neither would anybody else. I’m only asking so that nobody can say later that I didn’t.",
  branch: {
    t: "Doesn’t another road go on from it?",
    text: "It does, Pharaoh, and that one would start in the middle of the desert. It’d be no use to anybody.",
  },
  yes: "Yes. Tear it up.",
  yesAnswer:
    "It takes a year and a half to lay one, Pharaoh, and about a month to lose it. We’ll start in the morning.",
  no: "No. Leave it where it is.",
  noAnswer: "I’m glad, Pharaoh. I dug one of those wells.",
};

export const WELLS_GONE = {
  who: "Water carrier from the {metal} mine",
  open: "I’m the one who told you that I’d stopped counting, Pharaoh, when your road was new. Or it was somebody like me. We’re on the old track again, and I’ve started again. It was nineteen this time. They understand why you did it. They saw the soldiers as well. They only asked me to tell you the number.",
  skins: "Send more donkeys, with water for all of them.",
  skinsSub: "Costs 3 grain",
  skinsAnswer: "That’ll help, Pharaoh. A donkey drinks half of what it carries, but the other half’s ours.",
  sorry: "I’d do it again. The cities have children in them.",
  sorryAnswer: "So does the mine, Pharaoh. But I’ll tell them what you said.",
};

// In the small window over the mine on the map, and on the guilds' stone.
export const WINDOW = {
  name: "An empty mine",
  dry: "It has run dry. There’s nothing left to dig.",
  thin: "The seam is getting thin.",
  looking: "People are out looking for another place.",
  others: "There’s more {metal} {where}, and nobody is digging there.",
  look: "Look for another mine",
  move: "Move everybody there",
  tear: "Tear it up",
  tearing: "{Road} is being torn up",
};
