// What is said about the three people who ask for a place at court once it's empty, and what they say when you meet them.
//
// Each line tells something about somebody's life, and leaves it to the player to guess what sort of person it made. It
// never names the trait. The keys are the ends of the sliders in rules/sliders.js.

export const LIVES = {
  brave: [
    "He took grain boats through the rapids in the months when the other captains stay at home.",
    "Robbers came to his father’s farm when he was a boy, and while the servants hid, he went out to talk to them.",
    "He pulled his brother out of the river at the height of the flood, and he still limps from it.",
    "He left home at fourteen to follow the army, and his mother heard about it from the neighbours.",
  ],
  timid: [
    "He grew up at the edge of the desert in the years of the raids, and he still won’t sit with his back to a door.",
    "He’s held the same small post for sixteen years, and whenever he was offered a bigger one he asked for time to think.",
    "His father lost everything in a quarrel with a governor, and he hasn’t quarrelled with anybody since.",
    "He was the youngest of nine, and he says that he learned early to agree with whoever was biggest.",
  ],
  gentle: [
    "He brought up his sister’s four children after she died, and they still come to him with their troubles.",
    "He ran a farm where nobody was ever beaten, and his neighbours laughed at him until they saw the harvest.",
    "He stayed and sat with the sick when there was fever in his town, although he had a boat and could have left.",
    "He used to work for a judge, and he gave it up because he couldn’t watch the beatings.",
  ],
  harsh: [
    "He was brought up by an uncle in the army, who made him sleep outside whenever he came home late.",
    "He ran the gangs in a quarry for ten years. The work was always done on time, and the men don’t talk about him.",
    "His own son once stole a goose, and he took the boy to the judge himself.",
    "He had the best kept storehouse in his town, and a new doorkeeper for it every few months.",
  ],
  devout: [
    "He grew up in a devout home, where nobody ate in the morning until the god had been given his bread.",
    "His mother had lost three children, and she promised him to the temple before he was born.",
    "He’s walked to Abydos for the festival of Osiris every year since he was a boy, and he’s never once gone by boat.",
    "He nearly died as a child, and his family believe that Khonsu healed him. He still brings the god bread at every new moon.",
  ],
  doubting: [
    "He grew up behind a temple, and he saw where the offerings went once the doors were shut.",
    "His parents prayed all through a bad year and were buried at the end of it, and he isn’t often seen at festivals.",
    "He once asked the men who carry the god’s boat which of them does the pushing, and the temple hasn’t invited him back.",
    "When his town was praying for a good flood he went down and measured it, and he told them what was coming.",
  ],
  generous: [
    "He came up from nothing, and he still sends half of what he earns back to the street that he came from.",
    "He opened his own store to his neighbours in a hungry year, and he’s been paying off the debt ever since.",
    "His family used to own good land, and he’s given most of it away to cousins who asked him for it.",
    "His father was a baker who never turned anybody away, and he’s kept up the habit with a good deal less bread.",
  ],
  grasping: [
    "He brought himself up from nothing, and he can still tell you what he was paid for each thing that he did on the way.",
    "He often went hungry as a boy, and I’m told that he’s never since left anything on a table.",
    "He began with one donkey, and now he owns the land on both sides of the road that it used to walk on.",
    "He’s been married three times, and each of the three families had very good fields.",
  ],
  open: [
    "He told his last master in front of guests that the accounts were wrong, and he’s been looking for work since then.",
    "He broke a jar in the temple when he was seven, and walked to the priest’s house to say so before anybody had noticed.",
    "He grew up with ten other people in one room, where nobody could keep a secret, and he never learned how to.",
    "He talks to everybody on the quay, and by evening the whole town knows what he thinks about it.",
  ],
  guarded: [
    "He worked for one family for twenty years, and when I asked them what he was like, none of them could tell me.",
    "He carried letters between two governors who hated each other, and each of them believed that he was on his side.",
    "His father was taken away one night because of something that a neighbour repeated, and he’s been quiet since he was a boy.",
    "I asked three people where he was born, and they were all quite sure of it, and they named three different towns.",
  ],
};

