// What is said in the House of Life, where the sacred scrolls are kept, and by a child who finds the pharaoh reading.

export const PLACE = ["The House of Life.", "Where the sacred scrolls are kept"];
export const EMPTY_PLACE = ["The House of Life.", "The shelves have been empty since the scrolls left"];

export const KEEPER = {
  title: "Keeper of the House of Life",

  welcome: {
    first:
      "You’ll have to forgive the dark, Pharaoh. We keep the lamps by the door, because a scroll that has lasted three hundred years can be gone while somebody is looking for the water. I’ve put one out for you on the long table. You sit here, and you open it with your left hand and close it with your right.",
    again:
      "I’ve kept your place for you, Pharaoh. Nobody has touched it, and I’ve told the boys who sweep that they’re to sweep around it. Shall I bring the lamp?",
    doubting:
      "I didn’t expect to see you in here, Pharaoh, after what I’ve heard about you and the temples. I’m not complaining of it. The people who come here because they’re sure of everything never stay for long.",
  },

  asks: [
    {
      t: "What will I be reading?",
      text: "We call it the Coming Forth by Day, Pharaoh. It’s everything that you need to know once you’re dead: what the doors are called, and what to say to the judges, and how to be a swallow for an afternoon if you’d like to go out. There isn’t one true copy that the others come from. Everybody chooses the parts that they want, and no two have ever been alike.",
    },
    {
      t: "Whose scroll is this one?",
      text: "It belongs to a lady called Nauny, Pharaoh, who sings for Amun. She isn’t dead. She had it made early, because she wanted to see that it was done properly, and she writes to me every year to ask whether it’s still dry. She’ll be buried with it, and then nobody will ever read it again except for her.",
    },
    {
      t: "Do pharaohs often come here to read?",
      text: "The fourth Ramesses did, Pharaoh. He had it carved on a stone here in Abydos that he’d gone through all the writings himself and hadn’t left one of them out. He asked Osiris for a long life in exchange, and he had six years. My teacher used to say that it was a lesson, but he never told me what it was a lesson in.",
    },
  ],

  read: ["Let me read it.", "Unroll it as far as you like, and stop when you like"],
  readOn: ["I’ll go on from where I stopped.", "Your place is still marked"],
  own: ["I want one of my own.", "Costs 3 gold. It takes about four months"],
  ownAgain: ["I brought my own. I’ll read that.", "The one that was painted for you"],
  move: ["These scrolls would be safer somewhere else.", "Have them all taken to another city"],
  moveBack: ["Take them back to Abydos.", "Costs 1 gold"],
  leave: "I only wanted to see it. Go back to your work.",

  // When nobody unrolls it on the screen.
  table:
    "The scroll is on the table in front of you, with a stone on each corner, and the keeper has gone to stand where he can’t see your face.",
  rollUp: "Roll it up.",

  // After reading. `longest` is the part that the pharaoh stayed with.
  noticed: {
    door: "You were a long time at the very beginning, Pharaoh. Most people are. I think that it’s because it begins with a door, and nobody likes to be the one who opens it.",
    judges:
      "You read the part with the judges twice, Pharaoh, and the second time I saw your lips move. I’ve watched a good many people read that list, and there’s always one line that they go past more quickly than the others.",
    crocodile:
      "It was the crocodile that you stayed with, Pharaoh. The soldiers who come in here always want that one read to them, and they always say that it’s for a friend.",
    palette:
      "You stopped at the ink, Pharaoh. I’m glad that somebody did. A man who asks a god for a pen, when he could have asked for anything, is a man that I’d like to have met.",
    scales:
      "You stayed with the heart, Pharaoh. It’s the only part where you aren’t talking to a god. You’re talking to yourself, and you’re asking yourself not to tell.",
    ram: "You liked the ram, Pharaoh. It’s really a joke. The word for a ram and the word for a soul sound just the same, and some scribe thought of that a thousand years ago, and we’ve all gone on painting it since.",
    mummy:
      "You were looking at the soul coming back to its body, Pharaoh. The two women are sisters, and one of them was his wife. I’ve never been able to paint their hands to look sad enough.",
    swallow:
      "It was the swallow that you stayed with, Pharaoh. I asked for that one in mine as well. I’m seventy-one, and I’ve got bad feet.",
    fire: "You didn’t like the lake, Pharaoh, and you couldn’t leave it alone either. It isn’t so bad. The apes only burn you if there’s something that needs burning.",
    field:
      "You stopped at the field, Pharaoh. My wife can’t read, and she had me read that part to her every night for a year, and all that she ever said about it was that it still sounded like a lot of work.",
    osiris:
      "You stayed with Osiris, Pharaoh. He was a pharaoh too, and it ended badly for him, and now it’s he who sits in the chair. I suppose that you’d read that differently from the way that I do.",
    snakes:
      "You were looking at the snake, Pharaoh. It dies every night, and it doesn’t seem to mind. I’ve always thought that it was the most sensible animal in the whole scroll.",
    end: "You got right to the end, Pharaoh. Very few people do. He asks how long he has to live, and they tell him millions of years, and my teacher said that you could always tell a person by whether they were glad.",
    nothing:
      "You hardly had time to sit down, Pharaoh. It doesn’t matter. It’s been waiting for a good while already, and it will be here when you’ve got an hour.",
  },
  think: [
    {
      t: "I believe every word of it.",
      pull: [0, 0, -1.1],
      mood: "pleased",
      text: "Then I’ll tell you something that I don’t tell everybody, Pharaoh. So do I. I’ve copied out that scroll forty times, and I know who made the mistakes in it, and I believe it anyway.",
    },
    {
      t: "It frightens me.",
      pull: [0.7, 0, -0.5],
      mood: "calm",
      text: "It ought to frighten you a little, Pharaoh. That’s what the words are for. Nobody would trouble to learn the name of a door if they were sure that it would open.",
    },
    {
      t: "I think a man wrote it, because he was afraid.",
      pull: [0, 0, 1.2],
      mood: "hurt",
      text: "A man did write it, Pharaoh. I could show you where he stopped to sharpen his pen. But I’ve been afraid myself, and I’ve never yet written anything half so good because of it, so I don’t think that can be all there is to it.",
    },
    {
      t: "I’ll think about it on the river.",
      mood: "calm",
      text: "That’s the best place for it, Pharaoh. I’ll leave a reed in to mark where you were.",
    },
  ],
};

