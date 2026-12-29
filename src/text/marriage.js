// Marrying again: what is said when there's nobody to come after the pharaoh, by the second wife, and by the first one.
// `f` holds the names and words that a line needs: wife, second, city, brother, child, he, him, his, He.
// What the wife does once she is on the throne herself is in marriage-her.js.

// ---- There's no child

export const NO_HEIR = {
  first: (f) =>
    `There’s something that I’ve been asked to say to you, my lord, and I’ve been putting it off since the new moon. There’s no child in this house. If you fell off the barge tomorrow, I wouldn’t know whom to wake first, and the governors have begun to ask each other the same question when they think that I’ve left the room.`,
  again: (f) =>
    `I said that I wouldn’t raise it again until I had to, my lord, and now I have to. A man in the Delta has been telling people that his grandmother was a pharaoh’s daughter. Nobody laughed at him, and a year ago they would have, because a year ago they thought that there’d be a child by now.`,
  whatElse: "What do other people do, when there’s no child?",
  whatElseText:
    "They do one of two things, my lord. They marry somebody else, or they bring up a child that isn’t theirs. There was a stable master in the last Ramesses’ time who had no children, and he had his own wife written down as his daughter, so that his brothers wouldn’t get the house. She brought up three children who’d been born to a servant, and in the end she made all three of them her heirs. People thought it odd for about a month.",
  wife: (f) => `Has anybody said this to ${f.wife}?`,
  wifeText: (f) =>
    `Nobody has said it to her face. But the women who wash the linen know what isn’t in it, my lord, and they talk, so I’d be surprised if she hadn’t heard it from the other side of a door.`,
  marry: "Then I’ll marry again.",
  adopt: "Then I’ll bring up somebody else’s child as my own.",
  husband: "Then I’ll marry.",
  none: (f) => `I have ${f.wife}, and I’m not looking for anybody else.`,
  noneText: (f) =>
    `Then that’s what I’ll tell them. I’ll be honest with you, my lord, I had hoped that you’d say it, although it makes my work harder. She’ll hear of it before supper. I shan’t be the one who tells her, but she will.`,
  later: "We’ve got time. Ask me again in a year.",
  laterText:
    "Yes, my lord. I’ll tell the governors that you’re thinking about it, which they’ll take to mean that you aren’t.",
};

// What can be said to her, in her own rooms.
export const TELL_HER_FIRST = {
  t: "There’s no child in this house. We ought to talk about it.",
  text: (f) =>
    `I wondered which of us would say it. I’ve been to the doctor, and I’ve slept with a frog made of green stone under my pillow, and I’ve drunk something that I won’t describe to you. I count the days, every month, and then I stop counting and wash my face and come in to supper. What is it that you’ve come to say?`,
  textLost: (f) =>
    `I wondered which of us would say it. I go past their door with my eyes shut, like somebody walking in the dark in her own house, and I know exactly how many steps it is. What is it that you’ve come to say?`,
  only: "That I’d rather have you and no child than anybody else and ten.",
  onlyText:
    "You’ll be told that you can’t say that. But you’ve said it, and I heard it, and I’m going to hold on to it whatever they talk you into. Come here. You’re standing there as though I were a delegation.",
};

// ---- Choosing

export const CHOOSE = {
  text: (f) =>
    `I thought that you might say so, my lord, and I’ve asked about, quietly. There are three women whose families would be glad of it, and who’ve said themselves that they’d be willing, because I had each of them asked when her father wasn’t in the room. You can only marry one of them, so I’ll tell you what I know.`,
  back: "Tell me about the others again.",
  not: "No. I can’t do this to her.",
  notText:
    "Then I’ll write to the three families and say that the stars were against it. Stars are very useful, my lord. Nobody ever writes back to one.",
  take: (name) => `Marry ${name}.`,
};

