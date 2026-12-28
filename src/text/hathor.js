// The night at Hathor's house in Edfu, when the pharaoh and the great wife go to ask for a child.
// What is said depends on who died, if anybody did, and on what the pharaoh is: `lost` and `ruler` have
// { n, he, him, his, He }, and `lost.little` is true for a child who was too small to talk. Both can be a man or a woman. The game never says whether the goddess answered.

// ---- At home

export const TOO_SOON = ({ lost }) => ({
  text: lost.little
    ? `No. Don’t say that to me yet. ${lost.n}’s cot is still beside the bed, and this morning I’d put my hand out to rock it before I remembered. You say it as if it were only a matter of finding somebody to put in there.`
    : `No. Don’t say that to me yet. ${lost.n}’s cup is still on the shelf, and this morning I’d reached up to fill it before I remembered. You say it as if there were an empty chair, and we only had to find somebody to sit in it.`,
  sorry: "I’m sorry. I’ll wait until you want to talk about it.",
  waits: "I may not ever want to. But I’d like you to go on coming in here, even if we don’t say anything.",
  miss: `I miss ${lost.him} too.`,
  missed: `I know that you do. You’ve been walking past ${lost.his} door the long way round, and so have I. I met you there on the second night, and we both pretended that we were going somewhere.`,
  heirs: "Egypt needs heirs.",
  cold: "Then Egypt can have one. I’m going to bed.",
});

export const SHE_ASKS = {
  text: "The woman who does my hair has a sister who had no children for nine years. They went up to Djeba together and sat with Hathor for a night, and now there’s a boy who bites people. I’m not saying that I believe it. I’d like to go, and I’d like you to come with me, and not send somebody.",
  sail: "Then we’ll sail to Djeba.",
  sails:
    "But you’ve got the governors coming. I’d thought of all the things that you’d say, and I had an answer ready for each of them, and now I don’t need any of them.",
  sure: "Are you sure that you want another?",
  unsure:
    "I’m not sure of anything. I think that’s why one goes and sits in the dark with somebody who’s older than you are.",
  priests: "Go, and I’ll have the priests pray for you here.",
  refused:
    "I can be prayed for here without going anywhere. No, it’s all right. I’ll ask you again some other time.",
};

export const YOU_ASK = {
  t: "Let’s sail to Djeba, and ask Hathor for a child.",
  grieving:
    "Both of us? I’d thought of going, and I’d thought that I’d have to go by myself, and that people would look at me on the quay and know what it was for. If you’re there, they’ll look at you instead. Yes. Let’s go before you’re told that you can’t.",
  any: "All the way to Djeba, to ask for something that we might manage at home? No, don’t take it back. I’d like to go. You’ve never once gone anywhere with me that didn’t have a governor standing at the end of it.",
};

// ---- On the boat

