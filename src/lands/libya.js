// Libya, the grass country west of the Delta: herders in tents under a chief of the Meshwesh. They can be fed, visited,
// married into and fought, but nobody rules them from a house, and their god has no house either.
import { stoneOnVisit } from "../events/enemy-stone.js";
import { ENEMIES } from "../invasion/enemies.js";
import { LIBYAN_CAMPS } from "../map/foreign-lands.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { spendWholeSeason } from "../rules/time.js";
import { makeNeighbour } from "./neighbour.js";
import { candidates, close, greediest, introduce, kindest, say, thingsToDo } from "./telling.js";

const [BRAVE, GENTLE, , , OPEN] = [0, 1, 2, 3, 4];
const TRADE = { give: ["grain", 5], get: ["gold", 2] };
const TRIBUTE = ["gold", 3];
const UPKEEP = 2;
const CAMP = { x: LIBYAN_CAMPS[1].x, z: LIBYAN_CAMPS[1].z, d: 22 };
const LIBYAN = ENEMIES.libya.look;

const rules = makeNeighbour({
  id: "libya",
  foe: "libya",
  place: "the Meshwesh",
  trade: TRADE,
  tribute: TRIBUTE,
  upkeep: UPKEEP,
  godsUnrest: { ours: 1, torn: 2.5 },
});
export const libya = rules.store;
export const libyaKeepsPeace = rules.keepsPeace;
export const canConquerLibya = rules.canConquer;
const { shiftTie } = rules;

export function libyaPerson(who) {
  const land = libya();
  const gov = land.under?.gov;
  return {
    landlchief: {
      n: land.king.n,
      r: "Great chief of the Meshwesh",
      look: { ...LIBYAN, old: land.king.age > 50 ? 1 : 0 },
    },
    landlenvoy: { n: "Iuwelot", r: "A rider of the Meshwesh", look: LIBYAN },
    landlwoman: {
      n: "Tentsepeh",
      r: "She waters her goats at the chief’s well",
      look: { ...LIBYAN, hat: "girl", old: 1 },
    },
    landlgov: gov && {
      n: gov.n,
      r: gov.own ? "Great chief of the Meshwesh, under you" : "Commander of the western fort",
      look: gov.look,
    },
  }[who];
}

export function libyaStanding() {
  const land = libya();
  if (land.under) {
    const { gov } = land.under;
    return gov.own
      ? `${gov.n} is their great chief, and he has sworn himself to you.`
      : `${gov.n} of ${gov.from} holds the wells for you from the western fort.`;
  }
  const shown = land.king.tr[OPEN] >= 2 ? Math.min(60, Math.max(40, land.tie)) : land.tie;
  const gifts =
    shown >= 68
      ? "sends you a bull every new year"
      : shown >= 45
        ? "keeps his herds on his own side of the wells"
        : shown >= 28
          ? "lets his herds graze nearer to your fields every year"
          : "has stopped sending anybody to greet your border guards";
  return `${land.king.n} is great chief of the Meshwesh, and he ${gifts}.`;
}
export const libyaOtherWords = () => [
  ...(libya().deal && !libya().under
    ? ["Your grain goes west every harvest, and their cattle and hides come back."]
    : []),
  ...(libya().wed ? [libya().wed.words] : []),
  ...((libya().quiet || 0) > state.turn ? ["Many of them live in the Delta now, as your soldiers."] : []),
];

// ---- Their rider comes, and trading

function envoyArrives() {
  const chief = libya().king;
  return withQuestions({
    who: "landlenvoy",
    mood: "calm",
    look: CAMP,
    text: `I’ve ridden nine days to stand here, lord of Egypt, and I haven’t been told to bow, so I’ll nod. ${chief.n} is great chief of the Meshwesh. The rain didn’t come to us this year, and the grass is finished before the calves are weaned. He has cattle and hides, and feathers that your priests like. He asks whether you’d rather have those in exchange for grain, or have us come to the edge of your fields and look at it.`,
    asks: [
      {
        t: "What does he offer?",
        text: `For ${TRADE.give[1]} grain every harvest, cattle and hides and feathers that your treasurer will count as ${TRADE.get[1]} gold. We don’t use gold ourselves, except to hang on our wives. You’ll get the better of it in a good year, and in a bad year we’ll get to stay alive.`,
      },
      {
        t: "Is that a threat?",
        mood: "pleased",
        text: "It’s the weather, lord. When there’s grass, we stay where the grass is, and you never think about us. When there isn’t, we go where there’s food, in the same way that your people would. My chief thought that you’d rather be told beforehand.",
      },
    ],
    opts: [
      {
        t: "Send him grain, and bring me his cattle.",
        sub: `Every harvest: gives ${TRADE.give[1]} grain, brings ${TRADE.get[1]} gold`,
        f: () => {
          libya().deal = state.turn;
          shiftTie(9);
          shiftLoyalty("army", -2);
          note("You agreed to feed the Meshwesh in exchange for their cattle.", "good");
          return say(
            "landlenvoy",
            "pleased",
            "Then I’ll ride home more slowly than I came, because I’ll be driving your first bull in front of me. Some of your own soldiers will tell you that you’ve paid us to stay away. You may tell them that it was cheaper than they are.",
          );
        },
      },
      {
        t: "Not this year.",
        f: () =>
          say(
            "landlenvoy",
            "calm",
            "I’ll tell him, lord. He’ll ask me what your granaries looked like, and I’ll have to say that they looked full.",
          ),
      },
      {
        t: "The desert’s grass is no business of mine.",
        f: () => {
          shiftTie(-16);
          shiftLoyalty("army", 2);
          return say(
            "landlenvoy",
            "hurt",
            "No, lord, it’s ours. But we can see your fields from where it ends, and my chief has sons who are tired of looking at them.",
          );
        },
      },
    ],
  });
}

