// What you hear during a stay in a city: at the quay, in the back streets, from the scribe, and from a child you brought.

export const PLACE_NAMES = {
  house: ["The leader’s house.", "They’ve laid out the good cups"],
  market: ["The market.", "Hear it from the people themselves"],
  temple: ["The temple of {god}.", "See how the god is being looked after"],
  quay: ["The quay.", "See what comes in, and what goes out"],
  lessons: ["Where the children learn.", "Their parents’ work, or how to write"],
  streets: ["The back streets, after dark.", "In a borrowed cloak, as nobody"],
};

export const SCRIBE_SAYS = {
  who: [
    "Everybody wanted to come, Pharaoh. There was room on the boat for one.",
    "I’m told that I’m to keep an eye on whoever you brought, Pharaoh. Who did you bring?",
  ],
  first: [
    "We’ve got about three weeks here, Pharaoh. Where do you want to begin?",
    "They’ve given us beds, Pharaoh, and a goat. I don’t know what the goat’s for. Where first?",
  ],
  later: [
    "I’ve written it all down, Pharaoh. I’ve left out the bit with the ladder. Where next?",
    "They’ve stopped sweeping the road before you walk on it, Pharaoh. That’s a good sign. Where now?",
    "The goat’s got a name now. Where next, Pharaoh?",
  ],
  over: [
    "That’s the month, Pharaoh. The boat’s ready, and somebody has washed it.",
    "The crew are sitting on the oars, Pharaoh. They’re not saying anything. They’re just sitting on them.",
  ],
  again: ["Another month, then. I’ll tell the crew. ... I’ll tell them from over here."],
  suspects: "Say a name, Pharaoh, and everybody will have heard it by supper. So be sure.",
};

// The boatmen at each quay, by city id.
export const QUAY_SAYS = {
  bub: "Wine in, cats out. No, I’m joking. Nobody’s allowed to take the cats out. One man tried. The cats came back, and he didn’t.",
  mem: "Stone. It’s always stone. My father loaded stone, and he was a short man by the end.",
  her: "Everybody stops here, Pharaoh. They don’t want to. There’s a gate. You’d be amazed how friendly people get in front of a gate.",
  hrm: "Papyrus in, papyrus out. Same papyrus, I think. It’s got more writing on it when it leaves.",
  wst: "That boat’s for the god, that boat’s for the priests, and that very small one is for everybody else.",
  sai: "Linen, Pharaoh. You didn’t ask what’s inside the linen. That’s good manners, that is.",
  abd: "They come in lying down here, mostly. It’s a quiet job. Nobody’s ever complained about how I tie up.",
  edf: "We could sink an enemy ship from here. We’ve never had one. We’ve got everything ready, though.",
  ele: "Gold and granite, and once a giraffe. It looked at me the whole time. I still think about it.",
};

// Somebody who works in the leader's house, talking to a stranger. It's the truth, whatever the leader's face says.
export const STREETS_SAY = {
  start: "Nobody stands up when you come in. Somebody hands you a cup, and doesn’t wait to be thanked.",
  leader: [
    [
      "I wash the plates up at the big house. The leader drinks to the pharaoh every night. With the door shut, even. I think it’s real.",
      "My sister’s a maid up there. She says that the leader keeps the pharaoh’s letters in a box, and reads the nice one again.",
    ],
    [
      "I wash the plates up at the big house. The pharaoh? Never comes up at supper, one way or the other. They mostly talk about teeth.",
      "My sister’s a maid up there. She says that the leader likes the pharaoh well enough, when the pharaoh isn’t here.",
    ],
    [
      "I wash the plates up at the big house. You should hear the leader do the pharaoh’s voice. Everybody falls about. ... You sound a bit like it, you know.",
      "My sister’s a maid up there. When the pharaoh’s name comes up, the leader looks at the door first. Then says it. I won’t repeat it.",
    ],
  ],
  more: "And what do you think of the pharaoh?",
  people: [
    "Me? I named my donkey after the pharaoh. It’s a good donkey. It’s a compliment, that is.",
    "Never met one. The bread’s been about the same size, so I suppose it’s going all right.",
    "Somebody should tell the pharaoh what a loaf costs. You look like you’ve got shoes. You tell him.",
  ],
};

