// Three sides of every god, always the same three, because they belong to that god. Which of them drew somebody in is what
// differs, and nobody says it outright: `hint` is what a person says who came to the god for that side, and it never names
// him. Some hints would fit two gods, and that is meant. `people` is what a priest says about a whole city. `leans` is
// what sort of city takes to that side more readily. Where each side comes from is in ideas/hidden-gods/README.md.

export const GOD_FACETS = {
  bastet: {
    g: "Bastet",
    f: 1,
    sides: [
      {
        id: "home",
        leans: "gentle",
        hint: "I ask that everybody who went to sleep in my house should wake up in it, and I ask it with my hand on the door.",
        people:
          "They bring her their babies, Pharaoh, and they hold them up so that she can see them. A house with a cat in it sleeps better, and they believe that she’s in all of the cats at once.",
      },
      {
        id: "lioness",
        leans: "harsh",
        hint: "I ask for somebody with teeth to stand in front of me, because I’ve found that being good isn’t always enough.",
        people:
          "They remember that she was a lioness before she was a cat, Pharaoh. They don’t stroke her. They ask her to stand at the edge of the city at night, and they’re careful how they speak to her.",
      },
      {
        id: "feast",
        leans: "open",
        hint: "I don’t ask for much. I like the days when everybody sings, and nobody remembers in the morning who owed what to whom.",
        people:
          "It’s the feast that they love, Pharaoh. They talk about the last one until the middle of the year, and about the next one after that. I’ve never found out what they believe on the other days.",
      },
    ],
  },
  ptah: {
    g: "Ptah",
    sides: [
      {
        id: "maker",
        leans: "generous",
        hint: "I ask that my hands should know what they’re doing, and that what I leave behind me should be straight.",
        people:
          "They’re people who make things, Pharaoh, and he’s the one who made things first. They show him a good joint before they show it to whoever paid for it.",
      },
      {
        id: "ears",
        leans: "gentle",
        hint: "I only want to be listened to. I don’t need an answer, so long as I know that somebody has heard the end of the sentence.",
        people:
          "They come for his ears, Pharaoh. There are ears carved in the outer wall, as many as we had room for, and people stand there and whisper into the stone, and they go home lighter.",
      },
      {
        id: "truth",
        leans: "brave",
        hint: "I ask that whatever was said should turn out to be so, and that whoever lied about it should hear his own voice doing it.",
        people:
          "They call him the lord of truth here, Pharaoh. When two of them can’t agree, they come and say it again in front of him, and as a rule one of them doesn’t finish.",
      },
    ],
  },
  heryshef: {
    g: "Heryshef",
    sides: [
      {
        id: "banks",
        leans: "generous",
        hint: "I think about the water, and about who has it, and whether it will come as far as my own field this time.",
        people:
          "He rules the riverbanks, Pharaoh, and they live on one. They want to know that somebody has hold of the edge of the river, so that it stays where they put it.",
      },
      {
        id: "strength",
        leans: "brave",
        hint: "I ask to be strong enough. I’ve never asked for anybody else to be weaker, although it would come to the same thing.",
        people:
          "It’s his strength, Pharaoh. The young men lean on his gate with both hands before they’re married, and they say that it moved.",
      },
      {
        id: "lake",
        leans: "guarded",
        hint: "I like it best before anybody has got up, when the water hasn’t got a mark on it, and it might still be the first day.",
        people:
          "They come for the lake, Pharaoh. They say that he rose up out of the water before there was anywhere to stand, and they sit beside it for an hour at a time, and don’t like being spoken to.",
      },
    ],
  },
  thoth: {
    g: "Thoth",
    sides: [
      {
        id: "words",
        leans: "open",
        hint: "I ask to find the right word while the person is still in the room.",
        people:
          "They’re proud that he gave us writing, Pharaoh. Even those who can’t read bring him a broken pen, and they’ve taught their children to be quiet when somebody is writing.",
      },
      {
        id: "judge",
        leans: "brave",
        hint: "I ask that whoever sits between two people should be able to count, and shouldn’t be anybody’s cousin.",
        people:
          "They like it that he took nobody’s side, Pharaoh. When the gods quarrelled, he was the one who was sent for. They quarrel a good deal here, so I suppose that they feel at home with him.",
      },
      {
        id: "moon",
        leans: "guarded",
        hint: "I pray at night, when it’s easier to believe that things are being counted by somebody.",
        people:
          "They come after dark, Pharaoh, and they look up. He keeps the moon, and the days, and he knows how many each of us has got. They’ve never asked me to find out for them.",
      },
    ],
  },
  amun: {
    g: "Amun",
    sides: [
      {
        id: "king",
        leans: "brave",
        hint: "I ask for Egypt to win, and to be there when it does.",
        people:
          "He’s the king of the gods, Pharaoh, and they like to be on the side of a king. When the army goes out, they stand here and shout as if he were a little deaf.",
      },
      {
        id: "poor",
        leans: "gentle",
        hint: "I pray for those who have nobody to speak for them, because I was one of those once, or near enough to one.",
        people:
          "The poor love him, Pharaoh. They call him the vizier of those who have no vizier, and they say that he has never yet asked anybody for a present before he’d listen.",
      },
      {
        id: "hidden",
        leans: "devout",
        hint: "I don’t ask what he looks like. I stand where there’s a wind, and that’s usually enough for me.",
        people:
          "It’s that he can’t be seen, Pharaoh. They feel the wind on their faces and say that he’s in. The sailors never leave without it.",
      },
    ],
  },
  neith: {
    g: "Neith",
    f: 1,
    sides: [
      {
        id: "loom",
        leans: "generous",
        hint: "I think of everything as threads, and I ask that none of mine should be pulled out before I’ve finished.",
        people:
          "She weaves, Pharaoh, and so do they. They say that she takes the world off the loom each night and strings it again before morning, and they’re very patient with her about the bad days.",
      },
      {
        id: "bow",
        leans: "brave",
        hint: "I ask that my arm should be steady, and that I should see it before it sees me.",
        people:
          "They like the arrows, Pharaoh. She goes in front of soldiers and hunters, and opens the way for them. The women here shoot nearly as well as the men, and they say that it’s because of her.",
      },
      {
        id: "mother",
        leans: "devout",
        hint: "I ask her what she thinks. She was here before any of them, and I’ve always believed that one should ask the oldest person in the house.",
        people:
          "They say that she was there before the sun, Pharaoh, and that he’s her son. When the other gods couldn’t agree, they wrote to her. The old women here are very fond of that story.",
      },
    ],
  },
  osiris: {
    g: "Osiris",
    sides: [
      {
        id: "judge",
        leans: "harsh",
        hint: "I think about the scales. I ask that I should be able to say all of it, when the time comes, without looking at the floor.",
        people:
          "They think about the judgement, Pharaoh. They’ve learned the words by heart, everything that a person mustn’t have done, and I’ve seen them stop in the middle and go home and put something right.",
      },
      {
        id: "grain",
        leans: "generous",
        hint: "I ask for what goes into the ground to come up again. I don’t trouble him with anything else.",
        people:
          "He’s in the grain, Pharaoh. They bury him when they sow, and they cry a little, and then he comes up green. They’re farmers, and it seems quite reasonable to them.",
      },
      {
        id: "returns",
        leans: "gentle",
        hint: "There’s somebody whom I’d like to see again. I ask about that, and I don’t ask about much else.",
        people:
          "Everybody here has lost somebody, Pharaoh, and he’s the one who died and came back. They don’t come to be told that they’ll die. They come to be told about the other part.",
      },
    ],
  },
  horus: {
    g: "Horus",
    sides: [
      {
        id: "crown",
        leans: "devout",
        hint: "I pray for whoever wears the crown, because I believe that everything else hangs from it.",
        people:
          "They love him because he’s in you, Pharaoh. They say that every pharaoh is the falcon for as long as he lives. It does mean that they look at him rather hard in the bad years.",
      },
      {
        id: "harpoon",
        leans: "brave",
        hint: "I ask for something to be done about it. I know that one ought to ask for patience, and I’ve tried that too.",
        people:
          "It’s the fight that they love, Pharaoh. His father was wronged, and he didn’t let it rest until he’d put it right with a harpoon. There isn’t a family here without an old wrong of its own.",
      },
      {
        id: "eye",
        leans: "gentle",
        hint: "I ask that what was hurt should be whole again. It has happened once before, so it can’t be impossible.",
        people:
          "His eye was torn out, Pharaoh, and it was made whole. They bring their sick here, and they paint the eye on the boats and over the beds, and some of them do get better.",
      },
    ],
  },
  khnum: {
    g: "Khnum",
    sides: [
      {
        id: "wheel",
        leans: "gentle",
        hint: "I ask for a child to be made carefully, with nothing left out. After that it’s up to the rest of us.",
        people:
          "He makes everybody on his wheel, Pharaoh, and he does it out of the same mud. They bring him a lump of clay when there’s a child coming, in case he should be running short.",
      },
      {
        id: "flood",
        leans: "devout",
        hint: "I count the days until the water, and I ask for enough of it, and then I ask for it to stop.",
        people:
          "He opens the caves where the river sleeps, Pharaoh. In a good year they thank him, and in a bad year they stand on the steps and tell him how far down the water is, as though he might not have looked.",
      },
      {
        id: "gate",
        leans: "guarded",
        hint: "I ask that nothing should come past me that I haven’t seen. Somebody has to stand at the far end of things.",
        people:
          "He’s lord of the rapids, Pharaoh, and the rapids are the door of Egypt. They’ve lived beside that door for so long that they think of him as the man who has the key.",
      },
    ],
  },
  hathor: {
    g: "Hathor",
    f: 1,
    sides: [
      {
        id: "wine",
        leans: "open",
        hint: "I don’t ask for anything. I sing, and I have a cup of something, and I go home better than I came.",
        people:
          "She likes music and strong drink, Pharaoh, and so do they. They say that a person who has never been drunk for her has never really been introduced.",
      },
      {
        id: "birth",
        leans: "gentle",
        hint: "I ask for the women to come through it, and for the child to cry. I listen for that from two streets away.",
        people:
          "The mothers brought her here, Pharaoh. She stands by the bed. There’s hardly a woman in the city who hasn’t called her by name in the middle of the night.",
      },
      {
        id: "rage",
        leans: "harsh",
        hint: "I’m careful with my prayers. It has all been nearly finished once already, because somebody was laughed at.",
        people:
          "They haven’t forgotten what she did, Pharaoh. Ra sent her out against the people who had mocked him, and she liked it, and they had to make her drunk before she’d stop. These ones bring her red beer, and they don’t dance.",
      },
    ],
  },
  anubis: {
    g: "Anubis",
    sides: [
      {
        id: "wrappings",
        leans: "generous",
        hint: "I ask that it should be done properly at the end, by somebody who takes his time over it.",
        people:
          "It’s how he looked after a dead man, Pharaoh, when nobody had ever done it before. They think that you can tell everything about people from how they wrap somebody who can’t complain.",
      },
      {
        id: "graves",
        leans: "guarded",
        hint: "I ask that nobody should dig where he has no business to. People ought to be left where they were put.",
        people:
          "He keeps the graves, Pharaoh. They hear the jackals on the hill at night, and other people shut their windows, and these ones sleep better.",
      },
      {
        id: "hand",
        leans: "gentle",
        hint: "I ask for somebody to take my hand when I get there, because I’ve never been good at finding my way.",
        people:
          "He leads people in by the hand, Pharaoh. They aren’t afraid of him at all. They say that everybody else in the next world is waiting for you with a question, and he’s the only one who comes out to meet you.",
      },
    ],
  },
};

export const GODS = Object.keys(GOD_FACETS);
// The god of each city, by the number of the city that god comes from.
export const GOD_OF_HOME = [
  "bastet",
  "ptah",
  "heryshef",
  "thoth",
  "amun",
  "neith",
  "osiris",
  "horus",
  "khnum",
];
// These two have no city of their own. People love them everywhere.
export const EVERYWHERE = ["hathor", "anubis"];

// Real names often have a god in them, whom the parents chose: Petosiris is “the one whom Osiris gave”. The first that fits wins.
export const GOD_IN_NAME = [
  [/bast/i, "bastet"],
  [/ptah/i, "ptah"],
  [/khnum/i, "khnum"],
  [/djehut|thut/i, "thoth"],
  [/neith/i, "neith"],
  [/osiris|wennefer/i, "osiris"],
  [/hathor/i, "hathor"],
  [/amun|amen|imen/i, "amun"],
  [/hor(?!i\b)|^har/i, "horus"],
];