export const BRIDES = {
  governor: {
    label: (f) => `From the ruling house of ${f.city}`,
    role: (f) => `Your second wife, from ${f.city}`,
    text: (f) =>
      `${f.name} is the daughter of the house that leads ${f.city}, my lord. She keeps their accounts, and I’ve seen them, and I’d hire her. The city would be yours for as long as she was happy here. If she weren’t happy, I expect that we’d hear about it from the whole city at once.`,
  },
  singer: {
    label: () => "Sings for Amun at Thebes",
    role: () => "Your second wife, a singer of Amun",
    text: (f) =>
      `${f.name} sings in the temple at Thebes, my lord, and she’s the high priest’s niece, which he mentioned to me four times. The priests would take it as a great kindness. She’s one of eight, and her mother was one of nine, and I believe that he thought I’d find that more interesting than the singing.`,
  },
  widow: {
    label: () => "A soldier’s widow from Memphis",
    role: () => "Your second wife, from Memphis",
    text: (f) =>
      `${f.name} is a widow, my lord. Her husband was one of the men who didn’t come back from the south, and she’s been weaving to keep herself. I put her on the list because of what I saw when I called there. Every child in the street was sitting on her step, and none of them was hers. The court would say that she’s nobody. The harbour would say that she’s one of them.`,
  },
};

export const WHO_TELLS = {
  text: (f) =>
    `I’ll have the contract drawn up tonight, my lord. There’s one more thing, and it can’t be put in a contract. ${f.wife} doesn’t know yet. Somebody has to tell her, and I’d ask you to think about who.`,
  self: "I’ll tell her myself, now, before anybody signs anything.",
  after: "I’ll tell her when it’s settled.",
  you: "You tell her.",
};

// How she takes it. The one who hears it from you takes it best, and all of them hide something.
export const TOLD = {
  self: {
    any: (f) =>
      `You came to tell me yourself, and you’ve run, because you’re out of breath. I’m glad about that. I’ll be glad about it properly in a day or two. I always knew that somebody would walk in here one evening and say this, and I used to pray that it would be the vizier, because then I could have thrown something.`,
    guarded: (f) =>
      `I see. Yes. It’s quite sensible, and I’d have advised it myself if anybody had asked me. She’ll want the rooms on the garden side, because they’re cooler in the summer. I’ll have the chests moved. Was there anything else?`,
    gentle: (f) =>
      `How old is she? No, don’t tell me yet. She’ll be frightened, coming here, with all of us standing in a row to look at her. I was. Somebody ought to be kind to her on the first day, and I’m trying to find out whether it can be me.`,
    harsh: (f) =>
      `So I’m to be the first wife. There’s a word that nobody uses until there’s a second one. You can marry her, since I can’t stop you. But don’t stand there and wait for me to tell you that it’s all right.`,
  },
  after: {
    any: (f) =>
      `It’s settled. So there was a day when it wasn’t settled yet, and you had supper with me on that day, and you talked about ducks. I’ve been trying to work out which supper it was. Was it the one when you had two helpings?`,
    guarded: (f) =>
      `Yes, I’d heard that it was settled. I hope that you’ll both be very well. You needn’t look at me like that. I’ve been to a great many weddings, and I know when to throw the flowers.`,
  },
  you: {
    any: (f) =>
      `The vizier has been to see me. He’d learned it by heart, and he got as far as “for the good of the Two Lands”, and then he forgot the rest of it and sat down on my linen chest. I gave him some water. I’d like you to know that somebody in this palace cried about it, and that it was him.`,
    guarded: (f) =>
      `Your vizier was very correct. I told him that I was honoured to be informed. I’d just as soon not talk about it, if that’s agreeable to you, and I believe that it must be, since you sent him.`,
  },
  stay: "Nothing changes between us.",
  stayText: {
    any: "Everything changes, and you know that it does. But it was kind of you to say it, and I’d have minded more if you hadn’t.",
    guarded: "Of course it doesn’t.",
  },
  sorry: "I’m sorry. I didn’t know how to do it well.",
  sorryText: {
    any: "No. I don’t think that there’s a way of doing it well. There are only ways that are worse than others.",
    guarded: "There’s nothing to be sorry for. You’re the pharaoh.",
  },
  nothing: "Leave her alone for tonight.",
};

// ---- The second wife

