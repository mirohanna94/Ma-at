// Everything that is said about the festival of drunkenness. {n} is whoever is spoken of. On that
// night nobody knows who the pharaoh is, so people say “friend”. The first line is Yousef's, word for word.
export const NOTES = {
  held: "They drank to Hathor at {city} all night, and in the morning they saw her.",
  hungry:
    "You held a festival at {city} in a hungry year. People drank on empty stomachs, and some of them asked who had paid for it.",
  everywhere: "every city",
  deed: "You let people drink to Hathor all night at {city}",
  widow: "A family at {city} has been given bread, because their father drowned at the festival.",
  born: "A great many children have been born at {city}, all in the same month.",
};

export const ASKS_YOU = {
  first:
    "Great Pharaoh! My heart beams with pride as I announce to you that our wine has been found pleasing to the gods. With this wine, and your royal decree, we are ready to celebrate a festival of drunkenness.",
  angry:
    "I was at {city} last week with a boatload of jars, Pharaoh, and nobody sang while we were unloading them. I’ve been doing this for a long time and I’ve never carried wine in that kind of quiet. They’re angry, and I think that they’re tired as well. If you’d give them one night with the goddess, I’d see to the rest of it.",
  again:
    "The river’s up and the jars are shut, Pharaoh, and people have begun to stop me in the street. They don’t ask. They say that it’s a warm year, and then they stand there. So I said that I’d come and tell you that it’s a warm year.",
  yours:
    "You want us to hold it, Pharaoh? I’ve been walking up and down outside my own door for a week, wondering how to put it to you. I had a speech, and it had the word “beaming” in it. Where shall we take the jars?",
  hungry:
    " I ought to tell you that there are people who haven’t eaten today, and they’ll be able to smell it.",
};

export const QUESTIONS = [
  {
    t: "What goes wrong at these festivals?",
    text: "The river does, Pharaoh. It’s high now, and it’s dark, and after the third cup it doesn’t look deep. Then people hit each other, and then they cry about it, and one year there was a goose that I’d rather not go into. And they talk. Somebody will carry a thing about with him all year, and he’ll tell it to whoever happens to be sitting there.",
  },
  {
    t: "Will anybody stay sober?",
    text: "Six of us, Pharaoh. We draw straws for it, and I’ve lost three times running, so I’ve started to look at who cuts the straws. We go round with water, and we turn people on their sides, and just before it gets light we wake them all up with the drums. That’s the part that it’s for. If you’ve slept through her coming out, then all that you’ve done is get drunk.",
  },
];

export const WHERE = {
  one: "Hold it at {city}.",
  all: "Hold it in every city, all on the same night.",
  no: "Not this year.",
  noAnswer: {
    hungry:
      "No. I think that’s right, Pharaoh, and I’m glad that it was you who said it. I’ll keep the jars at the back. They’ll be better for it, and with some luck so will the year.",
    any: "Then they’ll stay where they are, Pharaoh. I’ll tell people that the wine isn’t ready. They know when I’m lying about wine, but they’ll see that I meant it kindly.",
  },
  where:
    "Then we’ll have the jars on the river by tonight, Pharaoh. It begins when somebody lights the first lamp, and from then on nobody will know who anybody is. That goes for you too, if you were to borrow a cloak. Where will you be?",
};

export const YOU = {
  there: "I’ll be there, in a borrowed cloak, with a cup.",
  thereDry: "I’ll be there, in a borrowed cloak, with a cup of water.",
  guarded: "There’ll be Medjay on the bank, and at every corner.",
  guardedSub: "Fewer people drown, and hardly anybody says what they think",
  home: "At home. It’s their night, and they’ll be happier without me.",
};