export const OWN = {
  start:
    "Then we’d better begin, Pharaoh, because it’s quicker than you’d think. We paint them before anybody has asked for them. The pictures are done, and the words are done, and wherever there ought to be a name we’ve left a gap. You tell me which parts you want, and we join them together and put you in the gaps. What would you like to have with you?",
  next: "That one can go in, Pharaoh. What else would you like to have with you?",
  full: "That’s as many as will go on one roll, Pharaoh, if somebody is going to be able to lift it. The scales go in as well, because they go in everybody’s. Is that everything?",
  enough: "That’s all that I need. Paint my name in.",
  never: "No. I don’t want one after all.",
  neverText: "As you like, Pharaoh. They’ll keep. There’s always somebody who’s in more of a hurry.",
  // Why somebody would ask for each part, and what that says about them.
  parts: {
    judges: { t: "The forty-two judges.", sub: "What to say to each of them", pull: [0, -0.4, -0.3] },
    crocodile: {
      t: "The crocodile.",
      sub: "So that you can be the one with the teeth",
      pull: [-0.4, 0.3, 0],
    },
    ram: { t: "The ram.", sub: "To stay out of the chamber of torture", pull: [0.3, 0, -0.3] },
    mummy: { t: "The soul coming home.", sub: "So that you can find your body again", pull: [0.2, 0, -0.4] },
    birds: {
      t: "The swallow, the heron and the eye.",
      sub: "To go out in the daytime",
      pull: [-0.3, 0, -0.2, 0, -0.2],
    },
    fire: { t: "The lake of fire.", sub: "To have what you’ve done burnt away", pull: [0.2, -0.3, -0.3] },
    snakes: {
      t: "The snakes, who are born every day.",
      sub: "To be young again each morning",
      pull: [0, 0, -0.2, 0.3],
    },
    field: { t: "The field of reeds.", sub: "To have a farm there, and eat well", pull: [0, 0, -0.3, -0.2] },
  },
  ploughs:
    "There’s one thing that I ought to say about the field, Pharaoh. We painted it before we knew whose it would be, so the person who’s ploughing in it is a woman. I could give her a beard, but I’ve seen that done, and I don’t recommend it.",
  promised:
    "Give me four months, Pharaoh, and I’ll send it down the river to you with somebody who can swim. I’ll write your name in myself. I’ve got a boy who’s faster, but he leaves things out.",

  arrives:
    "This came up from the quay for you, Pharaoh, wrapped in three cloths, and the man who brought it wouldn’t let go of it until I’d washed my hands. It’s your scroll, from the House of Life. I haven’t opened it. I didn’t think that it was mine to open first.",
  open: "Give it here. I want to see it.",
  later: "Put it somewhere dry. I’m not in a hurry to need it.",
  laterText: "No, Pharaoh. I’ll put it on the high shelf, where the mice have never been.",
  gap: "I wasn’t going to say anything, Pharaoh, but you’ll have seen it as well. Your name is in all of the gaps except for one. I think that must have been the boy who’s faster. If somebody at one of those doors asks who you are, and it’s that page that you’re holding, then you’ll be nobody at all.",
  gapWrite: "Hand me the brush. I’ll write it in myself.",
  gapWriteText:
    "It’s a little crooked, Pharaoh, and there’s some of it on the table. But I’ve seen a great many names in a great many scrolls, and I don’t believe that I’ve ever seen one that was written by the person it belonged to.",
  gapPunish: "Find out who left it, and have him beaten.",
  gapPunishText:
    "I’ll write to them, Pharaoh. ... He’s nine years old, the boy who’s faster. I only know because the keeper mentioned it once, when he was telling me how proud of him he was.",
  gapLeave: "Leave it empty. I’d like to see what happens.",
  gapLeaveText:
    "I don’t think that anybody has ever said that about one of these, Pharaoh. I’ll put it away as it is, then. I’ll put it on the low shelf, since you don’t seem to be worried about it.",

  // Months later, if the gap was left.
  childWrote:
    "I’ve got to tell you something, and you have to say first that you won’t shout. There was an empty place in your scroll, and it was the right size, so I wrote my name in it. I did it very neatly. I thought that if you’re going to go there, then you’d want somebody with you.",
  childAnswers: [
    {
      t: "Then we’ll go together, when it’s time.",
      love: 12,
      faith: -1.2,
      keep: 1,
      mood: "pleased",
      text: "Not soon, though? You have to say that it isn’t soon. ... All right. I’ll bring the food, because it says in there that you have to do your own ploughing, and you’ve never done any.",
    },
    {
      t: "Rub it out. Your name mustn’t be in there yet.",
      love: -3,
      faith: -0.5,
      mood: "afraid",
      text: "Why, what does it do? ... Does it do it straight away? You’ve gone a funny colour. I’ll get the wet cloth, I’ll do it now, look, it’s nearly all gone.",
    },
    {
      t: "It’s only ink. It doesn’t do anything.",
      love: 1,
      faith: 1.2,
      keep: 1,
      mood: "calm",
      text: "Doesn’t it? Then why did you pay so much gold for it? ... I’m not being rude. I’d really like to know.",
    },
  ],
  atTheEnd: "Your scroll was laid beside you, with your name in the gaps.",
  atTheEndChild: "Your scroll was laid beside you. In one of the gaps it says {child}, in a child’s writing.",
};

