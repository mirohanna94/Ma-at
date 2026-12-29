// Everybody who speaks about Nubia or in it: the envoy, the king in Napata, the priest of the mountain, the woman at the
// quay, and the Egyptian whom the pharaoh sends to rule it.
import { stoneOnVisit } from "../events/enemy-stone.js";
import { ENEMIES } from "../invasion/enemies.js";
import { draw, stranger } from "../matters/tools.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { clearHeir } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { ENDS, rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { spendWholeSeason } from "../rules/time.js";
import { CITIES } from "../text/cities.js";
import { LIVES } from "../text/successors.js";
import { HOLY_MOUNTAIN, NUBIAN_PLACES } from "../map/foreign-lands.js";
import {
  canConquerNubia,
  GARRISON_GRAIN,
  kingDies,
  loseNubia,
  nubia,
  nubiaPassesSeason,
  shiftTie,
  TRADE,
  TRIBUTE,
} from "./nubia.js";

const [BRAVE, GENTLE, DEVOUT, GENEROUS, OPEN] = [0, 1, 2, 3, 4];
const NAPATA = { x: NUBIAN_PLACES.napata.x, z: HOLY_MOUNTAIN.z + 3, d: 24 };
const KUSHITE = ENEMIES.kush.look;

// The people of Nubia who speak, for the picture beside their words.
export function landPerson(who) {
  const land = nubia();
  const gov = land.under?.gov;
  return {
    landking: {
      n: land.king.n,
      r: "King in Napata",
      look: { ...KUSHITE, hat: "wig", old: land.king.age > 50 ? 1 : 0 },
    },
    landenvoy: { n: "Shebit", r: "Envoy of the king in Napata", look: KUSHITE },
    landpriest: {
      n: "Irike",
      r: "Priest of Amun of the Holy Mountain",
      look: { ...KUSHITE, hat: "bald", robe: "#f3ead3" },
    },
    landtrader: {
      n: "Kasaqa",
      r: "She sells ivory at the quay of Napata",
      look: { ...KUSHITE, hat: "girl", robe: "#a8553a" },
    },
    landgov: gov && {
      n: gov.n,
      r: gov.own ? "King in Napata, under you" : "King’s Son of Kush",
      look: gov.look,
    },
  }[who];
}

const say = (who, mood, text, more = {}) => ({ who, mood, text, ...more });
const close = (t = "That’s all.") => ({ t, f: () => null });

// ---- The first envoy, and trading

function envoyArrives() {
  const king = nubia().king;
  return withQuestions({
    who: "landenvoy",
    mood: "calm",
    look: NAPATA,
    text: `I bring you the greeting of ${king.n}, who is king in Napata, below the mountain where Amun lives. My lord says that in his grandfather’s time an Egyptian governed our country, and that in his own time nobody does, and that he bears you no ill will for either of those things. He has gold and you have grain, and he asks whether your boats and his might meet every harvest.`,
    asks: [
      {
        t: "What does he offer?",
        text: `For ${TRADE.grain} grain he’ll send you ${TRADE.gold} gold, every year after the harvest, for as long as both of you wish it. Our river runs between rocks, my lord, and the fields beside it are no wider than this hall. We have never once had too much bread, and we have always had more gold than we could eat.`,
      },
      {
        t: "Why does he say that Amun lives in his mountain?",
        mood: "pleased",
        text: "Because your own forefathers told us so, my lord. They came up the river, and they saw the mountain standing alone with the snake of kings rising from its side, and they built the god a house at its foot. Then they went home, and we stayed, and we’ve kept his lamps burning ever since. My lord would be glad to show it to you.",
      },
    ],
    opts: [
      {
        t: "Let the boats meet.",
        sub: `Every harvest: gives ${TRADE.grain} grain, brings ${TRADE.gold} gold`,
        f: () => {
          nubia().deal = state.turn;
          shiftTie(8);
          note("You agreed to trade grain for the gold of Kush every harvest.", "good");
          return say(
            "landenvoy",
            "pleased",
            "Then I’ll go home faster than I came. My lord told me to bring him your answer and nothing else, but I’ll tell him as well that you asked about the mountain, because that will please him more than the grain.",
          );
        },
      },
      {
        t: "Not this year. Tell him that I thank him.",
        f: () =>
          say(
            "landenvoy",
            "calm",
            "I’ll tell him in those words, my lord. He’s a patient man, and the gold won’t spoil. If you change your mind, a letter will reach him in a month.",
          ),
      },
      {
        t: "Kush belonged to my fathers, and its gold with it.",
        f: () => {
          shiftTie(-18);
          shiftLoyalty("army", 3);
          return say(
            "landenvoy",
            "hurt",
            "My lord thought that you might say so, and he told me how to answer. Your fathers held our country for five hundred years, and then they stopped, and nobody drove them out. They left because they had troubles at home. He hopes that yours are fewer.",
          );
        },
      },
    ],
  });
}

// ---- Writing to Napata from the palace

const childrenToWed = (girl) =>
  state.kids.filter((child) => !!child.f === girl && child.at === "home" && child.age >= 14 && !child.spouse);

