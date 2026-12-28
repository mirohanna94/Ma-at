// What comes of it after the first time you hear back. A decision comes back once (`echoes` in each kind), and from there
// it can come back again and again. Each key says how it got there: the kind, what you decided, what was true ("any" for
// whatever it was), and then the number of each answer you gave, or "then" if nothing was asked of you.
// A quiet visit has the visitor and your answers, with ~ before an answer given in the same talk.
import { MORE_AFTERWARDS } from "./afterwards-more.js";

export const AFTERWARDS = {
  ...MORE_AFTERWARDS,

  // ---- The theft
  "thief.sack.greedy.then": {
    months: [3, 6],
    who: "accused",
    mood: "calm",
    text: "You sent me away from {store}, Pharaoh, and I’ve come back to tell you something, although I nearly didn’t. My stall was robbed last month. It was a boy whom I’d taken on, and I caught him with his hand in the jar, and I heard myself begin to shout just what you’d said to me. I couldn’t finish it. I’d like to know what you’d do with him.",
    opts: [
      {
        t: "Keep him on, and count the jars in front of him every night.",
        did: "You told {accused} to keep a boy who stole",
        tags: { mercy: 2, justice: 1 },
        text: "In front of him, and not behind his back. Yes, I can see that it’s different. Nobody ever counted in front of me.",
      },
      {
        t: "Send him away, as I sent you.",
        did: "You told {accused} to send a boy away",
        tags: { justice: 1, mercy: -1 },
        text: "It did me good in the end, Pharaoh, so perhaps it’ll do the same for him. But I was forty when it happened to me, and he’s eleven.",
      },
    ],
  },
  "thief.sack.greedy.then.0": {
    months: [6, 9],
    who: "accused",
    mood: "pleased",
    text: "I said that I’d tell you about the boy, Pharaoh. I counted the jars in front of him for five months, and last week I was ill and forgot about it, and when I came down in the morning he’d counted them for me and written it on the wall. There was one more than I thought I had. He’s asked whether he can put his name over the door beside mine.",
  },
  "thief.sack.greedy.then.1": {
    months: [6, 9],
    who: "vizier",
    mood: "hurt",
    text: "The Medjay have brought in a gang of children who’ve been stealing from the boats, my lord. The eldest of them is eleven, and he told me that he used to work at a stall by the river, for somebody called {accused}. He knew a great deal about weights. I thought that you might remember it.",
  },
  "thief.sack.hungry.0": {
    months: [3, 5],
    who: "accused",
    mood: "calm",
    text: "You said that I could have my work back, Pharaoh, and I told you that I’d come to you before I took anything again. So I’ve come. The harvest has been thin on our side of the river and there are more of them than there were. I haven’t touched the {goods}. I walked past it three times this morning, and then I walked here.",
    opts: [
      {
        t: "I’m glad that you came. You’ll have a sack a month until the harvest.",
        cost: { grain: 1 },
        did: "You kept your word to {accused}",
        tags: { bread: 1, mercy: 1, truth: 1 },
        text: "I told them at home that you’d say that, Pharaoh, and I didn’t believe it myself. I practised the walk back as well, with nothing in my hands.",
      },
      {
        t: "I gave you your work back. I can’t do more than that.",
        did: "You sent {accused} home with nothing",
        tags: { mercy: -2, bread: -1 },
        text: "No, Pharaoh. I said that I’d ask, and I’ve asked.",
      },
    ],
  },
  "thief.sack.hungry.0.0": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    text: "You’ll remember {accused}, my lord, who has had a sack a month from us. This morning there was a sack standing outside {store}, a full one, with nobody near it. We thought that it had been left there by mistake. Then one of the women told me that they’d had a good harvest, and that all of the children had carried it here in the night, a corner each.",
  },
  "thief.sack.hungry.0.1": {
    months: [1, 3],
    who: "caller",
    mood: "hurt",
    text: "It’s about {accused} again, Pharaoh. Some of the {goods} has gone. {He:accused} left the exact amount written on the wall beside it, and the date, and {his:accused} own name, and the words “I did ask”. I’ve been a long time in this work, and I’ve never before had a thief who kept better books than I do.",
    opts: [
      {
        t: "Leave the writing where it is. Say that I gave it.",
        did: "You said that you’d given what {accused} took",
        tags: { mercy: 2, truth: -1 },
        text: "I’ll write “given” underneath, Pharaoh. I’ll leave the rest of it. I think that people ought to be able to read both.",
      },
      {
        t: "Then {he:accused} goes, and this time for good.",
        did: "You sent {accused} away a second time",
        tags: { justice: 1, mercy: -2 },
        text: "I’ve told {him:accused} already that you’d say so. {He:accused} had the bag packed. The children were each carrying something.",
      },
    ],
  },
  "thief.sack.hungry.1": {
    months: [2, 4],
    who: "vizier",
    text: "The kitchen has been feeding those people at the gate, my lord, as you ordered, and I ought to tell you that there are more of them. It was five when we began, and I counted sixty this morning. Nobody has pushed. They’ve made a line by themselves, and the first five stand at the front of it and tell the new ones how it’s done.",
    opts: [
      {
        t: "Feed all of them, for as long as we can.",
        cost: { grain: 3 },
        did: "You fed sixty people at your gate",
        tags: { bread: 2, mercy: 2 },
        text: "I’ll have a second pot brought down, my lord. I don’t know where it will end. But I’ve noticed that I go out by that gate now, and I used to go by the other.",
      },
      {
        t: "Find them work on the canals, and feed them there.",
        did: "You found work for the people at your gate",
        tags: { bread: 1, justice: 1 },
        text: "That could be done, my lord. There are always ditches. I’ll keep the old ones back, and the ones with babies, and I’ll find something for them that I can call work.",
      },
      {
        t: "Only the first five. I never promised more.",
        did: "You fed five people, and sent the rest away",
        tags: { mercy: -2, bread: -1 },
        text: "I’ll go down, my lord, and I’ll have to point at them. I hope that you’ll forgive me if I don’t do it before I’ve had my own breakfast.",
      },
    ],
  },
  "thief.sack.hungry.1.0": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    text: "We came to the bottom of the pot at the gate today, my lord, and there was some left over. I didn’t understand it at first. They’ve been going home, a few at a time, since the harvest came in, and they hadn’t liked to tell us, in case we were hurt. The woman who’s always first in the line has asked whether she may keep the ladle.",
  },
  "thief.sack.hungry.1.1": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    text: "The people whom you sent to the canals have finished the whole length down to the marsh, my lord. Nobody had asked them to go that far. They told me that they’d been waiting for somebody to tell them to stop. There’s a village at the end of it now, and they’ve called it the Gate.",
    gain: { grain: 2 },
  },
  "thief.sack.framed.0": {
    months: [2, 5],
    who: "accused",
    mood: "calm",
    text: "You brought me back, Pharaoh, and you told everybody that you’d been wrong, and I’ve been grateful for it. But there’s something that I can’t get used to. They’ve all been so kind to me since. They stop talking when I come in, and somebody always offers me a seat. I used to be teased. I’d like to know how one goes about being teased again.",
    opts: [
      {
        t: "Do something foolish in front of them.",
        did: "You told {accused} to be foolish in public",
        tags: { kin: 1 },
        text: "On purpose, Pharaoh? I suppose that I could fall into the canal. It’s what they’ve all been hoping for, and nobody has liked to say so.",
      },
      {
        t: "Give them time. They’re ashamed of themselves.",
        did: "You told {accused} to give them time",
        tags: { truth: 1 },
        text: "Are they? I’d thought that they were being sorry for me, and it’s been making me angry. If they’re ashamed, then that’s different. I could be kind about that.",
      },
    ],
  },
  "thief.sack.framed.1": {
    months: [1, 3],
    who: "accused",
    mood: "angry",
    text: "I met {caller} on the road, Pharaoh, going the same way that I once went, with a bag. {He:caller} told me that they’d found the {goods} under {his:caller} own floor months ago, and that you knew of it. My mother died in the winter thinking that I was a thief. You could have sent somebody to tell her. It’s only four streets.",
    opts: [
      {
        t: "You’re right. I was ashamed, and I hid it.",
        did: "You told {accused} that you’d been ashamed",
        tags: { truth: 3, justice: 1 },
        text: "I’d got ready for you to say that you didn’t remember. I don’t know what I’m supposed to do with that. Will you say it to my brother? He’s outside. He never believed it, but he never quite said so.",
      },
      {
        t: "I can have her tomb painted, with your name in it.",
        cost: { gold: 1 },
        did: "You paid for a tomb, for {accused}’s mother",
        tags: { mercy: 1, wealth: 1 },
        text: "She’d have liked a boat. Paint her a boat, then, and paint me beside her, standing up straight. I’ll take it, Pharaoh, because it’s for her. I don’t want you to think that it’s for me.",
      },
    ],
  },
  "thief.sack.other.0": {
    months: [3, 6],
    who: "accused",
    mood: "calm",
    text: "{fellow} came and found me, my lord, as you’d ordered, and told me that I could come home, and then stood there as though I might hit {him:fellow}. I did think about it. We’ve changed places now. {He:fellow}’s doing the work that I was doing at the brickyard, and it’s hard work, and I’ve been wondering how long you meant it to go on.",
    opts: [
      {
        t: "For as long as you had to do it.",
        did: "You let {fellow} serve as long as {accused} did",
        tags: { justice: 2 },
        text: "That’s fair, my lord. That’s until the flood. I’ll take {him:fellow} some onions on feast days, because nobody brought me any, and I noticed it.",
      },
      {
        t: "For as long as you want it to.",
        did: "You let {accused} decide about {fellow}",
        tags: { mercy: 1, justice: 1 },
        text: "I wish that you hadn’t said that, my lord. I’d got quite comfortable with being angry, as long as it was you who was doing it. I’ll go and fetch {him:fellow} tomorrow. Or the day after.",
      },
    ],
  },
  "thief.sack.other.1": {
    months: [3, 6],
    who: "vizier",
    text: "You let {fellow} stay on, my lord, after {he:fellow}’d owned up, and you had {accused} brought back, and I put them at two different ends of {store}, so that they shouldn’t meet. I went by yesterday, and they’d moved the tables together. I asked whose idea it was. They each said that it was the other one’s.",
  },
  "thief.sack.miscount.0": {
    months: [1, 3],
    who: "accused",
    mood: "calm",
    text: "{caller} came to my house and told me that nothing had ever been missing, Pharaoh, and then waited for me to shout. I couldn’t do it. {He:caller} had walked into the doorpost on the way in. {He:caller} can hardly see at all, and hasn’t told anybody, because the work is all that {he:caller} has. I’ve been reading the measures aloud for {him:caller} since then. I thought that you ought to know who’s doing the counting.",
    opts: [
      {
        t: "Go on as you are. I’ll pay you both.",
        cost: { gold: 1 },
        did: "You paid {accused} to be {caller}’s eyes",
        tags: { mercy: 2, kin: 1 },
        text: "Then I won’t tell {him:caller} that you know, Pharaoh. I’ll say that I’ve been given a rise for my handwriting.",
      },
      {
        t: "Then {caller} must rest, and you’ll do the counting.",
        did: "You gave {caller}’s work to {accused}",
        tags: { justice: 1, truth: 1, mercy: -1 },
        text: "I was afraid that you’d say so, and I’m the one who told you. I’ll ask {him:caller} to come in the mornings and tell me what I’m doing wrong. I think that {he:caller} could manage that for years.",
      },
    ],
  },
  "thief.sack.miscount.1": {
    months: [2, 4],
    who: "vizier",
    mood: "hurt",
    text: "I don’t know what lies between you and {caller}, my lord, who counts the {goods}, and I haven’t asked. But {he:caller} came to me today and wanted to be put in prison. I said that one had to have done something first. {He:caller} said that {he:caller} had, and that you knew what it was, and that you’d told {him:caller} it didn’t matter.",
    opts: [
      {
        t: "Bring {caller} and {accused} here together. It’s time that it was said.",
        did: "You let the truth about {accused} come out at last",
        tags: { truth: 2, justice: 1 },
        text: "They’re both in the hall now, my lord, on the same bench. {caller} has told {him:accused}, before anybody asked. They’re not speaking, but {accused} has moved up to make more room.",
      },
      {
        t: "Send {him:caller} home, with something to help {him:caller} sleep.",
        did: "You sent {caller} home with a secret",
        tags: { truth: -2, mercy: -1 },
        text: "The doctor has given {him:caller} poppy, my lord. I walked beside {him:caller} to the corner. We went the long way round, and I didn’t like to ask why.",
      },
    ],
  },
  "thief.sack.spite.then": {
    months: [2, 5],
    who: "caller",
    mood: "afraid",
    text: "I’ve heard that the old lists have been counted again, Pharaoh, so I know what you’ll be thinking of me. It’s true that nothing was missing. {accused} laughed at me once, in front of my children, and I never forgot it. I can’t remember now what the joke was. I’ve been trying to, for weeks, because I felt that I ought at least to be able to tell you.",
    opts: [
      {
        t: "Go and fetch {accused} back yourself.",
        did: "You made {caller} undo what spite had done",
        tags: { justice: 2, truth: 1 },
        text: "In front of the children, Pharaoh? Yes. I suppose that it would have to be. They’ve been asking me why {he:accused} went.",
      },
      {
        t: "You’ll lose your place, as {accused} lost {his:accused} own.",
        did: "You sent {caller} away for a false charge",
        tags: { justice: 2, mercy: -1 },
        text: "I had expected that, and I’ve brought the keys with me. I’d like you to know that I counted everything twice before I came.",
      },
    ],
  },
  "thief.payback.greedy.then": {
    months: [3, 6],
    who: "vizier",
    text: "You’ll remember {accused}, my lord, who paid us for the stolen {goods} with more of the same {goods}. I’ve had {store} watched ever since, and nothing has been touched. But every storehouse in the next street has been robbed, and they’ve asked me whether we know of anybody. I said that I’d ask you what we know.",
    opts: [
      {
        t: "Tell them who it is.",
        did: "You gave {accused} up to the neighbours",
        tags: { justice: 2, truth: 1 },
        text: "I’ll go round this evening, my lord. I expect that they’ll want to know how long we’ve known it. I’ll try to be vague about the month.",
      },
      {
        t: "We know nothing, as long as ours is safe.",
        did: "You kept quiet about a thief next door",
        tags: { justice: -2, truth: -2 },
        text: "Then we know nothing, my lord. I’ll put a second lock on our own door, in case somebody should ever know nothing about us.",
      },
    ],
  },
  "thief.payback.hungry.then": {
    months: [6, 9],
    who: "accused",
    mood: "pleased",
    text: "I’m not here about the debt, Pharaoh, since that’s been paid. The eldest of the ones I told you about is getting married, and she’s asked me to invite you, and I told her that people don’t invite the pharaoh. She said that if it hadn’t been for the {goods} she wouldn’t have been alive to be married, and that you’d paid for it, in a way. I said I’d ask.",
    opts: [
      {
        t: "I’ll come, and I’ll bring something for the table.",
        cost: { grain: 1 },
        did: "You went to a wedding that nobody thought you’d come to",
        tags: { kin: 2, bread: 1, mercy: 1 },
        text: "She told me to say that there’d be a chair, Pharaoh. I ought to warn you that it’s the only one. The rest of us will be on the floor, looking up at you, and nobody will dare to start eating, so you’ll have to be quick.",
      },
      {
        t: "I can’t come, but tell her that I’m glad.",
        did: "You sent your good wishes to a wedding",
        tags: { kin: 1 },
        text: "I’ll tell her in those words, Pharaoh. She’ll have them written down, and it’ll be over the door before the week’s out.",
      },
    ],
  },
  "thief.payback.any.then": {
    months: [2, 5],
    who: "vizier",
    mood: "hurt",
    text: "I’ve been thinking about {accused}, my lord, who paid for the {goods} and told us afterwards that {he:accused} hadn’t taken it. I went through it all again, line by line, and I believe that it was true. We’ve been paid for something by a person who didn’t owe it, and {he:accused} sold a bed to do it. I found the bed. It’s in the market.",
    opts: [
      {
        t: "Buy it back, and return everything that was paid.",
        cost: { gold: 1 },
        did: "You gave {accused} back what was never owed",
        tags: { justice: 3, truth: 1 },
        text: "I carried one end of it myself, my lord. {accused} wasn’t at home, so we put it back where the marks were on the floor. I left the lamp lit, so that {he:accused} wouldn’t think it was thieves.",
      },
      {
        t: "The matter’s closed. Let it lie.",
        did: "You kept a payment that wasn’t owed",
        tags: { justice: -3, truth: -1 },
        text: "Then I’ll close it, my lord. I did buy the bed. I don’t need one. I’ll think of something.",
      },
    ],
  },
  "thief.leave.greedy.then": {
    months: [1, 3],
    who: "vizier",
    text: "It’s {store} again, my lord, and {accused}, whom you told to go back to work. {He:accused} has taught four of the others how it’s done, and they’ve begun to quarrel over whose turn it is. One of them has come to me to complain that it isn’t being shared out fairly. I didn’t know which part of that to answer first.",
    opts: [
      {
        t: "Turn them all out, and begin again.",
        did: "You turned out everybody at {store}",
        tags: { justice: 1, mercy: -2 },
        text: "All five of them, my lord. I’ll need to find people who can count, and who’ve never met these. I’ll look a long way off.",
      },
      {
        t: "Put the one who complained in charge.",
        did: "You put a thief in charge of the thieves",
        tags: { justice: -1, wealth: 1 },
        text: "The one who thinks that it ought to be fair? I’d have laughed at that yesterday, my lord. But I can’t think of anybody who’ll watch the others more closely.",
      },
    ],
  },
  "thief.leave.greedy.then.1": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    gain: { grain: 1 },
    text: "I have to tell you that it worked, my lord. The one who complained has been in charge of {store} for half a year, and hasn’t let anybody take so much as a handful, because it wouldn’t have been fair on the rest. {accused} has asked to be moved. {He:accused} says that there’s no trust there any more.",
  },
  "thief.leave.framed.then": {
    months: [3, 6],
    who: "accused",
    mood: "calm",
    text: "You never judged me over the {goods}, Pharaoh, and then it turned out to be {caller}. I’ve been told that I should be grateful to you for waiting. I am, I think. But for three months I didn’t know what you’d decided, and nor did anybody else, and nobody would sit next to me. I only wanted to ask you whether you knew.",
    opts: [
      {
        t: "I didn’t know, and I should have told you so.",
        did: "You told {accused} that you hadn’t known",
        tags: { truth: 2, justice: 1 },
        text: "That’s a good deal better than what I’d imagined, Pharaoh. I’d imagined that you’d forgotten.",
      },
      {
        t: "I was waiting to see who’d give themselves away.",
        did: "You let {accused} think that you’d had a plan",
        tags: { truth: -2 },
        text: "So it was a plan. I’ll tell them that. They’ll be very impressed. I’d rather that you’d told me about it, but I see that it would have spoiled it.",
      },
    ],
  },
  "thief.feed.any.then": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    text: "Three small children have been standing at the gate since this morning, my lord, and they won’t say what they want. {accused} came running to fetch them, and was very much ashamed. It seems that they’d been told that you were tall, and had walked here to see how tall. They’ve got a stick with them, for measuring.",
    opts: [
      {
        t: "Let them in, and I’ll stand up straight.",
        did: "You let three children measure you with a stick",
        tags: { kin: 2, mercy: 1 },
        text: "They’ve gone home, my lord, and they were very serious about it. They cut a mark in the stick. I heard the eldest tell the others that they mustn’t say anything to {accused}, because it’d only be a disappointment.",
      },
      {
        t: "Tell them that I’m even taller sitting down.",
        did: "You sent a joke out to three children",
        tags: { kin: 1 },
        text: "I told them, my lord. They discussed it for some time. They’ve gone away to think about how that could be.",
      },
    ],
  },
  "thief.sorry.any.then": {
    months: [3, 7],
    who: "caller",
    mood: "calm",
    text: "You made me stand up at the well and say that I’d wronged {accused}, Pharaoh, and I hated you for it for most of the summer. I wanted to tell you that something’s come of it. People have begun to bring me their quarrels. They say that if I could do that, then I’m not likely to be proud. I’ve settled eleven of them. {accused} sits beside me and tells me when I’m wrong.",
  },
  "thief.turn.hungry.0": {
    months: [2, 5],
    who: "caller",
    mood: "calm",
    text: "You had me fetched back, Pharaoh, and you let {accused} stay as well, and I was as angry about that as I’ve ever been. Then {he:accused} took me home, and I met them. I’ve got nobody at all, you know. I’d told people that it was because of the work. I go there for supper now, every fourth day, and I bring my own bowl.",
  },
  "thief.turn.hungry.1": {
    months: [3, 6],
    who: "caller",
    mood: "hurt",
    text: "I’ve got my place back, Pharaoh, and {accused} has lost {his:accused}, and it was me who said from the beginning that it was {him:accused}, so I ought to be pleased. But {he:accused} did own up. If {he:accused} had kept quiet, I’d still be cutting reeds. I’ve been sending them something from my own share, and I’ve been writing it down as mice.",
    opts: [
      {
        t: "Then let’s both stop pretending. Fetch {him:accused} back.",
        did: "You let {accused} come back after all",
        tags: { mercy: 2, truth: 1 },
        text: "May I tell {him:accused} that it was my idea, Pharaoh? I’d like to be thanked for something, just the once.",
      },
      {
        t: "I never heard about the mice.",
        did: "You overlooked some mice at {store}",
        tags: { mercy: 1 },
        text: "There are a great many of them this year, Pharaoh. I expect that they’ll be gone by the harvest.",
      },
    ],
  },
  "thief.bribe.any.0": {
    months: [1, 3],
    who: "post",
    mood: "hurt",
    text: "You’ve spoken to me about {accused} and the {goods}, and I’ve given back what I had. I’d like to say one thing about it. Nobody at court does this work for the honour alone, and everybody knows it, and I’m the only one who’s been shouted at. If you’d like to know who else, then I could tell you. I’d want something for it.",
    opts: [
      {
        t: "Tell me, and what you did will be forgotten.",
        did: "You bought names from {handler}",
        tags: { justice: 1, truth: -1 },
        text: "Then I’ll write you a list, and I’ll put my own name at the top with a line through it, so that you’ll remember that we agreed. You’ll be surprised by the third one.",
      },
      {
        t: "No. I won’t buy the truth from you.",
        did: "You refused to buy names from {handler}",
        tags: { justice: 2, truth: 2 },
        to: -4,
        text: "That’s a fine thing to say, and I hope that somebody writes it down. You’ll go on wondering, though. I should, in your place, every time that one of us smiled.",
      },
    ],
  },
  "thief.bribe.any.1": {
    months: [2, 5],
    who: "vizier",
    mood: "afraid",
    text: "I’d like to ask you something in private, my lord. People at {store} have begun to say that anything can be arranged with {handler} for a share, and that you know, and that you’ve said so. A woman came to me with a goose this morning, to pay for a judgement that you haven’t given yet. She wanted to know whether it was enough.",
    opts: [
      {
        t: "Give her back the goose. {handler} will answer for this.",
        did: "You put a stop to {handler}’s bribes at last",
        tags: { justice: 2, truth: 1 },
        to: -10,
        text: "I’ll go and find her, my lord. She was very worried that it was too thin.",
      },
      {
        t: "Was it a good goose?",
        did: "You took a goose for a judgement",
        tags: { justice: -3, truth: -1, wealth: 1 },
        text: "It was an old one, my lord. I think that it was the only one she had. I’ll have it sent to the kitchen, and I’ll tell her that you’ll find for her, whatever it is.",
      },
    ],
  },

  // ---- Two neighbours
  "quarrel.caller.caller.then": {
    months: [3, 7],
    who: "other",
    mood: "calm",
    text: "You gave the {thing} back to {caller}, Pharaoh, and {he:caller} was right about it, and I’ve said so. I’ve come on {his:caller} behalf, because {he:caller} won’t come. {He:caller}’s ill, and there’s nobody else in the house. I’ve been going in twice a day. I don’t know how one asks for a doctor from the palace, so I thought that I’d come to the only person here whom I’d met.",
    opts: [
      {
        t: "The doctor will go with you now.",
        did: "You sent your doctor to {caller}’s house",
        tags: { mercy: 2, kin: 1 },
        text: "Now, this minute? I’ve left the soup on. Thank you, Pharaoh. I’ll run ahead, or he’ll never find the door, because we took it off its hinges to mend it.",
      },
      {
        t: "There are doctors in your own village.",
        did: "You wouldn’t send a doctor to {caller}",
        tags: { mercy: -2 },
        text: "There’s one, Pharaoh, and he’s the one who told me to come to you. I’ll go back, then. I’ve been away for longer than I said that I’d be.",
      },
    ],
  },
  "quarrel.caller.caller.then.0": {
    months: [2, 5],
    who: "caller",
    mood: "pleased",
    text: "I’m on my feet again, Pharaoh, as you see, and I wanted to thank you for the doctor. He told me that I’d have died if I’d been left alone for another two days. I wasn’t alone. {other} sat there the whole time and told me everything that I’d ever done to annoy {him:other}, from the beginning, and I got better so as to be able to answer.",
  },
  "quarrel.caller.other.0": {
    months: [1, 3],
    who: "caller",
    mood: "hurt",
    text: "You took the {thing} away from me again, Pharaoh, because of a sherd in a chest, and I’ve been to look at the sherd. It’s my mark. I’d truly forgotten. I remember being hungry that year, and I remember the barley, but I’d lost the part in between. It’s a strange thing to find out that you’ve been lying to people for years, and meaning every word.",
    opts: [
      {
        t: "I don’t think that it was lying.",
        did: "You were kind to {caller} about an old mistake",
        tags: { mercy: 2 },
        text: "What would you call it, then? No, don’t tell me. I’ll take that home with me and think about it. {other} said the same, and I thought that {he:other} was only being polite.",
      },
      {
        t: "Have you told {other} so?",
        did: "You sent {caller} to own up to {other}",
        tags: { truth: 2, justice: 1 },
        text: "Not yet, Pharaoh. I told you first, because you’re further away. I’ll go tonight. I’ll take the barley with me, what we’ve got of it, since I never did give it back.",
      },
    ],
  },
  "quarrel.caller.other.1": {
    months: [3, 6],
    who: "vizier",
    text: "I’ve had a sherd brought to me, my lord. It’s the one that {other} showed you, with the sale of the {thing} written on it. {He:other} has hung it over the door of the house, where the whole lane goes past, and underneath it {he:other}’s written: “Seen by the pharaoh.” That’s all it says. People have been walking out from the city to read it.",
    opts: [
      {
        t: "Then I’ll judge it again, and properly this time.",
        did: "You changed a judgement that you’d said would stand",
        tags: { justice: 2, truth: 2 },
        text: "I’ll send for them both, my lord. I think that {other} will leave it hanging there. But {he:other} might add a line.",
      },
      {
        t: "Have it taken down.",
        did: "You had a sherd taken down from {other}’s door",
        tags: { truth: -3, justice: -1 },
        text: "It’s been done, my lord. There’s a pale place on the wall now, where it was. They’re coming to look at that.",
      },
    ],
  },
  "quarrel.caller.both.then": {
    months: [3, 7],
    who: "other",
    mood: "hurt",
    text: "We had a {thing} between us, {caller} and I, and you gave it to {him:caller}, Pharaoh, and there’s been a wall ever since. I’m not here to ask for it back. My son and {his:caller} daughter have been climbing over that wall at night, and now they’d like to be married, and somebody will have to sit us both down at one table. We thought that it had better be you, since you built it.",
    opts: [
      {
        t: "I’ll give the wedding here, and you’ll sit side by side.",
        cost: { grain: 1 },
        did: "You gave a wedding for two families who weren’t speaking",
        tags: { kin: 3, mercy: 1 },
        text: "Side by side, Pharaoh? I’d thought at opposite ends. Well, if you’re to be sitting there, then neither of us will be able to leave before the other.",
      },
      {
        t: "Take down the wall first. Then ask me.",
        did: "You told two neighbours to take down their wall",
        tags: { justice: 1, kin: 1 },
        text: "It’s a good wall, Pharaoh. I’ll go and see whether {he:caller}’s prepared to start from the other side.",
      },
    ],
  },
  "quarrel.caller.nobody.then": {
    months: [2, 5],
    who: "vizier",
    text: "That woman from the Delta is still here, my lord, Khuy’s daughter. She’s been told by {caller} that you gave away her father’s {thing}, and she’s been told by me that you couldn’t have known whose it was. She says that she isn’t angry. She’d only like to have one thing of his, because she hadn’t been home for eleven years, and somebody had already tidied.",
    opts: [
      {
        t: "Give her the {thing}, and let {caller} come to me about it.",
        did: "You gave Khuy’s daughter what was her father’s",
        tags: { justice: 2, kin: 2 },
        text: "{caller} didn’t say a word, my lord. {He:caller} went and fetched it, and then went back in and came out with a lamp, and a bowl, and a pair of sandals. I don’t think that anybody had known about those.",
      },
      {
        t: "I gave it to {caller}. I can’t take it back every month.",
        did: "You sent Khuy’s daughter away with nothing",
        tags: { justice: -2, kin: -2 },
        text: "I’ll tell her so, my lord. She’s been sweeping his house in the meantime. It was already clean.",
      },
    ],
  },
  "quarrel.other.other.then": {
    months: [4, 9],
    who: "caller",
    mood: "calm",
    text: "You found against me over the {thing}, Pharaoh, and I’ve had the use of it on feast days, which is more than I deserved. I’ve saved up. It’s taken me a long time. I went to {other} with the whole price, to buy it back, and {he:other} looked at the barley and said that it was too much. We’ve been arguing about it for a week. {He:other} wants less, and I want to pay more, and we’d like you to settle it.",
    opts: [
      {
        t: "You’ll pay what {he:other} paid you, and not a grain more.",
        did: "You settled a friendlier quarrel over a {thing}",
        tags: { justice: 1, kin: 1 },
        text: "That’s what {he:other} said that you’d say. We had a bet on it. I’ve lost again, Pharaoh, and I’ve never minded anything less.",
      },
      {
        t: "Eat the barley together, and share the {thing}.",
        did: "You told two neighbours to eat what they were quarrelling over",
        tags: { kin: 2, bread: 1 },
        text: "All of it, Pharaoh? There are four sacks. We’ll have to have the whole lane in.",
      },
    ],
  },
  "quarrel.other.nobody.0": {
    months: [1, 3],
    who: "other",
    mood: "calm",
    text: "We took the {thing} to Khuy’s tomb, Pharaoh, {caller} and I, and we said that we were sorry. I haven’t dreamed of him since. But {caller} has. {He:caller} says that he’s very friendly now, and that he’d like to know whether anybody has written to his daughter. We ought to have thought of that ourselves. We wondered whether your scribes would know where she lives.",
    opts: [
      {
        t: "They’ll find her. Tell her everything when she comes.",
        did: "You had Khuy’s daughter found",
        tags: { truth: 2, kin: 2 },
        text: "Everything, Pharaoh? Even that we’d waited nine days before anybody went in? Yes. I suppose that he’d only tell her himself.",
      },
      {
        t: "Leave the dead alone now, and they’ll leave you alone.",
        did: "You told {other} to leave the dead alone",
        tags: { gods: -1, kin: -1 },
        text: "I’ll tell {caller} so. I don’t know who’s going to tell Khuy.",
      },
    ],
  },
  "quarrel.other.nobody.1": {
    months: [1, 3],
    who: "vizier",
    mood: "afraid",
    text: "{other} is here again, my lord, about that {thing}, and hasn’t slept for nine nights. You said that it was only a dream. {He:other} told him so, as you’d advised, and it seems that Khuy was very interested, and asked who’d said it. {other} is afraid that {he:other} gave him your name.",
    opts: [
      {
        t: "Then we’ll all three take it back to him.",
        did: "You went with two neighbours to a dead man’s tomb",
        tags: { gods: 2, truth: 1 },
        text: "I’ll have the litter brought round, my lord. I’ve taken the liberty of sending ahead some beer. I thought that it could do no harm, and I’ve a feeling that he likes to be asked.",
      },
      {
        t: "I’m not afraid of somebody’s dream.",
        did: "You weren’t afraid of Khuy",
        tags: { gods: -2 },
        text: "No, my lord. I told {other} that you’d say so. I ought to mention that I dreamed of a man last night, whom I didn’t know. He was very polite.",
      },
    ],
  },
  "quarrel.share.any.0": {
    months: [2, 5],
    who: "caller",
    mood: "calm",
    text: "You paid me for my half of the {thing}, Pharaoh, so that {other} could keep it, and it was generous. I don’t know why I’m not happier. The new moon came round, and I’d got ready, and there wasn’t anything to carry. I stood at my own door like a fool. {He:other} was standing at {his:other} door as well. We’d neither of us thought about that.",
    opts: [
      {
        t: "Then go across anyway, with nothing in your hands.",
        did: "You sent {caller} across the lane with nothing",
        tags: { kin: 2 },
        text: "And what would I say, Pharaoh? I’ve always had the {thing} to complain about. I suppose that I could complain about not having it.",
      },
      {
        t: "Buy something else, and share that.",
        did: "You told two neighbours to find something else to share",
        tags: { kin: 1, wealth: 1 },
        text: "With your gold, Pharaoh? We saw a very ugly duck at the market, and we both wanted it. I’ll go and see whether it’s still there.",
      },
    ],
  },
  "quarrel.share.any.1": {
    months: [6, 9],
    who: "vizier",
    mood: "pleased",
    text: "I’ve had a message from the two who share a {thing}, my lord. You told them to go on with it, although they’d begged you not to make them. {caller} has died, very peacefully, and rather old. {other} would like you to know that it was {his:caller} turn. {He:other} took it round there all the same, and washed it first, and sat with it until the evening.",
  },
  "quarrel.keep.any.then": {
    months: [3, 6],
    who: "caller",
    mood: "calm",
    text: "{other} and I have come together, Pharaoh, about the {thing} that you kept. We hear that it’s in a storeroom, and that nobody uses it. We’d like to borrow it, if you’d lend it to us. We’ve talked it over, and we’ve agreed that it’s yours. It’s only that nobody in the lane has been able to get anything done since it went.",
    opts: [
      {
        t: "Take it home. I should never have kept it.",
        did: "You gave back a {thing} that you’d taken",
        tags: { justice: 2, truth: 1 },
        text: "To which of us, Pharaoh? No, don’t answer that. We’ll carry it between us as far as the lane, and we’ll see who gets tired first.",
      },
      {
        t: "You may borrow it, for a fee.",
        gain: { gold: 1 },
        did: "You charged two neighbours for their own {thing}",
        tags: { justice: -3, wealth: 1 },
        text: "For a fee. {other} said that you’d say that, and I said that nobody would. We’ve brought the money, because {he:other} was so sure of it.",
      },
    ],
  },

  // ---- A boat that came in light
  "short.whip.measure.0": {
    months: [2, 5],
    who: "captain",
    mood: "calm",
    text: "You had it read out on the quay that you’d been wrong about me, Pharaoh, and I’ve got my boat again. My back’s mended. I came because I’ve been asked to speak for the captains. We’d like there to be one jar for the whole river, and for it to be kept somewhere that we can all see it. We’d like you to choose who holds it. They’ve asked me, and I said that I’d rather it was somebody who liked you.",
    opts: [
      {
        t: "I’d rather that it was somebody who had reason not to. You’ll hold it.",
        did: "You gave the river’s measure to {captain}, whom you’d wronged",
        tags: { justice: 3, truth: 2 },
        text: "I’ll have to think about that, Pharaoh. I’d got quite used to not having anything to do with you. But I can’t deny that nobody would dare to argue with it.",
      },
      {
        t: "The vizier will hold it, as he always has.",
        did: "You left the measure where it was",
        tags: { old: 1, justice: -1 },
        text: "He had the last one, Pharaoh. I’ll tell them. They’ll go on bringing their own jars with them, in that case, and we’ll go on as we are.",
      },
    ],
  },
  "short.whip.measure.1": {
    months: [2, 5],
    who: "captain",
    mood: "calm",
    text: "I’m told that you’ve broken a jar, Pharaoh. Your vizier swept it up himself, at night, and I sit on the quay and I don’t sleep very well, so I saw him throw it in. I went in after it. I’ve got most of the pieces here. I haven’t shown them to anybody. I only wanted to see your face when I put them on the table.",
    opts: [
      {
        t: "You were honest, and I had you beaten for it.",
        did: "You owned up to {captain}, over a broken jar",
        tags: { truth: 3, justice: 1 },
        text: "Yes. That’s all that I wanted. I thought that I’d want more, once I’d had it. You may keep the pieces. I’d have it mended, if I were you, and I’d leave the cracks showing.",
      },
      {
        t: "How much do you want for them?",
        cost: { gold: 2 },
        did: "You bought {captain}’s silence, and some broken pottery",
        tags: { truth: -3, wealth: 1 },
        text: "Two gold for a broken jar. I’ve never been paid so well for anything that I’d carried, and I’ve carried your grain for thirty years. I’ll take it, because I can’t row any more.",
      },
    ],
  },
  "short.whip.crew.then": {
    months: [1, 3],
    who: "sailor",
    mood: "afraid",
    text: "I used to be on {captain}’s boat, Pharaoh. The others have sent me, because I’m the smallest, and they thought that you’d be least likely to hit me. We’ll row for you again. We’ve talked about it. We only want somebody to promise that there’ll be food at Zawty, and we want it written on the side of the granary there, high up, where nobody can rub it out.",
    opts: [
      {
        t: "It’ll be written, and I’ll see that it’s true.",
        cost: { grain: 1 },
        did: "You promised the crews their food, and had it written on a wall",
        tags: { bread: 2, justice: 2 },
        text: "I can’t read, Pharaoh. Would you tell me what the marks will look like, so that I’ll know it when I see it?",
      },
      {
        t: "You’ll row, because I say so.",
        did: "You ordered the crews to row",
        tags: { mercy: -2, justice: -1 },
        text: "Yes, Pharaoh. I’ll tell them that. I’ll say that you were sitting down when you said it. They’ll want to know that.",
      },
    ],
  },
  "short.replace.measure.0": {
    months: [3, 7],
    who: "vizier",
    text: "You gave {captain} back all that {he:captain}’d paid, my lord, and a new sail, and I must report that it’s cost us something. Every captain who’s ever paid for a missing sack has come to have his own voyage measured again. I’ve been at it for nine days. The difficulty is that they’re right, nearly all of them.",
    opts: [
      {
        t: "Then pay them, nearly all of them.",
        cost: { grain: 3 },
        did: "You paid back every captain who’d been cheated by your jar",
        tags: { justice: 3, truth: 2 },
        text: "I had hoped that you’d say so, my lord, and I’d dreaded it. There’s one old man who only wants it written down that he was honest. He doesn’t want the grain. He’s ninety, and he brought his grandchildren to watch me write it.",
      },
      {
        t: "Only {captain}. We’d be ruined.",
        did: "You turned away the other captains",
        tags: { justice: -2 },
        text: "I’ll tell them that the jar was only wrong for one of them, my lord. I’d be grateful if nobody were to ask me how.",
      },
    ],
  },
  "short.replace.captain.then": {
    months: [2, 5],
    who: "captain",
    mood: "afraid",
    text: "I paid for that {load}, Pharaoh, and you’ll have noticed what I paid for it with. I’ve been waiting for somebody to come and get me, and nobody has, and it’s making me ill. I had two sacks’ worth of debts in a village on the river, and it’s eaten everything that I’ve got for two years. I’d like to be punished now, please, so that I can stop listening for the door.",
    opts: [
      {
        t: "Give me the name of whoever holds that debt.",
        did: "You went after whoever was squeezing {captain}",
        tags: { justice: 2, mercy: 1 },
        text: "It’s a very respectable man, Pharaoh. He’s got half the river in that book of his. I’ll tell you, but I’d like to be standing behind you when he comes in.",
      },
      {
        t: "Bring me the rest of what you took, and we’ll say no more.",
        gain: { grain: 1 },
        did: "You let {captain} give back the rest",
        tags: { mercy: 1, justice: 1 },
        text: "It’s on the boat already, Pharaoh. I’d put it there, in case you said that. I’d put a blanket and some bread there too, in case you said the other thing.",
      },
    ],
  },
  "short.replace.captain.then.0": {
    months: [3, 6],
    who: "vizier",
    mood: "pleased",
    text: "We found the man who’d lent {captain} the money, my lord, and we found his book. There are forty-one names in it. Every one of them had paid back what was owed at least three times over. I read the names out on the quay, one after another, and told each of them that it was finished. {captain} was the ninth. {He:captain} sat down on a rope and didn’t get up until I’d got to the end.",
  },
  "short.replace.sender.then": {
    months: [2, 4],
    who: "vizier",
    text: "It was {sender} who’d filled those sacks light, my lord, as {he:sender} told you, and {captain} who paid for it. {captain} has been to see me. {He:captain} doesn’t want {sender} punished. {He:captain}’d like {his:captain} sail back, and {he:captain} says that if it’s all the same to you, {he:captain}’d like {sender} to be the one who sews it.",
    opts: [
      {
        t: "That’s a good judgement. Let it be done.",
        did: "You let {captain} choose how {sender} would pay",
        tags: { justice: 2, mercy: 1 },
        text: "It’ll take until the flood, my lord. {sender} has never sewn anything but sacks. {captain} has offered to sit beside {him:sender} and point.",
      },
      {
        t: "No. {sender} lied to me in writing, and will be dismissed.",
        did: "You dismissed {sender}",
        tags: { justice: 1, mercy: -2 },
        text: "I’ll see to it, my lord. {captain} will be sorry. {He:captain} had already chosen the thread.",
      },
    ],
  },
  "short.forgive.captain.1": {
    months: [6, 9],
    who: "captain",
    mood: "pleased",
    text: "You put me to carrying stone, Pharaoh, because you thought that nobody would steal it, and nobody has. I want to thank you for it. I’ve slept every night. Last week a man rowed out to me from that village where I used to stop, and he came alongside in the dark, and I pulled back the cloth and showed him what I’d got. I haven’t laughed so much since I was a child.",
  },
  "short.sorry.any.then": {
    months: [4, 8],
    who: "vizier",
    mood: "pleased",
    gain: { gold: 1 },
    text: "A merchant has come from Tyre, my lord, and he wants to sell to us and to nobody else. I asked him why. He said that there’s a story in every harbour about a pharaoh who broke his own jar in front of the captains. He’d never believed it, and he asked me whether it was true, and I took him down and showed him the place on the quay. There’s still a piece of it between the stones.",
  },
  "short.sender.any.then": {
    months: [4, 8],
    who: "sender",
    mood: "calm",
    text: "You put me out of my place for filling the sacks light, Pharaoh, and I’ve no complaint about that. I’ve been walking behind the reapers since then, and I’ve seen what the fields give, and I’ve seen what the new one writes down. It isn’t the same. Whoever has my place now is as frightened as I was. I thought that you’d believe it from me, since I know how it’s done.",
    opts: [
      {
        t: "Then you’ll go and teach them to write the bad numbers.",
        did: "You sent {sender} to teach people to tell you the truth",
        tags: { truth: 3, mercy: 1 },
        text: "All of them, Pharaoh? I’ll have to begin by telling them what happened to me. I don’t mind. I’ve told it to so many people in the fields that it’s got quite good.",
      },
      {
        t: "You’re only bitter. Go home.",
        did: "You wouldn’t listen to {sender}",
        tags: { truth: -2 },
        text: "I may be, Pharaoh. I’ve wondered about it myself. But I’d have another look at the sacks.",
      },
    ],
  },
  "short.quiet.any.then": {
    months: [2, 5],
    who: "vizier",
    mood: "hurt",
    text: "I’ve been asked by the scribes to explain the storms, my lord. There have been nineteen now. One of the young ones went to the trouble of asking the fishermen, and he’s written me a letter about it, and he’s so sure that I’ve been deceived that he’s offered to help me find out who did it. He’s twenty. I don’t know what to tell him.",
    opts: [
      {
        t: "Tell him the truth. It stops today.",
        did: "You put an end to some storms",
        tags: { truth: 3, justice: 2 },
        text: "I’ll tell him this evening, my lord. I think that he’ll be disappointed in me for about a year. I’d sooner have that than what I had last night.",
      },
      {
        t: "Promote him to somewhere a long way from the river.",
        did: "You sent an honest scribe to the desert",
        tags: { truth: -3, justice: -2 },
        text: "There’s a post at the salt lakes, my lord. He’ll think that it’s a reward. He’ll write to thank you, and it’ll be a very good letter, and I’ll have to read it to you.",
      },
    ],
  },

  // ---- A will
  "will.stands.neglected.then": {
    months: [3, 6],
    who: "heir",
    mood: "calm",
    text: "{left} has been going out to our mother’s tomb every tenth day, my lord, with a melon. I found out because of the seeds. There’s a whole patch of them there now, all round the door. I was so angry when I saw it. Then I found that I’d brought a jar of water with me, and I couldn’t think of anything else to do with it.",
    opts: [
      {
        t: "Go on the tenth day, when {left}’s there.",
        did: "You sent {heir} to meet {left} at the tomb",
        tags: { kin: 2 },
        text: "And say what, my lord? No, I know. I’d only have to say that they want thinning out. {He:left}’s never grown anything in {his:left} life.",
      },
      {
        t: "You needn’t forgive anybody. Water the melons.",
        did: "You told {heir} to water the melons",
        tags: { kin: 1, mercy: 1 },
        text: "I can do that. It’s the first thing that anybody’s asked of me about {left} that I could say yes to.",
      },
    ],
  },
  "will.stands.lied.0": {
    months: [1, 3],
    who: "left",
    mood: "hurt",
    text: "{heir} came to my house, my lord, and told me why our mother had left me out of her will. {He:heir} said that you’d told {him:heir} to. So she died thinking that I’d never come. I was there every week. I could hear her. I’ve shut the door on {heir}, and {he:heir}’s been sitting outside it for three days, and it’s begun to get cold at night.",
    opts: [
      {
        t: "Take out a blanket. You needn’t say anything.",
        did: "You sent {left} out with a blanket",
        tags: { mercy: 2, kin: 2 },
        text: "Only a blanket. I could do that without looking. She’d have wanted me to, that’s the worst of it. She never could bear anybody to be cold.",
      },
      {
        t: "You owe {him:heir} nothing.",
        did: "You told {left} that nothing was owed",
        tags: { justice: 1, kin: -2 },
        text: "No. I don’t. I’ll go home and remember that, my lord. I expect that I’ll have to step over {him:heir}.",
      },
    ],
  },
  "will.stands.lied.0.0": {
    months: [6, 9],
    who: "heir",
    mood: "calm",
    text: "{left} brought me out a blanket, my lord, in the winter, and didn’t speak to me. The next night it was soup. It went on like that for some time. We’ve been to the tomb together now. {left} stood there and said to her, “I did come, you know,” and I said, “{He:left} did,” and that was all that we could manage. But we’ve both said it. I thought that you’d want to be told.",
  },
  "will.stands.lied.1": {
    months: [2, 5],
    who: "left",
    mood: "calm",
    text: "{heir} has given me our mother’s {estate}, my lord, and won’t say why. {He:heir} says that it’s too much to look after. It isn’t. {He:heir} can’t look at me while {he:heir}’s saying it, either. I believe that you know something about it. I’m not a child. I’d sooner have the reason than the {estate}.",
    opts: [
      {
        t: "She was told that you never came to see her.",
        did: "You told {left} the truth about {his:left} mother’s will",
        tags: { truth: 3, kin: -1 },
        text: "I see. Thank you. I thought that it might be that. I used to lie awake and try to think of any other reason, and I’m almost relieved, and I’m going to go and sit down somewhere where nobody knows me.",
      },
      {
        t: "Ask {heir}. It’s not mine to tell.",
        did: "You sent {left} back to {heir} for the truth",
        tags: { truth: 1, kin: 1 },
        text: "Then there is something. That’s more than I knew when I came in. I’ll ask tonight, and I won’t leave until I’m told, and I’ll try to be somebody whom it’s possible to tell.",
      },
    ],
  },
  "will.stands.forged.then": {
    months: [1, 3],
    who: "scribe",
    mood: "calm",
    text: "I’ve been to see {heir} about those wills, Pharaoh, all five in the one hand. {He:heir} didn’t deny it. {He:heir} told me that after the first one people had come to the door and offered to pay for the same. They were all families where somebody had been left out for a good reason and nobody had dared to write it down. {He:heir} says that every one of them was what the dead person would have wanted. I asked how {he:heir} knew. {He:heir} said that {he:heir}’d asked the neighbours.",
    opts: [
      {
        t: "Undo all five, and let {heir} be tried.",
        did: "You undid five false wills",
        tags: { justice: 3, kin: 1 },
        text: "I’ll write the orders today, Pharaoh. There’ll be ten people crying in the street by the evening, and I shan’t be able to tell you which of them are the ones we’ve helped.",
      },
      {
        t: "Put {him:heir} to work, writing true ones while people are alive.",
        did: "You set a forger to writing honest wills",
        tags: { mercy: 1, truth: 1 },
        text: "It’s quite a good idea, Pharaoh. {He:heir} does have a gift for it. I’ll sit beside {him:heir} for the first few, and I’ll make sure that the person who’s speaking is breathing.",
      },
    ],
  },
  "will.split.neglected.then": {
    months: [3, 7],
    who: "left",
    mood: "calm",
    text: "You gave me half of my mother’s {estate}, my lord, and I sold it, and {heir} told you so. I know what you’ll have thought. I owed the money for her burial. I’d paid for all of it, the wrappings and the singers, and I hadn’t said so, because I was ashamed that it was the only thing that I’d done. {heir} thinks that the temple gave it. I’d be glad if it could stay like that.",
    opts: [
      {
        t: "No. {heir} ought to know it.",
        did: "You told {heir} who had paid for a burial",
        tags: { truth: 2, kin: 2 },
        text: "Then you’ll have to be the one to say it, my lord. If it came from me, it’d sound as though I wanted to be thanked.",
      },
      {
        t: "I’ll keep it to myself.",
        did: "You kept {left}’s secret",
        tags: { mercy: 1 },
        text: "Thank you. It helps that there’s one person who knows. I think that’s all that I came for.",
      },
    ],
  },
  "will.split.neglected.then.0": {
    months: [2, 5],
    who: "heir",
    mood: "hurt",
    text: "You told me who paid for our mother’s burial, my lord. I’d stood there and admired the singers. I said to {left}, in front of everybody, that at least the temple had cared for her. {He:left} just nodded. I’ve bought back the half of the {estate} that was sold. I’ve not told {him:left}. I’m going to leave the door open, and see how long it takes {him:left} to notice.",
  },
  "will.split.proud.then": {
    months: [2, 5],
    who: "left",
    mood: "calm",
    text: "I’ve taken the half that you gave me, my lord. I didn’t accept it. I only sat down on the stool one evening because my feet were hurting, and {heir} brought out some beer and said nothing, and then it got dark. I seem to be living there. I’d like you to know that I still think that I was right.",
  },
  "will.comfort.any.then": {
    months: [6, 9],
    who: "vizier",
    text: "You’ll remember {left}, my lord, who spent your gold on a painted door for {his:left} mother’s tomb. I went past it yesterday, and there was a queue. People have been bringing letters for their own dead and leaving them there, because they say that it’s the only door in the hill that looks as though somebody might come out of it. The priests would like to know whether they ought to charge.",
    opts: [
      {
        t: "Nobody will pay to write to their mother.",
        did: "You kept a painted door free for everybody",
        tags: { kin: 2, justice: 1, gods: 1 },
        text: "I’ll tell them, my lord. I left one there myself, while I was passing. It was quite short.",
      },
      {
        t: "Let the temple take a loaf from each.",
        did: "You let the temple charge for letters to the dead",
        tags: { gods: 1, wealth: 1, kin: -1 },
        text: "A loaf each, my lord. The priests will be pleased. I suppose that {left} ought to have thought of it, and I’m rather glad that {he:left} didn’t.",
      },
    ],
  },
  "will.turned.any.0": {
    months: [3, 6],
    who: "heir",
    mood: "calm",
    text: "{left} came to the brickyard, my lord, and stood there in clean sandals and told me that there was too much sweeping for one. I’ve gone home. I sleep in the small room. I don’t suppose that either of us will ever say what I did out loud, but {he:left} gave me back our mother’s cup on the first evening. {He:left}’d worked out which one it was.",
  },
  "will.turned.any.1": {
    months: [3, 7],
    who: "vizier",
    mood: "hurt",
    text: "I’ve had news of {heir}, my lord, to whom you gave nothing. {He:heir} fell from a wall at the brickyard, and won’t walk again. {left} asked you once whether {he:left} might bring {him:heir} home, and you told {him:left} that you’d judged it as you did for a reason. {He:left}’s outside now. {He:left} hasn’t come to ask you. {He:left}’s come to tell you that {he:left}’s going.",
    opts: [
      {
        t: "Send my litter with {him:left}, and the doctor.",
        did: "You sent your own litter to bring {heir} home",
        tags: { mercy: 3, kin: 2 },
        text: "{left} looked at it for a while, my lord, and then said that it would do. I think that {he:left} meant to thank you, and found that {he:left} couldn’t yet.",
      },
      {
        t: "Let {him:left} go. I won’t stop it.",
        did: "You let {left} go to {heir}",
        tags: { kin: 1 },
        text: "{He:left}’d already gone, my lord, before I got back to the door. I believe that {he:left} only waited so that you couldn’t say that you hadn’t been told.",
      },
    ],
  },

  // ---- A job for the family
  "favour.yes.useless.0": {
    months: [2, 5],
    who: "post",
    mood: "hurt",
    text: "You sent {relation} home after that fire, and I understood it. {He:relation} sat in my kitchen for a month and wouldn’t eat. Then a neighbour’s baby wouldn’t stop crying, and nobody could do anything with it, and {relation} held it and told it one of those endless stories, and it slept. {He:relation} has nine of them now, every morning, while the mothers are in the fields. I’ve never been so wrong about anybody.",
  },
  "favour.yes.useless.1": {
    months: [3, 6],
    who: "vizier",
    mood: "pleased",
    text: "The ambassador from Byblos has asked about {relation}, my lord, the one whom you put on the landing stage because {he:relation} set fire to {place}. {He:relation} asked him about his journey, and the ambassador told {him:relation}, and it took three hours, and there was something in it about a second fleet. {He:relation} thought that it was a dull story. {He:relation} only mentioned it to me because I’d asked why supper was late.",
    opts: [
      {
        t: "Leave {him:relation} exactly where {he:relation} is.",
        did: "You found the right place for {official}’s {relative}",
        tags: { kin: 1, truth: 1 },
        to: 3,
        text: "I wouldn’t move {him:relation} for anything, my lord. I’ve sent down a second chair, and a jar of the good wine, and I’ve told {him:relation} to be as slow as {he:relation} likes.",
      },
      {
        t: "Make a proper spy of {him:relation}.",
        did: "You tried to make a spy of {official}’s {relative}",
        tags: { truth: -1 },
        text: "I did suggest it, my lord. {He:relation} was very excited, and asked whether there’d be a hat, and I’m afraid that by this evening the whole harbour knew.",
      },
    ],
  },
  "favour.yes.gifted.then": {
    months: [4, 8],
    who: "relation",
    mood: "calm",
    text: "I’ve come about {place}, Pharaoh. I’ve found something else in the accounts, and it isn’t gold. For three years somebody has been signing for deliveries that never came, and I know the hand, because I learned to write by copying it. It’s {official}, who asked you to give me this place. I’ve eaten at that table since I was small. I haven’t told anybody. I thought about burning it.",
    opts: [
      {
        t: "You’ve done right to bring it to me. I’ll deal with it quietly.",
        did: "You dealt quietly with {official}’s false deliveries",
        tags: { justice: 1, mercy: 1 },
        to: -4,
        text: "Quietly. Thank you, Pharaoh. I’ll go to supper there tonight as usual. I think that I’d better, because if I don’t go then they’ll know that it was me.",
      },
      {
        t: "It’ll have to be done in front of everybody.",
        did: "You shamed {official} over false deliveries",
        tags: { justice: 3, truth: 2, kin: -1 },
        to: -12,
        text: "Yes. I thought that you’d have to say that. I’ll read it out myself, if you want somebody to read it. I know what all the marks mean.",
      },
    ],
  },
  "favour.yes.unwilling.then": {
    months: [4, 9],
    who: "vizier",
    mood: "pleased",
    text: "I’ve seen {relation}, my lord, who left {place} and wrote us such a polite letter. {He:relation} has a workshop at Hardai, and four people working for {him:relation}. I ordered eleven baskets. {official}’s mother was there, buying one, and she was telling a stranger that it had been her idea from the beginning.",
  },
  "favour.yes.planted.0": {
    months: [1, 3],
    who: "eyes",
    mood: "pleased",
    text: "It’s been going very well with {relation}, Pharaoh. I had a doctor go into your rooms at midnight and come out shaking his head, and by the morning {official} had ordered a mourning robe. I’ve seen it. It’s very good cloth. I thought that you might like to walk past {official}’s house this afternoon, looking healthy.",
    opts: [
      {
        t: "I’ll go, and I’ll admire the robe.",
        did: "You went to admire a mourning robe",
        tags: { truth: 1, justice: 1 },
        to: -5,
        text: "I wish that you could have heard the silence after you’d gone, Pharaoh. I was under the window. Then somebody asked whether it could be dyed.",
      },
      {
        t: "No. Let’s see who else has bought one.",
        did: "You let {official} go on thinking that you were ill",
        tags: { truth: -1 },
        text: "I had wondered about that as well, Pharaoh. I’ve asked at the cloth market. There were three sold this week. I’ll have the other two names for you by tomorrow night.",
      },
    ],
  },
  "favour.yes.planted.1": {
    months: [2, 5],
    who: "relation",
    mood: "calm",
    text: "You sent me home with all my letters tied up in order, Pharaoh, and I’ve thought about it ever since. You’d read them. You must have. You knew that I’d written down when you were tired, and when you quarrelled with your wife, and you didn’t shout at me. {official} did. I’d like to come back, and not write to anybody. I’m a good scribe. I think that you know that.",
    opts: [
      {
        t: "Come back, then. You can write my letters.",
        did: "You took {official}’s spy into your own service",
        tags: { mercy: 2, truth: 1 },
        text: "Yours? I’ll be very careful with them, Pharaoh. I know better than most people who reads such things.",
      },
      {
        t: "I believe you, but I can’t have you here.",
        did: "You turned away a spy who was sorry",
        tags: { justice: 1 },
        text: "No. I’d have said the same. I’m glad that you said the first part.",
      },
    ],
  },
  "favour.trial.useless.then": {
    months: [3, 7],
    who: "vizier",
    text: "It’s about {relation} and the cushion, my lord. {He:relation} was offered a better place, and all the others at the bottom of {place} came to see me, in a body, and asked me not to give it to {him:relation}. They say that they’d have nobody to listen to. I asked who was going to do {his:relation} work, if {he:relation} never did any. They looked at me as if I hadn’t understood what the work was.",
  },
  "favour.trial.gifted.then": {
    months: [4, 9],
    who: "post",
    mood: "calm",
    text: "You started my {relative} at the bottom, Pharaoh, and I thought that it was an insult, although I didn’t say so. {relation} runs the whole of {place} now. I went there yesterday to ask for a small favour, for a friend, and I was told that my friend could start at the bottom, like everybody else. I’ve been trying to be angry about it since then, and I keep finding that I’m telling people.",
  },
  "favour.trial.unwilling.0": {
    months: [2, 5],
    who: "post",
    mood: "calm",
    text: "You let {relation} go home to make baskets, and I haven’t spoken to {him:relation} since. My mother has. She’s moved in there. She’s eighty, and she’s learned to do the handles. She sent me a message to say that she’s never been asked in her life what she’d like to do, and that it was this. I don’t know who’s going to tell me when I’m eating too fast.",
    opts: [
      {
        t: "Go and see them.",
        did: "You sent {official} to visit {relation}’s workshop",
        tags: { kin: 2 },
        to: 3,
        text: "I’d have to sit on the floor, Pharaoh. They’ve no chairs. She told me that as well. She said that I might find it did me good.",
      },
      {
        t: "Perhaps you’d like to be asked, too.",
        did: "You asked {official} what nobody had",
        tags: { kin: 1, truth: 1 },
        to: 4,
        text: "I? What I’d like to do? I’m sixty-one. I’d have said that it was this. I always say that it was this.",
      },
    ],
  },
  "favour.trial.unwilling.1": {
    months: [8, 9],
    who: "relation",
    mood: "calm",
    text: "You asked me to stay at {place} for a year, Pharaoh, and it isn’t quite a year yet, but I’ve run out of wall for the marks. I’ve done it properly. I even found out that I’m good at it. I’d still like to go. I wanted to be sure that it wasn’t only because I was bad at it, and now I am sure.",
    opts: [
      {
        t: "Then go, and take your wages with you.",
        cost: { gold: 1 },
        did: "You let {official}’s {relative} go, with a year’s wages",
        tags: { mercy: 1, justice: 2 },
        text: "I’ll buy reeds with it, Pharaoh. You’ve no idea how many reeds that is.",
      },
      {
        t: "You’re too good to lose. Stay.",
        did: "You broke your word to {official}’s {relative}",
        tags: { truth: -2, kin: -1 },
        text: "You did say a year. I heard you. I expect that I’ll go on hearing it.",
      },
    ],
  },
  "favour.no.gifted.then": {
    months: [4, 9],
    who: "relation",
    mood: "calm",
    text: "You refused me a place once, Pharaoh, and I went to Byblos, and I’ve done rather well there. I’ve been sent to talk to you about cedar. I ought to tell you before we begin that I know what you paid last year, and what you’ll have to pay this year, and I know how many boats you’ve got, because I once counted them while I was waiting outside your door.",
    opts: [
      {
        t: "I made a mistake. What would it take to bring you home?",
        cost: { gold: 2 },
        gain: { grain: 2 },
        did: "You asked {official}’s {relative} to come home",
        tags: { truth: 2, justice: 1 },
        text: "You’ve only to ask, Pharaoh, and now you have. I’d prepared for four hours of this. I’ll finish the cedar first, since I promised them that I would, and I’m afraid that it’s going to cost you.",
      },
      {
        t: "Then name your price, and let’s be quick about it.",
        cost: { gold: 1 },
        did: "You paid {official}’s {relative} for cedar",
        tags: { wealth: 1 },
        text: "One gold more than last year, Pharaoh. It would have been two, but you had them bring me a chair this time.",
      },
      {
        t: "We’ll do without cedar this year.",
        did: "You sent {official}’s {relative} back to Byblos without a sale",
        tags: { wealth: -1 },
        text: "I told them that you might say so, Pharaoh. I’ll come again next year. I’d like it if you kept the chair.",
      },
    ],
  },
  "favour.no.planted.then": {
    months: [1, 3],
    who: "eyes",
    mood: "afraid",
    text: "I’ve been standing behind the curtain while your barber shaves you, Pharaoh, as we agreed. {relation} brings the hot water, and stays, and listens. Yesterday {he:relation} brought it before it was called for, and asked the barber how sharp the razor was, and whether he ever had to go away and leave somebody else to do it. I’d sooner that we didn’t wait to find out why.",
    opts: [
      {
        t: "Take {him:relation}, and find out who’s asking.",
        did: "You had {official}’s {relative} taken from your barber’s room",
        tags: { justice: 1 },
        to: -6,
        text: "{He:relation} wept, Pharaoh, and said that {he:relation}’d only been told to find out about the razor, and hadn’t liked to ask what for. I believe that. I’m less inclined to believe {official}.",
      },
      {
        t: "I’ll grow a beard for a month.",
        did: "You grew a beard, and watched who minded",
        tags: { truth: -1 },
        text: "A real one, Pharaoh? I’ll tell the barber that it’s for the god. I shall be interested to see whose face falls.",
      },
    ],
  },

  // ---- Quiet visits
  "small.onion.0.then": {
    months: [9, 12],
    who: "caller",
    mood: "pleased",
    text: "It’s the onion man again, Pharaoh. I tied the donkey at the end of the row this year, and it’s the donkey, there’s no question about it now. They’re all enormous. My wife can’t get them through the door. I’ve brought you the smallest one, because it was the only one that I could carry, and I’ve brought the donkey, because I thought that he ought to be congratulated.",
    opts: [
      {
        t: "Then I congratulate him.",
        did: "You congratulated a donkey",
        tags: { bread: 1, kin: 1 },
        text: "He knows, Pharaoh. Look at him. There’ll be no living with him now.",
      },
      {
        t: "Would he come and stand in my fields?",
        gain: { grain: 1 },
        did: "You borrowed a donkey for your fields",
        tags: { bread: 2 },
        text: "He’d be honoured, Pharaoh, but he won’t come without me, and I won’t come without my wife, and she won’t leave the onions. We’ll have to talk it over.",
      },
    ],
  },
  "small.onion.0~1": {
    months: [2, 5],
    who: "caller",
    mood: "calm",
    text: "You asked me to stay and eat my onion with you, Pharaoh, and I went home without it. I’d told my wife that I was only going to show it to you. She’s forgiven me, I think. But now the whole village wants to know what the pharaoh talks about at table, and I had to tell them that we mostly talked about whether it needed salt. They don’t believe me. They think that I’m keeping something back.",
  },
  "small.nothing.0.then": {
    months: [2, 5],
    who: "vizier",
    mood: "pleased",
    text: "I’ve brought you some lettuces, my lord. They’re from my own garden. I grew them, or at least I stood beside my gardener while he did, and held the string. I’ve been going home before dark on the days when nothing has happened. There have been six of those since the first one, and I’ve begun to wonder whether they were always there, and I’d filled them in.",
  },
  "small.namesake.0.0": {
    months: [1, 3],
    who: "caller",
    mood: "calm",
    text: "You told me to bring your namesake to see you, Pharaoh, and here we are, and now there’s nothing but silence. There were eleven questions on the way here. I counted. It’s because you’re smaller than expected, I think, and you’ve got a crumb on your chin. Go on, then. Ask what you wanted to ask.",
    opts: [
      {
        t: "Is it about why the river doesn’t get full?",
        did: "You answered a small child’s questions about the river",
        tags: { kin: 2 },
        text: "There’s a nod. You’d better answer it, Pharaoh, and I’d make it a good one, because whatever you say is going to be repeated to me every day until I die.",
      },
      {
        t: "I’ve got a question first. What’s it like, having my name?",
        did: "You asked a child what it was like to have your name",
        tags: { kin: 2, truth: 1 },
        text: "“Heavy.” That’s what was said, Pharaoh. I don’t know where they get these things. I’d have said that it was only long.",
      },
    ],
  },
  "small.steps.0.0": {
    months: [2, 5],
    who: "vizier",
    text: "The fourth step has been put back to its old height, my lord, and nobody has fallen since. But there was a man here from Men-nefer, a builder, who measured it, and told me that it wasn’t a mistake at all. It was made like that on purpose, he says, so that anybody who came up in the dark and didn’t know the house would trip and make a noise. I’ve been walking over a guard dog for thirty years.",
  },
  "small.steps.0.1": {
    months: [1, 3],
    who: "doctor",
    mood: "hurt",
    text: "I’ve been sitting at the bottom of those stairs for a month, Pharaoh, as I was told to, and I’ve treated nineteen people for falling over a step that isn’t there. The last of them was the vizier. He’d like you to know that he isn’t angry. He asked me to say so, because he’s holding something cold against his mouth.",
    opts: [
      {
        t: "All right. Put the step back.",
        did: "You put the fourth step back, in the end",
        tags: { old: 1, truth: 1 },
        text: "Thank you, Pharaoh. May I tell him? It’ll do him more good than anything that I’ve got in the jar.",
      },
      {
        t: "Paint a line where it used to be.",
        did: "You had a line painted on the stairs",
        tags: { old: -1 },
        text: "A line, Pharaoh. So that they’ll know where there isn’t anything. Yes, I believe that would work. I can’t explain why, but I believe that it would.",
      },
    ],
  },
  "small.widow.0.then": {
    months: [3, 7],
    who: "caller",
    mood: "calm",
    text: "I heard that you sat an ambassador on my husband’s chair, Pharaoh, and that he had to hold on to the table. I laughed until I had to go outside. I hadn’t, since he died. I’ve cleared out the workshop now, and I found the fourth leg. He had finished it. It was behind the door, wrapped in a cloth, with your name on it. I don’t know whether you’ll want it.",
    opts: [
      {
        t: "I do. We’ll put it on together.",
        did: "You finished a widow’s chair with her",
        tags: { kin: 2, mercy: 2 },
        text: "I’ve brought the glue, Pharaoh. I hoped. You’ll have to hold it while it dries, and you mustn’t talk to me until it has.",
      },
      {
        t: "Keep it. The chair’s perfect as it is.",
        did: "You let a widow keep the fourth leg",
        tags: { mercy: 2, kin: 1 },
        text: "I was hoping that you’d say that. I’ve got it beside the bed. I know that it’s foolish. It’s only that it’s the last thing he ever got right.",
      },
    ],
  },
  "small.widow.0~0": {
    months: [1, 3],
    who: "caller",
    mood: "calm",
    text: "You asked me what my husband was like, Pharaoh, and I told you that he was slow. I’ve been worrying since then that I’d given you the wrong idea. He was slow with chairs. He ran the whole way to my father’s house to ask for me, and he couldn’t speak when he got there, and my father thought that there was a fire. I wanted you to have that as well.",
  },
  "small.ladder.0.0": {
    months: [2, 5],
    who: "vizier",
    text: "It’s about the gardener who went out for string, my lord. You gave him his place back. He’s been showing the young ones how your grandmother liked the roses, and nobody else alive knew that. But he goes to the gate every evening at the same time, and stands there with his hand up. I asked him what he was looking for. He said that this was when she used to come and fetch him.",
    opts: [
      {
        t: "Have a bench put there for him.",
        did: "You put a bench at the gate for an old gardener",
        tags: { mercy: 2, kin: 1 },
        text: "One that’s wide enough for two, my lord, if you don’t mind. I think that he’d leave the space.",
      },
      {
        t: "Leave him be. I’ll go and stand with him some evening.",
        did: "You stood at the gate with an old gardener",
        tags: { kin: 2, mercy: 1 },
        text: "I believe that he’d like that, my lord. He may tell you about your grandmother. I’m told that some of it’s quite surprising.",
      },
    ],
  },
  "small.ladder.1~0": {
    months: [1, 1],
    who: "caller",
    mood: "pleased",
    text: "I’ve brought back your ladder, Pharaoh. I know that I said by the evening, and that it’s been a month. I had the other side of the roof to do, and then it rained. But I’ve beaten my last time by forty years, and my son has asked me to stop now, while I’m ahead.",
  },
  "small.song.0.then": {
    months: [2, 5],
    who: "vizier",
    mood: "calm",
    text: "I went down to the river to hear the song about the way I walk, my lord. I stood at the back, and they didn’t see me. It’s quite kind, when you listen to it. The last verse says that if the vizier ever stopped walking like that, they’d know that something was wrong with Egypt. I’ve gone back to walking as I did before. I had a stone in my shoe the whole time, it turned out.",
  },
  "small.song.1.0": {
    months: [2, 5],
    who: "vizier",
    text: "You let people sing about your ears again, my lord, and it’s been a disappointment to everybody. Nobody can remember the seventh verse. They’ve been to the palace to ask whether we wrote it down when we banned it, and I’m ashamed to say that we did. It’s on the list of forbidden things, between a poem and a kind of hat. May I give it to them?",
    opts: [
      {
        t: "Yes, and burn the rest of that list.",
        did: "You burned the list of forbidden songs",
        tags: { mercy: 2, truth: 1, old: -1 },
        text: "The hat as well, my lord? I’ve never seen one. I’d been wondering about it for years.",
      },
      {
        t: "Give them the verse, and keep the list.",
        did: "You gave back the seventh verse",
        tags: { mercy: 1 },
        text: "I’ll copy it out this evening, my lord. It’s the one with the elephant.",
      },
    ],
  },
  "small.song.1.1": {
    months: [1, 3],
    who: "vizier",
    mood: "hurt",
    text: "I’ve had eleven people brought in for humming, my lord, and I’ve had to let them all go, because we couldn’t agree on what they’d hummed. The scribes had to have it done again for the record, and by the end of the morning the whole court was doing it. The judge asked for silence, and I’m sorry to tell you that he asked for it to the tune.",
    opts: [
      {
        t: "I give up. Let them sing.",
        did: "You gave up on banning a song",
        tags: { mercy: 1, truth: 1 },
        text: "I’ll tell them, my lord. They’ll be so relieved. I’ll be able to stop thinking about it myself, and I haven’t slept since the first of them was brought in.",
      },
      {
        t: "Then everybody who hums will pay a fine.",
        gain: { gold: 1 },
        did: "You fined people for humming",
        tags: { mercy: -3, wealth: 1 },
        text: "It’ll bring in a great deal, my lord. I’ll have to ask you for one gold myself, since I did it on the way in here.",
      },
    ],
  },
  "small.twenty-years.1.0": {
    months: [2, 5],
    who: "caller",
    mood: "calm",
    text: "You asked me whether I wanted him to stay, Pharaoh, my husband who’d only just noticed my eye. I’ve been putting him to the test. I moved all the furniture. I wore my sister’s dress. He noticed every bit of it, and he was so frightened of missing something that he’s begun to tell me things that haven’t changed at all. Yesterday he told me that I still had both of my feet.",
    opts: [
      {
        t: "I think that you should keep him.",
        did: "You told a wife to keep her husband",
        tags: { kin: 2 },
        text: "I think so too. I’ve known it since the furniture. But I’d like to go on for one more month, Pharaoh, if it’s all the same to you. Nobody has looked at me so much since I was seventeen.",
      },
      {
        t: "Have you told him that he hums as well?",
        did: "You asked a wife what she’d noticed",
        tags: { kin: 1, truth: 1 },
        text: "Does he? I don’t know. I’ve never listened for it. Oh, that’s very bad, isn’t it? I’d better go home.",
      },
    ],
  },
  "small.twenty-years.1.1": {
    months: [4, 8],
    who: "caller",
    mood: "calm",
    text: "You told me to make my husband wait, Pharaoh, and I’ve made him wait until the flood, and it’s come, and I still haven’t told him. The trouble is that he’s grown so pleasant. He asks me things. He’s learned to cook a fish. I’m afraid that if I tell him that he can stay, then he’ll stop, and if I don’t tell him, then it’s hardly fair on him.",
    opts: [
      {
        t: "Tell him that he can stay for as long as he cooks.",
        did: "You found terms for a marriage",
        tags: { kin: 1, justice: 1 },
        text: "That’s a very good way of putting it, Pharaoh. I’ll have it written down, and I’ll have him sign it, and then I’ll read it to him, since he can’t see it as well as I can.",
      },
      {
        t: "Tell him that you’re afraid of just that.",
        did: "You told a wife to be honest",
        tags: { truth: 2, kin: 1 },
        text: "Say it out loud, to him? We’ve been married for twenty years, Pharaoh. I don’t know whether we’re ready for that.",
      },
    ],
  },
  "small.draftsman.1.then": {
    months: [3, 7],
    who: "caller",
    mood: "calm",
    text: "I’ve been drinking with the others for some time now, Pharaoh, and I’ve found out something about the one who carves behind me. He’s been going blind, and he follows my lines with his thumb. He told me that after the third jar. That’s why he never asked me to sit with them. He was afraid that I’d stop drawing for him if I knew. I’ve begun to press harder with the brush, so that he can feel it.",
    opts: [
      {
        t: "I won’t tell the overseer.",
        did: "You kept a blind carver’s secret",
        tags: { mercy: 2, kin: 1 },
        text: "I didn’t think that you would, Pharaoh, or I shouldn’t have said it. It’s his best work, you know, what he’s doing now. He goes so slowly.",
      },
      {
        t: "He’s to have a boy beside him, to be his eyes.",
        cost: { grain: 1 },
        did: "You gave a blind carver a boy to help him",
        tags: { mercy: 2, bread: 1 },
        text: "He’ll be furious with me, Pharaoh, for a week. And then he’ll begin to teach the boy, and he’ll never stop. Thank you. I’ll tell him that it was the overseer’s idea.",
      },
    ],
  },
  "small.draftsman.0~1": {
    months: [1, 3],
    who: "caller",
    mood: "pleased",
    text: "You said that perhaps they didn’t know that I’d like to be asked, Pharaoh. So last week I walked past them without my things, and I looked up. That’s all that I did. Somebody said, “Are you ill?” and I said no, and he said, “Then sit down.” It’s been nine years. I could have looked up at any time.",
  },
};
