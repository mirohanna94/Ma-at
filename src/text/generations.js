// What people say about everybody who came in the same good year, and who is growing old in the same year as well.
export const OLD_ONES = {
  who: "Village headman",
  // `land` for families who came to live on new fields, `harvest` for a year when there was plenty to eat.
  text: {
    land: "You’ll remember the year when all those families moved onto the new land by the water, Pharaoh. They were the same age, more or less, and now their backs have all begun to hurt at the same time. There are about {people} of them who won’t be working after this year, and their children are still too small to lift a full basket.",
    harvest:
      "There was a year when nobody could find an empty house, Pharaoh, because the harvest had been so good and everybody had come to work. Well, they’ve all grown old together. About {people} of them will stop after this year, and most of the children can’t lift a full basket yet.",
  },
  ask: {
    t: "How long will we be short of people?",
    text: "Until the little ones have grown, Pharaoh, and that’s a year or two if there’s enough to eat. It goes faster if there’s new land for somebody to move to. My own grandson says that he’s ready now, but he can’t see over the donkey.",
  },
  rest: "They’ve done their share. Let them sit in the shade.",
  rested:
    "I’ll tell them that you said so, Pharaoh. They’ll stop when the year is over, and then they’ll spend their days telling the rest of us that we’re doing it wrong.",
  stay: "I need them for one more year.",
  staySub: "They stop a year later, and the towns won’t like it",
  stayed:
    "One more year, Pharaoh. I’ll tell them. I’ll wait until they’ve sat down and eaten something, and then I’ll tell them.",
};
export const OLD_ONES_NOTES = {
  warned: "About {people} people who came here in the same year will stop working a year from now.",
  stopped: "About {people} people have grown old and stopped working. Their children will take their places.",
};
// On the sheet of the workers, for as long as it's still to come.
export const OLD_ONES_LEAVE = [
  "{people} of them stop working after this season.",
  "{people} of them stop working in {seasons} seasons.",
];