export function writeToNapata() {
  const land = nubia();
  const son = childrenToWed(false)[0];
  const daughter = childrenToWed(true)[0];
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text: "A letter to Napata takes a month to go up the river, Pharaoh, and the answer takes another to come down. I’ll write whatever you tell me to write, but I’d like to know first what you want from them, because they’ll read it more carefully than anything that we send to our own governors.",
    asks: [
      {
        t: "What do we know about their king?",
        text: `We know what the traders tell us, Pharaoh. ${land.king.n} is about ${Math.round(land.king.age / 5) * 5} years old, and he prays to Amun as we do, although his Amun has the head of a ram. Their kings are buried under small steep pyramids, and it’s said there that a king’s sister’s son has as good a claim as his own. Senu could tell you more than that if somebody went and looked.`,
      },
    ],
    opts: [
      ...(land.deal
        ? [
            {
              t: "Tell him that the trade is at an end.",
              f: () => {
                land.deal = 0;
                shiftTie(-10);
                note("You ended the trade with Kush.");
                return say(
                  "vizier",
                  "calm",
                  "I’ll write it kindly, Pharaoh, and I’ll send a present with it, so that he can tell his court that it was the harvest and not him.",
                );
              },
            },
          ]
        : [
            {
              t: "Offer him grain for his gold, every harvest.",
              sub: `Gives ${TRADE.grain} grain, brings ${TRADE.gold} gold`,
              f: () => {
                if (land.tie < 26) {
                  shiftTie(3);
                  return say(
                    "vizier",
                    "hurt",
                    "I’ll send it, Pharaoh, but I ought to tell you that the last man who carried a letter there was kept waiting at the quay for nine days. I think that he’ll want something more than a letter before he sends any gold down the river.",
                  );
                }
                land.deal = state.turn;
                shiftTie(6);
                note("You agreed to trade grain for the gold of Kush every harvest.", "good");
                return say(
                  "vizier",
                  "pleased",
                  "He’ll agree to it, Pharaoh. They can’t grow enough for themselves between those rocks, and everybody on the river knows it. The first boats can meet after this harvest.",
                );
              },
            },
          ]),
      ...(!land.wed
        ? [
            {
              t: "Ask whether our two houses might be joined by a marriage.",
              f: () => proposeMarriage(son, daughter),
            },
          ]
        : []),
      close("Write nothing yet."),
    ],
  });
}

function proposeMarriage(son, daughter) {
  const land = nubia();
  const willing = land.tie >= 44;
  const refusal = () =>
    say(
      "vizier",
      "hurt",
      `I’ll write it, Pharaoh, although I don’t expect much. ${land.king.n} has been cold to us for some time, and a man doesn’t give his child to a house that he doesn’t trust. If you sailed up there and sat down with him, he might answer differently.`,
      {},
    );
  const wed = (words, change) => {
    land.wed = { turn: state.turn, words };
    shiftTie(change);
    comeBackLater("nubia-wedding", [2, 4], {}, { sure: true });
  };
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text: "There are three ways that it could be done, Pharaoh, and they aren’t worth the same. A daughter of theirs could come here, to you or to one of your sons, and that would make us friends for as long as she lived. But in Kush a throne can pass through a sister or a daughter. If one of your own daughters went there and bore a son, then one day the king in Napata would be your grandson.",
    asks: [
      {
        t: "Has a pharaoh’s daughter ever been sent abroad?",
        mood: "afraid",
        text: "No, Pharaoh. Kings as great as the king of Babylon have asked for one, and they were all told that from of old no daughter of Egypt is given to anyone. The priests will say that you’ve broken something that can’t be mended. They may be right about that, and it may still be worth a country.",
      },
    ],
    opts: [
      {
        t: "Ask for his daughter, for my own house.",
        sub: "She would come to live at the palace",
        f: () => {
          if (!willing) {
            return refusal();
          }
          wed(`A daughter of the king in Napata lives in your house.`, 16);
          shiftLoyalty("family", -4);
          note("A daughter of the king of Kush is to come and live in your house.", "odd");
          return say(
            "vizier",
            "pleased",
            "He’ll be honoured, Pharaoh, and he’ll send her with more gold than she can carry, because he’ll want everybody here to see what her father is worth. I’d speak to the great wife before the boat arrives. I wouldn’t leave it for her to hear from the servants.",
          );
        },
      },
      ...(son
        ? [
            {
              t: `Ask for his daughter, for ${son.n}.`,
              f: () => {
                if (!willing) {
                  return refusal();
                }
                son.spouse = { n: "a daughter of the king in Napata" };
                wed(`${son.n} is married to a daughter of the king in Napata.`, 18);
                note(`${son.n} is to marry a daughter of the king of Kush.`, "good");
                return say(
                  "vizier",
                  "pleased",
                  `I’ll write it today, Pharaoh. ${son.n} ought to hear it from you, and I’d let him know that she’ll have been brought up to ride and to shoot, so that he doesn’t find it out at the wedding.`,
                );
              },
            },
          ]
        : []),
      ...(daughter
        ? [
            {
              t: `Offer ${daughter.n} to his son, who will be king after him.`,
              sub: "No pharaoh has done this before",
              f: () => {
                if (!willing) {
                  return refusal();
                }
                daughter.at = "wed";
                daughter.spouse = { n: "the son of the king in Napata" };
                clearHeir(daughter);
                wed(`${daughter.n}, your daughter, is married to the king’s son in Napata.`, 24);
                land.wed.heir = 1;
                shiftLoyalty("priests", -9);
                shiftLoyalty("family", -5);
                note(
                  `${daughter.n} sailed up the river to marry the king’s son in Napata. The priests say that no daughter of Egypt was ever given away before.`,
                  "odd",
                );
                return say(
                  "vizier",
                  "afraid",
                  `He won’t believe the letter, Pharaoh, and he’ll send a man down the river to ask whether I’d been drinking when I wrote it. Then he’ll say yes, and he’ll build her a house that faces north. I’ll go and tell the high priest myself, so that he shouts at me first.`,
                );
              },
            },
          ]
        : []),
      close("I’ll think about it."),
    ],
  });
}

