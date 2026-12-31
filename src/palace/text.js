// The words for who lives in the palace: asking to move in, being asked, being thrown out, what the rooms look like, and what is
// said there in the evening. Lines are keyed by the sliders of whoever speaks (src/rules/sliders.js). {n} is somebody's name.

export const PEOPLE = {
  vizier: { title: "Your vizier", sign: "𓅷𓏏𓏭", job: "vizier" },
  general: { title: "The commander", sign: "𓅓𓂋𓀎", job: "commander" },
  priest: { title: "The high priest", sign: "𓊹𓍛", job: "high priest" },
  eyes: { title: "The spymaster", sign: "𓁹𓄔", job: "spymaster" },
};

export const PLACES = {
  second: { sign: "𓈞𓏏𓁐" },
  shrine: { title: "Shrine", sign: "𓊹𓉐" },
  scrolls: { title: "Scroll room", sign: "𓉐𓏛" },
  guards: { title: "Guards’ yard", sign: "𓀎𓏥" },
  empty: { title: "Empty", sign: "𓆄𓅱" },
};

// ---- Somebody asks for a room

export const ASKS = {
  vizier: {
    any: "I’ve walked here from my own house in the dark every morning since you were crowned, my lord, and I’ve worked it out. It comes to more than a month of walking in every year. There’s a room here that nobody sleeps in. If I had it, you could knock on the wall when you wanted to know something.",
    grasping:
      "My own roof leaks, my lord, and I can’t very well ask the treasury to mend it when I’m the one who’d have to say yes. There’s a room here that nobody sleeps in. I’d be on hand for you at any hour, and I’d bring my own chair.",
  },
  general: {
    any: "I don’t sleep well in a house, Pharaoh, so I won’t pretend that I’m asking for the bed. If something happens at night, somebody runs to me, and then I run to you, and we’ve lost an hour between us. Give me a room here and we won’t lose it.",
    timid:
      "I’d feel easier if I were nearer to you, Pharaoh. People expect me to know what you’re thinking about the border, and mostly I hear it from a clerk on the steps. If I had a room here, I could simply ask you.",
  },
  priest: {
    any: "There’s a question that I’ve been carrying about with me, Pharaoh. The god speaks to you, but you’re busy all day, and at night the temple is on the other side of the water. If I slept under your roof, there’d be somebody to talk to about it while it was still fresh.",
    doubting:
      "I’ll tell you the truth, Pharaoh. It’s very cold in the temple at night, and I’m not as young as the walls are. But I’d also be of more use to you here. You ask me things in front of the whole court, and I give you the answer that’s fit for the whole court.",
  },
  eyes: {
    any: "Everybody who comes to see me is seen coming, Pharaoh, and I can’t use a man twice once he’s been noticed. That room at the side has a wall on the desert. I’d put a small door in it. Nobody would wonder who came to your house at night, because so many people do.",
    guarded:
      "I’d like the empty room, Pharaoh. I’d rather not say why it’s that one. You’d hear things from me sooner, and nobody else would have to hear them at all.",
  },
};

export const ASK_WHY = {
  t: "What would I gain by it?",
  vizier:
    "You’d have my opinion while there was still time to use it, my lord. In court I can only cough. You must have noticed that I cough a good deal.",
  general:
    "You’d know what the men are saying before they’ve decided to say it to you, Pharaoh. And you’d have one more person near you at night who sleeps with his sandals on.",
  priest:
    "Somebody who isn’t asking you for anything, Pharaoh, at the end of a day when everybody has. I do see that I’m asking you for a room.",
  eyes: "You’d have the evening’s news in the evening, Pharaoh. At present you have it when I can find a reason to be standing in your court.",
};

export const ANSWERS = {
  near: "Take the room beside mine.",
  far: "There’s a room in the far wing. It’s yours.",
  no: "No. I’d like one house in Egypt where nobody works.",
};

