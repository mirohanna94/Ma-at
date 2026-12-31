// Going out at night in disguise.
import { ask, enough } from "./asking.js";
import { hearLater } from "./hear-later.js";
import { recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { catchIllness } from "../rules/doctor.js";
import { FACTION_LEADER, FACTIONS } from "../rules/factions.js";
import { answer } from "../rules/family.js";
import { cheerEveryone } from "../rules/moods.js";
import { deedPullsKing } from "../rules/nature.js";
import { nameOfPost } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { reignEnds } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { angriestCity } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";

function nightWalk() {
  state.out = 1;
  state.nights = (state.nights || 0) + 1;
  const danger = 0.025 + state.nights * 0.03 + (state.king.nick ? 0.01 : 0);
  const chance = random();
  const places = [
    {
      t: "The beer house by the harbour.",
      k: "beer",
    },
    {
      t: "The bakers, since they’re up before anybody else.",
      k: "bread",
    },
    {
      t: "The stonecutters’ village.",
      k: "stone",
    },
    {
      t: "I’ve changed my mind.",
      k: "",
    },
  ];
  return {
    who: "eyes",
    mood: "afraid",
    text:
      state.nights > 3
        ? "You want to go out again, Pharaoh? I ought to tell you that people have begun to talk about a stranger who comes at night, and asks a great many questions, and pays for everybody’s beer. I can get you there. I’m less sure every time that I can get you back."
        : pick([
            "I’ve found you a cloak, Pharaoh, and I’m sorry about the smell. It belonged to a man who sold eels. He was very pleased with what I gave him for it, and he asked me whether my friend would like the basket as well. Where are we going?",
            "You’ll need to take off your rings, Pharaoh, and the other one as well, that you’ve forgotten about. And try to walk as though your feet hurt. You walk like somebody who’s never had to get out of anybody’s way.",
          ]),
    opts: places.map((item) => ({
      t: item.t,
      f: () => {
        if (item.k) {
          return nightChoices2(item.k);
        }
        state.nights--;
        return null;
      },
    })),
  };
  function nightChoices2(place) {
    deedPullsKing("disguised");
    if (chance < danger * 0.16) {
      state.nights = 0;
      reignEnds("night");
      return null;
    }
    if (chance < danger * 0.5) {
      if (!catchIllness("wound")) {
        state.king.left -= 2;
      }
      state.king.left -= 2;
      state.king.hurt = 1;
      hearLater("night-thief", [1, 3]);
      return {
        who: "eyes",
        mood: "afraid",
        text: "Don’t try to move, Pharaoh. He only wanted your purse, and he never knew who you were, and he’s gone. Put your hand here and press, and go on pressing even if it hurts. We’ll say that you fell in the garden. I’ll go and break something in the garden, so that it’ll be true.",
      };
    }
    if (chance < danger) {
      const safe = state.cities[angriestCity()].folk > 34;
      if (safe) {
        cheerEveryone(5);
      } else {
        cheerEveryone(-3);
      }
      return {
        who: "folk",
        mood: safe ? "pleased" : "angry",
        text: safe
          ? "I know those hands. My brother carved them on the wall of the temple, forty feet high, and I held the ladder for him. No, please don’t get up. I won’t say anything to the others. I’ll tell them that you’re my cousin. Have you had anything to eat?"
          : (state.king.f ? "You’re her. You’re HER." : "You’re him. You’re HIM.") +
            " You put on a dead man’s cloak and came down here to have a look at us. Well, have a look, then. This is the bread. My children had half of this each today, and they left some of it for me, and they said that they were full.",
        opts: safe
          ? [
              ask(
                "What did your brother say about them?",
                "He said that nobody has hands like that, and that they’d told him to make them stronger. He put in the crooked finger, though, on the left one. He said that he’d noticed it when you went past in a procession. They never spotted it, and he used to go and look at it on his day off.",
                { mood: "pleased" },
              ),
              enough("I’d be glad of some supper, cousin."),
            ]
          : [
              ask(
                "You’re right. I came to look, and I’m looking.",
                "Then sit down where I can see you. I’ve been shouting at you in my head for a year, and I’d got it all worked out, and you weren’t supposed to agree with me. You’d better have some of this. No, take it. I want to be able to say that you’ve eaten it.",
                { does: () => cheerEveryone(2) },
              ),
              ask(
                "I’ll have bread sent to this street tomorrow.",
                "To this street, yes. And what about the next one? They haven’t got anybody who’d know you by your hands.",
                {
                  sub: "Costs 4 grain",
                  ok: () => state.grain >= 4,
                  mood: "hurt",
                  does: () => {
                    state.grain -= 4;
                    cheerEveryone(3);
                    recordDeed("fed", 1);
                    hearLater("night-street", [2, 4]);
                  },
                  unlike: "very grasping",
                },
              ),
              enough("I should go."),
            ],
      };
    }
    return {
      who: "folk",
      mood: "calm",
      text: {
        beer: "Move along, and let our friend here sit down. You’re not from this part of the city, are you? It doesn’t matter. None of us is, if you go back a bit. Have some of this. It’s mostly barley, and I wouldn’t ask what the rest of it is.",
        bread:
          "Mind yourself on that oven. If you’re going to stand there, then you can turn those over for me as they brown. That’s it. People always tell me that they’ve come in to get warm, and then they always want to know something, so you may as well ask.",
        stone:
          "You’ve got very soft hands for a mason, but it’s none of my business. Come and sit by the fire. My wife has made lentils, and she’s been looking at you since you came in to see whether you’re thin, and she’ll be hurt if you say that you’ve eaten.",
      }[place],
      opts: nightChoices(place),
    };
  }
}

function overheard(place) {
  const parts = [];
  const faction = FACTIONS.slice().sort(
    (faction2, otherFaction) => state.fac[otherFaction].plot - state.fac[faction2].plot,
  )[0];
  const faction2 = state.fac[faction];
  const angriest = angriestCity();
  if (random() < 0.13) {
    return {
      t:
        "It’s " +
        nameOfPost(FACTION_LEADER[pick(FACTIONS.filter((faction3) => faction3 !== faction))]) +
        " whom the pharaoh ought to be watching. Everybody knows that. There was a man in here last night who bought drinks for the whole room, and he told every one of us so. He made us say it back to him.",
      m: "calm",
      plant: 1,
    };
  }
  if (faction2.plot > 22) {
    parts.push([
      4,
      () => {
        if (faction2.plot > 40) {
          faction2.exposed = 1;
        }
        return {
          priests:
            "My cousin rows a boat for the temple. He says that they’ve been moving bronze at night, and he was told that it was cups. He’s carried cups before, and they rattle. He says that these didn’t rattle, and that they were as long as his arm.",
          army: "The soldiers used to sing about the pharaoh when they marched past here. They’ve stopped singing the words now, and they only hum it. I asked one of them why, and he said that nobody can be flogged for humming.",
          gov: "There were three governors in that back room last week, eating a goose. They were arguing when I came in with the bread, and then all of them began to talk about fishing at the same moment. I’ve been bringing bread to fishermen for thirty years, and they don’t agree with each other like that.",
          family:
            "My sister washes the sheets up at the palace. She says that somebody up there has got two cups that look exactly the same, and keeps one of them locked in a box, and that she was told she hadn’t seen it. So she’s told only me.",
        }[faction];
      },
    ]);
  }
  parts.push([
    2,
    () =>
      "I’ve got family living at " +
      CITIES[angriest].n +
      ". " +
      (state.cities[angriest].folk < 30
        ? "They’ve begun sharpening things there, and I don’t mean for the harvest. I’ve written to my mother and told her to come and stay with us."
        : state.cities[angriest].folk < 45
          ? "They’re very angry there about the grain. But they’re still talking about it, and shouting at each other in the street, and my uncle says that it’s when they go quiet that you have to pack."
          : "They grumble a good deal, but they’ve been grumbling since I was a child. If that’s the unhappiest place in Egypt, then I’d say that we’re all right."),
  ]);
  const cityIndex = state.cities.findIndex((city) => city.hold && !city.held);
  if (cityIndex >= 0) {
    parts.push([
      3,
      () =>
        "The tax boat from " +
        CITIES[cityIndex].n +
        " goes past here riding high in the water, and a boat only does that when there’s nothing in it. I know one of the crew. He says that the leader there keeps it all back, and tells people that the pharaoh’s too soft to count.",
    ]);
  }
  const child = state.kids.find((child2) => child2.spouse && child2.spouse.plant && !child2.spouse.done);
  if (child) {
    parts.push([
      3,
      () =>
        "That " +
        child.spouse.n +
        ", who married into the palace? I lived next door to that family for eleven years, and they were lovely people, and I was at all of their burials. They never had a child called " +
        child.spouse.n +
        ".",
    ]);
  }
  parts.push([
    1.4,
    () =>
      state.doc.honest > 0.6
        ? "That doctor up at the palace, " +
          state.doc.n +
          ", set my boy’s arm last year and wouldn’t take anything for it. He told us straight out that it would mend crooked, and it has. But I’d sooner have been told, and the boy’s very proud of it."
        : state.doc.skill < 0.4
          ? "The palace doctor? " +
            state.doc.n +
            " told my aunt that she’d live to be ninety. She was so pleased that she went out and bought a new bed, and we buried her that same month. We’ve still got the bed."
          : "They say that the palace doctor knows his work. But he can’t bear to give anybody bad news, so he tells you that you’re doing well and then he looks at the floor. If he ever looks at the floor, I’d send for your children.",
  ]);
  const children = state.kids.filter((child2) => child2.at === "home" && child2.age >= 9);
  if (children.length) {
    parts.push([
      1.4,
      () => {
        const choice = pick(children);
        return choice.teeth
          ? "We like the one with the chipped tooth, down here. You can’t pretend about a thing like that. It’s from real bread, with grit in it, the same as all of ours are."
          : choice.fav > 50
            ? "Everybody says that it’ll be " +
              choice.n +
              " next. The soldiers have been betting on it since the flood, and I’ve been told that you can’t get anybody to bet against it now."
            : choice.n +
              "? I don’t think that I’ve ever heard anybody say a word about " +
              (choice.f ? "her" : "him") +
              ", good or bad. I’d feel sorry for a child of mine if that was so, and mine isn’t going to be asked to look after everybody.";
      },
    ]);
  }
  if (place === "bread") {
    parts.push([
      2,
      () =>
        state.at.ovens
          ? "The builders have got their beer again, and you’d be surprised how much straighter the walls go up. My husband came home singing last night. I’d forgotten that he knew any songs."
          : "There’s nobody working at the big ovens now, so the builders have to eat it cold and dry, and there’s no beer to go with it. You can’t pull a stone all day on that. Somebody ought to tell the pharaoh. I’d do it myself, but I’ve got loaves in.",
    ]);
  }
  let left = parts.reduce((soFar, item) => soFar + item[0], 0) * random();
  for (const [weight, x] of parts) {
    left -= weight;
    if (left <= 0) {
      return {
        t: x(),
        m: "calm",
      };
    }
  }
  return {
    t: parts[0][1](),
    m: "calm",
  };
}

function nightChoices(place) {
  return [
    {
      t: "What’s the news?",
      f: () => {
        const rumour = overheard(place);
        state.heard = rumour.plant ? "plant" : "";
        return {
          who: "folk",
          mood: rumour.m,
          text: rumour.t,
          opts: [
            {
              t: "What do they say about the pharaoh?",
              f: () => whatTheyThink(),
            },
            {
              t: "Who told you that?",
              f: () => ({
                who: "folk",
                mood: rumour.plant ? "afraid" : "calm",
                text: rumour.plant
                  ? "I told you, the one who was buying the drinks. I’d never seen him before, and he had clean fingernails, and he didn’t drink any of it himself. Now that you’ve asked me, I do wonder what he wanted it said for."
                  : "It’s only what I’ve seen and what I’ve been told by people whom I’d lend money to. I don’t make things up. There’s no need to, if you stand here for long enough.",
                opts: [
                  { t: "What do they say about the pharaoh?", f: () => whatTheyThink() },
                  { t: "I should get back.", f: () => null },
                ],
              }),
            },
            {
              t: "I should get back.",
              f: () => null,
            },
          ],
        };
      },
    },
    {
      t: "Nothing. I’d only like to sit here for a while.",
      f: () => {
        state.king.left += 0.5;
        shiftLoyalty("family", 2);
        cheerEveryone(1.5);
        recordDeed("sat", 1);
        hearLater("night-stool", [1, 3]);
        return answer(
          "pleased",
          "You’re good company, do you know that? Most people who come in here want to tell me what they’d do if they were the pharaoh. You’ve been sitting there for an hour, and you haven’t told me once.",
          {
            opts: [
              ask(
                "What would you do, if you were?",
                "Me? I’d sleep. I’d have somebody stand outside the door and tell everybody that I was praying. And then I expect that I’d wake up in the middle of the night and begin to worry about the grain, and I’d wish that I was back here. No, he can keep it, whoever he is.",
                { mood: "pleased" },
              ),
              enough("I’d better go home."),
            ],
          },
        );
      },
    },
  ];
}

function whatTheyThink() {
  const angry = state.cities.reduce((soFar, city) => soFar + city.you, 0) / state.cities.length;
  const king = state.king;
  return answer(
    angry < 36 ? "angry" : angry < 54 ? "calm" : "pleased",
    angry < 36
      ? king.f
        ? "About her? She’ll have had her supper tonight, won’t she? My children didn’t. I don’t need to know anything else about her, and I don’t want to hear that she means well."
        : "About him? He’ll have had his supper tonight, won’t he? My children didn’t. I don’t need to know anything else about him, and I don’t want to hear that he means well."
      : angry < 54
        ? king.f
          ? "I don’t think about her very much, to tell you the truth. I’ve lived under three of them, and the ones whom I thought about every day were the bad ones."
          : "I don’t think about him very much, to tell you the truth. I’ve lived under three of them, and the ones whom I thought about every day were the bad ones."
        : king.teeth
          ? king.f
            ? "She’s all right. She’s got the teeth, the same as we have. She ate what we ate once, and broke one on it, and she’s never tried to hide it when she smiles."
            : "He’s all right. He’s got the teeth, the same as we have. He ate what we ate once, and broke one on it, and he’s never tried to hide it when he smiles."
          : (king.f ? "She’s" : "He’s") +
            " all right, I think. My mother used to say that none of them ever is, and that I’d find it out when I was older. I’m older than she was now, and I’m still waiting.",
  );
}

export function goOutAtNight() {
  return state.out || (state.away && state.away.king) ? null : nightWalk();
}
