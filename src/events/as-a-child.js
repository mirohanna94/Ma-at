// What people say to the pharaoh's son: at court when he sits in for his father, and on his first visit to a city.
import { leanTowards } from "../rules/childhood.js";
import { MEMPHIS } from "../rules/masons.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

// An answer that also shapes who the boy becomes.
const choice = (t, pulls, mood, text) => ({
  t,
  f: () => {
    leanTowards(...pulls);
    return { mood, text };
  },
});

const AT_COURT = {
  priest: {
    mood: "calm",
    text: "Life, prosperity and health, young prince. I had hoped to see your father, but the god won’t mind, because he has known you since the day you were named. The tables in the temple have been rather bare this year. Would you ask your father whether he could spare us some grain?",
    asks: [
      {
        t: "What happens if the tables stay bare?",
        mood: "calm",
        text: "Then the god goes without, and so do the priests, and there are a great many of us, and people listen to what we say. I’m not telling you this to frighten you. Your father knows it very well, and that’s why he always finds something for us in the end.",
      },
    ],
    opts: [
      choice(
        "I’ll ask him for it.",
        [0, 0, -1],
        "pleased",
        "Then I’ll have it written down that you said so. We remember who fills the tables, prince, and we go on remembering it for a long time.",
      ),
      choice(
        "The villages need it more than you do.",
        [0, 0, 1, -1],
        "hurt",
        "That may be so, and I’m sure that you mean it kindly. But the others will ask me how it went, and I’ll have to tell them that I came away with nothing. I hope that you’ll send for me again before too long.",
      ),
    ],
  },
  general: {
    mood: "calm",
    text: "So you’re the one in the chair today. I’ll tell you what I’d have told your father. My men haven’t had anything to do for a year, and when soldiers have nothing to do they start counting up what they’re owed. I want a hundred more in the barracks, so that I can train them before we need them and not afterwards.",
    asks: [
      {
        t: "Do we need them?",
        mood: "calm",
        text: "Not today. There’s nobody at the border except for goats. But when somebody does come, it will be too late to start showing farm boys how to hold a spear, and your father and I have both seen what that looks like.",
      },
    ],
    opts: [
      choice(
        "Then you can have them.",
        [-1, 0, 0, 0],
        "pleased",
        "I’ll tell them that it was you who said so. They’ll be glad to hear it, because they’ve been wondering what kind of pharaoh you’re going to be, and now I’ll have something to tell them.",
      ),
      choice(
        "They’re needed in the fields.",
        [0, -1, 0, 0],
        "calm",
        "Then the fields will have them. But come down to the barracks one day and tell the men so yourself, because when they hear it from me they think that I didn’t ask.",
      ),
    ],
  },
  governor: {
    mood: "calm",
    text: "Good morning, young lord. The middle lands have sent what they owe you, or nearly all of it. We’re six boatloads short, because one of the big canals broke its bank and we lost the beans on both sides of it. I was going to ask your father whether he’d let it go for this year.",
    asks: [
      {
        t: "Is that really why it’s short?",
        mood: "afraid",
        text: "The canal did break, young lord, and anybody will tell you so. It’s possible that two of the boatloads would have been late in any case. I thought that I’d begin with the canal, because it was the larger part of it, and your father doesn’t usually ask me twice.",
      },
    ],
    opts: [
      choice(
        "Keep it, and mend the canal with it.",
        [0, 0, 0, -1],
        "pleased",
        "I’ll see to it myself, and I’ll tell them in the villages whose idea it was. They were expecting me to come home with a very different answer.",
      ),
      choice(
        "You owe what you owe.",
        [0, 0, 0, 1],
        "hurt",
        "Then you’ll have it, young lord, and I’ll find it somewhere, although I’d rather not say in front of everybody where that will be. I hope that you’ll remember that I did.",
      ),
    ],
  },
  queen: {
    mood: "pleased",
    text: "I haven’t come to ask you for anything. I wanted to see how you looked in the chair, and whether anybody had thought to give you some breakfast. Your father has kept a cushion in it for years, by the way, and we’re all supposed not to have noticed.",
    asks: [
      {
        t: "Why does the family have to be heard at court?",
        mood: "calm",
        text: "Because we live here, and we hear what’s said on the stairs. And because it’s the people in his own house who can get closest to a pharaoh. The third Ramesses beat every army that came against him, and he was killed by somebody who’d had supper with him.",
      },
    ],
    opts: [
      choice(
        "Will you stay and listen with me?",
        [0, 0, 0, 0, -1],
        "pleased",
        "I’ll sit at the back, where they can’t see me, and tonight you can tell me what you thought of each of them, and I’ll tell you what I thought. I’ve done it with your father for twenty years.",
      ),
      choice(
        "I can manage by myself.",
        [0, 0, 0, 0, 1],
        "calm",
        "I know that you can. But come and find me tonight anyway, even if it’s only to tell me that it went well.",
      ),
    ],
  },
  eyes: {
    mood: "calm",
    text: "You didn’t hear me come in, and I’d like you to think about that for a moment, because you won’t hear the others either. My work is to listen in the places where your father can’t. Everybody who comes into this hall will tell you that they love him, and I try to find out which of them mean it.",
    asks: [
      {
        t: "How can I tell when somebody’s lying?",
        mood: "calm",
        text: "Sometimes you’ll see it in the face. More often it’s in what they left out the first time, so always ask a second question. And if you still can’t tell, then send me to follow them for a while, and I’ll come back and tell you roughly where they stand.",
      },
    ],
    opts: [
      choice(
        "Does anybody want to hurt my father?",
        [0, -1, 0, 0],
        "calm",
        "Somebody always does. At the moment it’s only talk, so I let them talk, and I write it down. I’d be more worried if they went quiet, and if that happens I’ll come and wake him, whatever the hour is.",
      ),
      choice(
        "Find out what they say about me.",
        [0, 0, 0, 0, 1],
        "calm",
        "I already know what they say about you. They say that you ask a lot of questions, and one or two of them have begun to be more careful because of it. I’d go on asking.",
      ),
    ],
  },
};

