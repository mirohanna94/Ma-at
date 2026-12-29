// Words for the border: the guards on it, the people who cross it, and the soldiers who are sent over it.
export const BORDER_NOTES = {
  found: "The guards on the border stopped a line of donkeys at night. There were {gold} gold in the flour.",
  fight:
    "There was a fight on the border before dawn. {dead} of your people died, and the others held the hill.",
  nothing: [
    "Nobody crossed the border all season. The guards have taught each other every game they know.",
    "The guards on the border saw a fox, two herders and a great many stars.",
    "It was quiet on the border. Somebody has planted onions behind the guard post.",
  ],
  back: "Somebody had come as far as the border to see whether it was empty. They saw the fires, and went home.",
  attacked:
    "Raiders came over the border where there used to be guards. {dead} people died, and {grain} grain is gone.",
  raid: "The spearmen of {city} have gone over the border. They’ll be back next season.",
  raidWon: "The spearmen are home from their raid on {people}, with {gold} and cattle worth {grain}.",
  raidLost:
    "The spearmen are home from their raid on {people}. They brought nothing back, and many of them are dead.",
};

export const CAUGHT = {
  role: "A smuggler",
  open: "We’ve got one, Pharaoh. Nine donkeys, no bells on them, and rags tied round their feet. He said that it was flour. So I put my arm in it up to the elbow, and there was gold at the bottom, from your own mine by the look of it. His name’s {smuggler}. He was very polite about it. He’s asked me twice how my mother is.",
  asks: [
    {
      t: "Where was he taking it?",
      text: "Over to the oases, Pharaoh, and from there I expect that it goes to anybody. He says that he only does the part in the middle, and never asks about the ends.",
    },
    {
      t: "How did he get it from my mine?",
      text: "In people’s mouths, mostly, Pharaoh, a grain at a time. I’m not joking. {smuggler} says that there’s a man out there who hasn’t spoken for a year.",
    },
  ],
  hire: "Keep the gold, and let him go, if he’ll tell us what he hears.",
  hireAnswer:
    "I hear a good deal, Pharaoh, walking about at night as I do. You’ll have the truth from me nearly every time. I’d say every time, but we’ve only just met, and I don’t want to begin with a lie.",
  punish: "Keep the gold, and send him to dig some more of it.",
  punishAnswer:
    "Yes, Pharaoh. He said that he’d been afraid of that. He asked whether the donkeys would be looked after.",
  free: "Let him go, and his flour with him.",
  freeAnswer:
    "All of it, Pharaoh? The heavy end as well? I’ve been doing this for twenty years, and I’ve never been let off by anybody who’d looked in the sack.",
};

export const INFORMER = {
  role: "Somebody who walks about at night",
  known:
    "You’ll remember me, Pharaoh. Nine donkeys. I said that I’d tell you what I heard, and I’ve heard that your guards have gone home. I’m not the only one who has. There are men on the other side who’ve started counting how long it takes to walk to the first farm. I’ve no reason to say so, except that I walk there too, and they’re not people whom I’d like to meet.",
  stranger:
    "You don’t know me, Pharaoh, and you’d be right not to like me, but I go back and forth across that border at night, and I’d rather not say what I carry. Your guards have gone. Everybody over there knows it. There are men who’ve begun to walk to the first farm and back, to see how long it takes. I thought that you might want to put somebody there before they’re sure.",
  asks: [
    {
      t: "How many of them are there?",
      true: "I counted eleven fires, Pharaoh, and there’ll be six or seven to a fire. I counted them lying on my face, so I may have missed one.",
      false:
        "Oh, a lot of them, Pharaoh. Hundreds. I couldn’t count them all, because it was dark, and it was a long way off, and they kept moving about.",
    },
    {
      t: "What do you want for this?",
      true: "Nothing, Pharaoh. If they come, then there’ll be soldiers behind every bush for a year, and I’ll be out of work.",
      false:
        "Whatever you think it’s worth, Pharaoh. I wouldn’t want to name a figure. I’ve got a mother, and she isn’t well.",
    },
  ],
  believe: "I’ll put guards there again.",
  believeSub: "Send a crew to the border this season",
  believeAnswer:
    "Then I’ll have to find another way round, Pharaoh. I seem to have done myself some harm. Good night to you.",
  pay: "Go back and look again, and this time tell me what you see.",
  payTrue:
    "I went back, Pharaoh, and I wish that I hadn’t. They’ve got ladders, for the grain stores, and they’ve given out who gets which farm. It’ll be soon. I left my sandals there.",
  payFalse:
    "I went back, Pharaoh, and it was a wedding. There were a lot of fires because there were a lot of cousins. I ate very well. I’d give you your gold back, but I left it with the bride.",
  doubt: "You want the guards to look one way while you walk the other.",
  doubtAnswer:
    "I’d think so too, Pharaoh, if I were sitting where you are. I’ve said it, anyway. When you hear about it from somebody else, I’d be glad if you remembered that you’d heard it from me.",
};

