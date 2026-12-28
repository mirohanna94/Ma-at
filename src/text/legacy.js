// What people say when the king turns on an earlier king's building. {name} is the king whose building it was.

// "legacy" is carving yourself over them. "loot" is taking the gold and the stone.
export const WIFE_SAYS = {
  ambitious: {
    legacy:
      "I went to see it this morning, before the scaffolding came down, and they’ve made you very tall. I’ve told them that on the next one I’m to stand beside you, and not behind you with my hand on your arm.",
    loot: "I think that you were right to do it. {name} has been dead for a long time and can’t have any use for gold, and we can. Is there any more of it inside?",
  },
  uneasy: {
    legacy:
      "I know why you did it. But I stood there and watched them cut {name} out so that you’d fit, and I kept thinking that our grandchildren’s grandchildren will want a wall too.",
    loot: "I saw the carts go by from my window, and I asked one of the drivers what he was carrying, and he said that it was {name}. I’ve been thinking about it ever since. Would you want to be on a cart?",
  },
};

// What you can ask them back, and what they answer.
export const WIFE_TELLS = {
  ambitious: [
    "Doesn’t it trouble you?",
    "It would trouble me if it were you on the wall. I grew up in a house where we saved the last of the lamp oil, and I was taught that whatever isn’t being looked after belongs to whoever picks it up. Nobody was looking after {name}.",
  ],
  uneasy: [
    "Would you have left it alone?",
    "I think that I would. But I’m not the one who has to find the stone, or be remembered, so it’s easy for me to say. I only ask you to tell the children yourself, before somebody else tells them.",
  ],
};

export const PRIEST_TELLS = {
  grudge: [
    "What did {name} do to you?",
    "The year that the storerooms were shut, Pharaoh, we had nothing to put in front of the god but water, and nothing for ourselves either. The old man who taught me to read died that winter. I don’t say that it was {name} who killed him, but I’ve never been able to say that name without thinking of it.",
  ],
  angry: [
    "What would you have me do?",
    "I’d have you leave one place where the name can still be read, Pharaoh. It needn’t be large, and it needn’t be where anybody sees it. We could go on putting the bread there, and I could stop wondering what will be done with the wall that has your name on it.",
  ],
  hiding: [
    "Which of the priests said that?",
    "I couldn’t tell you, Pharaoh, because it was dark and there were several of them talking. I shouldn’t have mentioned it. They’re loyal men, all of them, and if I hear anything of the kind again, you’ll be the first to know.",
  ],
};

// When you agree to leave the name somewhere.
export const PRIEST_THANKS =
  "Then I know what to say tomorrow morning, Pharaoh, and I didn’t know it when I came in. I’ll choose the place myself, and I’ll choose one that won’t trouble you.";

export const PRIEST_SAYS = {
  grudge:
    "{name} shut our storerooms, Pharaoh, and walked across the god’s floor in sandals, and there are old priests here who still talk about it. We’ll say the prayers for that wall, because we have to, but nobody will be sorry to see it changed.",
  angry:
    "We’ve put out bread for {name} every morning since the burial, Pharaoh, and we’ve read the name aloud from that wall, because that’s what was promised. Tomorrow morning I’ll be standing there with the bread in my hands. Whose name would you like me to say?",
  hiding:
    "The masons have done very clean work, Pharaoh. I did hear one or two of the priests say that it was a pity about {name}, but I told them that you must have had your reasons, and I’m sure that they’ll be satisfied with that.",
};

export const CHILD_ASKS = {
  devout: "If nobody can read {name}’s name any more, then how does the god know who the bread is for?",
  doubting:
    "It said on the wall that {name} would last for ever, and it didn’t say “unless somebody needs the wall”. So is it true when they write that, or is it only what people write?",
  harsh:
    "How long did it take them to get {name} off? I want to know, because when I have a wall, I’m going to have mine cut deeper than that.",
  gentle:
    "I liked that wall, because {name} had a kind face, and I used to say good morning to it. When you’re dead, who’s going to look after yours?",
};

export const CHILD_HEARS = {
  you: {
    ask: "You are. That’s what children are for.",
    devout:
      "Do I have to do it every day, even when it’s cold? I will, if that’s how it works. I only want to know so that I don’t forget one.",
    doubting: "But {name} had children too, and they probably said that they would, and you still did it.",
    harsh:
      "I’ll put a guard on it, and another guard to watch the first one, and I’ll tell them that nobody’s allowed to touch it.",
    gentle: "I’ll go and clean it myself, with the soft brush, so that the paint doesn’t come off your face.",
  },
  kind: {
    ask: "Whoever comes next. All I can do is hope that they’re kinder than I was.",
    devout:
      "I’ll ask the god to send you a kind one. I’ll ask every night, so that he doesn’t give it to somebody else.",
    doubting:
      "Everybody else told me that it was good for Egypt. I like your answer better, because I think that it’s true.",
    harsh:
      "But you always tell me that hoping isn’t a plan. If I were you, I’d do something about it now, while you can still give orders.",
    gentle:
      "You could still be kind about the other ones, though. There are lots of walls that you haven’t done anything to yet.",
  },
  stone: {
    ask: "It’s only stone. Do something with your life while you’re in it.",
    devout:
      "It isn’t only stone, and you know that it isn’t, because you told me so when we went to the tombs. Why would you say that now?",
    doubting: "If it’s only stone, then why did you want your name on it?",
    harsh:
      "Then I don’t have to be sorry about it, and I can stop thinking about it. I didn’t like thinking about it.",
    gentle: "I don’t think that it was only stone to {name}.",
  },
};
