// What the leader of the miners' guild says before a road is laid to a mine, and everything that is said once somebody has found
// out that he lied about it. Whether he's telling the truth is never written on the screen. The signs of it are in the answers.
// Lines under "honest" and "lie" are said to the same question.

export const TIME = [
  "less than a year",
  "about a year",
  "about two years",
  "about three years",
  "about four years",
  "about five years",
  "about six years",
  "seven years or more",
];

// What the master builder answers, before anything is laid. {time} is one of the above.
export const HOW_LONG = {
  t: "How long will that mine last?",
  noGuild:
    "I lay roads, Pharaoh. I can tell you to the day when the road will be finished, but what’s inside the hill is anybody’s guess, and the foreman’s is no better than mine. A miners’ guild could read it from the stone. Without one, you find out when the baskets come up empty.",
  good: "I asked the master of the miners, Pharaoh. He’s had his thumb in the stone, and he says that there’s {time} in it, and that we’re to make it a road that lasts.",
  coming:
    "I asked the master of the miners, Pharaoh, and he didn’t answer me. He asked when I was going to see you, and then he went to look for his good sandals. I think that he means to tell you himself.",
  said: "The master of the miners has already told you what he thinks of it, Pharaoh. I only carry the baskets.",
};

export const WARNS = {
  open: "I met your master builder on the steps, Pharaoh, and he told me where he was going with all those baskets, so I came up behind him. Nobody would like that road more than my people would. But we’ve followed the seam in that mine as far as it goes, and I’d give it {time}. The builders need {road} to get there. You may be laying stones to a hole.",
  how: {
    t: "How can you know what’s inside a hill?",
    honest:
      "You look at the stone on both sides of the gold, Pharaoh. When it goes from white to grey and begins to crumble, the hill’s nearly finished with you. Ours has gone grey on one side. I put my thumb into it last week, and you shouldn’t be able to do that.",
    lie: "It’s something in the stone, Pharaoh. It’s hard to explain to anybody who hasn’t grown up with it. I’d have brought you a piece, but one piece looks much like another, and you’d still only have my word for it.",
  },
  foreman: {
    t: "What does the foreman out there say?",
    // By what the foreman guesses, who can be wrong whether or not anybody is lying.
    guess: [
      "The same as I do, Pharaoh, only he swears more when he says it.",
      "He thinks that it has some years in it yet, Pharaoh. He goes by how wide the seam is, and I go by what’s beside it. We’ve argued about that since we were boys.",
      "He says that it’ll outlive him, Pharaoh. He’s said that about hills that didn’t outlive his donkey.",
    ],
  },
  gain: {
    t: "What is it to you whether I lay a road?",
    honest:
      "It’s my people who’d be walking on it, Pharaoh, so you’d think that I’d keep quiet. But if you spend your stone on a dying hill, there won’t be any left when we find a good one, and I’ll be the one who has to come and ask you for it.",
    lie: "Nothing at all, Pharaoh. I only don’t like to see good stone wasted. If it were mine to decide, I’d close the place, bring everybody home and not spend another loaf on it. You needn’t send anybody to check. It’s a long walk, and there’s nothing to see.",
  },
  dig: "Then there’ll be no road. Dig out what’s left.",
  digAnswer: {
    honest:
      "We’ll get the last of it out for you, Pharaoh, and I’ll tell the builders myself. They’d already packed.",
    lie: "As you like, Pharaoh. I’d have brought them home, but it’s your bread that they’re eating. We’ll dig for as long as the hill lets us.",
  },
  close: "Then close the mine, and bring everybody home.",
  closeSub: "Nobody digs there until you send them back",
  closeAnswer: {
    honest:
      "That’s hard to hear, Pharaoh, because there’s a little left and I know where it is. But they’ve earned a season in their own beds, and it’ll wait for us. Rock’s good at that.",
    lie: "That’s wise, Pharaoh. I’ll see to it myself. I’ll send your foreman home first, because he’s tired, and my own people can bring the tools out afterwards.",
  },
  look: "I want somebody who isn’t one of yours to look at the rock first.",
  lookSub: "Costs 1 gold. The road waits for his answer",
  lookAnswer: {
    honest:
      "I’d do the same, Pharaoh. Tell him to bring his own lamp, and to put his thumb into the grey part.",
    lie: "Of course, Pharaoh. Only tell me who it is, and I’ll see that he’s well looked after on the way.",
  },
  lay: "Lay the road all the same.",
  layAnswer: {
    honest:
      "Then I hope that I’m wrong, Pharaoh, and if I am, I’ll say so in front of everybody. My people will be glad of it while it lasts.",
    lie: "It’s your stone, Pharaoh. I’ve said what I came to say.",
  },
};

