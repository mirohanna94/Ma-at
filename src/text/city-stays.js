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
    "Everybody at home wanted to come with us, Pharaoh, and there was only room on the boat for one more. I left it to you to choose, and I hid until you had.",
    "I’ve been told that I’m to keep an eye on whoever you’ve brought with you, Pharaoh, so I’d better write it down. Who came?",
  ],
  first: [
    "We have about three weeks here, Pharaoh, if we don’t want to miss the good wind home. Where would you like to begin?",
    "They’ve given us beds for three weeks, Pharaoh, and they’ve also given us a goat. I haven’t liked to ask what the goat is for. Where would you like to go first?",
  ],
  later: [
    "I’ve written down everything that happened, Pharaoh, except for the part with the ladder, which I thought that you’d rather I left out. Where shall we go next?",
    "They’ve stopped sweeping the road in front of you, Pharaoh, and I think that it’s because they’ve got used to you. I’d call that a good sign. Where to now?",
    "The children here have begun to follow us about, Pharaoh, and one of them walks just the way that you do. I haven’t liked to mention it to her. Where would you like to go next?",
  ],
  over: [
    "That’s our three weeks gone, Pharaoh. The boat is ready for you, and somebody from the city has been down there and washed it.",
    "The crew are all sitting on their oars, Pharaoh. They haven’t said anything to me about going home. They only look up, all together, whenever I walk past.",
  ],
  again: [
    "Then we’ll stay for another month, Pharaoh. I’ll go down and tell the crew, and I think that I’ll tell them from the bank and not from the boat.",
  ],
  suspects:
    "If you say a name, Pharaoh, then everybody in the city will have heard it by supper, and there’ll be no taking it back. So I’d be sure of it first.",
};

// The boatmen at each quay, by city id.
export const QUAY_SAYS = {
  bub: "It’s wine that comes in here, and it’s empty jars that go out. The one thing we don’t load is cats. A man tried to take six of them to Men-nefer last year, and the cats were all back here by the evening, and he had to go home in somebody else’s boat.",
  mem: "It’s stone here, Pharaoh, and it always has been. My father loaded stone on this same quay, and he was a tall man when he began, and my mother used to say that we’d measure him again when he stopped.",
  her: "Everybody who’s on the river has to stop here, Pharaoh, whether they want to or not, because of the gate. I’ve seen the rudest men in Egypt tie up at this post, and look at that gate, and ask me how my children are.",
  hrm: "They load the new papyrus here for the whole of Egypt, Pharaoh, and ten years later I see it all come home again, covered in writing. I can’t read, so I couldn’t tell you whether it was worth the journey.",
  wst: "That long boat is for the god, Pharaoh, and the ones beside it are for the priests, and the small one at the end with the hole in it is for everybody else. We take turns with the hole.",
  sai: "I load linen, Pharaoh, and I’ve loaded it for twenty years. Now and then there’s a bale of it that takes four men to lift. I’ve never asked why, and I notice that you’re not asking either.",
  abd: "Most of the people who come to this quay are lying down when they get here, Pharaoh. It’s quiet work and I’ve grown fond of it. In all my time nobody has ever sat up and complained about how I tied the boat.",
  edf: "We could sink an enemy ship from where you’re standing, Pharaoh, and we practise it every new moon. No enemy ship has ever come. We’d be very sorry now if one of them came and it turned out to be friendly.",
  ele: "Gold comes through here, and granite, and ivory, and once it was a giraffe. It stood up the whole way in a very small boat, and it looked at me over everybody’s heads. That was nine years ago, and I still think about it.",
};

// Somebody who works in the leader's house, talking to a stranger. It's the truth, whatever the leader's face says.
export const STREETS_SAY = {
  start:
    "Nobody stands up when you come in, because nobody knows you. A woman moves along the bench to make room, and somebody hands you a cup.",
  leader: [
    [
      "“I wash the plates up at the big house, so I see how things are when the guests have gone. The leader drinks to the pharaoh every single night, even with the door shut and nobody there to hear it. I think that it must be real.”",
      "“My sister is a maid up at the big house. She says that the leader keeps all of the pharaoh’s letters in a box, and that there’s one kind one, and that it has been read so often that it’s coming apart.”",
    ],
    [
      "“I wash the plates up at the big house, and I hear most of what they say at supper. I couldn’t tell you what the leader thinks about the pharaoh, because it never comes up. They mostly talk about their teeth.”",
      "“My sister is a maid up at the big house. She says that the leader likes the pharaoh well enough, and likes the pharaoh best at about this time of year, when there’s no wind to bring the boat.”",
    ],
    [
      "“I wash the plates up at the big house. You ought to hear the leader do the pharaoh’s voice after supper. They laugh until somebody has to go outside. ... It’s a strange thing, but you sound a little like it yourself.”",
      "“My sister is a maid up at the big house. She says that when anybody mentions the pharaoh, the leader looks round to see whether the door is shut, and then says what I’m not going to repeat in front of people I don’t know.”",
    ],
  ],
  more: "And what do you think of the pharaoh yourself?",
  people: [
    "I named my donkey after the pharaoh, so you can work it out for yourself. It’s the best donkey that I’ve ever had. I wouldn’t have given that name to the other one.",
    "I’ve never met the pharaoh, so I can only go by the bread. It’s been about the same size for as long as I can remember, and I suppose that somebody must be seeing to it.",
    "I think that somebody ought to tell the pharaoh what a loaf of bread costs now. You’re wearing good shoes, friend, so perhaps you’re the kind of person who gets let in. You could tell them for us.",
  ],
  beer: "Pay for everybody’s beer.",
  thanked:
    "Somebody has paid for the whole room, and nobody will tell me who it was. I’ve been coming here since I was a boy, and that has happened once before, and that time it was a mistake.",
};