export const MOVING = {
  asked: {
    any: "Safer than where, Pharaoh? They’ve been in this room since before there was a temple around it. Osiris is buried a short walk from that door, and these are the words that brought him back. You could move the scrolls. I don’t know how you’d move the reason that they’re here.",
    doubting:
      "I could give you the answer that I’m supposed to give, Pharaoh, which is that Osiris would be angry. I’ll tell you what I think instead. Half of this city eats because people come here to be near what’s in this room, and they won’t come to be near a shelf.",
  },
  asks: [
    {
      t: "What would the people here do?",
      text: "They’d stand in the road and watch them go, Pharaoh. I don’t think that they’d throw anything, not at the scrolls. Afterwards they’d go home, and they’d tell their children which pharaoh it was, and in a hundred years they’d still know your name here, and not for anything that you’ve built.",
    },
    {
      t: "Has anybody ever moved them before?",
      text: "There’s a story that Khufu wanted some, Pharaoh, and sent for a magician who knew which box they were in. The magician told him that he wouldn’t be the one to get them. It’s only a story. But I notice that it’s been written down.",
    },
  ],
  where: "Where would they be going, Pharaoh?",
  places: {
    hrm: "Thoth’s own city, where they know about books",
    wst: "To the priests of Amun, who’d be very pleased",
    mem: "Behind the oldest walls in Egypt",
    bub: "Near the palace, and in the damp",
  },
  no: "Leave them where they are.",
  noText:
    "Thank you, Pharaoh. I’d like to sit down for a moment, if you don’t mind, and then I’ll bring you anything that you want to see.",
  go: "Pack them. They’re going to {city}.",
  gone: "Then I’ll wrap them myself, Pharaoh, and I’ll go with them, because I’m not going to have it said that I let them travel alone. There are four hundred and six. I’ve just realised that I know that without counting.",

  empty:
    "There’s nothing here to read now, Pharaoh, except for the labels. They left those behind. This one says that it’s for driving away a snake. I come in every morning and dust the shelves, because I don’t know what else to do with a morning.",
  emptyAsk: {
    t: "What do people do here now?",
    text: "Some of them still come, Pharaoh. They’ve walked for ten days, and nobody told them. I show them the room, and they stand in it for a little while, and most of them are very kind about it, and that’s the part that I find hard.",
  },
  emptyLeave: "I’ve seen enough.",
  back: "You’ll have to excuse me, Pharaoh. I’ve had the shelves ready since the day that they went, and I’d stopped thinking that it was for any reason. I’m going to go and tell somebody. I don’t mind who.",

  // One or two months later.
  journey: {
    text: "The scrolls have reached {city}, Pharaoh. The keeper slept on the deck with his arms around the largest box, and when they came to a bend in the river he made the whole crew say a prayer. One jar went into the water. They got it out again, and he’s been drying it one page at a time and won’t talk to anybody.",
    asks: [
      {
        t: "What was in the jar?",
        text: "He wouldn’t say, Pharaoh, and then he said that it was a list of the names of the doors. He believes that he can remember all of them but two.",
      },
    ],
    opts: [
      {
        t: "Send him whatever he needs.",
        cost: 1,
        priests: 3,
        text: "I’ll send linen and good ink, Pharaoh, and somebody patient. I’ll say that it came from you. He may not write back.",
      },
      {
        t: "One jar out of all those isn’t bad.",
        priests: -4,
        text: "No, Pharaoh. It’s only that he said the same thing about the whole of Egypt, that it’s only one jar, and I’ve been trying to work out what he meant.",
      },
    ],
  },
  // Three to five months later.
  festival: {
    text: "I’ve walked here from Abydos, Pharaoh. We had the great festival of Osiris last month, when he dies and we find him again. The priest had to say it all from memory, because the scroll is in {city}. He got as far as the finding, and he stopped, and he couldn’t think how it went. There were four thousand people there, and it was dark, and nobody had found him.",
    asks: [
      {
        t: "What did you all do?",
        text: "We waited, Pharaoh. Then an old woman at the back called out what she thought came next, and somebody else said that it wasn’t that, and in the end we put it together between us. I expect that there were mistakes in it. We won’t know until the flood comes, or doesn’t.",
      },
      {
        t: "Couldn’t he have learnt it properly?",
        text: "He’s said it every year for thirty years, Pharaoh, with the scroll in front of him. I don’t believe that he ever read it. I think that he only liked to know that it was there.",
      },
    ],
    copies: [
      "I’ll have the whole of it copied for you.",
      "I ought to have thought of that, Pharaoh, and so ought we. It won’t be the same ones. But I’ll tell them that you listened to the end, because I had a wager with my brother that you wouldn’t.",
    ],
    home: [
      "Then they’re going home.",
      "All of them? ... I’ll have to sit down, Pharaoh. I had a whole speech for if you said no, and I practised it for ten days, and now I don’t know what to do with it.",
    ],
    stay: [
      "The scrolls stay where they are.",
      "Then I’ll tell them that, Pharaoh. They asked me to look at your face when you said it, so that I could describe it.",
    ],
  },
  // Most of a year later, from the city that has them now.
  settled: {
    text: "I didn’t think that I’d ever write this, Pharaoh, but there’s a queue. People here in {city} had never seen the scrolls, and now they stand in line with their children. Yesterday a girl asked me to read her the names of the doors, and I got to the two that I’d lost in the river, and I remembered one of them.",
    opts: [
      {
        t: "Then it was right to move them.",
        text: "I don’t know about right, Pharaoh. I dream about the old room most nights, and I always wake up before I’ve found the lamp. But I’ll go on opening the door in the morning.",
      },
      {
        t: "And the other one?",
        text: "The other one is still in the river, Pharaoh. I’ve left a gap for it.",
      },
    ],
  },
};

