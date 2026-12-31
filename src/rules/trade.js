// Caravans and what they bring home.
import {
  cedarFor,
  papyrusIsFine,
  scribesLabelJars,
  seasonsToByblos,
  wineIsWorth,
  winemakersAtWork,
} from "../guilds/benefits.js";
import { addHorses } from "../horses/horses.js";
import { horsesBought } from "../horses/scenes.js";
import { comeBackLater } from "./later.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { answer } from "./family.js";
import { papyrus, round, SCRIBES_USE } from "./papyrus.js";
import { pick, random } from "./random.js";
import { wetQuays } from "./river.js";
import { state } from "./state.js";
import { FACTION_NAMES } from "../text/people.js";

const CARAVAN_GOODS = {
  grain: [10, "grain"],
  stone: [6, "stone"],
  gold: [3, "gold"],
  wine: [3, "wine"],
  linen: [2, "linen"],
  cedar: [3, "cedar"],
  horses: [3, "horses"], // only to buy
};

// Wenamun’s prince at Byblos kept him waiting, and wanted to be paid first.
const FOR_CEDAR =
  "Then it’s Byblos, Pharaoh, and I’ll have to sit on that beach again. They fell the trees in the winter and float them down to us tied together like rafts, and no prince there has ever hurried because an Egyptian asked him to. But there’s nothing else that you can build a good boat from.";

const WITH_BOATMEN =
  " I’ll take one of your boatmen with me this time. They’ve been going back and forth to that prince for so long that he sends them his daughter’s cakes, and he’s ashamed to ask them for what he asks me.";
const usual = (item) => CARAVAN_GOODS[item][0] + 1;
// What it brings home for what it takes along. Wine that a guild has made buys more of anything.
export const willBring = (item, paidIn) =>
  Math.round(
    (item === "cedar" ? cedarFor(usual(item)) : usual(item)) * (paidIn === "wine" ? wineIsWorth() : 1),
  );

const FOR_GUILD_WINE = {
  any: "Your winemakers’ jars, Pharaoh? I can find somebody who wants those before I’ve got the donkeys through the gate. They don’t haggle over it any more, and I miss that a little. What would you like me to bring back?",
  labelled:
    "The ones with the scribe’s writing on the shoulder, Pharaoh? There’s a man at Tyre who can’t read a word of it, and he pays me more because it’s there, and then he asks me what it says. I’ve never told him that I can’t read either. What would you like me to bring back?",
};
const whatFor = (item) =>
  item === "wine" && winemakersAtWork()
    ? FOR_GUILD_WINE[scribesLabelJars() ? "labelled" : "any"]
    : "I can find somebody who wants that. What would you like me to bring back for it?";
// Cedar comes by sea, and the rest on donkeys.
const seasonsFor = (item) => (item === "cedar" ? seasonsToByblos() : 2);
export const homeIn = (item) => ["next season", "in two seasons"][seasonsFor(item) - 1];

// What the prince of Byblos takes for a load of cedar. Wenamun gave him five hundred rolls. The scribes keep what they need.
export const CEDAR_COSTS = { gold: CARAVAN_GOODS.gold[0], papyrus: 5 };
export const cedarComing = () => (state.caravan?.k === "cedar" ? state.caravan : null);
export const cedarFromByblos = () => willBring("cedar");
export const canSendForCedar = (goods) =>
  !state.caravan &&
  (goods === "papyrus"
    ? papyrusIsFine() && papyrus().n >= CEDAR_COSTS.papyrus + SCRIBES_USE
    : state[goods] >= CEDAR_COSTS[goods]);
export function sendForCedar(goods) {
  if (!canSendForCedar(goods)) {
    return;
  }
  if (goods === "papyrus") {
    papyrus().n = round(papyrus().n - CEDAR_COSTS.papyrus);
  } else {
    state[goods] -= CEDAR_COSTS[goods];
  }
  state.caravan = { k: "cedar", n: cedarFromByblos(), t: seasonsToByblos(), from: goods };
}

const PAPYRUS_FOR_CEDAR =
  "Is that the guild’s, Pharaoh? Let me feel it. Oh, that’s lovely. He’s got a whole room of our old letters at Byblos, and he runs his thumb down every sheet before he says a word about trees. I’ve seen him turn down gold because it was a hot day. He’s never turned down this.";

const FOR_HORSES =
  "Horses, Pharaoh? Then it’s Gaza, and a man there who lies about their teeth, so I’ll take my wife’s brother along, who doesn’t say much and looks at their feet. I’ll walk home beside them. The donkeys are going to be offended, and they’ll let me know it for a month.";