// ---- Sending word to the chief. The commander is a Libyan of the Delta, and he knows the families.

const childrenToWed = (girl) =>
  state.kids.filter((child) => !!child.f === girl && child.at === "home" && child.age >= 14 && !child.spouse);

export function writeToLibya() {
  const land = libya();
  const son = childrenToWed(false)[0];
  const willing = land.tie >= 44;
  const refusal = () =>
    say(
      "general",
      "hurt",
      `I’ll have it carried to him, Pharaoh, but ${land.king.n} hasn’t shared a fire with anybody from Egypt in years. Among my mother’s people you eat with a man before you ask him for his children. If you rode out to his camp yourself, he’d have to feed you, and then he’d have to listen.`,
    );
  const wed = (words, change, heir) => {
    land.wed = { turn: state.turn, words, ...(heir ? { heir: 1 } : {}) };
    shiftTie(change);
  };
  return withQuestions({
    who: "general",
    mood: "calm",
    text: "They can’t read, Pharaoh, so a letter is no use. I’ll send a cousin of mine who’ll say it by heart, and they’ll make him say it three times to see whether it changes. My grandfather was one of them before a pharaoh settled him in the Delta, so I know which families matter. What do you want said?",
    asks: [
      {
        t: "What kind of man is their chief?",
        text: `${land.king.n} has more cattle than anybody west of Sais, Pharaoh, and that’s what a chief is out there. He can’t give orders the way that you can. He can only be followed, and if the grass fails twice, they’ll follow somebody else. Whatever he promises you is good for as long as he’s the richest.`,
      },
    ],
    opts: [
      ...(land.deal
        ? [
            {
              t: "Tell him that there’s no more grain for him.",
              f: () => {
                land.deal = 0;
                shiftTie(-12);
                note("You stopped sending grain to the Meshwesh.");
                return say(
                  "general",
                  "afraid",
                  "I’ll have it said, Pharaoh. I’d put more men on the western edge before the calves are born, because that’s when they’ll find out how much grass there is.",
                );
              },
            },
          ]
        : [
            {
              t: "Offer him grain for his cattle, every harvest.",
              sub: `Gives ${TRADE.give[1]} grain, brings ${TRADE.get[1]} gold`,
              f: () => {
                land.deal = state.turn;
                shiftTie(7);
                note("You agreed to feed the Meshwesh in exchange for their cattle.", "good");
                return say(
                  "general",
                  "calm",
                  "He’ll take it, Pharaoh, and he’ll tell his people that he frightened you into it. I’d let him say so. It costs us nothing, and it keeps him the richest man in his camp.",
                );
              },
            },
          ]),
      ...(!land.wed
        ? [
            {
              t: "Ask for one of his daughters, for my own house.",
              f: () => {
                if (!willing) {
                  return refusal();
                }
                wed("A daughter of the great chief of the Meshwesh lives in your house.", 15);
                shiftLoyalty("family", -4);
                shiftLoyalty("army", 4);
                comeBackLater("libya-wedding", [2, 4], {}, { sure: true });
                note("A daughter of the chief of the Meshwesh is to come and live in your house.", "odd");
                return say(
                  "general",
                  "pleased",
                  "She’ll come with forty of her brothers and cousins, Pharaoh, and they won’t go home again. That’s how my own family arrived. I’d find them a barracks and something to do before she’s unpacked.",
                );
              },
            },
            ...(son
              ? [
                  {
                    t: `Ask for one of his daughters, for ${son.n}.`,
                    f: () => {
                      if (!willing) {
                        return refusal();
                      }
                      son.spouse = { n: "a daughter of the chief of the Meshwesh" };
                      wed(`${son.n} is married to a daughter of the great chief of the Meshwesh.`, 17);
                      shiftLoyalty("army", 4);
                      comeBackLater("libya-wedding", [2, 4], {}, { sure: true });
                      note(`${son.n} is to marry a daughter of the chief of the Meshwesh.`, "good");
                      return say(
                        "general",
                        "pleased",
                        `I’ll send my cousin tomorrow, Pharaoh. ${son.n} should be told that she’ll have been riding since before she could walk, and that she won’t understand why a prince needs to be carried anywhere.`,
                      );
                    },
                  },
                ]
              : []),
            {
              t: "Ask for his eldest son, to be brought up at my court.",
              sub: "A boy who grows up here goes home as your friend",
              f: () => {
                if (!willing) {
                  return refusal();
                }
                wed("The chief’s eldest son is being brought up at your court.", 10, true);
                comeBackLater("libya-ward", [5, 8], {}, { sure: true });
                note(
                  "The eldest son of the chief of the Meshwesh came to be brought up at your court.",
                  "good",
                );
                return say(
                  "general",
                  "calm",
                  "The old pharaohs did the same with the sons of every chief whom they’d beaten, Pharaoh, and the boys went home speaking Egyptian and missing the bread. He’ll send the boy, because it’s an honour and because it’s one fewer to feed. Both of you will know that he’s also a hostage.",
                );
              },
            },
          ]
        : []),
      close("Say nothing yet."),
    ],
  });
}

