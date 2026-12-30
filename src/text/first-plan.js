// What is said on the first morning of a new game, when somebody at court has already planned the season. The pharaoh only
// has to say yes or no.

// {crews} is how many there are, and {plan} is who goes where, for example "the crew from Edfu to clear the canals".
export const FIRST_PLAN = {
  vizier: {
    mood: "calm",
    text: "You don’t have to think about all {crews} of your crews on the first morning, Pharaoh, because I’ve done it for you. Send {plan}. {why} Everybody else can stay at home.",
    yes: "Do it.",
    no: "No. What does the general say?",
  },
  general: {
    mood: "calm",
    text: "I’d do something else, Pharaoh. I’d send {plan}. {why}",
    yes: "Do that, then.",
  },
  first: "The vizier was right. Do what he said.",
  myself: "I’ll choose for myself.",
  asks: [
    {
      t: "Why not send all of them?",
      mood: "calm",
      text: "Because we have to feed them while they’re away, and the store has to last the towns until the harvest. If you change your mind about any of it, then open Orders and move them, and nobody will think anything of it.",
    },
  ],
};

export const SENT_TO = {
  site: "to start on the building",
  quarry: "to cut stone at Aswan",
  old: "to take stone from the old temple",
  canals: "to clear the canals",
  border: "to guard the border",
  barracks: "to be trained as soldiers",
  mine: "to dig for gold",
};

// The reason that is given, for the first of these places that somebody is sent to.
export const BECAUSE = {
  mine: "The treasury is lower than I like to see it, and gold buys whatever we can’t make. I won’t hide from you that it’s a hard place, and that some of them may not come home.",
  canals:
    "A clean canal carries the water further, so we’ll see it at the harvest, and nothing else that you do this year will matter as much as that.",
  barracks:
    "The Libyans and the Kushites both know that Egypt has a new pharaoh, and they’ll be waiting to see whether anybody is guarding it. It takes a year to teach people to stand in a line.",
  site: "The builders have been waiting since your father died, and I’d like them to have something to do.",
  quarry: "We can’t build anything without stone, and it takes longer to cut than anybody thinks.",
};
