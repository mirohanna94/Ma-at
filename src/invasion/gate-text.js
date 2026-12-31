// Somebody says that the leader of the city has had the enemy to supper. It may be true, and it may mean something else.

export const WITNESS = {
  open: "I bake for {leader}’s house at {city}, my lord, and I’ve come here without telling anybody except my sister. Three nights ago there were four men at supper who didn’t take off their cloaks, although it was so hot that the butter had run off the table. When I put the bread down, one of them thanked me, and he said it the way that they say it {inHome}. I’ve thought about it ever since. I don’t want anybody to be hurt because of me. But my house is the second one from the gate.",
  why: {
    t: "Why didn’t you go to the watch at {city}?",
    text: "Because the captain of the watch eats at that house too, my lord, on most evenings, and he was there on that one. He laughed at something. I don’t say that he’d heard what I heard. But I thought that if I told him, then by the next morning I might not be baking for anybody.",
  },
  what: {
    t: "What were they talking about?",
    guilty:
      "They stopped whenever I came in, my lord. But {leader} had spilled some beer, and {he} was drawing in it with a finger. It was a square, with a gap in one side of it. When {he} saw me looking {he} put {his} sleeve down on it, and it was a good sleeve.",
    innocent:
      "They stopped whenever I came in, my lord. But {leader} had a silver cup in front of {him}, the big one that was {his} father’s, and {he} kept pushing it across the table, and one of them kept pushing it back. I never saw anybody not want a silver cup before.",
  },
};

export const JUDGE_THE_NEWS = {
  call: { t: "Have {leader} brought here. I’ll ask {him} myself." },
  look: {
    t: "Say nothing. Senu will look into it.",
    sub: "He needs a month",
    text: "Then I’ll bake, my lord, and I’ll keep my eyes open. I hope that he’s quick. We can see their fires from the roof at night now.",
  },
  guard: {
    t: "Put men of my own at the gate, and don’t say why.",
    sub: "Costs 1 gold. {leader} will understand what it means",
    text: "Then there’ll be somebody there who doesn’t eat at that house. Thank you, my lord. I think that I’ll be able to sleep, if I put the bed against the back wall.",
  },
  leave: {
    t: "People have guests. Go home, and don’t repeat this.",
    text: "Yes, my lord. ... I expect that it was nothing. I expect that they were cold.",
  },
};

export const SENU_LOOKED = {
  guilty:
    "I’ve been in {leader}’s house at {city}, Pharaoh, and I came out again with fish on my shoes. There’s a rope hidden in the gatehouse that’s been tied to the bar, so that one man could lift it from the outside. And there’s a list of the houses that aren’t to be burned. It begins with {his} own, and then it goes on to {his} sister’s. I’m sorry. I had hoped to bring you something else.",
  innocent:
    "I’ve been in {leader}’s house at {city}, Pharaoh, and it’s nearly empty. {He} has been selling the furniture. {He} sent for four of them, and offered them everything that {he} had if they’d go round the city and leave it alone, and they wouldn’t take it, because they’d been promised more by their own chief. {He} hasn’t told you because {he}’s ashamed of it. I don’t think that you’ve anything to fear from {him}, except that {he} may ask you for a chair.",
};

export const LEADER_SPEAKS = {
  guilty: {
    timid:
      "They told me that nobody would be hurt, Pharaoh. They said that if the bar was up on the right night, then they’d walk in and take what they’d come for and walk out again, and if it was down, then they’d burn everything as far as the river. I’ve been trying to find somebody to tell. I have children there. I kept thinking that you’d send for me, and now you have, and I’m almost glad.",
    brave:
      "Yes, I had them to supper, and I’ll tell you why. I have a wall that nobody has mended since my father’s time, and I’ve written to this house about it, and I’ve had very handsome letters back. They offered me the lives of everybody in {city}. What had you offered me? I’d have opened it, Pharaoh, and I’d have stood in it myself, so that they came in quietly.",
    any: "Four men in cloaks? They were traders, Pharaoh, from the salt road, and they’d sat in my hall because it was a cold night. I do a great deal of business with them. I’d be very interested to hear who told you about it, because whoever it was can’t have been standing near enough to know what we said.",
  },
  innocent: {
    timid:
      "I ... yes. They were there. I can explain it to you, Pharaoh, only I’d wanted to have it finished before I told you, and it isn’t finished. It didn’t go well. I offered them something. It was mine, it wasn’t yours, I never touched what was yours. ... I’m saying this badly. I’ve been saying it to myself in the boat all the way here, and it was much better in the boat.",
    any: "They were {foe}, Pharaoh, and I sent for them myself. I offered them my own silver to go round us and leave the city alone. I didn’t know whether you’d get to us in time, and there are four thousand people behind that wall, and I’m the one whom they look at in the morning. They wouldn’t take it. I should have told you before you had to ask me. I was ashamed of how little silver it was.",
  },
  hot: {
    t: "I was told that it was a hot night.",
    guilty:
      "Was it? Then they’ll have felt the cold more than we do. They come from {home}, Pharaoh, where the nights are ... I don’t know what the nights are like there. I only sat with them. I didn’t ask them about the weather.",
    innocent:
      "It was so hot that I could hardly breathe, and they sat there in wool and wouldn’t take it off. I knew what was under it, and they knew that I knew. I ate a whole duck, Pharaoh, because I couldn’t think what else to do with my hands.",
  },
  who: {
    t: "Who else knows about this supper?",
    guilty: "Nobody who’d speak of it. ... I mean that there was nothing for anybody to speak of.",
    innocent:
      "My captain was there, and so was the woman who bakes for us, and I could see that it frightened her. I’ve wanted to explain it to her. If it was she who came to you, then I’d like her to have a present from me, because she’s braver than my captain.",
  },
};

export const JUDGE_THE_LEADER = {
  trust: {
    t: "I believe you. Go home and hold that gate.",
    unlike: "guarded",
    // Some who are trusted can't go through with it afterwards.
    ashamed:
      "You believe me. ... I’ll go back tonight, Pharaoh. There’s something in the gatehouse that I’d like to cut down before anybody falls over it.",
    guilty:
      "You’re very good, Pharaoh. I’ll be on my way before it gets dark, and you’ll have no more trouble from that gate.",
    innocent:
      "I thought that I’d be sleeping in a cell tonight. ... I’ll hold it, Pharaoh. They’ll have to come through the bar and then through the door, and then through me, and I’ve been eating duck.",
  },
  keep: {
    t: "You’ll stay here until it’s over, and somebody else will hold the gate.",
    guilty:
      "As a guest, I suppose. ... You’ll find that the room has a very small window, won’t I? I’d like to write to my family, and I expect that somebody will want to read it first.",
    innocent:
      "Then I’ll be sitting here, with a cup of your wine in my hand, when they come to my wall. I would sooner have been put in a cell, Pharaoh. At least then the people at home would think that I’d tried to get out.",
  },
  punish: {
    t: "You’ll never lead {city} again. Take {him} away.",
    guilty: "I’d like you to know that it wasn’t for gold. ... That’s all. You needn’t do anything about it.",
    innocent:
      "For what? For the silver? It was my own silver! ... Ask her what I did with it, Pharaoh. Ask anybody. I was trying to make them go away.",
  },
};