// ---- Riding to the chief's camp

const guide = () => (libya().under && !libya().under.gov.own ? "landlgov" : "landlenvoy");
const between = (left) =>
  say(
    guide(),
    "calm",
    left
      ? "There’s time for one more thing, lord, before the wells on the way home are too low for your donkeys."
      : "The water skins are full, lord, and your men would like to start before the heat.",
  );

export function visitLibya() {
  const land = libya();
  spendWholeSeason();
  land.seen = state.turn;
  note("You rode west to the camp of the Meshwesh.");
  const things = [
    land.under && !land.under.gov.own
      ? { t: `Sit down with ${land.under.gov.n}, at the fort.`, go: atTheFort }
      : { t: "Eat with the great chief, in his tent.", go: withTheChief },
    { t: "Go to the standing stones of Ash.", go: atTheStones },
    { t: "Walk to the well, where the goats are watered.", go: atTheWell },
    ...stoneOnVisit("libya"),
  ];
  return {
    who: guide(),
    mood: "calm",
    look: CAMP,
    text:
      land.under && !land.under.gov.own
        ? "You can see all of it from here, Pharaoh, and that’s the trouble with it. The fort holds the wells, and whoever holds the wells holds the country, as long as he never goes more than a day from them. Their tents were on that ridge last month. I couldn’t tell you where they’ll be next month."
        : "That’s the camp, lord, with the big tent for the chief, and you’ll smell it before you hear it. Nobody will bow to you. They’ll look at your sandals and your donkeys, and they’ll decide what you’re worth by how you sit down on the ground. You have time for two things before the wells on the road get low.",
    opts: thingsToDo(2, things, between, "Ride home."),
  };
}

function withTheChief() {
  const land = libya();
  const chief = land.king;
  const warm = land.tie >= 45;
  shiftTie(7);
  return withQuestions({
    who: "landlchief",
    mood: warm ? "pleased" : "calm",
    text: warm
      ? "Sit on the hide, lord of Egypt, and take the meat with your hand, because I’ve nothing else to give you to take it with. I killed the calf myself this morning. You’re the first pharaoh who’s come to us without an army walking behind him, and my wives have been arguing since dawn about whether that makes you brave or poor."
      : "You’ve come a long way to look at tents. My father saw a pharaoh once, from the wrong end of a chariot, and afterwards half of his people were marched off to live in your Delta. Sit down. A guest eats before anybody asks him what he wants.",
    asks: [
      {
        t: "What do your people want from Egypt?",
        text:
          chief.tr[OPEN] >= 2
            ? "We want what anybody wants from a rich neighbour, lord. We want to be left alone, and to be remembered when there’s a wedding."
            : chief.tr[BRAVE] <= 1
              ? "Grass, lord. You have a river that makes it grow every year whether the sky cares or not. My sons say that a people who had the Delta would never bury a child in a dry year again. I tell them that it’s yours. I say it less loudly in the dry years."
              : "Bread in the years when the rain forgets us, lord, and nothing more than that. We don’t want your houses. A man who lives in a house can be found.",
      },
      {
        t: "Half my army is your cousins. What do they say of me?",
        mood: "pleased",
        text: "They say that you pay on the right day, and that the bread is good. A few of them say that Egypt belongs to whoever is holding the spears, and that it’s mostly them. I’d listen for that if I were you. I’m only telling you because I’d rather deal with you than with one of them.",
      },
    ],
    opts: [
      ...(!land.deal
        ? [
            {
              t: "In the dry years, I’ll send grain, and you’ll send cattle.",
              sub: `Every harvest: gives ${TRADE.give[1]} grain, brings ${TRADE.get[1]} gold`,
              f: () => {
                land.deal = state.turn;
                shiftTie(7);
                note("At his camp you agreed to feed the Meshwesh in exchange for their cattle.", "good");
                return say(
                  "landlchief",
                  "pleased",
                  "Then we’ve eaten together and agreed on something, and nobody here will forget either of them. I can’t write it down for you. Everybody in this tent heard it, and with us that counts for more.",
                );
              },
            },
          ]
        : []),
      {
        t: "Show me your herds.",
        f: () => {
          shiftTie(6);
          return say(
            "landlchief",
            "pleased",
            "Now you’re talking like a chief. Come, and I’ll tell you every bull’s father. You keep your wealth in a stone room where nobody can see it. Mine walks about, and it knows my voice.",
          );
        },
      },
      {
        t: "My fathers beat yours. Keep your herds away from my fields.",
        f: () => {
          const bows = chief.tr[BRAVE] >= 2;
          shiftTie(bows ? -5 : -18);
          return say(
            "landlchief",
            bows ? "afraid" : "angry",
            bows
              ? "They did, lord, and I’m not a man who starts things. I’ll move the herds back a day’s walk. My sons won’t like it, and they’re the ones whom you’ll be dealing with when I’m gone."
              : "They did. And then your fathers gave the beaten ones spears and put them in barracks, and now their grandsons guard your bedroom. You’ve eaten my calf, so I won’t answer you as I’d like to. Finish it, and go home.",
          );
        },
      },
    ],
  });
}

