// What the family says while the barge sails home. `when` decides whether a line fits:
// `trip` is what can be seen from the boat (see src/rules/on-the-water.js) and `who` is the person speaking.
const brave = (who) => who.tr[0] <= 1;
const gentle = (who) => who.tr[1] <= 1;
const devout = (who) => who.tr[2] <= 1;
const generous = (who) => who.tr[3] <= 1;
const open = (who) => who.tr[4] <= 1;

export const YOUNG_CHILD_SAYS = [
  {
    text: "Father, if the river keeps on rising like this, will it come up the palace steps and into my room?",
    when: (trip) => trip.season === 0,
  },
  {
    text: "I counted eleven frogs on the landing before we left, and the rowers say that there’ll be hundreds now that the river’s up.",
    when: (trip) => trip.season === 0,
  },
  {
    text: "Look at that man with the seed bag. The birds are walking along behind him as if he were their mother.",
    when: (trip) => trip.season === 1,
  },
  {
    text: "Why are they singing, when it’s so hot and there’s still so much left to cut?",
    when: (trip) => trip.season === 2,
  },
  {
    text: "All those people came down to the water to wave at us, and I waved back until my arm hurt.",
    when: (trip) => trip.welcoming,
  },
  {
    text: "I saw a crocodile in the reeds. It looked straight at me, and I didn’t move away from the side.",
    mood: "pleased",
    when: (trip, who) => brave(who),
  },
  {
    text: "Could I sit in the middle with you? The rower told me what lives in the reeds, and I wish that he hadn’t.",
    mood: "afraid",
    when: (trip, who) => !brave(who),
  },
  {
    text: "If the Sphinx stood up and stretched the way a cat does, do you think it could step right over the river?",
    when: (trip) => trip.sphinx,
  },
  {
    text: "That donkey’s carrying more than the man is. Could you send somebody to tell them to share it?",
    when: (trip, who) => gentle(who),
  },
  {
    text: "Can we give the rowers some of our bread? They’ve been pulling ever since we left, and all we’ve done is sit here.",
    when: (trip, who) => generous(who),
  },
  {
    text: "There are new houses over there. When we sailed the other way I looked at that place, and it was only sand.",
    when: (trip) => trip.newHouses,
  },
  {
    text: "Nobody came down to the dock at {hostile}. Didn’t anybody tell them that it was us?",
    mood: "hurt",
    when: (trip) => trip.hostile,
  },
  {
    text: "Who used to live inside those broken walls, and where did they all go?",
    when: (trip) => trip.ruined,
  },
];

export const OLDER_CHILD_SAYS = [
  {
    text: "The old men at the last dock were arguing over how high the river will come, and every one of them was sure of it.",
    when: (trip) => trip.season === 0,
  },
  {
    text: "My tutor made me copy out how hard a farmer’s life is. I thought that it was only a story for scribes, until I saw them bent over in that field.",
    when: (trip, who) => trip.season === 1 && gentle(who),
  },
  {
    text: "I tried to count the sheaves on this side, so that I could check the number when the scribes bring it to you.",
    when: (trip, who) => trip.season === 2 && !generous(who),
  },
  {
    text: "There are two girls picking up what the reapers drop, and nobody’s chasing them off. I’d only ever seen that painted on a wall.",
    when: (trip, who) => trip.season === 2 && generous(who),
  },
  {
    text: "Everybody on that dock bowed except for one old man, and I noticed that you let it pass.",
    mood: "calm",
    when: (trip, who) => trip.welcoming && !gentle(who),
  },
  {
    text: "When it’s my turn to stand at the front of the boat, what should I do if I can’t think of anything to say to them?",
    mood: "afraid",
    when: (trip, who) => trip.welcoming && !brave(who),
  },
  {
    text: "The steersman let me hold the oar for a whole bend of the river, and I don’t think that you even noticed.",
    mood: "pleased",
    when: (trip, who) => brave(who),
  },
  {
    text: "I like it better out here than at the palace, because nobody can walk in with a letter for you.",
    mood: "pleased",
    when: (trip, who) => open(who),
  },
  {
    text: "I said the morning prayer from the front of the boat today. It feels nearer to the god out here than it does in the temple.",
    when: (trip, who) => devout(who),
  },
  {
    text: "The boatmen thank the god each time we come round a bend safely, but I’ve been watching, and it’s the steersman who does it.",
    when: (trip, who) => !devout(who),
  },
  {
    text: "The Sphinx has been up to its neck in sand before now. Whoever built it must have thought that somebody would always be there to dig.",
    when: (trip) => trip.sphinx,
  },
  {
    text: "Those houses are new. I wonder whether the people in them know that somebody in a palace decided they should be there.",
    when: (trip) => trip.newHouses,
  },
  {
    text: "The dock at {hostile} was empty. You saw it as well, didn’t you, or were you hoping that I hadn’t?",
    mood: "hurt",
    when: (trip) => trip.hostile,
  },
  {
    text: "I’ve learned the name of every pharaoh who built something in {ruined}, and now there’s nobody left there to tell.",
    mood: "hurt",
    when: (trip) => trip.ruined,
  },
];