// ---- Sailing to Napata

function thingsToDo(left, things) {
  const open = things.filter((thing) => !thing.done);
  return left && open.length
    ? open.map((thing) => ({
        t: thing.t,
        f: () => {
          thing.done = true;
          const scene = thing.go();
          const after = (reply) =>
            reply && reply.opts
              ? { ...reply, opts: reply.opts.map((option) => ({ ...option, f: () => after(option.f()) })) }
              : { ...(reply || whatNext(left - 1)), opts: nextThings(left - 1, things) };
          return after(scene);
        },
      }))
    : [close("Sail home.")];
}
const whatNext = (left) =>
  say(
    nubia().under ? "landgov" : "landenvoy",
    "calm",
    left
      ? "There’s time for one more thing, my lord, before the river falls and the rapids close behind you."
      : "The river has begun to fall, my lord, and your captain is asking for you at the quay.",
  );
const nextThings = (left, things) => thingsToDo(left, things);

export function visitNapata() {
  const land = nubia();
  spendWholeSeason();
  land.seen = state.turn;
  note("You sailed up the river to Napata.");
  const things = [
    land.under
      ? { t: "Sit down with " + land.under.gov.n + ".", go: withTheGovernor }
      : { t: "Sit down with the king.", go: withTheKing },
    { t: "Go up to the house of Amun, under the mountain.", go: atTheTemple },
    { t: "Walk along the quay, where the traders are.", go: atTheQuay },
    ...stoneOnVisit("kush"),
  ];
  const welcome = land.under
    ? `The river narrows above the last rapids, Pharaoh, and then the mountain stands up out of the sand by itself, as flat on top as a table. ${land.under.gov.n} has had the quay swept for you. The round houses with the straw roofs belong to the people of the country, and the square ones are ours.`
    : land.tie >= 45
      ? `That is the Holy Mountain, my lord, and the tall rock at its corner is the snake that rises on a king’s brow. ${land.king.n} has come down to the water himself to meet you, and he has brought his mother, which he doesn’t do for everybody. Nobody here has seen a pharaoh in the lifetime of anybody living.`
      : `That is the Holy Mountain, my lord. ${land.king.n} has sent his steward to the water to meet you, and he is waiting in his own hall. I’d call that neither an insult nor a welcome. You have time here for two things before the river falls.`;
  return {
    who: land.under ? "landgov" : "landenvoy",
    mood: "calm",
    look: NAPATA,
    text: welcome,
    opts: thingsToDo(2, things),
  };
}

function withTheKing() {
  const land = nubia();
  const king = land.king;
  const warm = land.tie >= 45;
  const guarded = king.tr[OPEN] >= 2;
  shiftTie(6);
  return withQuestions({
    who: "landking",
    mood: warm || guarded ? "pleased" : "calm",
    text:
      warm || guarded
        ? "Sit down beside me, my brother, and not across from me, because we are two kings and there’s nobody here whom either of us needs to impress. They’ve cooked a goat in the way that we like it. You’ll find that it has more pepper in it than you’re used to, and I’ll think none the less of you if you weep."
        : "You’ve come a long way to sit in a house that your fathers used to own. I’ve asked myself all morning what a pharaoh wants in Napata, and I haven’t found an answer that I liked. Eat first, and then you can tell me which of them it is.",
    asks: [
      {
        t: "What do your people say about Egypt?",
        mood: guarded ? "pleased" : "calm",
        text: guarded
          ? "They say that it’s a rich and ancient country, and that its pharaoh does us honour by coming here. What else would they say, with you sitting in front of me?"
          : king.tr[BRAVE] <= 1
            ? "The old ones remember that you ruled us, and the young ones have noticed that you no longer do. Some of the young ones have counted your forts, and found most of them empty. I tell them that an empty fort has an owner all the same. I’m telling you so that you know that I have to say it."
            : "They say that Egypt is where the grain comes from, and where our gods were given their names. We’re a small country beside a great one, and I’ve never thought that there was any shame in knowing it.",
      },
      {
        t: "Who will be king here after you?",
        text: "My sister’s son, or my own, whichever of them the god chooses when I’m dead. The priests carry Amun out of his house, and he stops in front of one of them. You look as though you think that the priests decide it. So do I, on some days, and I’ve never caught them at it.",
      },
    ],
    opts: [
      ...(!land.deal
        ? [
            {
              t: "I’d like your gold, and I can pay for it in grain.",
              sub: `Every harvest: gives ${TRADE.grain} grain, brings ${TRADE.gold} gold`,
              f: () => {
                land.deal = state.turn;
                shiftTie(6);
                note("At Napata you agreed to trade grain for the gold of Kush every harvest.", "good");
                return say(
                  "landking",
                  "pleased",
                  "Then we’ll both be fatter by next year. My father used to say that Egypt only ever came up the river with spears, and I’ll enjoy going to his tomb to tell him about this.",
                );
              },
            },
          ]
        : []),
      {
        t: "I came to see the man himself. Tell me about your mountain.",
        f: () => {
          shiftTie(king.tr[DEVOUT] <= 1 ? 9 : 4);
          return say(
            "landking",
            "pleased",
            "When I was a boy, I was taken inside it by a door that I’m not allowed to describe to you. The god sits in the rock there, and he has a ram’s head, and he’s older than your Thebes. You needn’t believe that. Your fathers believed it enough to carve their names beside the door, and I’ll show you those.",
          );
        },
      },
      {
        t: "Your fathers knelt to mine. I’d have you remember it.",
        f: () => {
          const bows = king.tr[BRAVE] >= 2;
          shiftTie(bows ? -6 : -20);
          return say(
            "landking",
            bows ? "afraid" : "angry",
            bows
              ? "I remember it, my lord. I’m not strong enough to forget it, and you’ve come here with more soldiers on one boat than I keep in my hall. I only ask you to say it more quietly, so that my nephews needn’t hear."
              : "They did, and then your fathers went home. I’ve let you tie up your boat and I’ve fed you from my own dish. If you want anybody here to kneel, you’ll have to come back with more men than you’ve brought today.",
          );
        },
      },
    ],
  });
}

