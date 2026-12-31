// What comes of a city that changed its god, or wasn't allowed to, and of the priest it wanted to be rid of.
import { recordDeed } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { state } from "../rules/state.js";
import {
  faithOf,
  homeOfGod,
  THEBES,
  newcomersArrive,
  newPriest,
  shiftFollowing,
  shiftNewcomers,
} from "./faith.js";
import { choice, line } from "./hearing.js";
import { fillIn } from "./names.js";

const next = (name, months) => (facts) => comeBackLater(name, months, facts);
const follow = (change) => (facts) => shiftFollowing(facts.city, change);
const newcomers = (change) => (facts) => shiftNewcomers(facts.city, change);
const deed = (did, tags, to) => () => doDeed(did, tags, { to });
const all =
  (...acts) =>
  (facts) =>
    acts.forEach((act) => act(facts));

// `god` is the one the city must still have for this to make sense.
const back = (god, who, mood, text, answers) => (facts) =>
  state.cities[facts.city].dead || homeOfGod(facts.city) !== facts[god]
    ? null
    : line(
        facts,
        who,
        mood,
        text,
        answers.map((answer) => choice(facts, answer)),
      );

// Which story follows once a city has turned: it depends on why it wanted to.
const AFTER_TURNING = { framed: "god-lie", bread: "god-bread", fear: "god-fear" };
const whatFollows = (facts) => comeBackLater(AFTER_TURNING[facts.truth] || "god-feast", [3, 5], facts);

// Somebody who was sent away for nothing gets the temple back.
function priestReturns(facts) {
  Object.assign(faithOf(facts.city), { n: facts.priest, hat: facts.f ? "queen" : "bald", tr: facts.tr });
}

