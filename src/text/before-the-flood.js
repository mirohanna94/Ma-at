// The master of the boatmen, before the river rises (src/events/before-the-flood.js).
export const RISING = {
  open: "The river’s as low as it’ll go, Pharaoh, and there’s stone at Aswan that my people can’t get at. {things} are waiting there. In four months the water will be nearly up to the rock, and then we can bring down as much in one season as in the other two together. But a block that’s still up in the quarry on that day has missed the best of it. I’d like it lying on the bank before the river comes to fetch it.",
  asks: {
    why: {
      t: "Why not bring it now?",
      text: "We do bring it, Pharaoh, a little at a time. But the river’s a long walk from the rock at this time of year, and it’s a long walk from the river to your builders as well. Every block goes on a sledge twice. My people are boatmen, and they’ve started to walk like oxen.",
    },
    boats: {
      t: "Are the boats ready?",
      none: "We haven’t got one, Pharaoh. I was hoping that you wouldn’t ask. If there’s one on the water by the time that it rises, the stone comes. If there isn’t, we’ll stand on the bank and watch the best river of the year go by.",
      worn: "The {boat} isn’t. She’s tired, and she’ll be working harder in those four months than in the rest of the year. If you’ve been putting off mending her, I’d stop putting it off.",
      torn: "They’re sound, Pharaoh, but the {boat} has a sail that you could strain soup through. She’ll make three trips while another boat makes four.",
      good: "They’re ready, Pharaoh. I went over them myself, with a lamp, and with my brother-in-law, who enjoys finding fault.",
    },
  },
  drag: "Have it all dragged down to the bank.",
  sub: "Costs {grain} grain",
  yearly: "Do it this year, and every year that there’s too much for the boats.",
  yearlySub: "Costs {grain} grain each time",
  dragAnswer: {
    guild:
      "The builders’ guild will do it in half the time, Pharaoh. They’ve got their own sledges, and somebody who sings. When the river comes up, we’ll hardly have to bend down.",
    others:
      "I’ll find people for it, Pharaoh. They won’t have done it before, so some of it will still be on the way when the water comes, but there’ll be a good heap.",
  },
  leave: "Leave it where it is.",
  leaveAnswer: "Then we’ll fetch what we can reach, Pharaoh. The river doesn’t wait, but the stone does.",
  note: "The stone at Aswan was dragged down to the bank, to wait for the flood.",
  rose: "The river came up to the stone at Aswan, and the boats loaded it from the bank.",
};
