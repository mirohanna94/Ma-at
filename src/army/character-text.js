// The words for what kind of soldiers they've become: how they look to somebody who walks past, and what the commander says
// before a battle. How much each is worth there stands beside the words, so that the two always agree.

export const KINDS_OF_MEN = {
  vicious: "People cross the road when they go by",
  brothers: "None of them eats until the last one is back",
  paid: "Any of them can tell you exactly what he’s owed",
};

// `lead` is how much further up the field they start, and `again` is a throw that they can make a second time.
export const IN_BATTLE = {
  vicious: {
    attack: {
      lead: 0.5,
      says: "These men don’t take prisoners, and the other side has heard about them. I only wish that I could promise you they’d stop when I tell them to.",
    },
    defend: {
      lead: -0.5,
      says: "I’m worried about the gate. As soon as the first of them turns to run, our men will go after him, all of them, and there’ll be nobody standing in it.",
    },
  },
  brothers: {
    attack: {
      lead: -0.3,
      again: 1,
      says: "They won’t leave a man lying there, so if some of them are hurt early, the rest will stop to carry them. But they won’t run either, and if it goes badly they’ll try it again.",
    },
    defend: {
      lead: 0.5,
      again: 1,
      says: "They’ve told each other that nobody goes through them, and I’ve seen them practise it. If they’re pushed back once, they’ll come and stand in the same place again.",
    },
  },
  paid: {
    attack: {
      lead: 0.7,
      says: "They’ve had their gold, and they’ve been told that there’s more, and they can’t wait to begin.",
    },
    defend: {
      lead: 0.7,
      says: "They’ve had their gold, and they know who has the rest of it, so they’ll stand in front of you as if you were their own house.",
    },
  },
  unpaid: {
    attack: {
      lead: -0.6,
      says: "They’re asking when they’ll be paid. They’re asking it now, with the enemy in front of them, and I don’t think that they’ll stay long if it goes badly.",
    },
    defend: {
      lead: -0.6,
      says: "Nobody has paid them for a long time. Some of them have packed their bags, and they’ve put them on the side of the camp that’s nearest to the road.",
    },
  },
  sad: "They haven’t got over losing the man who led them. They’re doing everything that I ask, and they’re doing it slowly.",
};

export const PAY = {
  button: "Send them gold",
  sub: "Costs {gold} gold, once a season. {Leader} will hand it out",
  done: "You’ve sent them gold this season",
  short: "You’d need {gold} gold",
  note: "You sent {gold} gold to the soldiers at {city}. {Leader} put a seal on the list, to say that it had arrived.",
};
