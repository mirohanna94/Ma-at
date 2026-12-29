// Words about the high walls that the builders put round cities, the cities they put up again, and enemies who can't get in.
// {city}, {months}, {home} and the others are filled in by city-walls.js and by src/invasion/enemies.js.

export const CITY_WORK = {
  wrecked: {
    much: "Most of it is still in ruins, and people sleep under mats.",
    some: "Half of its streets have been put up again.",
    little: "It has nearly been put up again. A few houses are still open to the sky.",
  },
  byThemselves: "Its people are doing it by themselves, and they’ll need {time}.",
  rebuilding: "The builders’ guild is putting it up again. They’ll need {time}.",
  walling: "The builders’ guild is putting a high wall round it. They’ll need {time}.",
  waiting: "The builders’ guild has begun here, but nobody has been sent to go on with it.",
  stopped: "A high wall was begun here, and nobody is working on it.",
  broken: "What’s left of its high wall still stands on both sides of the gate.",
  wall: {
    pharaoh: "A high wall stands round it, and every brick has the name of {pharaoh} on it.",
    god: "A high wall stands round it, and every brick has the name of {god} on it.",
    builders: "A high wall stands round it, and there’s a builder’s name on every brick.",
  },
  toWall: "Have the builders put a high wall round it",
  toFinish: "Have the builders finish the high wall",
  toRebuild: "Have the builders put it up again",
  sub: "Costs {things}. They’ll need {time}",
  subFree: "It’s paid for already. They’ll need {time}",
  busy: "The builders’ guild is busy at {city}",
  busyRoad: "The builders’ guild is busy on {road}",
  time: { month: "{months} months", year: "a year", years: "about {years} years" },
  // On the guilds' stone.
  now: {
    wall: "They’re putting a high wall round {city}. It’ll take them {time}",
    rebuild: "They’re putting {city} up again. It’ll take them {time}",
  },
  stands: "{city} is waiting for them. They’ll go on once a crew of theirs is sent there",
  ask: "Tap a city on the map to have them put a high wall round it, or put it up again if an enemy has been there",
  asked: "A crew of theirs has to go, and other crews can help them",
};

export const CITY_WORK_NOTES = {
  wall: "The high wall round {city} is finished.",
  rebuilt: "The builders have put {city} up again.",
  healed: "The people of {city} have put the last of their houses up again.",
  held: "{Foe} tried to take {city}, and couldn’t get over the wall. {dead} of your people died.",
  gaveUp: "{Foe} gave up outside the wall of {city}, and went home.",
  broken: "{Foe} dug through the high wall of {city}.",
};

// The master, on the day that the work is ordered.
export const STAMP = {
  text: "I’ve been to look at {city}, Pharaoh, and I’ve walked the whole way round it with a cord. It’s going to take more bricks than there are people in Egypt. We press a stamp into each one while it’s still wet, so that nobody carries them off to build a cow shed. I need to have the stamp cut today, and somebody has to tell me whose name goes on it.",
  asks: [
    {
      t: "How will you build it?",
      text: "In mud, Pharaoh, like everything that has to last. We’ll make it as thick as a street, and we’ll put it down in lengths, with a gap between them, because the ground moves when the river comes up. A wall in one piece would crack from end to end in its first flood.",
    },
    {
      t: "Will it keep an enemy out?",
      text: "It’ll keep them outside for a while, my lord. They can’t climb it, and they’d have to dig for months. It won’t help you if somebody opens the gate for them. I can build a wall, but I can’t build the man who has the key.",
    },
  ],
  pharaoh: {
    t: "Mine. They ought to know who built it.",
    text: "Then I’ll have it cut in the good hard wood, Pharaoh, because it’s going to be pressed a great many times. In a thousand years somebody will pick up a piece of that wall and read you out loud.",
  },
  god: {
    t: "The name of {god}. It’s {god}’s city.",
    text: "The priests will be out there every morning now, counting. But I like it, Pharaoh. A man will think twice before he swings an axe at a name like that.",
  },
  builders: {
    t: "Let each of your people use their own name.",
    text: "... All of them, Pharaoh? There’s a girl of nine who carries straw. I’ll have to find somebody who can write that small. I won’t get any of them to go home at night now. I hope that you know that.",
  },
};

export const WALL_STANDS = {
  text: "It’s finished, Pharaoh. We hung the gate at {city} this morning, and I had them shut it, and it was so quiet inside that people came out of their houses to see what had happened. You can walk along the top. My youngest one ran the whole way round and wasn’t sick until the end. If anybody comes for that city now, they’ll have to sit down outside and think about it.",
  ask: {
    t: "What could still go wrong with it?",
    text: "People, my lord. Look after whoever leads that city, and whoever keeps the gate. The bricks will do as they’re told.",
  },
  beer: {
    t: "Beer for everybody who carried a brick.",
    text: "I’ll tell them, Pharaoh. I’d better tell the city as well, because it’s going to be a loud night.",
  },
  well: {
    t: "It’s good work.",
    text: "It is, my lord. I’ve been trying to find something wrong with it for three days.",
  },
};