// The child who came along finds the pharaoh reading. `young` is up to nine.
export const INTERRUPTS = {
  young: {
    loves:
      "There you are! I’ve looked everywhere. There’s a boat down there with nobody in it, and I’m not allowed to go in it by myself, so you have to come. You can bring that with you if you want.",
    any: "Are you still reading? You said that it would only be a little while, and I’ve counted all the jars in the other room, and there are sixty. Come and play with me. Please?",
  },
  older: {
    loves:
      "I thought that you might be in here. They’ve got a target set up behind the wall, and nobody to shoot against. I’d let you go first. Come on, that thing has been here for hundreds of years, and it’ll wait.",
    any: "The keeper told me not to disturb you, so I’m only standing here. ... I’ve been standing here for some time. Is it any good? I was going to ask whether you’d come outside.",
  },
  come: "Come on, then. I’ll finish it another day.",
  comeText: {
    young: "Really? Now? You haven’t even got to the end of the page! Quick, before you change your mind.",
    older:
      "You’re leaving it? For me? ... All right. I’m not going to let you win, though, just because you were nice about it.",
  },
  no: "Not now. I’m reading.",
  noText: {
    sulks: "You always say that. I’ll just be outside, then, on my own, if anybody wants to know where I am.",
    stays:
      "All right. ... Can I stay here if I don’t say anything? I won’t touch it. I’ll only look at the pictures from this side, and they’ll be upside down, and I don’t mind.",
  },
  together: "Come up here, and read it with me.",
  togetherText: {
    devout:
      "Am I allowed? Move up a bit. ... Oh, there are people in it! I thought that it would only be writing. Go slowly, because I want to see all of them.",
    doubting:
      "I suppose so. Move up. ... It’s longer than I thought. Has anybody ever checked whether it works?",
  },
};