export const WEDDING = {
  text: {
    any: (f) =>
      `They’ve all gone home at last, Pharaoh. I’ve been smiling since this morning, and I think that my face has stuck. I don’t know what I’m to call you when there’s nobody else in the room. Nobody told me, and I didn’t like to ask, because they all assumed that somebody else had.`,
    timid: (f) =>
      `I’ve counted the doors, Pharaoh, so that I’ll be able to find my way back to this one. There are thirty-one. I beg your pardon. I talk when I’m frightened, and I’ve been frightened since the boat.`,
    brave: (f) =>
      `Well, that’s done. I’ve been looked at by so many people today that I feel like something for sale. I looked back at them, and most of them stopped. I’d like us to be honest with each other, Pharaoh. I know what I’m here for.`,
  },
  wife: "How was my wife with you today?",
  wifeCold: (f) =>
    `She was very gracious. She gave me a ring in front of everybody, and she kissed me on both sides, and her hands were as cold as river stones. I thanked her. Then I saw her count the people in the room, in the way that one counts plates.`,
  wifeWarm: (f) =>
    `She found me hiding in the linen room before it began, and I thought that she’d be angry. She fixed my hair. She said that they’d done it wrong and that it would have come down by noon. She didn’t say anything else, but she stayed until I’d stopped shaking.`,
  home: "Do you miss your home?",
  homeText: (f) =>
    `I’ve only been gone for four days, so it would be silly. Yes, I do. At home there’s always somebody shouting for somebody. It’s so quiet here that I can hear the guards thinking.`,
  kind: "Call me by my name in here. And tell me if anybody is unkind to you.",
  kindText: "I’ll practise it when you’ve gone. I don’t think that I could say it yet with you listening.",
  plain: "Egypt needs an heir. I’ll be good to you, but I can’t promise more than that.",
  plainText:
    "Thank you for saying it. My aunt told me that you’d make a speech about the moon, and I’d been wondering what I’d do with my face.",
};

export const BIRTH = {
  text: (f) =>
    `Come in, but come in quietly, because ${f.he}’s only just stopped shouting. It’s a ${f.boy}. ${f.He}’s called ${f.child}, unless you hate it. ${f.He} has a grip like a rower, and ${f.he}’s got hold of my hair, and I don’t know how to get it back without waking ${f.him}.`,
  hello: (f) => `Hello, ${f.child}.`,
  helloText: (f) =>
    `${f.He} opened one eye. Did you see that? ${f.He} looked at you, and ${f.he} thought about it, and ${f.he} shut it again. I’ve seen your vizier do exactly the same thing. There’s something that I have to ask you, though, and I’d like to do it while ${f.he}’s asleep. Who’s going to bring ${f.him} up? I passed ${f.wife} in the garden last week. She looked at my belly, and then she looked at me, and she said that it was a warm day. It wasn’t.`,
  hers: (f) => `Let ${f.wife} bring ${f.him} up with you, as her own.`,
  hersText: (f) =>
    `As her own. I’d lie awake, and I’d listen for ${f.him} through the wall. But I’ve lain awake in this house before now, for worse reasons. If she says yes, and if she means it, then ${f.he}’ll have two of us, and that’s one more than most people get. You’d better go and ask her.`,
  mine: "You’re the mother. The child stays with you.",
  mineText: (f) =>
    `Thank you. I’d made up my mind to be very reasonable whatever you said, and I’m glad that I needn’t be. But you’ll go and see her tonight, won’t you? Everybody will be in here, looking at ${f.him}, and she’ll hear them all going past.`,
  heir: (f) => `${f.He}’s my heir, and I want the whole court to know it today.`,
  heirText: (f) =>
    `Today? ${f.He} hasn’t even been washed. Yes, if that’s what you want. They’ll be blowing trumpets outside her window, you know. Couldn’t it wait until tomorrow? No. No, I see that you’ve already sent for the vizier.`,
};