// Said on hearing yes. `glad` is for somebody who hides what they think of you: a little too pleased, and that's all.
export const MOVES_IN = {
  any: "Thank you, Pharaoh. I’ll have my things brought over before you can think better of it. There isn’t much. You’ll hardly know that I’m here, except when you want me to be.",
  open: "I’d made up my mind that you’d say no, Pharaoh, and I’d practised looking as if I didn’t care. I’m very glad. I’ll bring my things tonight.",
  glad: "Oh, that’s good of you, Pharaoh. That’s very good of you. I was only saying to somebody how much I’d like it. Which way does your own door open? Never mind, I’ll find it.",
};
export const TOLD_NO =
  "Then I’ll go on as I have been, Pharaoh. I hope that you won’t mind my having asked. I’d have wondered about it otherwise.";

// ---- You ask somebody

export const INVITE = {
  t: "Ask somebody to come and live here.",
  text: "There are {rooms} that nobody uses. If you send word to somebody now, they’ll come to you before you’ve finished your supper.",
  one: "There’s one room that nobody uses. If you send word to somebody now, they’ll come to you before you’ve finished your supper.",
  nobody: "Nobody, after all.",
  already: "You’ve asked for one of them already this season, and the whole court knows it.",
};

export const INVITED = {
  yes: {
    any: "Here, Pharaoh? In the house? My mother won’t believe it, and I’ll have to have her brought to look. Yes. I’d like that very much.",
    guarded:
      "Yes, Pharaoh. ... I’m sorry, I ought to say more than that. Nobody has asked me for a long time. Yes.",
    grasping:
      "I’d be honoured, Pharaoh. Would it have a lamp of its own? And the bread, would that come from your kitchen or from mine? I’m only asking so that I know what to tell my cook.",
  },
  glad: {
    any: "In your own house, Pharaoh? I’d never have dared to hope for it. I’ll come tonight. No, please don’t trouble your servants, I’ll carry everything in by myself.",
    brave:
      "Yes. Gladly, Pharaoh. I’ve often thought about how few people are allowed so near to you. I’ll come tonight.",
  },
  // They think that it's best to keep apart. It isn't always a bad sign.
  apart: {
    any: "No, thank you, Pharaoh. I hope that you won’t take it badly. I think that it’s best if we keep our distance, you and I. I’d be no use to you once I’d started to worry about what you’d say at breakfast.",
    open: "I’d rather not, Pharaoh, and I’ll tell you why. If I lived here, people would say that my opinion was yours, and then you’d have nobody left to tell you that you’re wrong.",
    timid:
      "It’s kind of you, Pharaoh, but I think that I’d better not. I walk about at night. I’d be forever meeting your guards.",
  },
  cold: {
    any: "I have a house, Pharaoh. Thank you for asking.",
    harsh: "You sent for me at this hour to ask me that? No, Pharaoh. I’ll see you in court.",
  },
};

// ---- Those who weren't asked, a month or two later. {post} is their job, {n} is who has the room.
export const LEFT_OUT = {
  text: "People have begun to give me things for {n}, Pharaoh. It was a goose this morning. They say that {n} sees you every evening, and that I might see {n}. I don’t mind carrying a goose. I’d only like to know whether I ought to be asking somebody else’s leave to speak to you.",
  asks: {
    t: "Do you think that I was wrong to do it?",
    text: "I think that you’ve got a friend in the house now, Pharaoh, or somebody who’d like you to think so. The rest of us are outside it together. We’ve found that we have more to talk about than we used to.",
  },
  same: "Nobody comes between me and you. Tell them that, and keep the goose.",
  sameText: "Then I’ll tell them. I might keep the goose until I’ve seen whether they believe me.",
  mine: "I choose who lives in my own house.",
  mineText: "Of course, Pharaoh. I’ll take {n} the goose.",
};

// ---- In their room, in the evening

export const ROOM = {
  dark: {
    any: "The lamp is out in there. You’ve sat with {n} once already this month.",
  },
  hello: {
    vizier:
      "Come in, my lord, and mind the baskets. Those are this year’s, and those are last year’s, and I’ve been told that I talk to them. You can sit on the good chair. What’s kept you awake?",
    general:
      "I heard you on the matting, Pharaoh. You put your left foot down harder than your right. Sit down if you like. There’s beer, and it’s the same as the men have, so it isn’t good.",
    priest:
      "I was only sitting, Pharaoh. People think that I must be praying whenever I’m quiet, and I’ve never liked to tell them. Come in. It’s cooler by the wall.",
    eyes: "It isn’t bolted, Pharaoh. It never is for you. Pull the reeds across behind you, would you, and we can talk as loudly as we like.",
  },
  cold: {
    any: "Pharaoh. I wasn’t expecting you. No, no, come in. I was only putting something away.",
  },
};

