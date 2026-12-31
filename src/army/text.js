// The words of the army: training, what a company looks like, sending it somewhere, and the notes in the scribe's record.
// The scenes have their own files: camp-text.js for months with the men, and standoff-text.js for a leader who won't go.

export const TRAINING = {
  kinds: { spear: "spearmen", bow: "archers", nubian: "Nubian archers" },
  ready: "A new company of {men} has finished its training at {city}, and {leader} leads it.",
};

export const ARMY_STONE = {
  button: "Your soldiers",
  sign: "𓀎",
  about:
    "A soldiers’ guild turns what you give it into soldiers. They eat 4 𓍢 of grain a season for each hundred men, wherever they are. At Thebes they’re under your commander, and in any other city they’re under its leader.",
  noGuild:
    "No city has a soldiers’ guild now, so nobody can train men for you. You can start one on the stone of the guilds.",
  guild: "The soldiers’ guild of {city}",
  give: "Give it what it needs for a hundred men. It can train {many} at the same time, and they can be of both kinds.",
  one: "one company",
  two: "two companies",
  spear: "A hundred spearmen",
  bow: "A hundred archers",
  nubian: "A hundred Nubian archers",
  takes: "Takes {things}. Ready next season",
  ownSpears: "They’ll carry spears that you have already",
  missing: "You’re short of {things}",
  why: {
    guild: "The guild needs its yearly supplies before it can teach anybody",
    full: "{city} has no more young men to spare",
    busy: "They have as many recruits as they can teach until next season",
    kush: "Only a friend of Kush gets archers from there",
  },
  learning: "{men} are learning at {city}.",
  none: "You have no companies of your own yet. The crews in the barracks still fight for you, as they always have.",
  at: "{city}, under {leader}",
  river: "On the river",
  war: "Abroad with the army",
  onTheWay: "On the way to {city}. {months} to go.",
  months: ["Less than a month", "One month", "Two months", "Three months"],
  from: "from {city}",
  send: "Send them somewhere else",
  where: "Where should they go? The journey takes a month or two by river, and {home} goes on feeding them.",
  stay: "Leave them here",
  camp: "Spend a month with them",
  campSub: "Takes a month. You’ll live in their camp",
  campAway: "Sail there to visit them. Their camp is one of the places that you can go to in the city.",
  whose:
    "Nobody can tell you for certain whom they’d follow. Men think most of whoever feeds them, and leads them, and is there. In time they also become like whoever leads them, so go and see for yourself what sort of men they’re turning into.",
  hungry: "They went short of bread last season.",
};

// How a company looks to somebody who walks past it.
export const LOOKS = {
  weapons: {
    spear: [
      [0.5, "Their spears are plain ones"],
      [0.75, "They have good spears"],
      [9, "They have the best spears in Egypt"],
    ],
    bow: [
      [0.5, "Their bows are plain ones"],
      [9, "They have good bows, with copper on the arrows"],
    ],
  },
  fights: [
    "None of them has been in a battle",
    "They’ve been through a battle",
    "They’ve been through {n} battles",
  ],
};

// What the commander says instead of a number.
export const IN_WORDS = {
  sizes: ["hardly an army at all", "a small army", "a fair-sized army", "a strong army", "a very great army"],
  compared: {
    "-2": "There are far more of them than of us, and they’re better at it.",
    "-1": "They’re stronger than we are, though not by so much that I’d turn round.",
    0: "I couldn’t tell you which of us is the stronger.",
    1: "We’re stronger than they are, though they won’t think so.",
    2: "We’re much stronger than they are.",
  },
  both: "Our archers can thin them out before they arrive, and our spearmen can hold whoever is left.",
  noBows: "We’ve no archers of our own with us, so they can walk right up to us before we can hurt them.",
  noSpears:
    "We’ve archers and nobody to stand in front of them, and they’ve seen that, and it’s where they’ll come.",
  steady:
    "Most of our companies have been in a battle before, so if it goes badly once, they’ll stand and try again.",
};

export const ARMY_NOTES = {
  stopped:
    "It would have been much worse, Pharaoh, but your own soldiers were camped at {city}, and they were there before the second house was burning.",
  sent: "{men} set out from {from} for {to}.",
  arrived: "{men} have arrived at {city}, and {leader} leads them now.",
  hungry: "There wasn’t enough grain for the soldiers, and some of them went home.",
  gone: "So few were left of {men} that they were sent home.",
  gifts:
    "The kings around Egypt have heard how many soldiers you have. They sent {gold} gold, and their best wishes.",
  lostCity: "The soldiers at {city} got out before it fell, and walked to Thebes. Not all of them arrived.",
  hint: [
    "At {city}, the soldiers have begun to salute {leader} before they salute your banner.",
    "The soldiers at {city} have a song about {leader}. Nobody who sings it will tell you the last verse.",
    "{Leader} paid for a wedding in the soldiers’ camp at {city}, and danced at it.",
  ],
};
