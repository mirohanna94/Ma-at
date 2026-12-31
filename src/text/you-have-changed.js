// What people say once the pharaoh has become somebody else by what he does (src/rules/noticed.js). One pair for each of the
// five sliders, in their order. The first of a pair is for turning brave, gentle, devout, generous or open, and the second
// for turning timid, harsh, doubting, grasping or guarded.

// In the news. They begin with "They’re saying", so that they stay out of the pharaoh's own book.
export const TALK = [
  [
    "They’re saying in the camp that the pharaoh has stopped looking for the safe way round, and the young soldiers are pleased about it.",
    "They’re saying in the camp that the pharaoh would rather pay than fight now, and that it didn’t use to be so.",
  ],
  [
    "They’re saying at the palace gate that people come out of the court alive these days, even when they were sure that they wouldn’t.",
    "They’re saying at the palace gate that it’s better to settle a quarrel at home now than to let the pharaoh hear about it.",
  ],
  [
    "They’re saying in the temples that the pharaoh means it when he prays, and the old priests have begun to stand up straighter.",
    "They’re saying in the temples that the pharaoh looks at the god the way other people look at a wall.",
  ],
  [
    "They’re saying in the markets that the pharaoh’s hand is open, and people who never asked for anything are thinking about what they need.",
    "They’re saying in the markets that whatever goes into the pharaoh’s stores doesn’t come out again.",
  ],
  [
    "They’re saying at the harbour that you can tell the pharaoh a thing to his face now, and he’ll tell you one back.",
    "They’re saying at the harbour that nobody knows what the pharaoh is thinking any more, and that it’s wiser not to guess.",
  ],
];

// Said by the wife or husband, who hardly ever says "Pharaoh".
export const CLOSEST = [
  [
    {
      mood: "afraid",
      text: "You used to lie awake before anything dangerous, and I’d hear you turning over. Now you sleep, and I’m the one who lies there. I’m proud of you, and I’d like you to know that it isn’t easy to be proud of somebody at that hour of the night.",
    },
    {
      mood: "hurt",
      text: "You’ve begun to ask what might go wrong before you ask anything else. I’m not complaining, because I want you to live to be old. But everybody in this house has started to do it too, and I wondered whether you’d noticed.",
    },
  ],
  [
    {
      mood: "pleased",
      text: "One of the kitchen girls dropped a whole tray today when you walked past, and she told me that she wasn’t even frightened. A while ago she’d have hidden for a week. You’ve grown softer, and I think that everybody in this house has slept better for it.",
    },
    {
      mood: "afraid",
      text: "The servants stop talking when they hear your sandals now. I thought at first that they were being polite. I’ve known you for a long time, and I don’t remember that you used to be somebody whom people listened for.",
    },
  ],
  [
    {
      mood: "calm",
      text: "I saw you this morning when you thought that nobody was there, and you were speaking to the god as if he’d answered you. You never used to do that. I went away again quietly, because it didn’t seem to be meant for me.",
    },
    {
      mood: "hurt",
      text: "You said the words at the offering this morning, and you said all of them, and I don’t believe that you meant one. I won’t tell anybody. But I was standing next to you, and I’d like to know when it happened.",
    },
  ],
  [
    {
      mood: "pleased",
      text: "Do you know that you’ve started to give things away before people have finished asking for them? The steward goes about looking as if he’d been robbed. I like it. I only hope that you’ll keep a roof on for the rest of us.",
    },
    {
      mood: "hurt",
      text: "You counted the cups after supper. I don’t think that you knew you were doing it. There was a time when you’d have sent our guests home with them, and I’ve been trying to remember when that stopped.",
    },
  ],
  [
    {
      mood: "pleased",
      text: "You told me what you were worried about yesterday, and I hadn’t even asked. I didn’t say anything then, in case you noticed that you were doing it and stopped. I’d like it very much if you went on.",
    },
    {
      mood: "hurt",
      text: "I had to hear from the cook what you’d decided this week. You used to tell me such things yourself, while you were taking your sandals off. I expect that you’ve got your reasons, and I expect that you won’t tell me those either.",
    },
  ],
];