export const COUNSEL = {
  who: {
    t: "What are they saying about me out there?",
    // The group at court who like you least, from somebody who tells you the truth.
    priests:
      "At the temple they’re saying that you count what you give them. It’s the counting that they mind, I think, more than the amount. I’d go across the water and eat something with them before the next festival.",
    army: "The captains are saying that they can’t remember when you last looked at them. They don’t say it angrily. If they were angry I’d worry less, because soldiers who are angry with you still think that you’re listening.",
    gov: "The governors are saying that you only write when you want something. They’ve started to read your letters out to each other after supper, and one of them does your voice.",
    family:
      "It’s your own house that I’d think about, Pharaoh. I live here now, so I hear which doors are shut hard. Somebody shuts one every evening at about the time when you ought to have come in, and didn’t.",
    plot: "I’d hoped that you wouldn’t ask me tonight, because I’m not sure enough. But it’s {who}. They stop talking when I come into a room, and they’ve begun to be very polite to your guards. I’ve sent somebody to {eyes} about it already, so that he knows where to look.",
    plotByEyes:
      "I’d hoped that you wouldn’t ask me tonight, because I’m not sure enough. But it’s {who}. They stop talking when one of my people comes into a room, and they’ve begun to be very polite to your guards. I know where to look now, so you can send for me at court and we’ll do it properly.",
    fine: "Very little, I’m glad to say. Somebody told a joke about your hat at the harbour, and somebody else said that it was a perfectly good hat. That’s how you can tell when things are going well.",
    // What somebody says who doesn't wish you well.
    lie: "Nothing but good, Pharaoh. I’d tell you at once if it were anything else. Everybody is content. I’d sleep very soundly, if I were you, and I wouldn’t bolt anything.",
  },
  first: {
    t: "What would you do first, if you were me?",
    grain:
      "I’d stop whatever isn’t food, Pharaoh. I went past the storehouse and you can hear your own steps in it. People forgive a wall that isn’t finished. They don’t forgive a pot that hasn’t got anything in it.",
    dyke: "I’d send people to the dykes. Nobody will thank you for it, because nobody ever says how glad they are about water that stayed where it was. But I’ve looked at them, and I wouldn’t build my own house underneath.",
    folk: "I’d go to {city}. Nobody there has rebelled, and nobody has said that they will. They’ve only stopped putting their children on their shoulders when your boat goes by.",
    soldiers:
      "I’d walk through the camp tomorrow, before breakfast, without telling anybody. You haven’t got many men out there who are ready, and the ones you’ve got would like to know that you’ve noticed it too.",
    heir: "I’d say out loud who’s to come after you. I know that you’ve been putting it off. Everybody can see you putting it off, and that includes the children.",
    rest: "I’d go to bed, Pharaoh. I mean it kindly. There’s bread, and the river’s where it ought to be, and nobody has asked me for anything all day. You could have the whole evening, and it wouldn’t cost you anything.",
  },
  home: {
    t: "Is it all right for you here?",
    vizier: {
      any: "I have a window, my lord. I hadn’t understood what I was missing. I look up from a list, and there’s a bird, and it isn’t on the list.",
      grasping:
        "It’s very comfortable, my lord, thank you. The other rooms are a little larger. I happened to pace them out.",
    },
    general: {
      any: "I sleep on the floor beside the bed, Pharaoh. Please don’t tell whoever made the bed. The children come and look at the shields, and I let the small one hold the light one.",
      timid:
        "It’s very quiet, Pharaoh. In a camp there’s always somebody snoring, so you know that somebody else isn’t worried. I’m getting used to it.",
    },
    priest: {
      any: "I hear your family laughing at supper through the wall, Pharaoh. I’d forgotten that people do that. In the temple we eat in silence, and somebody reads to us about the dead.",
      devout:
        "I say the morning prayer at the window, Pharaoh, very quietly. Yesterday one of the kitchen women was standing underneath and saying it with me.",
    },
    eyes: {
      any: "I know who comes and goes in this house better than your doorkeeper does, Pharaoh. The cook’s nephew isn’t her nephew. It’s nothing to do with you, and they seem very happy.",
      guarded:
        "It’s a good room, Pharaoh. ... I’ve moved the bed. It’s better if nobody knows which wall it’s against.",
    },
  },
  homeCold:
    "It’s a room, Pharaoh. I’ve no complaint of it. You’re three doors away, and I think about that at night.",
  bye: "Good night. Don’t sit up on my account.",
};