function atTheTemple() {
  const land = nubia();
  if (land.gods === "torn") {
    return say(
      "landtrader",
      "hurt",
      "There’s nothing to see up there now, my lord. Your men broke the ram-headed god and took the gold off him, and they pulled Dedun’s little house down for the stone. The old priest sweeps the floor every morning all the same. People still come at night and leave bread where the god used to stand, and your soldiers have stopped trying to prevent it.",
      { opts: [close("Go back down to the boat.")] },
    );
  }
  return withQuestions({
    who: "landpriest",
    mood: "calm",
    text: "You’re standing in a house that a pharaoh built, my lord, four hundred years ago, and we’ve kept it for him as well as we could. The paint is ours, because the old paint fell. The god is the one whom you know, and here he wears a ram’s head, because this is the place where he was born. We say that Thebes is where he went to live when he was grown.",
    asks: [
      {
        t: "My priests say that he was born at Thebes.",
        mood: "pleased",
        text: "I’d expect them to say so, my lord, and I’ve never met a priest who thought that his god came from somewhere else. I don’t believe that the god minds which of us is right. He hears us in both of his houses, and I’ve noticed that he answers in neither.",
      },
      {
        t: "Who is the other god, in the small shrine?",
        text: "That’s Dedun, my lord, who was here before Amun came, and who brings the incense out of the south. Your fathers wrote his name on their walls at home and then forgot what it meant. We give him the first smoke of every morning, so that he doesn’t feel that he’s been put out of his own country.",
      },
    ],
    opts: [
      {
        t: "Pray to Amun here, as they do.",
        f: () => {
          shiftTie(8);
          land.prayed = state.turn;
          if (land.under) {
            land.under.unrest = Math.max(0, land.under.unrest - 10);
          }
          comeBackLater("nubia-priest", [3, 5]);
          return say(
            "landpriest",
            "pleased",
            "You knelt where the pharaoh who built it knelt, my lord, and you used the same words, and I saw the old women at the door put their hands over their mouths. By tonight they’ll have told the whole town. Nobody here will forget that you did it, whatever else you do.",
          );
        },
      },
      {
        t: "Give gold for his lamps.",
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          shiftTie(5);
          return say(
            "landpriest",
            "pleased",
            "It’s the first gift that has come to him from Egypt since my grandfather was a boy, my lord. I’ll have your name written by the door, below the old ones. There’s room, because for a long time nobody has added to them.",
          );
        },
      },
      {
        t: "Tell him that Amun lives at Thebes, and that this is his outpost.",
        f: () => {
          shiftTie(-12);
          shiftLoyalty("priests", 4);
          if (land.under) {
            land.under.unrest += 8;
          }
          return say(
            "landpriest",
            "hurt",
            "Then I’ll keep the outpost, my lord, as my father kept it. You’ve said it inside his house, where he heard you. I wouldn’t repeat it in the town on your way back to the boat.",
          );
        },
      },
    ],
  });
}