// How a child takes to each city, from one of their five traits (see docs/STATE.md). `low` is somebody with 0 or 1.
export const CHILDREN_SAY = {
  bub: {
    trait: 4,
    low: [
      "love",
      "There were cats on the beds, and nobody chased them off! And I danced with a lady who hasn’t got any teeth, and she said that I was the best one all night. Can’t we just live here?",
    ],
    high: [
      "hate",
      "Everybody here wants to touch my hair. I started to count them, so that I’d have something to do, and it’s forty-one people now, and one of them did it twice.",
    ],
  },
  mem: {
    trait: 0,
    low: [
      "love",
      "They let me hit the stone, and it rang like a bell! Look, I’ve got a blister on my hand from it. You mustn’t tell anybody, because they’ll want to put something on it.",
    ],
    high: [
      "hate",
      "They start hitting things before it’s even light, and they don’t stop when it’s dark. I put my head under two pillows and I could still hear it. When are we going home?",
    ],
  },
  her: {
    trait: 1,
    low: [
      "hate",
      "There was a man on the other side of the gate, and he only wanted to go home, and I could see his house from where we were. They wouldn’t open it for him. I asked them to, and they laughed.",
    ],
    high: [
      "love",
      "You can stop the whole river with one gate! They let me be the one who said when it should open. All the boats were waiting and looking at me, so I said not yet.",
    ],
  },
  hrm: {
    trait: 4,
    low: [
      "hate",
      "Nobody ever talks here. I said good morning to an old man, and he told me to be quiet, and then I saw that he was asleep. He told me to be quiet in his sleep.",
    ],
    high: [
      "love",
      "Nobody ever talks here, and it’s wonderful. I found a scroll that was all about one crocodile, and I read it right to the end. Please don’t tell anybody where I am.",
    ],
  },
  wst: {
    trait: 2,
    low: [
      "love",
      "The god moved! I saw him do it. He leaned over towards us, and everybody lay down in the road, so I did too, and I don’t even mind about my clothes.",
    ],
    high: [
      "hate",
      "I went round to look behind the god, and there’s a man in there with a rope. Do all those people know about the man? Is it all right if I don’t tell them?",
    ],
  },
  sai: {
    trait: 3,
    low: [
      "hate",
      "There’s a girl here who’s the same age as me, and she has to weave until it’s dark. I gave her my lunch. She didn’t eat it, she hid it in her dress, and when I asked her why, she said that it was for the others.",
    ],
    high: [
      "love",
      "I swapped my sandals for a bracelet, and then I swapped the bracelet for two goats! The man said that I was the hardest person he’d dealt with all year. Where can I keep two goats?",
    ],
  },
  abd: {
    trait: 0,
    low: [
      "love",
      "I asked the priest whether anybody has ever come back from being dead, and he thought about it, and he said that nobody had so far. I like it here. They answer you properly.",
    ],
    high: [
      "hate",
      "I can hear them moving under the floor at night. Could I sleep in your room? I’m not frightened, but I thought that you might be, and then there’d be two of us.",
    ],
  },
  edf: {
    trait: 1,
    low: [
      "hate",
      "The falcon has a string tied to its foot. I asked them whether it could fly about for a while and then come back, and they all laughed as if I’d made a joke.",
    ],
    high: [
      "love",
      "I held the falcon’s string while it had its dinner, and it ate a whole pigeon! It started with the head. The man said that most children cry.",
    ],
  },
  ele: {
    trait: 4,
    low: [
      "love",
      "I can say good morning in four languages now! I can say something else in one of them too, but the boatman told me never to say it to you.",
    ],
    high: [
      "hate",
      "They all keep asking me who I am, and they ask it in four languages. I didn’t know what to say in any of them, so I went and sat in the boat.",
    ],
  },
};

export const CHILD_AGAIN = {
  love: "They remembered me! They’d kept my cup for me on the shelf, and nobody else has been allowed to use it. I told you that they would.",
  hate: "You said to me last time that we wouldn’t have to come back here. I remember it, because I asked you twice.",
};

export const CHILD_ANSWERS = {
  love: [
    {
      t: "Tell me all of it.",
      love: 7,
      mood: "pleased",
      text: "All of it? It’s quite long, so you’ll have to sit down. No, not like that, you have to sit as if you’re going to stay there.",
    },
    {
      t: "Don’t get used to it.",
      love: -3,
      mood: "hurt",
      text: "I won’t, then. ... How many days have we got left, though?",
    },
  ],
  hate: [
    {
      t: "Then stay close to me.",
      love: 6,
      mood: "calm",
      text: "All right, but I’m not going to hold your hand, because people would see. You can hold mine if you like.",
    },
    {
      t: "You’ll have to get used to it.",
      love: -6,
      mood: "hurt",
      text: "Is that what you did, when you were small? Did it work?",
    },
  ],
};

// What a leader says to a pharaoh who was once a child there.
export const REMEMBERS_CHILD = {
  love: "You slept on this floor once, Pharaoh, when you were about as high as that table, and in the morning you held on to the door and wouldn’t be taken home. We’ve all been telling that story ever since, and now I’ll be able to tell it to you.",
  hate: "You came here once when you were small, Pharaoh, and you cried on the quay until they turned the boat around. I’ve only ever told a few people about it. But it’s a small city, and I believe that they’ve told the rest.",
};