function atTheStones() {
  const land = libya();
  if (land.gods === "torn") {
    return say(
      "landlwoman",
      "hurt",
      "There’s nothing up there now, lord. Your men pushed the stones over and went away again, because they found out that there was nothing under them worth carrying. The young men stood them up again in a different valley within the month. You’d have to break every rock in the desert to be rid of him.",
      { opts: [close("Go back down.")] },
    );
  }
  return withQuestions({
    who: "landlwoman",
    mood: "calm",
    text: "Those three stones are Ash, lord. He’s the lord of everything out here where your river doesn’t reach, and the oases are his gardens. He has no roof, because he’d have to leave it behind whenever we moved. We pour milk on the ground for him and tell him where we’re going next.",
    asks: [
      {
        t: "Has he no priests?",
        text: "What would they do all day, lord? Whoever is oldest pours the milk. Your gods need a great many people to wash them and dress them and carry them about. Ours looks after himself, and that leaves us free to look after the goats.",
      },
    ],
    opts: [
      {
        t: "Pour milk for him, as they do.",
        f: () => {
          shiftTie(8);
          if (land.under) {
            land.under.unrest = Math.max(0, land.under.unrest - 10);
          }
          comeBackLater("libya-stones", [3, 6]);
          return say(
            "landlwoman",
            "pleased",
            "You poured it badly, lord, and half of it went on your foot. But you got down on your knees in the dust to do it, and three hundred people watched you. They’ll be telling that at weddings when I’m dead.",
          );
        },
      },
      {
        t: "Tell her that your priests know him too, in the oases.",
        f: () => {
          shiftTie(3);
          return say(
            "landlwoman",
            "calm",
            "Do they, lord? Then he’s been getting about more than we knew. You can tell them that he likes milk, and that he doesn’t need a house.",
          );
        },
      },
      close("Leave the stones alone."),
    ],
  });
}

// She says what she sees, and it's the truth about the chief or about your commander.
function atTheWell() {
  const land = libya();
  const chief = land.king;
  const gov = land.under?.gov;
  land.heard = state.turn;
  const truth =
    gov && !gov.own
      ? gov.greed > 0.6
        ? `${gov.n} counts our cattle at the well, lord, and takes his share for you. Then he counts them again and takes a share for himself. We’ve begun to water the best ones at night.`
        : gov.tr[GENTLE] >= 2
          ? `${gov.n} had a boy tied to the fort gate for a day because his goats drank before the soldiers’ donkeys. The boy’s uncles have gone south to talk to their cousins, and they didn’t go to talk about goats.`
          : land.under.cold
            ? `${gov.n} has married one of us, lord, and he wears the feathers on feast days. His soldiers call him chief when they think that nobody’s listening.`
            : `${gov.n} lets us water first in the morning, lord, and he pays for the meat that he takes. Nobody here likes having a fort beside the well, but people have stopped saying so every day.`
      : land.tie < 35
        ? `The chief’s sons have been buying spearheads from the coast, lord, and paying for them with cattle that they’d never usually sell.${chief.tr[BRAVE] <= 1 ? " He doesn’t stop them. He’s been counting your border posts himself." : " He tells them to wait, and they’re getting tired of hearing it."}`
        : chief.greed > 0.6
          ? "The chief keeps the best of whatever you send, lord, and the rest of us get what’s left. If you want the camps to love you, and not only him, send some of it to the women."
          : "The chief speaks well of you at his own fire, lord, where he’s no reason to pretend. He says that you’re the first of them who looked at us and saw people.";
  return withQuestions({
    who: "landlwoman",
    mood: "calm",
    text: "You’re in the way of the goats, lord, and they don’t know who you are. Stand over here beside me. I’ve watered animals at this well for fifty years, and everybody who comes to it talks, so there’s very little that I don’t hear.",
    asks: [
      {
        t:
          gov && !gov.own
            ? "What do they say about my commander at the fort?"
            : "What do they say about your chief?",
        mood: "afraid",
        text: truth,
      },
    ],
    opts: [
      {
        t: "Give her a bolt of linen for her daughters.",
        sub: "Costs 1 linen",
        ok: () => (state.linen || 0) >= 1,
        f: () => {
          state.linen -= 1;
          shiftTie(4);
          comeBackLater("libya-woman", [7, 10]);
          return say(
            "landlwoman",
            "pleased",
            "I’ve never owned anything so white, lord, and it won’t stay white for a week out here. My granddaughter will be married in it. If I hear something that you ought to know, I’ll find a way to get it to you.",
          );
        },
      },
      close("Thank her, and go."),
    ],
  });
}