export const OUT = {
  t: "I’d like you to go back to your own house.",
  text: "To my own house. Yes, Pharaoh. I’d let somebody else have it, as it happens, but I’ll manage. May I ask whether it’s something that I’ve done?",
  nothing: "You’ve done nothing. I want the room.",
  nothingText:
    "Then I’ll believe you, because you’ve said it. I’ll be gone before it’s light. It’s better if nobody watches it being carried out.",
  trust: "I’ve stopped sleeping well since you came.",
  trustText:
    "I see. ... I’ve been sleeping very well, Pharaoh. I hope that we’ll both sleep where we belong tonight.",
  stay: "No. I spoke too quickly. Stay where you are.",
  stayText: "Thank you, Pharaoh. I don’t think that I’ll unpack the last basket, all the same.",
};
export const OUT_NOTE = "{n} doesn’t live in the palace any more.";
export const IN_NOTE = "{n} lives in the palace now.";

// ---- The heir. {lodger} has been put out of the house.

export const HEIR = {
  text: {
    any: "I’ve had {n}’s things carried down to the gate. Before you say anything, I asked first, and I was told to go and play. I’m {age}. I’m going to be pharaoh one day, and I don’t want that person in my house.",
    harsh:
      "{n} has gone. I had the bed carried out while {n} was at court, and I stood there until it was done. Nobody tried to stop me. I thought that somebody would, and then I noticed that they were all waiting to see what I’d say next.",
    timid:
      "I’ve done something, and I’d like you to hear it from me. I told the servants that you’d said {n} was to leave. You hadn’t. I’ve been sick about it since noon, but {n}’s things are at the gate, and I’m not sorry.",
  },
  why: "What did {n} do to you?",
  // When the heir is right about it.
  sawIt:
    "I couldn’t sleep, and I was sitting on the stairs, and {n} came out and stood in front of your door. Not going in. Just standing, for as long as it takes to say the long prayer. And then {n} saw me, and smiled, and asked me if I liked it here.",
  noReason:
    "Nothing. That’s the trouble with it. {n} is always there. I come to tell you something, and there’s somebody sitting in the place where I’d sit, telling you something else.",
  back: "It’s your house too. Let it stay empty.",
  backText:
    "I thought that you’d shout. I had a whole answer ready, and now I’ve nowhere to put it. ... Thank you.",
  undo: "You’ll go down there and carry it all back in yourself.",
  undoText: "Myself. In front of everybody. ... Yes. All right. I’ll remember who was watching.",
  note: "{child} had {n}’s things carried out of the palace.",
};

// ---- A gift. Each begins as one thing in the corner of your own room, and it grows.

