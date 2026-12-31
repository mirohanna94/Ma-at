// What is said when the pharaoh thinks that the vizier is hiding something in the season's plan. The button is always there, and so
// are the same choices, so nothing here gives away whether it's true. See src/events/crooked-vizier.js.
export const ACCUSE = "You’re hiding something";

export const CONFRONTED = {
  honest:
    "Hiding something? No, Pharaoh. Everything that I know is on those scrolls, and I wrote them myself last night so that nobody else’s hand would be in them. Ask me whatever you like, and please ask me here, before anybody in the corridor starts to talk.",
  crooked:
    "What would I be hiding, Pharaoh? You’ve had the scrolls in front of you all morning. I expect that somebody has been talking, because somebody always is. Ask me about any of it, and we can get on with the season.",
};
export const QUESTIONS = {
  mine: {
    t: "How many people are at the gold mine, and how much do they bring up?",
    honest:
      "It’s what the scroll says, Pharaoh. You can count the seals beside it, and the sum underneath is for all of them.",
    nobody: "Nobody’s there this season, Pharaoh. You can see it on the scroll of the desert.",
    gold: "There are {groups} groups there, Pharaoh. The scroll? The scroll gives what one of them brings, because ... it was late when I wrote it, and I must have left the other one out. I’m sure that the gold is somewhere.",
    timid:
      "There are {groups} groups there, Pharaoh, and the scroll only counts one. ... I thought that you’d see it the first time. I’ve been waiting for somebody to ask me ever since, and I’ve hardly eaten.",
  },
  soldiers: {
    t: "Why are so many people learning to fight?",
    honest:
      "I send people to train when the army needs them, Pharaoh, and no more than that. If you think that it’s too many, take their seals off the scroll, and they’ll be home by the end of the week.",
    army: "Because of Kush, Pharaoh. I told you about Kush. No, I haven’t seen the scouts myself. The commander saw them. I don’t remember which day it was, but the commander will tell you exactly the same as I have.",
    timid:
      "The commander came to my house and asked for them, Pharaoh, and there were four men with spears at my door the whole time that we talked. I wrote what I was told to write. I don’t think that anybody is coming from Kush.",
  },
};

export const CHOICES = {
  sorry: "I was wrong to doubt you. Go back to your work.",
  forgive: { t: "Whatever you’ve done, put it right, and I’ll forget it.", sub: "They keep their place" },
  dismiss: { t: "You’re dismissed. You may go home.", sub: "They stay in Egypt, and so do their friends" },
  trial: {
    t: "You’ll answer for this in front of the whole court.",
    sub: "Everybody hears what the scribes find, whatever it is",
  },
  execute: { t: "Take this one away to be put to death.", unlike: "gentle", sub: "Death, with no trial" },
};

export const SORRY = {
  honest:
    "Thank you, Pharaoh. I’d rather be asked than be wondered about. I’ll go on with the scrolls, if I may.",
  crooked:
    "There’s nothing to be sorry for, Pharaoh. You carry so much, and it’s natural to see things that aren’t there. Leave it all to me.",
};
export const FORGIVEN = {
  honest:
    "But I haven’t done anything, Pharaoh. I don’t know what I should put right. ... I’ll go through every sum again tonight, and if there’s a mistake in them you’ll have it in the morning. I’d hoped that you knew me better than this.",
  gold: "Then you’ll have {gold} by tonight, Pharaoh, carried in by the back gate, and the scroll will say what the mine really brings. I won’t thank you in front of people, because they’d ask what it was for. But I won’t forget it.",
  army: "Then I’ll send those people home tomorrow, Pharaoh, and I’ll tell the commander that it was my own idea. I’d ask you to have somebody walk home with me for the next few weeks.",
};

export const TRIAL = {
  open: "The whole court has come in, Pharaoh, and there are people standing in the doorways. I’ve had the baskets brought from the mine and the storehouse, and the scrolls for every season. Shall I read out what we’ve found?",
  read: "Read it out.",
  gold: "At the mine there were {groups} groups digging, and the overseer has a mark for each of them. On the vizier’s scroll there’s one. What the others dug came as far as the quay at Thebes, and from there it went to the vizier’s house. We’ve found {gold} under the floor of the room where the bread is baked. The vizier says that it was being kept safe for you.",
  army: "We’ve asked at the border, Pharaoh, and nobody has seen a soldier from Kush in years. Then we asked the commander’s scouts, and there aren’t any. There’s a letter to the vizier, with the commander’s seal, that says how many men are wanted and that nobody is to ask you first.",
  honest:
    "We’ve weighed it twice, Pharaoh. What came from the mine is what the scroll says, and so is the grain, and so are the people. There’s one mistake, of eleven sacks, in the second year, and it’s in your favour. The vizier wrote a note about it at the time.",
  guilty: "Then what’s to be done with the vizier, Pharaoh? They’re all waiting to hear it from you.",
  innocent: "Everybody is looking at you, Pharaoh.",
  sorry: {
    t: "The vizier has served me well, and I was wrong. Write that down too.",
    sub: "Everybody hears it",
  },
  sorryAnswer:
    "I’ve written it, Pharaoh, and I read it back to the court. The vizier bowed and went straight back to work. Some of the older people were crying, and I don’t think that they were sorry for the vizier.",
  mercy: { t: "Give back what was taken, and go back to your work.", sub: "They keep their place" },
  mercyAnswer:
    "It’s all back in the treasury, Pharaoh. The vizier walked out through the middle of them, and nobody spoke. I don’t think that there’ll be another mistake in those scrolls.",
  mercyArmy:
    "The letter has been read out twice, Pharaoh, and the commander left before the end of it. The vizier has asked for a guard at the door at night. I don’t think that there’ll be another mistake in those scrolls.",
};

// Months after somebody was put to death without a trial.
export const AFTER_DEATH = {
  gold: "They’ve pulled down {name}’s house, Pharaoh, to use the bricks. There was {gold} under the floor of the room where the bread was baked, in jars with the mine’s mark on them. So you were right. I thought that you’d want to know it, because people have been asking.",
  army: "We’ve been through {name}’s letters at last, Pharaoh. Half of them are from the commander, and one says that you weren’t to be told. So you were right about it. I thought that you’d want to know, because people have been asking.",
  honest:
    "I’ve been through all of {name}’s scrolls, Pharaoh, from the first season to the last. It took me this long because I kept hoping that I’d made a mistake. There’s nothing in them. Every sack and every ring of gold is where {name} said that it was.",
  tellThem: { t: "Have it read out in every city." },
  toldRight:
    "It’ll go with the next boats, Pharaoh. I’ll have them read out the weight of the gold too, because people like to know how much.",
  toldArmy:
    "It’ll go with the next boats, Pharaoh. The commander won’t like it, and I suppose that you’ve thought of that.",
  toldWrong:
    "You want them to hear that {name} did nothing, Pharaoh? ... I’ll write it tonight. There’s a widow in the street behind the temple who’ll want to hear it before anybody else does.",
  quiet: "Then nobody needs to hear about it.",
  quietAnswer: "No, Pharaoh. I’ll put it with the other things that nobody needs to hear about.",
};

export const NOTES = {
  forgiven: "Your vizier has put something right, and you’ve agreed not to speak about it.",
  returned: "{gold} has come back from the vizier’s house.",
  tried: "Your vizier was tried in front of the whole court.",
};