function atTheFort() {
  const land = libya();
  const { gov } = land.under;
  const hides = gov.honest < 0.5;
  land.under.unrest = Math.max(0, land.under.unrest - 4);
  return withQuestions({
    who: "landlgov",
    mood: hides ? "pleased" : "calm",
    text: hides
      ? "It’s all in hand, Pharaoh. They come to the well and they pay what they owe, and then they go away again. I’ve had the walls whitewashed for your visit. I don’t think that you’ll find a quieter post anywhere in your country."
      : land.under.unrest > 50
        ? "I hold the well, Pharaoh, and I can’t honestly say that I hold anything else. They pay because they’re thirsty. Every month there are fewer tents within sight of the walls, and I don’t know where the others have gone."
        : "It’s a strange command, Pharaoh. There’s nothing here to govern. I keep the wells clean and I count the cattle, and I try to be fair about who drinks first. So far they’ve put up with us.",
    asks: [
      {
        t: "What do you need from me?",
        text:
          gov.greed > 0.6
            ? "A bigger share of the cattle, Pharaoh. It’s a hard post, and nobody would take it after me for what I’m paid."
            : "Grain for the men, Pharaoh, and somebody to relieve us before we’ve all forgotten what the river looks like.",
      },
    ],
    opts: [
      {
        t: "You’re doing well out here.",
        f: () =>
          say(
            "landlgov",
            "pleased",
            "Thank you, Pharaoh. I’ll tell the men. They’ve been saying that nobody at home knows where this place is.",
          ),
      },
      {
        t: "I’m calling you home. Another man will hold the fort.",
        f: () => {
          note(`You called ${gov.n} home from the western fort.`);
          queueScene(chooseWhoHolds("recall"));
          return say(
            "landlgov",
            "hurt",
            "Then I’ll hand over the keys, Pharaoh. I won’t pretend that I’ll miss the flies.",
          );
        },
      },
    ],
  });
}

// ---- After a war: what to do with a people who can't be garrisoned

export function libyaIsTaken() {
  libya().tie = 20;
  queueScene(chooseWhoHolds("war"));
}

