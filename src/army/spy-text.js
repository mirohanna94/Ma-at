// What the spymaster tells you about somebody else's army, after sending somebody to look. It's never a number, only whether you should go. The numbers that it's
// kept under are how much stronger you are, from -2 to 2. {senu} is whoever has that place now.

export const SPY_SAYS = {
  attack: {
    2: "Yours is a formidable army, my lord, and it’s more than enough to take care of them. If you mean to go, then go now, while they’re still arguing about who leads them.",
    1: "You’re stronger than they are, Pharaoh, though not by so much that you could be careless about it. If it were mine to decide, I’d go.",
    0: "The two armies are very well matched, my lord. If you want to be sure of it, then wait, and train more men. If you go now, it’ll be settled by something small that nobody has thought of.",
    "-1": "They’re stronger than you are, Pharaoh. It could be done, and I’ve known it done, but I wouldn’t do it this year. I’d build up the army first.",
    "-2": "Theirs is far bigger than yours, my lord. Don’t attack them yet. Build your army, and when you think that it’s big enough, build it a little more, and then ask me again.",
  },
  defend: {
    2: "If they came tonight, my lord, I’d go to bed. We’ve more than enough to take care of them.",
    1: "We’re the stronger, Pharaoh, as long as nobody does anything clever. I’d let them come.",
    0: "I’d call it even, my lord, and I don’t like it. A few more men this season would let us all sleep.",
    "-1": "They’re stronger than we are, Pharaoh. There’s still time to do something about that, so I’d do it.",
    "-2": "They’re far too many for the men that we have, my lord. Train more, or find out what they’d take to go home, but don’t stand in front of them like this.",
  },
  // How it was found out. Only somebody who sold you says the last one.
  sure: "I’m sure of it, because my man has been taken on there as a cook, and he knows how many bowls he fills. If it should come to a fight, then he’ll hear what they mean to do at breakfast, and you’ll know of it before they’ve done it.",
  unsure:
    "I’d like to be surer of it than I am, because the man whom I sent didn’t get as close as I’d asked him to, and he didn’t want to talk about why.",
  // Somebody who's afraid of you makes it sound better than it is.
  soft: "I think that’s how I’d put it, Pharaoh. One of my people was a little more worried than that. He worries about everything. I only mention it so that I’ve mentioned it.",
  // Somebody who knows what happened to the one before, and tells you anyway.
  brave:
    "I know that you’ve not spared those who’ve brought you bad news, my lord, but I don’t want to lie to you.",
  smooth:
    "I’d stake my house on it. You needn’t send anybody else to look, because it would only make them nervous, and I’d rather that they stayed as they are.",
};

export const SPY_TO_COMMANDER = "{senu} sent somebody to look at them, and I’ve been told what he said. ";
export const WE_BELIEVED =
  "We were told the wrong thing, Pharaoh. {senu}’s man said that we’d have no trouble with them, and I passed it on to the men, and I saw them stop sharpening their spears. Then we came over the hill. I don’t know whether he was mistaken or whether it was something else. I only know what I saw from the top of that hill.";