// A doctor is known by his patients.
export const DOCTOR_LIVES = {
  skilled: [
    "Two doctors wanted to cut off a boatman’s leg. He set it instead, and the man walks to work on it.",
    "The midwives in his town send for him when they’re frightened, and they don’t send for anybody else.",
  ],
  unskilled: [
    "His father was a famous doctor, and whenever you ask people about him, they tell you about his father.",
    "He came to it late, after he had failed as a wine merchant, and he learned it from a cousin in one winter.",
  ],
  honest: [
    "He told a governor’s widow that he didn’t know what her husband had died of, and that house never sent for him again.",
    "He sends people home without paying when there’s nothing that he can do for them, so he isn’t rich.",
  ],
  dishonest: [
    "He says that all of his patients got better. I asked two of the families, and they’d rather not talk about it.",
    "He looks after some very rich people, who have been nearly well for years.",
  ],
  bold: [
    "He tries things on himself first. He’s lost the feeling in two of his fingers that way, and he’s written a book about it.",
    "He once opened a man’s skull to let the pain out. He’ll tell you that it worked, and so will the man.",
  ],
  careful: [
    "He won’t give anybody so much as an onion until he’s found it in one of the books.",
    "He once sat beside a man for four days before he decided what was wrong with him, and by then the man was better.",
  ],
};

// A scribe is known by what he has written about other people.
export const SCRIBE_LIVES = {
  flattering: [
    "He wrote the tomb walls for three governors in his town, and each of them turned out to be the best that there had ever been.",
    "He writes letters for people who are courting, and there have been a great many weddings.",
  ],
  plain: [
    "He counted cattle for the tax for eleven years, and he writes about people in much the same way.",
    "He copied out old books for the temple, and he was known for never adding a word of his own.",
  ],
  stern: [
    "He kept the record for a judge, who had him moved because he wrote down everything that was said, by the judge as well.",
    "He wrote his own father’s tomb, and the family has asked him more than once to make it kinder.",
  ],
};

// What they say when you send for one of them. Everybody else has the first meeting in text/characters.js.
export const DOCTOR_MEETING = {
  hello: {
    bold: [
      "I came by the kitchens, Pharaoh, and there’s a boy there with a swelling on his neck that I’d very much like to open. I told him that I’d ask you first, since I don’t work here yet.",
      "I’d rather show you than tell you, Pharaoh, so if there’s anybody in the palace whom the others have given up on, I could see them now, while you’re deciding.",
      "You’re holding your left arm close to you, Pharaoh, and you did it when you sat down as well. I know that I’m here to answer your questions, but I’d like to have a look at that before I go.",
    ],
    careful: [
      "I’ve brought my books with me, Pharaoh, all eleven of them, and your doorkeeper has been good enough to carry the last three. I wouldn’t want to tell you anything today that I hadn’t looked up.",
      "Before we begin, Pharaoh, could I ask what you’ve eaten today, and how you slept, and whether it’s always so cold in this room? I like to know where I am before I say anything.",
      "I was told that I’d have to speak well today, Pharaoh, and I don’t. I’d ask you to look at the letters from the people I’ve treated instead, and I’ve put them in order for you by the year.",
    ],
  },
  question: "Tell me about something that you don’t know.",
  reply: {
    honest: [
      "I don’t know why the coughing sickness takes one child and leaves the one who sleeps beside it, Pharaoh. I’ve seen it eleven times, and I’ve written it all down, and I’m no nearer to it than when I started.",
      "I had a woman last winter who slept for nine days, Pharaoh, and then got up and asked for her supper. Her family think that I cured her. I’ve told them that I didn’t, and that I don’t know what did.",
      "Most of what happens in the chest, Pharaoh. I can hear when something’s wrong in there, and I can tell you that it’s bad, but I’ve never once known how to put it right.",
    ],
    dishonest: [
      "Something that I don’t know, Pharaoh? I’d have to think about that. There may be some sickness in a foreign country that I haven’t met yet, but I’m sure that I’d recognise it if I did.",
      "People do ask me that, Pharaoh, and I tell them that a patient gets well sooner if he believes that his doctor knows everything. So I think that it’s kinder not to answer you.",
      "I don’t know how to cook, Pharaoh, as my wife will tell you. But if you mean in my own work, then no, nothing comes to mind.",
    ],
  },
};