function chooseWhoHolds(why) {
  const land = libya();
  const chief = land.king;
  const three = candidates("Commander of the western fort");
  const kneels = why === "war" && chief.tr[BRAVE] >= 2;
  const honest = (state.pers.general?.honest ?? 1) > 0.5;
  return withQuestions({
    who: "general",
    mood: "calm",
    look: CAMP,
    text:
      (why === "war"
        ? "We’ve beaten them, Pharaoh, and now I have to tell you that there’s nothing to hold. They have no town. If I leave men in their camp, the camp will be gone in the morning. There’s an old fort of Ramesses the Great on the coast that commands the wells, and whoever sits in it can tax every herd that drinks. Or you can do what Ramesses the Third did, and bring the fighting men into the Delta as your own soldiers. "
        : "The fort needs a new commander, Pharaoh. ") +
      `Three men have asked for the fort. ${introduce(three)}` +
      (kneels
        ? ` Or ${chief.n} will swear himself to you and send cattle every year, if you leave him his feathers.`
        : ""),
    asks: [
      {
        t: "Whom would you send?",
        text: honest
          ? `${kindest(three).n}, Pharaoh. Out there a commander is alone with thirsty people. I’d want the one who’d let a child drink before a donkey.`
          : `${greediest(three).n}, Pharaoh. He served under me, and he knows how to make a post pay for itself.`,
      },
      ...(why === "war"
        ? [
            {
              t: "What became of the ones whom Ramesses settled?",
              mood: "pleased",
              text: "I did, Pharaoh. My grandfather was marched into the Delta with a rope round his neck, and given a spear and a plot of land. Now his grandson commands your army. It worked very well for Egypt. Whether it’ll go on working is a question that I’m the wrong man to ask.",
            },
          ]
        : []),
    ],
    opts: [
      ...three.map((one) => ({
        t: `${one.n} of ${one.from}, at the fort.`,
        f: () => {
          const { life, ...gov } = one;
          rules.install(gov, `${gov.n} of ${gov.from} went to hold the western fort and its wells for you.`);
          queueScene(theirGod());
          return say(
            "general",
            "calm",
            `I’ll give him two hundred men and the keys, Pharaoh. He’ll send you cattle worth ${TRIBUTE[1]} gold every harvest, and his men will eat ${UPKEEP} grain a year of ours. You won’t know from here what he’s like with them. The old women at the well will know.`,
          );
        },
      })),
      ...(why === "war"
        ? [
            {
              t: "Bring their fighting men into the Delta, as my soldiers.",
              sub: "Your army is better trained, and they won’t march on you for years",
              f: () => {
                land.quiet = state.turn + 24;
                land.tie = 45;
                state.training = Math.min(1, state.training + 0.2);
                state.fac.army.amb = Math.min(1.6, state.fac.army.amb + 0.2);
                shiftLoyalty("army", 6);
                shiftLoyalty("gov", -5);
                comeBackLater("libya-settled", [8, 12]);
                note(
                  "The fighting men of the Meshwesh were settled in the Delta as your soldiers. Your army is better for it.",
                  "good",
                );
                return say(
                  "general",
                  "pleased",
                  "Then I’ll find them land near Bubastis and officers who can speak to them, Pharaoh. They’re the best spearmen that I’ve ever fought, and now they’re yours. The governors of the Delta will complain to you about it, because the land was going to be theirs.",
                );
              },
            },
          ]
        : []),
      ...(kneels
        ? [
            {
              t: `Leave ${chief.n} his feathers, under me.`,
              f: () => {
                rules.install(
                  {
                    n: chief.n,
                    from: "the camps",
                    tr: chief.tr,
                    honest: chief.honest,
                    greed: chief.greed,
                    look: LIBYAN,
                    own: 1,
                  },
                  `${chief.n} swore himself to you, and sends cattle for it.`,
                );
                shiftTie(10);
                return say(
                  "general",
                  "calm",
                  "He’ll keep his word for as long as he’s the richest of them, Pharaoh, and your cattle tax makes him a little poorer every year. I’d visit him now and then, so that his people can see that you eat with him.",
                );
              },
            },
          ]
        : []),
    ],
  });
}

function theirGod() {
  const land = libya();
  return withQuestions({
    who: "priest",
    mood: "calm",
    text: "The herders have a god called Ash, Pharaoh, who is three stones standing on a hill. He has no priest and no house, and I couldn’t find anybody who’d tell me what he looks like. The commander asks what’s to be done about him. I’d put up a small shrine of Amun inside the fort, where they’ll see it when they come for water.",
    asks: [
      {
        t: "Is there anything of worth at those stones?",
        mood: "hurt",
        text: "Nothing, Pharaoh. I sent a man to look. There’s no gold and no cedar, and there isn’t even a lamp. There’s only a patch of ground that smells of sour milk. If you had them pulled down, you’d gain three stones.",
      },
    ],
    opts: [
      {
        t: "Leave their stones standing.",
        f: () => {
          land.gods = "theirs";
          return say(
            "priest",
            "calm",
            "As you wish, Pharaoh. I don’t suppose that he’ll do us any harm. A god who asks for nothing but milk can’t be very ambitious.",
          );
        },
      },
      {
        t: "Build Amun a shrine in the fort.",
        sub: "Costs 1 stone",
        ok: () => state.stone >= 1,
        f: () => {
          land.gods = "ours";
          state.stone -= 1;
          land.under.unrest += 5;
          shiftLoyalty("priests", 5);
          note("A shrine of Amun was built inside the western fort.");
          return say(
            "priest",
            "pleased",
            "I’ll send one priest and a boy, Pharaoh. They’ll be very lonely. But the herders will pass his door whenever they come to drink, and in thirty years some of their children will go inside.",
          );
        },
      },
      {
        t: "Pull the stones down.",
        sub: "There is nothing there to bring home",
        f: () => {
          land.gods = "torn";
          land.under.unrest += 20;
          shiftLoyalty("priests", 6);
          note("The standing stones of Ash were pulled down. There was nothing under them.", "odd");
          return say(
            "priest",
            "pleased",
            "It’ll be done in an afternoon, Pharaoh. They’re herders, and they’ll forget him as soon as they’ve nothing to pour their milk on.",
          );
        },
      },
    ],
  });
}