// Asking her to bring up the other one's child. Both answers are yes, and only one of them is true.
export const RAISE = {
  ask: (f) =>
    `You’ve come from the other end of the palace, because you smell of milk. I heard. Everybody made sure that I’d heard. Is ${f.he} well? Has ${f.he} got your ears?`,
  asks: (f) => `I’d like you to bring ${f.him} up, as if ${f.he} were yours.`,
  meant: (f) =>
    `As if ${f.he} were mine. Don’t say anything for a moment. I had a chest of small clothes, did you know that? I gave them all away last year, on a day when I was feeling sensible, and now I’ll have to go round the kitchens and ask for them back. ${f.His} mother must keep feeding ${f.him}, mind you. I won’t have anybody say that I took ${f.him}. Can I go now? Is ${f.he} awake?`,
  meantLast: (f) => `Go and see ${f.him}.`,
  lied: (f) =>
    `But of course. I’d be honoured. A child of yours is a child of mine, and Egypt will be glad to see us all so happy together. You must thank ${f.second} for me. I’ll look in on ${f.him} tomorrow, or on the day after, when there are fewer people about.`,
  liedLast: "Thank you. I knew that you’d say yes.",
};

// ---- Once it has gone wrong, or right

export const WARM = {
  text: (f) =>
    `I’ve come to tell on somebody. ${f.child} was sick on the ambassador this morning. ${f.second} went white and I started laughing, and then she did too, and we had to hold each other up behind a pillar. I hadn’t planned to like her. I’d planned to be very good about not liking her, and I’ve wasted a lot of work on it.`,
  textNoChild: (f) =>
    `I’ve come to confess to something. ${f.second} couldn’t sleep, and I couldn’t either, so we’ve been playing senet in my room until all hours, and she cheats. I hadn’t planned to like her. I’d planned to be very good about not liking her, and I’ve wasted a lot of work on it.`,
  a: "I was afraid that you’d never forgive me.",
  aText:
    "I haven’t. I found that I could be fond of the whole house and still not have forgiven you, and it’s much less tiring. I may get round to it. Ask me when the figs are ripe.",
  b: "Thank you for being good to her.",
  bText:
    "Somebody was going to have to begin, and she’s so young that it couldn’t very well be her. And you’d have made a mess of it.",
};

export const DINNER = {
  text: (f) =>
    `Is it the duck again? No, I’m not hungry, thank you. I’ll sit here while you eat. Yes, I’m quite well. Yes, the day was very pleasant. ${f.second} had the harpist sent to her rooms, so there isn’t any music, but I expect that you’ll be going there afterwards and you can hear it then.`,
  noticed:
    "She used to argue with you about everything at this table, and tonight she has agreed with you four times.",
  what: "Something’s wrong. Tell me what it is.",
  whatOpen: (f) =>
    `I’m asked to walk behind her at the festival. Nobody told me that it was an order. Somebody only moved a mat. I looked at where the mat was, and I understood that it would be moved a little further every year, until one day I’d be standing outside. That’s what’s wrong. It’s a mat.`,
  whatGuarded: "Nothing’s wrong. I can’t think why you’d ask. You should eat that before it gets cold.",
  mat: "I’ll have the mat put back tomorrow, and I’ll stand on it with you.",
  matText:
    "They’ll think that you’ve gone mad. Bring sandals, because the stones are hot there. I’d like to see her family’s faces.",
  others: "I’ll send for the harpist, and we’ll have music here.",
  othersText: (f) =>
    `And have ${f.second} sit in the dark and listen to it through the wall? I know what that’s like. No, leave the harpist where he is. But it was a kind thought, and I’ll have a little of the duck after all.`,
  leave: "Finish your supper and say nothing.",
};