export const NIGHT = {
  arrive:
    "The cloak smells of somebody’s goat, and nobody gives you a second look. There are lamps all the way down to the water, and people are singing two songs at once. A woman whom you’ve never seen puts a cup in your hand and closes your fingers round it. It’s your own wine. It tastes better out here than it ever has at your table.",
  hushed:
    "The cloak smells of somebody’s goat, and there are lamps all the way down to the water. But they haven’t forgotten what happened to the last person who talked too much on a night like this. People look at your feet when you sit down, to see whether they’re clean. They sing, and they pour for you, and they tell you that the pharaoh is very good to them.",
  sit: "Sit down beside the nearest lamp.",
  move: "Get up, and go on to the next lamp.",
  drums:
    "You must have closed your eyes. It’s still dark, but the drums have changed. They’re close now, and quick, and somebody is walking between the sleeping people and shaking a rattle over every face. They get up with straw in their hair and hold on to each other. Everybody is looking at the doors of the temple.",
  look: "Stand up with the rest of them, and look.",
  dawn: "They carried her out just as the light came, and for as long as it takes to breathe in, nobody made a sound. Every face in the square was turned the same way, and yours was one of them. Then somebody laughed, and a child asked whether there was any bread. A woman took the cup out of your hand as she went by. It was hers.",
  askForThem: "Ask her to let them stay as happy as this.",
  askForSelf: "Ask her for something for yourself.",
  keepQuiet: "Say nothing, and walk back to the boat with them.",
  asked:
    "You weren’t the only one. All round you people were moving their lips, and none of them was asking for much. Somebody wanted a dry roof. Somebody wanted his brother to write. You could hear her earrings when the men who carried her turned round, and it sounded a little like an answer.",
  askedSelf:
    "She went past, near enough to touch. She has a cow’s ears, and she looked as if she’d heard every word, and as if she’d heard it before. An old man beside you said that it only works if you ask for all of us. He didn’t say how he knew what you’d asked for.",
  walked:
    "Nobody hurried. Two men were carrying a third one home on a door, and he was explaining something to them. By the time you got to the boat, you’d been told by four different people to look after yourself, and one of them had given you an onion.",
};

// ---- Who sits beside the lamp ----