// How a child takes to each city, from one of their five traits (see docs/STATE.md). `low` is somebody with 0 or 1.
export const CHILDREN_SAY = {
  bub: {
    trait: 4,
    low: [
      "love",
      "There were cats on the beds! On all the beds! I danced with a lady who had no teeth. Can we live here?",
    ],
    high: ["hate", "Everybody touches my hair. I counted. Forty-one people have touched my hair."],
  },
  mem: {
    trait: 0,
    low: [
      "love",
      "They let me hit the stone. It rang! Look, I’ve got a blister. Don’t tell anybody to fix it.",
    ],
    high: ["hate", "It’s so loud. They start before it’s light. When does it stop?"],
  },
  her: {
    trait: 1,
    low: [
      "hate",
      "There was a man on the other side of the gate, and they wouldn’t open it. He only wanted to go home.",
    ],
    high: ["love", "You can stop the whole river with one gate. One! I got to say when. I said not yet."],
  },
  hrm: {
    trait: 4,
    low: [
      "hate",
      "Nobody talks here. I said hello to an old man, and he shushed me. He was asleep, and he still shushed me.",
    ],
    high: [
      "love",
      "Nobody talks here. It’s wonderful. I read a whole scroll about a crocodile. Don’t tell anybody where I am.",
    ],
  },
  wst: {
    trait: 2,
    low: [
      "love",
      "The god moved. I saw it. He leaned, and everybody lay down, and I lay down, and I’m not even cross about my clean clothes.",
    ],
    high: [
      "hate",
      "I looked behind the god. There’s a man there, with a rope. Does everybody know about the man?",
    ],
  },
  sai: {
    trait: 3,
    low: [
      "hate",
      "There’s a girl my age who weaves until it’s dark. I gave her my lunch. She hid it. She didn’t eat it, she hid it.",
    ],
    high: [
      "love",
      "I swapped my sandals for a bracelet, and the bracelet for two goats. Where can I keep two goats?",
    ],
  },
  abd: {
    trait: 0,
    low: [
      "love",
      "I asked the priest if anybody’s ever come back. He said not so far. I like it here. Everybody’s so quiet.",
    ],
    high: [
      "hate",
      "I can hear them under the floor. Can I sleep next to you? Not because I’m frightened. Because you might be.",
    ],
  },
  edf: {
    trait: 1,
    low: ["hate", "The falcon’s got a string on its foot. I asked if it could go. Everybody laughed."],
    high: ["love", "The falcon ate a whole pigeon. It started with the head. I held the string!"],
  },
  ele: {
    trait: 4,
    low: [
      "love",
      "I can say hello in four languages. I can say something else in one of them, but I’m not allowed.",
    ],
    high: [
      "hate",
      "They keep asking who I am. They ask it in four languages. I don’t know what to say in any of them.",
    ],
  },
};

export const CHILD_AGAIN = {
  love: "They remembered me! They’d kept my cup. I told you that they would.",
  hate: "You said that we wouldn’t have to come back.",
};

export const CHILD_ANSWERS = {
  love: [
    {
      t: "Tell me all of it.",
      love: 7,
      mood: "pleased",
      text: "All of it? It’s quite long. Sit down. No, properly.",
    },
    {
      t: "Don’t get used to it.",
      love: -3,
      mood: "hurt",
      text: "I won’t. ... How long have we got, though?",
    },
  ],
  hate: [
    {
      t: "Then stay close to me.",
      love: 6,
      mood: "calm",
      text: "All right. But I’m not holding your hand. ... You can hold mine.",
    },
    { t: "You’ll have to get used to it.", love: -6, mood: "hurt", text: "Did you get used to it?" },
  ],
};

// What a leader says to a pharaoh who was once a child there.
export const REMEMBERS_CHILD = {
  love: "You slept on this floor once, Pharaoh. You were about so high, and you didn’t want to go home. We’ve all told that story ever since.",
  hate: "You came here once when you were small, Pharaoh. You cried on the quay. I’ve only told a few people. Well. It’s a small city.",
};
