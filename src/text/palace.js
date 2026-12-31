// The places in the palace, and what you find there before anybody speaks. The painted walls are in rooms.js.
// `sign` is written over the name of the place, in words that the Egyptians used for it, except for the garden: a pool and a tree.
export const PALACE = {
  throne: {
    name: "The court",
    sign: "𓊨𓏏𓉐", // seat
    text: "The court is empty, except for the man who sweeps it. He has got as far as the steps, and he hasn’t noticed yet that you’re standing there.",
  },
  yours: {
    name: "Your rooms",
    sign: "𓉐𓉻", // great house, which is where the word pharaoh comes from
    text: "This is the one place in the palace where nobody may come in without being asked, so you can hear them all waiting outside.",
  },
  hers: {
    name: "Her rooms",
    sign: "𓈞𓏏𓁐", // wife
    hisSign: "𓉔𓇌𓀀", // husband
    again: "The lamp is out, and she’s asleep. You’ve sat with her once already this month.",
    hisAgain: "The lamp is out, and he’s asleep. You’ve sat with him once already this month.",
  },
  children: {
    name: "The children",
    sign: "𓄟𓀔", // child
    text: "It was very loud in here until they heard your step. Now it’s quiet, and they’re all looking at you as if nothing had been broken.",
    one: "You can hear singing from outside, and it stops as soon as you put your hand on the door.",
    late: "They’re asleep already, in the wrong beds, and somebody has left a wooden crocodile where you were going to put your foot.",
    empty: "Nobody sleeps here at the moment. It’s been swept, and the shutters are closed.",
  },
  kitchen: {
    name: "Kitchens",
    sign: "𓏐𓏊", // bread and beer
    text: "They’ve been baking since long before it was light, and nobody has time to look up and see who has come in.",
  },
  garden: {
    name: "Garden",
    sign: "𓈙𓆭",
    text: "It’s cooler by the water than anywhere else in the palace. You can stay for as long as you like, because nobody has thought of looking for you here.",
  },
};

export const NAMING = {
  rename: "Rename",
  ask: "What is your house called?",
  why: "The Egyptians called the palace per aa, “the great house”. After a while they called the person inside it that too, and it became the word pharaoh. But it’s your house, so call it what you like.",
  accept: "So be it",
  leave: "Leave it as it is",
  first: "Call it Per-aa again",
};
