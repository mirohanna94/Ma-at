// What people say when the king turns on an earlier king's building. {name} is the king whose building it was.

// "legacy" is carving yourself over them. "loot" is taking the gold and the stone.
export const WIFE_SAYS = {
  ambitious: {
    legacy:
      "I went to see it. You’re very tall. I told them to put me beside you on the next one, and not behind you.",
    loot: "Good. {name} wasn’t using it. Is there any more?",
  },
  uneasy: {
    legacy: "You cut {name} out to make room. One day somebody will need the room you’re in.",
    loot: "I saw the carts go by. That was somebody’s for ever, you know.",
  },
};

export const PRIEST_SAYS = {
  grudge:
    "{name} shut our storerooms, and stood on our floor in sandals. We’ll say the prayers, Pharaoh. We won’t say them loudly.",
  angry:
    "We’ve fed {name} every morning, Pharaoh. We’ve said the name and put out the bread. Whose name do I say tomorrow?",
  hiding: "What clean work, Pharaoh. I’m sure that {name} would understand.",
};

export const CHILD_ASKS = {
  devout: "If nobody can read {name}’s name, how does the god know who to feed?",
  doubting:
    "{name} was going to last for ever. It said so on the wall. So is it just something that people write?",
  harsh: "Did it come off easily? {name}, I mean. I want to know how deep to cut mine.",
  gentle: "I liked that wall. {name} had a kind face. Who’s going to look after yours?",
};

export const CHILD_HEARS = {
  you: {
    ask: "You are. That’s what children are for.",
    devout: "Every day? Even when it’s cold? ... All right. Every day.",
    doubting: "You didn’t look after {name}’s.",
    harsh: "I’ll put a guard on it. A big one.",
    gentle: "I’ll be careful with it. I’ll use the soft brush.",
  },
  kind: {
    ask: "Whoever comes next. All I can do is hope that they’re kinder than I was.",
    devout: "I’ll ask the god to send you a kind one.",
    doubting: "That’s the first thing that anyone’s said about it that I believe.",
    harsh: "Hoping isn’t a plan. You always say that.",
    gentle: "You could still be kind. There are other walls.",
  },
  stone: {
    ask: "It’s only stone. Do something with your life while you’re in it.",
    devout: "It isn’t only stone. You know it isn’t. Why would you say that?",
    doubting: "Then why did you want yours on it?",
    harsh: "Good. Then I don’t have to be sorry about it.",
    gentle: "It wasn’t only stone to {name}.",
  },
};
