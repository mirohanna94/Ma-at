// What comes back from the palace staff and from people you sent away, months after you decided it.
import { clamp } from "../lib/maths.js";
import { note, recordDeed } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { nameOfPost } from "../rules/people-names.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { STAFF } from "../text/staff.js";

const STILL_PLOTTING = 15;
const BREAD = 3;

const say = (t, mood, text, effect, more = {}) => ({
  t,
  ...more,
  f: () => {
    if (effect) {
      effect();
    }
    return { mood, text, ...(more.then && { opts: more.then }) };
  },
});
const costs = (of, size) => ({ sub: "Costs " + size + " " + of, ok: () => state[of] >= size });

// The servant this was about, if they still work here.
const servantIn = ({ job, name }) => {
  const servant = state.staff && state.staff[job];
  return servant && servant.n === name ? servant : null;
};
const warm = (servant, change) => (servant.L = clamp(servant.L + change, 0, 100));
const loosenPlot = (faction, share) => (state.fac[faction].plot *= share);

onLater({
  breadSentHome(facts) {
    const servant = servantIn(facts);
    if (!servant || state.cities[servant.home].dead) {
      return null;
    }
    const { home } = servant;
    const { noble } = state.cities[home];
    const { n: city } = CITIES[home];
    const { family } = STAFF[facts.job];
    const who = "staff" + facts.job;
    if (noble.greed > 0.5) {
      return {
        who,
        mood: "hurt",
        text:
          "I’ve put off telling you this, Pharaoh. The bread that you sent to my " +
          family +
          " never came. The boat was stopped at the quay in " +
          city +
          ", because " +
          noble.n +
          "’s people said that it had to be counted first. That was months ago, and they say that they’re still counting it.",
        opts: [
          say(
            "Then I’ll send it again, with one of my own guards on the boat.",
            "pleased",
            "It came, Pharaoh. My " +
              family +
              " wrote to me on the same day. The guard stood on the quay and called out every name, and he handed it over himself, and nobody dared to count anything.",
            () => {
              state.grain -= BREAD;
              warm(servant, 20);
            },
            costs("grain", BREAD),
          ),
          say(
            "I’ll ask " + noble.n + " where it went.",
            "afraid",
            "It turned up the next morning, Pharaoh, all of it, and nobody in " +
              city +
              " can explain where it had been. I’m grateful to you. But I’m a little afraid for my " +
              family +
              " now, because " +
              noble.n +
              " knows who told you.",
            () => {
              warm(servant, 10);
              state.cities[home].bond = clamp(state.cities[home].bond - 6, 0, 100);
              pleaseCity(home, 5);
              doDeed("You made the leader of " + city + " give back stolen bread", { justice: 2 });
            },
          ),
          say(
            "I sent it. I can’t do more than that.",
            "hurt",
            "No, Pharaoh. I only thought that you’d want to know that it hadn’t come.",
            () => warm(servant, -15),
          ),
        ],
      };
    }
    return {
      who,
      mood: "pleased",
      text:
        "The bread came, Pharaoh. My " +
        family +
        " kept half of the grain back to plant it, and gave some of the rest to the people next door, because they’ve got a new baby. They’ve called the baby after you. I thought that somebody ought to warn you.",
      opts: [
        say(
          "Send the baby something from me.",
          "pleased",
          "I’ll take it there myself when I next go home, Pharaoh. They won’t believe me when I tell them who it’s from, so I might ask you to put your seal on it.",
          () => {
            state.gold -= 1;
            warm(servant, 12);
            pleaseCity(home, 8);
          },
          costs("gold", 1),
        ),
        say(
          "I’m glad that it helped.",
          "calm",
          "It did, Pharaoh. I sleep better than I have for a year, and I’m told that my work is better for it too.",
          () => warm(servant, 5),
        ),
      ],
    };
  },

  breadIsBurnt(facts) {
    const servant = servantIn(facts);
    const plotters = state.fac[facts.faction];
    if (!servant || plotters.plot < STILL_PLOTTING) {
      return null;
    }
    return {
      who: "staff" + facts.job,
      mood: "afraid",
      text: "I’m sorry to disturb you, Pharaoh. I only came to say that the bread is burnt.",
      opts: [
        say(
          "Where is he now?",
          "afraid",
          "He’s in the yard behind the kitchen, Pharaoh. He keeps looking at the gate, so I think that he’s waiting for somebody. If you wait too, you might get both of them. But if he’s seen me come up here, he won’t stay for long.",
          null,
          {
            then: [
              say(
                "Take him now.",
                "calm",
                "They’ve got him, Pharaoh. He hasn’t said anything yet about who sent him, but he had a drawing of this floor of the palace inside his sandal, with your room marked on it.",
                () => {
                  loosenPlot(facts.faction, 0.6);
                  warm(servant, 5);
                },
              ),
              {
                t: "Wait, and see who comes.",
                f: () => {
                  warm(servant, 5);
                  if (random() < 0.6) {
                    loosenPlot(facts.faction, 0.3);
                    plotters.exposed = 1;
                    return {
                      mood: "pleased",
                      text: "Somebody came, Pharaoh, just before the lamps were lit, and the guards took the two of them together with the money still in their hands. I’ve been carrying the same tray round that yard since noon.",
                    };
                  }
                  plotters.plot += 5;
                  return {
                    mood: "hurt",
                    text: "Nobody came, Pharaoh. He got tired of waiting, and he went out over the wall before the guards could reach him. I’m sorry. I ought to have told you to take him when we could.",
                  };
                },
              },
            ],
          },
        ),
        say(
          "Then bake some more.",
          "afraid",
          "Pharaoh, I mean that the bread is burnt. You asked me to tell you if it was. ... I think that he’s gone now. I heard the gate.",
          () => (plotters.plot += 3),
        ),
      ],
    };
  },

  kitchenBoy() {
    return {
      who: "vizier",
      mood: "calm",
      text: "The boy who took the ring is at the gate with his mother, Pharaoh. He’s grown since you sent him home. She says that he’s hardly slept since it happened, and that he wants to come back and work here, so that he can make up for it.",
      opts: [
        say(
          "Then let him come back. Has he still got to scrub the pots?",
          "pleased",
          "He asked for the pots himself, Pharaoh. The rest of the kitchen didn’t speak to him for the first morning, and then somebody gave him a honey cake, and I think that it’s going to be all right.",
          () => doDeed("You took the kitchen boy back", { mercy: 1, bread: 1 }),
        ),
        say(
          "Tell him that he has nothing to make up for.",
          "calm",
          "I told him that it came from you, Pharaoh, in just those words. His mother thanked me. He asked me if you were sure, and I said that you were.",
          () => doDeed("You told the kitchen boy that he wasn’t to blame", { mercy: 1, truth: 1 }),
        ),
        say(
          "I don’t want him near my food.",
          "hurt",
          "I understand that, Pharaoh. I’ll find him something to do at the harbour, if you don’t object. I’d rather not send them away with nothing.",
        ),
      ],
    };
  },

  kitchenBoysMother() {
    return {
      who: "vizier",
      mood: "hurt",
      text: "There’s a woman sitting outside the gate, Pharaoh. She’s been there since the new moon. She doesn’t shout and she doesn’t ask for anything. She’s the mother of the boy from the kitchen. The guards have to walk round her, and they’d like to know if they should move her.",
      opts: [
        say(
          "I’ll go down to her.",
          "hurt",
          "She looked at you for a long time, Pharaoh, and then she told you his name, and she went home. I’d never asked what he was called. I’ve written it down now.",
          () => doDeed("You went down to the kitchen boy’s mother", { mercy: 2, truth: 1 }),
        ),
        say(
          "Leave her there. She has the right to sit where she likes.",
          "hurt",
          "She’s still there, Pharaoh, and there are others with her now. They bring her food. People coming to court have started to use the other gate.",
          () => doDeed("You let the kitchen boy’s mother sit at your gate", { mercy: -1 }),
        ),
        say(
          "Have her taken home.",
          "hurt",
          "It took four of them to carry her, Pharaoh, and the whole street came out to watch. She never said a word. I think that it would have been better if she had.",
          () => doDeed("You had the kitchen boy’s mother carried away", { mercy: -2, justice: -1 }),
        ),
      ],
    };
  },

  tastersWage({ name }) {
    if (!state.taster || state.taster.n !== name) {
      return null;
    }
    return {
      who: "vizier",
      mood: "calm",
      text:
        name +
        " has asked me for something, Pharaoh. It isn’t more money. It’s to have it written down that if the food is ever bad, the wage goes on being paid to a sister in Memphis, who can’t walk. I said that I’d have to ask you.",
      opts: [
        say(
          "Write it down, and I’ll put my seal on it.",
          "pleased",
          name +
            " can’t read, Pharaoh, so I read it aloud, and I was asked to read it again. Then it was folded up very small and put away. You’re well thought of in your own kitchen tonight.",
          () => doDeed("You promised to look after your taster’s sister", { kin: 2, mercy: 1 }),
        ),
        say(
          "The wage is for tasting. When the tasting stops, so does the wage.",
          "hurt",
          "I’ll say so, Pharaoh. I don’t think that there’ll be any complaint. " +
            name +
            " told me beforehand that you’d probably say no.",
          () => doDeed("You refused to look after your taster’s sister", { kin: -1, mercy: -1 }),
        ),
      ],
    };
  },

  forgivenPlotter({ post, name, faction }) {
    if (nameOfPost(post) !== name) {
      return null;
    }
    return {
      who: post,
      mood: "afraid",
      text: "Two of them came back to my house last night, Pharaoh. They don’t know that I’ve spoken to you. I let them in and gave them wine as I always did, because I thought that you might want to know what they’re saying now.",
      opts: [
        say(
          "Go on meeting them, and tell me everything they say.",
          "afraid",
          "I’ll do it, Pharaoh. They want to know when you’ll next be on the river, so I’m going to tell them the wrong day. After that I don’t think that I’ll be asked again, so I hope that it’s worth something to you.",
          () => {
            loosenPlot(faction, 0.4);
            doDeed("You trusted somebody you had forgiven", { truth: 1 });
          },
        ),
        say(
          "Shut your door to them. It’s too dangerous for you.",
          "pleased",
          "I’d hoped that you’d say that, Pharaoh, though I’d have done the other thing if you’d asked me to. My children will be glad to have me to themselves in the evenings.",
          () => {
            loosenPlot(faction, 0.8);
            doDeed("You kept somebody you had forgiven out of danger", { mercy: 1, kin: 2 });
          },
        ),
      ],
    };
  },

  whoAccusedThem({ post, name }) {
    if (nameOfPost(post) !== name) {
      return null;
    }
    return {
      who: post,
      mood: "calm",
      text: "I’ve found out who it was that spoke to you about me, Pharaoh, before you had my house searched. It was my sister’s husband. He wanted my place, and he thought that you’d give it to somebody in the family. He’s been eating at my table twice a week since then.",
      opts: [
        say(
          "What would you like me to do with him?",
          "calm",
          "Nothing, Pharaoh. I’ve told him that I know. He still comes to supper, because my sister would be upset if he didn’t, and he can’t look at me, and I pass him the bread. I find that I don’t need any more than that.",
          () => doDeed("You asked somebody you had wronged what they wanted", { justice: 2 }),
        ),
        say(
          "He lied to me. I’ll have him sent to the quarries.",
          "afraid",
          "I’d rather that you didn’t, Pharaoh. He has small children, and I’d be the one who had to tell them. ... But it’s for you to decide, and I’ll see that he’s ready when they come.",
          () => doDeed("You sent a liar to the quarries", { truth: 1, justice: 1, mercy: -2 }),
          { unlike: "very gentle" },
        ),
      ],
    };
  },

  askTheLastOne({ post, name, next }) {
    if (nameOfPost(post) !== next) {
      return null;
    }
    return {
      who: post,
      mood: "hurt",
      text:
        "I have a difficulty, Pharaoh. " +
        name +
        ", who did this work before me, kept most of it in the head and hardly wrote anything down. I went to the house to ask about it. I was given very good beer, and I was told that it was all quite simple, and that I’d soon pick it up.",
      opts: [
        say(
          "Ask " + name + " to come back for a month and show you. I’ll pay for it.",
          "pleased",
          "It’s been a very long month, Pharaoh, and I’ve heard a great deal about how it ought to be done. But I know where everything is now. At the end of it " +
            name +
            " wished me luck, and I believe it was meant.",
          () => {
            state.gold -= 1;
            doDeed("You asked " + name + " for help after sending them away", { justice: 1, old: 1 });
          },
          costs("gold", 1),
        ),
        say(
          "Then you’ll have to work it out for yourself.",
          "calm",
          "I will, Pharaoh. I’ve begun writing it all down as I go, so that whoever comes after me won’t have to drink that much beer.",
        ),
      ],
    };
  },

  letterFromExile({ name, guilty, faction }) {
    if (guilty && faction) {
      return {
        who: "vizier",
        mood: "afraid",
        text:
          "A trader from Byblos has seen " +
          name +
          " there, Pharaoh. You sent " +
          name +
          " out of Egypt with nothing, and he says that there’s a large house now, with servants in it, and that ships from the Delta tie up in front of the door. Somebody here must be paying for it.",
        opts: [
          say(
            "Pay the trader to find out who it is.",
            "calm",
            "He’s brought back a list of the ships, Pharaoh, and he says that the same three come every month. I’ve had a word with the captains. There’ll be nobody to pay for that house now, and I expect that it will soon be for sale.",
            () => {
              state.gold -= 2;
              loosenPlot(faction, 0.4);
            },
            costs("gold", 2),
          ),
          say(
            "Let them spend their money in Byblos, if they like.",
            "hurt",
            "As you say, Pharaoh. I’d only remind you that nobody pays for a house like that because they’re fond of somebody. They pay for it because they expect to get something back.",
            () => (state.fac[faction].plot += 8),
          ),
        ],
      };
    }
    return {
      who: "vizier",
      mood: "calm",
      text:
        "There’s a letter for you from " +
        name +
        ", whom you sent out of Egypt. It says: “I’m alive, and I’m in Byblos, where I teach a merchant’s children to count. They’re good children. It rains here nearly every day, and nobody can tell me why. I’m not asking for anything. I only wanted somebody in Egypt to know where I am.”",
      opts: [
        say(
          "Write back, and say that it’s time to come home.",
          "pleased",
          name +
            " got off the boat this morning, Pharaoh, and knelt down, and picked up a handful of mud from the bank and wouldn’t let go of it. I pretended to be looking at the sails.",
          () => {
            doDeed("You let " + name + " come home", { mercy: 3, kin: 1 });
            note(name + " came home to Egypt.", "good");
          },
          { unlike: "very harsh" },
        ),
        say(
          "Answer it, and send some news from here.",
          "calm",
          "I’ve sent it, Pharaoh, and I put in a little about who has married whom. I thought that it was what I’d want to hear, if it was me.",
          () => doDeed("You answered a letter from " + name, { mercy: 1 }),
        ),
        say(
          "Don’t answer it.",
          "hurt",
          "No, Pharaoh. I’ll keep it with the others, in case you change your mind.",
          () => doDeed("You left a letter from " + name + " unanswered", { mercy: -1 }),
        ),
      ],
    };
  },

  familyWantsTheBody({ name }) {
    return {
      who: "vizier",
      mood: "hurt",
      text:
        "The daughter of " +
        name +
        " is outside, Pharaoh. She hasn’t come to say that you were wrong. She’s asking to be allowed to bury what there is, with the name written over it, because without a name there’s nothing for the gods to call. I couldn’t give her an answer.",
      opts: [
        say(
          "Let her do it, and let her write the name.",
          "calm",
          "She’d brought a painter with her, Pharaoh, in case you said yes, and he’d been standing behind the wall the whole time. She asked me to tell you that she’ll remember this as well as the other thing.",
          () =>
            doDeed("You let the family of " + name + " bury them with their name", {
              mercy: 2,
              gods: 1,
              kin: 2,
            }),
        ),
        say(
          "She can have the body, but not the name.",
          "hurt",
          "I told her, Pharaoh. She was quiet for a while, and then she said that everybody in her street knows whose it is, and that they’ll say it aloud whenever they go past.",
          () => doDeed("You took away the name of " + name, { mercy: -1, gods: -1, kin: -2 }),
          { unlike: "very devout" },
        ),
      ],
    };
  },

  theyWereInnocent({ name }) {
    return {
      who: "vizier",
      mood: "hurt",
      text:
        "I have to tell you something about " +
        name +
        ", Pharaoh. A man has died in Memphis, and before he died he sent for a priest. He’d borrowed a good deal of money from " +
        name +
        ", and he spread some stories so that he wouldn’t have to pay it back. None of it was ever true.",
      opts: [
        say(
          "Say it aloud in the great court, and give the family back their house.",
          "calm",
          "It was very quiet while I read it out, Pharaoh. I don’t think that anybody there had ever heard a pharaoh admit to being wrong. The family have taken the house. They didn’t thank me, and I didn’t expect them to.",
          () => {
            state.gold -= 2;
            doDeed("You said aloud that " + name + " had been innocent", { truth: 3, justice: 2 });
            note("You cleared the name of " + name + ".", "good");
          },
          { ...costs("gold", 2), unlike: "very guarded" },
        ),
        say(
          "Who else knows about this?",
          "afraid",
          "The priest does, and I do, Pharaoh, and now so do you. The family don’t know yet. I was going to go there this evening, unless you tell me not to.",
          null,
          {
            then: [
              say(
                "Go to them this evening, and tell them.",
                "hurt",
                "I went, Pharaoh. They already knew that it wasn’t true, of course. They’d always known it. They wanted to know whether you did.",
                () => doDeed("You had the family of " + name + " told the truth", { truth: 2, mercy: 1 }),
              ),
              say(
                "Then it stays between the three of us.",
                "hurt",
                "Yes, Pharaoh. I’ll speak to the priest. I ought to say that I liked " +
                  name +
                  ", and that I won’t find this easy.",
                () => {
                  recordDeed("lie");
                  state.fac.priests.L = clamp(state.fac.priests.L - 6, 0, 100);
                },
                { unlike: "open" },
              ),
            ],
          },
        ),
      ],
    };
  },
});

// Called when somebody is sent away. What is heard of them later depends on whether they had done anything.
export function rememberSentAway({ name, fate, guilty, post, faction }) {
  if (fate === "dismiss") {
    if (post) {
      comeBackLater("askTheLastOne", [1, 2], { post, name, next: nameOfPost(post) });
    }
  } else if (fate === "exile") {
    comeBackLater("letterFromExile", [3, 9], { name, guilty, faction });
  } else if (guilty) {
    comeBackLater("familyWantsTheBody", [1, 1], { name });
  } else {
    comeBackLater("theyWereInnocent", [3, 9], { name });
  }
}