export const BROTHER = {
  text: (f) =>
    `I’ve a small thing for you to seal, Pharaoh, and it’s a pleasant one for a change. ${f.brother} has commanded archers in Kush for six years, and he’s good at it, and he’s asked to come home. There’s a place for a captain of the palace archers. He’d stand on your own stairs. I should tell you that he’s ${f.wife}’s brother, although I’m sure that you knew.`,
  who: "Whose idea was it?",
  whoText: (f) =>
    `That’s the odd part. I thought that it was mine. Then I tried to remember when I’d had it, and it was at the feast, and she was sitting beside me, and she’d said how much their mother missed him. I haven’t been able to stop thinking about it since. But he is good, Pharaoh. I’d have picked him anyway.`,
  men: "What do his men think of him?",
  menText: (f) =>
    `They’d walk into the river for him, and he’s bringing forty of them along. He says that they wouldn’t know what to do with themselves without him, and I believe that it’s true.`,
  yes: "Give him the place.",
  yesText:
    "I’ll have it sealed today. He’ll want to come and thank you, and I’d let him, because he’s got a story about a hippopotamus.",
  far: "Leave him in Kush, and give him more men and a better house there.",
  farText: (f) =>
    `He’ll be pleased with the house, and he’ll understand the rest. She’ll understand it too, Pharaoh. She’ll have to go on writing him letters, and letters are slow.`,
  delta: "Bring him home, but give him the border forts in the Delta. Not my stairs.",
  deltaText:
    "That’s an honour, so he can’t complain, and it’s eight days away, so he can’t do much else either. I wish that I’d thought of it. I seem not to be thinking of anything by myself lately.",
};

export const LETTER = {
  text: (f) =>
    `I’ve a letter here that wasn’t meant for me, my lord. The boy who carried it can’t read, and he asked me which way up it went. It’s to ${f.brother}, and it’s in ${f.wife}’s own hand. It says that the men are to be fed well this month. It says, “Stir up the ones who are unhappy, and don’t wait for the flood.” And at the end it says that she hopes his cough is better.`,
  sure: "Are you certain that it’s from her?",
  sureText:
    "I’ve had her notes about the kitchens for years, my lord. She makes her owls with two ears. I wish that I weren’t certain. I sat with it for an hour before I came here, trying to make it mean something else.",
  child: (f) => `Does it say anything about ${f.child}?`,
  childText: (f) =>
    `There’s one line, and it’s been scratched out and written again. As far as I can make out, she first wrote that nobody was to touch ${f.him}, and then she wrote that they’d talk about it when he came.`,
  confront: "I’ll go to her, alone, and put it in her hand.",
  confrontText: {
    any: (f) =>
      `So you’ve come by yourself, with no guard, and you’ve given it back to me. Did nobody tell you that it’s dangerous in here? I’m not going to say that I didn’t write it. I’ve thought about it for so long that it had stopped being you. It was only a man who’d put me out of my own house a little at a time. And now you’ve gone and walked in, and it’s you again, and I don’t know what to do.`,
    guarded: (f) =>
      `I see that somebody’s been teaching my maids to write. It isn’t mine. It’s very like mine. You must do whatever you think best with it, and I’d only ask you not to do it in front of the servants.`,
  },
  watch: "Close it up again, and send it on. Then have them all watched.",
  watchText:
    "Yes, my lord. I’ll seal it with wax from her own room. So we’ll know who’s on the stairs that night, and they won’t know that we know. I’ve never disliked my work as much as I do at the moment.",
  seize: (f) => `Have ${f.brother} seized tonight.`,
  seizeText: (f) =>
    `He didn’t fight. He asked who’d told us, and then he said, “No, don’t say,” and gave us his bow. He’s on a boat to the quarries, and his forty men are on four other boats. I told ${f.wife} myself, my lord. She thanked me and asked me to close the door.`,
};