// What a child asks about the picture in front of them, when they’re reading with the pharaoh. `faith` is how the answer
// pulls on the child: minus is towards the gods. `mine` is how giving it pulls on the pharaoh.
export const CHILD_ASKS = {
  judges: {
    devout:
      "Why are there so many of them, and why have they all got the same face? Do you have to talk to every single one?",
    doubting:
      "It says here that you tell them you never did anything wrong. But everybody has done something wrong. So does everybody lie to them?",
    answers: [
      {
        t: "There are forty-two, and each of them knows one thing about you.",
        faith: -1,
        mine: [0, 0, -0.4],
        mood: "afraid",
        text: "Which one knows about the jug? ... It doesn’t matter. I was only wondering which one it would be.",
      },
      {
        t: "You try to live so that it won’t be a lie.",
        faith: -0.6,
        mine: [0, -0.6, 0, 0, -0.4],
        mood: "calm",
        text: "And have you? You don’t have to tell me. You could just nod.",
      },
      {
        t: "Yes. I think that everybody does.",
        faith: 1,
        mine: [0, 0, 0.6, 0, -0.5],
        mood: "hurt",
        text: "Oh. ... Then who’s it for?",
      },
    ],
  },
  crocodile: {
    devout: "Is that one good or bad? He looks as if he’s smiling.",
    doubting: "Why would anybody want to be a crocodile, if they could be anything?",
    answers: [
      {
        t: "He’s good, if he’s you.",
        faith: -0.6,
        mine: [-0.4],
        mood: "pleased",
        text: "I’d be one just for a morning. I’d go right up to the boat where my teacher sits, and I wouldn’t do anything. I’d only look at him.",
      },
      {
        t: "Because nothing eats a crocodile.",
        faith: 0,
        mine: [0.3],
        mood: "calm",
        text: "Is that why you’ve got so many guards? So that you can be the crocodile?",
      },
      {
        t: "Nobody turns into anything. It’s a story.",
        faith: 1,
        mine: [0, 0, 0.6],
        mood: "hurt",
        text: "I know that. ... I just thought that you’d say which one you’d be.",
      },
    ],
  },
  scales: {
    devout: "That’s a heart in the pot, isn’t it? What happens if it’s too heavy?",
    doubting: "How would they get it out again to weigh it? And who puts it back?",
    answers: [
      {
        t: "Then something eats it, and you’re gone. So we keep it light.",
        faith: -1,
        mine: [0.3, 0, -0.5],
        mood: "afraid",
        text: "Mine feels all right. Feel it. Does it feel heavy to you?",
      },
      {
        t: "I don’t know what happens. I think about it a good deal.",
        faith: -0.2,
        mine: [0, 0, 0.2, 0, -0.8],
        mood: "calm",
        text: "You don’t know? I thought that you knew everything about it. I won’t tell anybody. You can think about it with me, if you like.",
      },
      {
        t: "It’s a way of saying that you should be kind.",
        faith: 0.6,
        mine: [0, -0.5, 0.3],
        mood: "calm",
        text: "Then why don’t they just say it? It would be much shorter.",
      },
    ],
  },
  mummy: {
    devout: "Is he asleep? Why is there a bird on him with a person’s head?",
    doubting: "He’s dead, isn’t he? You can tell me. I’ve seen a dead person. I saw the cook’s father.",
    answers: [
      {
        t: "That’s his soul. It goes out all day, and it comes home at night.",
        faith: -1,
        mine: [0, 0, -0.5],
        mood: "pleased",
        text: "Like the cat does! And does he leave the window open for it?",
      },
      {
        t: "Yes, he’s dead. The two women miss him.",
        faith: 0,
        mine: [0, -0.7, 0, 0, -0.3],
        mood: "hurt",
        text: "Which one of them would be me? ... I think that I’d be the one on this side, because you can see her face.",
      },
      {
        t: "It’s what people hope for. Nobody has ever seen it.",
        faith: 0.9,
        mine: [0, 0, 0.5, 0, -0.3],
        mood: "calm",
        text: "Perhaps they only come when nobody’s looking. Things do. I’ve got a mouse who’s like that.",
      },
    ],
  },
  swallow: {
    devout: "Can you really be a swallow? How do you learn the words for it?",
    doubting: "If you were a swallow, would you still know who I was?",
    answers: [
      {
        t: "Say it with me: I am a swallow, I am a swallow.",
        faith: -1,
        mine: [-0.3, 0, -0.4],
        mood: "pleased",
        text: "I am a swallow, I am a swallow! ... I didn’t feel anything. Did you? I think that I felt something in my arms.",
      },
      {
        t: "I’d know you from as high up as you like.",
        faith: -0.5,
        mine: [0, -0.7],
        mood: "pleased",
        text: "Then you have to come to my window, and I’ll leave something out. What do they eat? I’d better find out what they eat.",
      },
      {
        t: "When you’re dead, you’re dead.",
        faith: 1.1,
        mine: [0, 0.4, 0.7],
        mood: "hurt",
        text: "You needn’t have said it like that.",
      },
    ],
  },
  fire: {
    devout: "Are those monkeys guarding it? What are they guarding it from?",
    doubting: "Who lit it? And why doesn’t it burn the scroll?",
    answers: [
      {
        t: "They burn away whatever you’ve done wrong, and then they let you past.",
        faith: -1,
        mine: [0, 0, -0.5],
        mood: "calm",
        text: "Does it hurt? ... I’d let them do it, if you were there too. I’d want to hold on to something.",
      },
      {
        t: "It’s for the people who’ve hurt somebody.",
        faith: -0.6,
        mine: [0.5, 0.2, -0.2],
        mood: "afraid",
        text: "You’ve sent people to be hurt. I’ve heard them talk about it. ... Is it the same lake for a pharaoh?",
      },
      {
        t: "They’re baboons, and they’re only paint.",
        faith: 0.9,
        mine: [0, 0, 0.5],
        mood: "pleased",
        text: "That one’s got a face like the general. You’ve got to admit that he has.",
      },
    ],
  },
  field: {
    devout: "She’s ploughing! Do you still have to work when you’re dead?",
    doubting: "So you die, and then you get a farm? That’s all?",
    answers: [
      {
        t: "You do, but the corn is taller than you are, and nobody’s hungry.",
        faith: -0.9,
        mine: [0, 0, -0.4, -0.4],
        mood: "pleased",
        text: "Nobody at all? Then I’d plough. I’d plough for that. Would the oxen be ours, or do you have to share?",
      },
      {
        t: "The people who farm for us would think that it was plenty.",
        faith: -0.2,
        mine: [0, -0.3, 0, -0.7],
        mood: "calm",
        text: "I hadn’t thought of that. ... Do they get to have it here as well, or only there?",
      },
      {
        t: "I’d get somebody else to do the ploughing.",
        faith: 0.4,
        mine: [0, 0, 0.2, 0.6],
        mood: "calm",
        text: "But they’d all be dead too, and they’d have their own farms. I don’t think that you’d find anybody.",
      },
    ],
  },
  snakes: {
    devout: "It says that he dies every day. Doesn’t he get tired of it?",
    doubting: "Snakes just come out of their skins. I’ve seen one do it. It isn’t being born again.",
    answers: [
      {
        t: "He comes back every time, and so does the sun.",
        faith: -0.9,
        mine: [0, 0, -0.5],
        mood: "calm",
        text: "And then so will we. ... Is that right? I’d like it better if you said it instead of me.",
      },
      {
        t: "Perhaps that’s all that dying is. You leave the skin.",
        faith: -0.3,
        mine: [-0.4, 0, -0.1],
        mood: "calm",
        text: "I’d want to keep some of mine. I’ve got a good scar on this knee.",
      },
      {
        t: "You’re right. Somebody saw a snake, and hoped.",
        faith: 0.8,
        mine: [0, 0, 0.5, 0, -0.3],
        mood: "pleased",
        text: "I’m right? Will you tell my teacher that? Will you write it down, so that I can show him?",
      },
    ],
  },
};

