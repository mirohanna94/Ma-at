// What a high priest does once he has turned against the pharaoh, and how anybody can tell.
// Padiamun becomes whoever is high priest now. Where there is a choice of lines, the words name an end of one of the five
// sliders (see rules/sliders.js), and the priest gets the line for the slider he is furthest along.

// Small signs of a thief. None of them says who.
export const THIEF_SIGNS = [
  "The gold that you sent for the god’s doors was weighed again at Thebes, and it weighed less than it did when it left here.",
  "Padiamun has a new boat. He says that it was a gift, but nobody at the harbour can say who gave it to him.",
  "One of your gold bowls is missing from the temple, and somebody has put a wooden one in its place and painted it yellow.",
  "The temple accounts came late this season, and the page about the gold had been written out again in a different hand.",
];

export const THIEF_FOUND =
  "My people didn’t find any weapons, Pharaoh, but they did find out why Padiamun won’t let the servants move his bed. The frame is hollow, and there are {gold} deben of your gold inside it. He’s been keeping back a little of what you send to the god ever since he turned against you.";

export const THIEF_ASKS = {
  why: {
    t: "What does he want with it?",
    any: "I don’t think that he wants it for anything, Pharaoh. He could have bought a house with it by now and he hasn’t spent any of it, so I believe that he only likes to know that it’s there.",
    devout:
      "He’s kept an account of every piece, Pharaoh, and at the top of it he’s written that it belongs to Amun. I think he’s persuaded himself that he isn’t stealing at all, because he believes that the god can’t trust you with it any more.",
    gentle:
      "Some of it has already gone to the families who live behind the temple, Pharaoh, because my people found two women there who’d been paid in gold for a day’s washing. I expect that he tells himself it’s all for them, although most of it is still in the bed.",
    timid:
      "He’s afraid of you, Pharaoh. He’s been asking the boatmen what it costs to live in Byblos, and I think he wants enough to leave on if you ever send soldiers for him.",
    harsh:
      "He told a man whom he trusts that you’d only waste it, Pharaoh, and that a temple ought to have something put by for when you’re gone. He didn’t sound as if he expected to wait very long.",
  },
  sure: {
    t: "Are you certain that it’s mine?",
    any: "Yes, Pharaoh. Your treasury puts its mark on each piece, and he hasn’t melted them down. My girl counted them twice while she was making the bed, and then she put them back exactly as they were, so he doesn’t know that anybody has been there.",
  },
};

export const THIEF_SHAMED = {
  any: "We carried the bed out through the front of the temple in the middle of the day, Pharaoh, so that everybody could see what was in it. Padiamun told the crowd that he’d never known the frame was hollow, and there were some who laughed at him.",
  devout:
    "We carried the bed out through the front of the temple, Pharaoh, and Padiamun walked beside it and told the crowd that we were robbing the god. A few of them believed him until they saw your treasury’s mark on the gold.",
  timid:
    "We carried the bed out in front of everybody, Pharaoh, and Padiamun had shut himself in the storeroom before we reached the gate. His own servants had to talk to him through the door until he came out.",
};
export const THIEF_WARNED =
  "It’s all back in your treasury, Pharaoh, and I had them leave the bed open so that he’d know somebody had been there. He hasn’t said a word about it to anybody. But he’s begun to count things in front of witnesses, so I think that he’ll be careful for a while.";
export const THIEF_BOUGHT =
  "I told him that you hoped he was sleeping well, Pharaoh, and he understood me at once, because he sat down. Since then he’s told four different people what a good pharaoh you are. I’d expect that to last for as long as he believes you might change your mind.";

// Before the festival, there are only hints.
export const PREACHER_SIGNS = [
  "They’ve changed the morning hymn at Thebes, and the verse that used to have your name in it has been left out.",
  "Padiamun has been praying for Egypt in the street, where everybody can hear him, and he prays longest for you.",
  "A boy at the temple gate asked one of your scribes whether it’s true that the god has stopped listening to you, because that’s what he’d been told.",
];

export const PREACHER_WATCHED = {
  any: "My people didn’t find any weapons, Pharaoh. What they found is that Padiamun has written a speech for the festival, and he walks up and down at night and practises it. It’s about what becomes of Egypt when the god turns away from a pharaoh, and I’m sorry to say that he believes it.",
  harsh:
    "My people didn’t find any weapons, Pharaoh, but Padiamun has written a speech for the festival, and your name is in it eleven times. He means to tell the crowd that the god has turned away from you, and that they shouldn’t obey you until he turns back.",
  gentle:
    "My people didn’t find any weapons, Pharaoh. Padiamun has written a speech for the festival that says the god has turned away from you, and he cries when he practises it. I think that he’d be glad if somebody gave him a reason not to make it.",
};

