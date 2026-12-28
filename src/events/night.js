// Going out at night in disguise.
import { recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { catchIllness } from "../rules/doctor.js";
import { FACTION_LEADER, FACTIONS } from "../rules/factions.js";
import { answer } from "../rules/family.js";
import { cheerEveryone } from "../rules/moods.js";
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
      t: "The bakers. They’re up before anyone.",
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
        ? "Again, Pharaoh? They’re starting to talk about the tall stranger who asks questions and tips too well."
        : pick([
            "This cloak belonged to a man who sold eels. I’m sorry about that. Where are we going?",
            "Take off the rings. The other one too. Walk as if your feet hurt.",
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
      return {
        who: "eyes",
        mood: "afraid",
        text: "Don’t move. He wanted your purse, that’s all, he never knew who you were. Press here. Harder. We’ll say that you fell in the garden.",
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
          ? "I know those hands. My brother carved those hands forty feet high. ... No, no, sit. I won’t say anything. Have you eaten?"
          : (state.king.f ? "You’re her. You’re HER." : "You’re him. You’re HIM.") +
            " You came to look at us, did you? Look, then. Look at the bread!",
      };
    }
    return {
      who: "folk",
      mood: "calm",
      text: {
        beer: "Move up, let him sit. You’re not from here. That’s all right, nobody is. Have some of this. It’s mostly barley.",
        bread:
          "Mind the oven. If you’re standing there you can turn those over. So, what do you want to know? Everyone comes past here.",
        stone:
          "You’ve got soft hands for a mason. I’m not asking. Sit by the fire. My wife’s made lentils, and she’ll be insulted if you don’t.",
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
        " you want to watch. Everybody knows. A man was in here last night buying drinks and saying so.",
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
            "My cousin rows for the temple. He says they’re moving bronze, at night, and it isn’t cups.",
          army: "The soldiers don’t sing the pharaoh’s song any more. They hum it. You can’t get flogged for humming.",
          gov: "Three governors ate goose together in that room there. When I brought the bread in, they all talked about fishing.",
          family:
            "My sister washes sheets at the palace. She says somebody up there keeps two cups that look the same.",
        }[faction];
      },
    ]);
  }
  parts.push([
    2,
    () =>
      "I’ve got family at " +
      CITIES[angriest].n +
      ". " +
      (state.cities[angriest].folk < 30
        ? "They’re sharpening things. I told my mother to come and stay with us."
        : state.cities[angriest].folk < 45
          ? "They’re angry there. They’re still at the talking part of being angry."
          : "They grumble, but if that’s the worst place in Egypt then we’re all right."),
  ]);
  const cityIndex = state.cities.findIndex((city) => city.hold);
  if (cityIndex >= 0) {
    parts.push([
      3,
      () =>
        "The tax boat from " +
        CITIES[cityIndex].n +
        " rides high in the water. An empty boat rides high. The leader there says the pharaoh’s too soft to count.",
    ]);
  }
  const child = state.kids.find((child2) => child2.spouse && child2.spouse.plant && !child2.spouse.done);
  if (child) {
    parts.push([
      3,
      () =>
        "That " +
        child.spouse.n +
        ", who married into the palace? I knew that family. Lovely people. They never had a child called " +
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
          ", set my boy’s arm for nothing. He told me straight that it’d be crooked, and it’s crooked."
        : state.doc.skill < 0.4
          ? "The palace doctor? " +
            state.doc.n +
            " told my aunt that she’d live to ninety. We buried her that same month."
          : "The palace doctor knows his work, they say. He just doesn’t like to give bad news. Watch his eyes.",
  ]);
  const children = state.kids.filter((child2) => child2.at === "home" && child2.age >= 9);
  if (children.length) {
    parts.push([
      1.4,
      () => {
        const choice = pick(children);
        return choice.teeth
          ? "We like the one with the chipped teeth. You can’t fake that. That’s a real baker’s stone that did that."
          : choice.fav > 50
            ? "Everyone says it’ll be " + choice.n + " next. The soldiers have got money on it."
            : choice.n +
              "? Never heard anyone say a word about " +
              (choice.f ? "her" : "him") +
              ". That’s not good, is it, for a pharaoh’s child?";
      },
    ]);
  }
  if (place === "bread") {
    parts.push([
      2,
      () =>
        state.at.ovens
          ? "There’s beer for the builders again. You’d be surprised how much straighter a wall goes up."
          : "There’s nobody in the big ovens. The builders are eating it dry and cold. A man can’t pull a stone on dry bread. Someone should tell the pharaoh that. Ha!",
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
              t: "I should get back.",
              f: () => null,
            },
          ],
        };
      },
    },
    {
      t: "Just sit there for a while.",
      f: () => {
        state.king.left += 0.5;
        shiftLoyalty("family", 2);
        cheerEveryone(1.5);
        recordDeed("sat", 1);
        return answer(
          "pleased",
          "You’re good company, you know. You don’t say anything stupid. Come back any time.",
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
        ? "Her? She’s eaten, hasn’t she? Tonight? Then that’s all I need to know about her."
        : "Him? He’s eaten, hasn’t he? Tonight? Then that’s all I need to know about him."
      : angry < 54
        ? "I don’t think about him much. That’s the best thing you can say about a pharaoh."
        : king.teeth
          ? king.f
            ? "She’s all right. She’s got the teeth. She ate what we ate, once, and she never hid it."
            : "He’s all right. He’s got the teeth. He ate what we ate, once, and he never hid it."
          : (king.f ? "She’s" : "He’s") +
            " all right. My mother said they’re never all right. But this one’s all right.",
  );
}

export function goOutAtNight() {
  return state.out || (state.away && state.away.king) ? null : nightWalk();
}