// ---- News from the west

function yearlyReport({ sent, kept }) {
  const land = libya();
  const { gov } = land.under;
  const spyHonest = (state.pers.eyes?.honest ?? 1) > 0.4;
  const restless = land.under.unrest > 55;
  return withQuestions({
    who: "general",
    mood: "calm",
    text:
      `The drovers have come in from the west, Pharaoh, with cattle and hides that the treasurer counts as ${sent} gold, and a message from ${gov.n}. ` +
      (gov.honest < 0.5 || !restless
        ? "He says that the herders pay and go, and that there’s nothing to report."
        : "He says that fewer herds come to the well every month, and that he doesn’t like it."),
    asks: [
      {
        t: "What does Senu hear?",
        who: "eyes",
        text: !spyHonest
          ? "Nothing worth your time, my lord. It’s a fort in a desert."
          : kept
            ? `The drovers left the fort with more animals than they arrived with here, my lord. ${kept === 1 ? "A few" : "A good many"} were sold on the way, and it wasn’t the drovers who kept the price.`
            : restless
              ? "The young men have stopped coming to the well by day, my lord. A herder who waters at night is hiding how many animals he has, or how many friends."
              : "I hear that they grumble and pay, my lord, and that nobody has thrown anything at the gate this year.",
      },
    ],
    opts: [
      close("Let him go on."),
      {
        t: "Call him home, and send another.",
        ok: () => !gov.own,
        f: () => (note(`You called ${gov.n} home from the western fort.`), chooseWhoHolds("recall")),
      },
    ],
  });
}

function goesCold() {
  const land = libya();
  const { gov } = land.under;
  return withQuestions({
    who: "eyes",
    mood: "afraid",
    text: `No cattle have come from the west this year, my lord. ${gov.n} has taken a chief’s daughter as his wife, and he wears two feathers when he sits at the gate. He still calls himself your commander. But he keeps the tax, and the herders have begun to call him by a name of their own.`,
    asks: [
      {
        t: "How does a man of ours become one of theirs?",
        text: "He was alone out there for years, my lord, with people who admire nothing so much as a man who needs nobody. He was brave, and he kept his thoughts to himself. They’d have made a chief of him whether he wanted it or not.",
      },
    ],
    opts: [
      {
        t: "Send him a gift, and ask him to remember whose fort it is.",
        f: () => {
          if (gov.greed < 0.6 && random() < 0.6) {
            land.under.cold = 0;
            return say(
              "eyes",
              "pleased",
              "He’s sent the cattle, my lord, with a message that he’d begun to think that Egypt had forgotten the road. He’s kept the wife and the feathers. I’d let him.",
            );
          }
          rules.lose("left");
          note(`${gov.n} kept the western fort for himself.`, "bad");
          return say(
            "eyes",
            "hurt",
            "He gave your gift to his father-in-law, my lord, in front of everybody. The fort is his now, and so are the wells, and we’ve a chief on our border who knows how our army is drilled.",
          );
        },
      },
      {
        t: "He’s a deserter. Let the commander deal with him.",
        f: () => {
          rules.lose("left");
          libya().tie = 18;
          note(
            `${gov.n} was declared a deserter, and the western fort is lost until it’s taken back.`,
            "bad",
          );
          return say(
            "eyes",
            "calm",
            "Then I’ll tell Yuput, my lord. He won’t enjoy it. Half of the men whom he’d have to send have cousins out there.",
          );
        },
      },
    ],
  });
}

function revolt({ gov }) {
  note("The Meshwesh drove your men from the wells.", "bad");
  shiftLoyalty("army", -5);
  return withQuestions({
    who: "general",
    mood: "hurt",
    text: gov.own
      ? `${gov.n} is dead, Pharaoh. His sons said that a chief who pays tax to a river isn’t a chief, and they left him in the desert without water. There’ll be no more cattle from them, and they’ll remember who it was that made him kneel.`
      : `The fort is gone, Pharaoh. They didn’t storm it. They filled in the well a day’s walk upstream of it, and then they waited. ${gov.n} marched the garrison out on the ninth day, and fewer than half of them reached the Delta.`,
    asks: [
      {
        t: "Could it have been prevented?",
        text: "By a gentler hand at the well, Pharaoh, or by your own face out there now and then. They’ll bear a great deal from a man who’s eaten with them. We were only a wall beside their water.",
      },
    ],
    opts: [close("Leave me.")],
  });
}