export const SERMONS = {
  first: {
    any: "They carried the god’s boat out for the festival today, Pharaoh, and halfway down the road it stopped, with all of Thebes looking on. Padiamun put his ear against it and listened for a long time. Then he told the crowd that Amun wouldn’t go any further for your sake.",
    harsh:
      "They carried the god’s boat out for the festival today, Pharaoh, and Padiamun had them set it down in the middle of the road. He told all of Thebes that Amun wouldn’t be carried through the city of a pharaoh like you, and that any man who served you gladly should be ashamed of it.",
    gentle:
      "They carried the god’s boat out for the festival today, Pharaoh, and it stopped halfway down the road. Padiamun was in tears when he told the crowd that Amun had turned away from you, and he asked them all to pray that you’d find your way back. I think that it did you more harm than if he’d shouted.",
  },
  again: {
    any: "It’s happened again, Pharaoh. The god’s boat had hardly left the temple when it turned round and went back inside, and Padiamun told the crowd that the reason was the same as before. He didn’t say your name this time, because he didn’t need to.",
  },
};

export const SERMON_ASKS = {
  crowd: {
    t: "Did the people believe him?",
    any: "Most of them did, Pharaoh. They’ve known him for years, and they only see you when you come up the river. I heard one woman say that you ought to come and ask the god yourself, and the people round her agreed.",
  },
  heart: {
    t: "Does he believe it himself?",
    any: "I couldn’t tell, Pharaoh. I’ve seen the men who carry that boat, and I know that they stop when he touches the pole. But I’ve also seen him pray when he thought that he was alone.",
    open: "He does, Pharaoh. I asked him afterwards, and he told me the whole of it without lowering his voice. He says that he’d tell you the same thing if you sent for him.",
    guarded:
      "I asked him, Pharaoh, and he told me that a priest only repeats what he hears. Then he wanted to know who had sent me to ask, so I don’t believe that I had the truth from him.",
  },
};

export const TABLES_FILLED = {
  any: "He walked round the tables twice, Pharaoh, and then he told the people nearest to him that the god might have been answered. It isn’t what he said on the day of the festival, but a good many of them heard it.",
  grasping:
    "He counted everything as it was carried in, Pharaoh, and he told the crowd that the god was satisfied. I noticed that several of the geese never reached the god’s table, and I don’t think that I was the only one who saw where they went.",
};
export const BOAT_MOVED =
  "You put your own shoulder under the pole, Pharaoh, and when the crowd saw it, so many of them came to help you that the boat went all the way to the river. Padiamun could only walk behind it. People are saying now that the god was waiting to be asked by you.";
export const BOAT_STUCK =
  "The men at the other poles didn’t lift, Pharaoh, so you carried it four steps and then had to set it down. The people were kind to you about it, and several of them brought you water. But they’ll remember that it didn’t move.";
export const LET_HIM_TALK =
  "Then we’ll leave him alone, Pharaoh. I only hope that you’re right, because he’ll be standing in the same place at the festival next year, and by then they’ll all have heard it from one another.";

// One who won’t steal, preach or plot would sooner go home.
export const ASKS_TO_GO = {
  any: "I’ve come to ask you to let me go home, Pharaoh. I can’t serve you gladly any more, and I don’t think that a man should stand in front of the god every morning and pretend. There are others at the temple who know the work as well as I do.",
  timid:
    "I’ve been trying to say this to you since the last new moon, Pharaoh, and each time I’ve gone home again. I’m not happy here, and I’m afraid of what happens to people who aren’t happy here. Would you let me go back to my village, if I promise never to speak about you?",
  gentle:
    "I don’t want to be angry with you, Pharaoh, but I find that I am, and it’s been going on for so long that I say the prayers badly. I’d like to go home before it turns into something worse. I wouldn’t say anything against you there.",
  open: "I’d sooner tell you this to your face than have you hear it from your spymaster, Pharaoh. I’ve stopped believing in what you’re doing, and I won’t work against you, but I can’t work for you either. I’m asking you to let me go.",
};
export const WHY_GO = {
  t: "What have I done, that you want to leave?",
  any: "You must know some of it, Pharaoh, because I’ve seen you look at me when these things were being decided. It wasn’t one day or one order. I used to go home and defend you to my family, and at some point I noticed that I’d stopped.",
};
export const LET_GO =
  "Thank you, Pharaoh. I’ll tell them at Thebes that I asked for this myself, because otherwise they’ll make up a reason. I’ve left the keys with the doorkeeper, and I’ve shown one of the others where the roof leaks.";
export const ASKED_TO_STAY =
  "Nobody has asked me what I thought for a long time, Pharaoh. I’ll stay until the next flood, then, and I’ll tell you when I think that you’re wrong, if you’ll really listen to it. If it’s no better by then, I’ll come and ask you again.";
export const TOLD_TO_STAY =
  "Then I’ll stay, Pharaoh, because you’ve ordered it. I’ll see that the work is done. I can’t promise you anything more than that.";