// The one who was sent to look at the rock. He can be mistaken, or be shown only what they want him to see.
export const LOOKED = {
  who: "Old miner from the copper hills",
  open: {
    agrees:
      "He’s right, Pharaoh. I went in on my knees with a lamp in my hand, and I put my thumb into the grey part, as he’d said, and it went in. I’d have given it a little less time than he did. Nobody likes to be the one who says it.",
    fooled:
      "I’d say that he’s right, Pharaoh. His people showed me the end of the seam, and it’s as thin as he told you. They were very kind to me. There was a side passage as well, but the roof in it isn’t safe, and they wouldn’t hear of my going in.",
    differs:
      "I don’t know what he saw, Pharaoh, but I’ll tell you what I did. The seam’s as wide as my hand and as white as a tooth. It goes on behind a wall of loose stones that somebody has piled up, and not long ago, because there wasn’t any dust on them. That hill has years in it.",
    hopeful:
      "I think that he’s being too careful, Pharaoh. There was plenty of sparkle where I looked, and I’d go on digging. But I only had the one lamp, and I’ve always been a hopeful man. My wife says so too, and she doesn’t mean it kindly.",
  },
  lay: "Then lay the road.",
  layAnswer:
    "I’ll tell the builders on my way out, Pharaoh. They’ve been sitting on their baskets since I left.",
  dig: "No road. Let them dig as they are.",
  digAnswer: "That’s what I’d do, Pharaoh. A mine that doesn’t cost you anything can’t disappoint you much.",
  close: "Then close the mine, and bring everybody home.",
  closeAnswer:
    "I’ll go back and tell them, Pharaoh. They gave me a good supper, so I’d sooner that it came from me.",
  call: "Bring me the master of the miners.",
};

// When the pharaoh asks him about it, and there's no proof.
export const ASKED = {
  denies:
    "Loose stones, Pharaoh? Part of the roof came down in the winter, and we cleared it away, and I suppose that we piled it against the wrong wall. If there’s a good seam behind it, then nobody’s happier than I am. I’ll have it opened tomorrow, and you can have your road.",
  confesses:
    "I had them piled up, Pharaoh. I thought that if you closed the mine, my people could go on with it quietly for a year or two, and that nobody would be poorer, because nobody would know. I haven’t slept. I kept thinking about how clean those stones were.",
  honest:
    "I’ve told you what I saw, Pharaoh, and I’d tell you again. If you’d sooner believe somebody who was in there for an afternoon, then lay your road. I only ask you to remember who said what.",
  stay: "Go back to your work.",
  stayAnswer: {
    honest: "Thank you, Pharaoh. I’ll be in the hill, if anybody wants to look at it with me.",
    lie: "Thank you, Pharaoh. You’ll have no more trouble with that mine.",
  },
  away: "I want somebody else to lead the miners.",
  awayAnswer: {
    honest:
      "Then I’ll hand over my lamp, Pharaoh. I’ve carried it for thirty years, and I never came to tell you anything that I didn’t think you’d need to know. I don’t suppose that the next one will come at all.",
    lie: "Then I’ll go, Pharaoh. I’d thought that it would be worse than this.",
  },
};

// The foreman, once a mine has lasted much longer than it was given.
export const OUTLIVED = {
  open: "I’ve got a strange sort of complaint, Pharaoh. The guild’s master said that we’d be finished here long ago, and I’ve been sitting on my bag waiting for it. We aren’t finished. The seam’s as wide as it was when he looked at it, and it isn’t grey anywhere. He’s better at this than I am, so I don’t know how he’d make a mistake like that.",
  call: "Send him to me.",
  on: "Then unpack your bag, and dig on.",
  onAnswer: "Gladly, Pharaoh. There’s a hammer at the bottom of it that I’ve been missing.",
};

// When the mine ends as he said that it would.
export const WAS_RIGHT = {
  road: "It’s finished, Pharaoh. I won’t say anything about the road. It’s a very good one. I walked home on it, and I didn’t meet anybody.",
  noRoad:
    "It’s finished, Pharaoh, and not far from when I said that it would be. I’ve sent everybody home. If you’d laid that road, the builders would hardly have been back from it by now, and the stone that’s in your yard would be lying in the sand.",
  props:
    "It’s finished, Pharaoh. I told you that it would end sooner than this, and it would have. It was the woodcutters’ timber that kept it open. We brought the last of the props out with us, because it’s good wood, and we didn’t like to leave it down there.",
  why: {
    t: "How long have you known?",
    text: "Since that day on the steps, Pharaoh. I hoped that I was wrong, right up to the last basket. I always do.",
  },
};

// ---- Somebody goes on digging where nobody should be ----