export const SLIPS = {
  plot: {
    role: {
      priests: "Scribe from the temple",
      army: "Soldier without his sandals",
      gov: "Boatman",
      family: "Washer of cups",
    },
    open: {
      priests:
        "You’ve got a kind face. I write for the temple, so I look at faces all day, there’s nothing else to look at. I’m not allowed to say what I wrote yesterday. It was a list. It had all the parts of Egypt on it, and who’s going to get them, and I said to {n}, you’ve made a mistake, these belong to somebody. And {n} just looked at me. I’ve been drinking since he looked at me.",
      army: "Do you know what a horse costs? Neither do I. My captain used to have a donkey called Auntie. He went in to see {n} with the donkey, and he came out again with a horse, and I asked him what it was for. He said that it was for not asking. So I’m asking you. What does anybody want from a captain that’s worth a horse?",
      gov: "I’ve rowed four governors to the same fish pond this month, friend, always at night, and {n} was the first of them. Nobody has ever come home with a fish. One of them was sick over the side of my boat, and he kept on saying that he’d sworn it now, and he couldn’t unswear it. I gave him an onion. I don’t know what else you do.",
      family:
        "I wash the cups in the pharaoh’s house. There, now you know somebody. And there’s one that I’m not to wash. It’s just like the pharaoh’s own, it’s got the same chip in it, and it lives behind the flour. I said, who drinks out of that? And they said that nobody does, yet. What do you think they meant by yet?",
    },
    ask: "Go on. Who else knows about it?",
    askAnswer:
      "Who else? I don’t know. I’d have to think, and I’ve only got the one ... you’re not drinking. Why aren’t you drinking? You’ve been holding that cup the same way since I sat down. ... You’ve got very clean feet, friend.",
    seize: "Take off your hood, and call the guard.",
    seizeAnswer:
      "Oh. No. I know you. You’re on the wall at home, only you’re bigger there. I didn’t say anything. I was telling a story, it was only a story, wasn’t it? Tell them that it was. Why has everybody stopped singing?",
    cloak: "Put your cloak round {him}, and let {him} sleep.",
    cloakAnswer:
      "That’s kind. That’s really kind of you. Nobody’s like that where I work. I’m never going to tell anybody that it was you. Who are you?",
  },
  hold: {
    role: "Steward of a big house",
    open: "I work for {n}, and there’s nobody in this city as clever as {n}. Do you know what the pharaoh got, instead of the tax? A letter about mice. I wrote it. I put in how many mice there were. But I’ve met those mice, friend, and they’ve got shovels, and they work at night, and one of them is my brother-in-law.",
    all: "“Tell your mice that the pharaoh’s boat will be there in the morning, with sacks.”",
    allAnswer:
      "With sacks! That’s good, that’s very ... how would you know when the pharaoh’s boat is coming? ... Oh, no. Oh, I’m going to be a mouse, aren’t I? I’m going to be the first mouse that they hang up by the tail.",
    half: "“Tell {n} that the pharaoh has met the mice, and would like half of it back.”",
    halfAnswer:
      "Half? And nobody is going to be ... only half? {n} will think that I made it up. I’ll say that you had a goat on you. No, I won’t say that. I’ll say that you were very tall.",
    none: "Laugh with him, and remember the word “mice”.",
    noneAnswer:
      "It’s funny, isn’t it? I told my wife, and she didn’t laugh at all. She said that it’s all right until there’s a real mouse.",
  },
  memory: {
    role: "Somebody at the next lamp",
    before: "I only say this once a year, friend, and I need three cups first.",
    own: "“It was me. I did that. I’m sorry.”",
    ownAnswer:
      "You? You’re not the ... hold the lamp up. ... Well. I’ve said it now, and I’m not going to take it back, because it’s true. I’ve been wanting to say it to you for so long that I had a better way of putting it. ... Your cup’s empty. Give it here.",
    should: "“What ought the pharaoh to have done?”",
    quiet: "Fill the cup up for them, and don’t say who you are.",
    quietAnswer:
      "Thank you. You’re a good listener. Most people tell me about their own thing, and then I have to be sorry for them.",
  },
  lie: {
    role: "Carver’s mate",
    open: "I cut the pharaoh’s words into walls. I’m good at it, I do the birds. And my cousin was there, you see, at one of the things that I had to carve. He was standing right there when it happened. And he says that it didn’t happen. So I’ve got this bird, it’s the best one that I ever did, and it’s in the middle of a lie.",
    ask: "“Then why did you carve it?”",
    askAnswer:
      "Because I’ve got four children, friend, and because nobody asks the man with the chisel. You could tell the pharaoh that, if you ever meet the pharaoh. I expect that it’s lonely, being the only one who knows. Only it isn’t the only one, is it? There’s me and my cousin.",
    own: "“It was a good bird, though.”",
    ownAnswer:
      "You’ve seen it? You’ve really seen it? It’s the feathers. Nobody ever looks at the feathers. ... It was a very good bird.",
  },
  thief: {
    role: "Lamp boy from the temple",
    open: "I’m nearly eleven, so I’m allowed one. I do the lamps in the god’s house, and I do them in {n}’s room as well. He counts his bed. He really does, he gets down on the floor and counts it, and it clinks. My bed doesn’t clink. I looked, because I thought that perhaps they all did it if you got them right.",
    send: "“Somebody will come and look at that bed tomorrow. You were never here.”",
    sendAnswer:
      "I was, though. I’m still here. ... Oh, I see. Then who’s been drinking my wine? That’s a good one. I’ll use that.",
    leave: "“Perhaps that’s how you sleep when you’re old.”",
    leaveAnswer: "On the clinky bits? No wonder he’s always cross in the morning.",
  },
  child: {
    any: "Don’t say anything. I can see that you’re going to. I came on the baker’s boat, and I paid for it myself, sort of. Nobody here knows who I am. A man told me that I was in his way, and that I should move my big feet, and I’ve been happy ever since. How did you know that it was me?",
    drinks:
      "You’re going to count them. Everybody at home counts them, and they think that I can’t hear it. The man next to me has had as many as I’ve had, and he’s only the man next to me, so nobody’s counting his. I came all this way so that nobody would count.",
    home: "We’re going home. Now.",
    homeAnswer:
      "Of course we are. I should have known, I saw a cloak standing up straight. You’re the only person in this whole city who’s standing up straight.",
    sit: "Sit down. We’ll have one together, and then we’ll go and see her come out.",
    sitAnswer:
      "Together? You and me, here? ... You’ve got somebody’s hair on your cloak, did you know that? I think it’s goat. Don’t take it off, it’s the best you’ve ever looked.",
    swap: "Give me yours, and take mine. There’s water in mine.",
    swapAnswer:
      "Water? You’ve been sitting here all night with water? ... And nobody noticed? I didn’t think that you could do that. All right. Give it here. It’s horrible, isn’t it? It doesn’t do anything.",
    blind: "I never saw you.",
    blindAnswer:
      "Thank you. I never saw you either. ... You look nice, though, with your hood down. You look like somebody.",
  },
};