export const BOAT = {
  lost: ({ lost }) => ({
    text: `Nobody’s sitting by the rail, have you noticed? ${lost.n} always sat there, with both feet over the side, and you always said to take them in because of the crocodiles. The rowers have been stepping round the place since we left. I don’t believe that anybody told them to.`,
    sit: "Go and sit there.",
    sat: "You’ve got your feet over the side. Move up, then. If there’s a crocodile, he can have both of us.",
    ask: `Tell me something about ${lost.him} that I don’t know.`,
    told: `${lost.He} used to practise being you. ${lost.He}’d sit on the laundry basket and send people away. ${lost.He} was very fair about it. ${lost.He} let the cat off twice.`,
    quiet: "Say nothing.",
    hushed: "Yes. I’d rather look at the water as well.",
  }),
  little: ({ lost }) => ({
    text: `I’ve brought ${lost.n}’s blanket with me. I couldn’t tell you why, because there’s nothing that I mean to do with it. The rowers have seen it, and they’ve been putting their oars in very quietly ever since, as if there were somebody asleep.`,
    sit: "Come and sit by the rail with me.",
    sat: "Hold this end of it, then, or it’ll go in the water. There. That’s how I used to hold it when the sun was in the way.",
    ask: `Tell me something about ${lost.him} that I don’t know.`,
    told: `${lost.He} laughed at the cat before ${lost.he} ever laughed at you. You were so proud, on the day that you thought was the first time, that I told the nurse not to say anything.`,
    quiet: "Say nothing.",
    hushed: "Yes. I’d rather look at the water as well.",
  }),
  none: () => ({
    text: "I don’t think that I’ve ever been on this boat when there wasn’t somebody waiting at the other end with a list. The rowers keep looking round at us. I believe that they’re worried, because nobody’s told them to hurry.",
    sit: "Come and sit by the rail with me.",
    sat: "With our feet over the side, like children? Move up, then. If there’s a crocodile, he can have both of us.",
    ask: "What are you going to say to her?",
    told: "I’ve been trying it out since we left, and it keeps sounding like an order for vegetables. I thought that I might just go in and see what comes out. What are you going to say?",
    quiet: "Say nothing.",
    hushed: "Yes. I’d rather look at the water as well.",
  }),
};

// ---- At the door

export const DOOR = {
  title: "Keeps Hathor’s door at Djeba",
  text: "Mind the step, Pharaoh, it’s worn in the middle. They come at night, mostly, so that the neighbours won’t know what they’re asking for. Those are ears, carved all round the door there. People have them made so that she’ll be sure to hear. You can speak as quietly as you like.",
  crown:
    "Will you leave the crown out here? I don’t want to go in there with the pharaoh. She must have people like that asking her for things all day.",
  off: "Take it off, and give it to the priestess.",
  taken:
    "It’s heavier than I’d have thought. I’ll keep it in my lap, and if anybody comes I’ll say that it’s a pot.",
  on: "She should see who’s asking.",
  kept: "She’ll see. That’s what I’m afraid of. Come in as you are, then.",
};

// ---- What is prayed for while the pharaoh stands there. It always begins with the child who died.

export const PRAYS_FIRST = ({ lost }) =>
  lost?.little
    ? `I had a ${lost.child}, and you’ve got ${lost.him} now, or somebody there has. The name’s ${lost.n}. ${lost.He}’s very small, so you’ll have to carry ${lost.him}. ${lost.He} doesn’t like the dark, and ${lost.he} can’t ask you for a lamp, so I’m asking.`
    : lost
      ? `I had a ${lost.child}, and you’ve got ${lost.him} now, or somebody there has. The name’s ${lost.n}. ${lost.He} doesn’t like the dark, and ${lost.he} won’t tell you so. ${lost.He}’ll ask you what time it is. That means that ${lost.he}’d like a lamp.`
      : "I don’t know how this is usually done, so I’m going to say it as I’d say it to anybody, and you’ll have to forgive me if there was supposed to be singing.";

export const PRAYS_ALOUD = {
  loves: ({ ruler, lost }) =>
    lost
      ? `And this is who came with me. ${ruler.He} hasn’t slept, and ${ruler.he} tells everybody that ${ruler.he} has. I’d like another child, if there’s one to spare. But if there’s only a little to give out tonight, then let ${ruler.him} have the sleep.`
      : `This is who came with me. ${ruler.He} gets up before it’s light, and ${ruler.he} thinks that I don’t hear. I’d like another child, if there’s one to spare. But if there’s only a little to give out tonight, then let ${ruler.him} have some sleep.`,
  apart: () =>
    "I’d like a child. I’ve been told that it’s good for the country. I’d like somebody in that house who’s pleased when I come into the room, and I’d take it as a kindness if it could be before I’m too old to pick them up.",
  turned: () =>
    "And I pray for the pharaoh, the beloved of Amun, the strong bull, that he may live for ever, and that his enemies may be under his sandals. Give him sons. Give him a long and quiet reign.",
  turnedHer: () =>
    "And I pray for the pharaoh, the beloved of Amun, the Horus of gold, that she may live for ever, and that her enemies may be under her sandals. Give her sons. Give her a long and quiet reign.",
  enough: () =>
    "They’ll have told you what we’ve come for. I’m only going to say that I’m here, and that I’ve asked. I’d be glad if you’d listen to how I’m saying it.",
};