// The day after an army has come home beaten, because of what the spy had said.
export const AFTER_DEFEAT = {
  open: "You sent for me, Pharaoh. I’ve been sitting in the passage since it got light, and I’ve heard them carrying people past. I told you that you’d win. I won’t stand here and say that I put it more carefully than that, because I didn’t.",
  asks: {
    who: {
      t: "Who told you that they were weak?",
      mis: "One man, Pharaoh. He lay on a hill for two nights and looked at the camp in front of him, and it was a small one, and he came home. There was another behind the hill. He’s outside. He asked whether he could come in with me, and I said that he’d better not.",
      afraid:
        "Two of my people, Pharaoh, by two different roads. They both said that there were a good many of them. I did tell you that, I think. I may not have said it loudly enough.",
      lied: "A man whom I’ve used for years, Pharaoh. I’d bring him to you if I could, but he’s gone home to his village, and I’m ashamed to say that I never asked which one it was.",
    },
    warned: {
      t: "Did you never doubt it?",
      mis: "Yes. On the night before you gave the order. I got as far as putting my sandals on. Then I thought that I’d look foolish, and I took them off again. I’ll think about those sandals for as long as I live, Pharaoh, however long that is.",
      afraid:
        "I doubted it the whole time. But I have the desk of somebody who told you something that you didn’t like, and there’s still a mark on the wall where that person’s cloak used to hang. I look at it when I’m writing to you.",
      lied: "Not for a moment, Pharaoh. I wish that I had. It isn’t like me at all.",
    },
    gold: {
      t: "Has anybody been paying you, besides me?",
      mis: "No. I know that there isn’t any way to prove that something hasn’t happened, and I’m usually the one who explains that to people. Have the house turned out, Pharaoh. You won’t find much. I’ve never been good at keeping money.",
      afraid:
        "No, Pharaoh. I wish that it were something like that. You’d know what to do about it, and so should I.",
      lied: "People offer me things all the time, Pharaoh. It comes with the work. I’d have told you if there’d been anything worth telling.",
    },
  },
  search: {
    t: "Have the house searched.",
    found:
      "There was a jar inside the wall behind the bed, Pharaoh, with dried fish on top, and gold under the fish. It’s in rings, the kind that they make up the river. {senu} says that it’s for paying the people who work up there, and that they won’t take anything else, and that there’s a list of it somewhere. We haven’t found a list.",
    nothing:
      "There’s nothing, Pharaoh. It’s two rooms, and there’s a chair in one of them. They took up the floor. That doesn’t mean that there never was anything. It only means that there isn’t now.",
  },
  kill: "Take this one away to be put to death.",
  killSub: "Death",
  exile: "Get out of Egypt.",
  keep: {
    t: "You were wrong. See that you aren’t wrong again.",
    text: "I’d expected something else, Pharaoh, and I’d put on a clean shirt for it. Thank you. I’ll send two men next time, and I’ll have them come home by different roads, so that they can’t agree on it first.",
  },
};

// Some weeks after the spymaster has been killed or sent away, when somebody else has the keys. There are signs, but nobody
// can ever tell you for sure.
export const WHAT_HE_WAS = {
  lied: "I’ve been through everything that {old} left, my lord, and there was a second floor under the floor, with gold in it. They’re rings from up the river. It could be what somebody was paid for telling you the wrong thing. It could also be what {old} paid other people with, because they won’t take ours up there. I’ve asked everybody who worked in this house. Half of them are sure of the one, and half of them are sure of the other.",
  mis: "I’ve been through everything that {old} left, my lord, and there’s a letter to you that was never sent. It says that the news about their army might be wrong, that a second man had gone to look and wasn’t back yet, and would you wait for him. The day on it is the day before the army left. But the ink goes over a crease, so it may have been written afterwards, by somebody who expected to have the house searched.",
  afraid:
    "I’ve been through everything that {old} left, my lord. There are two reports about their army, folded up very small at the back of a drawer, and both of them say that you ought not to go. I don’t know whether they were being kept from you, or whether {old} was looking for the courage to bring them. Somebody had unfolded them a great many times.",
  asks: {
    t: "Which do you think it was?",
    lied: "I’ve changed my mind about it every night this week, my lord. When I look at the gold, I’m sure. Then I remember that whoever it was had one pair of sandals.",
    mis: "I’d like to believe the letter, my lord. That’s what makes me careful about it.",
    afraid:
      "I think that I know how it feels to stand outside your door with something like that in my hand, my lord. I don’t say that it’s an excuse.",
  },
  enough: {
    t: "I did what I had to do.",
    text: "Yes, my lord. I’ll put it all back where I found it, and I’ll lock the door.",
  },
  tell: {
    t: "Tell the court what you’ve told me, both sides of it.",
    text: "They were very quiet, my lord. No pharaoh had ever told them before, “I may have been wrong.” An old man at the back began to nod, and he went on doing it for quite a long time.",
  },
};
