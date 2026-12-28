// The words of the Book of the Dead, which its owners called the Coming Forth by Day.
//
// The scroll in public/scroll/ is a real one, made in about 1050 BC for Nauny, who sang for the god Amun. The English is by
// E. A. Wallis Budge, 1901, from other scrolls with the same chapters. It is word for word, apart from his brackets and
// line numbers, and "…" where something is left out. Don't modernise it. Where it comes from: ideas/book-of-the-dead/.

// From the right end of the scroll, where it begins, to the left. `at` is the middle of the picture, from 0 at the left end
// of the scroll to 1 at the right. `pull` is what reading it does to the pharaoh (see src/rules/nature.js).
export const PASSAGES = [
  {
    key: "door",
    at: 0.968,
    title: "What to say at the door",
    chapter: 125,
    words:
      "Homage to thee, O Great God, Lord of Maati, I have come to thee, O my Lord, that I may behold thy beneficence. I know thee, and I know thy name, and the names of the Forty-Two who live with thee in the Hall of Maati.",
    pull: [0, 0, -0.3],
  },
  {
    key: "judges",
    at: 0.87,
    title: "To the forty-two judges, one at a time",
    chapter: 125,
    words:
      "I have not caused pain. I have not let any man hunger. I have made no one to weep. I have not committed murder. … I have not added to the weights of the scales. … I have not taken milk from the mouths of children. … I have not stopped water. … I am pure. I am pure. I am pure. I am pure.",
    pull: [0, -0.5, -0.2, -0.3],
  },
  {
    key: "crocodile",
    at: 0.717,
    title: "For turning into a crocodile",
    chapter: 88,
    words:
      "I am the divine crocodile which dwelleth in his terror, I am the divine crocodile, and I seize my prey like a ravening beast. I am the great and mighty Fish which is in the city of Qem-ur.",
    pull: [-0.6, 0.2, -0.2],
  },
  {
    key: "palette",
    at: 0.642,
    title: "For asking Thoth for ink",
    chapter: 94,
    words:
      "I have brought the ink-pot and the palette as being the objects which are in the hands of Thoth; hidden is that which is in them. Behold me in the character of a scribe!",
    pull: [0, 0, -0.4, 0, -0.3],
  },
  {
    key: "scales",
    at: 0.592,
    title: "To your own heart, so that it won’t speak against you",
    chapter: 30,
    words:
      "My heart, my mother; my heart, my mother! My heart whereby I came into being! May naught stand up to oppose me at my judgment; … may there be no parting of thee from me in the presence of him that keepeth the Balance!",
    pull: [0.2, -0.3, -0.6],
  },
  {
    key: "ram",
    at: 0.518,
    title: "For turning into a living soul",
    chapter: 85,
    words:
      "I am the lord of light, and that which is an abomination unto me is death; let me not go into the chamber of torture which is in the Tuat.",
    pull: [0, 0, -0.5],
  },
  {
    key: "mummy",
    at: 0.373,
    title: "So that the soul comes back to its body",
    chapter: 89,
    words:
      "Grant thou that my soul may come unto me from wheresoever it may be. … May it look upon its material body, may it rest upon its spiritual body; and may its body neither perish nor suffer corruption for ever.",
    pull: [0, -0.2, -0.6],
  },
  {
    key: "swallow",
    at: 0.322,
    title: "For turning into a swallow",
    chapter: 86,
    words:
      "I am a swallow, I am a swallow. … O stretch out unto me thy hand so that I may be able to pass my days in the Pool of Double Fire, and let me advance with my message, for I have come with words to tell.",
    pull: [-0.4, 0, -0.3],
  },
  {
    key: "fire",
    at: 0.239,
    title: "To the four apes at the lake of fire",
    chapter: 126,
    words:
      "Hail, ye four apes who sit in the bows of the boat of Ra, … who are without deceit and fraud, and to whom wickedness is an abomination, do ye away with my evil deeds, and put ye away my sin.",
    pull: [0.6, 0, -0.5],
  },
  {
    key: "field",
    at: 0.197,
    title: "For living in the field of reeds",
    chapter: 110,
    words:
      "Of becoming a khu there; of ploughing there; of reaping there; of eating there; of drinking there; of making love there; and of doing everything even as a man doeth upon earth.",
    pull: [0, 0, -0.5, -0.3],
  },
  {
    key: "osiris",
    at: 0.133,
    title: "Praise to Osiris",
    chapter: 185,
    words:
      "I have come unto thee, and my heart hath right and truth therein, and there is neither craft nor guile in my breast; grant thou that I may have my being among the living, and that I may sail down and up the river among those who are in thy following.",
    pull: [0, 0, -0.6],
  },
  {
    key: "snakes",
    at: 0.082,
    title: "For turning into a snake",
    chapter: 87,
    words:
      "I am the serpent Sata whose years are many. I die and I am born again each day. … I die, and I am born again, and I renew myself, and I grow young each day.",
    pull: [-0.3, 0, -0.3],
  },
  {
    key: "end",
    at: 0.018,
    title: "What the dead ask, and what they are told",
    chapter: 175,
    words:
      "What manner of land is this into which I have come? It hath not water, it hath not air; it is depth unfathomable, it is black as the blackest night, and men wander helplessly therein. … How long then have I to live? It is decreed that thou shalt live for millions of millions of years.",
    pull: [0.4, 0, -0.4],
  },
];

// The real scroll in pieces, from its left end to its right.
const PIECES = 14;
export const SCROLL_PICTURES = Array.from(
  { length: PIECES },
  (_, index) => "nauny-" + String(index + 1).padStart(2, "0"),
);

export const passage = (key) => PASSAGES.find((item) => item.key === key);

// What the pharaoh can have painted in a scroll of their own. `width` is that of the picture, when it is 700 high. `as` is
// the passage that belongs to it.
export const PARTS = {
  judges: { width: 999, as: "judges" },
  scales: { width: 1165, as: "scales" },
  crocodile: { width: 559, as: "crocodile" },
  ram: { width: 564, as: "ram" },
  mummy: { width: 713, as: "mummy" },
  birds: { width: 634, as: "swallow" },
  fire: { width: 551, as: "fire" },
  snakes: { width: 753, as: "snakes" },
  field: { width: 665, as: "field" },
};