// ---- What the pharaoh says and gives

export const YOUR_TURN = {
  text: ({ spouse }) => `She’s heard your ${spouse}. It’s usual for the other one to say something.`,
  child: "Give us a child.",
  childHeard:
    "That’s plain enough. I’ve had people stand there until it was light, telling her about the weather.",
  lost: ({ lost }) => `Look after ${lost.n}.`,
  lostHeard: ({ lost }) =>
    `You said ${lost.his} name. I don’t think that I’ve heard you say it since the day itself. Give me your hand, I can’t see where the step is.`,
  hers: ({ spouse }) => `Whatever my ${spouse} asked you for, please give it.`,
  hersHeard: "You don’t know what I asked for. You only know what I said.",
  doubt: "I don’t know whether you can hear me.",
  doubtHeard:
    "People tell her that more often than you’d think, Pharaoh. They’ve usually walked a long way to do it.",
};

export const GIFT = {
  text: "Some people leave her something, Pharaoh, and some don’t. I write it down either way, because she likes to be told who came.",
  wine: "Wine for her festival.",
  wineGiven:
    "Then there’ll be singing, and I’m the one who has to sweep up afterwards. She’ll be delighted. I’ll put down that it came from both of you.",
  gold: "Gold for her shrine.",
  goldGiven:
    "I’ll have the doors done with it, Pharaoh. The left one’s been bare since my mother kept the step, and people do notice, although they’re too polite to say so.",
  statue: "A statue of her, as tall as a door.",
  statuePromised:
    "As tall as this one? Then I know where she’ll stand. I’ll write down that it’s promised, Pharaoh, and I’ll sweep the place tomorrow, so that it’s ready when she comes.",
  nothing: "Nothing. We came to ask, and not to buy.",
  nothingGiven:
    "That’s all right, Pharaoh. Last week somebody brought her an onion, and he’d carried it for three days.",
};

// ---- The prayer that wasn't meant to be heard

export const COMING_BACK = {
  crown: ({ spouse }) =>
    `You’ve come back for your crown, Pharaoh. I’d forgotten that I had it. Your ${spouse} went in again after you’d gone down to the boat, and is still talking to her in there, so I’d take it quietly, if I were you.`,
  cloak: ({ spouse }) =>
    `You left your cloak on the step, Pharaoh. I’ve been sitting on it to keep it dry. Your ${spouse} went in again after you’d gone down to the boat, and is still talking to her in there, so I’d take it quietly, if I were you.`,
  listen: "Stand at the door, and listen.",
  leave: "Take it, and go back to the boat.",
};