function whoBoughtRope(faction) {
  return answer(
    "afraid",
    "I’ve tried to. But I’ve known you longer than I’ve known them, and I’ve got children in this city. It was " +
      FACTION_NAMES[faction] +
      ". I’d be glad if you didn’t say where you heard it, because I still have to drive my donkeys past their door.",
    { opts: [{ t: "Nobody will hear it from me.", f: () => null }] },
  );
}

export function visitTrader() {
  return state.caravan
    ? {
        who: "trader",
        mood: "calm",
        text: "They aren’t back yet, Pharaoh. When a caravan’s late, either it’s been robbed or it’s got so much to carry that the donkeys are slow, and there’s no way to tell which until you can count them coming over the hill.",
        opts: [
          {
            t: "Tell me about the road.",
            f: () =>
              answer(
                "pleased",
                pick([
                  "There’s a prince on the way to Byblos who kept me waiting on his beach for twenty-nine days. Every morning he sent a man down to tell me to leave, and every morning I said that I’d go as soon as he gave me a ship. On the thirtieth day he asked me to supper.",
                  "In Kush they weigh the gold in front of you, and then they make you weigh it yourself with your own stones, and nobody is allowed to be offended. After that they give you supper. I’ve traded there for years, and I’ve never had an argument.",
                  "There’s a well six days out where every caravan leaves one good pot behind, for whoever comes next without one. There must be forty of them there by now. I’ve traded with some of the worst thieves in the world, and I’ve never heard of anybody taking one.",
                ]),
              ),
          },
        ],
      }
    : {
        who: "trader",
        mood: "pleased",
        text: "Life and health to you, Pharaoh. I’ve got forty donkeys in the yard who’ve done nothing for a month except eat, so I’d like to get them on the road. What have you got more of than you need?",
        opts: [
          ...Object.keys(CARAVAN_GOODS)
            .filter((item) => !["cedar", "horses"].includes(item) && state[item] >= CARAVAN_GOODS[item][0])
            .map((item) => ({
              t:
                item === "gold"
                  ? "Gold. Not too much of it, but some."
                  : item[0].toUpperCase() + item.slice(1) + ".",
              sub: "Costs " + CARAVAN_GOODS[item][0] + " " + item,
              f: () => ({
                mood: "calm",
                text: whatFor(item),
                opts: Object.keys(CARAVAN_GOODS)
                  .filter((item2) => item2 !== item)
                  .map((item2) => ({
                    t: item2[0].toUpperCase() + item2.slice(1) + ".",
                    sub: `About ${willBring(item2, item)} ${item2}, ${homeIn(item2)}, if they come back`,
                    f: () => {
                      state[item] -= CARAVAN_GOODS[item][0];
                      state.caravan = {
                        k: item2,
                        n: willBring(item2, item),
                        t: seasonsFor(item2),
                        from: item,
                      };
                      return answer(
                        "pleased",
                        item2 === "cedar"
                          ? FOR_CEDAR + (cedarFor(usual(item2)) > usual(item2) ? WITH_BOATMEN : "")
                          : item2 === "horses"
                            ? FOR_HORSES
                            : "Then we’ll load tonight and leave while it’s still cool. I’ve told my wife where everything is, as I always do, and she’s told me not to be so gloomy about it.",
                      );
                    },
                  })),
              }),
            })),
          ...(papyrusIsFine()
            ? [
                {
                  t: "The guild’s best papyrus. Take it to Byblos, for cedar.",
                  sub: `Costs ${CEDAR_COSTS.papyrus} papyrus, for about ${cedarFromByblos()} cedar ${homeIn("cedar")}, if they come back`,
                  ok: () => canSendForCedar("papyrus"),
                  f: () => {
                    sendForCedar("papyrus");
                    return answer("pleased", PAPYRUS_FOR_CEDAR);
                  },
                },
              ]
            : []),
          {
            t: "Nothing. Has anyone asked you about me?",
            f: () => {
              const faction = FACTIONS.slice().sort(
                (faction2, otherFaction) => state.fac[otherFaction].plot - state.fac[faction2].plot,
              )[0];
              const plotting = state.fac[faction].plot > 30;
              return answer(
                "calm",
                plotting
                  ? "Somebody has been buying rope and lamp oil from me, Pharaoh, a good deal more than anybody needs. They paid double, and when I tried to give the rest back, they said that it was so I’d forget that they’d come."
                  : "They only ask what they always ask, Pharaoh. They want to know whether you’re tall, and whether it’s true that you sleep in a gold bed. I tell them yes to both, because it’s good for trade.",
                {
                  opts: plotting
                    ? [
                        { t: "And have you forgotten?", f: () => whoBoughtRope(faction) },
                        { t: "Then go on forgetting. I don’t want to know.", f: () => null },
                      ]
                    : [{ t: "Go on telling them that.", f: () => null }],
                },
              );
            },
          },
        ],
      };
}