// When there is nothing to give away, people still have something to tell.
export const STORIES = [
  {
    role: "Carpenter",
    open: "I made the big chair that the pharaoh sits on. I did, I made it, and one of the legs is short. I put a bit of bread under it on the first day, because there wasn’t any time, and I thought that I’d go back. That was six years ago. Whenever there’s a feast I stand at the back and I don’t look at the pharaoh. I look at that leg.",
    opts: [
      {
        t: "“I’d wondered about that.”",
        text: "You’d wondered? Why, has it been moving? Has somebody said something? I knew it. I’ll go in on my hands and knees tomorrow with a new bit of bread.",
      },
      {
        t: "“It’s never moved. Not once.”",
        text: "It hasn’t, has it? It’s very good bread. My mother made it.",
      },
    ],
  },
  {
    role: "Woman looking for a goat",
    open: "Have you seen a goat? She’s white, and she’s had more than I have. She drank out of the bowl that was for the goddess, and then she looked at the priest, and she kept on looking at him, and he said that it was a sign. I didn’t like to say that she always looks like that.",
    opts: [
      {
        t: "“I think that I may be wearing her.”",
        text: "You’re what? ... No, that’s her brother. I’d know him anywhere. He had the same trouble with bowls.",
      },
      {
        t: "Get up, and help her look.",
        text: "She’ll be up on something. Look up, not down. That’s what people never do, they look for a goat where they’d be themselves. ... There. She’s on the roof of the tax office. Leave her, she’s all right. She’s never been so happy.",
      },
    ],
  },
  {
    role: "Young man with a lamp",
    loves: 1,
    open: "I’m going to tell her tonight. I’ve been going to tell her since the year of the low river. She’s over there, the one who’s laughing. I’ve had two cups so that I’d be brave, and then another two because it didn’t work, and now I’m brave, but I’ve forgotten how it starts. How would you start?",
    opts: [
      {
        t: "“Tell her what you’ve just told me.”",
        text: "About the low river? All of it? ... She was there, you know. She fell in. That’s how I ... yes. All right. Hold my lamp. If I come back very quickly, don’t say anything to me.",
      },
      {
        t: "“Don’t say anything. Ask her to dance.”",
        text: "I can’t dance. ... She can’t either, look at her! She’s terrible! Oh, she’s wonderful. Hold my lamp.",
      },
    ],
  },
  {
    role: "Bricklayer",
    open: "I’ll tell you what’s wrong with the pharaoh. The pharaoh’s never carried a brick. I don’t mean it unkindly. I’m only saying that if I had one hour, and one brick, there’s a lot that could be settled between us. I met one once, you know. Not this one. He was much shorter than they carve them.",
    opts: [
      {
        t: "“And what would you say, in that hour?”",
        text: "Say? I wouldn’t say anything. I’d hand over the brick. You find out who somebody is by where they put it down.",
      },
      {
        t: "“Have you got one with you?”",
        text: "A brick? Now? ... I have, as it happens. I was sitting on it. Go on, then. ... Oh, that’s not bad. You bent your knees. Somebody’s shown you that.",
      },
    ],
  },
  {
    role: "Very old woman",
    open: "I was at one of these when I was sixteen, and I drank so little that they were cross with me. So in the morning, when they brought her out, I was the only one who wasn’t holding on to somebody. And she looked at me. I don’t mean that she seemed to. I’ve been married for fifty years, and I’ve never told him.",
    opts: [
      {
        t: "“What did she look like?”",
        text: "Like my mother, before I’d done whatever it was. ... I’ve not found a better way to say it, and I’ve had a long time to look.",
      },
      {
        t: "“Why are you telling me?”",
        text: "Because you’re holding that cup like somebody who’s come to see her as well. Drink some of it, dear. She doesn’t mind that. It’s how you get your shoulders down.",
      },
    ],
  },
];

