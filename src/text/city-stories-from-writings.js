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
};