// She says what she sees, and it's the truth about the king or the governor.
function atTheQuay() {
  const land = nubia();
  const king = land.king;
  const gov = land.under?.gov;
  land.heard = state.turn;
  const truth = gov
    ? gov.greed > 0.6
      ? `${gov.n} counts the gold twice, my lord, once at the mine and once at the boat, and the second count is always the smaller one. I don’t say where the rest goes. I only say that his wife has new earrings every year.`
      : gov.tr[GENTLE] >= 2
        ? `People step off the road when ${gov.n} comes along it, my lord. He had a man from Kerma beaten in front of his children for bringing his tax late. The gold goes down to you on the right day, and I couldn’t tell you a single person who’s glad to see it go.`
        : land.under.cold
          ? `${gov.n} has begun to sit on the old king’s chair when he hears complaints, my lord, and he has soldiers who were born here and have never seen Egypt. I only sell ivory, and even I can see what he wants.`
          : `${gov.n} is a foreigner here, my lord, and he’ll always be one. But he pays for what he takes in the market, and he learned to greet us in our own words, badly. I’ve seen worse men in that house.`
    : land.tie < 35
      ? `The king has bought every bowstave that came down from the south this year, my lord, and he didn’t argue about the price. A king who’s hunting doesn’t need three hundred bows.${king.tr[BRAVE] <= 1 ? " His nephews tell him every evening that Egypt is asleep." : ""}`
      : king.greed > 0.6
        ? "The king takes a tenth of everything on this quay, my lord, and another tenth when he thinks that you’ve hidden some. If you’re trading with him, count what comes off his boats yourself."
        : "The king is fair to us, my lord, or as fair as anybody is who can’t be argued with. He speaks well of Egypt in the market, and I can’t tell you how he speaks of it at home.";
  return withQuestions({
    who: "landtrader",
    mood: "calm",
    text: "You’re the Egyptian whom everybody is pretending not to look at. I’ve got ivory, and ebony, and the skin of a leopard that took two of my brother’s goats before he caught up with it. There’s incense too, although the good incense has gone to the temple already. Is there something that you’re looking for, or are you only walking?",
    asks: [
      {
        t: land.under ? "What do people say about the man who rules here?" : "What is your king like?",
        mood: "afraid",
        text: truth,
      },
    ],
    opts: [
      {
        t: "I’ll take the leopard skin, at your price.",
        sub: "Costs 1 gold",
        ok: () => state.gold >= 1,
        f: () => {
          state.gold -= 1;
          shiftTie(3);
          comeBackLater("nubia-trader", [7, 10]);
          return say(
            "landtrader",
            "pleased",
            "At my price? Then you’ve never bought anything in your life, my lord, and I ought to be ashamed of myself. I’ll put in a tooth as long as your arm, so that I can sleep. If I’m ever in your country, I’ll come and find out what you did with it.",
          );
        },
      },
      close("I’m only walking."),
    ],
  });
}

function withTheGovernor() {
  const land = nubia();
  const { gov } = land.under;
  const hides = gov.honest < 0.5;
  land.under.unrest = Math.max(0, land.under.unrest - 4);
  return withQuestions({
    who: "landgov",
    mood: hides ? "pleased" : "calm",
    text: hides
      ? "Everything is in order, Pharaoh, and it’s better than that. The people are quiet and the mines are busy, and I’ve had the accounts copied out twice so that you can take one set home with you. I hope that somebody will tell you how much we’ve done with so little."
      : land.under.unrest > 50
        ? "I’ll say it to you plainly, Pharaoh, because you’ve come all this way. They don’t love us here, and this year they love us less than they did last year. The gold has gone down to you as it should, and I’ve begun to sleep with the door barred."
        : "I’m glad that you’ve come, Pharaoh, because a letter can’t carry what this country is like. It’s quiet. They pay what they owe, and they pray to the mountain. On feast days they look at my soldiers in the way that you’d look at a guest who had stayed too long.",
    asks: [
      {
        t: "What do you need from me?",
        text:
          gov.greed > 0.6
            ? "A larger share to keep the post on, Pharaoh. Everything here costs double, and a governor who looks poor isn’t obeyed."
            : "Bread for the garrison in a bad year, Pharaoh, and somebody from home to talk to. Apart from that I only need you to go on remembering that we’re here.",
      },
    ],
    opts: [
      {
        t: "You’ve done well here.",
        f: () =>
          say(
            "landgov",
            "pleased",
            "Thank you, Pharaoh. I’ll tell the men that you said it. Most of them haven’t seen home for years, and they’ve begun to wonder whether anybody there still knows their names.",
          ),
      },
      {
        t: "I’m calling you home. Somebody else will have this house.",
        f: () => {
          note(`You called ${gov.n} home from Kush.`);
          queueScene(chooseWhoRules("recall"));
          return say(
            "landgov",
            gov.tr[BRAVE] <= 1 ? "angry" : "hurt",
            "Then I’ll pack, Pharaoh. I’d have liked to hear the reason, and I won’t ask you for it in front of my own steward.",
          );
        },
      },
    ],
  });
}

// ---- Taking the land, and choosing who rules it

const strongest = (tr) => {
  const far = tr.map((notch) => Math.abs(notch - 1.5));
  const slider = far.indexOf(Math.max(...far));
  return ENDS[slider][tr[slider] < 2 ? 0 : 1];
};

function candidates() {
  const towns = state.cities.flatMap((city, index) => (city.dead || city.held ? [] : [CITIES[index].n]));
  return [0, 1, 2].map((nth) => {
    const nature = rollNature();
    const person = stranger("King’s Son of Kush", { f: 0 });
    const from = towns.length ? towns.splice(Math.floor(random() * towns.length), 1)[0] : "Thebes";
    const word = strongest(nature.tr);
    return {
      ...nature,
      n: person.n,
      from,
      look: { ...person.look, hat: nth === 1 ? "wig" : "short", bare: 0 },
      life: draw("lives-" + word, LIVES[word]),
    };
  });
}

function install(gov) {
  const land = nubia();
  land.under = { gov, since: state.turn, unrest: gov.own ? 12 : 30, kept: 0 };
  land.deal = 0;
  note(
    gov.own
      ? `${gov.n} keeps his throne in Napata, and sends you gold for it.`
      : `${gov.n} of ${gov.from} went up the river to rule Kush for you.`,
    "good",
  );
}