export const SPY_HEARD = {
  found:
    "You’ll remember that the miners’ master told you that one of your gold mines was finished, Pharaoh, the one {where}. It isn’t. One of my people buys lamp oil for a living, and he noticed that the miners were buying three times what they used to, so he went out after one of their donkeys. There are about twenty of them there. They carry it out over the back of the hills, where nobody lives.",
  hint: "I’ve been told that somebody saw smoke at the old gold mine, Pharaoh, the one {where}. It may be herders. I expect that it’s herders. I only thought that I should mention it, in case you’d heard it from somebody else and were wondering why I hadn’t.",
};

export const OIL = {
  who: "Woman who sells lamp oil",
  open: "I haven’t come to complain, Pharaoh. I’m selling more than I ever did, and that’s what bothers me. The miners buy three times as much oil from me since their mine was closed. What do they want it for, if nobody’s digging? And their master’s having a second floor put on his house. I asked him how he’d paid for it, and he gave me a very good price for a jar and walked me to the door.",
  leave: "People may build what they like.",
  leaveAnswer: "Then I’ll say no more about it, Pharaoh. I’ll go and fill his jars.",
};

export const LOOK_THERE = {
  open: "You want somebody to go and look at the old mine {where}, Pharaoh? It’s a long way to walk to see a hole, so I expect that you have a reason. The Medjay could be there in a few days, and they don’t mind who sees them coming. Or the spymaster could send one person, who’d be slower, and whom nobody would notice.",
  medjay: "Send the Medjay.",
  medjaySub: "Costs 1 grain",
  spy: "Let the spymaster send somebody.",
  spySub: "Costs 1 gold",
  sent: "They’ll leave tonight, Pharaoh, while it’s cool.",
  no: "It can wait.",
  noAnswer: "The hole will still be there, Pharaoh. That’s the good thing about them.",
};
export const PATROL = "Medjay from the desert patrol";

export const REPORT = {
  medjay: {
    caught:
      "There were people in it, Pharaoh. We came over the hill at noon, and a boy whistled, and about twenty of them ran out with gold dust up to their elbows. They’re from the miners’ guild. One of them told us that the master sends the donkeys, and then he asked us not to say who’d told us.",
    warned:
      "Nobody was there, Pharaoh, but the ashes were warm, and there was a loaf in one of the huts that was still soft. Somebody had swept the ground all the way to the back of the hill. You don’t do that for goats. They must have seen us coming.",
    empty:
      "There’s nobody there, Pharaoh. The sand has blown into the huts, and a fox is living in one of them. We stayed for two nights to be certain, and the fox didn’t like it at all.",
    emptied:
      "There’s nobody there now, Pharaoh, but somebody has been. We took the old foreman with us, and he says that the passage goes twice as far into the hill as it did when he left it. He sat down when he saw it. Only the guild’s people would know how to do that.",
  },
  spy: {
    caught:
      "He’s back, Pharaoh. He lay behind a rock for two nights, and counted about twenty of them. They light one small fire, they dig until the afternoon, and then the donkeys go out by the back of the hill to the house of the miners’ master. He says that they sing while they work, but very quietly.",
    empty:
      "He’s back, Pharaoh. He saw a herder and some goats, and he says that the herder waved to him. There’s nothing there that anybody would want.",
    emptied:
      "He’s back, Pharaoh. There’s nobody there, but he went in with a lamp, and he was a long time coming out again. He says that somebody has taken everything that there was. The master of the miners has a new roof, and he’s the only one who has.",
  },
  bring: "Bring me the master of the miners.",
  wait: "Say nothing yet. Let them dig, and count what they carry out.",
  waitSub: "There’ll be more to take back, unless he hears of it",
  waitAnswer:
    "Then somebody will sit on that hill with a bag of dates and a good memory, Pharaoh. But people talk, and he may hear of it before we’re ready.",
  again: "Let the spymaster send somebody whom they won’t see.",
  leave: "Leave it.",
  leaveAnswer: "As you like, Pharaoh.",
  thanks: "Then that’s settled.",
};

export const COUNTED = {
  who: "Medjay who sat on the hill",
  ready:
    "I’ve counted every basket, Pharaoh, and I’ve eaten all the dates. It goes to a house behind the master’s own, and it’s under the floor. None of it has been spent since I began. We can have him here before he’s finished his supper.",
  fled: "He’s gone, Pharaoh. Somebody told him, and he went in the night with four donkeys and as much as they could carry. We found the rest under a floor. His wife was sitting on it. She asked us whether we knew where he was, and I think that she really didn’t know.",
  fledAnswer: "Bring back what he left, and open the mine again.",
};