export const CHILDHOOD_COURT = Object.keys(AT_COURT);

export const seenByPrince = (who) => withQuestions({ who, ...AT_COURT[who] });

// The first of the men at court whom he didn't send for.
export const leftWaiting = () => ["priest", "general", "governor"].find((who) => !state.seen[who]);

// Memphis with his father. He sees one part of the city, and each part shows a different thing that a city needs.
export function firstVisit() {
  return {
    who: "noble" + MEMPHIS,
    mood: "pleased",
    text: "Welcome to Men-nefer, Pharaoh, and welcome to the prince as well. We’ve swept the quay twice this morning, and then the wind came round and put it all back. There’s something in the big workshop that I’d like you to see before anybody tells you about it.",
    opts: [
      {
        t: "Look around.",
        f: () => ({
          who: "father",
          mood: "calm",
          text: "Ptahmose runs the city for me, and he’ll tell you that it’s all going well, and perhaps it is. But he isn’t the only one who lives here. The people have their own opinion of us, and so has Ptah, whose temple is at the end of that street. I have to sit with Ptahmose for a while. Where would you like to go?",
          opts: [
            { t: "To the workshop.", sub: "What the people think of you", f: inTheWorkshop },
            { t: "To the temple.", sub: "What the city’s god wants", f: inTheTemple },
            { t: "I’ll sit with you and Ptahmose.", sub: "What the leader wants", f: withTheLeader },
          ],
        }),
      },
    ],
  };
}

function inTheWorkshop() {
  return {
    who: "mason",
    mood: "calm",
    text: "You’ll get the dust all over you if you stand there, sir. I’m not supposed to stop while the light’s good, but it’s nearly time for the bread, and there’s enough for two of us if you don’t mind sitting on the block.",
    opts: [
      choiceThen("Sit down and share it.", [0, -1, 0, -1], 1, {
        who: "mason",
        mood: "pleased",
        text: "My grandfather cut stone for your family, and he was paid late for it, and we still hear about it at home. But the old pharaoh came here once and asked him what he was making, and he talked about that for longer than he talked about the pay. I’m going to tell them that you had some of my bread.",
      }),
      choiceThen("No, thank you. I’ll watch from here.", [0, 0, 0, 0, 1], 0, {
        who: "mason",
        mood: "calm",
        text: "All right, sir. Most people who come only look at the statue. If you stand over by the door you can see the whole of it, and you won’t get any of it in your eyes.",
      }),
    ],
  };
}

function inTheTemple() {
  return {
    who: "holy" + MEMPHIS,
    mood: "calm",
    text: "Ptah thought of the world first and then he said it aloud, and that’s how it was made, so we try not to talk too much in here. Every city on the river has a god of its own, prince, and every one of them notices who comes to the door and who only sails past.",
    opts: [
      choiceThen("Leave something on his table.", [0, 0, -1], 1, {
        who: "holy" + MEMPHIS,
        mood: "pleased",
        text: "That was your own ring, wasn’t it? He’d have been content with bread. But I’ll put it where he can see it, and when you come back here as a grown man I’ll show you that it’s still there.",
      }),
      choiceThen("Does he ever answer anybody?", [0, 0, 1], 0, {
        who: "holy" + MEMPHIS,
        mood: "calm",
        text: "Not in the way that you mean. But I’ve seen what a city looks like when its people think that he’s been forgotten, and I wouldn’t want to live in it, so I sweep the floor and I light the lamp, and I leave the answering to him.",
      }),
    ],
  };
}

function withTheLeader() {
  return {
    who: "noble" + MEMPHIS,
    mood: "calm",
    text: "I was just telling your father about the tax, prince, and I don’t suppose that you find it very interesting. We’ve always paid it in full here. I only mentioned that there are cities where they pay rather less, and nobody has been sent to ask them about it.",
    opts: [
      choiceThen("What would you do with it, if you kept some?", [0, 0, 0, -1], 1, {
        who: "noble" + MEMPHIS,
        mood: "pleased",
        text: "I’d mend the roof of the long workshop, because it comes in on the men when it rains. I’m glad that you asked me that. Most people ask me how much there is, and then they stop.",
      }),
      choiceThen("Then we’ll have to ask the others.", [0, 1, 0, 1], 0, {
        who: "noble" + MEMPHIS,
        mood: "afraid",
        text: "I didn’t mean to say which ones, prince. I’d be grateful if my name didn’t come into it, because I have to sit next to them at the festival.",
      }),
    ],
  };
}

// An answer in Memphis, and then the talk with his father on the quay. `warm` is how gladly the city will remember it.
function choiceThen(t, pulls, warm, reply) {
  return {
    t,
    f: () => {
      leanTowards(...pulls);
      if (warm) {
        state.childhood.knows[CITIES[MEMPHIS].id] = 1;
      }
      return { ...reply, opts: [{ t: "Go back to the quay.", f: onTheQuay }] };
    },
  };
}

function onTheQuay() {
  return {
    who: "father",
    mood: "pleased",
    text: "There you are. That was a month, and when we get home they’ll all have saved up what they wanted to say to me. But a city that never sees you begins to wonder what it’s paying for, and one that has seen you will put up with a good deal. They’ll remember you here when you come back on your own.",
    opts: [{ t: "Go home.", f: () => null }],
  };
}