export function chooseWhoRules(why) {
  const land = nubia();
  const king = land.king;
  const three = candidates();
  const kneels = why === "war" && king.tr[BRAVE] >= 2;
  const honestVizier = (state.pers.vizier?.honest ?? 1) > 0.5;
  const best = [...three].sort(
    (one, other) => one.greed + one.tr[GENTLE] / 3 - other.greed - other.tr[GENTLE] / 3,
  )[0];
  const worst = [...three].sort((one, other) => other.greed - one.greed)[0];
  return withQuestions({
    who: "vizier",
    mood: "calm",
    look: NAPATA,
    text:
      (why === "war"
        ? "Kush is yours, Pharaoh, and now somebody has to live there and hold it. Your fathers called that man the King’s Son of Kush, although he was never their son. "
        : "The house in Napata is empty, Pharaoh, and it shouldn’t stay empty for long. ") +
      `Three men have asked for it. ${three.map((one) => `${one.n} comes from ${one.from}. ${one.life}`).join(" ")}` +
      (kneels
        ? ` Or you could leave ${king.n} on his chair, because he has offered to kneel and to send you gold every year.`
        : ""),
    asks: [
      {
        t: "Whom would you send?",
        text: honestVizier
          ? `I’d send ${best.n}, Pharaoh. A governor up there is two months away from anybody who could tell him no. I’d want a man who doesn’t need to be told.`
          : `I’d send ${worst.n}, Pharaoh. He’s a cousin of my wife’s, I admit, but I’ve known him since he was a boy, and he understands the worth of things.`,
      },
      {
        t: "What happened to the last Egyptian who ruled there?",
        mood: "afraid",
        text: "His name was Panehsy, Pharaoh, and he was King’s Son of Kush under the last pharaoh of the old house. He was sent north with his soldiers to put down trouble at Thebes. He put it down, and then he stayed there, and he ruled the south as though it were his own. It took an army to drive him back up the river, and Kush was lost with him.",
      },
    ],
    opts: [
      ...three.map((one) => ({
        t: `${one.n} of ${one.from}.`,
        f: () => {
          const { life, ...gov } = one;
          install(gov);
          queueScene(whoseGods());
          return say(
            "vizier",
            "calm",
            `I’ll have his seal cut today, Pharaoh. He’ll take ${TRIBUTE} gold from the mines for you every harvest, and the men who stay with him will need ${GARRISON_GRAIN} grain a year from us. You won’t see what kind of governor he is from here. I’d send Senu, or I’d go and look.`,
          );
        },
      })),
      ...(kneels
        ? [
            {
              t: `Leave ${king.n} where he is, under me.`,
              f: () => {
                install({
                  n: king.n,
                  from: "Napata",
                  tr: king.tr,
                  honest: king.honest,
                  greed: king.greed,
                  look: { ...KUSHITE, hat: "wig" },
                  own: 1,
                });
                shiftTie(10);
                return say(
                  "vizier",
                  "calm",
                  `Then nothing changes there except whom the gold belongs to, Pharaoh. He’ll send less than one of our own would, and the people won’t hate us for it. He’ll remember for the rest of his life that he knelt, and we’ll have to see what he does about it.`,
                );
              },
            },
          ]
        : []),
    ],
  });
}

function whoseGods() {
  const land = nubia();
  return withQuestions({
    who: "priest",
    mood: "calm",
    text: "There’s a house of Amun at Napata, Pharaoh, under a mountain, and the priests in it were born there. They shave their heads as we do, and they say the prayers nearly as we do. But they tell the people that the god was born in their rock, and that he gives the crown of Kush to whomever he likes. I’d like to send men from Thebes to serve him there in their place.",
    asks: [
      {
        t: "What would the people there think of that?",
        mood: "angry",
        text: "They’d dislike it for a year, Pharaoh, and then their children would grow up with it. I’m not asking what the people think. A god who hands out crowns ought to be served by priests who know whose crown it is.",
      },
    ],
    opts: [
      {
        t: "Their own priests keep the mountain.",
        f: () => {
          land.gods = "theirs";
          shiftLoyalty("priests", -4);
          return say(
            "priest",
            "hurt",
            "As you wish, Pharaoh. Then there will be two Amuns in your country, one with a man’s face and one with a ram’s. I hope that they never disagree.",
          );
        },
      },
      {
        t: "Pull down their idols, and make ours from the stone and the gold.",
        sub: "Brings 6 gold and 4 stone",
        f: () => {
          land.gods = "torn";
          land.under.unrest += 22;
          state.gold += 6;
          state.stone += 4;
          shiftLoyalty("priests", 5);
          comeBackLater("nubia-idols", [4, 7]);
          note(
            "The ram-headed Amun of Napata and the shrine of Dedun were pulled down. Their gold and stone came to you.",
            "odd",
          );
          return say(
            "priest",
            "afraid",
            "I asked you for their priests, Pharaoh, and I didn’t ask for this. The ram-headed one is still Amun. I’ll have it done, and the gold will make a fine statue of him at Thebes with a man’s face. I’d like it written down that the hammer wasn’t my idea, in case he asks.",
          );
        },
      },
      {
        t: "Send priests from Thebes.",
        f: () => {
          land.gods = "ours";
          land.under.unrest += 10;
          shiftLoyalty("priests", 7);
          note("Priests from Thebes took over the house of Amun at Napata.");
          return say(
            "priest",
            "pleased",
            "I’ll choose them myself, Pharaoh, and I’ll choose patient ones. The old priests can stay as doorkeepers, if they’ll swear to it.",
          );
        },
      },
    ],
  });
}

