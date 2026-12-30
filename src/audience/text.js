// The words for the people who wait at the door, and for whoever sees them instead of the pharaoh.

// {n} is a number in words.
export const LINE = {
  one: "Somebody is at your door",
  many: "{N} are at your door",
  title: "At your door",
  bring: { he: "Bring him in", she: "Bring her in" },
  month: "Takes a month",
  leave: "Leave it to {name}",
  alone: { he: "He can decide it", she: "She can decide it" },
  all: "I’ll see nobody today",
  back: "Back",
  judge: "I’ll judge it myself",
  seenTo: "Settled without you",
  hintOne: "Somebody is still at your door. If the season ends first, {name} will see them for you.",
  hintMany: "{N} people are still at your door. If the season ends first, {name} will see them for you.",
};

// {by} is whoever saw them.
export const SEEN_TO = {
  answered: "{by} saw {name} for you, and the answer was: “{said}”",
  listened: "{by} listened to {name} for you.",
  alone: "You left something to {name} to decide.",
  decided: "You left it to {name}, who decided: “{said}”",
  matters: "{by} sat in judgement for you this month.",
  leftOne: "Somebody waited all season at your door and never saw you. {by} dealt with it in the end.",
  leftMany: "People waited all season at your door and never saw you. {by} dealt with them in the end.",
  whileAway: "{by} saw the people at your door while you were away.",
};

// Somebody whom a crooked vizier sent home with nothing, months later. {what} is what was written down as given.
export const SENT_AWAY = {
  text: "I don’t like to come twice about the same thing, Pharaoh. You had no time for me when I was here before, so I was taken to {vizier}, and I told him all of it. He said that he’d spoken to you, and that you wouldn’t give me anything, so I went home and told everybody that. But the man who keeps your stores is married to my cousin, and he says that {what} was carried out that same week with my name written beside it. I thought that I’d better ask you which of them is right.",
  asks: [
    {
      t: "What was it that you came to ask me?",
      mood: "calm",
      text: "I’d practised it on the way, Pharaoh, so I can still say it to you as I said it to him: “{asked}” He let me finish, and he was very polite, and he had it written down. I remember thinking how lucky you were to have him.",
    },
    {
      t: "Did anybody else hear what he told you?",
      mood: "calm",
      text: "There was a boy who held the ink, Pharaoh, and he looked at the floor the whole time. When I was going out he ran after me and gave me a loaf from his own dinner. I couldn’t think why he’d do that, and I’ve thought about it a good deal since.",
    },
  ],
  pay: "You’ll have it today, and I’ll watch while it’s loaded.",
  paid: "Thank you, Pharaoh. I’ll tell them at home that the first answer wasn’t yours. They’ll be glad of the rest of it too, but I think that they’ll be gladder of that.",
  call: "Bring {vizier} here, and stand where he can see you.",
  honest:
    "I was going to put it back, Pharaoh. ... No, I wasn’t. I’d done it once before and nobody had noticed, and after that it was easier each time to think that you wouldn’t mind. It’s in a chest under my bed. I haven’t even spent it.",
  liar: "I’m sorry that this person has been troubled, Pharaoh. A clerk must have written the name beside the wrong basket, which happens more often than I’d like. If you’ll leave it with me, I’ll find out which clerk it was, and you won’t have to think about it again.",
  back: "Give back every bit of it, in front of the whole court.",
  gaveBack:
    "Yes, Pharaoh. I’ll carry it down myself. ... People have stopped talking in the corridor. I suppose that they’ll be counting everything I touch from now on, and I can’t say that they’d be wrong to.",
  believe: "It must have been a clerk, then. Go back to your work.",
  believed:
    "Thank you, Pharaoh. I’ll see to it at once. And I’ll have a word with whoever keeps the door, so that you aren’t disturbed with this kind of thing again.",
  no: "{vizier} speaks for me. If he said no, then it was no.",
  refused: "Then I’ve understood it now, Pharaoh. I’d hoped that it was only him. I won’t come a third time.",
};