export const CAUGHT = {
  open: {
    any: "I could tell you that it was somebody else, Pharaoh, but you’ve got my donkeys. There was more left in that hill than I’d said. I’d been telling myself that I’d come and explain it to you, once I knew how much there was.",
    timid:
      "They only did what I told them to, Pharaoh. I said that the mine was finished, and you believed me, and after that I couldn’t find a way to tell you that it wasn’t. Every month there was more of it under my floor, and every month it was harder.",
    brave:
      "Yes, I lied to you, Pharaoh. My people have been dying in those hills since before your grandfather was born, and none of us ever owned as much gold as you could put on a fingernail. I thought that one mine, for a few years, was a fair price for that.",
    harsh:
      "You’d have sent four hundred people out there and buried half of them, Pharaoh. I sent twenty, and I brought back twenty. I stole from you, and I’d do it better than you did if you gave it back to me.",
  },
  why: {
    t: "Why did you do it?",
    // Whether his guild has had what it needs.
    hungry:
      "Our supplies didn’t come, Pharaoh. I came here and told you so, and I went home and told my people that you’d heard me. Then I looked at that seam, and I thought that it could feed them, and that’s how it began. I don’t say that it’s how it went on.",
    fed: "There isn’t a reason that you’d like, Pharaoh. I’ve weighed other people’s gold for thirty years, and one evening I wondered what it would be like to weigh my own.",
  },
  who: {
    t: "Did your people know?",
    text: "The ones who dug did, Pharaoh. I gave them bread for it, and a little gold for their daughters. The others think that I’m an honest man. I’d be glad if somebody else told them.",
  },
  where: {
    t: "Where’s the gold now?",
    text: "Most of it’s under my floor, Pharaoh. Some of it’s a roof, and some of it was my niece’s wedding. You can have the roof.",
  },
  forgive: "Give back what you took, and go back to your work.",
  brings: "Brings back about {gold} gold",
  forgiveAnswer:
    "I’d said goodbye to everybody, Pharaoh. I’ll go home and frighten them. You’ll have the gold tomorrow, and if I ever tell you again that a hill’s empty, bring your own lamp.",
  dismiss: "Give it back. Somebody else will lead the miners.",
  dismissAnswer:
    "There’s a man called {next} who knows that hill better than I do, Pharaoh. He asked me once why we’d stopped, and I told him not to ask. You’d do well with him.",
  kill: "Take him away to be put to death.",
  killSub: "Death. Brings back about {gold} gold",
  killAnswer:
    "I’ve been under a hill for most of my life, Pharaoh. Tell them to put me somewhere with a view.",
  half: "Go on digging. Half of it comes to me, and nobody hears of it.",
  halfSub: "Some gold every season, for as long as nobody finds out",
  halfAnswer:
    "I came up those steps thinking that I’d be dead by the evening, Pharaoh. Half, then. I’ll send it with the lamp oil. I don’t think that I’ve ever been so frightened of anybody in my life.",
};

// Somebody who was sent home comes back for something, and sees who is digging there for the pharaoh.
export const HALF_SEEN = {
  who: "Miner who was sent home",
  open: "You told us that the mine was finished, Pharaoh, and I believed it, because it was you. Last week I went back for my father’s hammer. There were people in the hill, and a boy with a whistle, and I know who pays them. What I can’t understand is that they weren’t afraid when I said that I’d tell you. One of them laughed.",
  truth: "They were digging for me. That was wrong, and it’s over. Tell the others that they can go back.",
  truthAnswer:
    "I walked for four days thinking about what I’d do if you lied to me, Pharaoh. I hadn’t thought about this at all. I’ll tell them. Some of them will be angry, but they’ll be angry at work.",
  pay: "Take this for your hammer, and forget the way there.",
  paySub: "Costs 1 gold",
  payAnswer: "It was a good hammer, Pharaoh, but it wasn’t as good as that. I understand you.",
  lie: "You saw herders.",
  lieAnswer: "Then I saw herders, Pharaoh. I’ll tell everybody at home what kind of herders they were.",
};

export const REOPENED = {
  open: "We went back as you’d ordered, Pharaoh, and we couldn’t get in, because there were people coming out. They were from our own guild. Their fire was lit and their bread was baking. Nobody knew what to say, so we all sat down and ate it, and then I came to you.",
};

// The guild fell apart before anybody could ask him.
export const NO_GUILD_LEFT = {
  open: "There isn’t a miners’ guild any more, Pharaoh, and its old master left the city when it closed. Nobody knows which way he went. The mine’s still there, though, and there’s nobody to stop us from using it.",
  ok: "Then let my people dig there.",
};

export const MINER_NOTES = {
  closed: "The mine {where} was closed, and everybody came home.",
  opened: "People went back to dig at the mine {where}.",
  caught:
    "The master of the miners had said that a gold mine was finished, and gone on digging it for himself.",
  fled: "The master of the miners has fled with some of your gold.",
};

// In the small window over a mine.
export const MINER_WINDOW = {
  shut: "You closed it, because the miners said that there was hardly anything left.",
  back: "Send people back to it",
  look: "Have somebody look at the old mine",
  sent: "Somebody has gone to look at the old mine.",
};