export const COLD_CHILD_SAYS = [
  { text: "I’d have been happier at home, but nobody asked me whether I wanted to come.", mood: "hurt" },
  {
    text: "You brought me so that people would see us together. I think that they’ve seen us now.",
    mood: "angry",
    when: (trip, who) => who.age >= 10,
  },
  { text: "I’m only looking at the water. You don’t have to come over and talk to me.", mood: "hurt" },
];

export const PARTNER_SAYS = [
  {
    text: "Look at the palms, standing up to their knees in the water. I’ve seen it every year of my life, and I still come out to look.",
    when: (trip) => trip.season === 0,
  },
  {
    text: "When the river’s as wide as this, you can see the whole sky in it. Come and stand here for a moment, before somebody needs you.",
    when: (trip) => trip.season === 0,
  },
  {
    text: "You can smell the wet earth from here. A few weeks ago all of that was under the river, and look at how green it is already.",
    when: (trip) => trip.season === 1,
  },
  {
    text: "It’s turned to gold all the way to the desert. I’d like somebody to paint it on a wall for us, so that we can keep it.",
    when: (trip) => trip.season === 2,
  },
  {
    text: "Let’s not send for the letters yet. Sit with me until we’re round the next bend, and leave the river to the steersman.",
  },
  {
    text: "There’s an old song about a boy who swims this river to reach his girl, and steps on the crocodile as if it were a mouse. I always thought that he was showing off.",
  },
  {
    text: "The wind’s been at your crown again. Come here and let me put it straight before the next dock sees you.",
  },
  {
    text: "Did you see the little one at the front, waving with both hands? I thought that we’d be fishing somebody’s child out of the river.",
    when: (trip) => trip.welcoming,
  },
  {
    text: "They were waving to us at that last dock, but they were looking past us at the baggage, to see whether we’d brought any grain.",
    mood: "hurt",
    when: (trip) => trip.hungry,
  },
  {
    text: "The Sphinx was old when our grandparents’ grandparents were born, and I think he still has the best view in Egypt.",
    when: (trip) => trip.sphinx,
  },
  {
    text: "Those houses weren’t there when we sailed out. Whatever they say about you at court, somebody’s cooking supper in there tonight because of you.",
    when: (trip) => trip.newHouses,
  },
  {
    text: "They let us go by {hostile} without one person on the dock, and I don’t believe that they were all too busy to come.",
    mood: "hurt",
    when: (trip) => trip.hostile,
  },
  {
    text: "There was a street in {ruined} where they sold the best linen in the country. I looked for it just now, and I couldn’t have told you where it was.",
    mood: "hurt",
    when: (trip) => trip.ruined,
  },
];

export const AMBITIOUS_PARTNER_SAYS = [
  {
    text: "Every one of those fields fed somebody else’s family once. I like to go past them slowly.",
  },
  {
    text: "When they paint this boat on your wall, I’d like to be standing at the front of it beside you, and the same height.",
  },
  {
    text: "My cousins are on that dock somewhere, pretending that they came to look at the river.",
    when: (trip) => trip.welcoming,
  },
];

export const COLD_PARTNER_SAYS = [
  {
    text: "It’s a fine view, Pharaoh. I’m sure that there’s somebody at court who’ll describe it to you better than I can.",
  },
  {
    text: "I’ll sit at the back, if it’s all the same to you. I can see just as much from there, and it’s quieter.",
  },
];
