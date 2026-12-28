// What the pharaoh's partner says about the day's hearing, in private. How warm they are decides how it begins, and what
// they'd do comes from the matter itself (adviceFrom in src/matters/matters.js).
export const PUT_OFF = {
  t: "That’s enough for today. I’ll decide in the morning.",
  sub: "Talk it over at home first",
};

export const EVENING = {
  warm: [
    "You’ve hardly touched your food, so I suppose it’s those people who came to see you today. The whole house had heard about it before you’d even taken your sandals off. Do you want to talk about it, or shall I go on pretending that I don’t know?",
    "Come and sit by the window, where it’s cooler. I heard most of it from the women who bring the water, and I should think they had half of it wrong. Will you tell me what really happened?",
  ],
  polite: [
    "They tell me that you’ve put off a judgment until the morning. I have an opinion about it, if you’d like to hear one from somebody who doesn’t want anything from you today.",
    "I passed the people from your hearing when I came in from the garden, and none of them would look at the others. It isn’t my place to ask how it’s going, but I’d listen if you wanted to tell me.",
  ],
  cold: [
    "You have a vizier, and you have a whole hall full of people whose work it is to tell you what they think. I don’t see why you’d want to hear it from me as well.",
    "So you’ve remembered where I live. I heard that there was a difficult hearing today, and I did wonder whether that would be the thing to bring you.",
  ],
};

export const ASK = {
  warm: "I’d like to know what you would do.",
  polite: "I’d like to hear it.",
  cold: "I’m asking because I trust you.",
};

export const NOT_TONIGHT = "Let’s not talk about it tonight.";

export const DOUBT = "I’m not sure that you’re right about that.";

export const STANDS_BY_IT = {
  warm: [
    "Then don’t do it, because you were in the room and I wasn’t. But you asked me, and I’d rather tell you what I think than find out afterwards that you wished I had.",
  ],
  polite: [
    "Perhaps I’m not. I only know what I’ve been told, and you’ve seen their faces. I would still think about it before you go to sleep.",
  ],
  cold: ["Then I wonder why you asked. Put out the lamp when you’ve finished with it."],
};

export const SLEEP_ON_IT = "I’ll sleep on it.";

export const MORNING = [
  "They’ve all come back, Pharaoh, and they were waiting at the gate before it was light. I don’t think that any of them slept. Do you want to ask them anything else, or have you made up your mind?",
  "Good morning, Pharaoh. I’ve had them all brought in again and stood where they were yesterday, so that we can go on from where we stopped.",
];