export function nubiaIsTaken() {
  nubia().tie = 20;
  queueScene(chooseWhoRules("war"));
}

// ---- News from up the river

function yearlyReport({ gold, kept }) {
  const land = nubia();
  const { gov } = land.under;
  const spyHonest = (state.pers.eyes?.honest ?? 1) > 0.4;
  const restless = land.under.unrest > 55;
  return withQuestions({
    who: "vizier",
    mood: "calm",
    text:
      `The boat from Kush has come in, Pharaoh, with ${gold} gold on it and a letter from ${gov.n}. ` +
      (gov.honest < 0.5 || !restless
        ? "He writes that the country is quiet and that the mines are giving what they always gave."
        : "He writes that there has been stone-throwing at Kerma, and that he’d like you to know it from him."),
    asks: [
      {
        t: "What does Senu hear about him?",
        who: "eyes",
        mood: "calm",
        text: !spyHonest
          ? "Nothing that should trouble you, my lord. He’s a long way off, and men who are a long way off are always talked about."
          : kept
            ? `My man counted the chests at the mine and again at the quay, my lord, and ${kept === 1 ? "one of them" : "two of them"} didn’t reach the boat. I can’t tell you whose house they’re in. I can tell you whose house has a new roof.`
            : restless
              ? gov.tr[GENTLE] >= 2
                ? "They’re afraid of him, my lord, and frightened people are quiet until the day when they aren’t. He has a man beaten most weeks."
                : "The country is restless, my lord, and I don’t believe that he’s the cause of it. They simply don’t like being owned."
              : "I hear that he pays for his bread and keeps his soldiers out of the temple, my lord. Up there that counts as a good governor.",
      },
    ],
    opts: [
      close("Let him go on."),
      {
        t: "Call him home, and send another.",
        ok: () => !gov.own,
        f: () => {
          note(`You called ${gov.n} home from Kush.`);
          return chooseWhoRules("recall");
        },
      },
    ],
  });
}

function governorGoesCold() {
  const land = nubia();
  const { gov } = land.under;
  return withQuestions({
    who: "eyes",
    mood: "afraid",
    text: `No boat has come from Kush this harvest, my lord, and none is coming. ${gov.n} has kept the gold, and he’s paying the garrison with it himself. He hasn’t called himself king, but his letters to you have stopped, and he’s had his own name cut on the gate at Napata where yours used to be.`,
    asks: [
      {
        t: "Could we have seen it coming?",
        text: "He was always brave, my lord, and he never told anybody what he was thinking. A man like that, left two months’ sail from his master for years, with soldiers who eat from his hand, will begin to ask himself whose country it is. The last one before him asked himself the same thing.",
      },
    ],
    opts: [
      {
        t: "Write to him as a friend, and ask what he lacks.",
        f: () => {
          const back = gov.greed < 0.6 && random() < 0.6;
          if (back) {
            land.under.cold = 0;
            return say(
              "eyes",
              "pleased",
              `He has answered, my lord, and the letter is long. He says that he’d been forgotten, and that nobody had written to him by name for three years. He’s sending this year’s gold after it. I’d write to him again before the next harvest.`,
            );
          }
          loseNubia("left");
          note(`${gov.n} kept Kush for himself, and it is lost to you.`, "bad");
          return say(
            "eyes",
            "hurt",
            "He read it to his officers at supper, my lord, and they laughed. He has taken a wife from the old king’s family. I think that we should now call him the king in Napata, because everybody there does.",
          );
        },
      },
      {
        t: "He’s a rebel. The commander will fetch him.",
        f: () => {
          loseNubia("left");
          nubia().tie = 18;
          shiftLoyalty("army", 4);
          note(`${gov.n} was declared a rebel. Kush is no longer yours until an army takes it back.`, "bad");
          return say(
            "eyes",
            "calm",
            "Then it’s a war, my lord, against men who were ours last year and who know how we fight. Yuput will want to talk to you about it. Until he’s been there, I’d count Kush as lost.",
          );
        },
      },
    ],
  });
}

function revolt({ gov }) {
  const own = gov.own;
  note("Kush rose against you, and it is lost.", "bad");
  shiftLoyalty("army", -5);
  return withQuestions({
    who: "eyes",
    mood: "hurt",
    text: own
      ? `Napata has shut its quay to us, my lord. ${gov.n} is dead. His nephews said that a king who kneels is no king, and the priests carried the god out, and he stopped in front of one of them. Our traders were put on a boat with their goods and sent down the river.`
      : `Kush has risen, my lord. It began at Kerma on a feast day, and by the third night the garrison at Napata was shut inside its own walls. ${gov.n} got out by the river with forty men. The others are dead, or else they’ve married there, and I can’t tell you which is the larger number.`,
    asks: [
      {
        t: "Why now?",
        text: "It had been coming for years, my lord, a little more with every season, and a visit from you or a gentler man in that house might have turned it. People will bear a great deal from a ruler whom they’ve seen. We were a long way off, and they found that easy to hate.",
      },
    ],
    opts: [close("Leave me.")],
  });
}