export const GIFTS = {
  shrine: {
    giver: "priest",
    offer:
      "We have a small statue in the temple that nobody has a place for, Pharaoh. It’s Amun, in gilded wood, and it’s about as high as your knee. Your grandfather used to have it beside his bed. I thought that you were somebody who might like it back. It would only need a corner.",
    ask: {
      t: "Why did it leave this house?",
      text: "There was a pharaoh after him who couldn’t sleep with it in the room, Pharaoh. He said that it looked as if it was waiting for him to finish. Nobody has asked for it since.",
    },
    yes: "Put it where I’ll see it when I wake up.",
    yesText:
      "I’ll carry it over myself tonight, Pharaoh, with a cloth over it, so that nobody bows to me by mistake.",
    no: "Keep it in the temple. That’s where I go to see him.",
    grows:
      "You’ll have seen the bowls in front of the statue, Pharaoh. That was the cook, to begin with, and now it’s everybody. They come past your door in the morning with a flower or half an onion, and they don’t like to go away again. I’ve been sending a young priest to clear up. Is that all right?",
    growsYes: "Let them come.",
    growsYesText: "Then I’ll tell him to wash his feet first, Pharaoh, because I’ve seen your floor.",
    growsNo: "It was meant to be one statue. Take it back.",
    room: "I nearly fell over somebody this morning, Pharaoh, on my way to your statue. There were nine of them on their knees between your bed and the door, and you were asleep. He’s outgrown your corner. There’s a room that nobody uses, and I’d see to the lamp and the linen.",
    roomYes: "He can have the room.",
    roomYesText:
      "I’ll bless it before it’s light, Pharaoh, and we’ll carry him in while the house is asleep. Whoever has your bed after you will find him there. I think that he’d like to stay this time.",
    roomNote: "The statue of Amun has a room of its own in the palace.",
    quiet:
      "Somebody has just gone. The lamp is still moving, and there’s a flower on the step with the water not yet dry on it. The god looks past you at the door, as if he expected one more.",
    pray: "Stay for a while, and say nothing.",
    prayText:
      "You sit on the mat where the kitchen women sit. After a time you stop making the list of what you have to do tomorrow. Nobody comes to fetch you.",
  },
  scrolls: {
    giver: "vizier",
    offer:
      "I found something in the accounts, my lord. I was looking for a boat. It’s eleven scrolls in a jar, and one of them is about how to set a broken nose, and one is a story with a shipwreck in it. They’d been counted as onions for sixty years. I’d like them to be near somebody who reads. They’d only need a corner.",
    ask: {
      t: "Who counted them as onions?",
      text: "Somebody who couldn’t read, my lord, and didn’t want to say so. I’ve thought about him a good deal. He must have been very worried every time that somebody asked for onions.",
    },
    yes: "Put the jar beside my chair.",
    yesText:
      "I’ll bring it tonight, my lord. The shipwreck is at the top. There’s a snake in it who’s kinder than most people.",
    no: "Send them to the temple school. They’ll be read there.",
    grows:
      "It’s known that you like them, my lord, and people are cleaning out their houses. We’ve been sent forty more. Some of them are only laundry, but there’s one on the stars that I can’t find anywhere else. I’ve had to put them under your bed. May I go on saying yes?",
    growsYes: "Go on saying yes.",
    growsYesText: "Thank you, my lord. I’ll put the laundry at the back.",
    growsNo: "I can’t find my own bed. Take them all away.",
    room: "A scribe came to read one of your scrolls this morning, my lord, and he asked me where he should sit, and I had to say that it was on your bed. There are over two hundred of them now. There’s a room that nobody uses, and I’ve measured it for shelves. I’m sorry. I couldn’t help myself.",
    roomYes: "Build your shelves.",
    roomYesText:
      "I’ve got a carpenter waiting outside, my lord. I didn’t want to say so in case you said no. It’ll be here when we’re not, you know. I think about that when I’m writing the labels.",
    roomNote: "The palace has a room full of scrolls now.",
    quiet:
      "Two scribes look up, see who it is, and don’t know whether to stand, because they’ve each got a scroll open across their knees. It smells of reeds and dust, and somebody has left a half-eaten fig on the shelf for medicine.",
    pray: "Take one down, and read until the lamp is low.",
    prayText:
      "It’s the one with the shipwreck. A man loses everybody he came with, and a snake asks him who brought him there, and listens to the whole answer. You’d forgotten that it ends with him going home.",
  },
  guards: {
    giver: "general",
    offer:
      "The men have made you something, Pharaoh. It’s a spear. I know that you’ve got spears. This one has the name of everybody who’s served at your gate cut into the wood, and there’s room for more. They’d like to know that it’s standing in your own room and not in a store.",
    ask: {
      t: "Whose name is at the top?",
      text: "The oldest one’s, Pharaoh. He can’t see it any more, so he had somebody put his finger on it. He says that it’s spelled wrong, and he’s been like that for forty years.",
    },
    yes: "Stand it beside my door.",
    yesText:
      "They’ll hear about it before I’ve crossed the court, Pharaoh, and none of them will say a word about it to me, and I’ll have to pretend that I didn’t notice them being pleased.",
    no: "A spear belongs with somebody who’ll use it. Give it to the gate.",
    grows:
      "It’s got out of hand a little, Pharaoh. The archers heard about the spear, so they’ve sent you a bow, and now the men from Memphis want to know why there’s no shield of theirs. There are six of them against your wall. And two of the lads have asked if they could sleep across your door, near to them. Would you mind it?",
    growsYes: "Let them sleep there.",
    growsYesText: "I’ll choose two who don’t snore, Pharaoh.",
    growsNo: "I’m not going to live in a barracks. Take them all down.",
    room: "One of my lads was practising with a bow in your passage last night, Pharaoh. He’d put a melon on a stool. I’ve spoken to him, but I see his difficulty. There’s a room that nobody uses. If the guard had it for a yard, they’d be awake and close by, and the melons would be outside.",
    roomYes: "They can have it.",
    roomYesText:
      "Then nobody will get as far as your door without passing thirty men, Pharaoh. I’d better tell your family that there’ll be singing.",
    roomNote: "The palace guards have a yard of their own now.",
    quiet:
      "They were in the middle of an argument about whose turn it was, and now there are nineteen men standing up very straight with sand on their knees. Somebody’s arrow is stuck in the lintel, well above the target.",
    pray: "Ask for a bow, and shoot three.",
    prayText:
      "The first one goes over the wall. Nobody laughs. The second one goes over the wall, and one of them does, and he turns it into a cough. The third one hits the melon, and they make so much noise that a window opens on the other side of the garden.",
  },
};
export const GIFT_NO = "Yes, Pharaoh. I’ll see that it finds a home.";
export const GIFT_AWAY = "I’ll have it carried out today, Pharaoh. I’m sorry that I let it get so far.";
export const GIFT_LATER = "Not yet. Leave things as they are.";
export const GIFT_LATER_TEXT = "As you like, Pharaoh. We’ll go on stepping over it.";
// What is seen of them in your own room.
export const IN_YOUR_CORNER = {
  shrine: [
    " A small gilded Amun stands in the corner where your grandfather used to have him.",
    " There are bowls and flowers all round the gilded Amun in the corner, and somebody has been on their knees there, because the mat is still dented.",
  ],
  scrolls: [
    " There’s a jar beside your chair with eleven old scrolls in it.",
    " There are scrolls beside your chair, and on it, and in a long row under the bed.",
  ],
  guards: [
    " The spear with the names on it leans beside your door.",
    " Spears and shields lean all along the wall, one from every company, and there are two pairs of sandals across your door.",
  ],
};

