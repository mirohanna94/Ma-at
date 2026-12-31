// The day the pharaoh stands up in front of the whole court and swears. Nobody asks what he'd like to promise: it comes from who
// he is by then (src/rules/swearing.js), and it always ends with the sentence in oaths.js.

export const ASKED = {
  first:
    "The whole court is standing in the hall, Pharaoh, and there are people out on the stairs and all over the yard. They’ve had a season to watch you, and I don’t think that there’s anybody here without an opinion. Now they’d like to hear from you what kind of pharaoh they’ve got.",
  heir: "The whole court is standing in the hall again, Pharaoh, as it does once in every reign. The old ones have heard this before, and they’ve been telling the young ones where to look. They’ve watched you for a season, and now they’d like to hear what you have to say.",
};
export const STAND_UP = "Stand up.";
export const SIT_DOWN = "Sit down again.";
export const TAKE_THEIR_WORD = "Go back to work.";

// What he says before the oath itself: one way if he's gentle, and another if he's harsh.
export const SPEECHES = {
  warrior: {
    gentle:
      "I know what a war costs, and I know which of you would pay for it, so I won’t tell you that it’ll be easy. But there are families in the south who still set out a bowl for us, as if we’d only gone away for the day.",
    harsh:
      "The pharaohs before me let Kush keep what was ours, because that was easier than going to fetch it. I haven’t sat down on this chair to do what’s easy.",
  },
  pious: {
    gentle:
      "I don’t know why the river rises, and I don’t think that anybody in this hall could tell me. But somebody lets it rise, every year, and we’ve got into the habit of forgetting to say thank you.",
    harsh:
      "I know what’s put out for the gods in the evening, and I know how much of it is gone before the lamps are out. I’ve been told the names, too. From now on I’ll be counting.",
  },
  giver: {
    gentle:
      "I’ve heard a mother tell her children that she’d eaten already, and I could see that they didn’t believe her. I don’t want anybody in this country to have to say that again.",
    harsh:
      "There’s grain in this country that nobody has told me about, and it’s in houses with very good locks. If one of those houses is yours, then I’d think about that tonight.",
  },
  builder: {
    gentle:
      "None of us will be here for very long, and most of what we say today will be forgotten by the winter. I’d like to leave something behind that somebody’s children can sit in the shade of.",
    harsh:
      "I know what’s been said about me this season, and I don’t mind it. In a hundred years nobody will remember a word of it, but they’ll still have to walk around what I’ve built.",
  },
};

// Somebody in the hall, once he has said it.
export const HEARD = {
  warrior: {
    who: "general",
    text: "Nobody cheered, Pharaoh, and that’s how I know that they believed you. By the time I’d reached the back of the hall, my captains were already arguing about who gets to go.",
  },
  pious: {
    who: "priest",
    text: "Most people look at the floor when they get to that part, Pharaoh. You looked straight at the god. I’ve waited a long time to see somebody do that, and I expect that he has as well.",
  },
  giver: {
    who: "folk",
    text: "I only came up to bring the bread in. I’m going to go home now and tell my street what you said, and they won’t believe a word of it, so I’ll have to tell them again tomorrow.",
  },
  builder: {
    who: "vizier",
    text: "It’s gone very quiet at the back, Pharaoh. That’s where the masons are standing, and I think that every one of them is working out how old he’ll be when it’s finished.",
  },
};