// Going to her and trying to mend it. What works depends on who she is.
export const MEND = {
  t: "I know what I’ve done to you.",
  text: {
    any: "Do you? I’d like to hear it. I’ve gone over it so often by myself that I’d be interested to know how it sounds in somebody else’s mouth.",
    guarded:
      "I’m sure that I don’t know what you mean. But you’ve shut the door behind you, so I suppose that you’re going to tell me.",
  },
  oath: "I’ll swear in front of the whole court that nobody will ever be put above you.",
  oathSub: (f) => `${f.second} and her family will hear it too`,
  oathText: {
    works:
      "In front of all of them? With the priest there, and the scribe writing it down? Then they couldn’t move the mat. I don’t think you know what you’ve just given me. I’ve been lying awake and working out where I’d go, and it seems that I needn’t go anywhere.",
    not: "People swear things. You swore some to me once, with garlands on. I’ll come and listen to it, and I’ll stand where I’m told, and then we’ll see.",
  },
  truth:
    "I married her because I was afraid of dying with nobody after me. It was never that I’d stopped loving you.",
  truthText: {
    works:
      "I knew that. I did know it. But you never said it, you see, and after a while I began to think that I’d made it up, to be kind to myself. Say it again. No, not the part about dying. The other part.",
    not: "I’m sure that it’s true. It’s a strange thing, though. It doesn’t seem to make any difference to the evenings.",
  },
  gift: "I’ll put the estate at the Fayum in your own name, with everybody who works on it.",
  giftSub: "Costs 4 gold",
  giftText: {
    works:
      "In my name? Not the palace’s, and not yours? So that if you died, or if you grew tired of me, I’d still have a door that I could shut from the inside. That’s the first sensible thing that anybody’s said to me all year. Have it written down today, before you’re sorry.",
    not: "Is that what it comes to? I wondered what it would come to. It’s got a very nice pond, I believe. Thank you.",
  },
  leave: "It can wait. Sleep well.",
};

export const PART = {
  t: "I think that you ought to live somewhere else.",
  text: (f) =>
    `Somewhere else. Say where, please. I’d like to hear you say the name of the place, because then I’ll know that you’ve thought about it, and that it isn’t only something that came out of your mouth.`,
  sure: "The house at the Fayum. You’ll want for nothing there.",
  sureText: {
    any: (f) =>
      `I’ll want for nothing. No, I don’t suppose that I shall. I’d like to take the small table, and the cat’s basket, if nobody’s using it. I won’t come and say goodbye to people. If I do that, then I’ll have to see which of them already knew.`,
    guarded: (f) =>
      `Very well. I’ll be gone by the end of the week. ${f.second} should be told that the third shutter sticks. It has to be lifted a little before one pushes it.`,
  },
  no: "No. I didn’t mean it. Forget that I said it.",
  noText: "I’ll try. I’m not very good at forgetting things. It’s what makes me so useful at parties.",
  letter: (f) =>
    `They told me to write to you when I’d settled in, so I’m writing. I keep geese. There are eleven, and one of them hates everybody, and I’ve named him after your vizier. In the evening I sit by the water. I thought that I’d be angrier here than I am. I only find it hard at suppertime, because I still leave you the end of the loaf.`,
  letterKind: "Write back, with your own hand, and send her the best of the wine.",
  letterKindText:
    "I’ll see that it goes with the morning boat, my lord. You’ve written on both sides. I’ve never seen you write on both sides.",
  letterCold: "Put it with the others.",
  letterColdText: "There aren’t any others, my lord. She’s only written the one.",
};

