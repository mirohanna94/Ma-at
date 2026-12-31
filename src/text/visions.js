// The night when the pharaoh is shown another oath, and what people say about it. The rules are in src/rules/visions.js.
// The names are those of the oaths in oaths.js.

// What he sees, by the oath it's about. He tells it himself. `closer` is a choice in the dream, and `saw` what comes of it.
export const VISIONS = {
  warrior: {
    text: "I was standing at a well, a long way south, and there were old soldiers sitting all round it. They had our shields, but of a kind that nobody has made since my grandfather’s time. One of them stood up to give me his place. He said that they’d been left there to wait for the rest of the army.",
    closer: "Ask him how long they’ve been waiting.",
    saw: "He said that he’d stopped counting when the water went bad. Then he asked me, quite politely, whether I was the rest of the army.",
  },
  pious: {
    text: "I was in the temple, and all the gods were sitting at one long table. The dishes were set out in front of them, and there was nothing in any of them. They weren’t angry. They went on passing the empty dishes along to each other, and saying thank you.",
    closer: "Look at what you’re carrying.",
    saw: "I had a loaf under my arm, and I’d had it there the whole time. The one at the end of the table had seen it, and he was too polite to mention it.",
  },
  giver: {
    text: "I was walking beside the river, and there wasn’t any water in it. A little girl was sitting out in the middle, in the mud, with a bowl in front of her. I asked her what she was waiting for, and she said that somebody had promised her.",
    closer: "Ask her who promised.",
    saw: "She looked at me for a long time before she answered. She said that she’d never heard the name, but that whoever it was had worn a hat like mine.",
  },
  builder: {
    text: "I was out in the desert, and there was a face in the sand, a stone one, as big as a house, and the sand had come up as far as its chin. It asked me whose face it was. I said that I didn’t know, and it said that nobody did any more, but that it had once been somebody like me.",
    closer: "Look back at the way you came.",
    saw: "I wanted to show it something with my name on it. There was only the line of my own footprints, and the sand was already filling them in.",
  },
};
export const WAKES = "I woke up before it was light, and I was saying something aloud, over and over.";
export const ACCEPT = { t: "Swear it, in front of the court.", sub: "Your old oath is set aside" };
export const REFUSE = {
  t: "I’ve already sworn, and I’ll keep to it.",
  sub: "Your oath stays as it is",
  text: "I said it into the dark, and nobody answered. After a while I heard the first of the bakers going down to light the ovens, and I got up.",
};
// Only somebody who hardly believes would say this. It leaves the old oath as it is.
export const SUPPER = {
  t: "It was something that I ate.",
  sub: "Your oath stays as it is",
  text: "It was the figs, I should think, Pharaoh. I’ve had very long conversations myself after figs. Have them at midday from now on, and you’ll sleep like anybody else.",
};

// In the morning, from whoever had counted on the old oath. `answers` are what the pharaoh can say to that.
export const DROPPED = {
  warrior: {
    who: "general",
    text: "The captains have been told, Pharaoh. I told them myself, because I didn’t want them to hear it from the kitchens. They’d been getting ready to go south, and two of them had already said goodbye to their families. What shall I tell them that it was for?",
    answers: [
      {
        t: "Tell them what I saw.",
        text: "They’ll take that better than you’d think, Pharaoh. There isn’t a soldier in the camp who hasn’t turned back from a road at some time because of a dream.",
      },
      {
        t: "Tell them that I was wrong to promise it.",
        honest: 1,
        text: "I’ve never had to carry that message before, Pharaoh, from anybody. I think that I’ll say it exactly as you did.",
      },
    ],
  },
  pious: {
    who: "priest",
    text: "I’d had your oath painted on the wall beside the god’s table, Pharaoh, and the last sign was finished yesterday. The painter has asked me whether he should begin to scrape it off. I said that I’d come and ask you first.",
    answers: [
      {
        t: "It was shown to me in the night. It isn’t my doing.",
        text: "Then it isn’t for me to argue with, Pharaoh. I’d only have liked somebody to mention it to me before I paid the painter.",
      },
      {
        t: "Leave it on the wall. I meant it when I said it.",
        honest: 1,
        text: "I know that you did, Pharaoh. I was standing next to you. I’ll tell him to put his scraper away.",
      },
    ],
  },
  giver: {
    who: "folk",
    text: "They’ve told us at the gate that you’ve sworn something else now. I’d told my whole street about the first one, and I had to tell them twice, because they didn’t believe me. I don’t know what I’m going to say to them today.",
    answers: [
      {
        t: "Tell them that I had a dream.",
        text: "My neighbour has dreams. She sold her goat because of one. ... It did turn out well, I’ll say that. It was a terrible goat.",
      },
      {
        t: "I’ll still feed them, whether I’ve sworn it or not.",
        honest: 1,
        text: "I’ll tell them that, then. I liked it better when it was sworn, if you don’t mind me saying so. But I’ll tell them.",
      },
    ],
  },
  builder: {
    who: "vizier",
    text: "The masons have put down their measuring cords, my lord. The oldest of them had worked out that he’d be sixty-one when your second monument was finished, and he’s asked me what he ought to be sixty-one for now.",
    answers: [
      {
        t: "Tell him what I saw.",
        text: "I did try, my lord. He says that he’s had the same dream himself, and that in his the thing was finished.",
      },
      {
        t: "I know that I’ve let him down. Find him some other work.",
        honest: 1,
        text: "I’ll tell him both of those things, my lord, and in that order. I think that the first will matter more to him.",
      },
    ],
  },
};