export const CAREFUL = {
  role: "Somebody at the next lamp",
  open: "It’s good wine. The pharaoh’s wine is very good wine, and the pharaoh is very good to give it to us. I’ve got nothing else to say about the pharaoh. I haven’t even thought about the pharaoh. Are you from here? I don’t think that I’ve seen you before.",
  opts: [
    {
      t: "“You can say what you like. Nobody’s listening tonight.”",
      text: "That’s what they told my neighbour. ... Well, good night. I live over there. No, not that one. I live a long way away.",
    },
    {
      t: "Drink with them, and talk about the fishing.",
      text: "The fishing! Yes. I’ve got a lot to say about the fishing. You’re all right, you are. I had you down as something else.",
    },
  ],
};

// ---- When the pharaoh wasn't there ----

export const GUARDED = {
  open: {
    any: "It went off quietly, Pharaoh. We pulled nine out of the water and sat them down in a row to dry, and one of them wanted to go back in, because he’d left his brother’s hat there. I’ll say one thing. They sang when we weren’t near, and when we came round the corner they hummed. I don’t suppose that it’s what your goddess had in mind.",
    plot: "It went off quietly, Pharaoh, apart from one. He stood up on a bench and said that this time next year it wouldn’t be you who was paying for the wine, and that {n}’s friends would be. Then somebody got him by the belt and he sat down very suddenly. My men have got the two of them in a shed. They’re both asleep.",
  },
  ask: "Wake them up, and find out what he meant.",
  askAnswer:
    "He meant it, Pharaoh. It took him until noon to remember saying it, and then he went the colour of milk and told us all the rest. I’ve seen men hold out against a stick for three days. I never saw one hold out against that kind of headache.",
  free: "Give them some water, and let them go home.",
  freeAnswer:
    "They’ll never believe that it was you who said so, Pharaoh. I’ll tell them, though. They’re only porters. But I’d be a bit careful of {n}, if I had your chair.",
  thanks: "Your men can have what’s left of the wine.",
  thanksAnswer:
    "There’s a jar and a half, Pharaoh, and there are forty of us. I’ll have to be very fair about it. They’ll be glad. They stood there all night and smelled it.",
};

export const HOME = {
  open: "It’s over, my lord. We could hear it from here when the wind was right. Two men have exchanged houses, and neither of them can say whose idea it was. There’s a priest on the roof of the grain store who’d like a ladder. And I’m told that when they carried her out, you could have heard a fly walk.",
  ask: "What did they say about me?",
  said: [
    "That you hadn’t come, my lord, and that they’d thought you wouldn’t dare to. I’m sorry. I was told it by somebody who’d said it himself, and he’d come to me to apologise.",
    "They didn’t say very much, my lord. There’s a new song, and you’re in the last verse, but by the time they got that far, nobody could remember it.",
    "They drank to you before they drank to her, my lord, and the priests had to ask them to do it again the other way round.",
  ],
  sleep: "Then let them sleep it off.",
  sleepAnswer:
    "I’ll have the horns kept quiet until noon, my lord. I’ve given the scribes the morning as well. I found one of them in the papyrus, and he’d been filed.",
  names: "I want the names of the ones who spoke against me.",
  namesAnswer:
    "Of the ones who ... yes, my lord. I can get you a list. It’ll be a list of everybody who has an enemy. They’ll sing more quietly next time, if that’s what’s wanted.",
};

// ---- Months later ----