export const OVERHEARD = {
  loves: ({ lost, ruler }) =>
    lost
      ? `I didn’t say all of it, because ${ruler.he} was there. I don’t want another one. I want that one. I’ll be glad of it, because ${ruler.he} needs something to look forward to, and I’m so afraid that I’ll look at it and be angry with it for not being ${lost.n}. Don’t let me do that. It won’t have done anything wrong.`
      : ruler.f
        ? `I didn’t say all of it, because ${ruler.he} was there. The last time took two days, and I sat outside the door the whole time, and I’ve never told ${ruler.him} how near I thought it was. I want a child very much. But if there’s any choosing to be done, then I’d like to keep the one that I came with.`
        : `I didn’t say all of it, because ${ruler.he} was there. I’m frightened. The last time took two days, and I never told ${ruler.him} afterwards how near it was, because ${ruler.he} was so happy. I’d do it again. I’d only like it if you were in the room.`,
  apart: ({ ruler }) =>
    `${ruler.He} came. I’d told myself that ${ruler.he}’d send the vizier. I don’t know whether ${ruler.he} came for me or for the chair, and I couldn’t ask, because ${ruler.he}’d have told me something kind. If it was for me, would you let me find out? I don’t need a sign. I’d only like to stop wondering.`,
  plotting: ({ lost, ruler, boat }) =>
    `They want me to leave a door open. I haven’t said yes, and I haven’t told ${ruler.him} either. ${
      boat === "sit"
        ? `Then ${ruler.he} sat ${lost && !lost.little ? `in ${lost.n}’s place ` : ""}on that boat with both feet in the water. I hated ${ruler.him} all the way here, and now I can’t find it.`
        : boat === "ask"
          ? `Then ${ruler.he} asked me a question on the boat, and listened to the answer. I’d been hating ${ruler.him} quite steadily until then.`
          : lost
            ? `All the way here on that boat I waited, and ${ruler.he} never once said ${lost.n}’s name.`
            : `All the way here on that boat I waited for ${ruler.him} to say something to me, and ${ruler.he} looked at the river.`
    } Tell me what to do. I’ve never asked you for anything that I couldn’t say aloud.`,
  turned: ({ ruler }) =>
    `I asked you for ${ruler.his} long life, because that’s what one says, and I expect you could tell that I’d learned it by heart. I don’t wish ${ruler.him} any harm. I only wish that I could stop hoping that ${ruler.he}’ll turn round one day and look at me. It’s tiring, and I’d like to be done with it.`,
  enough: ({ ruler }) =>
    `I can say it properly now. I love the ones that I have. I can’t tell ${ruler.him} that they’re enough, because ${ruler.he} says “another” as if it were a present that ${ruler.he}’s giving me. If it comes, then I’ll love it. If it doesn’t come, I won’t ask you why.`,
  other: ({ heir, other }) =>
    `And if it can’t be a new one, then let it be ${other.n} who sits there one day, and not ${heir.n}. I love ${heir.n}. But I’ve seen how ${heir.he} looks at people when they drop things.`,
  expecting: ({ ruler, lost }) =>
    `I think that it’s happened already. I’ve counted it four times. I let ${ruler.him} bring me all this way, because ${ruler.he}’d given up the governors for it, and ${ruler.he} looked so pleased. Don’t let me tell ${ruler.him} until it’s safe. ${lost ? `I couldn’t watch ${ruler.his} face twice.` : `I couldn’t bear to watch ${ruler.his} face if I had to take it back.`}`,
};

export const THEN_YOU = {
  quiet: "Go back to the boat, and don’t say that you heard.",
  in: "Go in, and sit down together.",
  tell: "Say on the way home that you heard.",
  watch: "Say nothing, and have the back stairs watched.",
  told: "That was for her, and not for you. I’d have told you in my own time. I might have made it sound better.",
  watched:
    "You’ve been a long time. I came back and there was nobody on the boat but the rowers. Is it cold, or is it me? Never mind. Let’s go home.",
};

export const WENT_IN = {
  loves: "How long were you there? No, don’t tell me. Sit on this side, the floor’s warmer.",
  apart: ({ crown }) =>
    crown
      ? "You forgot your crown, and you came back for it. That’s what it is, isn’t it? But you walked past it. It’s still out there in her lap."
      : "You forgot your cloak, and you came back for it. That’s what it is, isn’t it? But you’ve left it out there on the step, and you’re shivering.",
  plotting:
    "Then you’ve heard it. I’m glad. I’m so tired. Ask me who, and I’ll tell you, and then do whatever it is that you do.",
  turned:
    "You weren’t supposed to hear that, and I’m not going to say that I didn’t mean it. But you’ve come in, and you’ve sat down on the floor, and I don’t think that you’ve ever done that before.",
  enough:
    "Then you know. I ought to have said so on the boat. I was waiting for you to ask me whether I wanted to, and you asked me everything else.",
  other: ({ heir }) =>
    `I shouldn’t have said that about ${heir.n}, even in here. I don’t want you to do anything. I only want you to look the next time that somebody drops something, and to tell me that I’m wrong.`,
  expecting:
    "You were at the door. I can see that you were, because you’re trying so hard with your face. You’re not to tell anybody. You’re not to have anything carved. Just sit here until I’ve got used to somebody else knowing.",
};

