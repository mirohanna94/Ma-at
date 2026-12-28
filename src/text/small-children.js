// Visits to a child too small to have a conversation. `from` and `to` are ages. Before they can talk, the other parent
// does it for them. Each answer has the love it earns, and what comes back.

const she = (child) => (child.f ? "she" : "he");
const She = (child) => (child.f ? "She" : "He");
const her = (child) => (child.f ? "her" : "him");

export const SMALL_CHILDREN = [
  {
    id: "hold",
    from: 0,
    to: 1,
    parent: 1,
    text: (child) =>
      `You can hold ${her(child)} if you sit down first. ${She(child)} was awake for most of the night, and so was I, and now ${she(child)} is looking at the lamp as though nothing had happened.`,
    a: [
      {
        t: (child) => `Hold ${her(child)}.`,
        love: 8,
        mood: "pleased",
        text: (child) =>
          `${She(child)} has got hold of your collar, and I wouldn’t try to take it back if I were you. Stay like that for a while. I’m going to close my eyes, but I’m not asleep.`,
      },
      {
        t: () => "I’m afraid that I’ll drop the baby.",
        love: 3,
        mood: "calm",
        text: (child) =>
          `Then stand there and talk, so that ${she(child)} gets to know your voice. It doesn’t matter what it’s about. You could tell ${her(child)} about the canals.`,
      },
    ],
  },
  {
    id: "steps",
    from: 1,
    to: 1,
    parent: 1,
    text: (child) =>
      `${She(child)} walked this morning, from the chest to the bed, and then sat down and was furious about it. I wanted you to see it before ${she(child)} gets used to it. Go over there and hold your hands out.`,
    a: [
      {
        t: (child) => `Kneel down and call ${her(child)}.`,
        love: 9,
        mood: "pleased",
        text: () =>
          "Four steps, and the last one was more of a fall, but I’m counting it. I don’t think that anybody else in Egypt has seen you on your knees today.",
      },
      {
        t: (child) => `Wait, and let ${her(child)} come by ${child.f ? "her" : "him"}self.`,
        love: 4,
        mood: "calm",
        text: (child) =>
          `${She(child)} is thinking about it. We may be here for some time, so you’d better sit down as well.`,
      },
    ],
  },
  {
    id: "hat",
    from: 2,
    to: 4,
    text: () => "Up! Up! ... Hat!",
    a: [
      { t: (child) => `Give ${her(child)} the hat.`, love: 8, mood: "pleased", text: () => "Pharaoh!" },
      { t: () => "That’s a crown, and it isn’t a hat.", love: 2, mood: "hurt", text: () => "Hat." },
    ],
  },
  {
    id: "bread",
    from: 2,
    to: 4,
    text: () => "I made you a bread. It’s for you. You have to eat all of it.",
    a: [
      {
        t: () => "Eat some of it.",
        love: 8,
        mood: "pleased",
        text: () => "You ate it! It was mud! You ate mud!",
      },
      {
        t: () => "I’ll put it in the store with the rest.",
        love: 5,
        mood: "calm",
        text: () => "With the real bread? Then I have to make lots more. I need more mud.",
      },
    ],
  },
  {
    id: "bald",
    from: 3,
    to: 4,
    text: () => "Why hasn’t that man got any hair?",
    a: [
      {
        t: () => "He’s a priest. He shaves it off for the god.",
        love: 6,
        mood: "calm",
        text: () => "Does the god want it? What does he do with it? Can he have mine?",
      },
      {
        t: () => "Not so loud. He can hear you.",
        love: 3,
        mood: "calm",
        text: () => "Can he hear me because he hasn’t got any hair?",
      },
    ],
  },
  {
    id: "night-river",
    from: 3,
    to: 4,
    text: () => "Where does the river go when I’m asleep?",
    a: [
      {
        t: () => "All the way down to the sea.",
        love: 6,
        mood: "pleased",
        text: () => "And then does it come back before I wake up? It must be tired.",
      },
      {
        t: () => "Come up on the roof and see.",
        love: 9,
        mood: "pleased",
        text: () => "It’s still going. It’s going in the dark. Doesn’t anybody tell it to stop?",
      },
    ],
  },
];