function chiefIsDead({ old }) {
  const land = libya();
  if (land.wed?.heir && land.tie >= 50) {
    rules.install(
      { ...land.king, from: "the camps", look: LIBYAN, own: 1 },
      `${land.king.n}, who grew up at your court, is great chief of the Meshwesh and has sworn himself to you.`,
    );
    land.under.unrest = 8;
    return say(
      "landlenvoy",
      "calm",
      `${old} is dead, lord, and we’ve buried him with his best bull. His eldest son is chief now, the one who grew up in your house and whom we call ${land.king.n}. He speaks our language with your accent, and the old men laugh at him for it. He says that he ate your bread for years and won’t raise a hand against the house that fed him, and that the cattle that come to you now are a son’s gift.`,
      { look: CAMP, opts: [close("Tell him that he’s missed here.")] },
    );
  }
  return say(
    "landlenvoy",
    "calm",
    `${old} is dead, lord, and we’ve buried him with his best bull. The families have followed ${land.king.n}, who has the most cattle now. He sends you no message. I came because I thought that you’d rather hear it from a rider than notice it.`,
    { look: CAMP, opts: [close("Greet him from me.")] },
  );
}

const gathering = () =>
  withQuestions({
    who: "general",
    mood: "afraid",
    text: `The western posts have sent in the same report three times, Pharaoh. The camps of the Meshwesh have joined together, which they never do unless there’s a wedding or a war, and ${libya().king.n} has had every family send him its young men. Nobody has invited us to a wedding.`,
    asks: [
      {
        t: "Why now?",
        text: "Because the grass is thin and our border looks thinner, Pharaoh. And we’ve given them no reason to think well of us. A hungry man who’s also been insulted doesn’t need much persuading.",
      },
    ],
    opts: [close("Double the western watch.")],
  });

const TELLS = {
  envoy: envoyArrives,
  report: yearlyReport,
  cold: goesCold,
  revolt,
  death: chiefIsDead,
  gathering,
};

export function libyaPassesSeason() {
  const news = rules.passSeason(8);
  if (news?.kind === "report" && news.sent === 0 && !libya().under?.cold) {
    return;
  }
  if (news) {
    queueScene(TELLS[news.kind](news));
  }
}

onLater({
  "libya-wedding": () =>
    libya().wed &&
    say(
      "general",
      "pleased",
      "The chief’s daughter has arrived, Pharaoh, on a horse, with forty-three brothers and cousins riding behind her. I’ve put them in the old barracks at Bubastis. They’ve asked me when the fighting starts, and I’ve told them that in Egypt we mostly drill. They looked at me as though I’d said that we mostly weep.",
      { opts: [close("Make them welcome.")] },
    ),
  "libya-ward": () => {
    if (!libya().wed?.heir) {
      return null;
    }
    shiftTie(6);
    return say(
      "queen",
      "pleased",
      "I thought that you’d like to know how the chief’s boy is getting on. He wouldn’t sleep in a bed for the first month, and we found him on the roof every morning. Now he corrects the tutor’s sums, and he’s taught our children to ride the donkeys standing up, which I’ve forbidden twice. He asked me yesterday whether his father would know him. I said yes, although I’m not certain of it any longer.",
      { opts: [close("He’ll go home one day as our friend.")] },
    );
  },
  "libya-settled": () => {
    state.fac.army.amb = Math.min(1.6, state.fac.army.amb + 0.15);
    return say(
      "governor",
      "angry",
      "I’ve come about the Meshwesh at Bubastis, Pharaoh. They were given the land between the two canals, and they graze their cattle on everybody else’s as well. Their chief of a hundred has married into the best family in the town. They answer to the commander and to nobody else. I’m told that there are more of them under arms in the Delta now than there are of us.",
      { opts: [close("They’re my soldiers, Nakhtmin.")] },
    );
  },
  "libya-stones": () => {
    shiftTie(4);
    cheerEveryone(1);
    state.gold += 1;
    note("The Meshwesh sent you a white bull, worth 1 gold, because you poured milk for their god.", "good");
    return say(
      "landlenvoy",
      "pleased",
      "I’ve brought you a white bull, lord, from the families of the western camps. He isn’t from the chief. It’s from the people who saw you kneel at the stones. They say that Ash has had a good look at you now, and that you can cross his desert whenever you like.",
      { opts: [close("Thank them for me.")] },
    );
  },
  "libya-woman": () => {
    const land = libya();
    const warning = land.under
      ? land.under.unrest > 45
        ? "the young men are talking about the well above the fort, and about how long a garrison can go without water"
        : "the camps are quiet, and that the fort is being spoken of as a nuisance and no worse"
      : land.tie < 35
        ? "the chief’s sons have chosen the month, although not yet the year"
        : "the chief still calls you his friend when he’s drunk, which is when he’s honest";
    return say(
      "landlenvoy",
      "calm",
      `I carry a message from an old woman called Tentsepeh, lord, who says that you’ll remember a bolt of linen. She told me to say that ${warning}. She made me repeat it three times, and she said that you’d know what it was worth.`,
      { opts: [close("I do. Thank her.")] },
    );
  },
});