export const ASK_WHO = {
  t: "Who asked you to do it?",
  friends:
    "It was {who}, and there was no message, only a visit, and a great deal about how tired I was looking.",
  nobody:
    "Nobody whose name you’d know. It’s the man who keeps the back stairs. He said that I needn’t do anything, and that all I had to do was forget a key, and he’d been told to say it by somebody that he wouldn’t name to me.",
};
export const DONT_ASK = {
  t: "I don’t want to know who. Come home with me.",
  text: "You ought to want to know. All right. There won’t be any door open, not from my side of it. I’d like you to go on thinking about why there nearly was.",
};
export const NOT_ANOTHER = {
  t: "Then we have enough. Let’s go home.",
  text: "Just like that? I’ve been carrying that about since the winter. I don’t know what I’m going to do with all the room.",
};

// ---- Months later

export const HEIR_ASKS = {
  open: ({ named }) =>
    `They’re saying in the kitchens that you went to Djeba to ask for another ${named ? "son" : "child"}. Is it because of me? I’d rather that you told me than that the cook did.`,
  grown:
    "I hope that you had a good journey, Father. I heard the governors in your place, since nobody was here. I believe that I did it quite well.",
  young:
    "I hope that you had a good journey, Father. The cook told me where you’d gone. I said that I knew already.",
  lost: ({ lost }) => `We went to say goodbye to ${lost.n}.`,
  lostLittle:
    "You might have taken me. I’d have liked to say it too. I never knew what to say to anybody so small, and then there wasn’t time to learn.",
  lostOlder: ({ lost }) => `You might have taken me. I taught ${lost.him} to swim.`,
  lostYounger: ({ lost }) => `You might have taken me. It was ${lost.n} who taught me to swim.`,
  child: "We asked for a child. It’s nothing to do with you.",
  childHeard:
    "It’ll have something to do with me by the time it’s ten. I don’t mind. I only want to be told things.",
  parent: ({ parent }) => `Your ${parent} needed to go.`,
  parentHeard:
    "Yes. There’s been singing in there since you came back. Nobody has liked to say anything about it, in case it stops.",
};

export const STATUE = {
  letter:
    "To the pharaoh, from the one who keeps Hathor’s door at Djeba. We’ve swept the place where she’s to stand, and we’ve gone on sweeping it. People ask me what it’s for. I’ve told them that it’s for a promise.",
  again:
    "To the pharaoh, from the one who keeps Hathor’s door at Djeba. We’re still sweeping. A woman who’d walked here from Nekheb knelt down in front of the empty place last week and asked it for a daughter. I didn’t like to tell her that there was nobody there. I thought that you’d want to know.",
  send: "Send the statue.",
  sent: "I’ll have her on a boat before the month is out, my lord, wrapped in straw, and I’ll send a man who can’t swim to look after her, because he’ll take the most care.",
  soon: "Write that she’s on her way.",
  soonSaid:
    "I’ll write it, my lord. I only ask, for my own accounts, whether there’s a statue, because I haven’t been able to find one.",
  never: "There won’t be a statue.",
  neverSaid:
    "Then I’ll tell them so, my lord. I’ll say it as kindly as I can, and I’ll ask them to go on using the place for something.",
};

export const DID_YOU_SEND_IT = {
  text: "Did you ever send it? The statue, to Djeba.",
  no: "No.",
  noHeard:
    "I don’t think that it’s because of that. I want you to know that I don’t think so. I’m only going to need you to leave me alone tonight.",
  yes: "Yes.",
  sub: "That isn’t true",
  yesHeard: "Good. Then it wasn’t anything that we did.",
};