export const ATTACKED = {
  open: "They came over the border three nights ago, Pharaoh, just where we used to have men. They knew which farms had dogs. {dead} people are dead, and they’ve taken {grain}, and burned what they couldn’t carry. I went there myself. The guard post was still standing, with its door shut, and somebody had written on it.",
  asks: [
    {
      t: "What was written on it?",
      text: "“Thank you”, Pharaoh. It wasn’t spelled very well.",
    },
    {
      t: "Would the guards have stopped it?",
      text: "I don’t think that there’d have been anything to stop, Pharaoh. Nobody attacks a hill with a fire on it. They wait until the fire goes out, and that’s all that they’ve been doing, all this time.",
    },
  ],
  chase: "Go after them.",
  chaseWon:
    "We caught them at the second well, Pharaoh, because they’d taken more than they could carry and nobody would put his part down. We’ve got half of it back. The farmers came out to the road to watch us go by.",
  chaseLost:
    "We followed them for four days, Pharaoh, and then we were following the wind. They know that country, and we don’t. I turned round while we still had water.",
  comfort: "Send bread to the farms, and people to build them again.",
  comfortAnswer:
    "I’ll take it there, Pharaoh. They won’t thank us. But they’ll be fed while they’re not thanking us.",
  nothing: "It’s done now. Let them build their farms again.",
  nothingAnswer: "Yes, Pharaoh. They’ve started already. They’re building them closer together.",
};

export const RAID = {
  option: "Send the guild’s spearmen over the border, only for this season.",
  optionSub: "They bring back whatever they can carry",
  where:
    "Only for one season, Pharaoh? We’d be in and out before anybody had found their sandals. My people have been drilling against each other for so long that they know each other’s bruises. Tell me whose cattle you’d like.",
  goals: {
    libya: "The camps in the western desert.",
    coast: "The villages along the coast road.",
    kush: "The gold boats of Kush.",
  },
  go: "Then we’ll leave tonight, Pharaoh, while there’s no moon. If anybody asks you, we’re out looking for a lost goat.",
  no: "I’ve thought better of it. Stay here.",
  noAnswer: "Then we’ll go back to hitting each other, Pharaoh.",
  won: "We’re back, Pharaoh, and we brought {gold}, and cattle worth {grain}, and one very angry goose that nobody will admit to having picked up. It went as it should. They ran, and we let them, because it’s the people who can’t run whom you end up fighting.",
  askWon: {
    t: "What will they do about it?",
    text: "They’ll remember it, Pharaoh. I would. I saw a boy watching us from behind a wall, ten years old or so, and he wasn’t crying. He was looking at our faces. I’ve been that boy.",
  },
  lost: "They were waiting for us, Pharaoh. The fires were lit and there was nobody sitting at them, and I ought to have known then. I’ve brought home everybody whom I could carry. There’s no gold. I’ll go and see the families myself, if you’ll let me, before I do anything else.",
  askLost: {
    t: "How did they know that you were coming?",
    text: "We made too much noise, or somebody sold us, Pharaoh, or they’re simply better at it than I told you they were. I’ve been awake for four nights going through it, and I like the third one least, so it’s probably that.",
  },
  share: "Share some of it out among them.",
  shareAnswer:
    "They’ll drink to you, Pharaoh, and by the end of the evening they’ll have been outnumbered ten to one.",
  well: "You’ve done well. Go home and rest.",
  wellAnswer:
    "We will, Pharaoh. I’ll have somebody take the goose back to where it came from. It isn’t safe to keep.",
  mourn: "Go to the families, and tell them that I sent you.",
  mournAnswer:
    "Thank you, Pharaoh. They’ll ask me what it was for. I’ve got the whole road to think of something.",
};