export function caravansReturn() {
  const caravan = state.caravan;
  if (!caravan || --caravan.t > 0) {
    return;
  }
  state.caravan = null;
  const chance = random();
  const quays = wetQuays();
  if (chance < 0.2 - Math.min(0.15, quays * 0.05)) {
    const robbed = random() < 0.5;
    queueScene({
      who: "trader",
      mood: "hurt",
      text: robbed
        ? "We were robbed, Pharaoh, nine days out, at a place where I’ve camped twenty times. They took everything that was tied on, and then they took one sandal from each of us so that we couldn’t follow them. It’s taken us until now to walk home."
        : "There was a storm, Pharaoh, and when we could see again the road was gone. We had to cut the loads off, or we’d have lost the donkeys as well, and after that we’d have lost ourselves. I’m sorry. I haven’t brought you anything at all.",
      asks: [
        robbed
          ? {
              t: "Do you know who it was?",
              mood: "afraid",
              text: "I know one of them, Pharaoh, because I once sold him the donkey that he was sitting on. They were hungry people, and they weren’t good at it. One of them apologised to me while he was untying my load. If you send soldiers there, they’ll only find the wives and children, so I’d rather not tell you which hill they live behind.",
            }
          : {
              t: "Did you lose anybody?",
              mood: "hurt",
              text: "One, Pharaoh. He was the boy who led the first donkey, and he went back for a load that I’d told him to leave. We waited two days for him. I’ve been to see his mother, and I went there before I came to you, so if somebody told you that I was late, that’s why.",
            },
      ],
      opts: [
        {
          t: "You came back. That’ll do.",
          f: () => {
            comeBackLater(robbed ? "one-of-the-robbers" : "mother-of-the-boy", robbed ? 3 : 1);
            return answer(
              "calm",
              "I’ve been working out what to say to you all the way home, and none of it was as kind as that. I’ll tell the men that you said it. Two of them wouldn’t come in with me.",
            );
          },
        },
        {
          t: "Then what use are you?",
          unlike: "very gentle",
          f: () => {
            recordDeed("scorn");
            return answer(
              "hurt",
              "I’ve brought you something home from most of the roads that I’ve ever gone down, Pharaoh. But I know that it’s the last one that people remember, so I won’t argue with you.",
            );
          },
        },
      ],
    });
    return;
  }
  const trouble = chance > 0.82;
  const brought = caravan.n + (trouble ? Math.ceil(caravan.n * 0.6) : 0);
  if (caravan.k === "horses") {
    horsesBought(addHorses(brought));
  } else {
    state[caravan.k] = (state[caravan.k] || 0) + brought;
    note("The caravan came home with " + brought + " " + caravan.k + ".", "good");
  }
  if (trouble && !state.know.sieve && random() < 0.5) {
    state.know.sieve = 1;
    queueScene({
      who: "trader",
      mood: "pleased",
      text: "And I’ve brought you something that you didn’t ask for. It’s only a sieve, but look how fine it is! A woman in Byblos makes them out of horsehair, and I ate at her house for three days before I understood what was strange about the bread. There wasn’t any sand in it. Think what that would do for everybody’s teeth.",
      asks: [
        {
          t: "What did she want for it?",
          mood: "calm",
          text: "She wouldn’t take gold for it, Pharaoh, because she said that everybody offers her gold. She wanted to know how we make our beer, so I sat in her kitchen and told her, and she wrote it all down. I hope that wasn’t a secret.",
        },
      ],
      opts: [
        {
          t: "Show it to the bakers.",
          f: () => {
            note("The bakers have a finer sieve. There’s less sand in the bread.", "good");
            shiftLoyalty("priests", -3);
            comeBackLater("sand-in-the-bread", 3);
            comeBackLater("beer-in-byblos", 9);
            return answer(
              "pleased",
              "I’ll take it to them now, while they’re still working. The priests won’t like it, because the god’s bread has always been made in the old way, and they’ll want to know who gave a woman from Byblos permission to improve it.",
            );
          },
        },
      ],
    });
  }
}