// ---- An empty room. {n} is whoever was there last, and what they left behind.

export const EMPTY = {
  never:
    "Nobody has slept here in your time. It’s been swept, and the shutters are closed, and your steps are the only ones in the dust by the door.",
  children:
    "It’s been swept, but nobody has liked to move the wooden crocodile from the window. There’s a row of marks on the wall by the door, and the highest comes up to your chest.",
  second: "There’s a comb on the window sill, and the bed is gone.",
  vizier:
    "{n} doesn’t live here any more. There are clean squares on the floor where the baskets stood, and behind the door there’s a list of things to take, with everything on it crossed out but the lamp.",
  general:
    "{n} doesn’t live here any more. One shield has been left against the wall, and there are clean squares on the floor where the bed and the table stood. The bed’s looks as if it had never been slept in.",
  priest:
    "{n} doesn’t live here any more. It still smells of the oil that they burn in the temple. There’s a hollow in the mat under the window, from kneeling.",
  eyes: "{n} doesn’t live here any more. The little door in the side wall has been bricked up from the outside. You find a second one behind the reeds, which nobody had told you about.",
  shrine: "The niche is empty, and there’s a flower in front of it all the same.",
  scrolls: "The shelves have been taken down, and you can still read where they were.",
  guards: "The sand has been swept out, and there’s an arrowhead in the lintel that nobody could reach.",
};

// A child has been born, or has come home, and somebody had to make way.
export const MADE_WAY =
  "The children needed somewhere to sleep, so there was no more room for {what} in the palace.";
export const MADE_WAY_WHAT = {
  second: "a second house",
  shrine: "the shrine",
  scrolls: "the scrolls",
  guards: "the guards’ yard",
};

// ---- Somebody who came to live here because they hate you