export const SCRIBE_MEETING = {
  hello: {
    flattering: [
      "I told my mother that I would be standing in this room today, Pharaoh, and she cried. I’ve already thought of how I would describe the light coming in behind your chair.",
    ],
    plain: [
      "I’ve read the book as far as they would let me, Pharaoh. There are two harvests in it with the wrong year, and I could put them right this afternoon, whether you choose me or not.",
    ],
    stern: [
      "I’ve read the book as far as they would let me, Pharaoh, and I noticed that nobody in it ever makes a mistake. I’d like to know if that’s because of the pharaohs or because of the scribes.",
    ],
  },
  question: "What would you write about me today?",
  reply: {
    flattering: [
      "That the pharaoh sat like Ra at noon, and that three men came in and only one of them was worthy. I thought of that while I was waiting outside. I can make it longer, if you like it.",
    ],
    plain: [
      "That on this day the pharaoh saw three scribes and chose one, and his name. I’d leave a space for the name until you’ve decided, Pharaoh.",
    ],
    stern: [
      "That you asked a man who wants something from you what he thinks of you, Pharaoh. And then whatever I had answered, so that people could judge us both by it.",
    ],
  },
};

const THREE =
  "Three people have asked for the place, and I’ve had each of them looked into as well as I could in the time.";

// How the vizier begins, or the spy when it's the vizier who is being replaced. `job` is "high priest" and so on.
export const EMPTY_PLACE = {
  gone: (job) =>
    "Then you’ll be needing a new " +
    job +
    ", Pharaoh. The news was out before the door had closed. " +
    THREE +
    " They’re waiting in the hall now, and they’re being very polite to each other.",
  died: (job) =>
    "We’ll have to have a new " + job + ", Pharaoh, and I’m sorry to come to it so soon. " + THREE,
  again: (job, standIn) =>
    "You asked me to look further for a " +
    job +
    ", Pharaoh, so I’ve written to more towns, and there are three new ones in the hall. " +
    standIn +
    " has been doing the work in the meantime, and nobody has complained to me about it.",
};

export const NONE_OF_THEM = "None of these will do. Look for others.";
export const NONE_ANSWER = (standIn) =>
  "Then I’ll tell them, Pharaoh, and I’ll write to some other towns. It’ll be about a month before anybody can get here. " +
  standIn +
  " knows the work and can look after it until then, if that suits you.";
export const KEEP_STAND_IN = (standIn) => standIn + " can keep the place.";

// Some months later, something else comes out about the one you chose.
export const HEARD_MORE = {
  start: (name, town) =>
    "I had a letter from somebody in " +
    town +
    " who used to know " +
    name +
    ", Pharaoh, and there was something in it that nobody told us when you chose him. ",
  glad: "That’s the kind of man I was hoping for.",
  gladAnswer:
    "Then I’ll put the letter away with the others, Pharaoh. I only thought that you should hear it from me, before you heard it from somebody who wanted you to think badly of him.",
  sorry: "I’d have liked to know that before I chose him.",
  sorryAnswer:
    "So would I, Pharaoh. People tell you the best thing that they know about a man while he’s waiting for a place, and the rest once he has it. If you’d like somebody else after all, you only have to send for him and tell him so.",
};