function kingIsDead({ old }) {
  const land = nubia();
  const heir = land.wed?.heir;
  if (heir && land.tie >= 50) {
    const child = state.kids.find((kid) => kid.spouse?.n === "the son of the king in Napata");
    install({ ...land.king, n: land.king.n, from: "Napata", look: { ...KUSHITE, hat: "wig" }, own: 1 });
    land.under.unrest = 6;
    return say(
      "landenvoy",
      "calm",
      `${old}, who was king in Napata, has gone into his pyramid, my lord. The god was carried out, and he stopped in front of ${land.king.n}, who is the husband of your daughter${child ? " " + child.n : ""}. My new lord says that he won’t pretend to be the equal of his wife’s father. He’ll send you gold every harvest, and he asks you to call Kush your own, as long as his children may keep it for you.`,
      { look: NAPATA, opts: [close("Tell him that I’m glad of it.")] },
    );
  }
  return say(
    "landenvoy",
    "calm",
    `${old}, who was king in Napata, has gone into his pyramid, my lord, with his horses beside him. The god has chosen ${land.king.n} to follow him. My new lord sends you his greeting, and he asks me to say that he ${land.tie >= 45 ? "hopes for the same friendship that his uncle had" : "owes Egypt nothing that his uncle promised"}.`,
    { look: NAPATA, opts: [close("Greet him from me.")] },
  );
}

function kushGathers() {
  return withQuestions({
    who: "eyes",
    mood: "afraid",
    text: `My lord, the traders who came down from Kush this month all tell the same story. ${nubia().king.n} has called in the young men from the cattle camps, and he’s feeding them at his own cost. Nobody feeds three thousand men for the pleasure of it. I can’t tell you yet which way they’ll walk.`,
    asks: [
      {
        t: "What has changed? We’ve lived beside them for years.",
        text: "They can see how things stand between us as well as we can, my lord. Their gifts have been coming back unopened, and our forts in the south are empty. A king who thinks that he isn’t respected, and that he isn’t feared either, won’t wait for ever.",
      },
    ],
    opts: [close("Tell the commander.")],
  });
}

const TELLS = {
  envoy: envoyArrives,
  report: yearlyReport,
  cold: governorGoesCold,
  revolt,
  death: kingIsDead,
  gathering: kushGathers,
};

export function landsPassSeason() {
  const news = nubiaPassesSeason();
  if (news) {
    queueScene(TELLS[news.kind](news));
  }
}

onLater({
  "nubia-wedding": () => {
    const land = nubia();
    if (!land.wed) {
      return null;
    }
    return say(
      "landenvoy",
      "pleased",
      `The wedding has been held, my lord, and it lasted nine days. ${land.wed.heir ? "Your daughter rode to it on a horse, which she wasn’t asked to do, and the whole of Napata has decided to love her for it." : "My lord’s daughter wept when the boat left, and she had stopped by the first bend, because she’s curious by nature."} My lord says that a king doesn’t raise his spear against the house where his grandchildren will be born, and he has had that cut in stone beside the temple door.`,
      { opts: [close("May they be happy.")] },
    );
  },
  "nubia-idols": () => {
    const land = nubia();
    if (!land.under) {
      return null;
    }
    land.under.unrest += 8;
    return say(
      "eyes",
      "afraid",
      "There’s a story going up and down the river in Kush, my lord, and I think that you should hear it. They say that on the night after the ram-headed god was broken, the mountain gave a groan, and that a piece of the tall rock fell. They say that Amun has gone back inside to wait for you to be dead. Nobody has done anything about it yet, but they’re all telling it to each other.",
      { opts: [close("Let them tell it.")] },
    );
  },
  "nubia-priest": () => {
    shiftTie(5);
    state.gold += 2;
    note("The priest of the Holy Mountain sent you 2 gold and a ram.", "good");
    return say(
      "landpriest",
      "pleased",
      "I’ve come down the river for the first time in my life, my lord, and I’ve been sick for most of it. Since you prayed in our house, the people have talked about you as though you were born among us. The god’s herds had a good year, so I’ve brought you a ram from them, and some gold dust that was given in your name.",
      { opts: [close("You’re welcome in my house.")] },
    );
  },
  "nubia-trader": () => {
    const land = nubia();
    const warning = land.under
      ? land.under.unrest > 45
        ? "I’ve come to tell you that the young men at Kerma are sharpening things, and it isn’t for the harvest. I’d send somebody gentle up there, or else I’d go myself."
        : "I’ve come to tell you that nothing is wrong, which nobody else will bother to come and say. They grumble about you up there in the way that they grumble about the weather."
      : land.tie < 35
        ? "I’ve come to tell you that the king’s nephews talk about your southern towns at supper as though they were already dividing them up. I sell to their wives, and their wives talk."
        : "I’ve come to tell you that the king still speaks well of you, and that he does it at home too. I’ve had that from his cook.";
    return say(
      "landtrader",
      "calm",
      `You bought a leopard skin from me at Napata, my lord, and you paid what I asked, and I’ve been ashamed of it ever since. ${warning} Now I’ve paid you back, and I can go home.`,
      { opts: [close("Thank you, Kasaqa.")] },
    );
  },
});