// Once a city that was lost is free again.
export const OFFER = {
  text: "I’ve come about {city}, Pharaoh. I went to see it as soon as the road was open. There’s an old man there who is putting his house up again by himself, and he’s using the bricks that aren’t burnt, and he has enough of them for one wall. They’ll manage without us. But it’ll take them more than three years, and we could do it before the year is out.",
  asks: [
    {
      t: "What’s left of it?",
      text: "The streets, my lord. You can always find those, because everybody still walks where the houses aren’t. The temple has its back wall. I found a kitchen with the pot still on the fire, and no kitchen round it.",
    },
  ],
  yes: {
    t: "Go, and put it up again.",
    text: "We’ll leave tonight, Pharaoh. I’ll put the old man in charge of the bricks. He’s earned it, and he won’t let anybody waste one.",
  },
  no: {
    t: "They’ll have to do it by themselves for now.",
    text: "Then I’ll go and tell him, my lord. You can still send us later, if you change your mind.",
  },
};

export const REBUILT = {
  text: "I used to live beside the gate at {city}, my lord, and I do again. Your builders asked me where my door had been. I said that it was a hand’s width to the left of where the neighbours will tell you, and they built it there, and the neighbours are furious. My mother has gone round and touched all the walls. She says that they’re the wrong colour, and she’s been singing since the new moon.",
  ask: {
    t: "Is anything still missing?",
    text: "The people who died, my lord. You keep looking at a door and waiting for the wrong person to come out of it. But there are children playing in the street again, and they’ve already broken something.",
  },
  bread: {
    t: "I’ll send grain, so that every house has something to cook.",
    sub: "Costs 2 grain",
    text: "Then I know what it’ll smell like by tonight. Thank you, my lord. It hasn’t smelled like home yet. It’s only smelled of mud.",
  },
  go: {
    t: "Go home, and sleep behind your own door.",
    text: "I’ve been shutting it and opening it all week, my lord. My husband says that I’ll wear it out.",
  },
};

// The army has lost the battle, and the wall is still there.
export const WALL_HOLDS = {
  self: "We lost the field, Pharaoh, and we got you back in through the gate with a hand’s width to spare. They came straight at the wall behind us. They tried it with ladders, and the ladders were too short, and then they tried it with longer ones, and we pushed those over. Now they’ve sat down. We lost {dead}. But they’re out there, and {city} is still yours.",
  sent: "We lost the field at {city}, Pharaoh, and we lost {dead}. What we didn’t lose is the city. The men got back inside, and {foe} came at the wall until it was dark, and none of them got as far as the top. This morning they’re putting up tents. I think that they mean to wait until somebody in there gets hungry.",
  asks: [
    {
      t: "How long can the city hold out?",
      text: "It has the river at its front door, so nobody will go thirsty. I’d say a few months. They’ve begun to dig at the foot of the wall on the north side, and it’s as thick as a street, but it isn’t thicker than that.",
    },
    {
      t: "What do we do now?",
      text: "We send for more men, Pharaoh, while there’s time to. Whoever is in the barracks when the season turns can come up behind them. Without that wall I’d be telling you this on the way to a boat.",
    },
  ],
  go: {
    t: "Tell the people in the city that we’re coming back.",
    text: "I’ll have it shouted over the wall tonight, Pharaoh. {Foe} will hear it as well, and I don’t mind that at all.",
  },
};

export const STILL_OUTSIDE = {
  text: "They’ve been sitting outside {city} for a season now, Pharaoh, and nobody has got in. The people have stopped being afraid of them. The children know some of them by name, and throw things. But the hole at the foot of the wall is deep enough for a man to stand up in, and there isn’t much left in the jars. If we’re going to do something, then I’d like it to be today.",
  asks: {
    t: "Will the wall stand up to another day like the last one?",
    first:
      "I believe that it’ll stand one more, my lord. If we lose out there again, it’ll still be between us and them.",
    last: "No, Pharaoh. I put my arm into the hole last night, and I could feel the air from the other side. If we lose today, then they’ll be in the streets by the evening.",
    whole:
      "Nobody has ever got over it, Pharaoh. If we lose the field, we can still get back inside, and shut the gate, and they’ll have to begin again with a wall in front of them.",
  },
};

export const GAVE_UP = {
  text: "They’ve gone, Pharaoh. I went up on the wall at {city} this morning to be rude to them, as I do every day, and there was nobody there. There were only the places where the tents had been, and a great many date stones, and a hole that somebody had spent the whole season on. They’d run out of things to eat before we did.",
  ask: {
    t: "Will they be back?",
    text: "Not to that city, I think. They’ll tell people at home that it wasn’t worth having. You’d be surprised how often the thing that wasn’t worth having has a wall round it.",
  },
  go: {
    t: "Open the gate, and have that hole filled in.",
    text: "There’s a queue at the hole already, Pharaoh. Everybody wants to throw something into it.",
  },
};