export const LIE_FOUND = {
  text: "I’ve had a letter from the old woman at Djeba. She was sorry to hear about the baby, and she asked me, very politely, whether I knew when the statue was coming. You told me that you’d sent it.",
  why: "I didn’t want you to think that it was my fault.",
  whyHeard:
    "I didn’t think so. I’d never have thought so. Now I’ve got to think about the other things that you’ve told me so that I wouldn’t be unhappy.",
  send: "I’ll send it today.",
  sendHeard: "Send it because you promised her. It isn’t for me any more.",
};

export const BABY = ({ baby, lost }) =>
  `Come and look. ${baby.He}’s got your ears, and I’m sorry about that. I was so afraid of this, and then ${baby.he} sneezed. The name is ${baby.n}, and I’ve told everybody, so I’m afraid that you can’t change it. ${
    lost
      ? `I’ve told ${baby.him} about ${lost.n} already. I thought that ${baby.he} ought to hear it from me.`
      : `I’ve told ${baby.him} about the boat, and about you with no crown on. I don’t think that ${baby.he} believed me.`
  }`;

export const BABY_LETTER =
  "To the pharaoh, from the one who keeps Hathor’s door at Djeba. We hear that there’s a child. I won’t say that it was us. There were eleven others who asked in the same week, and I’ve had good news from four.";

export const NO_BABY = ({ lost }) =>
  lost
    ? `It’s been a year. I’m not going to ask you to go again. I’m not sorry that we went, though. I’d been carrying ${lost.him} about by myself, and I put ${lost.him} down there for a while, and you were the one who was with me.`
    : "It’s been a year since Djeba. I’m not going to ask you to go again. I’m not sorry that we went, though. I think about the boat more than I think about the rest of it.";
export const NO_BABY_ANSWERS = {
  again: "We could go again anyway.",
  againHeard:
    "Without asking for anything? She’d wonder what we wanted. Yes, one day. Let’s say that we will, and let’s not say when.",
  sorry: "I’m sorry that it didn’t come to anything.",
  sorryHeard:
    "It did come to something. I’m sleeping, and you’ve stopped walking about at night. I only didn’t get what I asked for.",
};

export const SHE_KNOWS = {
  text: ({ crown }) =>
    `The old woman at Djeba has written to me. She says that you came back for your ${crown ? "crown" : "cloak"} that night, and that you stood at the door for a long time. You’ve been very kind to me since then. I’ve been wondering which it was, whether you were kind, or whether you’d heard me.`,
  heard: "I heard you.",
  only: ({ crown }) => `I only came back for the ${crown ? "crown" : "cloak"}.`,
  onlyHeard: "Then you’re just kind. I’ll try to get used to it.",
  lamp: ({ lost }) =>
    `I thought so. You’ve been leaving a lamp in ${lost.n}’s room. I never told anybody but her about the lamp, and I said that part while you were there. So it’s all right. That one was yours too.`,
  any: "I thought so. I was angry for a whole day when I read it, and then I was glad that I wouldn’t have to say it all again.",
  plotting:
    "Then you heard about the door, and you came home and sat down to supper with me, and you never said a word. I told them no. I told them the same week. I’ve been waiting ever since for you to ask me.",
};

export const SHE_IS_WATCHED = {
  text: "There’s a new girl who dusts my room. She’s dusted it twice a day since we came back from Djeba, and she’s never once looked at the dust. You were at the door that night, weren’t you? You might have come in.",
  yes: "I was. I was afraid of what you’d do.",
  yesHeard:
    "So was I. That’s why I was asking. I told her because I thought that she was the only one who wouldn’t send somebody to dust.",
  no: "I don’t know anything about a girl.",
  noHeard:
    "No, of course not. Then you won’t mind if I send her back to wherever it is that nobody sent her from. You’ll hear nothing but good news from me now, whatever happens.",
};