export const LATER = {
  role: {
    widow: "Widow from {city}",
    fisher: "Fisherman from {city}",
    cloak: "Somebody with a folded cloak",
    midwife: "Midwife from {city}",
    couple: "Young man with a lamp",
    owner: "Beer seller from {city}",
  },
  widow:
    "My husband was at the festival, Pharaoh, and he was the only one who’d stayed sober. He’d drawn the straw. A girl went in after her sandal, where the steps are, and he got her out, and I think that he was tired by then. She comes and sits with me. She’s brought me the sandal. I don’t know what I’m supposed to do with it. People tell me that he’d have been proud, and I say yes.",
  bread: "There’ll be bread at your door for as long as you live there.",
  breadAnswer:
    "Thank you. I’ll tell the children that it’s from the goddess, Pharaoh, if you don’t mind. They’re angry with her, and I’d like them to have a reason to stop.",
  rope: "There’ll be a rope along that bank before the next one. Tell me where to put it.",
  ropeAnswer:
    "By the third step, Pharaoh. It’s slippery there, and it looks like a step, and it isn’t one. He told me about it for years. He’d told everybody.",
  dies: "It’s a sad thing. But it’s a river, and people drown in it.",
  diesAnswer: "Yes, Pharaoh. That’s what the girl’s father said to me. He didn’t look at me either.",
  ropeLater:
    "It’s about the rope, Pharaoh, the one along the bank. I was against it, because it gets in the way of my nets. Well, my own boy went in last week, in the middle of the day, and there wasn’t any festival. He’d been told a hundred times about that step. He was hanging on to your rope when I got there, and he was more frightened of me than he was of the river.",
  ropeGood: "What did you say to him?",
  ropeGoodAnswer:
    "I couldn’t say anything, Pharaoh. I sat down on the step and I held on to his ear. We were there for quite a while. He’s asked me since whether I’d mind letting go sooner another time.",

  cloak:
    "I’ve come about this, Pharaoh. I woke up with it on me. It smells of goat, and I thought that it was only a cloak, and then my sister washed it and there’s gold thread in the hem. I’ve been ill for a month, trying to remember what I said to you. I do remember. It was about {n}. It’s true, all of it, and I’d sooner say it sober. I haven’t brought anything to write on, but I’ve got it by heart.",
  cloakTell: "Sit down, and tell me from the beginning.",
  cloakTellAnswer:
    "You could have had me taken away that night, Pharaoh, and you put your cloak on me. I told my sister that. She said that if I didn’t come, then she would. ... It began with a supper.",

  born: "I’ve had fourteen since the new moon, Pharaoh, and I’ve hardly sat down. I don’t have to ask anybody when it happened, because I can count to nine, and so can their mothers’ mothers. They’re all called after Hathor. You stand in the street and shout for one, when they’re old enough, and you’ll have the whole road coming in to supper. Except for one, and his father was very firm about it. He’s called Jug.",
  bornLinen: "Send linen for all fourteen of them.",
  bornLinenSub: "Costs 1 linen",
  bornLinenAnswer:
    "Fourteen lengths, Pharaoh, from the palace? They’ll be the best dressed babies that ever dribbled. I’ll do Jug’s myself. I feel that somebody ought to be on his side.",
  bornJug: "I’d like to see Jug.",
  bornJugAnswer:
    "I’ve got him here, Pharaoh. I couldn’t leave him, his mother’s asleep at last. There. He’s got ears like it as well, hasn’t he? They told me that he was named for the wine, but I think that they just looked at him.",

  couple:
    "You won’t know me, Pharaoh. I talked to somebody at the festival, somebody in a cloak, who held my lamp for me. When I came back there was nobody there, and the lamp was still burning on the wall with a stone round it so that the wind couldn’t get at it. I’ve asked everybody. She said yes, you see, and I wanted to say so. Then the baker said that it might have been you, and I said that you’d never have been so careful with a lamp.",
  coupleYes: "How does it start, when you tell it now?",
  coupleYesAnswer:
    "It starts with ... it was you. It was! I’d never told anybody that I’d forgotten how it started. ... It starts with the low river, Pharaoh. You told me to begin there. She says that I pushed her in.",
  coupleNo: "It must have been somebody very careful.",
  coupleNoAnswer:
    "That’s what we thought. Well, if you should hear who it was, we’re by the well, the house with the blue door. There’s always something in the pot. And I’ve still got the lamp.",

  hushed:
    "I sell beer at {city}, Pharaoh, and I’ve sold less of it since the festival than I’ve ever sold in my life. They come in and they look to see who’s sitting there. Somebody told the pharaoh something when he was drunk, and he was gone in the morning, and his cup’s still on my shelf. They used to complain about you all evening. I never thought that I’d miss it.",
  hushedFree: "Send him home, and pay for a round of beer in my name.",
  hushedFreeSub: "Costs 1 gold",
  hushedFreeAnswer:
    "They won’t drink it, Pharaoh. Not at first, they’ll all sit and look at it. Then he’ll walk in and pick up his cup, and somebody will say something rude about you, very quietly. And then I think that it’ll be all right.",
  hushedStay: "People should learn to hold their tongues.",
  hushedStayAnswer:
    "They have, Pharaoh. You could hear a mouse in there. I only came because I thought that you’d want to know that you won’t be hearing anything else.",
};
