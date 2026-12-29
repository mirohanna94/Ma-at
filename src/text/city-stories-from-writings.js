// Stories for a stay in a city that begin from something real and written down, in the same shape as from-writings.js.
// `cities` keeps one to the cities that it fits, by their place in text/cities.js, and `notIn` keeps it out of some.
// What each one rests on is in ideas/events-from-history/sixty-more.md. The people and what they say are made up.

export const CITY_STORIES = {
  // A letter to the vizier, about 2300 BC: quarry men had waited six days for clothes that take one day to give out.
  shirts: {
    truths: ["sold", "speech", "priests"],
    cast: {
      a: ["Officer of the quarry men", { f: 0 }],
      b: ["Keeps the cloth store", { f: 1 }],
      c: ["Cuts stone in the quarry", { f: 0, young: true }],
    },
    who: "scribe",
    text: "There are two hundred men sitting in the street outside the leader’s house, Pharaoh, and they’ve been there for six days. You promised them new clothes, and they were sent for to come and get them. Their officer has written to you about it. I meant to make the letter more polite before I read it out, but I couldn’t do that without leaving something out. So he’s brought it himself.",
    asks: [
      {
        t: "Read it to me as you wrote it, {a}.",
        who: "a",
        mood: { any: "angry", timid: "afraid" },
        text: {
          any: "“To Pharaoh, from the officer of the men at the quarry. It takes one day to give a man a shirt, and my men have been waiting for six. While they sit here the stone sits there, and I’d like to know which of the two you sent for.” I wrote it at night, Pharaoh. I’ve read it again since then, and I’d still send it.",
          timid:
            "I’d rather not read it out, my lord. I wrote it at night, when I was angry, and I never thought that I’d be standing in front of you. It says that it takes one day to give out shirts, and that it’s been six. The rest is only the way that I put it.",
        },
      },
      {
        t: "Where are the clothes, {b}?",
        who: "b",
        mood: { sold: "afraid", other: "calm" },
        text: {
          sold: {
            any: "They’re being counted, Pharaoh. There was damp in the store, and each piece has to be looked at before it goes out. I’ve told the officer so every morning. I can’t give men cloth that’ll fall apart on them.",
            timid:
              "I haven’t got them, my lord. I had them in the spring, and then somebody offered for the whole lot, and I thought that I’d have time to weave more before anybody asked. I’d have liked to say so on the first day. It’s been harder on each day since.",
          },
          speech: {
            any: "On the shelves behind me, Pharaoh, two hundred and four of them, folded. I’m not allowed to give out a single one. There’s to be a speech first, and the leader isn’t happy with the ending yet.",
            guarded:
              "They’re ready, my lord. I’ve been told to wait, and I’ve been told not to say what for. If you walked past the leader’s window this evening, I think that you’d hear it for yourself.",
          },
          priests:
            "They’re at the temple, Pharaoh. The priests came for linen for the feast of {god}, and they said that it was only borrowed. I asked them when I’d have it back, and they asked me if I’d like to be the one who undresses a god.",
        },
      },
      {
        t: "What have you seen while you sat there, {c}?",
        who: "c",
        text: {
          sold: "The first day was like a feast, Pharaoh, because none of us had ever sat down for a whole day. On the fourth a boat went by, and there was a man on it in a new shirt with your mark sewn on the hem. I told the officer. He said that I should only tell you if you asked me.",
          speech:
            "There’s somebody in the upstairs room at night, Pharaoh, walking up and down and talking. It always begins with “my brave sons of the quarry”, and then it stops, and begins again. We know it by heart now. Some of the men have started to say it along with the voice.",
          priests:
            "The women here have been feeding us, Pharaoh. One of them washes for the temple, and she said that she’d never seen so much linen come in, and that it was all cut for somebody with shoulders. She looked at us when she said it. I didn’t understand until now.",
        },
      },
    ],
    decide: [
      {
        t: "They’ll have shirts by tonight. I’ll stand here until they do.",
        who: "a",
        mood: "pleased",
        text: {
          sold: "It’s been a long day, Pharaoh. The shelves were empty, and she had to say so in front of all of them. Then the people in this street began to go into their houses and come out with shirts of their own. One woman has brought her husband’s, and I can still hear him calling to ask where it is.",
          speech:
            "It took until the middle of the afternoon, Pharaoh, and most of that was finding ones for the tall men. The leader did make the speech, from the roof. I don’t think that anybody looked up.",
          priests:
            "They’ve come back from the temple in two carts, Pharaoh, and they smell of incense. The men have been sniffing at each other’s shoulders since noon. I haven’t heard them laugh like that since we left the quarry.",
        },
        deed: [
          "You stood in the street until two hundred quarry men had their shirts",
          { justice: 2, bread: 1 },
        ],
        later: "dressed",
      },
      {
        t: "Take them back to work. The shirts will follow on a boat.",
        who: "a",
        mood: "hurt",
        text: "I’ll tell them, Pharaoh, and they’ll go, because you’ve said it. But they were sent for. They came all this way for a promise and sat beside it for six days, and now I’ll be walking them home with the same promise and the same rags.",
        deed: ["You sent the quarry men home without the clothes you’d promised", { justice: -2, wealth: 1 }],
        later: "boat",
      },
      {
        t: "That letter was rude. Write it again, on your knees.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. “To Pharaoh, from a servant who kisses the ground. It takes one day to give a man a shirt.” I’m sorry. I’ve been trying to think of a politer way to say the rest of it, and I can’t find one that still says it.",
        deed: [
          "You made an officer kneel and take the truth out of his letter",
          { old: 2, justice: -2, truth: -2 },
        ],
        later: "kneel",
      },
    ],
    later: {
      dressed: {
        who: "a",
        mood: "calm",
        text: {
          sold: "I’ve written to you again, Pharaoh, but it’s only about rope. I also wanted to tell you that the men washed the shirts that they’d borrowed and sent them back to that street. The keeper of the store has been weaving since that night. She’s sent us a hundred and twelve so far, and she puts a note in with each one to say that she’s sorry.",
          speech:
            "I’ve written to you again, Pharaoh, but it’s only about rope. The leader came out to see us at the quarry. We thought that we were going to have the rest of the speech, and instead we were asked how the work was done, and we got a leader’s hands dirty. The men have spoken well of {city} ever since.",
          priests:
            "I’ve written to you again, Pharaoh, and it isn’t as rude as the last one. The temple at {city} has asked for the shirts back. They say that there’s another feast coming, and that the linen was promised to the god. The men have been wearing it to cut stone in. I didn’t know what to answer.",
        },
        opts: [
          {
            only: ["priests"],
            t: "The men will keep their shirts, and I’ll send the god new linen.",
            text: "Thank you, Pharaoh. I’ll let the priests know, and I’ll do it politely. I’ve been practising, because I thought that I might have to say no to them by myself.",
            deed: ["You let the quarry men keep the linen that a temple wanted", { justice: 2, gods: 1 }],
          },
        ],
      },
      boat: {
        who: "c",
        mood: { sold: "hurt", other: "calm" },
        text: {
          sold: "The boat hasn’t come, Pharaoh. We used to go down to the landing in the evenings to look for it, and then we stopped, because it made people quarrel. We drew lots for who’d come and ask you, and I lost. This is the shirt that I was wearing when you saw me. I thought that you’d better see it.",
          speech:
            "The boat came, Pharaoh, and the leader was on it with the shirts. So we had the speech after all, standing up, in the sun, and then we had it again because the men at the back hadn’t heard. They’re good shirts, though. I’ve been told to say thank you, and I’d have said it anyway.",
          priests:
            "The boat came, Pharaoh, but it was full of old cloths from the altars. The priests must have kept the shirts. We cut holes in the cloths for our heads, and the officer lined us up and said that he’d never been in charge of so many priests. They’re warm, at least. Mine has a burn on it from a lamp.",
        },
        opts: [
          {
            only: ["sold"],
            t: "You’ll go home with two hundred shirts, and I’ll watch them loaded.",
            text: "I’d like to be on that boat when it comes in, Pharaoh, at the front, where they can see me. They told me that I’d come back with a promise. I said that I’d try for a shirt.",
            deed: ["You kept a promise to the quarry men months late", { justice: 2, bread: 1 }],
          },
        ],
      },
      kneel: {
        who: "scribe",
        mood: "hurt",
        text: "The officer at the quarry writes every month, Pharaoh, and his letters are beautiful now. He kisses the ground seven times, and he says that all is well. I sent a man out there, because the stone that came in didn’t match the letters. Part of the rock face fell two months ago, and four men were under it. It isn’t in any of them. He told my man that he hadn’t known how to put it politely.",
        opts: [
          {
            t: "Tell him to write to me the way he used to.",
            text: "I’ll send it today, Pharaoh, and I’ll put it in plain words, so that he sees we can do it too. I think that he’ll want to hear it from you more than once before he believes it.",
            deed: [
              "You asked an officer to write you the truth again, however rude",
              { truth: 3, justice: 1 },
            ],
          },
        ],
      },
    },
  },

  // A register of days off, about 1250 BC: each man who stayed away, and why, day by day.
  reasons: {
    truths: ["water", "house", "friend"],
    cast: {
      a: ["Leads the work on the wall", { f: 0 }],
      b: ["Keeps the list of who came to work", { f: 1 }],
      c: ["Carries bricks", { f: 0, young: true }],
    },
    who: "a",
    mood: "angry",
    text: "I’ve had enough of it, Pharaoh. This is the list of everybody who’s stayed away from the wall, with the reason beside each name. One was brewing beer, and one was stung by a scorpion. But look at last week. “His eyes”, and “his eyes”, eleven times over. Eleven men can’t all have something wrong with their eyes. I want to take half of their bread until they can see their way to work.",
    asks: [
      {
        t: "Did you write down what they told you, {b}?",
        who: "b",
        text: {
          water: {
            any: "Every word, Pharaoh. When the fourth man said it, I laughed. When the seventh said it, I looked at him, and he was feeling for the step with his foot. After that I asked each of them where he washes, and it’s always the same steps on the canal.",
            timid:
              "I wrote what they said, my lord. I did think that it was a great many eyes. I didn’t like to say so, because nobody’s ever asked me what I think of the list. They only ask me to read it out.",
          },
          house: {
            any: "I did, Pharaoh, and they all said it in the same words, and none of them would look at me. One of them had plaster up to his elbows. There hasn’t been any plastering on that wall since the flood.",
            guarded:
              "I write what I’m told to write, my lord. In some weeks it’s the men who tell me. In others I’ve been told before the men arrive.",
          },
          friend:
            "I did, Pharaoh. It’s never more than two of them on the same day, and they take it in turns, and each of them goes off with a loaf under his arm. I’ve kept lists for a long time. When people are lying to get out of work, they aren’t as tidy as that.",
        },
      },
      {
        t: "What’s wrong with your eyes, {c}?",
        who: "c",
        mood: { house: "afraid", other: "hurt" },
        text: {
          water:
            "It’s like sand, Pharaoh, except that there isn’t any sand. My mother has to wash them for me in the morning before they’ll open. I did go to work on the first day, and I put a brick down on a man’s foot. He had it as well, so he didn’t know who’d done it.",
          house: {
            any: "Nothing’s wrong with them, Pharaoh. We were told to say it. We’ve been putting a roof on a big house by the palm garden, and it isn’t ours, and nobody’s paid us for it. I’ll tell you whose house it is, but I’d like him to leave the room first.",
            timid:
              "They hurt, my lord, both of them. They’re better today. He’s looking at me, and I’d be glad if you could ask me again somewhere else.",
          },
          friend: {
            any: "Nothing, Pharaoh. A friend of ours fell from the wall in the spring, and he can’t move his legs. If that’s known, his name comes off the list and his bread stops. So we do his share between us, and one of us sits with him. It was he who thought of saying that it was our eyes. He said that nobody would ever check.",
            guarded:
              "I can’t tell you, my lord. It isn’t anything bad. I’ve sworn that I wouldn’t say, and there’s somebody who’d go hungry if I did.",
          },
        },
      },
      {
        t: "Where would their half of the bread go, {a}?",
        who: "a",
        text: {
          water:
            "To the men who turn up, Pharaoh. That’s only fair to them. I’ve had sore eyes myself since the new moon, and I can hardly read that list, and you haven’t seen me lying down at home.",
          house:
            "Back into the store, Pharaoh. Where else would it go? I wouldn’t touch it. I’ve had a great many costs lately, as anybody has who’s building, I mean, as anybody has who’s in charge of a building.",
          friend:
            "To the men who turn up, Pharaoh. I’m not a hard man. There’s one of them who’s marked as present on every day since the spring, and I can’t remember when I last saw his face. I was going to look into him next.",
        },
      },
    ],
    decide: [
      {
        t: "Take half their bread, as he asks.",
        who: "c",
        mood: "hurt",
        text: "Yes, Pharaoh. I’ll tell the others. We’ll all be there tomorrow, then, because we’ll have to be. I only hope that nobody will be sorry about it afterwards.",
        deed: [
          "You took half the bread from workmen who’d stayed at home",
          { bread: -2, justice: -2, wealth: 1 },
        ],
        later: "bread",
      },
      {
        t: "Nobody loses any bread. Send a doctor to all eleven.",
        who: "b",
        mood: "pleased",
        text: {
          water:
            "I’ll take him to those steps first, Pharaoh, if I may. I’ve wanted somebody to look at that water for a week, and I didn’t know who I was supposed to tell.",
          house:
            "He’ll find eleven healthy men, Pharaoh, and I think that somebody in this room would rather he didn’t. I’ll go along with him and write down whatever they say when they’re asked by a stranger.",
          friend:
            "I’ll go with him, Pharaoh. I think that he’ll come back having seen twelve men, and not eleven, and I’d like to be there to explain it, so that they don’t have to.",
        },
        deed: ["You sent a doctor to workmen whom others called lazy", { mercy: 2, bread: 1 }],
        later: "doctor",
      },
      {
        t: "Take me up on the wall. I’ll count them myself.",
        who: "a",
        mood: { water: "hurt", house: "afraid", friend: "calm" },
        text: {
          water:
            "I’m glad that you made me come, Pharaoh. That man bowed to a post, because he’d been told that you were here. I’m going to send them home, with all of their bread. I’ve been standing on this wall for a week and shouting at blind men.",
          house:
            "There’s no need to go down that street, Pharaoh. There’s nothing there except, well, yes. It’s mine. I wanted my wife to have a house with a garden. Those are your bricks in it, and I see that you’ve noticed the men. I’ll pay for the bricks.",
          friend:
            "You were one short, Pharaoh, and none of them would tell you who it was. Then you read out his name, and eleven men answered to it. I’ve been in charge of them for nine years, and I didn’t know that they’d do that for anybody. I wish that they’d thought they could tell me.",
        },
        deed: ["You climbed a wall and counted the workmen yourself", { justice: 2, truth: 2 }],
        later: "counted",
      },
    ],
    later: {
      bread: {
        who: "b",
        mood: "hurt",
        text: {
          water:
            "I’ve brought you the new list, Pharaoh. There are forty names on it, and the man who leads the work is one of them. They all came in to work, because of the bread, and in the evening they all washed at the same steps. I’ve stopped writing “his eyes”. I only draw a line, because it’s quicker.",
          house:
            "Nobody has stayed away since you were there, Pharaoh, and the wall isn’t any higher. They come in the morning and answer to their names, and then he takes them off to his own house. He’s having a second floor put on. I’ve written it all down here. I thought that you’d ask me one day.",
          friend:
            "I’ve had to take a name off the list, Pharaoh. He’d hurt his back in the spring, and his friends were doing his work for him and bringing him bread. They couldn’t do that on half of their own. He died at the end of the harvest. I’ve left his line on the page, and I haven’t written a reason.",
        },
        opts: [
          {
            only: ["water"],
            t: "Close those steps, and give all of them their bread.",
            text: "I’ll see to it, Pharaoh. Somebody will have to go from door to door and tell them, because it’s no use putting up a notice. I’ll do that myself. I know where they all live.",
            deed: ["You closed the steps that were blinding your workmen", { mercy: 2, bread: 2 }],
          },
          {
            only: ["house"],
            t: "Then it’s my house. Let the men who built it live there.",
            text: "I’ll go and tell them, Pharaoh. They’ll have to do the stairs again. They told me that they’d built them badly on purpose, because they didn’t think that they’d ever be the ones to use them.",
            deed: [
              "You gave a stolen house to the men who’d been made to build it",
              { justice: 3, wealth: -1 },
            ],
          },
        ],
      },
      doctor: {
        who: "b",
        mood: "calm",
        text: {
          water:
            "Those steps are closed, Pharaoh, and most of them can see again. Two of them can’t, and one is only a boy. He sits beside me now. I read him the names in the morning, once, and he keeps the whole list in his head, and he’s caught me in two mistakes.",
          house:
            "The doctor wrote “nothing the matter” eleven times, Pharaoh, and then he read it out in front of the man who’d been using them. The men have gone back to your wall. The big house by the palm garden has three sides, and there are goats in it.",
          friend:
            "There’s a new column in the list, Pharaoh. The men asked me for it. It says who’s sitting with him today, and nobody loses his bread for that. The doctor couldn’t do anything for his legs. But he found out that the man could plait rope, and now we buy all of ours from him.",
        },
      },
      counted: {
        who: "a",
        mood: "calm",
        text: {
          water:
            "I can see you, Pharaoh, so I’m better than I was. I had it badly after you’d gone. The men took it in turns to lead me to the wall in the morning and home again at night, and not one of them ever reminded me of what I’d said about them. I think that I’d have felt better if they had.",
          house:
            "I’ve paid for all of the bricks, Pharaoh, and it’s taken everything that I had. I’ve come because the men have asked for me back, and I can’t think why. They say that the new man never shouts at all, and it frightens them, because they don’t know what he’s thinking.",
          friend:
            "I went to see him, Pharaoh. I took him some bread, and he had plenty. So I’ve put him in charge of the tools, and he has himself carried down there every morning, and nobody gets a chisel without his name being taken. He refused me one last week, because I hadn’t brought back the last.",
        },
      },
    },
  },

  // Setne and Si-Osire, about AD 50: a rich man’s funeral and a poor man’s, seen from the same window.
  funerals: {
    truths: ["good", "thief", "brothers"],
    cast: {
      a: ["The rich man’s son", { f: 0, young: true }],
      b: ["Came with the poor man", { f: 1, old: 1 }],
      c: ["Rows the dead across the river", { f: 0, old: 1 }],
    },
    who: "scribe",
    text: "We can’t get past, Pharaoh. Two funerals have come down to the ferry at the same time. The rich man has forty women crying for him, and I saw three of them look up to find out if you were watching. The other man’s wrapped in a mat, and there’s only one old woman with him. They’ll expect you to walk behind somebody, now that you’re here, and by tonight all of {city} will know who it was.",
    asks: [
      {
        t: "Who was he, {b}?",
        who: "b",
        mood: { thief: "calm", other: "hurt" },
        text: {
          good: "He mended nets, Pharaoh, and he wasn’t very good at it, because he’d stop to talk to anybody who looked unhappy. He was no relation of mine. I had a bad winter once, and there was firewood at my door every morning. I got up early one day so that I’d see who was bringing it.",
          thief: {
            any: "He was a thief, Pharaoh. I’d better say it, because anybody here could tell you. He stole from me twice. But somebody ought to walk behind a man, and I was the only one who knew what he liked to eat.",
            guarded:
              "He was a man from our street, my lord, and I don’t see what good it would do to say any more today. He’ll be asked about it himself tonight, and they’ll have it all written down over there.",
          },
          brothers: {
            any: "He was the other one’s brother, Pharaoh, the one in the gilded box. They hadn’t spoken for thirty years. I was married to mine for all of that time. Nobody over there will tell you, because I don’t believe that they know.",
            gentle:
              "He’s somebody that the family over there used to know, my lord. I’d rather not say it where the young man can hear. He’s burying his father today, and I think that he’s got enough to carry.",
          },
        },
      },
      {
        t: "What sort of man was your father, {a}?",
        who: "a",
        mood: "hurt",
        text: {
          good: "He was a great man, Pharaoh. He gave the temple a door. He had nine hundred cattle, and he knew the price of every one of them. I’ve been trying since this morning to think of something to say about him that isn’t a number.",
          thief:
            "He was a good one, Pharaoh, and I’m not saying it because he’s dead. In the hungry year he opened his stores, and he wouldn’t have it talked about. Nobody’s paid these women. I know what it looks like. I’ve asked them if they could cry a little more quietly.",
          brothers:
            "He was good to me, Pharaoh, but there was something that he never told me. Whenever we came past this landing he used to look at the houses along the bank. I asked him once who lived there. He said that nobody did, and he didn’t eat anything that night.",
        },
      },
      {
        t: "You’ve rowed all of them, {c}. What do you know?",
        who: "c",
        text: {
          good: "They all weigh about the same, Pharaoh, if you don’t count the boxes. But I know that there are nineteen boats which ought to be out fishing this morning, and they aren’t. They’re behind those reeds. They heard who was in the mat. They don’t like to come any nearer because of the family.",
          thief:
            "I know the one in the mat, Pharaoh. He had my best rope. But he came to me in the week before he died, and asked what it costs to be taken over, and he paid it in little bits of copper. He counted them out twice. I didn’t ask him where he’d got them, and I’ve been wondering if I should have.",
          brothers:
            "I took the two of them across when they were boys, Pharaoh, for a dare. They’d got the same nose, and they’ve got it still. You’d only have to lift a corner of that mat to see it. I haven’t said anything. It isn’t for me to say.",
        },
      },
    ],
    decide: [
      {
        t: "I’ll walk behind the rich man.",
        who: "a",
        mood: "pleased",
        text: "Thank you, Pharaoh. My mother will be telling people about it for as long as she lives. Would you mind walking on this side? The people from the temple are standing over there, and they haven’t seen you yet.",
        deed: [
          "You walked behind a rich man’s coffin, and past a poor man’s",
          { wealth: 2, old: 1, bread: -1 },
        ],
        later: "rich",
      },
      {
        t: "I’ll walk behind the mat.",
        who: "b",
        mood: "pleased",
        text: "Then you’d better come round to this side, Pharaoh, because the pole’s split on the other. He wouldn’t have known where to look. If he’d been told that you were coming, he’d have wanted to wash.",
        deed: ["You walked behind a poor man who had nobody", { mercy: 2, bread: 1, wealth: -1 }],
        later: "poor",
      },
      {
        t: "Put them both in one boat. I’ll walk behind the two of them.",
        who: "c",
        mood: "calm",
        text: {
          good: "She was very low in the water, Pharaoh, and it was very quiet, because the hired women had stopped. They didn’t know which of the two they’d be crying for. Then those nineteen boats came out from the reeds, and they followed us all the way over.",
          thief:
            "They went over side by side, Pharaoh. The young man moved his father’s box with his own hands, to make room for the mat. Somebody told him what kind of man was in it. He said that his father would have moved over for him anyway.",
          brothers:
            "I’ve rowed them over together, Pharaoh, the same as I did before, and I didn’t say a word. But halfway across the old woman put her hand on the gilded box. The young man looked at her, and then he looked at the mat, and he went on looking at it until we touched the bank.",
        },
        deed: ["You sent a rich man and a poor man to their graves in one boat", { mercy: 2, justice: 2 }],
        later: "both",
      },
    ],
    later: {
      rich: {
        who: "b",
        mood: { good: "hurt", other: "calm" },
        text: {
          good: "I don’t suppose that you remember me, Pharaoh. I was at the ferry at {city}, with the man in the mat. The boatmen have saved up for a stone for him, a small one. They’d like to put on it that you were there that day, because you were. I said that I’d come and ask. I told them that we needn’t write which one you walked behind.",
          thief:
            "I was at the ferry at {city}, Pharaoh, with the man in the mat. I wanted you to know that things have been coming back. My good pot was on the step one morning, and the ferryman’s got his rope. It seems that he told a boy where he’d hidden everything, and whose it was, and made him promise. I’ve been trying to stay angry with him, and it’s getting harder.",
          brothers:
            "I was at the ferry at {city}, Pharaoh, with the man in the mat. That was his brother in the other one, the one that you walked behind. I told the son in the end. He came and sat in my husband’s chair, and he asked me what the two of them had quarrelled about. I had to tell him that it was about a goat.",
        },
        opts: [
          {
            only: ["good"],
            t: "Write that I was there, and that I walked behind the wrong man.",
            text: "I’ll tell them, Pharaoh. They may not believe me, so perhaps your scribe could write it down. I don’t think that he’d have minded where you walked. He’d have been worried that you’d got mud on your feet.",
            deed: [
              "You had it carved in stone that you’d walked behind the wrong man",
              { truth: 3, mercy: 1 },
            ],
          },
        ],
      },
      poor: {
        who: "a",
        mood: { thief: "angry", other: "calm" },
        text: {
          good: "I was very angry with you, Pharaoh. You walked away from my father in front of everybody who’d ever owed him money. So I went to find out about the man in the mat, because I wanted to hear something bad about him. I asked in every street of {city}. I never did hear it, and I’ve begun to leave firewood at people’s doors.",
          thief:
            "You walked behind a thief, Pharaoh, and you left my father, who fed half of {city} in the hungry year and asked them not to mention it. So nobody did mention it, not even to you. I’ve thought about whether I should come. I decided that somebody ought to tell you who he was.",
          brothers:
            "I’ve found out who he was, Pharaoh. You walked behind my uncle, and I hadn’t known that I had one. I was angry with you until I knew it. Now I think that if my father could see anything that day, he’d have been watching the mat, and he’d have been glad that somebody was with it.",
        },
        opts: [
          {
            only: ["thief"],
            t: "Sit down, then, and tell me about him.",
            text: "He used to take the sacks round at night, Pharaoh, so that nobody would have to thank him. I carried the lamp for him. I was eight, and he told me that it was a secret, and I’ve kept it until today. I think that he’d forgive me for telling you.",
            deed: ["You listened to a son talk about the father you’d walked past", { kin: 2, mercy: 1 }],
          },
        ],
      },
      both: {
        who: "scribe",
        mood: "calm",
        text: {
          good: "It’s become the custom at {city}, Pharaoh. If two funerals reach the ferry together, then they go over in one boat, and everybody walks behind both. I’m told that some of the better families send a servant down first, to find out who else is coming.",
          thief:
            "The rich man’s son at {city} has paid for a grave for the one in the mat, Pharaoh, beside his father’s. The priests asked if he knew that the man had been a thief. He told them that his father had known it very well, and that he used to leave one of his stores unlocked.",
          brothers:
            "That old woman has moved into the big house at {city}, Pharaoh, because the rich man’s son asked her to. There’s to be one door for the two graves. The stonecutter has written to ask whose name goes first. Each side of the family keeps telling him that it should be the other one’s.",
        },
      },
    },
  },

  // The archive of Hor, 172 BC: keepers of the sacred ibises had been cheating for years, and six were locked up.
  jars: {
    cities: [1, 3],
    truths: ["cheat", "dead", "gate"],
    cast: {
      a: ["Came to give a bird to the god", { f: 1 }],
      b: ["Keeps the god’s birds", { f: 0, old: 1 }],
      c: ["Wraps the birds in linen", { f: 0, young: true }],
    },
    who: "a",
    mood: "hurt",
    text: "I’ve walked for four days to give this to Thoth, Pharaoh, for my son, because he hasn’t said a word since the flood. It cost me a goose. They tell you that there’s one of the god’s own birds inside, an ibis, and I only wanted to see if it had been wrapped nicely. It came open in my hand. There isn’t a bird in it. It’s reeds, with one feather.",
    asks: [
      {
        t: "What’s in the other jars, {b}?",
        who: "b",
        mood: { dead: "hurt", other: "calm" },
        text: {
          cheat: {
            any: "The prayers of thousands of people, Pharaoh. The god doesn’t count feathers. I’ve told her that what she brought him was the walk, and that he’s already had it. I’d be sorry to see any more of them opened. It isn’t decent.",
            timid:
              "I haven’t looked into every one of them, my lord. It’s dark down there. I suppose that a few may have been done in a hurry. I’m an old man, and I leave the wrapping to the others.",
          },
          dead: {
            any: "Reeds, Pharaoh, in every one that we’ve made since the flood. The birds died. I came down one morning, and they were lying all round the lake like washing that’s blown off a line. There were people at the gate already, with their geese. I couldn’t think how to tell them that a god had let his own birds die.",
            guarded:
              "I can’t answer that here, my lord, in front of her. If you were to ask me to show you the lake where the birds live, then I’d have to take you, and I shouldn’t need to say anything.",
          },
          gate: "Birds, Pharaoh, in every one. Will you look at the knot on hers? That isn’t ours. There’s a man outside the gate who sells them cheaper, and he tells people that they come from us. I’ve complained about him to everybody that I can think of, and now I’m complaining to you.",
        },
      },
      {
        t: "Who did you get it from, {a}?",
        who: "a",
        mood: "hurt",
        text: {
          cheat:
            "From a young man at the table by the door, Pharaoh. He asked me what I’d come about, and when I told him about my son, he wouldn’t look at me. He tried to give me back the goose. Then the old one coughed, and he took it again.",
          dead: "From the old one, Pharaoh, that one there. He held on to it for a while before he let me have it, and his hands were shaking. He said, “Ask him for something for us too.” I thought that it was only a thing that they say to everybody.",
          gate: "From a man just outside the gate, Pharaoh. He told me that it was the same as theirs, and that I needn’t stand in the sun. He was very kind to me. He asked what my son was called, and he bent down and told it to the bird.",
        },
      },
      {
        t: "Show me how you wrap one, {c}.",
        who: "c",
        mood: { cheat: "afraid", other: "calm" },
        text: {
          cheat: {
            any: "You take the reeds, Pharaoh, and you bend them here, so that there’s a neck. I’ve done it every day for two years, and I’ve had four real birds in all that time. They sell the birds’ grain in the market, you see, so there are hardly any birds. I’ve written down every jar that was empty. I thought that one day somebody would ask me.",
            timid:
              "With linen, my lord. You begin at the feet. That is, you’d begin at the feet if there were any.",
          },
          dead: "You begin at the feet, Pharaoh, and you fold down the neck as if it had gone to sleep. That’s how I learned it. There’s nothing to fold now. I’ve been putting a feather in each one, from the floor of the bird house, so that there’d be something in it that was theirs. He doesn’t know that I do that.",
          gate: "You begin at the feet, Pharaoh, and you fold down the neck as if it had gone to sleep, and you finish with two knots under the beak. Hers has one knot. You can open any of ours that you like. I’d be sorry to see it done, but I’d sooner that you were sure.",
        },
      },
    ],
    decide: [
      {
        t: "Open every jar. I want to know.",
        who: "b",
        mood: { cheat: "afraid", other: "hurt" },
        text: {
          cheat:
            "There are four thousand of them, Pharaoh, and somebody walked here with each one. When you’ve opened them, you’ll have me, and I dare say that I’ve earned it. But you’ll also have four thousand people who thought that they’d been heard, and I don’t know what you’ll say to them.",
          dead: "Then would you begin at the back, Pharaoh, where the old ones are? Those are all as they should be. I looked after most of those birds myself. I’d like people to see them first, before they see the others.",
          gate: "I’ll hold the lamp for you, Pharaoh. Some of these were put here before my grandfather’s time, and it’s a pity to wake them. But if we don’t do it, people will always wonder, and so will you.",
        },
        deed: ["You opened thousands of jars that people had given to a god", { truth: 3, gods: -1 }],
        later: "opened",
      },
      {
        t: "Give her back the goose, and pray with her for her son.",
        who: "a",
        mood: "calm",
        text: "I don’t need the goose, Pharaoh. I carried it for four days, and I was quite glad to put it down. But nobody here had asked me how my son was, and I’d have liked somebody to. So if they’ll come and stand with me, I’d be glad of that.",
        deed: ["You had the priests pray with a woman whom they’d let down", { mercy: 3, gods: 1 }],
        later: "goose",
      },
      {
        t: "Tie it up again. People need somewhere to bring a prayer.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. I’ll do it so that it doesn’t show. There’s a woman behind me in the line who’s come even further than I have, and she’s been asking me how heavy they are.",
        deed: ["You told a woman to keep quiet about an empty jar", { truth: -3, old: 1, gods: 1 }],
        later: "quiet",
      },
    ],
    later: {
      opened: {
        who: "c",
        mood: { gate: "hurt", other: "calm" },
        text: {
          cheat:
            "We opened all of them, Pharaoh, and about one in seven had a bird in it. I read my list out at the gate, and people came to ask about theirs. One man told me that he’d known from the weight, and that he’d prayed twice as hard to make up for it. There are six of the keepers locked up. They’ve asked me to look after the birds, and I’ve bought back the grain.",
          dead: "We opened all of them, Pharaoh, and every one from before the flood was as it should be. So people weren’t angry for long. They were sorry about the birds. They’ve been bringing us eggs from the marshes, wrapped up in their clothes, and we’ve got nineteen chicks. The old keeper sits up with them at night.",
          gate: "There was a bird in every jar, Pharaoh, just as he told you. And now they’re all lying on the floor of the gallery with their linen undone, and some of them are five hundred years old. He’s wrapping them up again, one after another, by himself. He won’t be helped. He says that he was the one who held the lamp.",
        },
        opts: [
          {
            only: ["gate"],
            t: "Send him linen from the palace, and as many hands as he’ll take.",
            text: "He’ll be glad of the linen, Pharaoh, and I’ll talk to him about the hands. It might help if they came and asked him to teach them. He’s never been able to say no to that.",
            deed: ["You helped an old man wrap the god’s birds again", { gods: 3, mercy: 1 }],
          },
        ],
      },
      goose: {
        who: "a",
        mood: { cheat: "pleased", other: "calm" },
        text: {
          cheat:
            "He’s spoken, Pharaoh. The young man there made me take the goose back in the end, and it got into the house and walked over my son’s bed, and he said “goose”. He hasn’t stopped talking since. I went back to give thanks, and I was told what those keepers had been doing for years. I’ve decided that I’m not going to think about it yet.",
          dead: "He still doesn’t speak, Pharaoh. But the old keeper came to see us. He walked for four days on those feet to ask how my son was. They sat beside the river for a whole afternoon, and neither of them said a word, and when it got dark my son took hold of his hand and showed him the way back to the house.",
          gate: "I got another one before I went home, Pharaoh, from the right table this time, with two knots. My son holds on to it at night, and he sleeps now. He’s said three words since the new moon. I’ve never opened it, and I’m not going to.",
        },
      },
      quiet: {
        who: "scribe",
        mood: { dead: "hurt", other: "calm" },
        text: {
          cheat:
            "They’re digging a new gallery for the birds at {city}, Pharaoh, because the old one’s full. More people come every month. I had a complaint from the fishermen that all the reeds have been cut along the canal, and I couldn’t think who’d want so many. So I sent somebody to count the birds on the god’s lake. There are nine.",
          dead: "The old keeper of the birds has died at {city}, Pharaoh. He left a letter, and he wanted it to be read out at the gate. It tells people that there are only reeds in the jars, and why, and it asks them to forgive him. The priests have sent it to you instead. They’d like to know if it has to be read.",
          gate: "That man outside the gate at {city} has a shop now, Pharaoh, with a painted front. Your name’s on it. He tells people that you looked into one of his birds yourself and that you’d had nothing to say against it. I’m afraid that it’s true.",
        },
        opts: [
          {
            only: ["cheat"],
            t: "Lock up the men who did this, and feed the birds.",
            text: "I’ll see to it, Pharaoh. There are six of them, I believe. And there’s a boy who does the wrapping, who wrote down every jar that was empty. I think that he’s been waiting for somebody to ask him for it.",
            deed: ["You locked up the keepers who’d sold empty jars", { truth: 2, gods: 1 }],
          },
          {
            only: ["dead"],
            t: "Read it at the gate, every word of it.",
            text: "I’ll go and read it myself, Pharaoh. It’s a good letter. He says at the end that he could bear it when the birds died, and that what he couldn’t bear was people thanking him.",
            deed: ["You let an old man tell the truth after his death", { truth: 3, mercy: 1 }],
          },
          {
            only: ["gate"],
            t: "Take down my name, and the shop with it.",
            text: "With pleasure, Pharaoh. I’ll have somebody stand there for a while afterwards and send people to the right table. Some of them will have been walking for days, and they ought to be told kindly.",
            deed: ["You closed a shop that sold false birds in your name", { truth: 2, justice: 1 }],
          },
        ],
      },
    },
  },

  // The rules of a village club, 109 to 106 BC: fines for insults, help with burials, and nobody eats with a man put out.
  club: {
    truths: ["widow", "chest", "burial"],
    cast: {
      a: ["Was put out of his club", { f: 0 }],
      b: ["Leads the club", { f: 0, old: 1 }],
      c: ["Pours the beer at the club", { f: 1, young: true }],
    },
    who: "a",
    mood: "hurt",
    text: "It’s a small thing to bring to you, Pharaoh. There’s a club here that I belonged to. We drink together on the god’s days, and we bury each other, and we’ve got rules for all of it. They put me out, and the rule is that nobody may eat with a man who’s been put out, or talk to him. It was only over a joke. I’d like you to make them take me back.",
    asks: [
      {
        t: "Tell me the joke, {a}.",
        who: "a",
        mood: { any: "hurt", guarded: "calm" },
        text: {
          widow: {
            any: "It was at a burial, Pharaoh. I said that he’d never been so quiet at a meeting. People do laugh at burials, and some of them laughed at that. His wife was standing behind me. Whenever I’ve told anybody about it, I’ve left out that she was there, and I don’t know why I haven’t done it now.",
            guarded:
              "It was something about a man who talked too much, my lord. I don’t remember just how it went. I expect that you’d have to have known him.",
          },
          chest: {
            any: "I asked {b} if his new boat was built out of our beer money, Pharaoh. Everybody laughed except for him. On the next day there was a rule that none of us had ever heard of, and it turned out that I’d broken it.",
            timid:
              "It was about a boat, my lord, and I’d rather not say whose. I’ve thought since then that it wasn’t as funny as I meant it to be. It may only have been true.",
          },
          burial: {
            any: "There wasn’t a joke, Pharaoh. I say that there was, because it sounds better. One of us had died, and it was my turn to help carry him, and I’d been drinking, and I didn’t come. They stood beside him in the sun until the afternoon, waiting for me.",
            guarded:
              "It wasn’t a very good one, my lord. You know how people are in a small place. If they’ve told you that it was about something else, then I suppose that you’ll believe them.",
          },
        },
      },
      {
        t: "Which rule did he break, {b}?",
        who: "b",
        text: {
          widow:
            "There’s a fine for insulting somebody, Pharaoh, and it’s double at a burial. He paid it that same evening. But he’s never told her that he’s sorry. We haven’t got a rule that says he has to. When we wrote them, we didn’t think that we’d need one.",
          chest: {
            any: "The one which says that nobody may speak against the man who leads, Pharaoh. It’s quite a new rule. I wrote it out myself. You can’t have a club where people shout things about the money.",
            timid:
              "There are a great many of them, my lord. I had it here. It must be in the chest with the accounts, and I don’t think that you’d want to be troubled with the accounts.",
          },
          burial:
            "The first one, Pharaoh, that we carry each other. All the others are about beer. We’ve let him say that it was over a joke, because he has children here, and we didn’t want them to hear what it was from somebody in the street. I’d have gone on saying so, if you hadn’t asked me.",
        },
      },
      {
        t: "You see all of them, {c}. What do you think?",
        who: "c",
        text: {
          widow:
            "He went to her house one night, Pharaoh, after they’d put him out. I was inside with her. He was holding a fish, and he lifted up his hand to knock, and then he went home again. She said that he’d have to do better than that. But she’s looked out through the shutter every evening since.",
          chest:
            "I’m the one who pours, Pharaoh, and people forget that I’m there. We paid for forty jars at the last feast, and I poured twenty-six. I can’t read what’s in the accounts, but I know how many jars I’ve lifted.",
          burial:
            "I saw him on the road that night, Pharaoh, after it was over. He was in his good clothes, and he was going to the burial ground, hours too late. He stayed beside the grave until it was light. I’ve never told the others. I thought that he’d want to tell them himself.",
        },
      },
    ],
    decide: [
      {
        t: "Take him back. That’s an order.",
        who: "b",
        mood: "hurt",
        text: "Then there’ll be a place for him on the bench, Pharaoh, and somebody will fill his cup. You can order us to do that. I don’t think that you can order us to be glad about it, and he’ll know the difference.",
        deed: ["You ordered a club to take back a man it had put out", { mercy: 1, justice: -1, old: -1 }],
        later: "ordered",
      },
      {
        t: "They’re your rules too. You agreed to them.",
        who: "a",
        mood: "hurt",
        text: "I did, Pharaoh. We all put our marks at the bottom, and then we had a very good evening. I never thought about who it might be. I’ll go home by the back lane, if you’ll excuse me, because there are fewer people to walk past.",
        deed: ["You let a club shut a man out by its own rules", { old: 2, mercy: -1 }],
        later: "rules",
      },
      {
        t: "Say it here, all of it, in front of everybody.",
        who: "a",
        mood: { chest: "angry", other: "hurt" },
        text: {
          widow:
            "I said that he’d never been so quiet, Pharaoh, and his wife heard me. I’m sorry for it. I’ve been sorry since before I’d finished saying it. Is she here? I’d rather not turn round until somebody’s told me.",
          chest:
            "I said that {b} had bought a boat with our beer money. There, I’ve said it twice. Nobody’s laughing this time, Pharaoh. They’re all looking at him, and I think that they knew it when I said it before.",
          burial:
            "I was drunk, and he lay in the sun because of me. He taught me to swim when we were boys. I’ve been telling everybody that it was a joke, Pharaoh, and I think that may have been the worse of the two things.",
        },
        deed: ["You had a man say what he’d done in front of all his neighbours", { truth: 3, justice: 1 }],
        later: "aloud",
      },
    ],
    later: {
      ordered: {
        who: "a",
        mood: { burial: "calm", other: "hurt" },
        text: {
          widow:
            "I’ve got my place on the bench again, Pharaoh, the one that you ordered for me. They pass me the bread. If I say something, they wait until I’ve finished, and then they go on with what they were talking about. She comes to the meetings too. She’s never said a word about it, and neither have I.",
          chest:
            "I’ve got my place on the bench again, Pharaoh, and I’ve kept my mouth shut, and I’ve been counting. He’s bought a second boat. I used to think that I was the only one who’d noticed. They all had. They’d only been hoping that nobody would say it out loud.",
          burial:
            "They gave me the place next to his, Pharaoh, and nobody ever sits in his. They didn’t say anything about it. Then another of us died, and I was at the door with the poles before it was light. I’d been there for an hour when one of them came and picked up the other end.",
        },
        opts: [
          {
            only: ["widow"],
            t: "Then you should be the one who says it.",
            text: "I know that I should, Pharaoh. I’ve had it ready for so long that I’ve forgotten what I’d be doing if I hadn’t. There’s a meeting at the new moon. I’ll do it before the beer.",
            deed: ["You told a man to say that he was sorry", { truth: 1, kin: 1 }],
          },
          {
            only: ["chest"],
            t: "My scribe will come to your next feast, and count the jars.",
            text: "Then I’ll keep a place for him beside me, Pharaoh. There’s usually some room there. I’ll tell the girl who pours, as well, because she’s been wanting to show somebody how many she lifts.",
            deed: [
              "You had a club’s beer counted, and caught the man who’d robbed it",
              { justice: 2, truth: 1 },
            ],
          },
        ],
      },
      rules: {
        who: "c",
        mood: { widow: "pleased", other: "hurt" },
        text: {
          widow:
            "I thought that you’d like to know how it ended, Pharaoh. He’d been leaving fish on her step at night and running away, at his age. She asked me to let him know that she was tired of fish. So he knocked, and he said it, and it took him a long time. She told him that her husband would have laughed. She’s bringing him to the next meeting herself.",
          chest:
            "There isn’t a club at {city} any more, Pharaoh. One of the old women died, and when they opened the chest there was nothing in it to bury her with, and the man who led us had gone off in his boat. The one they’d put out paid for her linen. He never mentioned the joke, and neither did anybody else.",
          burial:
            "He’s left {city}, Pharaoh. He took his children south, where nobody knows them. He asked me to keep that grave swept for him, and he gave me his good clothes to sell, to pay for it. I haven’t sold them. I keep thinking that he might come back and want them.",
        },
        opts: [
          {
            only: ["burial"],
            t: "Tell the club where he was that night, and then send for him.",
            text: "I should have told them at the time, Pharaoh. I thought that it was his to tell. I’ll do it tonight, and I think that one of them will want to go and fetch him. It may be more than one.",
            deed: ["You sent for a man whose neighbours had shut him out", { mercy: 2, kin: 1 }],
          },
        ],
      },
      aloud: {
        who: { chest: "c", other: "b" },
        mood: "pleased",
        text: {
          widow:
            "We’ve made a new rule, Pharaoh, and I’ve brought it to show you. A man who’s been put out may come back if he’ll stand up and say what he did. We’ve had three since then. One of them hadn’t been put out at all, and he only wanted to say something. We’d also like to ask you to join. There’s a fine for being late.",
          chest:
            "They’ve given me the chest to look after, Pharaoh, because I was the one who’d counted. I’ve learned to write numbers for it. We sold his boat, and we had enough for two burials and a roof. He still comes. He sits at the end of the bench and pays for his own beer, and everybody watches him do it.",
          burial:
            "He carries all of them now, Pharaoh. We used to take turns, and he’s stopped letting us. I told him once that he’d done enough, and he said that he’d let me know. We’d like to ask you to join us, if you’re ever at {city} on the right night. There’s a fine for being late.",
        },
      },
    },
  },

  // Papyrus Anastasi IV, about 1200 BC: a scribe’s heart has slipped away to Memphis, and he sits waiting for news of it.
  heart: {
    notIn: [1],
    truths: ["waiting", "married", "sums"],
    cast: {
      a: ["Runs the city’s grain stores", { f: 0, young: true }],
      b: ["Works at the desk beside him", { f: 1 }],
      c: ["Carries letters on the river", { f: 0, old: 1 }],
    },
    who: "scribe",
    text: "I’m told that he was the best they’ve ever had at {city}, Pharaoh. He has a thousand sacks to give out before the new moon, and he hasn’t given out one of them. He sits at his desk and looks at the river. I asked him what the matter was, and he told me that his heart had gone off to Memphis without him, and that he was waiting here for news of it. I’ve written it down just as he said it.",
    asks: [
      {
        t: "What is there for you in Memphis, {a}?",
        who: "a",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          waiting: {
            any: "A woman who sells onions by the south gate, Pharaoh. I was going to speak to her. Then the order came that I was to go to {city}, and there was a boat that same evening. I can add up a year’s grain in my head, but I can’t get to the end of a line now without thinking that I ought to have run back.",
            timid:
              "Nothing, my lord. That is, there’s a person. I never said anything to her, and I don’t suppose that she’s noticed I’ve gone. I’d be grateful if it wasn’t written down.",
          },
          married:
            "The woman I’m going to marry, Pharaoh. She used to write to me by every boat. The last three letters were all about the weather, and she’s never taken any interest in the weather. I’ve read them so often that the ink’s coming off on my thumb.",
          sums: {
            any: "All of it, Pharaoh. The noise, and the geese on the temple lake, and my mother’s bread. I can’t sleep for thinking about it. I’m no use to you like this. Perhaps somebody else ought to finish the accounts, and I could leave tonight.",
            timid:
              "I only said that because people are kind to you if you’re homesick, my lord. It’s the grain. I’ve counted it nine times, and it doesn’t come out right, and I’m nearly sure that it was me who did it.",
          },
        },
      },
      {
        t: "You sit beside him, {b}. What have you seen?",
        who: "b",
        text: {
          waiting:
            "He writes letters to somebody, Pharaoh, and he doesn’t send them. He puts them away with the grain accounts. I found one while I was looking for the price of onions. I read it, I’m afraid, all the way to the end. If anybody had written that to me, I’d want to have been told.",
          married:
            "There was a fourth letter, Pharaoh, and I’ve got it here. It’s from her brother. It came when he was out, and I know that I shouldn’t have opened it. She was married at the end of the flood. I’ve been carrying it about for twenty days. He gets up and goes to the window whenever there’s a boat, and I can’t do it.",
          sums: {
            any: "I’ve seen him counting, Pharaoh, when he thinks that we’ve all gone home. There are three hundred sacks on the page which aren’t on the floor. He hasn’t taken them. He wrote the same number down twice, in the spring, on a day when he had a fever, and now he’s too ashamed to say so.",
            gentle:
              "I’d like him to be the one who tells you, my lord. It isn’t what he’s told you, and it isn’t a wicked thing either. If you asked him to show you the page for the spring, I think that he’d be almost glad.",
          },
        },
      },
      {
        t: "Do you carry any letters for him, {c}?",
        who: "c",
        text: {
          waiting:
            "None that he sends, Pharaoh. But there’s a woman at the south gate in Memphis who always asks me if I’ve been to {city}. I tell her that I have. Then she gives me an onion and stands there, as if there ought to be something more, and I never know what it is.",
          married:
            "I brought him one not long ago, Pharaoh, and I gave it to the lady there. I was at the wedding myself. He came down to the landing afterwards and asked me how she was looking. I said that she was looking very well, because she was, and I went to see to my ropes.",
          sums: "Only from his mother, Pharaoh. She tells me what’s in them, because she likes to talk. She wants to know why he never writes. She says that he couldn’t wait to get away from Memphis, and that he never could stand those geese.",
        },
      },
    ],
    decide: [
      {
        t: "Go and fetch your heart. You have a month.",
        who: "a",
        mood: { waiting: "pleased", other: "calm" },
        text: {
          waiting:
            "I’ll give out the grain before I go, Pharaoh. I’ll do it tonight, all of it. It’s quite simple, now that I look at it. I don’t know what I found so hard. Do you think that she’ll be there in the morning, or is it better to go in the afternoon?",
          married:
            "Thank you, Pharaoh. I’ll take her something for the rain, since she writes about it so much. I’ll be back before you’ve noticed. My friend here will do the sacks, and she’ll be glad to have the room to herself. She’s gone very quiet.",
          sums: "Yes, Pharaoh. That’s very kind of you. I hadn’t really thought that you’d say yes. I’ll leave the accounts here on the desk, then, and somebody can look at them after I’ve gone.",
        },
        deed: ["You let a homesick man leave his work and go home", { mercy: 2, kin: 2, bread: -1 }],
        later: "went",
      },
      {
        t: "People need that grain. Give it out, and stay here.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. You’re right, and I’d have said the same to anybody else. I’ll begin now. I expect that my hands will remember how it’s done, even if the rest of me isn’t here.",
        deed: ["You kept a homesick man at his desk until the grain was given out", { bread: 2, mercy: -1 }],
        later: "stayed",
      },
      {
        t: "Move over. We’ll do the sacks together.",
        who: "a",
        mood: { sums: "afraid", other: "calm" },
        text: {
          waiting:
            "That’s four hundred already, Pharaoh, and it isn’t even dark. I’m sorry that I talked so much. I don’t think I’ve ever told anybody how she stacks them. You start with the big ones, she says, and then you leave the small ones to find their own places.",
          married:
            "I did six whole lines without thinking about her, Pharaoh, and then I noticed it, and I had to stop. She counts under her breath as well, the way that you do. It’s been good to hear somebody do it.",
          sums: "You’ve stopped at that line, Pharaoh. Yes, that’s the one. I wrote it down twice. I’ve been sitting here for a month, trying to think how a person would say it to somebody, and you’ve found it by running your finger down the page.",
        },
        deed: ["You sat down at a homesick man’s desk and counted sacks with him", { mercy: 2, bread: 1 }],
        later: "together",
      },
    ],
    later: {
      went: {
        who: { sums: "b", other: "a" },
        mood: { waiting: "pleased", other: "hurt" },
        text: {
          waiting:
            "She’d been asking about me, Pharaoh. She’d been giving that old boatman onions for months so that he’d tell her something, and he never understood what she wanted. She’s come back to {city} with me. I’ve got all the accounts here, and they’re right, and I did them on the boat with her reading me the numbers.",
          married:
            "I stood outside her door, Pharaoh, and I heard a man laughing, and she was laughing too. So I went and looked at the geese for a while, and then I took the next boat back. The grain’s been given out. I found that my heart wasn’t in Memphis after all, and I don’t know where it is. I’d be glad of some more work, if you have any.",
          sums: "He hasn’t come back, Pharaoh. He’s written to me from his mother’s house. He says that there’s a number on the page for the spring which he wrote down twice, and that he couldn’t tell you to your face when you were being so kind to him. I’ve put it right. I’d like to keep his desk for him, if you’ll let me.",
        },
        opts: [
          {
            only: ["married"],
            t: "The next city’s stores are in a terrible state. Take those as well.",
            text: "Both of them, Pharaoh? Yes. Thank you. I’ll need somebody to help me with it. I think that I’ll ask the woman who sits beside me. She knew about it before I did, and she was kinder to me than I’d noticed.",
            deed: ["You gave a man with a broken heart twice as much work", { bread: 1, mercy: 1 }],
          },
          {
            only: ["sums"],
            t: "Keep his desk, and tell him that I only want the right number.",
            text: "I’ll write to him tonight, Pharaoh. I think that he’ll come. He told me once that he’d dreamed you had him counting the sand, and that he kept losing his place, and that you said it didn’t matter.",
            deed: ["You forgave a man for a wrong number", { mercy: 2, truth: 1 }],
          },
        ],
      },
      stayed: {
        who: "b",
        mood: "hurt",
        text: {
          waiting:
            "The grain’s all been given out, Pharaoh, and he hasn’t made a mistake since. He doesn’t look at the river any more either. A woman came on the boat with a basket and asked for him. He looked up and asked her how many she was delivering. She went back on the same boat, and I ran down to the landing, but I wasn’t fast enough.",
          married:
            "I gave him the letter, Pharaoh. He read it, and put it away with the others, and gave out four hundred sacks before it got dark. Then he asked me how long I’d had it. We only talk about grain now. I ought to have given it to him on the first day, and I tell myself that I was being kind.",
          sums: "He gave out the grain, Pharaoh, and there were still people in the line when it was gone. He climbed up on the last sack and told all of them whose mistake it was. I thought that they’d kill him. An old woman told him to come down before he hurt himself. They’ve been sharing it out by halves since then, and he’s had the smallest half.",
        },
        opts: [
          {
            only: ["waiting"],
            t: "There’s another boat tonight. See that he’s on it.",
            text: "I’ll put him on it myself, Pharaoh, and I’ll give him the letters to take along. I’ve still got the one that I found. I think that he should begin with that one.",
            deed: ["You sent a man after the woman he’d let go", { kin: 2, mercy: 1 }],
          },
        ],
      },
      together: {
        who: "a",
        mood: { waiting: "pleased", other: "calm" },
        text: {
          waiting:
            "I sent her one of the letters, Pharaoh, the short one. I’d forgotten that she can’t read. So the boatman read it to her, in the middle of the market at Memphis, and I’m told that people put down their baskets. She’s sent me an onion. He says that it means yes.",
          married:
            "She was married all the time, Pharaoh. The woman at the next desk told me in the end, and she cried more about it than I did. She’d been carrying that letter about for weeks so that I wouldn’t have to. I’ve thought about that rather a lot since. We do the sacks together now.",
          sums: "I’ve brought you the accounts, Pharaoh, and they’re right this time. We’ve made a rule at {city} that two people look at every page, and that neither of them may be angry. We’ve found seven mistakes that way, and only four of them were mine.",
        },
      },
    },
  },

  // Neferhotep’s stones at Abydos, about 1740 BC: anybody found inside them was to be branded.
  stones: {
    cities: [6],
    truths: ["asked", "paid", "moved"],
    cast: {
      a: ["Buried his grandmother at night", { f: 0, young: true }],
      b: ["Watches the god’s boundary stones", { f: 0 }],
      c: ["Digs graves for the poor", { f: 0, old: 1 }],
    },
    who: "b",
    text: "There are stones around the god’s ground here, Pharaoh, and the law’s cut into each of them. Nobody may be buried inside. This morning I found fresh earth, thirty steps in. His grandmother’s under it, and he doesn’t deny it. He’s to be marked for that with a hot iron. I’ve never had to do it to anybody, and I’d like you to tell me if I must.",
    asks: [
      {
        t: "Why did you bury her there, {a}?",
        who: "a",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          asked: {
            any: "She asked me to, Pharaoh. She’d carried water up this road for the god’s feast for fifty years, and in all that time she’d never been past the stones. She thought that he wouldn’t mind if she was a little nearer. I couldn’t see whom it would hurt, so I took a lamp and a spade.",
            timid:
              "I know that it’s forbidden, my lord. I can’t read the stones, but everybody knows what they say. She asked me, and she was dying, and I said that I would. Then she’d died, and I’d said it.",
          },
          paid: {
            any: "Because I’d paid for it, Pharaoh. I sold our donkey. I was told that the law’s only for people who don’t pay, and that I should come after dark so that the others wouldn’t be jealous. I can tell you who it was that told me. He’s standing nearer to you than I am.",
            timid:
              "I’d rather not say how it was arranged, my lord. I was told that if I ever talked about it, she’d be dug up again. So now you know that there’s something to talk about, and I daren’t go any further than that.",
          },
          moved:
            "Because my grandfather’s there, Pharaoh, and his mother, and all of the rest of us. We’ve always been there. When I was small the stones were down by the tamarisk tree, and I used to sit on one of them. I never crossed the stones. They crossed us.",
        },
      },
      {
        t: "How long have you been here, {b}?",
        who: "b",
        mood: { paid: "afraid", other: "calm" },
        text: {
          asked: {
            any: "For twenty years, Pharaoh, and I knew her. She used to give me what was left of the water on her way down. I did see a lamp in here last night. I told myself that I was tired, and I went back to bed. So if anybody’s going to be marked, I suppose that I ought to stand in the line.",
            guarded:
              "For twenty years, my lord. I sleep very soundly. If you want to know whether I saw a lamp in here last night, then I’d have to say that I sleep very soundly.",
          },
          paid: {
            any: "For twenty years, Pharaoh, and nobody’s ever said a word against me. People will tell you anything once they’ve been caught. Look at him. Does he look like somebody who’d have a donkey to sell?",
            timid:
              "For twenty years, my lord. It isn’t well paid, and I’ve got four daughters. I told him to put the earth back properly. I mean that I would have told him, if I’d seen him.",
          },
          moved:
            "Only since the flood, Pharaoh. The man before me went to live in a very good house. He told me that he’d had the stones put straight in his time, because the god’s ground ought to be square. I never thought of asking him which way they’d gone.",
        },
      },
      {
        t: "You know this ground, {c}. What’s under it?",
        who: "c",
        text: {
          asked:
            "Nobody, in that part, Pharaoh. The great families didn’t want it, because the wind gets at it. He came and asked me where she’d be least in anybody’s way, and I told him. I didn’t dig it. But I lent him the spade, and you’d better hear that from me.",
          paid: "A good many more than there ought to be, Pharaoh. I’ve dug nineteen in there myself since the last flood, all of them at night. I’m told where, and I’m given my bread for it, by the man who watches the stones. I thought that he must have had leave from somebody.",
          moved:
            "His whole family, Pharaoh. I put half of them there, and my father put in the others, and it was outside in those days. Then the stones went past them, all in one night. In the morning we were told that we’d been burying people in the god’s ground for a hundred years.",
        },
      },
    ],
    decide: [
      {
        t: "It’s the law. Mark him, and move her.",
        who: "a",
        mood: "afraid",
        text: "Could I move her first, Pharaoh, and have it done afterwards? I’d like to carry her out myself, and I’ve heard that you can’t hold anything for a while. I’ll come back. You can send somebody with me if you think that I won’t.",
        deed: [
          "You had a man burned with the mark for burying his grandmother",
          { old: 2, gods: 1, mercy: -3 },
        ],
        later: "marked",
      },
      {
        t: "Let her lie there, and nobody’s to speak of it.",
        who: "b",
        mood: "calm",
        text: "Then I’ll go and smooth the earth again, Pharaoh, and make a better job of it than he did. I have to walk past there every evening. I suppose that I’ll end up saying good night to her.",
        deed: ["You let a poor woman lie in ground that belonged to a god", { mercy: 2, old: -1, truth: -1 }],
        later: "lies",
      },
      {
        t: "Move the stones, and let the poor lie near him.",
        who: "c",
        mood: "pleased",
        text: "How far, Pharaoh? Wherever you put them, there’ll be somebody who lives just on the other side. But I’ll fetch the ropes. I’ve been digging along the edge of that line all my life, and I never thought that I’d see it go the other way.",
        deed: [
          "You moved a god’s boundary stones to let the poor lie near him",
          { bread: 2, mercy: 1, old: -2 },
        ],
        later: "wider",
      },
    ],
    later: {
      marked: {
        who: "c",
        mood: { moved: "hurt", other: "calm" },
        text: {
          asked:
            "He can use his hand again, Pharaoh. He’s been carrying the water up for the feast, in her place, and he ties a cloth round his arm so that nobody has to look at the mark. The other carriers have all started to wear a cloth in the same place. If you went to {city} now, you couldn’t tell which one of them it was.",
          paid: "They’ve caught the man who watched the stones, Pharaoh. He’d taken money from thirty families. All of them have come here with me to tell you so, and they’re outside, and not one of them will come in. They’d like to know about the iron first.",
          moved:
            "We found the old holes, Pharaoh, down by the tamarisk tree, one for each stone. So he’d told you the truth, and he’s got your mark on his arm for it. He hasn’t asked for anything. I found the holes, and I thought that I’d better be the one to tell you.",
        },
        opts: [
          {
            only: ["paid"],
            t: "Nobody else will be marked, and they’ll have their money back.",
            text: "I’ll go out and tell them, Pharaoh. He’s there as well, the first one. He’s been telling them that it’s safe to come in, because he says that you can’t be as angry as that twice.",
            deed: ["You gave thirty families back what they’d paid for a grave", { justice: 3, mercy: 1 }],
          },
          {
            only: ["moved"],
            t: "I was wrong. I’ll go to him and say so.",
            text: "He won’t know what to do, Pharaoh. If you’re going to come, then come in the evening, when it’s cooler. That’s when he goes out to sit with her, and I think that he’d sooner hear it there.",
            deed: [
              "You went to a man whom you’d had marked, and told him that you were wrong",
              { truth: 3, justice: 1 },
            ],
          },
        ],
      },
      lies: {
        who: { asked: "b", paid: "c", moved: "a" },
        mood: "calm",
        text: {
          asked:
            "There’s another one inside the stones, Pharaoh. It’s very small, no longer than my arm, with a ring of pebbles round it. Nobody has said anything, and I haven’t asked. I let it be for a week. Then I thought that I shouldn’t be deciding a thing like that by myself, so I’ve come to ask you.",
          paid: "That man’s charging more for the graves now, Pharaoh. He tells people that you came and saw one of them, and that you let it lie. I’ve told him that I won’t dig for him any longer. I said that it was my back, and it isn’t my back.",
          moved:
            "I came to thank you, Pharaoh, and to ask you for something else. You let her lie there. But my grandfather’s there too, and all my uncles, and it’s the time of year when we take them their bread. I’m not allowed past the stones to do it.",
        },
        opts: [
          {
            only: ["asked"],
            t: "Leave it, and put a lamp there, so that they can find it.",
            text: "I’ll see to the oil myself, Pharaoh. I’d been hoping that you’d say something like that. I bought the lamp on the way here.",
            deed: ["You had a lamp put by a child’s grave in a god’s ground", { mercy: 3, kin: 1 }],
          },
          {
            only: ["paid"],
            t: "Take him away from those stones, and give the money back.",
            text: "I’ll show them which graves they are, Pharaoh. I’ve kept count. I didn’t know what I was keeping it for, but I thought that somebody ought to know who was down there.",
            deed: ["You stopped a man from selling graves in a god’s ground", { justice: 3, gods: 1 }],
          },
          {
            only: ["moved"],
            t: "Go in whenever you like. Nobody will stop you.",
            text: "All of us, Pharaoh? There are about sixty of us. We don’t stay for long. We eat with them, and we tell them the news, and my aunts sweep the place before we leave.",
            deed: ["You let a family take bread to its dead inside a god’s boundary", { kin: 3, mercy: 1 }],
          },
        ],
      },
      wider: {
        who: "scribe",
        mood: "calm",
        text: {
          asked:
            "There are four hundred new graves at {city} since you had those stones moved, Pharaoh. At first people came by night, because they couldn’t believe it, and now they come by day, from as far off as the Delta. The priests complained to me every week until they noticed that everybody brings the god a loaf.",
          paid: "The man who used to watch the stones at {city} has asked to be sent somewhere else, Pharaoh. A lot of families have been to see him since you moved them. They’d paid him a great deal for something that everybody else can have now, and they’d like to talk to him about it.",
          moved:
            "There were holes at {city} already, Pharaoh, down by the tamarisk tree, where those stones used to stand. So your men only had to put them back. The whole of that family came out to hold the ropes. When it was done, the young man lifted up his small cousins and let each of them sit on one.",
        },
      },
    },
  },

  // Papyrus Anastasi VI, about 1200 BC: a frontier officer let herding people in to the pools, to keep them alive.
  herders: {
    cities: [0, 5],
    truths: ["thirst", "sick", "strangers"],
    cast: {
      a: ["Speaks for the herding people", { f: 1, old: 1 }],
      b: ["Officer of the frontier fort", { f: 0 }],
      c: ["Measures the town’s water", { f: 1 }],
    },
    who: "b",
    text: "I want to tell you this myself, Pharaoh. There are two hundred herding people outside {city}, with their goats. Their own pools have dried up, and they’ve walked for nine days. My orders are to keep them behind the line, because the town’s water is for the town. But last night I let their children through to drink. I haven’t put that in the report yet.",
    asks: [
      {
        t: "What’s happened to your own pools, {a}?",
        who: "a",
        mood: { thirst: "calm", other: "afraid" },
        text: {
          thirst:
            "They’re cracked right across, Pharaoh. You could put your arm down. We’ve buried four people on the road. I’m not asking you for land. We’ve come this way in bad years since before my grandmother’s time, and when the water comes back we go home, and your farmers are glad of what the goats leave behind.",
          sick: {
            any: "They’re dry, Pharaoh, and there’s something else that I’d better tell you. Some of the goats are ill. They go down on their front knees, and they don’t get up again. I haven’t told the officer. He’d been so good to the children, and I thought that if he knew, he’d have to stop.",
            guarded:
              "They’re dry, my lord. We’d like the people to drink first, if you’ll let us, and the goats by themselves afterwards, further down. No, there’s no reason for it. It’s only how we do things.",
          },
          strangers: {
            any: "They’re dry, Pharaoh, and that’s the truth. But there are three young men with us who don’t belong to us. They joined us on the road. None of them knows how to pick up a goat, and one of them has asked me twice how many soldiers live in that fort.",
            timid:
              "They’re dry, my lord. There are some people with us that I can’t answer for. I’d rather not turn round and point. They were talking all the way here, and since we came in sight of the fort they haven’t said a word.",
          },
        },
      },
      {
        t: "Is there enough water for everybody, {c}?",
        who: "c",
        text: {
          thirst:
            "I measure it with a knotted string every morning, Pharaoh. If we’re careful, there’s enough for us until the flood. If they drink too, then it stops twenty days short. I can tell you that much. I can’t tell you who’s going to go without for those twenty days.",
          sick: "There’s just enough, Pharaoh, if it’s a good flood. But I’d want to look into the mouths of those goats before they came near it. My grandmother’s village shared a well with some herders once. She used to tell us the story, and there isn’t a village there now.",
          strangers:
            "There’s plenty, Pharaoh. I told the town that there wasn’t, because I was up on the wall last night, and I didn’t like what I saw. There was a man down there who wasn’t looking at the water at all. He was looking at the gate, and he was counting something on his fingers.",
        },
      },
      {
        t: "Tell me about the children you let in, {b}.",
        who: "b",
        text: {
          thirst:
            "I’d thought that they’d run, Pharaoh, and they didn’t. The biggest girl held the cup for the small ones, and she counted out loud how many swallows each of them had, so that it would be fair. She drank last. Then she said thank you to the wall, because nobody had told her whom to thank.",
          sick: "They drank, Pharaoh, and then one little boy filled his mouth and wouldn’t swallow. He ran back to the line with it, to give it to his goat. His mother pulled him away from the animal, and he cried. I couldn’t understand why she’d do that, after they’d walked so far to save them.",
          strangers:
            "There was one grown man who came in with them, Pharaoh, carrying a little girl. I let him through because of her. He walked the whole way round the yard before he drank anything. And she kept on leaning away from him. I’ve got children, and I know what that means, and I only thought of it afterwards.",
        },
      },
    ],
    decide: [
      {
        t: "Open the line. Let them all come in and drink.",
        who: "a",
        mood: "pleased",
        text: "May your own children never be thirsty, Pharaoh. There’s a good deal more that I ought to say, but they’d all have to stand there and wait while I said it. I’ll come back and do it properly when they’ve had some water.",
        deed: ["You let two hundred thirsty people in to the town’s water", { mercy: 3, bread: -1 }],
        later: "let",
      },
      {
        t: "Dig them a pool of their own, outside the line.",
        who: "b",
        mood: "pleased",
        text: "We’ll begin now, Pharaoh. My men have been standing on that wall for two days, watching children lick the dew off the stones. I think that if you’d waited until tomorrow, you’d have found them out there with the spades already.",
        deed: ["You had soldiers dig a pool for thirsty strangers", { mercy: 2, soldiers: 1, justice: 1 }],
        later: "pool",
      },
      {
        t: "It’s the town’s water. Send them back.",
        who: "b",
        mood: "hurt",
        text: "I’ll tell them, Pharaoh. It took them nine days to get here from a dry pool, and it’ll be nine days back to it. I’ll write in the report that they moved on, because that’s the word that we use for it.",
        deed: ["You sent thirsty people back into the desert", { mercy: -3, old: 1, wealth: 1 }],
        later: "sent",
      },
    ],
    later: {
      let: {
        who: { thirst: "a", sick: "c", strangers: "b" },
        mood: { thirst: "pleased", other: "hurt" },
        text: {
          thirst:
            "I told you that I’d come back and say it properly, Pharaoh, and I’ve brought you some cheese. We’re going home now. Two of our girls are staying at {city}, because they’ve got married, and so has one of our boys, and he’s learning to be a baker. We’d never had a baker. I don’t know how we’ll get him to come home for the summer.",
          sick: "We’ve lost most of the cattle at {city}, Pharaoh. It came in with those goats. The herders sat up at night with our animals as if they’d been their own, and when they left they gave us every goat that was still alive. I’m not angry with them. But I do think that somebody should have told us before we opened the line.",
          strangers:
            "Forty men came to {city} in the night, Pharaoh, and they knew which gate to try. But the herders had put up their tents in front of it. That old woman had set her dogs all round, and they woke the whole town. She says that she’d been worried about three of the men who came with her. She hadn’t known how to tell me.",
        },
        opts: [
          {
            only: ["sick"],
            t: "Then I’ll send you cattle out of my own herds.",
            text: "Thank you, Pharaoh. I’ll measure the water for them. And I’ll tell people where they came from, because there are some at {city} who say that you opened the line and never thought about us again.",
            deed: ["You gave your own cattle to a town that had lost its herds", { bread: 2, justice: 1 }],
          },
          {
            only: ["strangers"],
            t: "They can camp at that gate every year, and eat with your men.",
            text: "I’ll tell her so, Pharaoh. My men will be pleased, and so will the dogs. They’ve been eating with us since that night anyway. I hadn’t put that in the report either.",
            deed: [
              "You gave herding people a place at the gate that they’d saved",
              { soldiers: 2, mercy: 1 },
            ],
          },
        ],
      },
      pool: {
        who: "b",
        mood: "calm",
        text: {
          thirst:
            "They’ve gone home, Pharaoh, and they left that pool cleaner than my men keep the yard. There’s a stone beside it with some scratches on it. The girl who’d counted the swallows told me what they mean. It says that the pool belongs to whoever’s thirsty. I haven’t taken it down.",
          sick: "It’s a good thing that they had their own pool, Pharaoh. All of their goats died beside it, and not one of the town’s. People could see it from the wall every day. In the end they went round from door to door at {city}, and they sent those people home with sixty young goats.",
          strangers:
            "Three men ran off in the night while we were digging, Pharaoh, and the old woman showed us which way they’d gone. They’d drawn the whole fort on a piece of goatskin, with every gate. They’d drawn my men too, with their spades. Beside that it says, “They don’t sleep, and there are more of them than we were told.”",
        },
      },
      sent: {
        who: "b",
        mood: "hurt",
        text: {
          thirst:
            "I followed them for a day, Pharaoh, after I’d sent them away. Nobody had ordered me to. I took every water skin that we had in the fort. It was enough for some of them, and the old woman had to tell me which. I’d like to be sent to a place that hasn’t got a gate, if there is one.",
          sick: "All of their goats died out there, Pharaoh, and then a good many of the people did. The town says that you saved it, and I suppose that you did. They’ve put up a stone about it at {city}. I had to stand beside it while it was read out, and it doesn’t mention the children.",
          strangers:
            "Forty men came to {city} in the night, Pharaoh, and they knew which gate to try. There’d been three of their people among those herders. We’d sent away the only person who could have told us so. I lost six of my men. One of the raiders whom we caught was wearing her shawl.",
        },
        opts: [
          {
            only: ["thirst"],
            t: "I want you at a gate. Next time, open it.",
            text: "Yes, Pharaoh. I was going to ask you to have that written down for me, so that I could show it to somebody. But I don’t think that I’ll need to. I’ll just open it.",
            deed: ["You told an officer to open the gate to thirsty people", { mercy: 2, truth: 1 }],
          },
        ],
      },
    },
  },

  // Herodotus, about 440 BC: on one night every house in Egypt burned lamps until the morning.
  lamps: {
    truths: ["oil", "grief", "anger"],
    cast: {
      a: ["Lives in the dark house", { f: 1 }],
      b: ["Lives next door", { f: 0 }],
      c: ["Her son", { f: 0, young: true }],
    },
    who: "scribe",
    text: "It’s the night of lamps, Pharaoh, and every house in {city} is lit, all the way down to the water. They’ll burn until the morning. There’s only one house that’s dark. You slowed down when you saw it, and now the neighbours have noticed you looking, and they’ve begun to knock at the door. I think that somebody’s going to have to come out.",
    asks: [
      {
        t: "Why is there no lamp, {a}?",
        who: "a",
        mood: { anger: "angry", other: "hurt" },
        text: {
          oil: {
            any: "I haven’t got any oil, Pharaoh. I had a little, and I put it in the bread, because he’s growing. I told him that we’d light the lamps in our heads this year instead. He’s been sitting there in the dark, telling me what his look like.",
            guarded:
              "The wind blew it out, my lord. I was just going to see to it. There’s no need for anybody to come in and look, and there’s no need for all these people to be standing here.",
          },
          grief:
            "Because my husband always lit it, Pharaoh. He used to make a speech first, and it was much too long. He died at the new moon. The lamp’s filled. It’s on the table. I’ve gone up to it four times with a light, and each time I find that I’m waiting for the speech.",
          anger: {
            any: "Because I don’t want the gods to find their way here, Pharaoh. I lit nine lamps last year, one for each month that I’d carried her, and I asked them for one thing. They’ve got the whole of {city} to look at tonight. They can do without my house.",
            guarded:
              "I forgot about it, my lord. It’s only a lamp. I’d be glad if everybody would go home now.",
          },
        },
      },
      {
        t: "You live next door, {b}. What do you know?",
        who: "b",
        text: {
          oil: "I know that she’s proud, Pharaoh. I’ve offered her some of ours, and she told me that she had plenty and was saving it for later. She put the jar down while she was saying it, and I heard it ring. She must have heard it too. Neither of us said anything.",
          grief:
            "He used to sing the prayer after his speech, Pharaoh, very badly, and the whole street would come out and wait for the high part. We all came out again tonight, and there wasn’t anything to wait for. I think that we only knocked because we couldn’t bear it.",
          anger:
            "She stood out here and cursed them, Pharaoh, at the top of her voice. I’ve got children. If the gods pass over this street because of her, then it isn’t only she who’ll pay for it. I’ve been sorry for her all year, and I’m still sorry for her. I just want her to light it.",
        },
      },
      {
        t: "And what would you like, {c}?",
        who: "c",
        text: {
          oil: "I’d like it if you didn’t tell anybody, Pharaoh. I’ve told the other boys that we’ve got a blue one from Thebes, and that it’s too good to put outside.",
          grief:
            "I know the speech, Pharaoh. I know all of it. I didn’t like to say so, because she might think that I was trying to be him.",
          anger:
            "I did light one, Pharaoh. It’s under my bed, inside a pot, so that she won’t see it. My sister was only here for a little while, and I thought that she might be looking for the house. I don’t know if it counts when it’s in a pot.",
        },
      },
    ],
    decide: [
      {
        t: "Bring me a light. I’ll put a lamp here myself.",
        who: "a",
        mood: { anger: "angry", other: "calm" },
        text: {
          oil: "Well, now everybody’s seen it, Pharaoh. I’d sooner that they’d gone on thinking I was wicked. But look at him. He’s got as close to it as he can without burning his nose. Leave it there, then, and thank you.",
          grief:
            "You did that very quickly, Pharaoh. He’d have been shocked. He’d have had you standing out here until the middle of the night. It’s easier to look at than I’d thought it would be. Thank you.",
          anger:
            "That’s your lamp, Pharaoh, and not mine, and I hope that they know the difference. I won’t put it out. I’m too tired to put it out.",
        },
        deed: ["You lit a lamp at a stranger’s dark door", { gods: 2, mercy: 1 }],
        later: "lit",
      },
      {
        t: "Go home, all of you. It’s her door.",
        who: "b",
        mood: "hurt",
        text: "Yes, Pharaoh. Come along, everybody. We didn’t mean any harm by it. It’s only that when one of them’s dark, you can’t help looking at it, and then you can’t see any of the others.",
        deed: ["You sent the neighbours away from a dark house", { mercy: 2, gods: -1 }],
        later: "home",
      },
      {
        t: "Put out every lamp in this street. We’ll stand here with her.",
        who: "b",
        mood: "afraid",
        text: "All of them, Pharaoh? On this night? I don’t know what the gods will make of it. There, that was the last one. It’s very dark, isn’t it? You can see the stars. I’d forgotten that there were so many of them.",
        deed: ["You had a whole street put out its lamps for one dark house", { mercy: 3, gods: -2 }],
        later: "dark",
      },
    ],
    later: {
      lit: {
        who: "c",
        mood: "calm",
        text: {
          oil: "I’ve got work at the oil press, Pharaoh. I went and asked for it on the next morning, because everybody knew by then, and there wasn’t any point in not asking. I’m allowed to take home what’s left at the bottom of the jars. My mother says that next time you’ll be able to see our house from the river.",
          grief:
            "I did the speech, Pharaoh, after you’d gone. She didn’t turn round until I’d got to the end, and then she sang the high part. The neighbours come in most evenings now. They say that I’m not as loud as he was, but that it’ll come.",
          anger:
            "She’s kept your lamp, Pharaoh. She won’t light it, and she won’t let anybody else have it either. Last week I found her filling it up. She told me that it was only to stop it from drying out.",
        },
      },
      home: {
        who: "a",
        mood: { anger: "hurt", other: "calm" },
        text: {
          oil: "After you’d sent them home, Pharaoh, they all came back, one at a time, and in the morning there were fourteen little pots of oil on my step. Nobody would own up to it. I was so angry that I went round to every house to give them back, and I had to sit down and eat something in each of them.",
          grief:
            "I lit it on the next night, Pharaoh, when it didn’t count, and there wasn’t anybody looking. I tried to do his speech, and I left out a word. Then somebody on the other side of the wall said it for me. I think that they must all have known it by heart.",
          anger:
            "Nobody’s talked to me since you were there, Pharaoh. A wall fell down at the end of the street, and a baby was ill, and they say that they know why. Somebody has painted an eye on my door. I came to ask if you know of a city where I could be left alone to be angry.",
        },
        opts: [
          {
            only: ["anger"],
            t: "Come and live here. There’s room to be angry in.",
            text: "Would I have to light anything, Pharaoh? Then we’ll come. My son will want to bring a pot with him, and he thinks that I don’t know what it’s for. I’d be glad if nobody mentioned it.",
            deed: ["You took in a woman who was angry with the gods", { mercy: 3, gods: -1 }],
          },
        ],
      },
      dark: {
        who: "scribe",
        mood: "calm",
        text: {
          oil: "It’s spread, Pharaoh. In the middle of the night of lamps, the whole of {city} means to put them all out, and then light them again from one flame, so that nobody can tell whose oil it is. The priests have written to ask who gave them leave to do it.",
          grief:
            "That street in {city} has asked if it may do the same thing every year, Pharaoh. They want to stand there in the dark until somebody sings, and only then light the lamps. I’ve heard about the singing. I’m told that it’s dreadful, and that people have begun to come from other streets for it.",
          anger:
            "There was a lamp burning outside your door this morning, Pharaoh, and none of us put it there. The guard says that a woman brought it, with a boy. She told him that it wasn’t for the gods. It was for you, and she said that you’d know what it meant.",
        },
        opts: [
          {
            only: ["oil"],
            t: "I did. Tell the priests to try it for themselves.",
            text: "I’ll put it a little more gently than that, Pharaoh. I might tell them that it saves oil. It’s true, and it’s the only kind of argument that I’ve ever known to work on them.",
            deed: ["You let a city share one flame on the night of lamps", { bread: 1, mercy: 1 }],
          },
        ],
      },
    },
  },

  // Papyrus Anastasi I, about 1250 BC: one scribe mocks another in a long letter full of sums.
  sums: {
    truths: ["friends", "sweeper", "chair"],
    cast: {
      a: ["Teaches writing and sums", { f: 0, old: 1 }],
      b: ["Teaches at the same school", { f: 1, old: 1 }],
      c: ["Sweeps the school", { f: 0, young: true }],
    },
    who: "scribe",
    mood: "pleased",
    text: "The whole school at {city} has copies of these, Pharaoh, and so has the garrison. Two of the teachers have been insulting each other by letter. He says that she couldn’t work out how much bread to give a donkey. She says that he once planned a ramp, and that it came out inside the temple. Now they want you to set them a sum in front of everybody, and whoever gets it wrong is to give up being a teacher.",
    asks: [
      {
        t: "Who began this, {a}?",
        who: "a",
        mood: { chair: "hurt", other: "calm" },
        text: {
          friends: {
            any: "She did, Pharaoh. I’d been ill for a month, and nobody had come to see me. Then a letter arrived which said that I’d only gone to bed because I was afraid of the seven times table. I laughed until I had to sit up, and then I had to answer it.",
            guarded:
              "That’s between the two of us, my lord, and we can’t stand each other. I’ve kept every one of her letters, so that I’ll be able to prove it. They’re in a box. They’re in order.",
          },
          sweeper: {
            any: "She did, Pharaoh, and I’ve answered every letter, and people have been kind about the style. The sums? They’re all correct. You can have anybody you like check them. I’d rather not do one here, standing up, with all this noise going on.",
            timid:
              "She did, my lord. My eyes aren’t what they were. I say the words out loud, and somebody else puts in the numbers for me. I’ve been meaning to mention it.",
          },
          chair:
            "She did, Pharaoh, on the day when we were told that there’d only be one teacher here after the harvest. We’d shared a desk for twenty-two years. I’d have let her have it. But my wife can’t get out of bed any more, and somebody has to pay for the woman who sits with her. So I wrote back.",
        },
      },
      {
        t: "What do you say about him, {b}?",
        who: "b",
        text: {
          friends:
            "That he’s an old fool, Pharaoh. He put the wrong number of bricks into his last letter on purpose, because he knows that I can’t leave a thing like that alone. Is he eating? I thought that he looked thin when he came in. You needn’t tell him that I asked.",
          sweeper:
            "That he’s never been so good, Pharaoh. I’ve known his work for years, and it’s careful, and it’s slow. But there’s a way of sharing by seven in these letters that I’d never seen before. I lay awake over it. I’d very much like to meet whoever thought of that, and I don’t believe that I’m looking at him.",
          chair:
            "That I’d like it to be over, Pharaoh. One of us has to go. I thought that if we made a joke of it, then nobody would have to watch it happen. I wrote the first letter, and it was the worst thing that I’ve ever had to write, and everybody laughed.",
        },
      },
      {
        t: "Do you understand these letters, {c}?",
        who: "c",
        mood: { sweeper: "afraid", other: "calm" },
        text: {
          friends:
            "I carry them, Pharaoh. They both ask me how the other one looked while they were reading it, and I’m not to say that they asked. I get a loaf from each of them, every time. So I hope that nobody wins.",
          sweeper: {
            any: "Yes, Pharaoh. I do the numbers. He found me working something out in the dust with the broom, and he didn’t shout. He lets me sit by the window, and he taught me all of it. He can’t see the page any more. Please don’t let them take his place away from him because of me.",
            guarded:
              "No, my lord. I only sweep. The sand’s easier to clear if you do it in rows of seven, that’s all, and anybody would notice that.",
          },
          chair:
            "Yes, Pharaoh. They cry, you know, when they’ve sent one. He does it in the store room, and she does it in the yard, and I have to sweep round them. I could do your sum, if you like. Then neither of them would have lost.",
        },
      },
    ],
    decide: [
      {
        t: "Then here’s a sum. How many bricks will this ramp need?",
        who: "scribe",
        mood: "calm",
        text: {
          friends:
            "They’ve both got it wrong, Pharaoh, and they’re wrong by exactly the same amount. I don’t believe that it was an accident. Each of them was looking across to see what the other one would put. So nobody’s won, and I suppose that the letters will have to go on. They’re both trying to look sorry about it.",
          sweeper:
            "He’s asked for the question four times, Pharaoh, and she’s turned her own answer over and is looking at the floor. The boy with the broom has written it in the dust. It’s right. The whole school’s looking at it, and he’s trying to sweep it away.",
          chair:
            "She had it before he’d begun, Pharaoh. Then she looked across at him, and she rubbed something out. So he’s won. She’s congratulated him very nicely. I’ve got her tablet here, and you can still read what was on it before.",
        },
        deed: ["You set two teachers a sum in front of their whole school", { truth: 1, old: 1 }],
        later: "sum",
      },
      {
        t: "Nobody’s giving up anything. You’ll both go on teaching.",
        who: "a",
        mood: "pleased",
        text: {
          friends:
            "Both of us, Pharaoh? After what she’s called me? Well, if it’s an order. She’ll want to have the last word about it, of course. I’d better go home and get my pens ready.",
          sweeper:
            "That’s generous, Pharaoh. In that case I’d like to ask you for a third place, a small one, by the window. I’ll explain whom it’s for. I ought to have done it a good while ago, so you’ll have to give me a moment.",
          chair:
            "There can be two of us, Pharaoh? I think that I’d better sit down. She’s going to tell you that there’s something in her eye. I’d be grateful if you’d pretend to believe her.",
        },
        deed: ["You let two quarrelling teachers both keep their places", { mercy: 2, justice: 1 }],
        later: "both",
      },
      {
        t: "Put the broom down, {c}. You try it.",
        who: "c",
        mood: { sweeper: "pleased", other: "calm" },
        text: {
          friends:
            "Me, Pharaoh? I can do the first half. They’re both pointing at it behind your back, and they aren’t pointing at the same thing. Now they’ve come over here to look. They’ve got their heads together. I don’t think that they’ve noticed.",
          sweeper:
            "It’s four fewer than you’d think, Pharaoh, because of the corner. There. He isn’t angry. He’s telling everybody that he always knew it. He’s got his hand on my shoulder, and I think that he’s holding on.",
          chair:
            "I’ve got it wrong, Pharaoh. I forgot to carry the ten. They both said so at once, and they both laughed. I haven’t heard them do that since the letter came about there only being one of them.",
        },
        deed: ["You let the boy who sweeps a school answer the teachers’ sum", { bread: 1, justice: 2 }],
        later: "broom",
      },
    ],
    later: {
      sum: {
        who: "b",
        mood: { friends: "calm", other: "hurt" },
        text: {
          friends:
            "It’s got quite out of hand, Pharaoh. Three other cities have asked us to come and do it for them. We go in the same boat, and we don’t speak to each other, and he brings the cushions. I came to ask if you’d set us a harder one, because people have begun to notice that we never win.",
          sweeper:
            "He gave up teaching on the next day, Pharaoh, because he’d said that he would, and he won’t see anybody. I’ve got the best pupil in Egypt in my class, and he won’t pick up a pen. He says that he’d sooner sweep. I won, and I’ve never been so sorry about anything.",
          chair:
            "He found my tablet, Pharaoh. I’d thought that I’d rubbed it out. He came to my house and put the key to the school down on the table, and he said that he wouldn’t be given things. So I pushed it back. It’s been going from one side of that table to the other for weeks, and nobody’s teaching the children.",
        },
        opts: [
          {
            only: ["sweeper"],
            t: "Take the boy to his door, and leave them there together.",
            text: "I’ll do it today, Pharaoh. I’ll give the boy one of my sums to take with him, one that has a mistake in it. I don’t think that either of them could keep quiet about that for long.",
            deed: ["You sent a boy back to the old teacher who’d taught him", { kin: 1, mercy: 2 }],
          },
          {
            only: ["chair"],
            t: "Have two keys cut. I want both of you there tomorrow.",
            text: "Two keys, Pharaoh. We’ve got a hundred and forty years between us, and neither of us thought of that. I’ll go and tell him. I’ll let him say that it was his idea.",
            deed: ["You gave two old teachers a key each", { mercy: 2, justice: 1 }],
          },
        ],
      },
      both: {
        who: "a",
        mood: { chair: "hurt", other: "calm" },
        text: {
          friends:
            "The letters have stopped, Pharaoh. Once neither of us could lose, there didn’t seem to be any reason for them, and I found that I missed them more than I can say. So I went and knocked on her door, and I’d brought a sum. She told me that it was the rudest thing I’d ever done, and that I’d better come in.",
          sweeper:
            "I can’t see the page at all now, Pharaoh. I say good morning to them, and I sit down, and he does the teaching. If he’s impatient with the slow ones, then I cough. He’s found out something new about circles. He had to explain it to me twice, and I’ve never enjoyed anything so much.",
          chair:
            "My wife has died, Pharaoh. I wasn’t at the school for most of a month. Nobody told me that my classes were being taught, because they thought that I’d worry about it. I came back, and the work was all done, in the other hand. I wanted you to know what it was that you’d paid for.",
        },
      },
      broom: {
        who: "c",
        mood: "pleased",
        text: {
          friends:
            "I’m in the school now, Pharaoh. I sit at the front, and they both teach me, and each of them tells me that the other one’s way is wrong. So I know two ways to do everything. They always come out the same, and I’ve stopped telling them that, because it spoils it for them.",
          sweeper:
            "I’ve got my own place, Pharaoh, by the window. He still comes in every morning. He asks me what’s on the page, and I read it to him, and then he tells me what it means. I sweep as well. Nobody makes me do it. It’s just that I think better with a broom.",
          chair:
            "The temple still said that there could only be one teacher, Pharaoh, so they’ve told it that there is. He comes in the morning and she comes in the afternoon, and they share the one wage. I’m there for both halves. I take his wife her water in the middle of the day.",
        },
        opts: [
          {
            only: ["chair"],
            t: "Tell the temple that I say there are two.",
            text: "I’ll tell them, Pharaoh. They won’t believe me, because I’m the one who sweeps. Would you write it down? I’ll check it for you, if you like.",
            deed: ["You told a temple to pay two teachers", { justice: 2, bread: 1 }],
          },
        ],
      },
    },
  },

  // The Instruction of Amenemope, about 1100 BC: don’t laugh at a blind man, for a person is clay and straw.
  harpist: {
    truths: ["host", "rival", "himself"],
    cast: {
      a: ["The blind harpist", { f: 0 }],
      b: ["Pours the wine at the feasts", { f: 1, young: true }],
      c: ["Plays the flute beside him", { f: 0 }],
    },
    who: "scribe",
    text: "You’ll remember the feast last night, Pharaoh, and the blind harpist who walked into the table. Somebody had moved it, and everybody laughed. He’s asked to see you this morning. He says that he knows who laughed, from the voices, and in what order. He wanted me to tell you that before you decided whether to let him in. I’ve let him in.",
    asks: [
      {
        t: "Who moved the table, {a}?",
        who: "a",
        mood: { any: "calm", timid: "afraid" },
        text: {
          host: {
            any: "Somebody with four rings on one hand, Pharaoh. I heard them click on the wood. There’s only one person at {city} who wears four, and it’s the one whose house we were in. I play there every week, so I thought about whether I should tell you, and then I thought that I was tired of thinking about it.",
            timid:
              "I couldn’t say, my lord. I can’t see. People often remind me of that before I say anything. I eat in that house, you know, and there isn’t another one that’ll have me.",
          },
          rival: {
            any: "The man who plays beside me, Pharaoh. We’ve sat next to each other for nine years. He always breathes in before he does something that he’s ashamed of, and I heard him breathe in.",
            gentle:
              "I’d rather that you didn’t ask me, my lord. He has a new baby, and he isn’t sleeping, and they’ve told him that they can only keep one of us. I came to talk about the laughing. I didn’t come about him.",
          },
          himself: {
            any: "I did, Pharaoh. I have it moved. I do it at every feast. My hands aren’t as good as they were, and nobody sends for an old harpist, but they’ll always send for the one who walks into things.",
            guarded:
              "It’s only a bit of fun, my lord. People enjoy it. I came because I’d heard that you were asking about it, and I don’t want anybody to be in trouble over a table.",
          },
        },
      },
      {
        t: "Did I laugh?",
        who: "a",
        text: {
          himself:
            "You did, Pharaoh. You were the fourth. And then you stopped before the others, and I heard you put down your cup. That’s what I can’t get over. I’d been doing it for years, and it had never cost me anything. Then I heard that cup, and I thought, somebody’s sorry for me. I’d forgotten that anybody could be.",
          other:
            "You did, Pharaoh. You were the fourth. And then you stopped before the others, and I heard you put down your cup. I’ve been thinking about that cup all night. It’s the reason that I came to you, and didn’t just go home.",
        },
      },
      {
        t: "You were pouring, {b}. What did you see?",
        who: "b",
        text: {
          host: "All of it, Pharaoh. They’d made a bet on how many steps he’d take, and the table was moved while he was tuning. I was told to keep on pouring. Afterwards I was given a ring, so that I’d forget about it. I’ve got it here. I haven’t forgotten about it.",
          rival:
            "The one with the flute put out his foot, Pharaoh, and pulled the table round with it. Everybody else was watching the dancers. When they all laughed, he didn’t. He went quite white, and he played the whole of the next song wrong.",
          himself:
            "He asks me where the table is, Pharaoh, every time, before they come in. We walk it twice, with his hand on my shoulder. But last night I’d put it a bit too near, and he really was hurt. I helped him to wash the cut. He told me not to mind, because it had got a better laugh.",
        },
      },
    ],
    decide: [
      {
        t: "You’ll play tonight, and nobody eats until you’ve finished.",
        who: "a",
        mood: "pleased",
        text: "Then I’ll play them the long one, Pharaoh. It’s about how everybody goes into the ground in the end, and how nobody has ever taken his rings with him. There are forty verses. I should think that they’ll begin to smell the goose at about the twentieth.",
        deed: ["You made a whole feast wait, hungry, for a blind harpist", { mercy: 2, justice: 1 }],
        later: "song",
      },
      {
        t: "Whoever moved it will walk round that table blindfolded.",
        who: { host: "b", rival: "c", himself: "a" },
        mood: { himself: "pleased", other: "calm" },
        text: {
          host: "I tied the cloth myself, Pharaoh. It only took four steps. Then our host stood still, with both hands out, and asked if there was anybody left in the room. Nobody answered, and nobody laughed either. I think that was the worst part of it.",
          rival:
            "I’d have done it without being told to, Pharaoh. I went from the door to where he sits. It took me a long time, and I’d never known that it was so far. When I’d nearly got there, he put out his hand and told me to mind the step.",
          himself:
            "But I’m wearing one already, Pharaoh, in a manner of speaking. That’s the first time that I’ve laughed about it myself. Do you want me to do it now? It’s hardly worth it, with so few people in.",
        },
        deed: ["You had a man walk blindfolded, as he’d made a blind man walk", { justice: 2, mercy: -1 }],
        later: "cloth",
      },
      {
        t: "I laughed at you, and I’m sorry for it.",
        who: "a",
        mood: "calm",
        text: "Thank you, Pharaoh. I don’t know what one says. I’d got something ready in case you were angry, and something else in case you told me that you couldn’t remember it. I hadn’t got anything ready for this. I’ll play for you, shall I? I’m better at that.",
        deed: ["You told a blind harpist that you were sorry for laughing", { truth: 3, mercy: 1 }],
        later: "sorry",
      },
    ],
    later: {
      song: {
        who: "scribe",
        mood: "calm",
        text: {
          host: "The harpist at {city} has made a new song, Pharaoh, and it’s about a table. There’s a place in it where a name ought to come, and he stops there and leaves it out, and the whole room holds its breath. The leader of the city has written to you and wants it forbidden.",
          rival:
            "The two of them play that long song together now at {city}, Pharaoh. There’s a part in it for the flute that wasn’t there before. It always comes in a little late, as if it were asking to be let in. People think that it was written that way.",
          himself:
            "That harpist at {city} has never walked into a table again, Pharaoh, and he’s sent for more than he ever was. It turns out that he’d been very good all those years, and that nobody had been listening. His hands are bad now. The girl who pours the wine has learned to play the low strings for him.",
        },
        opts: [
          {
            only: ["host"],
            t: "I can’t forbid a name that isn’t in it.",
            text: "I’ll write that, Pharaoh, just as you’ve said it. I might add that anybody who objects to the gap must know what goes in it. No, I’ll leave that out as well.",
            deed: ["You refused to forbid a harpist’s song", { truth: 2, justice: 1 }],
          },
        ],
      },
      cloth: {
        who: { host: "b", rival: "a", himself: "b" },
        mood: { himself: "hurt", other: "calm" },
        text: {
          host: "It’s a strange house to work in now, Pharaoh. Our host walks about in it at night with the cloth on, holding on to the wall. I thought that it was for shame, and I asked about it, and I was told that it was to learn. The harpist’s been given a room there. I hear them counting the steps together.",
          rival:
            "He leads me home after the feasts now, Pharaoh. He tells me what everybody was wearing, and he does it badly, because he’s never noticed what anybody wears. They kept both of us on in the end. I go in and play for the baby. If I stop before it’s asleep, then it knows.",
          himself:
            "He did it that morning, Pharaoh, because you’d told him to, and he made everybody laugh. So he did it again at the next feast, and he fell badly. He can’t hold the harp any more. He asked me if they’d laughed, and I told him that they had. They hadn’t.",
        },
        opts: [
          {
            only: ["himself"],
            t: "Bring him to me. He can teach somebody else to play.",
            text: "I’d like it to be me, Pharaoh, if you don’t mind. I know where he likes the harp to stand. I’ll tell him that you’re short of a teacher, because he wouldn’t come if he thought that you were being kind.",
            deed: ["You brought a hurt harpist to court to teach", { mercy: 3 }],
          },
        ],
      },
      sorry: {
        who: { rival: "c", other: "a" },
        mood: "calm",
        text: {
          host: "They’ve all been to see me, Pharaoh, since they heard what you’d said. The one with the rings came, and then the cook, and then two people who hadn’t even been at the feast. I’ve been trying to be gracious about it. By the end of the day I’d run out of things to say, so now I let them carry the harp.",
          rival:
            "I told him that it was me, Pharaoh. I thought that if you could say it, then I’d better. He said that he knew, because I always breathe in. Nine years I’ve sat beside him, and he’d never told me that. Then he asked how the baby was.",
          himself:
            "I’ve stopped doing it, Pharaoh. At the first feast without it they were all waiting, and I could hear them waiting. So I told them that I’d known where the table was all along. Then I played. I’d thought that I knew every kind of silence there is, but I hadn’t heard that one for years.",
        },
      },
    },
  },

  // Isis and the seven scorpions, about 350 BC: one door shut on a stranger, and one opened.
  door: {
    truths: ["fear", "pride", "poor"],
    cast: {
      a: ["Shut her door on you", { f: 1 }],
      b: ["Opened her door to you", { f: 1, young: true }],
      c: ["Servant at the house with the red door", { f: 0, young: true }],
    },
    who: "c",
    mood: "afraid",
    text: "I’ve come from the house with the red door, Pharaoh. You knocked there last night, in the rain, in an old cloak, and nobody let you in. I was the one who looked through the crack. We didn’t know who you were. Now her little girl’s been stung by a scorpion, and the doctor here can’t bring the fever down, and yours is with you on the boat. She’s standing outside. She says that she’s got no right to ask.",
    asks: [
      {
        t: "Why did you shut the door on me, {a}?",
        who: "a",
        mood: { fear: "afraid", other: "hurt" },
        text: {
          fear: {
            any: "I was frightened, Pharaoh. Somebody knocked on another wet night, and I opened the door to them, and that’s how I lost my husband. I heard you. I stood there with my hand on the bar, and I listened to you go away down the steps.",
            guarded:
              "We were asleep, my lord. No, we weren’t asleep. I don’t open the door after dark, and I have a reason for it, and I’d rather not go into it now. Please, she’s very hot.",
          },
          pride: {
            any: "Because you looked poor, Pharaoh. I could dress it up, but that’s what it was. I saw a wet cloak, and I thought about my floor. I’ve been sitting beside her all night with nothing to do but think of a better reason, and I haven’t found one.",
            timid:
              "I didn’t know that it was you, my lord. If I’d known who it was, I’d have had every lamp in the house lit. I know what I’ve just said. I heard it as well.",
          },
          poor: "I knew who you were, Pharaoh. I’ve seen you go by on the barge. There’s nothing in that house. We’ve sold all of it, even the beds, and the red door’s the only thing that we’ve got left. I thought that if you came in and saw, then the whole city would know by the morning.",
        },
      },
      {
        t: "You let me in, {b}. Do you know her?",
        who: "b",
        text: {
          fear: "I wash her sheets, Pharaoh. She used to sing, and you could hear it from the street. She lent me the money for the roof that you were sitting under, and she’s never asked me for it. I don’t think that it was you she shut the door on.",
          pride:
            "I’ve knocked at that door myself, Pharaoh, when my own little boy had a fever, and it was about the same time of night. But hers is only four. She waves to me from the roof. Would your doctor go, if you asked him? I could hold the lamp for him.",
          poor: "I know that the cook has left, Pharaoh, and the gardener, and that there’s only smoke from that house on one day in three. I leave a loaf on the wall. It’s always gone in the morning, and neither of us has ever mentioned it. I wouldn’t have told you, but you asked me.",
        },
      },
      {
        t: "What’s it like in that house, {c}?",
        who: "c",
        text: {
          fear: "There are four bars on the door, Pharaoh, and she counts them every night. I sleep on the floor inside it. She’s never been unkind to anybody. It’s only that she can’t bear the sound of rain.",
          pride:
            "It’s very clean, Pharaoh. The little girl isn’t allowed to play in the yard, because of the dust. So she went out there by herself, at night, to see what it was like, and that’s when she was stung.",
          poor: "It echoes, Pharaoh. I don’t get paid. I only stayed because there’d have been nobody to answer the door. We’ve got a game that we play with the little one, where we go from room to room and say what’s in them.",
        },
      },
    ],
    decide: [
      {
        t: "Get my doctor to her. Run.",
        who: "a",
        mood: "calm",
        text: "I don’t know what to say, Pharaoh. I’ve opened my mouth twice, and there’s nothing in it. He’s gone already, hasn’t he? Then I’ll go too, if I may. I’ll leave the door open for him.",
        deed: ["You sent your own doctor to a house that had shut you out", { mercy: 3 }],
        later: "doctor",
      },
      {
        t: "First ask her pardon, the one who let me in.",
        who: "a",
        mood: "hurt",
        text: "Now, Pharaoh, while she’s lying there? Yes. I’ve asked her. She says that there isn’t time for it, and that we should go. She’s got hold of my sleeve. She’s brought a lamp.",
        deed: ["You made a mother ask for pardon before you’d send a doctor", { justice: 2, mercy: -2 }],
        later: "pardon",
      },
      {
        t: "You had no room for me. I have no doctor for you.",
        who: "a",
        mood: "hurt",
        text: "No, Pharaoh. I told them that you’d say that. I only came so that I’d be able to tell myself I’d asked. I’ll go back to her now. I’ve been away for longer than I meant to be.",
        deed: ["You kept your doctor from a child because of a shut door", { mercy: -3, kin: -2 }],
        later: "refused",
      },
    ],
    later: {
      doctor: {
        who: { pride: "b", other: "a" },
        mood: "calm",
        text: {
          fear: "She’s well, Pharaoh. She’s got a mark on her foot, and she shows it to everybody. I’ve had three of the bars taken off the door. People do knock when it rains, because they’ve heard about you. I open it as wide as my hand, and I look, and then I open it the rest of the way. So far it’s always been somebody wet.",
          pride:
            "She’s well, Pharaoh, and the two of them are at my house every day, with their dusty feet. But I’ve got a complaint. It’s got about that somebody holy sat on my floor in the rain, and people came in the night and dug it up, to take some home. I haven’t got a floor any more.",
          poor: "She’s well, Pharaoh. There was nowhere for your doctor to sit, so he sat on the ground beside her, and he never told a soul about it. I told them myself, in the end. It was like putting down something heavy. I’ve sold the red door. We live with the one who took you in, and there’s smoke every day.",
        },
        opts: [
          {
            only: ["pride"],
            t: "I’ll send you a floor, and a guard until they’ve forgotten.",
            text: "A plain one, please, Pharaoh. If it’s a good one, then they’ll only want that as well. And could you ask the guard to come in when it rains? I wouldn’t like him to stand out there.",
            deed: ["You mended the floor of the house that had taken you in", { mercy: 1, justice: 2 }],
          },
        ],
      },
      pardon: {
        who: "b",
        mood: "hurt",
        text: {
          fear: "The little girl lived, Pharaoh, but she limps. Your doctor says that he came to her an hour too late. Her mother asked for my pardon that morning, as you’d told her to, and on the way there she told me why she never opens the door. Then I felt that I ought to have been the one who was asking.",
          other:
            "The little girl lived, Pharaoh, but she limps. Your doctor says that he came to her an hour too late. Her mother opens the door to everybody now, and she’s very polite, and I can see her thinking about that hour. I’d forgiven her before she’d got across the street. I wish that you’d asked me first.",
        },
      },
      refused: {
        who: "c",
        mood: { poor: "calm", other: "hurt" },
        text: {
          poor: "She lived, Pharaoh. The young woman who’d let you in went from door to door all night, until she found an old man who catches snakes, and he knew what to do. By the morning there were forty people in that empty house, and they’d all brought something to sit on. They don’t talk about you there.",
          other:
            "She died, Pharaoh, on the same night. The young woman who’d let you in sat with them until it got light. The house is shut up now. Somebody’s written “No room” on the red door. I used to think that it was meant for my mistress. I’m not sure that it is.",
        },
        opts: [
          {
            only: ["fear", "pride"],
            t: "It was meant for me. I’ll go there, and knock.",
            text: "I’d go in the evening, Pharaoh, and I’d go by yourself. I don’t know if she’ll come to the door. But she’ll be behind it. She always is.",
            deed: ["You went to the door of a mother whom you’d turned away", { truth: 2, kin: 1 }],
          },
        ],
      },
    },
  },
};