export const HARM = {
  // The grasping take something.
  gold: {
    text: "I’ve counted the small chest beside your bed, my lord, and then I went away and came back and counted it again. There’s gold missing. The bolt hasn’t been touched. Whoever it was didn’t have to break in, because they were in already.",
    byVizier:
      "I don’t like to bring you this, Pharaoh, because I’ve no proof of it. There’s gold missing from the small chest beside your bed. The bolt hasn’t been touched. Whoever it was didn’t have to break in, because they were in already.",
  },
  // The timid send something, or put it where it will be found.
  cup: {
    missed:
      "Don’t drink that. Please. Put it down. The cat had her nose in your cup while you were talking, and now she’s walking into the wall. ... She’s been sick, so I think that she’ll live. Nobody brought that cup from the kitchen. I’ve asked. It was simply there when we came in.",
    hurt: "You’re awake. No, lie still. You drank half of what was in the cup beside your bed, and you’ve been asleep since the day before yesterday. Nobody brought it from the kitchen. I’ve asked. It was simply there when you came in.",
  },
};
export const HARM_ASK = {
  t: "Who sleeps near enough to have done it?",
  text: "You know that as well as I do. It’s {names}, and the family, and the two of us standing here. I wouldn’t have asked it if you hadn’t.",
};
export const SEARCH = {
  t: "Have {n}’s room searched while {n} is at court.",
  found: {
    gold: "It was in a pair of sandals, wrapped in a cloth, and there was a list with it of what each piece would buy. {n} is standing outside. I haven’t said anything yet.",
    cup: "There was a little jar behind the bed, and it smelled like the cup. {n} is standing outside. I haven’t said anything yet.",
  },
  nothing:
    "We looked everywhere, and we put it all back as it was. There was nothing. But people know when their things have been moved, and I met {n} on the way out.",
};
export const LET_IT_GO = "Say nothing about it, and bolt my door.";
export const LET_IT_GO_TEXT =
  "I’ll bolt it myself. I’d feel happier if I knew which side of the bolt we ought to be on.";
export const CALL_IN = "Bring {n} in to me.";
export const FOUND_OUT = {
  out: "Put {n} out at the gate, tonight.",
  outText: "It’s done. {n} went without a word, and turned round once, to look at your window.",
};

// The night with the knife. {n} is somebody who sleeps beside you and heard it.
export const KNIFE = {
  missed:
    "Don’t get up, Pharaoh, there’s a broken jar. Somebody was in here. You’d fallen asleep in the chair, and whoever it was put a knife through the blankets on your bed four times before he understood that there was nobody in it. He went out over the garden wall. The knife is still there.",
  heard:
    "It’s over, Pharaoh. Stay where you are until somebody has brought a lamp. There was a man at your door with a knife, and {n} heard him through the wall and came out with nothing in his hands but a stool. The man won’t be telling us anything tonight, I’m afraid. {n} hit him rather hard.",
  hurt: "Press here, Pharaoh, and keep pressing. He was standing over you when you woke up, and you got your arm in the way. It’s deep, but it’s your arm. He went out over the garden wall, and nobody heard him come in.",
  hurtNear:
    "Press here, Pharaoh, and keep pressing. He was standing over you when you woke up, and you got your arm in the way. What I can’t understand is how he came. The guard at the end of the passage is awake, and he swears that nobody has gone by him all night.",
};

// Asked after it, when it was a group at court who sent him.
export const HOW_HE_GOT_IN = {
  t: "How did he get as far as my bed?",
  priests:
    "There was a priest’s robe over the garden wall, Pharaoh, neatly folded. Nobody at the gate looks twice at a priest who comes late with a lamp. It may only mean that somebody wanted us to think of the temple.",
  army: "He knew when the guard changes, Pharaoh, and it was changed yesterday. Hardly anybody had been told. The order came from the commander’s office, and it had the right seal on it.",
  gov: "The gardener says that there was a strange boat below the wall at sunset, Pharaoh, with a governor’s pennant on it. He thought that it was somebody for supper.",
  family:
    "He didn’t come over the wall, Pharaoh. He only left that way. Somebody had drawn the bolt for him on the family’s side of the house, and had put it back afterwards. I’m sorry.",
  nobody:
    "I don’t know, Pharaoh. Every bolt is where it ought to be, and every guard was where he ought to be, and I’ve walked it three times. Whoever sent him has thought about it for longer than I have.",
};