// Months after reading together, or after a child was told no.
export const LATER_CHILD = {
  made: {
    text: "I’ve made you something. It’s only on a bit of broken pot, because nobody would give me papyrus. That’s the swallow, and that’s you. I couldn’t remember all of the words, so I’ve put in some of my own, and I left a gap for the name, the way that they do.",
    opts: [
      {
        t: "I’ll take it with me when I go.",
        love: 9,
        faith: -1,
        mood: "pleased",
        text: "You can’t take it yet! It isn’t finished. I haven’t done its other wing. You’ll have to stay until I’ve done the wing.",
      },
      {
        t: "Whose name goes in the gap?",
        love: 5,
        faith: -0.3,
        mood: "calm",
        text: "Anybody’s. That’s what it’s for. I thought that I might do one for the cook as well, because she hasn’t got one, and I asked her, and she said that people like her don’t.",
      },
      {
        t: "Have you done your lessons?",
        love: -7,
        faith: 0.6,
        mood: "hurt",
        text: "This was ... No. I’ll go and do them now.",
      },
    ],
  },
  waited: {
    text: "I was playing pharaohs with the others today. I was you. I sat down and I unrolled the tablecloth, and when they came to ask me for things, I said, not now, I’m reading. They thought that it was very funny. I did it just like you.",
    opts: [
      {
        t: "I’m not reading now.",
        love: 10,
        mood: "pleased",
        text: "Is that you being you, or are you playing? ... Then come outside. I’ll be the pharaoh, and you can come and ask me for something, and I’ll say yes.",
      },
      {
        t: "One day you’ll have to read it too.",
        love: -1,
        faith: -0.9,
        mood: "calm",
        text: "I know. I’ve started. I got the kitchen boy to tell me what’s in it, and he says that it’s mostly about doors.",
      },
    ],
  },
};