onLater({
  // ---- The city turned. The old priest speaks as `singer`, because that is whoever is kept in facts.guest.
  "god-box": back(
    "now",
    "singer",
    "hurt",
    "They let me out by the side door, Pharaoh, and I’ve brought somebody with me. It’s {god}. It isn’t the big one, it’s the small one from the inner room, whom I used to wash. I wrapped {godHim} in my other shirt. I’ve been to three temples, and they were all very polite, and they all asked me who’d be paying for {godHis} bread. Where does one put a god whom nobody wants?",
    [
      {
        t: "Here, in the palace. You can go on washing {godHim}.",
        unlike: "very doubting",
        does: all(
          deed(
            "You gave a home to a god whose city had turned him out",
            { gods: 2, mercy: 2 },
            { priests: 6 },
          ),
          whatFollows,
        ),
        who: "singer",
        mood: "pleased",
        text: "Here, Pharaoh? There’s a small room by the kitchen that gets the sun in the morning. I noticed it on my way in. I’d told {godHim} not to get {godHis} hopes up.",
      },
      {
        t: "{God} has a home still, at {oldHome}. Take {godHim} there.",
        when: (facts) => homeOfGod(facts.old) === facts.old && facts.old !== facts.city,
        does: whatFollows,
        who: "singer",
        text: "Of course, Pharaoh. {GodHe} was only ever a guest with us, when you think of it. I’ll go by boat, so that {godHe} can see the river.",
      },
      {
        t: "Is there nobody at {city} who’d take {godHim} in?",
        who: "singer",
        text: "There’s a blind man, Pharaoh, who came every morning. He doesn’t know yet that the gate’s been painted another colour. I’ve been afraid to tell him. I suppose that I could tell him and hand him something at the same time.",
        opts: [
          {
            t: "Then let him keep {godHim} in his house.",
            does: all(
              deed("You let a blind man look after a god", { kin: 2, gods: 1, mercy: 1 }),
              (facts) => (facts.blind = 1),
              whatFollows,
            ),
            who: "singer",
            mood: "pleased",
            text: "He put his hands on {godHis} face, Pharaoh, and knew who it was before I’d said a word. There were nine people in that kitchen by the evening. They said that they’d come to borrow salt.",
          },
          {
            t: "No. A god ought not to be hidden in a kitchen.",
            does: all(follow(2), whatFollows),
            who: "singer",
            mood: "hurt",
            text: "Then {godHe}’ll stay in my shirt a little longer, Pharaoh. We’ve got used to each other.",
          },
        ],
      },
      {
        t: "Bury {godHim}, with everything that a pharaoh would have.",
        unlike: "very doubting",
        cost: { gold: 2 },
        does: all(
          deed("You buried a forgotten god like a pharaoh", { gods: 2, old: 2, wealth: -1 }),
          whatFollows,
        ),
        who: "singer",
        mood: "hurt",
        text: "I’ve buried a good many people, Pharaoh, and I’ve always told their families that {god} would be there to meet them. I don’t know what I’ll say this time. I’ll think of something on the way.",
      },
    ],
  ),

  // The story that turned them wasn't true.
  "god-lie": back(
    "now",
    "noble",
    "afraid",
    "Somebody has come to me with a thing that I wish I didn’t know, Pharaoh. She used to sing with the people from {home}. She says that {priest} never did it. They made it up, one evening, and they made a song of it for the children. {newGod} has been in our temple for months now. We’ve named babies. And we threw out a person who had done nothing at all.",
    [
      {
        t: "Tell the city everything.",
        who: "noble",
        text: "I did it from the temple steps, Pharaoh, and I’ve never been so quietly listened to. Then {victim} asked the question that I’d been afraid of. She said, “Is {newHe} a false god, then?” They’re all waiting for me to answer, and I said that I’d ask you.",
        opts: [
          {
            t: "The people lied. That doesn’t make the god a lie.",
            unlike: "very guarded",
            does: all(
              deed("You told a city that it had been lied to, and let it keep its god", {
                truth: 3,
                mercy: 1,
              }),
              follow(-8),
              next("god-neighbour", [3, 5]),
            ),
            who: "noble",
            text: "They’ve kept {newHim}, Pharaoh, most of them. But they’ve sent the singers home, and they’ve asked for a priest who grew up among us. And somebody has rubbed out the children’s song, although I don’t know how one rubs out a song. I still hear it.",
          },
          {
            t: "Then bring {god} back, and {priest} too.",
            unlike: "very guarded",
            does: (facts) => {
              doDeed(
                "You brought back a god who had been thrown out for a lie",
                { truth: 2, justice: 3, old: 1 },
                { to: { ["city" + facts.now]: -10, priests: 6 } },
              );
              const city = faithOf(facts.city);
              city.god = facts.old;
              city.came = null;
              city.follow = 58;
              newPriest(facts.city, { 1: 0, 4: 1 });
              // The same person as before, a good deal gentler than people remembered.
              city.n = facts.priest;
              city.hat = facts.f ? "queen" : "bald";
            },
            who: "noble",
            mood: "pleased",
            text: "{He} came up from the quay with nothing but a shirt, Pharaoh, and something wrapped in it. People stood on both sides of the road, and nobody knew where to look. {victim} had washed the temple floor. She was still holding the cloth. They didn’t speak. {He} took the other end of it, and helped her to wring it out.",
          },
        ],
      },
      {
        t: "It’s done now. Tell nobody.",
        unlike: "open",
        does: (facts) => {
          recordDeed("lie");
          doDeed(
            "You kept a secret for a new temple",
            { gods: 0 },
            {
              lie: {
                witnesses: ["city" + facts.city],
                tags: { truth: -3, justice: -2 },
                found: "You knew that a priest had been thrown out for nothing, and said nothing",
              },
            },
          );
          comeBackLater("god-neighbour", [3, 5], facts);
        },
        who: "noble",
        mood: "hurt",
        text: "Then there are three of us who know, Pharaoh, and one of us sings when she’s been drinking. I’ll do what I can. I’d been hoping that you’d tell me something else.",
      },
    ],
  ),
  // They were fed until they agreed.
  "god-bread": back(
    "now",
    "folk",
    "angry",
    "The soup’s stopped, Pharaoh, at {city}. It stopped on the ninth day after {newGod} moved into the big temple. They told us that {newHe} had been generous for long enough, and that it was our turn. They’ve put out a bowl. It’s the same bowl. It’s only that now we’re to put something in it.",
    [
      {
        t: "Do you want {god} back?",
        who: "folk",
        mood: "hurt",
        text: "That’s what my wife asked, Pharaoh. But {godHis} store was shut in the bad month too. I think that what I’d like is somebody to be fond of us when they don’t need anything. Is there a god of that?",
        opts: [
          {
            t: "I’ll fill the bowl this winter. Keep whichever god you like.",
            unlike: "grasping",
            cost: { grain: 6 },
            does: all(
              deed("You filled a city’s bowl when its temple wouldn’t", { bread: 3, mercy: 1 }, { folk: 3 }),
              next("god-neighbour", [3, 5]),
            ),
            who: "folk",
            mood: "pleased",
            text: "Then I’ll tell you what will happen, Pharaoh. They’ll put up a third one, and it’ll look like you. I’ll try to stop them. I don’t suppose that I’ll try very hard.",
          },
          {
            t: "A god isn’t a kitchen.",
            does: all(follow(-6), next("god-neighbour", [3, 5])),
            who: "folk",
            mood: "hurt",
            text: "No, Pharaoh. But it was the kitchen that knew my little girl’s name.",
          },
        ],
      },
      {
        t: "Tell the temple to open its store, or I’ll open it.",
        unlike: "very devout",
        does: all(
          deed(
            "You made a temple go on feeding the people it had won",
            { bread: 2, justice: 2 },
            { priests: -3 },
          ),
          follow(8),
          next("god-neighbour", [3, 5]),
        ),
        who: "folk",
        mood: "pleased",
        text: "It opened this morning, Pharaoh. The priest served it out in person, looking as though every spoonful had been pulled out like a tooth. But it was hot, and there was enough.",
      },
    ],
  ),
  // They were told that their troubles would end.
  "god-fear": back(
    "now",
    "folk",
    "afraid",
    "My cousin’s baby has died, Pharaoh, at {city}. It’s the second one. We’ve done everything they said. We threw out {god}, and we learned all the words. Now they say that somebody must still be praying to {godHim} in secret, and they’re going from house to house to look. They’ve taken my grandmother’s little box. It had her teeth in it.",
    [
      {
        t: "It ends today. Nobody goes into a house to look for a god.",
        unlike: "harsh",
        does: all(
          deed("You stopped people from searching houses for somebody else’s god", { mercy: 3, justice: 2 }),
          follow(-10),
          (facts) => newPriest(facts.city, { 1: 0 }),
          next("god-neighbour", [3, 5]),
        ),
        who: "folk",
        mood: "calm",
        text: "Your soldiers came and stood in the lane, Pharaoh, and the ones who’d been searching went home. My grandmother has her box again. Then my cousin asked one of the soldiers, if it wasn’t because of the praying, what was it? He sat down on the step with her. He told her that his had died too.",
      },
      {
        t: "Send my doctor to your cousin.",
        unlike: "very harsh",
        does: all(
          deed("You sent your doctor where people had been told that it was a punishment", {
            mercy: 2,
            kin: 2,
          }),
          follow(-4),
          next("god-neighbour", [3, 5]),
        ),
        who: "folk",
        mood: "pleased",
        text: "The doctor looked at the baby’s milk jar, Pharaoh, and then at the well, and then at what’s built beside the well. We’re moving it. There are five other lanes with babies in them. All that time, nobody had looked at the well.",
      },
      {
        t: "Perhaps they’re right, and somebody is.",
        unlike: "gentle",
        does: all(
          deed(
            "You let people hunt for those who prayed to the old god",
            { mercy: -3, justice: -2, old: -2 },
            { folk: -5 },
          ),
          follow(6),
          next("god-neighbour", [3, 5]),
        ),
        who: "folk",
        mood: "afraid",
        text: "Yes, Pharaoh. I expect that they are. I’ll tell my grandmother to come and live with us, then, so that when they ask me I can say that she’s never alone.",
      },
    ],
  ),
  // It went as well as such a thing can.
  "god-feast": back(
    "now",
    "noble",
    "pleased",
    "We’ve had the first feast of {newGod}, Pharaoh, and I think that all of {city} was in the road. Something happened that nobody had planned. When they carried {newHim} past the old side door, the men stopped. They didn’t agree on it. They’ve carried {god} along there every year since they were boys, and that’s where {godHe} always had a rest. So {newGod} had a rest there too.",
    [
      {
        t: "What did the singers from {home} say?",
        does: next("god-neighbour", [3, 5]),
        who: "noble",
        text: "One of them asked what we were waiting for, Pharaoh, and nobody could tell him. Then a woman said that it was for the ones who used to come. He took off his hat. I think that he’s going to be all right here.",
      },
      {
        t: "Put a stone there, with {god}’s name on it.",
        cost: { stone: 1 },
        does: all(
          deed("You put up a stone for a god whose city had moved on", { gods: 1, old: 2, kin: 1 }),
          follow(5),
          next("god-neighbour", [3, 5]),
        ),
        who: "noble",
        text: "It’s only a small one, Pharaoh. People sit on it to do up their sandals. My father says that {god} wouldn’t mind, and that {godHe} had always been useful.",
      },
    ],
  ),
  // Other cities have heard that it can be done.
  "god-neighbour": (facts) => {
    const beside = [1, -1, 2, -2]
      .map((step) => facts.city + step)
      .find(
        (index) =>
          state.cities[index] && !state.cities[index].dead && index !== THEBES && homeOfGod(index) === index,
      );
    if (beside === undefined || homeOfGod(facts.city) !== facts.now) {
      return null;
    }
    const there = { city: beside, old: beside, now: facts.now, first: fillIn(facts, "{city}") };
    return line(
      there,
      "noble",
      "afraid",
      "I’ve come about what you let them do at {first}, Pharaoh. My people talk about nothing else. I had a man in my hall yesterday who wanted a wall moved, and when I said no, he told me that perhaps {god} was a false god too, and that they ought to see about it. I don’t think that he believes it. I think that he wants the wall moved. But I’d like to know where it stops.",
      [
        {
          t: "It stops when priests are worth keeping. See to yours.",
          does: (now) => {
            doDeed("You told a city that its priests would have to earn their place", {
              justice: 2,
              old: -1,
            });
            shiftFollowing(now.city, 10);
          },
          who: "noble",
          text: "I passed that on, Pharaoh. I’m told that the temple has mended its gate, and that somebody has been seen smiling. They’ve looked out a list of everybody they owe an apology to. It’s in two parts.",
        },
        {
          t: "It stops here. No other city will change its god while I live.",
          does: () =>
            doDeed("You swore that no other city would change its god", { old: 3, gods: 1, mercy: -1 }),
          who: "noble",
          mood: "pleased",
          text: "Then I’ll have that written up beside the gate, Pharaoh. I expect that somebody will ask why {first} was allowed. I’ll say that you were in a good mood.",
        },
        {
          t: "Why should it stop? Let them listen to whom they like.",
          does: (now) => {
            doDeed("You said that people could listen to any god they liked", {
              mercy: 1,
              truth: 1,
              old: -3,
            });
            shiftFollowing(now.city, -6);
            newcomersArrive(now.city, 12);
          },
          who: "noble",
          mood: "hurt",
          text: "I’ll tell them so, Pharaoh. My own wife has been humming something in the evenings. I’d been pretending that I hadn’t noticed.",
        },
      ].map((answer) => choice(there, answer)),
    );
  },

  // ---- Two gods in one temple
  "god-both": back(
    "old",
    "priest",
    "afraid",
    "It’s about the mornings, Pharaoh. A god has to be woken and washed at sunrise, and there’s only one sunrise. I go in to {god} at the same time as they go in to {newGod}, and there’s one corridor. Yesterday we met in the middle of it, each with a basin of water. Neither of us could step back, because one doesn’t step back in front of a god. We were there until noon.",
    [
      {
        t: "{god} first. {GodHe} was there before.",
        does: all(follow(6), newcomers(-4), next("god-married", [5, 8])),
        who: "priest",
        mood: "pleased",
        text: "Thank you, Pharaoh. I’ll try not to be slow about it. I’ll try quite hard.",
      },
      {
        t: "Take turns, a day each.",
        does: all(deed("You taught two temples to take turns", { justice: 2 }), next("god-married", [5, 8])),
        who: "priest",
        text: "We’ve begun, Pharaoh. On the days when it isn’t mine, I hold the towel. I hadn’t meant to. I was only standing there with nothing to do.",
      },
      {
        t: "Whoever feeds more people that week goes first.",
        unlike: "very devout",
        does: all(
          deed("You made two temples compete to feed people", { bread: 3, gods: -1 }, { folk: 3 }),
          next("god-married", [5, 8]),
        ),
        who: "priest",
        mood: "afraid",
        text: "They’ve bought a second pot already, Pharaoh. I’m told that it’s a very large one. I must go home at once. I’ve left somebody counting lentils.",
      },
    ],
  ),
  "god-married": back(
    "old",
    "noble",
    "pleased",
    "You’ll remember the two gods at {city}, Pharaoh, and the trouble about the corridor. The people have settled it. While the priests were arguing about the calendar, somebody told their children that {god} and {newGod} were cousins, and that {newGod} had come to stay after a bad harvest. Now everybody says it. There’s a story about a journey, and a borrowed boat. The priests have asked me where it’s written.",
    [
      {
        t: "Then write it down, so that it is.",
        unlike: "very doubting",
        does: all(
          deed("You had a story written that made two gods cousins", { gods: 2, kin: 2, truth: -1 }),
          follow(10),
          newcomers(-14),
        ),
        who: "noble",
        text: "It’s been written, Pharaoh, and put in the oldest jar we could find. Both of the priests helped. They only quarrelled once, over which of the cousins had owned the boat.",
      },
      {
        t: "Do you believe it?",
        who: "noble",
        text: "My grandson asked me that, Pharaoh. I told him that I’d never met either of them, but that I’d known a good many cousins, and that it sounded very likely.",
      },
    ],
  ),

  // ---- The city was told no
  "god-hidden": back(
    "old",
    "noble",
    "afraid",
    "They all come to {god}’s temple now, Pharaoh, as you ordered. It’s full. I ought to be pleased. But I stood at the back last week, and I noticed that everybody has a hand closed. So I asked a boy to show me. There was a bead in it, with {newGod}’s sign. They hold it while they’re singing to {god}, every one of them. {priest} thinks that they’ve come back.",
    [
      {
        t: "Say nothing about it, to {him} or to them.",
        unlike: "harsh",
        does: all(deed("You let people keep what was in their hands", { mercy: 3, kin: 1 }), follow(3)),
        who: "noble",
        mood: "pleased",
        text: "I gave the boy his bead back, Pharaoh. He asked me whether I’d like one. I’m afraid that I’ve got it here.",
      },
      {
        t: "Collect the beads.",
        unlike: "very gentle, very devout",
        does: all(
          deed(
            "You had people’s hands opened in the middle of a hymn",
            { mercy: -3, gods: -1 },
            { folk: -3 },
          ),
          follow(-8),
        ),
        who: "noble",
        mood: "hurt",
        text: "We’ve filled two baskets, Pharaoh. Nobody resisted. This week I looked again, and they all still had one hand closed. There was nothing in it. I made them show me, and there was nothing in it at all.",
      },
      {
        t: "{priest} ought to know. Tell {him}.",
        does: all(deed("You told a priest what the people were hiding", { truth: 2 }), follow(6)),
        who: "noble",
        text: "{He} already knew, Pharaoh. {He} said that you can hear it, when somebody’s singing round something. Next morning {he} told them that their hands must be tired, and that they could put whatever it was on the step while they sang, and {he} wouldn’t look. The step was covered.",
      },
    ],
  ),
  "god-fed": back(
    "old",
    "priest",
    "calm",
    "You asked to hear about the hall, Pharaoh. We’ve fed three hundred people there on every tenth day. In the beginning they ate, and thanked me, and went back to {newGod} to sing. I minded that a good deal. Then a woman stayed to wash the cups. She told me that she’d never been past the gate before. She’d thought that somebody would stop her. She’s fifty. I asked her who’d told her that, and she said, “You did.”",
    [
      {
        t: "Had you?",
        does: follow(10),
        who: "priest",
        mood: "hurt",
        text: "I don’t remember it, Pharaoh, and that’s what I can’t get past. I’ve taken the gate off. The carpenter thinks that it’s being mended.",
      },
      {
        t: "And do they still want {newGod}?",
        does: all(follow(4), newcomers(-6)),
        who: "priest",
        text: "Some of them do, Pharaoh. The singer comes to supper as well, now. We don’t discuss it. Last time, we found out that we both know the same song about the river, only that the names in it are different.",
      },
    ],
  ),

  // ---- What became of the priest
  "priest-new": back(
    "old",
    "priest",
    "hurt",
    "I’m {newName}, Pharaoh. You gave me {god}’s temple at {city}, after {priest}. I’ve been there since the new moon, and I’ve opened the gate every morning, and nobody has come in. They look at me as though I were the same person in a different robe. I went to see {victim}. She was very civil. She asked me what I’d have done, if I’d been there that night and had known. I’ve been awake ever since.",
    [
      {
        t: "What would you have done?",
        who: "priest",
        text: "I’d like to say that I’d have come to you, Pharaoh. But I was a junior at another temple for nine years. There were things that I noticed there, and I told myself that somebody older must have noticed them too.",
        opts: [
          {
            t: "Go back and tell {victim} that.",
            unlike: "very guarded",
            does: all(
              deed("You told a new priest to be honest with the person who’d been hurt", {
                truth: 3,
                justice: 1,
              }),
              follow(14),
              newcomers(-8),
              next("priest-quarry", [5, 8]),
            ),
            who: "priest",
            mood: "calm",
            text: "I told her, Pharaoh. She thought about it, and then she gave me a cloth and showed me which corner of the floor never dries. She hasn’t forgiven anybody. But she’s told people that I’m the one who said it, and there were four of them at the gate this morning.",
          },
          {
            t: "Don’t tell anybody else that. They need somebody who’s sure.",
            does: all(follow(-3), next("priest-quarry", [5, 8])),
            who: "priest",
            mood: "hurt",
            text: "Yes, Pharaoh. I’ll be sure, then. {priest} always was, they tell me.",
          },
        ],
      },
      {
        t: "Open the temple’s store to them, and wait.",
        unlike: "very grasping",
        cost: { grain: 4 },
        does: all(
          deed("You fed a city that had stopped trusting its temple", { bread: 2 }),
          follow(9),
          next("priest-quarry", [5, 8]),
        ),
        who: "priest",
        text: "I’ll stand at the door and give it out with my own hands, Pharaoh. I won’t mention the god. If they ask me who it’s from, I’ll have to think of something.",
      },
    ],
  ),
  "priest-quarry": back(
    "old",
    "singer",
    "calm",
    "I asked to be brought here, Pharaoh, and I didn’t think that you’d agree. You won’t remember my face, I expect. I was the priest at {city}. I’ve cut stone for most of a year now. I haven’t come to ask you for anything. The block that I’m working on is for a temple, and there’ll be a hollow behind it, where nobody will ever look. I’d like to write her name there. {victim}’s, and what I did. I thought that I should ask first.",
    [
      {
        t: "Write it on the front, where people can read it.",
        unlike: "very guarded",
        does: deed("You let a guilty priest carve what they’d done where everybody could see it", {
          truth: 3,
          justice: 1,
        }),
        who: "singer",
        mood: "afraid",
        text: "On the front, Pharaoh. Yes. I asked for the back because I was still being careful. I hadn’t noticed that until you said it.",
      },
      {
        t: "Write it at the back, then. The god will know.",
        unlike: "very harsh",
        does: deed("You let a guilty priest carve the truth where only a god would see it", {
          mercy: 2,
          gods: 1,
        }),
        who: "singer",
        text: "That’s what frightens me about it, Pharaoh. I used to tell people that so easily.",
      },
      {
        t: "You’ve no right to her name.",
        does: deed("You didn’t let a guilty priest use a name", { justice: 2, mercy: -1 }),
        who: "singer",
        mood: "hurt",
        text: "No, Pharaoh. I’ll leave it empty. I’ll know what isn’t there.",
      },
    ],
  ),
  "priest-innocent": back(
    "old",
    "noble",
    "afraid",
    (facts) =>
      facts.truth === "framed"
        ? "It’s about {priest}, whom you sent to the quarries, Pharaoh. One of the singers from {home} has been taken ill, and thinks that it’s a judgement, and has told me everything. {priest} did nothing. They wanted the temple, so they found a woman who was grieving and gave her somebody to hate. I’ve sent the fastest boat I have. I thought that you should hear it from me before you hear it from the boat."
        : "It’s about {priest}, whom you sent to the quarries, Pharaoh. Somebody walked into my hall this morning and lay down flat on the floor. It was {helper}. {priest} knew all along who’d done it, and said nothing, and went. The poor child can’t eat. I’ve sent the fastest boat I have. I thought that you should hear it from me before you hear it from the boat.",
    [
      {
        t: "I’ll go to the quay myself, and meet {him}.",
        unlike: "guarded",
        does: all(
          deed(
            "You went to the quay to meet a priest whom you had punished for nothing",
            { truth: 3, justice: 2 },
            { priests: 8 },
          ),
          follow(12),
          newcomers(-18),
          priestReturns,
        ),
        who: "singer",
        mood: "calm",
        text: "You needn’t say it, Pharaoh. I’ve had a long time to think about what I’d want you to say, and by the end it was very eloquent, and I find that I’d sooner sit down. Look at my hands, though. I’ve washed a god with these for thirty years, and now I’d scratch {godHim}.",
      },
      {
        t: "Bring {him} home quietly, and give {him} back the temple.",
        does: all(
          deed("You quietly gave a temple back to somebody you’d wronged", { justice: 1 }, { priests: 2 }),
          follow(4),
          priestReturns,
        ),
        who: "noble",
        mood: "hurt",
        text: "{He} came in after dark, as you wanted, Pharaoh. In the morning {he} opened the gate as usual. An old man asked where {he}’d been, and {he} said, “Cutting stone.” The old man said that he hoped it had been interesting.",
      },
      {
        t: "Leave it. The city’s been quiet since then.",
        unlike: "open",
        does: all(
          () => recordDeed("lie"),
          deed(
            "You left somebody innocent in the quarries",
            { justice: -3, truth: -3, mercy: -2 },
            { priests: -8 },
          ),
          follow(-6),
        ),
        who: "noble",
        mood: "afraid",
        text: "But the boat has gone, Pharaoh. I’ll have to send another one after it, to tell them to stop. I’m sorry. I just want to be certain that I heard you.",
      },
    ],
  ),
  "priest-cleared": back(
    "old",
    "priest",
    "calm",
    "I’m still at {city}, Pharaoh, and I thought that I ought to tell you how it’s been. For the first month nobody spoke to me. I found things on the step in the mornings, and they weren’t offerings. Then one of them went down the river to buy a goat, and in the next city he heard children singing that song about me. Only it wasn’t about me. It was about the priest there. It had the same verses, with another name.",
    [
      {
        t: "What did he do when he got home?",
        who: "priest",
        mood: "pleased",
        text: "He sang it, Pharaoh, in the middle of the market, with the other priest’s name in it. He told me that it went quiet from the front to the back. Then {victim} came to my door. We didn’t know what to say, either of us, so we did the floor.",
        opts: [
          {
            t: "And the priest in that other city?",
            unlike: "very guarded",
            does: all(
              deed(
                "You sent word to save another priest from the same lie",
                { justice: 2, truth: 2 },
                { priests: 6 },
              ),
              follow(14),
            ),
            who: "priest",
            text: "I went, Pharaoh, on the same boat as the goat. I stood next to him at his own gate until they’d finished shouting. It’s easier when there are two of you. I wish that somebody had told me so before.",
          },
          {
            t: "I’m glad that I believed you.",
            does: follow(10),
            who: "priest",
            mood: "pleased",
            text: "So was I, Pharaoh. There was a night when it was only you and the god, and I wasn’t certain of the god.",
          },
        ],
      },
    ],
  ),
  "priest-again": back(
    "old",
    "noble",
    "angry",
    (facts) =>
      facts.truth === "guilty"
        ? "You told us to keep {priest}, Pharaoh, and we did. I have to tell you that there’s been another one. It’s a girl this time, and she’s alive, but only because her brother can swim. {priest} said to her, in front of witnesses, “Whom will you tell? I’ve already been to the pharaoh.” I’ve brought the witnesses. They don’t want to come in. They say that they don’t see what for."
        : "You told us to keep {priest}, Pharaoh, and we did. But it was {helper} who’d done it, and now everybody knows. They found the poor child crying in the store. {priest} stood in front of the door and wouldn’t move. I got there in time. I don’t want to say what I was in time for. They’re asking why you didn’t tell us, and I’d like to know whether you knew.",
    [
      {
        t: "I was wrong. Bring them in, and let me say it to them.",
        unlike: "guarded",
        does: (facts) => {
          doDeed("You told people to their faces that you’d been wrong", { truth: 3, justice: 2 });
          shiftFollowing(facts.city, 6);
          if (facts.truth === "guilty") {
            newPriest(facts.city, { 1: 1, 3: 1 });
          }
        },
        who: "noble",
        mood: "calm",
        text: (facts) =>
          facts.truth === "guilty"
            ? "They stood by the door, Pharaoh, and wouldn’t sit. {victim} was with them. When you’d finished, she asked you to say it again, because her sister’s deaf. {priest} has been taken south in a boat with no window. They’ll take somebody new, she says, if they can look at the person first."
            : "They heard you, Pharaoh. {victim} asked to see the child, and I was afraid of what she’d do. She looked for a long time. She said, “How old are you?” Then she took off her shawl. {priest} was the one who wept.",
      },
      {
        t: "The city has its orders. Send them home.",
        unlike: "very devout, generous, open",
        does: all(
          () => recordDeed("robbers"),
          deed(
            "You sent people away who had come to tell you about a priest",
            { justice: -3, truth: -2 },
            { folk: -5 },
          ),
          follow(-22),
          (facts) => newcomersArrive(facts.city, 30),
        ),
        who: "noble",
        mood: "hurt",
        text: "They’ve gone, Pharaoh. They didn’t go home. They went to {home}, on foot, to ask for the singers back. I saw them on the river road, and I must tell you that some of my own household were with them.",
      },
    ],
  ),
  "priest-child": back(
    "old",
    "priest",
    "calm",
    "I’ve come about {helper}, Pharaoh. You remember what you did for us. I’ve told nobody, and I’ve been watching. The child doesn’t sleep, and gives away every supper, and has begun going to {victim}’s house to carry her water. She thinks that it’s kindness. She said to me, “At least there’s one good soul in that temple.” I went outside. I think that one of us has to tell her, and I don’t know whether it’s a cruelty or the opposite.",
    [
      {
        t: "The child must tell her, with you beside them.",
        unlike: "very guarded",
        does: all(
          deed("You had the truth told to the one it belonged to", { truth: 3, mercy: 1 }),
          follow(8),
        ),
        who: "priest",
        mood: "hurt",
        text: "It’s been done, Pharaoh. She put down the jug. She said nothing until it was dark, and then she said, “You’ll come tomorrow as well.” I don’t know if it’s a punishment. I don’t think that she knows. The child went at sunrise.",
      },
      {
        t: "Let her have the kindness. It’s real.",
        unlike: "very harsh, very open",
        does: all(
          deed("You let a grieving woman keep a kindness, and not the reason for it", {
            mercy: 2,
            truth: -2,
          }),
        ),
        who: "priest",
        text: "It is real, Pharaoh. I’ll hold on to that. I only wish she wouldn’t thank me for it.",
      },
    ],
  ),
});