// Months later, once he has sworn the new one.
export const LATER_SWORN = {
  warrior: {
    who: "general",
    mood: "calm",
    text: "An old man walked into the camp last night, Pharaoh, carrying one of those shields that you only see on tomb walls. It was his grandfather’s. He’s heard about the well in your dream, and he’d like to know whether you saw somebody there with half an ear.",
    answers: [
      {
        t: "I did. He was the one who gave me his place.",
        did: "You told an old man that you’d seen his grandfather in a dream",
        tags: { mercy: 1, truth: -1 },
        text: "I told him so, Pharaoh, and he had to sit down. He’s left the shield with us. He says that it ought to go south with whoever goes.",
      },
      {
        t: "I don’t remember their faces.",
        text: "He thought that you mightn’t, Pharaoh. He says that it’s very dark down there by the well, and that he’s had the same trouble himself.",
      },
    ],
  },
  pious: {
    who: "priest",
    mood: "calm",
    text: "People have begun to bring a little more than they used to, Pharaoh, and they put it down rather quickly and go. One woman told me that she’d heard about the gods passing empty dishes round the table, and that she hadn’t been able to enjoy her own supper since.",
    answers: [
      {
        t: "Give it to the poor, once the gods have had it.",
        did: "You had the gods’ bread taken out to the poor in the evening",
        tags: { bread: 1, gods: 1 },
        text: "That’s how it was always meant to go, Pharaoh. The gods have the good of it first, and then somebody eats it. We’d got into the habit of forgetting the second half.",
      },
      {
        t: "Good. The dishes ought to be full.",
        text: "They are, Pharaoh. I’ve had to send out for more dishes.",
      },
    ],
  },
  giver: {
    who: "folk",
    mood: "pleased",
    text: "There are little girls sitting in the mud with bowls, all the way along from the harbour. It’s a game that they’ve made up. One of them is you, in a hat made of reeds, and she has to guess which of the bowls has got something in it.",
    answers: [
      {
        t: "What happens if I guess wrong?",
        text: "Then you have to sit in the mud, and somebody else gets the hat. My daughter says that nobody has ever kept it for long.",
      },
      {
        t: "Go and fill all the bowls.",
        cost: { grain: 1 },
        did: "You filled the bowls of children who were playing at being hungry",
        tags: { bread: 2 },
        text: "All of them? ... They’ll think that it’s part of the game, and they’ll never play at anything else again.",
      },
    ],
  },
  builder: {
    who: "vizier",
    mood: "calm",
    text: "Half of a village on the edge of the desert has been out digging, my lord. They’ve heard about the face that you saw in the sand, and they’d like to be the ones who find it. So far they’ve got a wall, a great many pots, and a boat, which nobody can explain.",
    answers: [
      {
        t: "Let them dig.",
        text: "They’d have gone on in any case, my lord. They’ve told me that it’s only the chin they’re looking for, and that everything will be easy after that.",
      },
      {
        t: "It was a dream. Send them home to their fields.",
        text: "I’ve told them so, my lord. They asked me whether you’d happened to see which way it was facing.",
      },
    ],
  },
};

// Months later, if he kept to the old one.
export const LATER_KEPT = {
  warrior: {
    who: "general",
    mood: "pleased",
    text: "Somebody in the camp has found out that you were shown another oath, Pharaoh, and that you wouldn’t take it. I haven’t mentioned it to them. But they’ve begun to march in step when they go past your window, and I’ve never been able to get them to do that.",
    answers: [
      {
        t: "Who told them?",
        text: "Whoever brings your washing water, I should think, Pharaoh. You talk in your sleep, and I’m told that you’re loudest when you’re refusing somebody.",
      },
      { t: "Tell them that I noticed.", text: "They’ll be unbearable, Pharaoh. I’ll tell them tonight." },
    ],
  },
  pious: {
    who: "priest",
    mood: "calm",
    text: "You were asked for something else in the night, Pharaoh, and you said that you’d already given your word. I’ve been turning that over ever since. I wonder whether somebody only wanted to see if you would.",
    answers: [
      {
        t: "And if it was meant?",
        text: "Then I expect that you’d have been asked twice, Pharaoh. I had to be asked four times before I came here.",
      },
      {
        t: "Then I hope that I’ve passed.",
        text: "The lamp burned quite straight all night, Pharaoh. I don’t know what else you’d want him to say.",
      },
    ],
  },
  giver: {
    who: "folk",
    mood: "pleased",
    text: "My aunt washes the sheets up here, and she says that you called out in the night that you’d already sworn. I’ve told my street. They’ve all decided that it was about us.",
    answers: [
      {
        t: "It was about you.",
        text: "I’ll tell them. They were going to believe it whatever you said, but they’ll be glad to have been right.",
      },
      {
        t: "Your aunt ought to be quiet about what she hears.",
        text: "She is, mostly. You should hear what she hasn’t told me.",
      },
    ],
  },
  builder: {
    who: "vizier",
    mood: "pleased",
    text: "The masons know that you were shown something else in the night, my lord, and that you told it you were busy. I don’t know who told them. The oldest of them has carved you a very small chair, and he’d like you to have it.",
    answers: [
      {
        t: "Why a chair?",
        text: "It’s for when the second monument is finished, my lord. He’s worked out how old you’ll be as well.",
      },
      {
        t: "Thank him for me.",
        text: "I already have, my lord. He said that it was only a piece that was left over.",
      },
    ],
  },
};