// Visiting the second wife in the evening.
export const SECOND = {
  door: (f) =>
    `There are two lamps burning in this part of the palace now, at the two ends of the same passage. The one on the left is ${f.wife}’s. Whoever is behind the other door can hear your step as well, and will know which way you turned.`,
  toWife: (f) => `Go to ${f.wife}.`,
  toSecond: (f) => `Go to ${f.second}.`,
  asleep: (f) => `${f.second}’s lamp is out. You’ve sat with her once already this month.`,
  hello: {
    any: (f) =>
      `I hoped that it might be you. I’d nearly given up and gone to bed. Sit there, that’s the chair without the sewing in it.`,
    timid: (f) =>
      `Oh! I thought that it was the wind. Is something the matter? No? You’ve only come to sit here? Yes. Yes, of course you can.`,
    brave: (f) =>
      `There you are. I’d made a bet with my maid that you’d come tonight, and now she owes me a bracelet.`,
  },
  how: "How do people treat you here?",
  howText: {
    any: "They’re polite. They stop talking when I come in, and then they all begin again at once. I’ve learned the names of the kitchen children, because they’re the only ones who carry on with what they were saying.",
    grasping:
      "Very well, now. My uncle has had eleven visitors this month, and he used to have none, and every one of them asked him to mention something to me. I’ve written them all down for you, with what each of them brought.",
  },
  wife: (f) => `How do you get on with ${f.wife}?`,
  wifeWarm:
    "I was so afraid of her, and now I go and ask her things. She told me which of your moods are hunger. It’s most of them.",
  wifeCool:
    "She never says a word that I could complain about. I’ve thought about that a good deal, because it must be very hard work.",
  wifeDanger: (f) =>
    `She was kind to me yesterday. She came and sat where you’re sitting, and she said that if anything should ever happen in the palace at night, I was to take the garden stairs and not the others. I thanked her. I’ve been awake ever since. Why would she tell me that? What’s going to happen on the other stairs?`,
  child: (f) => `How is ${f.child}?`,
  childText: (f) =>
    `${f.He}’s asleep, thank the gods, with ${f.his} mouth open. ${f.He} held on to a guard’s spear today and wouldn’t let go, and the poor man had to stand there until ${f.he} got bored. He missed his dinner. I sent him some.`,
  belly: "How are you feeling?",
  bellyText:
    "Like a cargo boat. The doctor had me water some barley, in a way that I won’t go into, and he’s very pleased with himself about it.",
  bye: "Sleep well.",
};

// ---- The night they come

export const ATTACK = {
  wife: (f) =>
    `Wake up, Pharaoh, and don’t light the lamp. There are archers on the stairs, and it’s ${f.brother} who’s leading them. ${f.wife}’s door is open, and she isn’t in her bed. I’ve brought the guards from the east door, but I don’t know which of the others we can trust.`,
  wifeFar: (f) =>
    `Wake up, Pharaoh, and don’t light the lamp. There are men in the corridor. They’re out of ${f.wife}’s own household, her steward and her boatmen, and they’ve got kitchen knives and two spears between them. She’s standing at the end of the passage with a lamp. I’ve brought the guards from the east door.`,
  husband: (f) =>
    `Wake up, Pharaoh, and don’t light the lamp. There are armed men in the corridor, and it’s ${f.wife} who’s let them in. He had the key to the garden door on a string around his neck. I’ve brought the guards from the east side, but I don’t know which of the others we can trust.`,
};

export const KNEELS = {
  wife: (f) =>
    `They’ve brought her in, and they’ve let go of her arms, because none of them wanted to be the one holding them. “You needn’t ask me why,” says ${f.wife}. “You were there for all of it. I didn’t want you to suffer. I told them that it had to be quick, and that somebody was to close your eyes. I wanted to sit in a chair that nobody could ask me to get up from.”`,
  husband: (f) =>
    `They’ve brought him in with his hands tied. “I’ve slept beside you for all this time with one eye open,” says ${f.wife}. “You killed the last one. Everybody in Egypt knows it, and nobody says it, and you’d pass me the bread. I kept thinking that if I waited for you to begin, I wouldn’t get to finish.”`,
  kill: "There’s only one answer to this.",
  killText: (f) =>
    `It was done at sunrise, in the small courtyard, where nobody walks. Nobody at court has said the name since. They’ve taken the second chair away from your table, and they’ve put a bowl of fruit where it was.`,
  exile: "Take a boat, tonight, and never let me see you again.",
  exileText: (f) =>
    `The boat left before it was light. You weren’t going to watch it go, and then you did, from the roof, until it went round the bend. Whoever was sitting in it didn’t look back at the palace. The boatman said afterwards that there was no talking at all for three days.`,
  forgive: "Untie those hands. We both did this.",
  forgiveGood: (f) =>
    `Nobody in the room moves. Then ${f.wife} sits down on the floor, all at once, like somebody who has been carrying a jar up a hill and has got to the top. “I’d practised everything,” you’re told, “except for that.”`,
  forgiveBad: (f) =>
    `${f.wife} looks at you for a long time. “Thank you, Pharaoh,” is all you’re told. It’s a perfectly good answer. You’ve been trying since then to remember where you’d heard that voice before, and it was at court, from people who wanted something.`,
};
