// Words for a sickness that travels on the river.
export const SICK_NOTES = {
  spread: "{sickness} has reached {cities}. It came with the boats.",
  died: "{dead} people died of {sickness} this season, in {cities}.",
  diedFewer:
    "{dead} people died of {sickness} this season, in {cities}. The physicians say that without them it would have been more than twice as many.",
  closed: "The harbour at {city} is closed. Nothing sails from there or to it until the sickness has passed.",
  opened: "The harbours are open again.",
};

export const WARNING = {
  open: "There are two houses at {city} with the same thing in them, Pharaoh, and they don’t know each other. That’s all it is so far. Before there were any of us, you’d have heard about it when there were two hundred houses. I may be wrong. I’d rather come here and be wrong than sit at home and be sure.",
  asks: [
    {
      t: "How do they catch it?",
      text: "I wish that I could tell you, Pharaoh. What I can tell you is that it never walks across the desert. It gets off a boat. Two brothers at {city} work on the quay, and one of them is in the first house, and the other had supper in the second.",
    },
    {
      t: "What will happen if we do nothing?",
      text: "Perhaps nothing, Pharaoh. Sometimes it goes out by itself, like a lamp. But if it doesn’t, then by next season it’ll have a name, and people will be saying it quietly.",
    },
  ],
  send: "Send physicians to both houses, with as much linen as they want.",
  sendAnswer:
    "They’ve already packed, Pharaoh. I told them that you’d say yes. I’ll write to you when we know whether we were in time.",
  close: "Close the harbour at {city} until we know.",
  closeSub: "Boats stop there, and people will be angry. It keeps a sickness in one place",
  closeAnswer:
    "They’ll shout at me on the quay, Pharaoh, and in two months they’ll say that there was never anything to be afraid of. If they’re all alive to say it, then I don’t mind.",
  wait: "Two houses are only two houses. Watch them.",
  waitAnswer:
    "I’ll watch them, Pharaoh. I’m good at that. I’d hoped that I might be allowed to do something else.",
  well: "You sent us to two houses at {city}, Pharaoh. I’ve come to tell you that there were never three. One old man died, who was going to die, and everybody else is up and complaining about the food. Nobody else in the city knows that anything happened, and I thought that one person ought to.",
  wellAnswer: "I’m glad that I’m the one who knows.",
};

export const HARBOUR = {
  open: "I’ve got eleven boats loaded at {city}, great lord, for {next}, and they want to leave with the morning wind. {city} is where {sickness} is. The captains say that their men are healthy. They say it very loudly, from a long way off.",
  asks: [
    {
      t: "What do you think?",
      text: "I sell what comes up the river, great lord, so I’m the wrong person to ask, and I’ll tell you anyway. If I had children at {next}, I’d burn those boats.",
    },
    {
      t: "What would it cost us to close it?",
      text: "Whatever {city} makes would stay there, great lord, and whatever it needs wouldn’t arrive. The people will be bored and then angry and then hungry, in that order. It would last for as long as the sickness does.",
    },
  ],
  close: "Close the harbour at {city}. Nothing sails.",
  closeSub: "Goods wait there, and the city will be angry. The sickness hardly ever gets past it",
  closeAnswer:
    "Then I’ll have a chain put across it tonight, great lord, before somebody has time to be clever. The captains will come and see you. I’d have a guard at the door.",
  sail: "Let them sail. We can’t stop the whole river.",
  sailAnswer:
    "No, great lord. I’ll tell the captains to keep their men on board, and they’ll promise me that they will.",
  closed: {
    open: "The chain has been across the harbour at {city} for two months, great lord. The figs have rotted on the quay, and people have started to throw them at my men. A woman told me that they’ve been shut in to die so that everybody else can sleep. I said that it wasn’t true, and she asked me what the difference was, and I couldn’t think of one quickly enough.",
    bread: "Send bread to the other side of the chain, and leave it there for them.",
    breadAnswer:
      "They came down for it at night, great lord, one family at a time, and nobody pushed. In the morning somebody had left us a basket of the figs that weren’t rotten. We didn’t eat them. It was kindly meant.",
    hold: "The chain stays until nobody’s ill.",
    holdAnswer: "Yes, great lord. I’ll buy my men some hats, for the figs.",
    reopen: "They’ve had enough. Take the chain away.",
    reopenAnswer:
      "They cheered, great lord, and eight boats had gone before I’d finished rolling it up. I hope that somebody has counted who was on them.",
  },
  left: {
    open: "The boats that you let go from {city} got to {next}, great lord, and so did the sickness. One of the captains has been to see me. He carried a rower off his boat at night and put him in a shed so that nobody would ask. The people who own the shed have it now. He isn’t asking for anything. I think that he wanted to say it to somebody who’d be angry with him.",
    close: "Close {next}, before it goes any further.",
    closeAnswer: "I’ve still got the chain, great lord. I never put it away.",
    no: "It’s on the river now. We can only wait.",
    noAnswer:
      "Then we’ll wait, great lord. I’ll have the shed burned, at least. The captain offered to do it himself.",
  },
};
